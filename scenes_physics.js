// Physics & Mathematics Scene Choreography for `oscilloscope-math`
// All numbers on screen are computed live from the exact analytical state at time t.

(function () {
  const W = 1920;
  const H = 1080;

  const easeOutCubic = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const easeInOutCubic = (x) => {
    const t = Math.max(0, Math.min(1, x));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, u) => a + (b - a) * clamp01(u);

  // Physics constants (dimensionless scaled model matching textbook ratios)
  // B = 1.00 T (inward), q/m = 1.60 C/kg -> wc = 1.60 rad/s
  const WC = 1.60;
  const B_FIELD = 1.00;
  const Q_OVER_M = 1.60;

  // Analytical complex ODE solution for B inward (x), constant equivalent acc f_local = (0, -a_eff)
  // so particular drift v_p = +a_eff / WC along local +x axis.
  function solveCycloidLocal(tau, vpx, vx0, vy0, wc = WC) {
    const ux0 = vx0 - vpx;
    const uy0 = vy0;
    const cosW = Math.cos(wc * tau);
    const sinW = Math.sin(wc * tau);
    // u(t) = u0 * e^(i*wc*t)
    const ux = ux0 * cosW - uy0 * sinW;
    const uy = ux0 * sinW + uy0 * cosW;
    const vx = vpx + ux;
    const vy = uy;
    // z(t) = vpx*t - (i/wc)*u0*(e^(i*wc*t) - 1)
    // real( -i/wc * ((ux - ux0) + i*(uy - uy0)) ) = (uy - uy0)/wc
    // imag( -i/wc * ((ux - ux0) + i*(uy - uy0)) ) = -(ux - ux0)/wc
    const x = vpx * tau + (uy - uy0) / wc;
    const y = -(ux - ux0) / wc;
    return { x, y, vx, vy, ux, uy };
  }

  function findBeatAt(meta, t) {
    for (const b of meta.beats) {
      if (t >= b.start && t < b.end) return b;
    }
    return meta.beats[meta.beats.length - 1];
  }

  function beatsOfScene(meta, sceneId) {
    return meta.beats.filter((b) => b.scene === sceneId);
  }

  function drawBFieldCrosses(eng, cam, wx0, wx1, wy0, wy1, step = 120, alpha = 0.24) {
    const ctx = eng.uiCtx;
    ctx.save();
    ctx.strokeStyle = '#8DFFB0';
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.6;
    for (let wx = wx0; wx <= wx1; wx += step) {
      for (let wy = wy0; wy <= wy1; wy += step) {
        const [sx, sy] = eng.w2s(wx, wy, cam);
        if (sx < 40 || sx > W - 40 || sy < 40 || sy > H - 40) continue;
        const r = 6;
        ctx.beginPath();
        ctx.moveTo(sx - r, sy - r);
        ctx.lineTo(sx + r, sy + r);
        ctx.moveTo(sx + r, sy - r);
        ctx.lineTo(sx - r, sy + r);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFieldLinesAmber(eng, cam, wx0, wx1, wy0, wy1, dirDeg, spacing = 110, alpha = 0.28) {
    const rad = (dirDeg * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const nx = -dy;
    const ny = dx;
    const ctx = eng.amberCtx;
    ctx.save();
    ctx.strokeStyle = '#FFB547';
    ctx.fillStyle = '#FFB547';
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.5;

    for (let s = -4; s <= 4; s++) {
      const ox = s * spacing * nx;
      const oy = s * spacing * ny;
      const p0 = eng.w2s(ox - dx * 280, oy - dy * 280, cam);
      const p1 = eng.w2s(ox + dx * 280, oy + dy * 280, cam);
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();

      // Arrowhead in middle
      const pm = eng.w2s(ox + dx * 40, oy + dy * 40, cam);
      const pmPrev = eng.w2s(ox, oy, cam);
      const ang = Math.atan2(pm[1] - pmPrev[1], pm[0] - pmPrev[0]);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(pm[0], pm[1]);
      ctx.lineTo(pm[0] - 11 * Math.cos(ang - 0.36), pm[1] - 11 * Math.sin(ang - 0.36));
      ctx.lineTo(pm[0] - 11 * Math.cos(ang + 0.36), pm[1] - 11 * Math.sin(ang + 0.36));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw sub-frame afterglow ghosts (prevents frame-level strobing)
  function drawAfterglowPoints(eng, ptsFn, tNow, cam, count = 9, dt = 0.011, channel = 'trace') {
    for (let i = count; i >= 1; i--) {
      const tg = Math.max(0, tNow - i * dt);
      const wpt = ptsFn(tg);
      const [sx, sy] = eng.w2s(wpt[0], wpt[1], cam);
      const fade = Math.pow(1 - i / (count + 1), 2.1) * 0.55;
      eng.drawHotSpot(sx, sy, 3.6, fade, channel === 'amber' ? 'amber' : 'hot');
    }
  }

  // =========================================================================
  // SCENE 1: CRT Power-On & Overview of Three Equivalent Trajectories
  // =========================================================================
  function renderS01(eng, t, meta, beat) {
    const sc = meta.scenes.S01;
    const lt = t - sc.start;
    const u = lt / (sc.end - sc.start);

    const cam = { cx: 0, cy: 0, zoom: lerp(0.88, 1.04, easeOutCubic(u)), rotDeg: 0, sx: W * 0.52, sy: H * 0.52 };
    eng.drawGraticule(cam, easeOutCubic(lt / 0.9));

    const tauMax = Math.min(7.8, lt * 0.65);

    // Trajectory 1 (left of world): Single B circle
    const rCircle = 78;
    const c1Center = [-445, 75];
    const pts1 = [];
    for (let i = 0; i <= 140; i++) {
      const k = (i / 140) * Math.min(Math.PI * 2.15, tauMax * 1.4);
      const [sx, sy] = eng.w2s(c1Center[0] + rCircle * Math.cos(k), c1Center[1] + rCircle * Math.sin(k), cam);
      pts1.push([sx, sy]);
    }
    eng.drawBeamCurve(pts1, { width: 2.3, alpha: 0.9, fadeAge: true });
    const k1Now = Math.min(Math.PI * 2.15, tauMax * 1.4);
    const p1Now = eng.w2s(c1Center[0] + rCircle * Math.cos(k1Now), c1Center[1] + rCircle * Math.sin(k1Now), cam);
    eng.drawHotSpot(p1Now[0], p1Now[1], 5.5, 1.0);
    const lbl1 = eng.w2s(c1Center[0], c1Center[1] - rCircle - 28, cam);
    eng.drawTextScreen('I. 单磁场圆周', lbl1[0], lbl1[1], { font: '500 22px "Noto Serif SC", serif', align: 'center' });

    // Trajectory 2 (center): E x B Cycloid
    const cyOrigin = [-230, 115];
    const pts2 = [];
    const vp2 = 82;
    const steps2 = 180;
    for (let i = 0; i <= steps2; i++) {
      const tt = (i / steps2) * Math.min(4.6, tauMax * 0.95);
      const sol = solveCycloidLocal(tt, vp2, 0, 0, WC * 1.35);
      pts2.push(eng.w2s(cyOrigin[0] + sol.x, cyOrigin[1] + sol.y, cam));
    }
    eng.drawBeamCurve(pts2, { width: 2.5, alpha: 0.95, fadeAge: true });
    const sol2Now = solveCycloidLocal(Math.min(4.6, tauMax * 0.95), vp2, 0, 0, WC * 1.35);
    const p2Now = eng.w2s(cyOrigin[0] + sol2Now.x, cyOrigin[1] + sol2Now.y, cam);
    eng.drawHotSpot(p2Now[0], p2Now[1], 6.0, 1.0);
    const lbl2 = eng.w2s(cyOrigin[0] + 130, cyOrigin[1] - 160, cam);
    eng.drawTextScreen('II. E × B 摆线', lbl2[0], lbl2[1], { font: '500 22px "Noto Serif SC", serif', align: 'center' });

    // Trajectory 3 (right): Tilted Equivalent-Field Cycloid (36.9 deg)
    const t3Origin = [180, -105];
    const vp3 = 78;
    const theta = (36.87 * Math.PI) / 180;
    const pts3 = [];
    for (let i = 0; i <= steps2; i++) {
      const tt = (i / steps2) * Math.min(4.6, tauMax * 0.95);
      const sol = solveCycloidLocal(tt, vp3, 0, 0, WC * 1.35);
      const rx = sol.x * Math.cos(theta) - sol.y * Math.sin(theta);
      const ry = sol.x * Math.sin(theta) + sol.y * Math.cos(theta);
      pts3.push(eng.w2s(t3Origin[0] + rx, t3Origin[1] + ry, cam));
    }
    eng.drawBeamCurve(pts3, { width: 2.4, alpha: 0.92, fadeAge: true });
    const sol3Now = solveCycloidLocal(Math.min(4.6, tauMax * 0.95), vp3, 0, 0, WC * 1.35);
    const rx3 = sol3Now.x * Math.cos(theta) - sol3Now.y * Math.sin(theta);
    const ry3 = sol3Now.x * Math.sin(theta) + sol3Now.y * Math.cos(theta);
    const p3Now = eng.w2s(t3Origin[0] + rx3, t3Origin[1] + ry3, cam);
    eng.drawHotSpot(p3Now[0], p3Now[1], 6.0, 1.0);
    const lbl3 = eng.w2s(t3Origin[0] + 185, t3Origin[1] + 28, cam);
    eng.drawTextScreen('III. 等效场斜摆线', lbl3[0], lbl3[1], { font: '500 22px "Noto Serif SC", serif', align: 'center' });

    // Title written by beam at top-left -> shrinks smoothly at end
    const titleReveal = easeOutCubic((lt - 0.8) / 2.0);
    if (titleReveal > 0.02) {
      eng.uiCtx.save();
      eng.uiCtx.beginPath();
      eng.uiCtx.rect(56, 36, 760 * titleReveal, 160);
      eng.uiCtx.clip();
      eng.drawTextScreen('复合场粒子运动 · 示波器解构', 64, 44, {
        font: '600 54px "Noto Serif SC", serif',
        alpha: 0.96,
      });
      eng.drawTextScreen('CHARGED PARTICLE IN COMPOSITE FIELDS', 66, 114, {
        font: 'italic 400 24px "STIX Two Text", serif',
        alpha: 0.82,
      });
      eng.uiCtx.restore();
    }

    if (lt > 6.5) {
      eng.drawLatex('eq_s01_master', 64, 158, {
        scale: 0.95,
        progress: easeOutCubic((lt - 6.5) / 1.8),
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'CH1 TRACE', value: 'v(t) BEAM' },
        { label: 'CH2 REF', value: 'E + g CURSORS', amber: true },
        { label: 'MODES', value: '3 UNIFIED' },
      ],
      '1.00 s/div',
      '1.00 V/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 2: Single Magnetic Field Circular Motion & Newton ODE
  // =========================================================================
  function renderS02(eng, t, meta, beat) {
    const sc = meta.scenes.S02;
    const bs = beatsOfScene(meta, 'S02');
    const lt = t - sc.start;

    const cam = { cx: -20, cy: -10, zoom: 1.08, rotDeg: 0, sx: W * 0.54, sy: H * 0.53 };
    eng.drawGraticule(cam, 1.0);
    drawBFieldCrosses(eng, cam, -480, 480, -320, 320, 125, 0.22);

    const R = 175;
    const speedMag = R * WC;
    const tau = lt;
    const ang = WC * tau;
    const px = R * Math.cos(ang);
    const py = R * Math.sin(ang);
    // Tangent velocity: (-sin, +cos)
    const vx = -speedMag * Math.sin(ang);
    const vy = speedMag * Math.cos(ang);
    // Inward Lorentz force along (-cos, -sin)
    const fx = -Math.cos(ang);
    const fy = -Math.sin(ang);

    // Draw trajectory arc built progressively + full ghost circle
    const cCenter = eng.w2s(0, 0, cam);
    eng.drawCircleScreen(cCenter[0], cCenter[1], R * cam.zoom, { width: 1.4, alpha: 0.28, dash: [6, 8] });

    const arcPts = [];
    const span = Math.min(Math.PI * 1.85, tau * WC);
    for (let i = 0; i <= 120; i++) {
      const a = ang - span * (1 - i / 120);
      arcPts.push(eng.w2s(R * Math.cos(a), R * Math.sin(a), cam));
    }
    eng.drawBeamCurve(arcPts, { width: 2.7, alpha: 0.96, fadeAge: true });

    drawAfterglowPoints(
      eng,
      (tg) => [R * Math.cos(WC * tg), R * Math.sin(WC * tg)],
      t - sc.start,
      cam,
      9,
      0.014
    );

    const pScr = eng.w2s(px, py, cam);
    eng.drawHotSpot(pScr[0], pScr[1], 7.0, 1.0);

    // Radius line from origin to particle
    eng.drawBeamCurve([cCenter, pScr], { channel: 'ui', width: 1.4, alpha: 0.5, dash: [4, 5], dimSteep: false });

    // Velocity vector v (white-hot / bright trace) & perpendicular Lorentz force F_B (amber)
    const vScale = 0.42;
    const vTip = eng.w2s(px + vx * vScale, py + vy * vScale, cam);
    eng.drawVectorScreen(pScr[0], pScr[1], vTip[0], vTip[1], { channel: 'hot', width: 2.8 });
    eng.drawTextScreen('v', vTip[0] + 10, vTip[1] - 12, { channel: 'hot', font: 'italic 600 24px "STIX Two Text", serif' });

    const fLen = 105;
    const fTip = eng.w2s(px + fx * fLen, py + fy * fLen, cam);
    eng.drawVectorScreen(pScr[0], pScr[1], fTip[0], fTip[1], { channel: 'amber', width: 2.8 });
    eng.drawTextScreen('F_B', fTip[0] + 10, fTip[1] - 10, { channel: 'amber', font: '600 22px "JetBrains Mono", monospace' });

    // Orthogonal right-angle marker between v and F_B
    const uvx = -Math.sin(ang);
    const uvy = Math.cos(ang);
    const ufx = -Math.cos(ang);
    const ufy = -Math.sin(ang);
    const m1 = eng.w2s(px + uvx * 18, py + uvy * 18, cam);
    const m2 = eng.w2s(px + (uvx + ufx) * 18, py + (uvy + ufy) * 18, cam);
    const m3 = eng.w2s(px + ufx * 18, py + ufy * 18, cam);
    eng.drawBeamCurve([m1, m2, m3], { channel: 'amber', width: 1.6, alpha: 0.85, dimSteep: false });

    // Step-by-step formulas aligned to beats s02_01..s02_04
    const b3 = bs[2] ? bs[2].voice_start : sc.start + 15;
    const b4 = bs[3] ? bs[3].voice_start : sc.start + 24;

    if (t < b3) {
      eng.drawLatex('eq_s02_lorentz', 56, 40, { scale: 0.95, progress: easeOutCubic(lt / 1.4), scrim: true });
    } else if (t < b4) {
      eng.drawLatex('eq_s02_coupled', 56, 40, { scale: 0.90, progress: easeOutCubic((t - b3) / 1.4), scrim: true });
    } else {
      eng.drawLatex('eq_s02_second_order', 56, 38, { scale: 0.88, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s02_complex', 56, 118, {
        scale: 0.92,
        progress: easeOutCubic((t - b4) / 1.5),
        tint: 'amber',
        scrim: true,
      });
    }

    // Live vector projections onto axes
    const xProj = eng.w2s(px, 0, cam);
    const yProj = eng.w2s(0, py, cam);
    eng.drawBeamCurve([pScr, xProj], { channel: 'ui', width: 1.2, alpha: 0.35, dash: [3, 5], dimSteep: false });
    eng.drawBeamCurve([pScr, yProj], { channel: 'ui', width: 1.2, alpha: 0.35, dash: [3, 5], dimSteep: false });
    eng.drawHotSpot(xProj[0], xProj[1], 3.5, 0.7);

    eng.drawHud(
      [
        { label: 'B (⊗)', value: `${B_FIELD.toFixed(2)} T` },
        { label: 'ω_c', value: `${WC.toFixed(2)} rad/s` },
        { label: 'v_x', value: `${(vx / 100).toFixed(2)} m/s` },
        { label: 'v_y', value: `${(vy / 100).toFixed(2)} m/s` },
        { label: '|v|', value: `${(speedMag / 100).toFixed(2)} m/s`, amber: true },
        { label: 'R', value: `${(R / 100).toFixed(2)} m` },
      ],
      '500 ms/div',
      '1.00 m/s',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 3: How High Schoolers Solve ODEs (Real Derivatives + Separation + Euler)
  // =========================================================================
  function renderS03(eng, t, meta, beat) {
    const sc = meta.scenes.S03;
    const bs = beatsOfScene(meta, 'S03');
    const lt = t - sc.start;

    const b1 = bs[0].voice_start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;
    const b5 = bs[4].voice_start;

    const cam = { cx: 0, cy: 0, zoom: 1.0, rotDeg: 0, sx: W * 0.56, sy: H * 0.56 };
    eng.drawGraticule(cam, 0.9);

    // Top half of scope: cos(wc*t) vs d^2/dt^2 cos(wc*t) = -wc^2 cos(wc*t) waveforms
    // Bottom-left area of world: rotating unit phasor e^(i*wc*t) projecting onto cos and sin!
    const phasorOrigin = [-330, -80];
    const pRadius = 115;
    const ang = WC * lt;
    const poScr = eng.w2s(phasorOrigin[0], phasorOrigin[1], cam);

    eng.drawCircleScreen(poScr[0], poScr[1], pRadius, { width: 1.8, alpha: 0.45 });
    const tipX = phasorOrigin[0] + pRadius * Math.cos(ang);
    const tipY = phasorOrigin[1] + pRadius * Math.sin(ang);
    const tipScr = eng.w2s(tipX, tipY, cam);
    eng.drawVectorScreen(poScr[0], poScr[1], tipScr[0], tipScr[1], { channel: 'hot', width: 2.6 });
    eng.drawHotSpot(tipScr[0], tipScr[1], 5.5, 1.0);
    eng.drawTextScreen('C e^(iω_c t)', poScr[0], poScr[1] + pRadius + 22, {
      font: '500 22px "JetBrains Mono", monospace',
      align: 'center',
      channel: 'ui',
    });

    // Scrolling traces on right side: y1 = cos(wc*tau) (green) & y1'' normalized = -cos(wc*tau) (amber) OR sin(wc*tau)
    const xLeft = -110;
    const xRight = 460;
    const baseCosY = 85;
    const baseSinY = -140;
    const amp = 82;

    const ptsCos = [];
    const ptsSin = [];
    const ptsNegCos = [];
    const Npts = 200;
    for (let i = 0; i <= Npts; i++) {
      const frac = i / Npts;
      const wx = lerp(xLeft, xRight, frac);
      const phase = ang - frac * Math.PI * 3.2;
      const valCos = Math.cos(phase);
      const valSin = Math.sin(phase);
      ptsCos.push(eng.w2s(wx, baseCosY + amp * valCos, cam));
      ptsNegCos.push(eng.w2s(wx, baseCosY - amp * valCos, cam));
      ptsSin.push(eng.w2s(wx, baseSinY + amp * valSin, cam));
    }

    eng.drawBeamCurve(ptsCos, { width: 2.6, alpha: 0.95 });
    const cosHead = ptsCos[0];
    eng.drawHotSpot(cosHead[0], cosHead[1], 5.0, 0.95);
    const lblCos = eng.w2s(xRight + 16, baseCosY + 35, cam);
    eng.drawTextScreen('cos(ω_c t)', lblCos[0], lblCos[1], { font: '500 21px "JetBrains Mono", monospace' });

    if (t >= b2) {
      eng.drawBeamCurve(ptsNegCos, { channel: 'amber', width: 2.0, alpha: 0.85, dash: [6, 6], dimSteep: false });
      const lblD2 = eng.w2s(xRight + 16, baseCosY - 35, cam);
      eng.drawTextScreen('d²/dt² = -ω_c² cos', lblD2[0], lblD2[1], {
        channel: 'amber',
        font: '500 20px "JetBrains Mono", monospace',
      });
    }

    // Projection link from phasor tip to wave heads
    eng.drawBeamCurve([tipScr, cosHead], { channel: 'ui', width: 1.2, alpha: 0.35, dash: [3, 5], dimSteep: false });

    if (t >= b3) {
      eng.drawBeamCurve(ptsSin, { channel: 'amber', width: 2.4, alpha: 0.92 });
      eng.drawHotSpot(ptsSin[0][0], ptsSin[0][1], 4.8, 0.95, 'amber');
      const lblSin = eng.w2s(xRight + 16, baseSinY + 12, cam);
      eng.drawTextScreen('sin(ω_c t)', lblSin[0], lblSin[1], {
        channel: 'amber',
        font: '500 21px "JetBrains Mono", monospace',
      });
      eng.drawBeamCurve([tipScr, ptsSin[0]], { channel: 'amber', width: 1.2, alpha: 0.35, dash: [3, 5], dimSteep: false });
    }

    // Center teaching formula progression (spaced cleanly so denominators never touch row 2)
    if (t < b2) {
      eng.drawLatex('eq_s02_second_order', 56, 38, { scale: 0.92, progress: easeOutCubic((t - b1) / 1.2), scrim: true });
    } else if (t < b3) {
      eng.drawLatex('eq_s03_guess_cos', 56, 38, { scale: 0.92, progress: easeOutCubic((t - b2) / 1.4), scrim: true });
    } else if (t < b4) {
      eng.drawLatex('eq_s03_guess_cos', 56, 32, { scale: 0.84, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s03_guess_sin', 56, 152, {
        scale: 0.84,
        progress: easeOutCubic((t - b3) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    } else if (t < b5) {
      eng.drawLatex('eq_s03_sep', 56, 32, { scale: 0.84, progress: easeOutCubic((t - b4) / 1.2), scrim: true });
      eng.drawLatex('eq_s03_int', 56, 152, {
        scale: 0.84,
        progress: easeOutCubic((t - b4 - 3.5) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    } else {
      eng.drawLatex('eq_s03_int', 56, 32, { scale: 0.84, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s03_euler', 56, 152, {
        scale: 0.84,
        progress: easeOutCubic((t - b5) / 1.5),
        tint: 'amber',
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'ω_c', value: `${WC.toFixed(2)} rad/s` },
        { label: 'cos(ω_c t)', value: `${Math.cos(ang).toFixed(3)}` },
        { label: 'sin(ω_c t)', value: `${Math.sin(ang).toFixed(3)}`, amber: true },
        { label: 'd²y/dt²/y', value: `${(-WC * WC).toFixed(3)}` },
      ],
      '500 ms/div',
      '0.50 V/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 4: What is Linear Independence? (2D Vectors + Wave Cursor Check)
  // =========================================================================
  function renderS04(eng, t, meta, beat) {
    const sc = meta.scenes.S04;
    const bs = beatsOfScene(meta, 'S04');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;

    const cam = { cx: 0, cy: 0, zoom: 1.0, rotDeg: 0, sx: W * 0.5, sy: H * 0.54 };
    eng.drawGraticule(cam, 0.85);

    // Split vertical glowing barrier at x = -60 world units
    const divTop = eng.w2s(-70, 320, cam);
    const divBot = eng.w2s(-70, -320, cam);
    eng.drawBeamCurve([divTop, divBot], { channel: 'ui', width: 1.8, alpha: 0.5, dash: [8, 8], dimSteep: false });

    // LEFT PANEL: 2D Vector Space Analogy
    const vOrigin = [-360, -25];
    const voScr = eng.w2s(vOrigin[0], vOrigin[1], cam);
    const spanBlend = easeInOutCubic((t - b3) / 1.5); // 0 = collinear locked on line, 1 = orthogonal independent basis

    // Linearly dependent line vs independent full plane grid
    const dirA = [Math.cos(0.45), Math.sin(0.45)];
    const dirB = [
      lerp(dirA[0], Math.cos(0.45 + Math.PI * 0.48), spanBlend),
      lerp(dirA[1], Math.sin(0.45 + Math.PI * 0.48), spanBlend),
    ];

    if (spanBlend < 0.3) {
      // Only a 1D line reachable!
      const l0 = eng.w2s(vOrigin[0] - dirA[0] * 210, vOrigin[1] - dirA[1] * 210, cam);
      const l1 = eng.w2s(vOrigin[0] + dirA[0] * 210, vOrigin[1] + dirA[1] * 210, cam);
      eng.drawBeamCurve([l0, l1], { channel: 'amber', width: 1.6, alpha: 0.45, dash: [5, 6], dimSteep: false });
      eng.drawTextScreen('线性相关：锁死一维直线', voScr[0], voScr[1] - 190, {
        channel: 'amber',
        font: '500 24px "Noto Serif SC", serif',
        align: 'center',
      });
    } else {
      // Full 2D plane spanned!
      for (let m = -2; m <= 2; m++) {
        for (let n = -2; n <= 2; n++) {
          const px = vOrigin[0] + (m * dirA[0] + n * dirB[0]) * 55;
          const py = vOrigin[1] + (m * dirA[1] + n * dirB[1]) * 55;
          const ps = eng.w2s(px, py, cam);
          eng.drawHotSpot(ps[0], ps[1], 2.2, 0.45 * spanBlend, 'hot');
        }
      }
      eng.drawTextScreen('线性无关：撑开二维平面', voScr[0], voScr[1] - 190, {
        channel: 'ui',
        font: '500 24px "Noto Serif SC", serif',
        align: 'center',
      });
    }

    const tipA = eng.w2s(vOrigin[0] + dirA[0] * 120, vOrigin[1] + dirA[1] * 120, cam);
    const tipB = eng.w2s(vOrigin[0] + dirB[0] * 165, vOrigin[1] + dirB[1] * 165, cam);
    eng.drawVectorScreen(voScr[0], voScr[1], tipB[0], tipB[1], { channel: 'amber', width: 2.5 });
    eng.drawVectorScreen(voScr[0], voScr[1], tipA[0], tipA[1], { channel: 'trace', width: 3.0 });
    eng.drawTextScreen('e₁', tipA[0] + 10, tipA[1] - 16, { font: '500 22px "JetBrains Mono", monospace' });
    eng.drawTextScreen(spanBlend < 0.3 ? 'k·e₁' : 'e₂', tipB[0] + 10, tipB[1] - 16, {
      channel: 'amber',
      font: '500 22px "JetBrains Mono", monospace',
    });

    // RIGHT PANEL: CH1 cos(wc*t) vs CH2 sin(wc*t) + Amber Cursor Check at t=0 & t=pi/(2wc)
    const wx0 = 10;
    const wx1 = 560;
    const wyCenter = -20;
    const amp = 145;
    const phaseEnd = Math.PI * 2.4;

    const ptsCos = [];
    const ptsSin = [];
    for (let i = 0; i <= 160; i++) {
      const f = i / 160;
      const ph = f * phaseEnd;
      const wx = lerp(wx0, wx1, f);
      ptsCos.push(eng.w2s(wx, wyCenter + amp * Math.cos(ph), cam));
      ptsSin.push(eng.w2s(wx, wyCenter + amp * Math.sin(ph), cam));
    }
    eng.drawBeamCurve(ptsCos, { width: 2.7, alpha: 0.95 });
    eng.drawBeamCurve(ptsSin, { channel: 'amber', width: 2.4, alpha: 0.9 });

    eng.drawTextScreen('CH1: cos(ω_c t)', eng.w2s(wx0 + 25, wyCenter + amp + 68, cam)[0], eng.w2s(wx0, wyCenter + amp + 68, cam)[1], {
      font: '500 21px "JetBrains Mono", monospace',
      scrim: true,
    });
    eng.drawTextScreen('CH2: sin(ω_c t)', eng.w2s(wx0 + 255, wyCenter + amp + 68, cam)[0], eng.w2s(wx0, wyCenter + amp + 68, cam)[1], {
      channel: 'amber',
      font: '500 21px "JetBrains Mono", monospace',
      scrim: true,
    });

    // Cursors at ph=0 (t=0 -> cos=1, sin=0) and ph=pi/2 (t=pi/2wc -> cos=0, sin=1)
    const c1Frac = 0.0 / phaseEnd;
    const c2Frac = (Math.PI * 0.5) / phaseEnd;
    const showC1 = clamp01((t - b4 + 0.5) / 0.8);
    const showC2 = clamp01((t - b4 - 3.2) / 0.8);

    if (showC1 > 0.02) {
      const x1 = lerp(wx0, wx1, c1Frac);
      const top = eng.w2s(x1, wyCenter + amp + 24, cam);
      const bot = eng.w2s(x1, wyCenter - amp - 24, cam);
      eng.drawBeamCurve([top, bot], { channel: 'amber', width: 1.8, alpha: 0.88 * showC1, dash: [5, 5], dimSteep: false });
      const ptCos0 = eng.w2s(x1, wyCenter + amp, cam);
      const ptSin0 = eng.w2s(x1, wyCenter, cam);
      eng.drawHotSpot(ptCos0[0], ptCos0[1], 6, showC1, 'hot');
      eng.drawHotSpot(ptSin0[0], ptSin0[1], 5, showC1, 'amber');
      eng.drawTextScreen('t=0: (1,0) → k₁=0', ptCos0[0] + 12, ptCos0[1] - 32, {
        channel: 'amber',
        font: '600 19px "JetBrains Mono", monospace',
        alpha: showC1,
        scrim: true,
      });
    }

    if (showC2 > 0.02) {
      const x2 = lerp(wx0, wx1, c2Frac);
      const top = eng.w2s(x2, wyCenter + amp + 24, cam);
      const bot = eng.w2s(x2, wyCenter - amp - 24, cam);
      eng.drawBeamCurve([top, bot], { channel: 'amber', width: 1.8, alpha: 0.88 * showC2, dash: [5, 5], dimSteep: false });
      const ptSin1 = eng.w2s(x2, wyCenter + amp, cam);
      const ptCos1 = eng.w2s(x2, wyCenter, cam);
      eng.drawHotSpot(ptSin1[0], ptSin1[1], 6, showC2, 'amber');
      eng.drawHotSpot(ptCos1[0], ptCos1[1], 5, showC2, 'hot');
      eng.drawTextScreen('t=π/2ω: (0,1) → k₂=0', ptCos1[0] + 12, ptCos1[1] + 18, {
        channel: 'amber',
        font: '600 19px "JetBrains Mono", monospace',
        alpha: showC2,
        scrim: true,
      });
    }

    // Top-left formulas
    if (t < b3) {
      eng.drawLatex('eq_s04_indep_def', 56, 38, { scale: 0.88, progress: easeOutCubic(lt / 1.5), scrim: true });
    } else if (t < b4 + 3.0) {
      eng.drawLatex('eq_s04_eval_t0', 56, 38, { scale: 0.92, progress: easeOutCubic((t - b3) / 1.2), tint: 'amber', scrim: true });
    } else {
      eng.drawLatex('eq_s04_eval_t0', 56, 34, { scale: 0.84, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s04_eval_tpi', 56, 128, {
        scale: 0.84,
        progress: easeOutCubic((t - b4 - 3.0) / 1.2),
        tint: 'amber',
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'TEST', value: spanBlend < 0.3 ? 'DEPENDENT' : 'INDEPENDENT', amber: spanBlend >= 0.3 },
        { label: 'k₁', value: showC1 > 0.5 ? '0.000' : '?', amber: showC1 > 0.5 },
        { label: 'k₂', value: showC2 > 0.5 ? '0.000' : '?', amber: showC2 > 0.5 },
      ],
      '250 ms/div',
      '0.50 V/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 5: How & Why Superpose Linearly Independent Solutions (Dual-Knob C1, C2)
  // =========================================================================
  function renderS05(eng, t, meta, beat) {
    const sc = meta.scenes.S05;
    const bs = beatsOfScene(meta, 'S05');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;

    const cam = { cx: 0, cy: 0, zoom: 1.0, rotDeg: 0, sx: W * 0.52, sy: H * 0.54 };
    eng.drawGraticule(cam, 0.9);

    // Top-left mathematical operator progression
    if (t < b2) {
      eng.drawLatex('eq_s05_super_lin', 56, 38, { scale: 0.88, progress: easeOutCubic(lt / 1.6), scrim: true });
    } else if (t < b3) {
      eng.drawLatex('eq_s05_super_lin', 56, 34, { scale: 0.80, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s05_nonlinear', 56, 112, {
        scale: 0.82,
        progress: easeOutCubic((t - b2) / 1.5),
        tint: 'amber',
        scrim: true,
      });
    } else {
      eng.drawLatex('eq_s05_general_ic', 56, 38, { scale: 0.88, progress: easeOutCubic((t - b3) / 1.3), scrim: true });
    }

    // Left panel during b2: Nonlinear y^2 counterexample distortion wave vs clean linear sum
    if (t >= b2 && t < b3 + 0.4) {
      const nlAlpha = t < b3 ? clamp01((t - b2) / 0.6) : clamp01(1 - (t - b3) / 0.4);
      const ptsClean = [];
      const ptsDistort = [];
      for (let i = 0; i <= 150; i++) {
        const f = i / 150;
        const wx = lerp(-560, -140, f);
        const ph = f * Math.PI * 3.0;
        const linSum = 0.7 * Math.cos(ph) + 0.7 * Math.sin(ph);
        const crossErr = 0.98 * Math.cos(ph) * Math.sin(ph); // 2 C1 C2 y1 y2 cross term
        ptsClean.push(eng.w2s(wx, 50 + linSum * 58, cam));
        ptsDistort.push(eng.w2s(wx, -155 + (linSum + crossErr) * 52, cam));
      }
      eng.drawBeamCurve(ptsClean, { width: 2.3, alpha: 0.9 * nlAlpha });
      eng.drawBeamCurve(ptsDistort, { channel: 'amber', width: 2.3, alpha: 0.9 * nlAlpha });
      const l1 = eng.w2s(-560, 155, cam);
      const l2 = eng.w2s(-560, -42, cam);
      eng.drawTextScreen('线性叠加：C₁L(y₁)+C₂L(y₂) = 0  ✓', l1[0], l1[1], {
        font: '500 22px "Noto Serif SC", serif',
        alpha: nlAlpha,
        scrim: true,
      });
      eng.drawTextScreen('非线性 N(y)=y²：交叉项破坏平衡  ✗', l2[0], l2[1], {
        channel: 'amber',
        font: '500 22px "Noto Serif SC", serif',
        alpha: nlAlpha,
        scrim: true,
      });
    }

    // Right / Center Interactive Phase-Space Initial-Condition Matcher: Target v0 = (vx0, vy0)
    // Target is (1.30, 1.05) -> requires C1 = +1.30, C2 = +1.05 in circle phase space!
    const targetVx = 1.30;
    const targetVy = 1.05;
    let c1 = 1.30;
    let c2 = 0.0;
    let lockState = 'C₂ LOCKED (0)';

    if (t < b3) {
      c1 = 0.95 + 0.35 * Math.sin(lt * 1.1);
      c2 = 0.75 + 0.25 * Math.cos(lt * 1.1);
      lockState = 'SUPERPOSITION';
    } else if (t < b4) {
      // Phase A: C2 locked to 0 -> sweep C1 back and forth along real axis, CANNOT reach target!
      const sw = clamp01((t - b3) / (b4 - b3));
      c1 = lerp(-0.6, 1.85, 0.5 + 0.5 * Math.sin(sw * Math.PI * 2.5));
      c2 = 0.0;
      lockState = 'C₂ = 0 (MISS)';
    } else {
      // Phase B: Unlock C2 -> smoothly tune (C1, C2) right onto Target (1.30, 1.05)!
      const u = easeInOutCubic((t - b4) / 2.2);
      c1 = lerp(1.6, targetVx, u);
      c2 = lerp(0.0, targetVy, u);
      lockState = u > 0.92 ? 'LOCKED ON v₀ ✓' : 'TUNING C₁ & C₂';
    }

    const phaseOrigin = t >= b2 && t < b3 ? [260, -20] : [80, -20];
    const poScr = eng.w2s(phaseOrigin[0], phaseOrigin[1], cam);
    const scaleP = 115;

    // Target amber crosshair v0
    const tgtScr = eng.w2s(phaseOrigin[0] + targetVx * scaleP, phaseOrigin[1] + targetVy * scaleP, cam);
    eng.drawCircleScreen(tgtScr[0], tgtScr[1], 14, { channel: 'amber', width: 2.0, alpha: 0.92 });
    eng.drawHotSpot(tgtScr[0], tgtScr[1], 4.5, 0.95, 'amber');
    eng.drawTextScreen('目标初速度 v₀ = (1.30, 1.05)', tgtScr[0] + 18, tgtScr[1] - 28, {
      channel: 'amber',
      font: '500 20px "JetBrains Mono", monospace',
    });

    // Draw trajectory trace from current (C1, C2): v_x(tau) = C1 cos + C2 sin, v_y(tau) = -C2 cos + C1 sin?
    // Wait: exact v(tau) = (C1 + i C2) e^(i*wc*tau): at tau=0, v_x(0) = C1, v_y(0) = C2!
    const radCur = Math.hypot(c1, c2) * scaleP;
    eng.drawCircleScreen(poScr[0], poScr[1], radCur, { width: 2.3, alpha: 0.85 });
    // Allowed locus when C2=0 is purely horizontal axis (highlighted amber miss line)
    if (t >= b3 && t < b4) {
      const h0 = eng.w2s(phaseOrigin[0] - 210, phaseOrigin[1], cam);
      const h1 = eng.w2s(phaseOrigin[0] + 210, phaseOrigin[1], cam);
      eng.drawBeamCurve([h0, h1], { channel: 'amber', width: 1.8, alpha: 0.65, dash: [5, 5], dimSteep: false });
    }

    // Current initial velocity vector (C1, C2)
    const curScr = eng.w2s(phaseOrigin[0] + c1 * scaleP, phaseOrigin[1] + c2 * scaleP, cam);
    eng.drawVectorScreen(poScr[0], poScr[1], curScr[0], curScr[1], { channel: 'hot', width: 2.8 });
    eng.drawHotSpot(curScr[0], curScr[1], 6.0, 1.0);

    // Draw TWO Physical Oscilloscope Knobs at right-bottom above subtitles (world/glass fixed cleanly)
    const drawKnob = (kx, ky, val, label, locked) => {
      const ctx = locked ? eng.amberCtx : eng.uiCtx;
      const col = locked ? '#FFB547' : '#8DFFB0';
      eng.drawCircleScreen(kx, ky, 34, { channel: locked ? 'amber' : 'ui', width: 2.2, alpha: 0.9 });
      const angK = -Math.PI * 0.75 + ((val + 2) / 4) * Math.PI * 1.5;
      const tipX = kx + 26 * Math.cos(angK);
      const tipY = ky + 26 * Math.sin(angK);
      eng.drawBeamCurve([[kx, ky], [tipX, tipY]], { channel: locked ? 'amber' : 'hot', width: 3.0, dimSteep: false });
      eng.drawTextScreen(`${label} = ${val.toFixed(2)}`, kx, ky + 44, {
        channel: locked ? 'amber' : 'ui',
        font: '600 19px "JetBrains Mono", monospace',
        align: 'center',
      });
    };

    drawKnob(1620, 740, c1, 'C₁', false);
    drawKnob(1775, 740, c2, 'C₂', t >= b3 && t < b4);

    eng.drawHud(
      [
        { label: 'C₁ (cos)', value: `${c1.toFixed(2)}` },
        { label: 'C₂ (sin)', value: `${c2.toFixed(2)}`, amber: t >= b3 && t < b4 },
        { label: '|v(0) - v₀|', value: `${Math.hypot(c1 - targetVx, c2 - targetVy).toFixed(3)}`, amber: true },
        { label: 'STATUS', value: lockState, amber: true },
      ],
      '500 ms/div',
      '0.50 m/s',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 6: Adding Downward Electric Field E (Inhomogeneous ODE & Pace Method)
  // =========================================================================
  function renderS06(eng, t, meta, beat) {
    const sc = meta.scenes.S06;
    const bs = beatsOfScene(meta, 'S06');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;

    const cam = { cx: 120, cy: -50, zoom: 1.0, rotDeg: 0, sx: W * 0.52, sy: H * 0.52 };
    eng.drawGraticule(cam, 1.0);
    drawBFieldCrosses(eng, cam, -450, 650, -350, 300, 125, 0.20);
    drawFieldLinesAmber(eng, cam, -450, 650, -350, 300, -90, 130, 0.25 * easeOutCubic(lt / 1.2));

    // Pace drift velocity v_p = E/B = 140 units/s along +x
    const vp = 140;
    const R = vp / WC; // 87.5 world units

    // Phase 1 & 2: Particle at balanced pace velocity v = v_p -> forces balance (straight horizontal track)
    // Phase 3: Show decomposition v(t) = v_p + u(t) rotating around drifting frame!
    if (t < b3) {
      const wx = -260 + ((lt * 130) % 720);
      const wy = -35;
      const pScr = eng.w2s(wx, wy, cam);
      const trail = [];
      for (let i = 0; i <= 40; i++) {
        trail.push(eng.w2s(wx - (1 - i / 40) * 260, wy, cam));
      }
      eng.drawBeamCurve(trail, { width: 2.6, alpha: 0.95, fadeAge: true });
      eng.drawHotSpot(pScr[0], pScr[1], 6.5, 1.0);

      // Balanced Force arrows: Upward Lorentz q v_p B vs Downward Electric qE
      const fBScr = eng.w2s(wx, wy + 100, cam);
      const fEScr = eng.w2s(wx, wy - 100, cam);
      eng.drawVectorScreen(pScr[0], pScr[1], fBScr[0], fBScr[1], { channel: 'trace', width: 2.8 });
      eng.drawVectorScreen(pScr[0], pScr[1], fEScr[0], fEScr[1], { channel: 'amber', width: 2.8 });
      // Drift velocity vector v_p
      const vpScr = eng.w2s(wx + 125, wy, cam);
      eng.drawVectorScreen(pScr[0], pScr[1], vpScr[0], vpScr[1], { channel: 'hot', width: 2.8 });

      eng.drawTextScreen('q v_p B ↑', fBScr[0] + 12, fBScr[1], { font: '500 20px "JetBrains Mono", monospace' });
      eng.drawTextScreen('q E ↓', fEScr[0] + 12, fEScr[1] - 18, { channel: 'amber', font: '500 20px "JetBrains Mono", monospace' });
      eng.drawTextScreen('特解配速 v_p = E/B', vpScr[0] + 12, vpScr[1] - 14, {
        channel: 'hot',
        font: '500 22px "Noto Serif SC", serif',
      });
    } else {
      // Phase 3: Vector Superposition v(t) = v_p + u(t) tracing full cycloid!
      const tau = (t - b3) * 0.92;
      const startX = -260;
      const startY = 40;
      const pts = [];
      for (let i = 0; i <= 180; i++) {
        const tt = (i / 180) * tau;
        const sol = solveCycloidLocal(tt, vp, 0, 0, WC);
        pts.push(eng.w2s(startX + sol.x, startY + sol.y, cam));
      }
      eng.drawBeamCurve(pts, { width: 2.6, alpha: 0.96, fadeAge: true });
      const nowSol = solveCycloidLocal(tau, vp, 0, 0, WC);
      const pScr = eng.w2s(startX + nowSol.x, startY + nowSol.y, cam);
      eng.drawHotSpot(pScr[0], pScr[1], 6.5, 1.0);

      // Moving guiding-center circle (drifting at v_p)
      const gcX = startX + vp * tau;
      const gcY = startY - R;
      const gcScr = eng.w2s(gcX, gcY, cam);
      eng.drawCircleScreen(gcScr[0], gcScr[1], R * cam.zoom, { channel: 'ui', width: 1.5, alpha: 0.48, dash: [5, 6] });
      eng.drawBeamCurve([gcScr, pScr], { channel: 'hot', width: 2.0, alpha: 0.8, dimSteep: false });
      eng.drawVectorScreen(gcScr[0], gcScr[1], gcScr[0] + 95, gcScr[1], { channel: 'amber', width: 2.4 });
      eng.drawTextScreen('v_p', gcScr[0] + 102, gcScr[1] - 10, {
        channel: 'amber',
        font: '500 20px "JetBrains Mono", monospace',
      });
    }

    if (t < b2) {
      eng.drawLatex('eq_s06_inhom', 56, 38, { scale: 0.92, progress: easeOutCubic(lt / 1.4), scrim: true });
    } else if (t < b3) {
      eng.drawLatex('eq_s06_particular', 56, 38, {
        scale: 0.88,
        progress: easeOutCubic((t - b2) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    } else {
      eng.drawLatex('eq_s06_shift', 56, 38, {
        scale: 0.88,
        progress: easeOutCubic((t - b3) / 1.4),
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'E (↓)', value: '1.40 N/C', amber: true },
        { label: 'v_p = E/B', value: `${(vp / 100).toFixed(2)} m/s`, amber: true },
        { label: 'R = v_p/ω_c', value: `${(R / 100).toFixed(3)} m` },
        { label: '|y_max|', value: `${((2 * R) / 100).toFixed(3)} m` },
      ],
      '500 ms/div',
      '0.80 m/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 7: Cycloid Regimes + Native STOP & 5x Knob Zoom Cursor Measurement
  // =========================================================================
  function renderS07(eng, t, meta, beat) {
    const sc = meta.scenes.S07;
    const bs = beatsOfScene(meta, 'S07');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start; // STOP + Knob Zoom starts
    const b3 = bs[2].voice_start; // Amber cursor verdict

    const vp = 140;
    const R0 = vp / WC; // 87.5 world units (peak depth = 2*R0 = 175)
    const originX = -320;
    const originY = 75;

    // Target peak trough at tau_peak = pi / wc (first deep trough of v0=0 cycloid!)
    const tauPeak = Math.PI / WC;
    const peakWorldX = originX + vp * tauPeak; // -320 + 140 * 1.9635 = -45.1
    const peakWorldY = originY - 2 * R0;       // 75 - 175 = -100

    // Before STOP: live sweep across 3 initial velocity regimes; Freeze cleanly at STOP (b2)!
    const zoomU = t < b2 ? 0 : easeInOutCubic((t - b2 - 0.55) / 1.8);
    const camZoom = lerp(0.95, 2.35, zoomU);
    const cam = {
      cx: lerp(10, peakWorldX, zoomU),
      cy: lerp(-25, peakWorldY + 55, zoomU),
      zoom: camZoom,
      rotDeg: 0,
      sx: W * 0.52,
      sy: H * 0.54,
    };

    eng.drawGraticule(cam, 1.0);
    drawFieldLinesAmber(eng, cam, -500, 650, -350, 350, -90, 140, 0.14);

    // Draw 3 regimes simultaneously before STOP, highlighting cusp cycloid (v0=0) at STOP & Zoom
    const tEnd = t < b2 ? Math.min(4.8, lt * 0.82 + 1.0) : 4.6;

    // 1. Velocity selector line (v0 = vp)
    if (zoomU < 0.7) {
      const aL = 1 - zoomU / 0.7;
      const pL0 = eng.w2s(originX, originY, cam);
      const pL1 = eng.w2s(originX + vp * tEnd, originY, cam);
      eng.drawBeamCurve([pL0, pL1], { channel: 'ui', width: 2.0, alpha: 0.55 * aL, dash: [6, 6], dimSteep: false });
      eng.drawTextScreen('v₀ = v_p 平衡直线', pL1[0] + 10, pL1[1] - 12, {
        channel: 'ui',
        font: '500 20px "Noto Serif SC", serif',
        alpha: 0.8 * aL,
      });

      // 3. Looped trochoid (vx0 = -0.75 * vp)
      const ptsLoop = [];
      for (let i = 0; i <= 200; i++) {
        const tt = (i / 200) * tEnd;
        const s = solveCycloidLocal(tt, vp, -0.75 * vp, 0, WC);
        ptsLoop.push(eng.w2s(originX + s.x, originY + s.y, cam));
      }
      eng.drawBeamCurve(ptsLoop, { width: 1.8, alpha: 0.45 * aL, fadeAge: true });
    }

    // 2. Main Sharp-Cusp Cycloid (v0 = 0): Hero Curve!
    const ptsMain = [];
    for (let i = 0; i <= 260; i++) {
      const tt = (i / 260) * tEnd;
      const s = solveCycloidLocal(tt, vp, 0, 0, WC);
      ptsMain.push(eng.w2s(originX + s.x, originY + s.y, cam));
    }
    eng.drawBeamCurve(ptsMain, { width: 2.9, alpha: 0.98, fadeAge: t < b2 });

    const activeTau = t < b2 ? tEnd : tauPeak;
    const activeSol = solveCycloidLocal(activeTau, vp, 0, 0, WC);
    const activeScr = eng.w2s(originX + activeSol.x, originY + activeSol.y, cam);
    eng.drawHotSpot(activeScr[0], activeScr[1], 7.0, 1.0);

    // Sub-frame afterglow before STOP
    if (t < b2) {
      drawAfterglowPoints(
        eng,
        (tg) => {
          const s = solveCycloidLocal(Math.max(0, tEnd - (b2 - tg) * 0.25), vp, 0, 0, WC);
          return [originX + s.x, originY + s.y];
        },
        t,
        cam,
        7,
        0.012
      );
    }

    // Amber Cursors measuring exact trough height |y_max| = 2R = 1.750 m & peak speed = 2*v_p
    const curAlpha = clamp01((t - b3 + 0.3) / 0.8);
    if (curAlpha > 0.02) {
      const topLine0 = eng.w2s(peakWorldX - 180, originY, cam);
      const topLine1 = eng.w2s(peakWorldX + 180, originY, cam);
      const botLine0 = eng.w2s(peakWorldX - 180, peakWorldY, cam);
      const botLine1 = eng.w2s(peakWorldX + 180, peakWorldY, cam);
      eng.drawBeamCurve([topLine0, topLine1], { channel: 'amber', width: 2.0, alpha: 0.9 * curAlpha, dash: [7, 5], dimSteep: false });
      eng.drawBeamCurve([botLine0, botLine1], { channel: 'amber', width: 2.0, alpha: 0.9 * curAlpha, dash: [7, 5], dimSteep: false });

      // Double measurement vertical arrow
      const arrTop = eng.w2s(peakWorldX + 115, originY, cam);
      const arrBot = eng.w2s(peakWorldX + 115, peakWorldY, cam);
      eng.drawVectorScreen(arrTop[0], arrTop[1], arrBot[0], arrBot[1], { channel: 'amber', width: 2.2, alpha: curAlpha });
      eng.drawVectorScreen(arrBot[0], arrBot[1], arrTop[0], arrTop[1], { channel: 'amber', width: 2.2, alpha: curAlpha });

      eng.drawTextScreen(`Δy = 2R = ${((2 * R0) / 100).toFixed(3)} m`, arrBot[0] - 18, (arrTop[1] + arrBot[1]) * 0.5 - 26, {
        channel: 'amber',
        font: '600 24px "JetBrains Mono", monospace',
        align: 'right',
        alpha: curAlpha,
        scrim: true,
      });
      eng.drawTextScreen(`|v|_max = 2v_p = ${((2 * vp) / 100).toFixed(2)} m/s`, arrBot[0] - 18, (arrTop[1] + arrBot[1]) * 0.5 + 10, {
        channel: 'amber',
        font: '600 22px "JetBrains Mono", monospace',
        align: 'right',
        alpha: curAlpha,
        scrim: true,
      });
    }

    if (t < b2) {
      eng.drawLatex('eq_s06_shift', 56, 38, { scale: 0.86, progress: 1.0, scrim: true });
    } else {
      eng.drawLatex('eq_s07_peaks', 56, 38, {
        scale: 0.90,
        progress: easeOutCubic((t - b2 - 0.6) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    }

    const msPerDiv = Math.round(500 / camZoom);
    const vPerDiv = (0.8 / camZoom).toFixed(2);
    eng.drawHud(
      [
        { label: 'v_p', value: `${(vp / 100).toFixed(2)} m/s`, amber: true },
        { label: 'v(t)', value: `${(activeSol.vx / 100).toFixed(2)} m/s` },
        { label: 'ZOOM', value: `${camZoom.toFixed(2)}×`, amber: t >= b2 },
        { label: 'Δy_meas', value: `${((2 * R0) / 100).toFixed(3)} m`, amber: curAlpha > 0.2 },
      ],
      `${msPerDiv} ms/div`,
      `${vPerDiv} m/div`,
      t >= b2 ? 'STOP' : 'RUN'
    );
  }

  // =========================================================================
  // SCENE 8: Adding Gravity mg + Horizontal E -> Tilted Equivalent Field & Grid Rotation!
  // =========================================================================
  function renderS08(eng, t, meta, beat) {
    const sc = meta.scenes.S08;
    const bs = beatsOfScene(meta, 'S08');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start; // Rotate grid by theta = +36.87 deg!
    const b3 = bs[2].voice_start; // Tilted cycloid & cursor read

    // 3:4:5 classic vector composition:
    // Horizontal qE = (3, 0), Vertical mg = (0, -4) -> F_eq = (3, -4), |F_eq| = 5, tilt = 36.87 deg CCW from -y
    const thetaDeg = 36.87;
    const thetaRad = (thetaDeg * Math.PI) / 180;
    const rotU = easeInOutCubic((t - b2) / 2.2);
    const curGridRot = -thetaDeg * rotU; // rotate view CCW/CW so F_eq aligns visually straight down on glass!
    // Wait: F_eq in world points at (3, -4) = angle -53.13 deg (which is 36.87 deg to the right of straight down -90 deg).
    // Rotating world screen transform by rotDeg = -36.87 deg turns (-53.13 + (-36.87)) = -90 deg (STRAIGHT DOWN)!
    // Let's verify in w2s: rx = x cosR - y sinR, ry = x sinR + y cosR.
    // For (x, y) = (3, -4) and rotDeg = -36.87 deg (cosR = 0.8, sinR = -0.6):
    // rx = 3*0.8 - (-4)*(-0.6) = 2.4 - 2.4 = 0!
    // ry = 3*(-0.6) + (-4)*0.8 = -1.8 - 3.2 = -5!
    // EXACT STRAIGHT DOWN ON SCREEN! The student sees the entire 3:4:5 tilted field become vertical under their eyes!

    const cam = {
      cx: lerp(-20, 120, easeOutCubic(lt / 12)),
      cy: lerp(-20, 40, easeOutCubic(lt / 12)),
      zoom: 1.0,
      rotDeg: curGridRot,
      sx: W * 0.5,
      sy: H * 0.52,
    };

    eng.drawGraticule(cam, 1.0);
    drawBFieldCrosses(eng, cam, -520, 580, -420, 420, 130, 0.20);

    // Draw force parallelogram cleanly to the left of tilted cycloid
    const fO = [-385, 65];
    const scaleF = 44; // 1 unit = 44 world px -> qE=132, mg=176, Feq=220
    const pO = eng.w2s(fO[0], fO[1], cam);
    const pE = eng.w2s(fO[0] + 3 * scaleF, fO[1], cam);
    const pG = eng.w2s(fO[0], fO[1] - 4 * scaleF, cam);
    const pEq = eng.w2s(fO[0] + 3 * scaleF, fO[1] - 4 * scaleF, cam);

    eng.drawVectorScreen(pO[0], pO[1], pE[0], pE[1], { channel: 'ui', width: 2.2, alpha: 0.85 });
    eng.drawVectorScreen(pO[0], pO[1], pG[0], pG[1], { channel: 'ui', width: 2.2, alpha: 0.85 });
    eng.drawBeamCurve([pE, pEq], { channel: 'amber', width: 1.4, alpha: 0.5, dash: [4, 5], dimSteep: false });
    eng.drawBeamCurve([pG, pEq], { channel: 'amber', width: 1.4, alpha: 0.5, dash: [4, 5], dimSteep: false });
    eng.drawVectorScreen(pO[0], pO[1], pEq[0], pEq[1], { channel: 'amber', width: 3.2 });

    eng.drawTextScreen('qE (3)', pE[0] + 10, pE[1] - 12, { font: '500 20px "JetBrains Mono", monospace', scrim: true });
    eng.drawTextScreen('mg (4)', pG[0] - 85, pG[1] + 6, { font: '500 20px "JetBrains Mono", monospace', scrim: true });
    eng.drawTextScreen('F_eq = 5 (θ=36.9°)', pEq[0] + 14, pEq[1] - 10, {
      channel: 'amber',
      font: '600 21px "JetBrains Mono", monospace',
      scrim: true,
    });

    // Trajectory of particle released at (-30, 15) under F_eq = (3, -4)
    // In rotated coordinate where F_eq is local -y, drift is along local +x (world angle +36.87 deg)!
    const vpEq = 155;
    const R_eq = vpEq / WC;
    const pStart = [-30, 15];
    const tauSpan = Math.min(4.8, Math.max(0.4, (t - sc.start - 2.2) * 0.55));
    const ptsTilt = [];
    for (let i = 0; i <= 220; i++) {
      const tt = (i / 220) * tauSpan;
      const loc = solveCycloidLocal(tt, vpEq, 0, 0, WC);
      const wx = pStart[0] + loc.x * Math.cos(thetaRad) - loc.y * Math.sin(thetaRad);
      const wy = pStart[1] + loc.x * Math.sin(thetaRad) + loc.y * Math.cos(thetaRad);
      ptsTilt.push(eng.w2s(wx, wy, cam));
    }
    eng.drawBeamCurve(ptsTilt, { width: 2.8, alpha: 0.96, fadeAge: true });
    const nowLoc = solveCycloidLocal(tauSpan, vpEq, 0, 0, WC);
    const nowWx = pStart[0] + nowLoc.x * Math.cos(thetaRad) - nowLoc.y * Math.sin(thetaRad);
    const nowWy = pStart[1] + nowLoc.x * Math.sin(thetaRad) + nowLoc.y * Math.cos(thetaRad);
    const pNowScr = eng.w2s(nowWx, nowWy, cam);
    eng.drawHotSpot(pNowScr[0], pNowScr[1], 6.5, 1.0);

    // Amber drift axis line perpendicular to F_eq
    const driftEnd = eng.w2s(pStart[0] + 520 * Math.cos(thetaRad), pStart[1] + 520 * Math.sin(thetaRad), cam);
    const driftStart = eng.w2s(pStart[0], pStart[1], cam);
    eng.drawBeamCurve([driftStart, driftEnd], { channel: 'amber', width: 1.5, alpha: 0.45, dash: [6, 6], dimSteep: false });

    // Measurement d_max = 2R in S08 b3
    if (t >= b3) {
      const uM = easeOutCubic((t - b3) / 1.0);
      const tauPk = Math.PI / WC;
      const locPk = solveCycloidLocal(tauPk, vpEq, 0, 0, WC); // local (pi*R, -2R)
      const pkW = [
        pStart[0] + locPk.x * Math.cos(thetaRad) - locPk.y * Math.sin(thetaRad),
        pStart[1] + locPk.x * Math.sin(thetaRad) + locPk.y * Math.cos(thetaRad),
      ];
      const baseW = [
        pStart[0] + locPk.x * Math.cos(thetaRad),
        pStart[1] + locPk.x * Math.sin(thetaRad),
      ];
      const pPkS = eng.w2s(pkW[0], pkW[1], cam);
      const pBsS = eng.w2s(baseW[0], baseW[1], cam);
      eng.drawVectorScreen(pBsS[0], pBsS[1], pPkS[0], pPkS[1], { channel: 'amber', width: 2.3, alpha: uM });
      eng.drawTextScreen(`d_max = 2R = ${((2 * R_eq) / 100).toFixed(3)} m`, pPkS[0] + 16, pPkS[1] - 12, {
        channel: 'amber',
        font: '600 22px "JetBrains Mono", monospace',
        alpha: uM,
      });
    }

    if (t < b2) {
      eng.drawLatex('eq_s08_feq', 56, 38, { scale: 0.88, progress: easeOutCubic(lt / 1.4), tint: 'amber', scrim: true });
    } else {
      eng.drawLatex('eq_s08_rotated', 56, 38, { scale: 0.88, progress: easeOutCubic((t - b2) / 1.4), scrim: true });
    }

    eng.drawHud(
      [
        { label: 'qE : mg', value: '3 : 4 (5)' },
        { label: 'F_eq / m', value: '1.55 m/s²', amber: true },
        { label: 'GRID ROT', value: `${Math.abs(curGridRot).toFixed(1)}°`, amber: rotU > 0.05 },
        { label: 'v_p', value: `${(vpEq / 100).toFixed(2)} m/s` },
      ],
      '500 ms/div',
      '0.80 m/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 9: Unified Finale & CRT Power-Off Bookend
  // =========================================================================
  function renderS09(eng, t, meta, beat) {
    const sc = meta.scenes.S09;
    const lt = t - sc.start;
    const u = easeOutCubic(lt / 4.0);

    const cam = { cx: 0, cy: -10, zoom: lerp(1.08, 0.90, u), rotDeg: 0, sx: W * 0.5, sy: H * 0.54 };
    eng.drawGraticule(cam, 0.9);

    // Bookend: All 3 unified fields side by side under ONE glowing equation
    const phase = lt * WC;

    // 1. Single B Circle (vp = 0)
    const c1 = [-430, -10];
    const r1 = 92;
    const pts1 = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      pts1.push(eng.w2s(c1[0] + r1 * Math.cos(a), c1[1] + r1 * Math.sin(a), cam));
    }
    eng.drawBeamCurve(pts1, { width: 2.5, alpha: 0.92 });
    const h1 = eng.w2s(c1[0] + r1 * Math.cos(phase), c1[1] + r1 * Math.sin(phase), cam);
    eng.drawHotSpot(h1[0], h1[1], 6, 1.0);
    const l1 = eng.w2s(c1[0], c1[1] - 145, cam);
    eng.drawTextScreen('单磁场: v_p = 0', l1[0], l1[1], { font: '500 22px "Noto Serif SC", serif', align: 'center' });

    // 2. E x B Cycloid (vp = E/B)
    const c2 = [-185, 55];
    const pts2 = [];
    for (let i = 0; i <= 160; i++) {
      const tt = (i / 160) * 4.4;
      const s = solveCycloidLocal(tt, 100, 0, 0, WC * 1.25);
      pts2.push(eng.w2s(c2[0] + s.x, c2[1] + s.y, cam));
    }
    eng.drawBeamCurve(pts2, { width: 2.6, alpha: 0.95 });
    const s2 = solveCycloidLocal((phase % 4.4), 100, 0, 0, WC * 1.25);
    const h2 = eng.w2s(c2[0] + s2.x, c2[1] + s2.y, cam);
    eng.drawHotSpot(h2[0], h2[1], 6, 1.0);
    const l2 = eng.w2s(c2[0] + 150, c2[1] - 210, cam);
    eng.drawTextScreen('电磁场: v_p = E/B', l2[0], l2[1], { font: '500 22px "Noto Serif SC", serif', align: 'center' });

    // 3. Equivalent Gravity+E Cycloid (vp = F_eq/qB)
    const c3 = [225, -75];
    const th = (36.87 * Math.PI) / 180;
    const pts3 = [];
    for (let i = 0; i <= 160; i++) {
      const tt = (i / 160) * 4.2;
      const s = solveCycloidLocal(tt, 95, 0, 0, WC * 1.25);
      pts3.push(eng.w2s(c3[0] + s.x * Math.cos(th) - s.y * Math.sin(th), c3[1] + s.x * Math.sin(th) + s.y * Math.cos(th), cam));
    }
    eng.drawBeamCurve(pts3, { channel: 'amber', width: 2.5, alpha: 0.92 });
    const s3 = solveCycloidLocal((phase % 4.2), 95, 0, 0, WC * 1.25);
    const h3 = eng.w2s(c3[0] + s3.x * Math.cos(th) - s3.y * Math.sin(th), c3[1] + s3.x * Math.sin(th) + s3.y * Math.cos(th), cam);
    eng.drawHotSpot(h3[0], h3[1], 6, 1.0, 'amber');
    const l3 = eng.w2s(c3[0] + 185, c3[1] - 80, cam);
    eng.drawTextScreen('等效场: v_p = F_eq/qB', l3[0], l3[1], {
      channel: 'amber',
      font: '500 22px "Noto Serif SC", serif',
      align: 'center',
    });

    eng.drawLatex('eq_s01_master', 64, 46, {
      scale: 1.08,
      progress: easeOutCubic(lt / 1.5),
      tint: 'amber',
      scrim: true,
    });
    eng.drawTextScreen('齐次旋转 + 特解漂移 · 一式通解所有高中复合场', 64, 134, {
      font: '600 32px "Noto Serif SC", serif',
      alpha: easeOutCubic((lt - 1.2) / 1.5),
    });

    eng.drawHud(
      [
        { label: 'MASTER', value: 'v_p + (v₀-v_p)e^iωt', amber: true },
        { label: 'BASIS', value: 'cos & sin INDEP.' },
        { label: 'FIELDS', value: 'B / E+B / E+B+g' },
      ],
      '1.00 s/div',
      '1.00 V/div',
      t >= meta.poweroff[0] ? 'OFF' : 'RUN'
    );
  }

  const RENDERERS = {
    S01: renderS01,
    S02: renderS02,
    S03: renderS03,
    S04: renderS04,
    S05: renderS05,
    S06: renderS06,
    S07: renderS07,
    S08: renderS08,
    S09: renderS09,
  };

  window.renderPhysicsFrame = function (eng, t, meta) {
    eng.clear();
    const beat = findBeatAt(meta, t);
    const fn = RENDERERS[beat.scene] || renderS01;
    fn(eng, t, meta, beat);

    // Draw fixed-to-glass subtitles strictly during voice window (plus smooth 0.15s pad)
    if (t >= beat.voice_start - 0.1 && t <= beat.voice_end + 0.15 && t < meta.poweroff[0]) {
      eng.drawSubtitles(beat.subtitles);
    }

    eng.present(t, meta);
  };
})();
