// Four-channel P31 Phosphor Oscilloscope Engine
// Channels:
//   traceCtx : #4DFF88 (Primary beam traces, trajectories, waves, afterglow ghosts)
//   hotCtx   : #E6FFEC (White-hot beam spots, vector joints, newly lit edges)
//   amberCtx : #FFB547 (Channel 2: measurement cursors, v_p drift, E/g/F_eq vectors, alerts)
//   uiCtx    : #8DFFB0 (Fixed-to-glass HUD, TeX formulas, monospace readouts, subtitles)

(function () {
  const W = 1920;
  const H = 1080;

  const COL_BG = '#010402';
  const COL_TR = '#4DFF88';
  const COL_UI = '#8DFFB0';
  const COL_HOT = '#E6FFEC';
  const COL_AMB = '#FFB547';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  class PhosphorEngine {
    constructor(mainCanvas) {
      this.mainCanvas = mainCanvas;
      this.mainCtx = mainCanvas.getContext('2d', { alpha: false });

      this.traceCanvas = makeCanvas(W, H);
      this.hotCanvas = makeCanvas(W, H);
      this.amberCanvas = makeCanvas(W, H);
      this.uiCanvas = makeCanvas(W, H);

      this.traceCtx = this.traceCanvas.getContext('2d');
      this.hotCtx = this.hotCanvas.getContext('2d');
      this.amberCtx = this.amberCanvas.getContext('2d');
      this.uiCtx = this.uiCanvas.getContext('2d');

      // Composition & multi-scale bloom offscreen buffers
      this.compCanvas = makeCanvas(W, H);
      this.compCtx = this.compCanvas.getContext('2d');

      this.bloomSrc = makeCanvas(W, H);
      this.bloomSrcCtx = this.bloomSrc.getContext('2d');

      this.bloomPasses = [
        { c: makeCanvas(W / 2, H / 2), blur: 1.5, weight: 0.45 },
        { c: makeCanvas(W / 4, H / 4), blur: 2.2, weight: 0.38 },
        { c: makeCanvas(W / 8, H / 8), blur: 2.8, weight: 0.28 },
        { c: makeCanvas(W / 16, H / 16), blur: 3.2, weight: 0.18 },
      ].map((p) => ({ ...p, ctx: p.c.getContext('2d') }));

      // Precomputed static ambient + vignette backdrop
      this.bgCanvas = this._buildBackdrop();
      // Precomputed dither tile to prevent 8-bit green banding
      this.ditherPattern = this._buildDitherPattern();

      // Cache rasterized MathJax SVG canvases
      this.texCache = new Map();
      this.inlineCache = new Map();
    }

    _buildBackdrop() {
      const c = makeCanvas(W, H);
      const ctx = c.getContext('2d');
      ctx.fillStyle = COL_BG;
      ctx.fillRect(0, 0, W, H);

      // Faint P31 center phosphor ambient (#0B2412)
      const grad = ctx.createRadialGradient(W * 0.5, H * 0.52, 20, W * 0.5, H * 0.52, 1080);
      grad.addColorStop(0, 'rgba(11, 36, 18, 0.58)');
      grad.addColorStop(0.6, 'rgba(11, 36, 18, 0.22)');
      grad.addColorStop(1, 'rgba(1, 4, 2, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      return c;
    }

    _buildDitherPattern() {
      const sz = 128;
      const c = makeCanvas(sz, sz);
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(sz, sz);
      let s = 1337;
      const rand = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor((rand() - 0.5) * 4 + 128);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 6;
      }
      ctx.putImageData(img, 0, 0);
      return this.compCtx.createPattern(c, 'repeat');
    }

    async preloadFormulas(latexDict) {
      const entries = Object.entries(latexDict || {});
      await Promise.all(
        entries.map(async ([key, svgHtml]) => {
          // Force pure white stroke/fill for clean offscreen tinting
          const cleanSvg = svgHtml
            .replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ')
            .replace(/currentColor/g, '#FFFFFF');
          const blob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          try {
            const img = await new Promise((resolve, reject) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.onerror = reject;
              im.src = url;
            });
            // Parse intrinsic ex dimensions and scale crisply (~48px base cap height)
            const wEx = parseFloat((cleanSvg.match(/width="([\d.]+)ex"/) || [])[1] || '15');
            const hEx = parseFloat((cleanSvg.match(/height="([\d.]+)ex"/) || [])[1] || '3');
            const targetH = Math.round(hEx * 24);
            const targetW = Math.round(wEx * 24);

            const makeTinted = (color) => {
              const off = makeCanvas(Math.max(4, targetW), Math.max(4, targetH));
              const octx = off.getContext('2d');
              octx.drawImage(img, 0, 0, targetW, targetH);
              octx.globalCompositeOperation = 'source-in';
              octx.fillStyle = color;
              octx.fillRect(0, 0, targetW, targetH);
              return off;
            };

            this.texCache.set(key, {
              ui: makeTinted(COL_UI),
              hot: makeTinted(COL_HOT),
              amber: makeTinted(COL_AMB),
              w: targetW,
              h: targetH,
            });
          } finally {
            URL.revokeObjectURL(url);
          }
        })
      );
    }

    async preloadInlineFormulas(inlineDict) {
      const entries = Object.entries(inlineDict || {});
      const EX_PX = 18.2; // crisp match to 35px Noto Serif SC x-height
      await Promise.all(
        entries.map(async ([expr, info]) => {
          const cleanSvg = info.svg
            .replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ')
            .replace(/currentColor/g, '#FFFFFF');
          const blob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          try {
            const img = await new Promise((resolve, reject) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.onerror = reject;
              im.src = url;
            });
            const targetW = Math.max(4, Math.round(info.wEx * EX_PX));
            const targetH = Math.max(4, Math.round(info.hEx * EX_PX));
            const vaPx = (info.vaEx || 0) * EX_PX;

            // Render at 2x internally for razor sharpness
            const off = makeCanvas(targetW * 2, targetH * 2);
            const octx = off.getContext('2d');
            octx.drawImage(img, 0, 0, targetW * 2, targetH * 2);
            octx.globalCompositeOperation = 'source-in';
            octx.fillStyle = COL_UI;
            octx.fillRect(0, 0, targetW * 2, targetH * 2);

            this.inlineCache.set(expr, { canvas: off, w: targetW, h: targetH, vaPx });
          } finally {
            URL.revokeObjectURL(url);
          }
        })
      );
    }

    clear() {
      this.traceCtx.clearRect(0, 0, W, H);
      this.hotCtx.clearRect(0, 0, W, H);
      this.amberCtx.clearRect(0, 0, W, H);
      this.uiCtx.clearRect(0, 0, W, H);
    }

    // Unified World-to-Screen transform: cam = { cx, cy, zoom, rotDeg, sx, sy }
    // sx, sy default to screen center (W/2, H/2); 100 world units = 1 graticule div at zoom=1.
    w2s(wx, wy, cam) {
      const zoom = cam.zoom || 1;
      const dx = wx - (cam.cx || 0);
      const dy = wy - (cam.cy || 0);
      const rad = ((cam.rotDeg || 0) * Math.PI) / 180;
      const cosR = Math.cos(rad);
      const sinR = Math.sin(rad);
      // Standard math Y up -> screen Y down, rotated CCW by rotDeg
      const rx = dx * cosR - dy * sinR;
      const ry = dx * sinR + dy * cosR;
      return [
        (cam.sx ?? W * 0.5) + rx * zoom,
        (cam.sy ?? H * 0.5) - ry * zoom,
      ];
    }

    // Draw refining dotted graticule & 0.2-div ticked axes behind world traces
    drawGraticule(cam, alpha = 1.0) {
      if (alpha <= 0.01) return;
      const ctx = this.uiCtx;
      const zoom = cam.zoom || 1;
      const rad = ((cam.rotDeg || 0) * Math.PI) / 180;
      const sx0 = cam.sx ?? W * 0.5;
      const sy0 = cam.sy ?? H * 0.5;
      const cx = cam.cx || 0;
      const cy = cam.cy || 0;

      // Determine octave scaling factor in powers of 5 so grid stays comfortable on screen
      const divBase = 100; // 100 world units = 1 major div at zoom=1
      let step = divBase;
      while (step * zoom > 240) step /= 5;
      while (step * zoom < 48) step *= 5;
      const fineStep = step / 5;
      const fineAlpha = Math.max(0, Math.min(1, (fineStep * zoom - 16) / 30));

      ctx.save();
      ctx.translate(sx0, sy0);
      ctx.rotate(-rad);
      ctx.scale(zoom, -zoom);
      ctx.translate(-cx, -cy);

      // Compute conservative world bounding box covering rotated 1920x1080 frame
      const halfSpan = (Math.hypot(W, H) * 0.52) / zoom;
      const xMin = Math.floor((cx - halfSpan) / step) * step;
      const xMax = Math.ceil((cx + halfSpan) / step) * step;
      const yMin = Math.floor((cy - halfSpan) / step) * step;
      const yMax = Math.ceil((cy + halfSpan) / step) * step;

      // Helper for constant screen-px strokes
      const px = 1 / zoom;

      // Fine subdivision dotted lines when zoomed in
      if (fineAlpha > 0.04) {
        ctx.strokeStyle = `rgba(141, 255, 176, ${(0.09 * fineAlpha * alpha).toFixed(3)})`;
        ctx.lineWidth = 1.0 * px;
        ctx.setLineDash([2 * px, 8 * px]);
        ctx.beginPath();
        for (let x = xMin; x <= xMax; x += fineStep) {
          ctx.moveTo(x, yMin);
          ctx.lineTo(x, yMax);
        }
        for (let y = yMin; y <= yMax; y += fineStep) {
          ctx.moveTo(xMin, y);
          ctx.lineTo(xMax, y);
        }
        ctx.stroke();
      }

      // Major dotted graticule
      ctx.strokeStyle = `rgba(141, 255, 176, ${(0.18 * alpha).toFixed(3)})`;
      ctx.lineWidth = 1.2 * px;
      ctx.setLineDash([2.5 * px, 7.5 * px]);
      ctx.beginPath();
      for (let x = xMin; x <= xMax; x += step) {
        if (Math.abs(x) < 1e-4) continue;
        ctx.moveTo(x, yMin);
        ctx.lineTo(x, yMax);
      }
      for (let y = yMin; y <= yMax; y += step) {
        if (Math.abs(y) < 1e-4) continue;
        ctx.moveTo(xMin, y);
        ctx.lineTo(xMax, y);
      }
      ctx.stroke();

      // Solid central X & Y axes + 0.2-div tick marks
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(141, 255, 176, ${(0.36 * alpha).toFixed(3)})`;
      ctx.lineWidth = 1.5 * px;
      ctx.beginPath();
      ctx.moveTo(xMin, 0);
      ctx.lineTo(xMax, 0);
      ctx.moveTo(0, yMin);
      ctx.lineTo(0, yMax);
      const tickHalf = 4.5 * px;
      const tickStep = step / 5;
      for (let x = xMin; x <= xMax; x += tickStep) {
        const major = Math.abs(Math.round(x / step) * step - x) < 1e-4;
        const th = major ? tickHalf * 1.65 : tickHalf;
        ctx.moveTo(x, -th);
        ctx.lineTo(x, th);
      }
      for (let y = yMin; y <= yMax; y += tickStep) {
        const major = Math.abs(Math.round(y / step) * step - y) < 1e-4;
        const th = major ? tickHalf * 1.65 : tickHalf;
        ctx.moveTo(-th, y);
        ctx.lineTo(th, y);
      }
      ctx.stroke();

      ctx.restore();
      return { divWorld: step };
    }

    // Draw polyline with fast-beam dimming on steep/high-speed screen segments
    drawBeamCurve(ptsScreen, opts = {}) {
      if (!ptsScreen || ptsScreen.length < 2) return;
      const channel = opts.channel || 'trace';
      const ctx =
        channel === 'amber'
          ? this.amberCtx
          : channel === 'hot'
          ? this.hotCtx
          : channel === 'ui'
          ? this.uiCtx
          : this.traceCtx;
      const color =
        channel === 'amber'
          ? COL_AMB
          : channel === 'hot'
          ? COL_HOT
          : channel === 'ui'
          ? COL_UI
          : COL_TR;
      const baseWidth = opts.width ?? 2.3;
      const baseAlpha = opts.alpha ?? 0.95;
      const dimSteep = opts.dimSteep ?? true;
      const fadeAge = opts.fadeAge ?? false;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;

      if (!dimSteep && !fadeAge) {
        ctx.globalAlpha = baseAlpha;
        ctx.lineWidth = baseWidth;
        if (opts.dash) ctx.setLineDash(opts.dash);
        ctx.beginPath();
        ctx.moveTo(ptsScreen[0][0], ptsScreen[0][1]);
        for (let i = 1; i < ptsScreen.length; i++) {
          ctx.lineTo(ptsScreen[i][0], ptsScreen[i][1]);
        }
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Segment-by-segment rendering so steep vertical edges and older points dim naturally
      if (opts.dash) ctx.setLineDash(opts.dash);
      let avgStep = 0;
      for (let i = 1; i < ptsScreen.length; i++) {
        avgStep += Math.hypot(ptsScreen[i][0] - ptsScreen[i - 1][0], ptsScreen[i][1] - ptsScreen[i - 1][1]);
      }
      avgStep = Math.max(1e-3, avgStep / (ptsScreen.length - 1));

      for (let i = 1; i < ptsScreen.length; i++) {
        const x0 = ptsScreen[i - 1][0];
        const y0 = ptsScreen[i - 1][1];
        const x1 = ptsScreen[i][0];
        const y1 = ptsScreen[i][1];
        const dx = x1 - x0;
        const dy = y1 - y0;
        const ds = Math.hypot(dx, dy);
        if (ds < 0.05) continue;

        let a = baseAlpha;
        if (dimSteep) {
          const steepFactor = Math.abs(dy) / ds; // 1 on vertical, 0 on horizontal
          const speedRatio = Math.min(1.8, ds / avgStep);
          const beamFactor = 1.0 - 0.40 * steepFactor * 0.5 - 0.25 * Math.max(0, speedRatio - 1.0);
          a *= Math.max(0.48, Math.min(1.0, beamFactor));
        }
        if (fadeAge) {
          const frac = i / (ptsScreen.length - 1);
          a *= 0.14 + 0.86 * Math.pow(frac, 1.55);
        }
        ctx.globalAlpha = a;
        ctx.lineWidth = baseWidth;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawCircleScreen(sx, sy, rPx, opts = {}) {
      if (rPx < 0.5) return;
      const channel = opts.channel || 'trace';
      const ctx = channel === 'amber' ? this.amberCtx : channel === 'hot' ? this.hotCtx : channel === 'ui' ? this.uiCtx : this.traceCtx;
      const color = channel === 'amber' ? COL_AMB : channel === 'hot' ? COL_HOT : channel === 'ui' ? COL_UI : COL_TR;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = opts.width ?? 2.2;
      ctx.globalAlpha = opts.alpha ?? 0.92;
      if (opts.dash) ctx.setLineDash(opts.dash);
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, opts.a0 ?? 0, opts.a1 ?? Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawVectorScreen(x0, y0, x1, y1, opts = {}) {
      const channel = opts.channel || 'trace';
      const ctx = channel === 'amber' ? this.amberCtx : channel === 'hot' ? this.hotCtx : channel === 'ui' ? this.uiCtx : this.traceCtx;
      const color = channel === 'amber' ? COL_AMB : channel === 'hot' ? COL_HOT : channel === 'ui' ? COL_UI : COL_TR;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      if (len < 2) return;
      const ang = Math.atan2(dy, dx);
      const head = Math.min(opts.head ?? 13, len * 0.42);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = opts.width ?? 2.5;
      ctx.globalAlpha = opts.alpha ?? 0.95;
      ctx.lineCap = 'round';
      if (opts.dash) ctx.setLineDash(opts.dash);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - head * Math.cos(ang - 0.38), y1 - head * Math.sin(ang - 0.38));
      ctx.lineTo(x1 - head * Math.cos(ang + 0.38), y1 - head * Math.sin(ang + 0.38));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawHotSpot(sx, sy, r = 5.5, alpha = 1.0, channel = 'hot') {
      const ctx = channel === 'amber' ? this.amberCtx : this.hotCtx;
      const col = channel === 'amber' ? COL_AMB : COL_HOT;
      ctx.save();
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.4);
      g.addColorStop(0, col);
      g.addColorStop(0.35, col);
      g.addColorStop(1, 'rgba(230,255,236,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawTextScreen(text, sx, sy, opts = {}) {
      const channel = opts.channel || 'ui';
      const ctx = channel === 'amber' ? this.amberCtx : channel === 'hot' ? this.hotCtx : this.uiCtx;
      const color = channel === 'amber' ? COL_AMB : channel === 'hot' ? COL_HOT : COL_UI;
      ctx.save();
      ctx.font = opts.font || '500 22px "JetBrains Mono", monospace';
      ctx.textAlign = opts.align || 'left';
      ctx.textBaseline = opts.baseline || 'top';
      if (opts.scrim) {
        const m = ctx.measureText(text);
        const h = parseInt((opts.font || '22').match(/(\d+)px/)?.[1] || '22', 10) * 1.25;
        const padX = 8;
        const padY = 4;
        let rx = sx - padX;
        if (ctx.textAlign === 'center') rx = sx - m.width * 0.5 - padX;
        else if (ctx.textAlign === 'right') rx = sx - m.width - padX;
        this.uiCtx.save();
        this.uiCtx.fillStyle = 'rgba(1, 5, 2, 0.78)';
        this.uiCtx.fillRect(rx, sy - padY, m.width + padX * 2, h + padY * 2);
        this.uiCtx.restore();
      }
      ctx.fillStyle = color;
      ctx.globalAlpha = opts.alpha ?? 0.95;
      ctx.fillText(text, sx, sy);
      ctx.restore();
    }

    // Progressive beam lighting for top-left TeX formulas (or floating world labels)
    drawLatex(key, sx, sy, opts = {}) {
      const entry = this.texCache.get(key);
      if (!entry) return;
      const scale = opts.scale ?? 1.0;
      const w = entry.w * scale;
      const h = entry.h * scale;
      const progress = Math.max(0, Math.min(1, opts.progress ?? 1));
      const alpha = opts.alpha ?? 0.96;
      const tint = opts.tint === 'amber' ? entry.amber : entry.ui;
      if (progress <= 0.01 || alpha <= 0.01) return;

      const x0 = opts.center ? sx - w * 0.5 : sx;
      const y0 = opts.center ? sy - h * 0.5 : sy;

      // Soft dark scrim behind top-left HUD formulas so curves never collide
      if (opts.scrim) {
        this.uiCtx.save();
        this.uiCtx.fillStyle = 'rgba(1, 6, 3, 0.72)';
        this.uiCtx.fillRect(x0 - 16, y0 - 12, w + 32, h + 24);
        this.uiCtx.restore();
      }

      const clipW = w * progress;
      this.uiCtx.save();
      this.uiCtx.globalAlpha = alpha;
      this.uiCtx.beginPath();
      this.uiCtx.rect(x0 - 4, y0 - 4, clipW + 4, h + 8);
      this.uiCtx.clip();
      this.uiCtx.drawImage(tint, x0, y0, w, h);
      this.uiCtx.restore();

      // White-hot sweeping beam edge while glyphs are actively being written
      if (progress > 0.02 && progress < 0.98) {
        const edgeX = x0 + clipW;
        this.hotCtx.save();
        this.hotCtx.globalAlpha = 0.85 * alpha;
        this.hotCtx.beginPath();
        this.hotCtx.rect(edgeX - 24, y0 - 2, 26, h + 4);
        this.hotCtx.clip();
        this.hotCtx.drawImage(entry.hot, x0, y0, w, h);
        this.hotCtx.restore();
      }
    }

    // Instrument HUD Top-Right Readouts (aligned `=` column + scale knobs)
    drawHud(readouts, timePerDivStr, voltPerDivStr, runState, extraLine = '') {
      const ctx = this.uiCtx;
      const padRight = 52;
      const startY = 42;
      const eqX = W - 295;
      const boxLeft = W - 560;

      // Subtle glass HUD scrim top-right
      const rows = readouts.length + 2;
      ctx.save();
      ctx.fillStyle = 'rgba(1, 6, 3, 0.64)';
      ctx.fillRect(boxLeft, startY - 14, W - 32 - boxLeft, rows * 30 + 22);

      readouts.forEach((r, idx) => {
        const y = startY + idx * 30;
        const isAmber = r.amber === true;
        const tCtx = isAmber ? this.amberCtx : ctx;
        tCtx.save();
        tCtx.font = '500 21px "JetBrains Mono", monospace';
        tCtx.fillStyle = isAmber ? COL_AMB : COL_UI;
        tCtx.textBaseline = 'top';
        tCtx.globalAlpha = 0.94;
        tCtx.textAlign = 'right';
        tCtx.fillText(r.label, eqX - 10, y);
        tCtx.textAlign = 'left';
        tCtx.fillText('= ' + r.value, eqX, y);
        tCtx.restore();
      });

      const footY = startY + readouts.length * 30 + 10;
      ctx.font = '400 19px "JetBrains Mono", monospace';
      ctx.fillStyle = COL_UI;
      ctx.textAlign = 'left';
      ctx.globalAlpha = 0.86;
      ctx.fillText(`${timePerDivStr}   ${voltPerDivStr}`, boxLeft + 18, footY);

      // RUN / STOP status badge
      const isStop = runState === 'STOP';
      const stCtx = isStop ? this.amberCtx : ctx;
      stCtx.save();
      stCtx.font = '600 21px "JetBrains Mono", monospace';
      stCtx.fillStyle = isStop ? COL_AMB : COL_TR;
      stCtx.textAlign = 'right';
      stCtx.textBaseline = 'top';
      stCtx.fillText(runState, W - padRight, footY - 1);
      stCtx.restore();

      if (extraLine) {
        this.amberCtx.save();
        this.amberCtx.font = '500 19px "JetBrains Mono", monospace';
        this.amberCtx.fillStyle = COL_AMB;
        this.amberCtx.textAlign = 'left';
        this.amberCtx.textBaseline = 'top';
        this.amberCtx.fillText(extraLine, boxLeft + 18, footY + 28);
        this.amberCtx.restore();
      }
      ctx.restore();
    }

    // Bottom-left glass-fixed subtitle bar with inline MathJax SVG rendering (zero exposed raw LaTeX)
    drawSubtitles(lines) {
      if (!lines || !lines.length) return;
      const ctx = this.uiCtx;
      const barX = 76;
      const lineH = 58;
      const totalH = lines.length * lineH;
      const baseY = H - 36 - totalH;

      ctx.save();
      // Scrim protects subtitle legibility against any trace behind glass
      const grad = ctx.createLinearGradient(0, baseY - 26, 0, H);
      grad.addColorStop(0, 'rgba(1, 4, 2, 0.0)');
      grad.addColorStop(0.26, 'rgba(1, 5, 2, 0.86)');
      grad.addColorStop(1, 'rgba(1, 4, 2, 0.95)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, baseY - 28, W, H - (baseY - 28));

      // Thin vertical phosphor bar (per STYLE.md §4)
      ctx.fillStyle = COL_UI;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(barX, baseY + 6, 3, totalH - 8);

      ctx.font = '500 35px "Noto Serif SC", "STIX Two Text", serif';
      ctx.fillStyle = COL_UI;
      ctx.globalAlpha = 0.96;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      const parseTokens = (line) => {
        const out = [];
        const re = /\$([^$]+)\$/g;
        let last = 0;
        let m;
        while ((m = re.exec(line)) !== null) {
          if (m.index > last) out.push({ kind: 'text', val: line.slice(last, m.index) });
          out.push({ kind: 'math', val: m[1] });
          last = m.index + m[0].length;
        }
        if (last < line.length) out.push({ kind: 'text', val: line.slice(last) });
        return out;
      };

      lines.forEach((ln, i) => {
        const baselineY = baseY + i * lineH + 38;
        let curX = barX + 20;
        for (const tok of parseTokens(ln)) {
          if (tok.kind === 'text') {
            ctx.fillText(tok.val, curX, baselineY);
            curX += ctx.measureText(tok.val).width;
          } else {
            const item = this.inlineCache.get(tok.val);
            if (item) {
              const drawY = baselineY - item.h - item.vaPx;
              ctx.drawImage(item.canvas, curX + 4, drawY, item.w, item.h);
              curX += item.w + 8;
            } else {
              ctx.fillText(tok.val, curX, baselineY);
              curX += ctx.measureText(tok.val).width;
            }
          }
        }
      });
      ctx.restore();
    }

    // Final Multi-Scale Phosphor Post-Pass + Vignette + Dither + CRT Power-On / Power-Off
    present(t, meta) {
      // 1. Build bloom source weighted exactly like post.py
      const bctx = this.bloomSrcCtx;
      bctx.clearRect(0, 0, W, H);
      bctx.globalCompositeOperation = 'lighter';
      bctx.globalAlpha = 1.0;
      bctx.drawImage(this.traceCanvas, 0, 0);
      bctx.globalAlpha = 1.3;
      bctx.drawImage(this.hotCanvas, 0, 0);
      bctx.globalAlpha = 0.9;
      bctx.drawImage(this.amberCanvas, 0, 0);
      bctx.globalAlpha = 0.20; // text/UI blooms faintly so it stays crisp
      bctx.drawImage(this.uiCanvas, 0, 0);
      bctx.globalAlpha = 1.0;
      bctx.globalCompositeOperation = 'source-over';

      // 2. Compose base screen + crisp channel lights
      const cctx = this.compCtx;
      cctx.globalCompositeOperation = 'source-over';
      cctx.globalAlpha = 1.0;
      cctx.drawImage(this.bgCanvas, 0, 0);

      cctx.globalCompositeOperation = 'lighter';
      cctx.globalAlpha = 0.96;
      cctx.drawImage(this.traceCanvas, 0, 0);
      cctx.globalAlpha = 0.90;
      cctx.drawImage(this.uiCanvas, 0, 0);
      cctx.globalAlpha = 0.98;
      cctx.drawImage(this.hotCanvas, 0, 0);
      cctx.globalAlpha = 0.95;
      cctx.drawImage(this.amberCanvas, 0, 0);

      // 3. Multi-scale Gaussian downsampled bloom (1/2, 1/4, 1/8, 1/16)
      for (const p of this.bloomPasses) {
        const pw = p.c.width;
        const ph = p.c.height;
        p.ctx.clearRect(0, 0, pw, ph);
        p.ctx.save();
        p.ctx.filter = `blur(${p.blur}px)`;
        p.ctx.drawImage(this.bloomSrc, 0, 0, pw, ph);
        p.ctx.restore();

        cctx.globalAlpha = p.weight * 0.92;
        cctx.drawImage(p.c, 0, 0, W, H);
      }

      // 4. Glass bezel vignette + subtle dither
      cctx.globalCompositeOperation = 'source-over';
      cctx.globalAlpha = 1.0;
      const vig = cctx.createRadialGradient(W * 0.5, H * 0.5, 580, W * 0.5, H * 0.5, 1180);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.52)');
      cctx.fillStyle = vig;
      cctx.fillRect(0, 0, W, H);

      if (this.ditherPattern) {
        cctx.fillStyle = this.ditherPattern;
        cctx.fillRect(0, 0, W, H);
      }

      // 5. CRT Power-On (0.0 -> 0.55s) and Power-Off (meta.poweroff)
      const mctx = this.mainCtx;
      mctx.fillStyle = '#000000';
      mctx.fillRect(0, 0, W, H);

      const po = meta && meta.poweroff;
      if (t < 0.55) {
        // Power-on ignition: dot -> horizontal beam -> vertical opening
        const u = Math.max(0, t / 0.55);
        const sx = u < 0.35 ? 12 + (W - 12) * Math.pow(u / 0.35, 2) : W;
        const sy = u < 0.35 ? 4 : 4 + (H - 4) * Math.pow((u - 0.35) / 0.65, 2.2);
        mctx.save();
        mctx.drawImage(this.compCanvas, (W - sx) * 0.5, (H - sy) * 0.5, sx, sy);
        if (u < 0.5) {
          mctx.globalCompositeOperation = 'lighter';
          const g = mctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, 65 * (1 - u));
          g.addColorStop(0, '#E6FFEC');
          g.addColorStop(1, 'rgba(77,255,136,0)');
          mctx.fillStyle = g;
          mctx.fillRect(0, 0, W, H);
        }
        mctx.restore();
      } else if (po && t >= po[0]) {
        // Power-off collapse: screen squashes vertically to bright line, then horizontally to dot
        const a = po[0];
        const b = po[1];
        const m = a + (b - a) * 0.55;
        const u1 = Math.min(1, (t - a) / (m - a));
        const u2 = Math.min(1, Math.max(0, (t - m) / (b - m)));
        const sy = Math.max(2.5, H * Math.pow(1 - u1, 3));
        const sx = Math.max(3.5, W * Math.pow(1 - u2, 3));
        const fade = t > b ? Math.max(0, 1 - (t - b) / 0.22) : 1.0;

        mctx.save();
        mctx.globalAlpha = fade;
        mctx.drawImage(this.compCanvas, (W - sx) * 0.5, (H - sy) * 0.5, sx, sy);
        if (u1 > 0.25 && fade > 0.01) {
          mctx.globalCompositeOperation = 'lighter';
          mctx.fillStyle = `rgba(230, 255, 236, ${(0.85 * fade).toFixed(3)})`;
          mctx.fillRect((W - sx) * 0.5, (H - sy) * 0.5, sx, sy);
        }
        mctx.restore();
      } else {
        mctx.drawImage(this.compCanvas, 0, 0);
      }
    }
  }

  window.PhosphorEngine = PhosphorEngine;
})();
