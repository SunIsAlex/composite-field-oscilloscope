#!/usr/bin/env python3
"""
Generate high-school physics & ODE narration via edge-tts, measure exact durations,
and write beats.json, beats_data.js, and composite_field.srt.
"""
import asyncio
import json
import os
import subprocess
import sys

try:
    import edge_tts
except ImportError:
    print("ERROR: edge_tts is required", file=sys.stderr)
    sys.exit(1)

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE_DIR = os.path.join(HERE, "build", "tts_cache")
os.makedirs(CACHE_DIR, exist_ok=True)

VOICE = "zh-CN-YunyangNeural"
RATE = "-1%"
PITCH = "-2Hz"

# Each beat: (id, scene, lead_pad_s, tail_pad_s, tts_text, sub_lines_zh, formula_key, cues)
BEATS_SPEC = [
    # ---------------- S01: CRT Power-On & Overview ----------------
    (
        "s01_01", "S01", 1.1, 0.35,
        "高中物理里的圆周运动、摆线配速和等效重力场，在示波器电子束眼里，其实画着同一条轨迹。",
        ["高中物理里的圆周、摆线配速与等效重力场，", "在示波器电子束眼里，其实遵从同一条规律。"],
        "eq_s01_master",
        [{"offset": -0.9, "type": "ignite"}, {"offset": 0.1, "type": "beam", "dur": 2.2}]
    ),
    (
        "s01_02", "S01", 0.25, 0.55,
        "今天我们用示波器做物理实验，再亲手把背后的微分方程、线性无关与叠加原理彻底拆开。",
        ["今天我们用一台示波器，从单磁场圆周出发，", "亲手拆开微分方程、线性无关与叠加原理。"],
        "eq_s01_master",
        [{"offset": 0.4, "type": "glyph"}, {"offset": 3.8, "type": "morph"}]
    ),

    # ---------------- S02: Single Magnetic Field Circular Motion & ODE ----------------
    (
        "s02_01", "S02", 0.35, 0.35,
        "先看最基础的单磁场。向里匀强磁场中，正电荷受到的洛伦兹力永远垂直于速度。",
        ["先看单磁场：向里匀强磁场 B ⊗ 中，", "正电荷 +q 所受洛伦兹力 F_B 永远垂直于速度 v。"],
        "eq_s02_lorentz",
        [{"offset": 0.0, "type": "run"}, {"offset": 1.2, "type": "blip"}]
    ),
    (
        "s02_02", "S02", 0.25, 0.35,
        "因为力不做功，速率始终恒定，粒子以角速度欧米伽 c 等于 q B 比 m 做匀速圆周运动。",
        ["洛伦兹力不做功，速率 |v| 恒定，", "粒子以角速度 ω_c = qB/m 做匀速圆周运动。"],
        "eq_s02_lorentz",
        [{"offset": 1.8, "type": "tick"}]
    ),
    (
        "s02_03", "S02", 0.25, 0.40,
        "把牛顿第二定律写进水平与竖直两个方向：x方向加速度取决于y速度，y方向加速度取决于x速度。",
        ["写下牛顿第二定律分量式：dv_x/dt = -ω_c v_y，", "dv_y/dt = +ω_c v_x，两方向互相耦合。"],
        "eq_s02_coupled",
        [{"offset": 0.6, "type": "glyph"}, {"offset": 3.5, "type": "tick"}]
    ),
    (
        "s02_04", "S02", 0.25, 0.45,
        "消元会得到实数二阶方程；如果合并成复速度 v 等于 v x 加 i v y，它就化简为一句一阶方程：v 导数等于 i 欧米伽 c v。",
        ["消元得二阶方程 d²v_x/dt² + ω_c² v_x = 0；", "若合为复速度 v = v_x + i v_y，则化为一阶 dv/dt = iω_c v。"],
        "eq_s02_complex",
        [{"offset": 1.5, "type": "bell_low"}, {"offset": 5.5, "type": "blip"}]
    ),

    # ---------------- S03: How High Schoolers Solve ODEs ----------------
    (
        "s03_01", "S03", 0.40, 0.35,
        "别被“微分方程”四个字吓到。代数方程找的是未知数，而微分方程找的是一个满足导数关系的未知函数。",
        ["代数方程找“未知数”，", "而微分方程找的是满足导数关系的“未知函数”。"],
        "eq_s02_second_order",
        [{"offset": 0.0, "type": "cut"}, {"offset": 2.4, "type": "glyph"}]
    ),
    (
        "s03_02", "S03", 0.25, 0.35,
        "先看实数路线：v x 求两次导数，要等于负的欧米伽 c 平方乘它自己。高中求导表里，谁连求两次导还能变回负的自己？",
        ["路线一：什么函数连求两次导数，", "能变回负的 ω_c² 乘以它自己？"],
        "eq_s03_guess_cos",
        [{"offset": 2.2, "type": "tick"}]
    ),
    (
        "s03_03", "S03", 0.25, 0.40,
        "正是余弦和正弦！余弦求导变负正弦，再求一次导变回负余弦；正弦连求两次导同样满足方程。",
        ["正是 cos(ω_c t) 与 sin(ω_c t)！", "两者连求两次导数，都精确满足 d²v_x/dt² = -ω_c² v_x。"],
        "eq_s03_guess_sin",
        [{"offset": 1.4, "type": "bell_mid"}, {"offset": 4.2, "type": "bell_hi"}]
    ),
    (
        "s03_04", "S03", 0.25, 0.40,
        "再看复数路线，高二就会的分离变量：把 v 挪到左边，d t 挪到右边，两边同时求原函数，立刻得到对数等于 i 欧米伽 c t 加常数。",
        ["路线二（分离变量）：dv/v = iω_c dt，", "两边积分得 ln v = iω_c t + C_0 ⇒ v(t) = C e^{iω_c t}。"],
        "eq_s03_int",
        [{"offset": 1.0, "type": "tick"}, {"offset": 4.8, "type": "blip"}]
    ),
    (
        "s03_05", "S03", 0.25, 0.50,
        "用欧拉公式展开 e 的 i 欧米伽 c t 次方，它正好把余弦与正弦捆成了一对！三条数学路径在原点完美重合。",
        ["由欧拉公式 e^{iω_c t} = cos(ω_c t) + i sin(ω_c t)，", "实数正余弦解法与复指数解法完全等价。"],
        "eq_s03_euler",
        [{"offset": 1.2, "type": "bell_chord"}]
    ),

    # ---------------- S04: What is Linear Independence ----------------
    (
        "s04_01", "S04", 0.40, 0.35,
        "问题来了：余弦和正弦都是解，那它们之间是什么关系？这就叫“线性无关”。先看左边的二维向量。",
        ["余弦和正弦都是解，什么叫“线性无关”？", "先看左屏的二维平面向量对比。"],
        "eq_s04_indep_def",
        [{"offset": 0.0, "type": "cut"}, {"offset": 3.0, "type": "tick"}]
    ),
    (
        "s04_02", "S04", 0.25, 0.35,
        "如果两个向量共线，其中一个只是另一个的伸缩倍数，它们就叫线性相关——无论怎么相加减，永远被锁在一条直线上。",
        ["共线向量只是彼此的伸缩倍数（线性相关），", "怎么组合都走不出一条直线的牢笼。"],
        "eq_s04_indep_def",
        [{"offset": 2.4, "type": "blip"}]
    ),
    (
        "s04_03", "S04", 0.25, 0.40,
        "只有不共线的两个向量，彼此谁也代替不了谁，才能撑开整个二维平面。回到右边的函数波形也是一样！",
        ["不共线的两个向量彼此独立（线性无关），", "才能作为坐标轴撑开整个二维空间。"],
        "eq_s04_eval_t0",
        [{"offset": 1.8, "type": "bell_mid"}]
    ),
    (
        "s04_04", "S04", 0.25, 0.50,
        "用琥珀游标锁死两个时刻：t 等于 0 时，余弦等于 1、正弦等于 0，逼出 k 1 为 0；四分之一周期时正弦为 1、余弦为 0，逼出 k 2 为 0。谁也凑不出谁，这就是函数的线性无关。",
        ["t=0 测得 (1, 0) 迫使 k_1=0；t=π/(2ω_c) 测得 (0, 1) 迫使 k_2=0。", "正余弦互不为常数倍，正是解空间的两根正交轴。"],
        "eq_s04_eval_tpi",
        [{"offset": 1.2, "type": "cursor"}, {"offset": 4.2, "type": "cursor"}]
    ),

    # ---------------- S05: How & Why Superposition Works ----------------
    (
        "s05_01", "S05", 0.40, 0.35,
        "那线性无关的解怎么叠加、又为什么要叠加？“怎么叠加”看的是方程的线性：把两个解分别乘常数 C1、C2 再相加，代回方程，常数能直接提出来，结果仍然归零。",
        ["怎么叠加？线性算符满足 L(C_1 y_1 + C_2 y_2) = C_1 L(y_1) + C_2 L(y_2) = 0。", "常系数线性组合后，依然精确满足原微分方程。"],
        "eq_s05_super_lin",
        [{"offset": 0.0, "type": "cut"}, {"offset": 3.5, "type": "bell_mid"}]
    ),
    (
        "s05_02", "S05", 0.25, 0.40,
        "一旦遇到带平方的非线性方程，交叉项 2 C1 C2 y1 y2 立刻冒头破坏平衡，就不能随便叠加。正因为磁力方程是线性的，才允许自由叠加。",
        ["反例警示：非线性项 y² 会产生 2C_1 C_2 y_1 y_2 ≠ 0 交叉项，叠加失效。", "正因洛伦兹方程严格线性，解才拥有叠加特权。"],
        "eq_s05_nonlinear",
        [{"offset": 1.0, "type": "blip_warn"}]
    ),
    (
        "s05_03", "S05", 0.25, 0.35,
        "而“为什么要叠加”？看看右边示波器的两个旋钮 C1 和 C2。如果锁死 C2 等于 0，只留一个解，你只能调节振幅，永远凑不出任意方向和大小的初速度箭头。",
        ["为什么要叠加？若锁死 C_2 = 0 只剩单旋钮，", "再怎么调也匹配不了任意二维初速度 (v_x0, v_y0)。"],
        "eq_s05_general_ic",
        [{"offset": 2.2, "type": "detent"}, {"offset": 3.8, "type": "detent"}]
    ),
    (
        "s05_04", "S05", 0.25, 0.50,
        "同时拧动线性无关的两个旋钮 C1 和 C2，双自由度才能唯一锁死任意初速度，把“所有可能的运动”一网打尽。",
        ["同时开放 C_1 与 C_2 两个线性无关自由度，", "才能唯一覆盖任意初始条件——这就是通解的全部意义。"],
        "eq_s05_general_ic",
        [{"offset": 0.8, "type": "detent"}, {"offset": 2.2, "type": "bell_chord"}]
    ),

    # ---------------- S06: Adding E-Field (Inhomogeneous ODE & Pace Method) ----------------
    (
        "s06_01", "S06", 0.40, 0.35,
        "现在，我们在通道二拧入竖直向下的匀强电场 E。微分方程右边不再是 0，而是长出一个恒定的非齐次驱动项负 i a E。",
        ["现在加入竖直向下匀强电场 E（琥珀通道）：", "方程右端不再为零，出现恒定驱动项：dv/dt - iω_c v = -i a_E。"],
        "eq_s06_inhom",
        [{"offset": 0.0, "type": "cut"}, {"offset": 1.8, "type": "sweep_up"}]
    ),
    (
        "s06_02", "S06", 0.25, 0.40,
        "右边的常数怎么消掉？先猜一个最简单的“不动常数特解”v p，让导数为 0，解得 v p 等于 E 比 B——电场力与洛伦兹力恰好平衡，这正是高中物理著名的配速法！",
        ["第一步找特解：令 dv_p/dt = 0，得 v_p = E/B（沿 +x 匀速）。", "特解的物理本质，就是洛伦兹力抵消电场的“配速”！"],
        "eq_s06_particular",
        [{"offset": 2.5, "type": "cursor"}, {"offset": 5.5, "type": "bell_mid"}]
    ),
    (
        "s06_03", "S06", 0.25, 0.45,
        "随后定义相对速度 u 等于 v 减 v p，两式一减，驱动项彻底消失，u 退化回单磁场的纯粹圆周旋转。把特解与齐次通解一叠加，复杂复合场直接还原为匀速漂移加圆周旋转。",
        ["令 u = v - v_p 相减消去驱动项，u 退回单磁场圆周运动。", "总解 v(t) = v_p + (v_0 - v_p) e^{iω_c t}：均匀漂移 + 等速旋转。"],
        "eq_s06_shift",
        [{"offset": 2.2, "type": "tick"}, {"offset": 6.0, "type": "bell_chord"}]
    ),

    # ---------------- S07: Cycloids, STOP & Knob Zoom ----------------
    (
        "s07_01", "S07", 0.35, 0.35,
        "看示波器现场合成为一条真实轨迹：改变初速度，粒子时而走出平衡直线，时而在静止释放时画出尖锐摆线，或画出打结的余摆线。",
        ["初速度不同，特解与圆周合成三种形态：", "平衡直线 (v_0 = v_p)、尖点摆线 (v_0 = 0)、余摆线。"],
        "eq_s06_shift",
        [{"offset": 1.4, "type": "blip"}, {"offset": 4.2, "type": "blip"}]
    ),
    (
        "s07_02", "S07", 0.25, 0.65,
        "触发继电器 STOP 定格在最低波谷，拧动旋钮放大五倍！",
        ["触发 STOP 继电器定格，Knob Zoom 五倍放大波谷！"],
        "eq_s07_peaks",
        [{"offset": 0.3, "type": "stop"}, {"offset": 1.4, "type": "dive"}]
    ),
    (
        "s07_03", "S07", 0.30, 0.50,
        "琥珀游标实时测出：最大偏移量恰好是两倍回转半径 2 R 等于 2 m E 比 q B 平方，最大速率正好是两倍配速。每一格读数都在复述同一个数学解。",
        ["琥珀游标实测：|y_max| = 2R = 2mE/(qB²)，", "最值速率 |v|_max = 2v_p = 2E/B，像素级验证精确吻合。"],
        "eq_s07_peaks",
        [{"offset": 0.4, "type": "cursor"}, {"offset": 3.8, "type": "cursor"}]
    ),

    # ---------------- S08: Gravity + E-Field -> Tilted Equivalent Field ----------------
    (
        "s08_01", "S08", 0.45, 0.35,
        "最后一步，再把重力场 m g 加进来！如果水平有电场 3 份，竖直有重力 4 份，两条恒力矢量立刻合成为一股斜向下的等效重力 F eq 等于 5 份。",
        ["再接入重力场 m g（如水平 qE : 竖直 mg = 3 : 4）：", "两恒力合成为斜向等效重力 F_eq = qE + mg（5 份，偏角 36.9°）。"],
        "eq_s08_feq",
        [{"offset": 0.0, "type": "cut"}, {"offset": 2.8, "type": "bell_mid"}]
    ),
    (
        "s08_02", "S08", 0.30, 0.40,
        "不需要背任何新公式！只需把整片示波器坐标网格顺滑旋转 36 点 9 度去对齐等效场，微分方程竟长得一模一样。",
        ["不必重背公式：将示波器刻度网格旋转 36.9° 对齐 F_eq，", "旋转系下方程依然是 dv'/dt - iω_c v' = -i F_eq/m！"],
        "eq_s08_rotated",
        [{"offset": 1.8, "type": "rotate_sweep"}]
    ),
    (
        "s08_03", "S08", 0.25, 0.50,
        "因此粒子沿着与等效场垂直的斜向直线匀速配速漂移，同时做圆周叠加，画出一串斜向摆线，最大偏距同样一次读出。",
        ["粒子垂直于等效场斜向漂移 v_p = F_eq/(qB) 并叠加圆周，", "偏距极值直接照搬得出 d_max = 2m F_eq/(q²B²)。"],
        "eq_s08_rotated",
        [{"offset": 2.4, "type": "cursor"}, {"offset": 5.2, "type": "bell_chord"}]
    ),

    # ---------------- S09: Unified Finale & CRT Power-Off ----------------
    (
        "s09_01", "S09", 0.40, 0.45,
        "拉远镜头，单磁场圆周、电磁复合摆线与等效重力斜摆线同屏并行——全部都是齐次旋转加特解漂移的一次线性叠加。",
        ["镜头拉远：单磁场圆周、电磁摆线与等效场斜摆线，", "全部统一于同一方程：v(t) = v_p + (v_0 - v_p) e^{iω_c t}。"],
        "eq_s01_master",
        [{"offset": 0.0, "type": "pull"}, {"offset": 3.5, "type": "infinity"}]
    ),
    (
        "s09_02", "S09", 0.25, 1.45,
        "吃透了线性无关与特解，高中的复合场运动，不过是示波器里一道简单的线性叠加。",
        ["看清特解与线性无关的叠加结构，", "千变万化的复合场，不过是这一行简洁方程。"],
        "eq_s01_master",
        [{"offset": 4.2, "type": "poweroff"}]
    ),
]


