#!/usr/bin/env python3
"""
Oscilloscope Math Audio Mixer (numpy + scipy + ffmpeg, no soundfile dependency).
Reads beats.json and TTS WAVs -> synthesizes P31 CRT ambience, cue-locked foley,
96 BPM cyclotron score with speech-band ducking, and masters via 2-pass FFmpeg
loudnorm to -14 LUFS, producing audio.wav and lossless audio.flac.
"""
import json
import os
import subprocess
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000


def lp(x, fc, order=2):
    b, a = signal.butter(order, min(0.49, fc / (SR * 0.5)), btype="low")
    return signal.lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = signal.butter(order, min(0.49, fc / (SR * 0.5)), btype="high")
    return signal.lfilter(b, a, x)


def bp(x, f0, f1, order=2):
    lo = max(1e-4, min(0.48, f0 / (SR * 0.5)))
    hi = max(lo + 1e-4, min(0.49, f1 / (SR * 0.5)))
    b, a = signal.butter(order, [lo, hi], btype="band")
    return signal.lfilter(b, a, x)


def notch_band(x, f0, f1):
    # Separate mid-band (300 Hz - 4 kHz) so voice sits transparently
    b, a = signal.butter(2, [f0 / (SR * 0.5), f1 / (SR * 0.5)], btype="band")
    return signal.lfilter(b, a, x)


def compress_audio(x, thresh=0.28, ratio=3.0):
    env = np.abs(x)
    b, a = signal.butter(1, 25.0 / (SR * 0.5), btype="low")
    env = signal.lfilter(b, a, env)
    gain = np.where(env > thresh, (thresh + (env - thresh) / ratio) / (env + 1e-9), 1.0)
    return x * gain


def add_stereo(buf, sound, at_s, gain=1.0, pan=0.0):
    i0 = int(round(at_s * SR))
    if sound.ndim == 1:
        n = len(sound)
        l_g = gain * np.sqrt(0.5 * (1.0 - pan))
        r_g = gain * np.sqrt(0.5 * (1.0 + pan))
        s = np.stack([sound * l_g, sound * r_g], axis=1)
    else:
        n = sound.shape[0]
        s = sound * gain
    if i0 < 0:
        cut = -i0
        if cut >= n:
            return
        s = s[cut:]
        n -= cut
        i0 = 0
    if i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + n)
    buf[i0:i1] += s[: i1 - i0]


def mk_clack(rng, pitch=1.0, d=0.045):
    t = np.arange(int(d * SR)) / SR
    body = np.sin(2 * np.pi * (240 * pitch) * t) * np.exp(-t / 0.008) * 0.6
    snap = bp(rng.standard_normal(len(t)), 1400 * pitch, 4200 * pitch) * np.exp(-t / 0.005) * 0.9
    return (body + snap) * np.minimum(1.0, t / 0.001)


def mk_detent(rng, pitch=1.0):
    t = np.arange(int(0.018 * SR)) / SR
    return (bp(rng.standard_normal(len(t)), 2200 * pitch, 6500 * pitch) * 0.5 + np.sin(2 * np.pi * 1900 * pitch * t) * 0.4) * np.exp(-t / 0.003)


def mk_tick(rng, f=4800, d=0.014):
    t = np.arange(int(d * SR)) / SR
    return (hp(rng.standard_normal(len(t)), 2500) * 0.45 + np.sin(2 * np.pi * f * t) * 0.35) * np.exp(-t / 0.0024)


def mk_blip(f=2200, d=0.035):
    t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t / (d / 3.0)) * np.minimum(1.0, t / 0.002)


def mk_chirp(d, f0, f1, decay=0.45):
    t = np.arange(int(d * SR)) / SR
    f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * decay)) * np.minimum(1.0, t / 0.01)


def mk_bell(f, d=2.0):
    t = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.75) + 0.16 * np.sin(2 * np.pi * f * 2.756 * t) * np.exp(-t / 0.18)
    return x * np.minimum(1.0, t / 0.004)


def mk_sweep(rng, d, f0, f1):
    n = int(d * SR)
    z = rng.standard_normal(n)
    out = np.zeros(n)
    k = 12
    for i in range(k):
        a, b = i * n // k, (i + 1) * n // k
        fc = f0 * (f1 / f0) ** (i / (k - 1))
        out[a:b] = bp(z, max(80.0, fc * 0.65), min(14000.0, fc * 1.45), 2)[a:b]
    u = np.arange(n) / max(1, n)
    return out * np.sin(np.pi * u) ** 0.85