async def synth_one(idx, bid, text):
    mp3_path = os.path.join(CACHE_DIR, f"{bid}.mp3")
    wav_path = os.path.join(CACHE_DIR, f"{bid}.wav")
    if not os.path.exists(wav_path) or os.path.getsize(wav_path) < 2000:
        if not os.path.exists(mp3_path) or os.path.getsize(mp3_path) < 1000:
            comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
            await comm.save(mp3_path)
        subprocess.run([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", mp3_path,
            "-af", "silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,apad=pad_dur=0.04",
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", wav_path
        ], check=True)
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", wav_path
    ]).decode().strip()
    return float(probe), wav_path


async def main():
    beats = []
    srt_lines = []
    cur_t = 0.0
    srt_idx = 1

    for idx, (bid, scene, lead, tail, tts_text, sub_lines, fkey, cues) in enumerate(BEATS_SPEC):
        dur_vo, wav_path = await synth_one(idx, bid, tts_text)
        start = round(cur_t, 3)
        vo_start = round(cur_t + lead, 3)
        vo_end = round(vo_start + dur_vo, 3)
        end = round(vo_end + tail, 3)
        cur_t = end

        ev_list = []
        for c in cues:
            ev_t = round(max(0.0, vo_start + c["offset"]), 3)
            item = {"t": ev_t, "type": c["type"]}
            if "dur" in c:
                item["d"] = c["dur"]
            ev_list.append(item)

        beats.append({
            "id": bid,
            "scene": scene,
            "start": start,
            "end": end,
            "voice_start": vo_start,
            "voice_end": vo_end,
            "voice_dur": round(dur_vo, 3),
            "wav": os.path.relpath(wav_path, HERE),
            "subtitles": sub_lines,
            "formula_key": fkey,
            "cues": ev_list,
        })

        def fmt_srt(t):
            h = int(t // 3600)
            m = int((t % 3600) // 60)
            s = int(t % 60)
            ms = int(round((t - int(t)) * 1000))
            if ms >= 1000:
                ms -= 1000
                s += 1
            return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

        srt_lines.append(f"{srt_idx}\n{fmt_srt(vo_start)} --> {fmt_srt(vo_end)}\n" + "\n".join(sub_lines) + "\n")
        srt_idx += 1

    total_dur = round(cur_t, 3)
    poweroff_t = round(total_dur - 0.95, 3)

    # Compute scene boundaries directly from beats
    scenes = {}
    for b in beats:
        sc = b["scene"]
        if sc not in scenes:
            scenes[sc] = {"start": b["start"], "end": b["end"]}
        else:
            scenes[sc]["end"] = b["end"]

    data = {
        "title": "复合场粒子运动：从单磁场圆周到等效场与微分方程",
        "width": 1920,
        "height": 1080,
        "fps": 30,
        "duration": total_dur,
        "poweroff": [poweroff_t, round(poweroff_t + 0.72, 3)],
        "bpm": 96,
        "scenes": scenes,
        "beats": beats,
    }

    with open(os.path.join(HERE, "beats.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with open(os.path.join(HERE, "beats_data.js"), "w", encoding="utf-8") as f:
        f.write("window.__BEATS_DATA__ = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")

    with open(os.path.join(HERE, "composite_field.srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    print(f"Synthesized {len(beats)} beats, total duration = {total_dur:.2f}s, scenes = {list(scenes.keys())}")


if __name__ == "__main__":
    asyncio.run(main())