def mk_pluck(freq, harmonics=1, d=0.72):
    t = np.arange(int(d * SR)) / SR
    x = np.zeros_like(t)
    for h in range(1, harmonics + 1):
        if freq * h > 11000:
            break
        x += (np.sin(2 * np.pi * freq * h * t) / (h ** 1.15)) * np.exp(-t * (1.2 + 0.45 * h) / 0.34)
    return x * np.minimum(1.0, t / 0.004)


def mk_bass(freq, d):
    t = np.arange(int((d + 0.35) * SR)) / SR
    x = 0.72 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t) + 0.12 * np.sin(6 * np.pi * freq * t)
    env = np.minimum(1.0, t / 0.025) * np.exp(-t / max(0.3, d * 0.9)) * np.clip((d + 0.35 - t) / 0.35, 0.0, 1.0)
    return x * env


def midi_hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


NOTE_MAP = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def note_hz(s):
    if s[1] == "#":
        semi = NOTE_MAP[s[:2]]
        octv = int(s[2:])
    else:
        semi = NOTE_MAP[s[0]]
        octv = int(s[1:])
    return midi_hz(12 * (octv + 1) + semi)


def main():
    meta = json.load(open(os.path.join(HERE, "beats.json"), encoding="utf-8"))
    dur = float(meta["duration"])
    N = int(round(dur * SR))
    tt = np.arange(N) / SR
    rng = np.random.default_rng(42)

    voice_buf = np.zeros(N, dtype=np.float64)
    foley_buf = np.zeros((N, 2), dtype=np.float64)
    music_buf = np.zeros((N, 2), dtype=np.float64)

    # 1. Place TTS voice tracks
    vo_mask = np.zeros(N, dtype=np.float64)
    for b in meta["beats"]:
        wav_file = os.path.join(HERE, b["wav"])
        sr_in, pcm = wavfile.read(wav_file)
        if pcm.dtype == np.int16:
            sig = pcm.astype(np.float64) / 32768.0
        else:
            sig = pcm.astype(np.float64)
        if sig.ndim > 1:
            sig = sig.mean(axis=1)
        if sr_in != SR:
            sig = signal.resample_poly(sig, SR, sr_in)
        i0 = int(round(b["voice_start"] * SR))
        i1 = min(N, i0 + len(sig))
        if i1 > i0:
            voice_buf[i0:i1] += sig[: i1 - i0]
            vo_mask[i0:i1] = 1.0

    # Normalize & gently compress voice
    voice_buf = compress_audio(voice_buf, thresh=0.22, ratio=3.2)
    vo_rms = np.sqrt(np.mean(voice_buf[vo_mask > 0.5] ** 2)) + 1e-9
    voice_buf = voice_buf * (0.14 / vo_rms)

    # 2. P31 CRT Electrical Air + Subtle Harmonic Hum
    poweroff_t = meta["poweroff"][0]
    air = lp(rng.standard_normal(N), 850.0, 2) * 0.005
    hum = 0.0014 * np.sin(2 * np.pi * 150 * tt) + 0.0008 * np.sin(2 * np.pi * 250 * tt)
    crt_env = np.clip(tt / 0.45, 0.0, 1.0) * np.clip((poweroff_t + 0.35 - tt) / 0.35, 0.0, 1.0)
    foley_buf += np.stack([air + hum, np.roll(air, 1103) + hum], axis=1) * crt_env[:, None]

    # 3. Cue-locked Foley
    stop_t = None
    zoom_end_t = None
    for b in meta["beats"]:
        for c in b["cues"]:
            t = float(c["t"])
            ty = c["type"]
            if ty == "ignite":
                add_stereo(foley_buf, mk_clack(rng, 0.8), t, 0.28, -0.1)
                add_stereo(foley_buf, mk_chirp(0.55, 160, 1150, 0.45), t + 0.04, 0.06, 0.0)
            elif ty == "beam":
                d_b = float(c.get("d", 2.0))
                u = np.arange(int(d_b * SR)) / SR
                bz = lp(np.sign(np.sin(2 * np.pi * 220 * u)) * 0.5 + np.sin(2 * np.pi * 440 * u) * 0.3, 1800, 2)
                bz *= np.minimum(1.0, u / 0.15) * np.clip((d_b - u) / 0.3, 0.0, 1.0)
                add_stereo(foley_buf, bz, t, 0.016, 0.0)
            elif ty == "glyph":
                add_stereo(foley_buf, mk_tick(rng, 5800), t, 0.06, -0.25)
            elif ty == "morph":
                add_stereo(foley_buf, mk_sweep(rng, 0.8, 500, 3200), t, 0.09, 0.15)
                add_stereo(foley_buf, mk_bell(220, 2.2), t + 0.75, 0.05, 0.0)
            elif ty == "run":
                add_stereo(foley_buf, mk_clack(rng, 1.25), t, 0.24, -0.2)
            elif ty == "cut":
                add_stereo(foley_buf, mk_tick(rng, 4400), t, 0.12, 0.1)
            elif ty == "tick":
                add_stereo(foley_buf, mk_tick(rng, 4800), t, 0.09, 0.15)
            elif ty == "blip":
                add_stereo(foley_buf, mk_blip(2200, 0.035), t, 0.065, 0.25)
            elif ty == "blip_warn":
                add_stereo(foley_buf, mk_blip(1480, 0.055), t, 0.075, 0.2)
                add_stereo(foley_buf, mk_blip(1320, 0.055), t + 0.11, 0.075, 0.2)
            elif ty == "bell_low":
                add_stereo(foley_buf, mk_bell(220, 2.2), t, 0.055, -0.15)
            elif ty == "bell_mid":
                add_stereo(foley_buf, mk_bell(330, 2.0), t, 0.055, 0.2)
            elif ty == "bell_hi":
                add_stereo(foley_buf, mk_bell(440, 2.0), t, 0.05, 0.25)
            elif ty == "bell_chord":
                for j, f in enumerate([220, 330, 440]):
                    add_stereo(foley_buf, mk_bell(f, 2.6), t + j * 0.04, 0.04, -0.2 + j * 0.2)
            elif ty == "cursor":
                add_stereo(foley_buf, mk_blip(1760, 0.045), t, 0.06, 0.35)
                add_stereo(foley_buf, mk_blip(2640, 0.045), t + 0.11, 0.06, 0.35)
            elif ty == "detent":
                for k_d in range(3):
                    add_stereo(foley_buf, mk_detent(rng, 1.0 + k_d * 0.15), t + k_d * 0.08, 0.12, 0.35)
            elif ty == "sweep_up":
                add_stereo(foley_buf, mk_sweep(rng, 0.9, 320, 2600), t, 0.09, 0.2)
            elif ty == "stop":
                stop_t = t
                zoom_end_t = b["end"] + 4.5
                add_stereo(foley_buf, mk_clack(rng, 0.95), t, 0.32, 0.05)
            elif ty == "dive":
                add_stereo(foley_buf, mk_sweep(rng, 1.4, 2400, 260), t, 0.11, 0.0)
                add_stereo(foley_buf, mk_chirp(1.4, 880, 140, 0.8), t, 0.04, 0.0)
                for k_d in range(5):
                    add_stereo(foley_buf, mk_detent(rng, 1.1), t + k_d * 0.16, 0.09, 0.3)
            elif ty == "rotate_sweep":
                add_stereo(foley_buf, mk_chirp(1.8, 180, 320, 0.9), t, 0.045, 0.0)
                add_stereo(foley_buf, mk_sweep(rng, 1.8, 280, 1200), t, 0.075, 0.0)
            elif ty == "pull":
                add_stereo(foley_buf, mk_sweep(rng, 1.6, 260, 2400), t, 0.08, 0.0)
            elif ty == "infinity":
                for j, f in enumerate([220, 330, 440, 550]):
                    add_stereo(foley_buf, mk_bell(f, 3.0), t + j * 0.035, 0.04, -0.3 + 0.2 * j)
            elif ty == "poweroff":
                add_stereo(foley_buf, mk_clack(rng, 0.7), t, 0.24, 0.0)
                add_stereo(foley_buf, mk_chirp(0.68, 1750, 55, 0.55), t + 0.02, 0.075, 0.0)

    # 4. 96 BPM Mathematical Arpeggio + Bass (Harmonic richness follows fields on screen!)
    beat_dur = 60.0 / 96.0
    e8 = beat_dur * 0.5
    bar = beat_dur * 4.0
    scenes = meta["scenes"]
    s06_t = scenes["S06"]["start"]
    s08_t = scenes["S08"]["start"]
    s09_t = scenes["S09"]["start"]

    prog_minor = [
        ("A2", ["A3", "E4", "C4", "E4"]),
        ("F2", ["A3", "F4", "C4", "F4"]),
        ("C3", ["G3", "E4", "C4", "E4"]),
        ("G2", ["G3", "D4", "B3", "D4"]),
    ]
    prog_major = [
        ("A2", ["A3", "E4", "C#4", "E4"]),
        ("E2", ["G#3", "E4", "B3", "E4"]),
        ("D3", ["A3", "F#4", "D4", "F#4"]),
        ("A2", ["A3", "E4", "C#4", "A4"]),
    ]

    t_cur = 1.6
    step_idx = 0
    while t_cur < poweroff_t - 0.5:
        # STOP cuts music dead during S07 pause + cursor measurement setup
        if stop_t is not None and (stop_t + 0.02) <= t_cur < (stop_t + 2.2):
            add_stereo(foley_buf, mk_tick(rng, 3200), t_cur, 0.03, 0.0)
            t_cur += beat_dur
            step_idx = 0
            continue

        bar_idx = int(t_cur // bar) % 4
        if t_cur >= s09_t:
            root_n, arp_notes = prog_major[bar_idx]
            harm = 5
        elif t_cur >= s08_t:
            root_n, arp_notes = prog_minor[bar_idx]
            harm = 5
        elif t_cur >= s06_t:
            root_n, arp_notes = prog_minor[bar_idx]
            harm = 4
        else:
            root_n, arp_notes = prog_minor[bar_idx]
            harm = 2

        note_s = arp_notes[step_idx % 4]
        pan = -0.18 if (step_idx % 2 == 0) else 0.18
        vel = 0.052 if (step_idx % 4 == 0) else 0.036
        add_stereo(music_buf, mk_pluck(note_hz(note_s), harmonics=harm, d=0.68), t_cur, vel, pan)

        if step_idx % 8 == 0:
            add_stereo(music_buf, mk_bass(note_hz(root_n), bar * 0.9), t_cur, 0.055, 0.0)

        t_cur += e8
        step_idx += 1

    # Fade music smoothly before CRT poweroff
    music_env = np.clip((poweroff_t - 0.25 - tt) / 1.0, 0.0, 1.0)
    music_buf *= music_env[:, None]

    # 5. Duck & carve 300 Hz - 4 kHz band under narration so voice is crystal clear
    b_env, a_env = signal.butter(1, 5.0 / (SR * 0.5), btype="low")
    duck_env = signal.lfilter(b_env, a_env, vo_mask)
    gain_duck = 1.0 - 0.45 * duck_env

    music_mid = notch_band(music_buf, 300.0, 4000.0)
    music_carved = music_buf - 0.45 * duck_env[:, None] * music_mid
    music_final = music_carved * gain_duck[:, None]

    foley_final = foley_buf * (1.0 - 0.25 * duck_env[:, None])

    mix = np.stack([voice_buf, voice_buf], axis=1) + music_final + foley_final
    peak = np.max(np.abs(mix)) + 1e-9
    if peak > 0.92:
        mix *= 0.92 / peak

    raw_mix = os.path.join(HERE, "build", "raw_mix.wav")
    wavfile.write(raw_mix, SR, (np.clip(mix, -1.0, 1.0) * 32767.0).astype(np.int16))

    # 6. Two-pass FFmpeg loudnorm to -14 LUFS, true peak <= -1.0 dB
    p1 = subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-i", raw_mix,
        "-af", "loudnorm=I=-14:TP=-1.0:LRA=9:print_format=json",
        "-f", "null", "-"
    ], capture_output=True, text=True, check=True)
    js_txt = p1.stderr[p1.stderr.rfind("{"): p1.stderr.rfind("}") + 1]
    stats = json.loads(js_txt)

    af_p2 = (
        f"loudnorm=I=-14:TP=-1.0:LRA=9:linear=true:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}"
    )

    out_wav = os.path.join(HERE, "audio.wav")
    out_flac = os.path.join(HERE, "audio.flac")

    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", raw_mix, "-af", af_p2, "-ar", str(SR), "-c:a", "pcm_s16le", out_wav
    ], check=True)

    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", out_wav, "-c:a", "flac", "-compression_level", "8", out_flac
    ], check=True)

    print(f"Mastered audio -> {out_wav} & {out_flac} (input_I={stats['input_i']}, target=-14 LUFS)")


if __name__ == "__main__":
    main()
