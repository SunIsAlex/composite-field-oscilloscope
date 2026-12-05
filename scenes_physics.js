// Physics & Mathematics Scene Choreography for `oscilloscope-math`
// Strict First-Principles Pedagogy:
//   - Keep explicit physical factor (qB/m) everywhere; NEVER pre-inject omega_c.
//   - Write Newton's ODE first, solve for v(t), integrate z(t), THEN deduce circular/cycloid motion.
//   - All numerical readouts are computed live from exact analytical state at time t.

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

  // Physical constants: B = 1.00 T (inward), q/m = 1.60 C/kg -> qB/m = 1.60 s^-1
  const QBM = 1.60;
  const B_FIELD = 1.00;

  function solveCycloidLocal(tau, vpx, vx0, vy0, qbm = QBM) {
    const ux0 = vx0 - vpx;
    const uy0 = vy0;
    const cosW = Math.cos(qbm * tau);
    const sinW = Math.sin(qbm * tau);
    const ux = ux0 * cosW - uy0 * sinW;
    const uy = ux0 * sinW + uy0 * cosW;
    const vx = vpx + ux;
    const vy = uy;
    const x = vpx * tau + (uy - uy0) / qbm;
    const y = -(ux - ux0) / qbm;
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

  function drawFieldLinesAmber(eng, cam, dirDeg, spacing = 110, alpha = 0.28) {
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
  // SCENE 1: CRT Power-On & Overview of Three Equations -> Three Motions
  // =========================================================================
  function renderS01(eng, t, meta) {
    const sc = meta.scenes.S01;
    const lt = t - sc.start;
    const u = lt / (sc.end - sc.start);

    const cam = { cx: 0, cy: 0, zoom: lerp(0.88, 1.04, easeOutCubic(u)), rotDeg: 0, sx: W * 0.52, sy: H * 0.54 };
    eng.drawGraticule(cam, easeOutCubic(lt / 0.9));

    const tauMax = Math.min(7.8, lt * 0.65);

    // 1. Circle
    const rCircle = 78;
    const c1Center = [-445, 70];
    const pts1 = [];
    for (let i = 0; i <= 140; i++) {
      const k = (i / 140) * Math.min(Math.PI * 2.15, tauMax * 1.4);
      pts1.push(eng.w2s(c1Center[0] + rCircle * Math.cos(k), c1Center[1] + rCircle * Math.sin(k), cam));
    }
    eng.drawBeamCurve(pts1, { width: 2.3, alpha: 0.9, fadeAge: true });
    const k1Now = Math.min(Math.PI * 2.15, tauMax * 1.4);
    const p1Now = eng.w2s(c1Center[0] + rCircle * Math.cos(k1Now), c1Center[1] + rCircle * Math.sin(k1Now), cam);
    eng.drawHotSpot(p1Now[0], p1Now[1], 5.5, 1.0);
    const lbl1 = eng.w2s(c1Center[0], c1Center[1] - rCircle - 28, cam);
    eng.drawTextScreen('I. F_const = 0', lbl1[0], lbl1[1], { font: '500 21px "JetBrains Mono", monospace', align: 'center' });

    // 2. E x B Cycloid
    const cyOrigin = [-230, 110];
    const pts2 = [];
    const vp2 = 82;
    for (let i = 0; i <= 180; i++) {
      const tt = (i / 180) * Math.min(4.6, tauMax * 0.95);
      const sol = solveCycloidLocal(tt, vp2, 0, 0, QBM * 1.35);
      pts2.push(eng.w2s(cyOrigin[0] + sol.x, cyOrigin[1] + sol.y, cam));
    }
    eng.drawBeamCurve(pts2, { width: 2.5, alpha: 0.95, fadeAge: true });
    const sol2Now = solveCycloidLocal(Math.min(4.6, tauMax * 0.95), vp2, 0, 0, QBM * 1.35);
    const p2Now = eng.w2s(cyOrigin[0] + sol2Now.x, cyOrigin[1] + sol2Now.y, cam);
    eng.drawHotSpot(p2Now[0], p2Now[1], 6.0, 1.0);
    const lbl2 = eng.w2s(cyOrigin[0] + 130, cyOrigin[1] - 160, cam);
    eng.drawTextScreen('II. F_const = qE', lbl2[0], lbl2[1], { font: '500 21px "JetBrains Mono", monospace', align: 'center' });

    // 3. Tilted Equivalent-Field Cycloid
    const t3Origin = [180, -100];
    const vp3 = 78;
    const theta = (36.87 * Math.PI) / 180;
    const pts3 = [];
    for (let i = 0; i <= 180; i++) {
      const tt = (i / 180) * Math.min(4.6, tauMax * 0.95);
      const sol = solveCycloidLocal(tt, vp3, 0, 0, QBM * 1.35);
      const rx = sol.x * Math.cos(theta) - sol.y * Math.sin(theta);
      const ry = sol.x * Math.sin(theta) + sol.y * Math.cos(theta);
      pts3.push(eng.w2s(t3Origin[0] + rx, t3Origin[1] + ry, cam));
    }
    eng.drawBeamCurve(pts3, { width: 2.4, alpha: 0.92, fadeAge: true });
    const sol3Now = solveCycloidLocal(Math.min(4.6, tauMax * 0.95), vp3, 0, 0, QBM * 1.35);
    const p3Now = eng.w2s(
      t3Origin[0] + sol3Now.x * Math.cos(theta) - sol3Now.y * Math.sin(theta),
      t3Origin[1] + sol3Now.x * Math.sin(theta) + sol3Now.y * Math.cos(theta),
      cam
    );
    eng.drawHotSpot(p3Now[0], p3Now[1], 6.0, 1.0);
    const lbl3 = eng.w2s(t3Origin[0] + 185, t3Origin[1] + 28, cam);
    eng.drawTextScreen('III. F_const = qE + mg', lbl3[0], lbl3[1], { font: '500 21px "JetBrains Mono", monospace', align: 'center' });

    const titleReveal = easeOutCubic((lt - 0.8) / 2.0);
    if (titleReveal > 0.02) {
      eng.uiCtx.save();
      eng.uiCtx.beginPath();
      eng.uiCtx.rect(56, 36, 860 * titleReveal, 150);
      eng.uiCtx.clip();
      eng.drawTextScreen('复合场粒子运动 · 第一性原理推导', 64, 42, {
        font: '600 52px "Noto Serif SC", serif',
        alpha: 0.96,
      });
      eng.drawTextScreen('SOLVE THE ODE FIRST — DEDUCE THE MOTION', 66, 110, {
        font: 'italic 400 23px "STIX Two Text", serif',
        alpha: 0.82,
      });
      eng.uiCtx.restore();
    }

    if (lt > 6.5) {
      eng.drawLatex('eq_s01_master', 64, 154, {
        scale: 0.88,
        progress: easeOutCubic((lt - 6.5) / 1.8),
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'CH1 TRACE', value: 'v(t) BEAM' },
        { label: 'CH2 REF', value: 'E + g CURSORS', amber: true },
        { label: 'PARAM', value: 'qB/m = 1.60 s⁻¹' },
      ],
      '1.00 s/div',
      '1.00 V/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 2: First-Principles Setup (Instantaneous v & F_B -> ODE, NO Circle Assumed!)
  // =========================================================================
  function renderS02(eng, t, meta) {
    const sc = meta.scenes.S02;
    const bs = beatsOfScene(meta, 'S02');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;

    const cam = { cx: 0, cy: 0, zoom: 1.05, rotDeg: 0, sx: W * 0.44, sy: H * 0.54 };
    eng.drawGraticule(cam, 1.0);
    drawBFieldCrosses(eng, cam, -480, 560, -320, 320, 125, 0.22);

    // NO pre-drawn circle! Particle sits at coordinate origin (0, 0) where v and F_B act instantaneously
    const px = 0;
    const py = 0;
    const ang = 0.55 + 0.35 * Math.sin(lt * 0.9);
    const speedMag = 240;
    const vx = speedMag * Math.cos(ang);
    const vy = speedMag * Math.sin(ang);
    // Lorentz force q(v x B_in): perpendicular CCW (+90 deg): (-sin, +cos)
    const fx = -Math.sin(ang);
    const fy = Math.cos(ang);

    const pScr = eng.w2s(px, py, cam);

    // Short unknown dashed differential tangent + faint amber '?' curve ahead ("trajectory unknown yet!")
    const probePts = [];
    for (let i = 0; i <= 24; i++) {
      const ds = (i / 24) * 105;
      const bend = 0.0022 * ds * ds;
      probePts.push(eng.w2s(px + ds * Math.cos(ang) + bend * fx, py + ds * Math.sin(ang) + bend * fy, cam));
    }
    eng.drawBeamCurve(probePts, { channel: 'amber', width: 2.0, alpha: 0.72, dash: [5, 6], dimSteep: false });
    const qMark = probePts[probePts.length - 1];
    eng.drawTextScreen('? 未知轨迹（待解方程）', qMark[0] - 18, qMark[1] - 88, {
      channel: 'amber',
      font: '500 22px "Noto Serif SC", serif',
      align: 'center',
      scrim: true,
    });

    eng.drawHotSpot(pScr[0], pScr[1], 7.5, 1.0);
    eng.drawTextScreen('+q', pScr[0] - 32, pScr[1] + 12, { channel: 'hot', font: '600 22px "JetBrains Mono", monospace' });

    // Velocity v & perpendicular Lorentz force F_B = q(v x B)
    const vTip = eng.w2s(px + vx * 0.75, py + vy * 0.75, cam);
    eng.drawVectorScreen(pScr[0], pScr[1], vTip[0], vTip[1], { channel: 'hot', width: 3.0 });
    eng.drawTextScreen('v = (v_x, v_y)', vTip[0] + 12, vTip[1] - 10, {
      channel: 'hot',
      font: '600 22px "JetBrains Mono", monospace',
      scrim: true,
    });

    const fLen = 145;
    const fTip = eng.w2s(px + fx * fLen, py + fy * fLen, cam);
    eng.drawVectorScreen(pScr[0], pScr[1], fTip[0], fTip[1], { channel: 'amber', width: 3.0 });
    eng.drawTextScreen('F_B = q(v × B)', fTip[0] - 18, fTip[1] - 34, {
      channel: 'amber',
      font: '600 22px "JetBrains Mono", monospace',
      scrim: true,
    });

    // Right-angle marker between v and F_B
    const uvx = Math.cos(ang);
    const uvy = Math.sin(ang);
    const m1 = eng.w2s(px + uvx * 20, py + uvy * 20, cam);
    const m2 = eng.w2s(px + (uvx + fx) * 20, py + (uvy + fy) * 20, cam);
    const m3 = eng.w2s(px + fx * 20, py + fy * 20, cam);
    eng.drawBeamCurve([m1, m2, m3], { channel: 'amber', width: 1.8, alpha: 0.9, dimSteep: false });

    // When discussing components (b2+), show velocity coordinate decomposition box on right side!
    if (t >= b2) {
      const decA = easeOutCubic((t - b2) / 0.8);
      const axO = [360, -30];
      const aoS = eng.w2s(axO[0], axO[1], cam);
      const vxS = eng.w2s(axO[0] + vx * 0.65, axO[1], cam);
      const vyS = eng.w2s(axO[0], axO[1] + vy * 0.65, cam);
      const vSumS = eng.w2s(axO[0] + vx * 0.65, axO[1] + vy * 0.65, cam);
      eng.drawVectorScreen(aoS[0], aoS[1], vxS[0], vxS[1], { channel: 'trace', width: 2.4, alpha: decA });
      eng.drawVectorScreen(aoS[0], aoS[1], vyS[0], vyS[1], { channel: 'trace', width: 2.4, alpha: decA });
      eng.drawBeamCurve([vxS, vSumS], { channel: 'ui', width: 1.2, alpha: 0.45 * decA, dash: [4, 4], dimSteep: false });
      eng.drawBeamCurve([vyS, vSumS], { channel: 'ui', width: 1.2, alpha: 0.45 * decA, dash: [4, 4], dimSteep: false });
      eng.drawVectorScreen(aoS[0], aoS[1], vSumS[0], vSumS[1], { channel: 'hot', width: 2.6, alpha: decA });
      eng.drawTextScreen('v_x', vxS[0] + 8, vxS[1] + 8, { font: '500 20px "JetBrains Mono", monospace', alpha: decA });
      eng.drawTextScreen('v_y', vyS[0] - 40, vyS[1] - 10, { font: '500 20px "JetBrains Mono", monospace', alpha: decA });
      eng.drawTextScreen(t >= b4 ? 'v = v_x + iv_y (复速度)' : '直角分量分解', aoS[0] + 60, aoS[1] - 175, {
        channel: t >= b4 ? 'amber' : 'ui',
        font: '500 22px "Noto Serif SC", serif',
        alpha: decA,
        scrim: true,
      });
    }

    // Top-left formulas: Newton -> Coupled -> 2nd Order -> Complex 1st Order
    if (t < b2) {
      eng.drawLatex('eq_s02_newton', 56, 38, { scale: 0.96, progress: easeOutCubic(lt / 1.4), scrim: true });
    } else if (t < b3) {
      eng.drawLatex('eq_s02_coupled', 56, 38, { scale: 0.88, progress: easeOutCubic((t - b2) / 1.4), scrim: true });
    } else if (t < b4) {
      eng.drawLatex('eq_s02_coupled', 56, 32, { scale: 0.80, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s02_second_order', 56, 134, {
        scale: 0.86,
        progress: easeOutCubic((t - b3) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    } else {
      eng.drawLatex('eq_s02_second_order', 56, 32, { scale: 0.84, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s02_complex', 56, 140, {
        scale: 0.90,
        progress: easeOutCubic((t - b4) / 1.5),
        tint: 'amber',
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'B (⊗)', value: `${B_FIELD.toFixed(2)} T` },
        { label: 'qB/m', value: `${QBM.toFixed(2)} s⁻¹` },
        { label: 'v_x', value: `${(vx / 100).toFixed(2)} m/s` },
        { label: 'v_y', value: `${(vy / 100).toFixed(2)} m/s` },
        { label: 'F_B ⊥ v', value: '90.0°', amber: true },
        { label: 'TRAJ', value: 'SOLVING ODE...', amber: true },
      ],
      '500 ms/div',
      '1.00 m/s',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 3: Solve ODE First (explicit qB/m) -> Integrate z(t) -> DEDUCE Circle!
  // =========================================================================
  function renderS03(eng, t, meta) {
    const sc = meta.scenes.S03;
    const bs = beatsOfScene(meta, 'S03');
    const lt = t - sc.start;
    const b1 = bs[0].voice_start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;
    const b5 = bs[4].voice_start; // THE REVEAL: Integrate v(t) -> z(t) -> Deduce Circle!

    const cam = { cx: 0, cy: 0, zoom: 1.0, rotDeg: 0, sx: W * 0.54, sy: H * 0.56 };
    eng.drawGraticule(cam, 0.92);

    if (t < b5) {
      // Beats 1-4: Velocity-space ODE solving (waveforms + complex velocity vector)
      const phasorOrigin = [-330, -80];
      const pRadius = 115;
      const ang = QBM * lt;
      const poScr = eng.w2s(phasorOrigin[0], phasorOrigin[1], cam);

      eng.drawCircleScreen(poScr[0], poScr[1], pRadius, { width: 1.8, alpha: 0.45 });
      const tipX = phasorOrigin[0] + pRadius * Math.cos(ang);
      const tipY = phasorOrigin[1] + pRadius * Math.sin(ang);
      const tipScr = eng.w2s(tipX, tipY, cam);
      eng.drawVectorScreen(poScr[0], poScr[1], tipScr[0], tipScr[1], { channel: 'hot', width: 2.6 });
      eng.drawHotSpot(tipScr[0], tipScr[1], 5.5, 1.0);
      eng.drawTextScreen('v(t) = C e^(i·(qB/m)t)', poScr[0], poScr[1] + pRadius + 22, {
        font: '500 21px "JetBrains Mono", monospace',
        align: 'center',
        channel: 'ui',
      });

      const xLeft = -110;
      const xRight = 460;
      const baseCosY = 85;
      const baseSinY = -140;
      const amp = 82;

      const ptsCos = [];
      const ptsSin = [];
      const ptsNegCos = [];
      for (let i = 0; i <= 200; i++) {
        const frac = i / 200;
        const wx = lerp(xLeft, xRight, frac);
        const phase = ang - frac * Math.PI * 3.2;
        ptsCos.push(eng.w2s(wx, baseCosY + amp * Math.cos(phase), cam));
        ptsNegCos.push(eng.w2s(wx, baseCosY - amp * Math.cos(phase), cam));
        ptsSin.push(eng.w2s(wx, baseSinY + amp * Math.sin(phase), cam));
      }

      eng.drawBeamCurve(ptsCos, { width: 2.6, alpha: 0.95 });
      const cosHead = ptsCos[0];
      eng.drawHotSpot(cosHead[0], cosHead[1], 5.0, 0.95);
      const lblCos = eng.w2s(xRight + 14, baseCosY + 35, cam);
      eng.drawTextScreen('cos((qB/m)t)', lblCos[0], lblCos[1], { font: '500 20px "JetBrains Mono", monospace' });

      if (t >= b2) {
        eng.drawBeamCurve(ptsNegCos, { channel: 'amber', width: 2.0, alpha: 0.85, dash: [6, 6], dimSteep: false });
        const lblD2 = eng.w2s(xRight + 14, baseCosY - 35, cam);
        eng.drawTextScreen('d²/dt² = -(qB/m)² cos', lblD2[0], lblD2[1], {
          channel: 'amber',
          font: '500 19px "JetBrains Mono", monospace',
        });
      }

      eng.drawBeamCurve([tipScr, cosHead], { channel: 'ui', width: 1.2, alpha: 0.35, dash: [3, 5], dimSteep: false });

      if (t >= b3) {
        eng.drawBeamCurve(ptsSin, { channel: 'amber', width: 2.4, alpha: 0.92 });
        eng.drawHotSpot(ptsSin[0][0], ptsSin[0][1], 4.8, 0.95, 'amber');
        const lblSin = eng.w2s(xRight + 14, baseSinY + 12, cam);
        eng.drawTextScreen('sin((qB/m)t)', lblSin[0], lblSin[1], {
          channel: 'amber',
          font: '500 20px "JetBrains Mono", monospace',
        });
        eng.drawBeamCurve([tipScr, ptsSin[0]], { channel: 'amber', width: 1.2, alpha: 0.35, dash: [3, 5], dimSteep: false });
      }
    } else {
      // Beat 5 (b5 -> sc.end): THE DEDUCTION REVEAL!
      // Integrate v(t) -> z(t) -> Now trace position-space circle with amber constant-radius proof!
      drawBFieldCrosses(eng, cam, -480, 480, -320, 320, 125, 0.18);
      const R = 175;
      const tau = t - b5;
      const uRev = easeOutCubic(tau / 5.2);
      const ang = QBM * tau - Math.PI * 0.5;
      const cCenter = eng.w2s(0, 0, cam);

      // Ghost reference circle + traced glowing arc from math integral z(t) centered strictly at (0, 0)
      eng.drawCircleScreen(cCenter[0], cCenter[1], R * cam.zoom, { width: 1.3, alpha: 0.25, dash: [5, 7] });
      const arcPts = [];
      const maxAngle = Math.PI * 2.15 * uRev;
      for (let i = 0; i <= 140; i++) {
        const a = -Math.PI * 0.5 + (i / 140) * maxAngle;
        arcPts.push(eng.w2s(R * Math.cos(a), R * Math.sin(a), cam));
      }
      if (arcPts.length >= 2) {
        eng.drawBeamCurve(arcPts, { width: 2.9, alpha: 0.98, fadeAge: true });
      }
      const nowAng = -Math.PI * 0.5 + maxAngle;
      const px = R * Math.cos(nowAng);
      const py = R * Math.sin(nowAng);
      const pScr = eng.w2s(px, py, cam);
      eng.drawHotSpot(pScr[0], pScr[1], 7.0, 1.0);

      // Amber radius vector from z_c to z(t) proving constant |z - z_c| = mv0/(qB)!
      eng.drawVectorScreen(cCenter[0], cCenter[1], pScr[0], pScr[1], { channel: 'amber', width: 2.5 });
      eng.drawHotSpot(cCenter[0], cCenter[1], 4.5, 0.9, 'amber');
      eng.drawTextScreen('z_c', cCenter[0] - 48, cCenter[1] - 26, { channel: 'amber', font: '600 20px "JetBrains Mono", monospace', scrim: true });
      eng.drawTextScreen('R = mv₀/(qB) 恒定!', (cCenter[0] + pScr[0]) * 0.5 + 14, (cCenter[1] + pScr[1]) * 0.5 - 24, {
        channel: 'amber',
        font: '600 21px "Noto Serif SC", serif',
        scrim: true,
      });

      // Tangent velocity vector |v(t)| = v0 constant
      const vTip = eng.w2s(px - Math.sin(nowAng) * 110, py + Math.cos(nowAng) * 110, cam);
      eng.drawVectorScreen(pScr[0], pScr[1], vTip[0], vTip[1], { channel: 'hot', width: 2.6 });
      eng.drawTextScreen('|v(t)| = v₀', vTip[0] + 10, vTip[1] - 10, { channel: 'hot', font: '600 20px "JetBrains Mono", monospace' });
    }

    // Top-left formulas spaced cleanly
    if (t < b2) {
      eng.drawLatex('eq_s02_second_order', 56, 38, { scale: 0.90, progress: easeOutCubic((t - b1) / 1.2), scrim: true });
    } else if (t < b3) {
      eng.drawLatex('eq_s03_guess_cos', 56, 38, { scale: 0.88, progress: easeOutCubic((t - b2) / 1.4), scrim: true });
    } else if (t < b4) {
      eng.drawLatex('eq_s03_guess_cos', 56, 32, { scale: 0.80, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s03_guess_sin', 56, 152, {
        scale: 0.80,
        progress: easeOutCubic((t - b3) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    } else if (t < b5) {
      eng.drawLatex('eq_s03_sep', 56, 32, { scale: 0.82, progress: easeOutCubic((t - b4) / 1.2), scrim: true });
      eng.drawLatex('eq_s03_int', 56, 152, {
        scale: 0.82,
        progress: easeOutCubic((t - b4 - 3.5) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    } else {
      eng.drawLatex('eq_s03_int', 56, 32, { scale: 0.80, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s03_pos', 56, 148, {
        scale: 0.84,
        progress: easeOutCubic((t - b5) / 1.5),
        tint: 'amber',
        scrim: true,
      });
    }

    const angNow = QBM * lt;
    eng.drawHud(
      [
        { label: 'qB/m', value: `${QBM.toFixed(2)} s⁻¹` },
        { label: 'cos((qB/m)t)', value: `${Math.cos(angNow).toFixed(3)}` },
        { label: 'sin((qB/m)t)', value: `${Math.sin(angNow).toFixed(3)}`, amber: true },
        { label: 'TRAJ PROOF', value: t >= b5 ? 'CIRCLE (R=mv₀/qB)' : 'SOLVING v(t)', amber: t >= b5 },
      ],
      '500 ms/div',
      '0.50 V/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 4: What is Linear Independence? (2D Vectors + Wave Cursor Check)
  // =========================================================================
  function renderS04(eng, t, meta) {
    const sc = meta.scenes.S04;
    const bs = beatsOfScene(meta, 'S04');
    const lt = t - sc.start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;

    const cam = { cx: 0, cy: 0, zoom: 1.0, rotDeg: 0, sx: W * 0.5, sy: H * 0.54 };
    eng.drawGraticule(cam, 0.85);

    const divTop = eng.w2s(-80, 320, cam);
    const divBot = eng.w2s(-80, -320, cam);
    eng.drawBeamCurve([divTop, divBot], { channel: 'ui', width: 1.8, alpha: 0.5, dash: [8, 8], dimSteep: false });

    // LEFT: 2D vectors collinear vs spanning plane (origin aligned cleanly on X axis)
    const vOrigin = [-370, 0];
    const voScr = eng.w2s(vOrigin[0], vOrigin[1], cam);
    const spanBlend = easeInOutCubic((t - b3) / 1.5);
    const dirA = [Math.cos(0.45), Math.sin(0.45)];
    const dirB = [
      lerp(dirA[0], Math.cos(0.45 + Math.PI * 0.48), spanBlend),
      lerp(dirA[1], Math.sin(0.45 + Math.PI * 0.48), spanBlend),
    ];

    if (spanBlend < 0.3) {
      const l0 = eng.w2s(vOrigin[0] - dirA[0] * 210, vOrigin[1] - dirA[1] * 210, cam);
      const l1 = eng.w2s(vOrigin[0] + dirA[0] * 210, vOrigin[1] + dirA[1] * 210, cam);
      eng.drawBeamCurve([l0, l1], { channel: 'amber', width: 1.6, alpha: 0.45, dash: [5, 6], dimSteep: false });
      eng.drawTextScreen('线性相关：锁死一维直线', voScr[0], voScr[1] - 190, {
        channel: 'amber',
        font: '500 24px "Noto Serif SC", serif',
        align: 'center',
      });
    } else {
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

    // RIGHT: cos((qB/m)t) vs sin((qB/m)t) + Amber Cursor Check (t=0 aligned strictly to axis origin (0,0))
    const wx0 = 0;
    const wx1 = 550;
    const wyCenter = 0;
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

    eng.drawTextScreen('CH1: cos((qB/m)t)', eng.w2s(wx0 + 25, wyCenter + amp + 68, cam)[0], eng.w2s(wx0, wyCenter + amp + 68, cam)[1], {
      font: '500 20px "JetBrains Mono", monospace',
      scrim: true,
    });
    eng.drawTextScreen('CH2: sin((qB/m)t)', eng.w2s(wx0 + 265, wyCenter + amp + 68, cam)[0], eng.w2s(wx0, wyCenter + amp + 68, cam)[1], {
      channel: 'amber',
      font: '500 20px "JetBrains Mono", monospace',
      scrim: true,
    });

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
      eng.drawTextScreen('t=πm/2qB: (0,1) → k₂=0', ptCos1[0] + 12, ptCos1[1] + 18, {
        channel: 'amber',
        font: '600 19px "JetBrains Mono", monospace',
        alpha: showC2,
        scrim: true,
      });
    }

    if (t < b3) {
      eng.drawLatex('eq_s04_indep_def', 56, 38, { scale: 0.84, progress: easeOutCubic(lt / 1.5), scrim: true });
    } else if (t < b4 + 3.0) {
      eng.drawLatex('eq_s04_eval_t0', 56, 38, { scale: 0.90, progress: easeOutCubic((t - b3) / 1.2), tint: 'amber', scrim: true });
    } else {
      eng.drawLatex('eq_s04_eval_t0', 56, 32, { scale: 0.82, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s04_eval_tpi', 56, 134, {
        scale: 0.82,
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
  function renderS05(eng, t, meta) {
    const sc = meta.scenes.S05;
    const bs = beatsOfScene(meta, 'S05');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;

    // Shift screen projection slightly right when nonlinear left comparison panel is active,
    // while keeping phaseOrigin strictly locked at coordinate axis cross (0, 0)!
    let sxShift = 0.54;
    if (t >= b2 && t < b3 + 0.4) {
      const inU = easeInOutCubic((t - b2) / 0.6);
      const outU = t >= b3 ? easeInOutCubic((t - b3) / 0.4) : 0;
      sxShift = lerp(0.54, 0.65, inU * (1 - outU));
    }
    const cam = { cx: 0, cy: 0, zoom: 1.0, rotDeg: 0, sx: W * sxShift, sy: H * 0.54 };
    eng.drawGraticule(cam, 0.9);

    if (t < b2) {
      eng.drawLatex('eq_s05_super_lin', 56, 38, { scale: 0.88, progress: easeOutCubic(lt / 1.6), scrim: true });
    } else if (t < b3) {
      eng.drawLatex('eq_s05_super_lin', 56, 34, { scale: 0.80, progress: 1.0, scrim: true });
      eng.drawLatex('eq_s05_nonlinear', 56, 126, {
        scale: 0.82,
        progress: easeOutCubic((t - b2) / 1.5),
        tint: 'amber',
        scrim: true,
      });
    } else {
      eng.drawLatex('eq_s05_general_ic', 56, 38, { scale: 0.84, progress: easeOutCubic((t - b3) / 1.3), scrim: true });
    }

    if (t >= b2 && t < b3 + 0.4) {
      const nlAlpha = t < b3 ? clamp01((t - b2) / 0.6) : clamp01(1 - (t - b3) / 0.4);
      const ptsClean = [];
      const ptsDistort = [];
      for (let i = 0; i <= 150; i++) {
        const f = i / 150;
        const wx = lerp(-760, -340, f);
        const ph = f * Math.PI * 3.0;
        const linSum = 0.7 * Math.cos(ph) + 0.7 * Math.sin(ph);
        const crossErr = 0.98 * Math.cos(ph) * Math.sin(ph);
        ptsClean.push(eng.w2s(wx, 50 + linSum * 58, cam));
        ptsDistort.push(eng.w2s(wx, -155 + (linSum + crossErr) * 52, cam));
      }
      eng.drawBeamCurve(ptsClean, { width: 2.3, alpha: 0.9 * nlAlpha });
      eng.drawBeamCurve(ptsDistort, { channel: 'amber', width: 2.3, alpha: 0.9 * nlAlpha });
      const l1 = eng.w2s(-760, 155, cam);
      const l2 = eng.w2s(-760, -42, cam);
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
      const sw = clamp01((t - b3) / (b4 - b3));
      c1 = lerp(-0.6, 1.85, 0.5 + 0.5 * Math.sin(sw * Math.PI * 2.5));
      c2 = 0.0;
      lockState = 'C₂ = 0 (MISS)';
    } else {
      const u = easeInOutCubic((t - b4) / 2.2);
      c1 = lerp(1.6, targetVx, u);
      c2 = lerp(0.0, targetVy, u);
      lockState = u > 0.92 ? 'LOCKED ON v₀ ✓' : 'TUNING C₁ & C₂';
    }

    const phaseOrigin = [0, 0];
    const poScr = eng.w2s(phaseOrigin[0], phaseOrigin[1], cam);
    const scaleP = 115;

    const tgtScr = eng.w2s(phaseOrigin[0] + targetVx * scaleP, phaseOrigin[1] + targetVy * scaleP, cam);
    eng.drawCircleScreen(tgtScr[0], tgtScr[1], 14, { channel: 'amber', width: 2.0, alpha: 0.92 });
    eng.drawHotSpot(tgtScr[0], tgtScr[1], 4.5, 0.95, 'amber');
    eng.drawTextScreen('目标初速度 v₀ = (1.30, 1.05)', tgtScr[0] + 18, tgtScr[1] - 28, {
      channel: 'amber',
      font: '500 20px "JetBrains Mono", monospace',
      scrim: true,
    });

    const radCur = Math.hypot(c1, c2) * scaleP;
    eng.drawCircleScreen(poScr[0], poScr[1], radCur, { width: 2.3, alpha: 0.85 });
    if (t >= b3 && t < b4) {
      const h0 = eng.w2s(phaseOrigin[0] - 210, phaseOrigin[1], cam);
      const h1 = eng.w2s(phaseOrigin[0] + 210, phaseOrigin[1], cam);
      eng.drawBeamCurve([h0, h1], { channel: 'amber', width: 1.8, alpha: 0.65, dash: [5, 5], dimSteep: false });
    }

    const curScr = eng.w2s(phaseOrigin[0] + c1 * scaleP, phaseOrigin[1] + c2 * scaleP, cam);
    eng.drawVectorScreen(poScr[0], poScr[1], curScr[0], curScr[1], { channel: 'hot', width: 2.8 });
    eng.drawHotSpot(curScr[0], curScr[1], 6.0, 1.0);

    const drawKnob = (kx, ky, val, label, locked) => {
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
        { label: '|v(0)-v₀|', value: `${Math.hypot(c1 - targetVx, c2 - targetVy).toFixed(3)}`, amber: true },
        { label: 'STATUS', value: lockState, amber: true },
      ],
      '500 ms/div',
      '0.50 m/s',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 6: Add E-Field (ODE First -> Particular Solution -> Then Cycloid!)
  // =========================================================================
  function renderS06(eng, t, meta) {
    const sc = meta.scenes.S06;
    const bs = beatsOfScene(meta, 'S06');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;

    const camShift = t < b2 ? 0 : easeInOutCubic((t - b2) / 1.2);
    const cam = { cx: lerp(0, 80, camShift), cy: lerp(0, -35, camShift), zoom: 1.0, rotDeg: 0, sx: W * 0.52, sy: H * 0.53 };
    eng.drawGraticule(cam, 1.0);
    drawBFieldCrosses(eng, cam, -450, 650, -350, 300, 125, 0.20);
    drawFieldLinesAmber(eng, cam, -90, 130, 0.25 * easeOutCubic(lt / 1.2));

    const vp = 140;
    const R = vp / QBM;

    if (t < b2) {
      // Beat 1: ODE setup ONLY (particle strictly at axis intersection (0, 0))
      const px = 0;
      const py = 0;
      const pScr = eng.w2s(px, py, cam);
      eng.drawHotSpot(pScr[0], pScr[1], 7.5, 1.0);
      const vTip = eng.w2s(px + 135, py + 55, cam);
      const fBTip = eng.w2s(px - 55, py + 135, cam);
      const fETip = eng.w2s(px, py - 140, cam);
      eng.drawVectorScreen(pScr[0], pScr[1], vTip[0], vTip[1], { channel: 'hot', width: 2.8 });
      eng.drawVectorScreen(pScr[0], pScr[1], fBTip[0], fBTip[1], { channel: 'trace', width: 2.8 });
      eng.drawVectorScreen(pScr[0], pScr[1], fETip[0], fETip[1], { channel: 'amber', width: 2.8 });
      eng.drawTextScreen('v', vTip[0] + 10, vTip[1] - 10, { channel: 'hot', font: '600 22px "JetBrains Mono", monospace' });
      eng.drawTextScreen('q(v×B)', fBTip[0] - 90, fBTip[1] - 10, { font: '600 20px "JetBrains Mono", monospace' });
      eng.drawTextScreen('qE ↓', fETip[0] + 12, fETip[1] - 14, { channel: 'amber', font: '600 20px "JetBrains Mono", monospace' });
      eng.drawTextScreen('先列牛顿复方程，暂不预设轨迹', pScr[0] + 160, pScr[1] - 90, {
        channel: 'amber',
        font: '500 22px "Noto Serif SC", serif',
        scrim: true,
      });
    } else if (t < b3) {
      // Beat 2: Particular solution dv_p/dt = 0 -> v_p = E/B straight balanced flight!
      const wx = -260 + (((t - b2) * 130) % 720);
      const wy = -25;
      const pScr = eng.w2s(wx, wy, cam);
      const trail = [];
      for (let i = 0; i <= 40; i++) {
        trail.push(eng.w2s(wx - (1 - i / 40) * 260, wy, cam));
      }
      eng.drawBeamCurve(trail, { width: 2.6, alpha: 0.95, fadeAge: true });
      eng.drawHotSpot(pScr[0], pScr[1], 6.5, 1.0);

      const fBScr = eng.w2s(wx, wy + 105, cam);
      const fEScr = eng.w2s(wx, wy - 105, cam);
      eng.drawVectorScreen(pScr[0], pScr[1], fBScr[0], fBScr[1], { channel: 'trace', width: 2.8 });
      eng.drawVectorScreen(pScr[0], pScr[1], fEScr[0], fEScr[1], { channel: 'amber', width: 2.8 });
      const vpScr = eng.w2s(wx + 130, wy, cam);
      eng.drawVectorScreen(pScr[0], pScr[1], vpScr[0], vpScr[1], { channel: 'hot', width: 2.8 });

      eng.drawTextScreen('q v_p B ↑', fBScr[0] + 12, fBScr[1], { font: '500 20px "JetBrains Mono", monospace' });
      eng.drawTextScreen('q E ↓', fEScr[0] + 12, fEScr[1] - 18, { channel: 'amber', font: '500 20px "JetBrains Mono", monospace' });
      eng.drawTextScreen('常数特解 v_p = E/B（配速来源）', vpScr[0] + 12, vpScr[1] - 14, {
        channel: 'hot',
        font: '500 22px "Noto Serif SC", serif',
        scrim: true,
      });
    } else {
      // Beat 3: Deduced cycloid emerging from integrating v(t) = E/B + (v0 - E/B)e^(iqBt/m)
      const tau = (t - b3) * 0.92;
      const startX = -260;
      const startY = 40;
      const pts = [];
      for (let i = 0; i <= 180; i++) {
        const tt = (i / 180) * tau;
        const sol = solveCycloidLocal(tt, vp, 0, 0, QBM);
        pts.push(eng.w2s(startX + sol.x, startY + sol.y, cam));
      }
      eng.drawBeamCurve(pts, { width: 2.6, alpha: 0.96, fadeAge: true });
      const nowSol = solveCycloidLocal(tau, vp, 0, 0, QBM);
      const pScr = eng.w2s(startX + nowSol.x, startY + nowSol.y, cam);
      eng.drawHotSpot(pScr[0], pScr[1], 6.5, 1.0);

      const gcX = startX + vp * tau;
      const gcY = startY - R;
      const gcScr = eng.w2s(gcX, gcY, cam);
      eng.drawCircleScreen(gcScr[0], gcScr[1], R * cam.zoom, { channel: 'ui', width: 1.5, alpha: 0.48, dash: [5, 6] });
      eng.drawBeamCurve([gcScr, pScr], { channel: 'hot', width: 2.0, alpha: 0.8, dimSteep: false });
      eng.drawVectorScreen(gcScr[0], gcScr[1], gcScr[0] + 95, gcScr[1], { channel: 'amber', width: 2.4 });
      eng.drawTextScreen('v_p = E/B', gcScr[0] + 102, gcScr[1] - 10, {
        channel: 'amber',
        font: '500 20px "JetBrains Mono", monospace',
      });
    }

    if (t < b2) {
      eng.drawLatex('eq_s06_inhom', 56, 38, { scale: 0.92, progress: easeOutCubic(lt / 1.4), scrim: true });
    } else if (t < b3) {
      eng.drawLatex('eq_s06_particular', 56, 38, {
        scale: 0.86,
        progress: easeOutCubic((t - b2) / 1.4),
        tint: 'amber',
        scrim: true,
      });
    } else {
      eng.drawLatex('eq_s06_shift', 56, 38, {
        scale: 0.84,
        progress: easeOutCubic((t - b3) / 1.4),
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'E (↓)', value: '1.40 N/C', amber: true },
        { label: 'qB/m', value: `${QBM.toFixed(2)} s⁻¹` },
        { label: 'v_p = E/B', value: `${(vp / 100).toFixed(2)} m/s`, amber: t >= b2 },
        { label: 'R = v_p/(qB/m)', value: `${(R / 100).toFixed(3)} m` },
      ],
      '500 ms/div',
      '0.80 m/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 7: 3 Deduced Regimes + Native STOP & Knob Zoom Measurement
  // =========================================================================
  function renderS07(eng, t, meta) {
    const sc = meta.scenes.S07;
    const bs = beatsOfScene(meta, 'S07');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;

    const vp = 140;
    const R0 = vp / QBM;
    const originX = -320;
    const originY = 75;
    const tauPeak = Math.PI / QBM;
    const peakWorldX = originX + vp * tauPeak;
    const peakWorldY = originY - 2 * R0;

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
    drawFieldLinesAmber(eng, cam, -90, 140, 0.14);

    const tEnd = t < b2 ? Math.min(4.8, lt * 0.82 + 1.0) : 4.6;

    if (zoomU < 0.7) {
      const aL = 1 - zoomU / 0.7;
      const pL0 = eng.w2s(originX, originY, cam);
      const pL1 = eng.w2s(originX + vp * tEnd, originY, cam);
      eng.drawBeamCurve([pL0, pL1], { channel: 'ui', width: 2.0, alpha: 0.55 * aL, dash: [6, 6], dimSteep: false });
      eng.drawTextScreen('v₀ = E/B 平衡直线', pL1[0] + 10, pL1[1] - 12, {
        channel: 'ui',
        font: '500 20px "Noto Serif SC", serif',
        alpha: 0.8 * aL,
      });

      const ptsLoop = [];
      for (let i = 0; i <= 200; i++) {
        const tt = (i / 200) * tEnd;
        const s = solveCycloidLocal(tt, vp, -0.75 * vp, 0, QBM);
        ptsLoop.push(eng.w2s(originX + s.x, originY + s.y, cam));
      }
      eng.drawBeamCurve(ptsLoop, { width: 1.8, alpha: 0.45 * aL, fadeAge: true });
    }

    const ptsMain = [];
    for (let i = 0; i <= 260; i++) {
      const tt = (i / 260) * tEnd;
      const s = solveCycloidLocal(tt, vp, 0, 0, QBM);
      ptsMain.push(eng.w2s(originX + s.x, originY + s.y, cam));
    }
    eng.drawBeamCurve(ptsMain, { width: 2.9, alpha: 0.98, fadeAge: t < b2 });

    const activeTau = t < b2 ? tEnd : tauPeak;
    const activeSol = solveCycloidLocal(activeTau, vp, 0, 0, QBM);
    const activeScr = eng.w2s(originX + activeSol.x, originY + activeSol.y, cam);
    eng.drawHotSpot(activeScr[0], activeScr[1], 7.0, 1.0);

    if (t < b2) {
      drawAfterglowPoints(
        eng,
        (tg) => {
          const s = solveCycloidLocal(Math.max(0, tEnd - (b2 - tg) * 0.25), vp, 0, 0, QBM);
          return [originX + s.x, originY + s.y];
        },
        t,
        cam,
        7,
        0.012
      );
    }

    const curAlpha = clamp01((t - b3 + 0.3) / 0.8);
    if (curAlpha > 0.02) {
      const topLine0 = eng.w2s(peakWorldX - 180, originY, cam);
      const topLine1 = eng.w2s(peakWorldX + 180, originY, cam);
      const botLine0 = eng.w2s(peakWorldX - 180, peakWorldY, cam);
      const botLine1 = eng.w2s(peakWorldX + 180, peakWorldY, cam);
      eng.drawBeamCurve([topLine0, topLine1], { channel: 'amber', width: 2.0, alpha: 0.9 * curAlpha, dash: [7, 5], dimSteep: false });
      eng.drawBeamCurve([botLine0, botLine1], { channel: 'amber', width: 2.0, alpha: 0.9 * curAlpha, dash: [7, 5], dimSteep: false });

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
      eng.drawTextScreen(`|v|_max = 2E/B = ${((2 * vp) / 100).toFixed(2)} m/s`, arrBot[0] - 18, (arrTop[1] + arrBot[1]) * 0.5 + 10, {
        channel: 'amber',
        font: '600 22px "JetBrains Mono", monospace',
        align: 'right',
        alpha: curAlpha,
        scrim: true,
      });
    }

    if (t < b2) {
      eng.drawLatex('eq_s06_shift', 56, 38, { scale: 0.84, progress: 1.0, scrim: true });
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
        { label: 'v_p = E/B', value: `${(vp / 100).toFixed(2)} m/s`, amber: true },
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
  // SCENE 8: Gravity + E-Field -> Merge ODE & Rotate Grid FIRST -> Tilted Cycloid
  // =========================================================================
  function renderS08(eng, t, meta) {
    const sc = meta.scenes.S08;
    const bs = beatsOfScene(meta, 'S08');
    const lt = t - sc.start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;

    const thetaDeg = 36.87;
    const thetaRad = (thetaDeg * Math.PI) / 180;
    const rotU = easeInOutCubic((t - b2) / 2.2);
    const curGridRot = -thetaDeg * rotU;

    const cam = {
      cx: lerp(-40, 120, easeOutCubic(lt / 12)),
      cy: lerp(-10, 40, easeOutCubic(lt / 12)),
      zoom: 1.0,
      rotDeg: curGridRot,
      sx: W * 0.5,
      sy: H * 0.52,
    };

    eng.drawGraticule(cam, 1.0);
    drawBFieldCrosses(eng, cam, -520, 580, -420, 420, 130, 0.20);

    // 3:4:5 Constant-Force Composition
    const fO = [-385, 65];
    const scaleF = 44;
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

    // ONLY draw the deduced tilted cycloid AFTER rotating grid proves ODE isomorphism (t >= b2)!
    const vpEq = 155;
    const R_eq = vpEq / QBM;
    const pStart = [-30, 15];

    if (t < b2) {
      const spScr = eng.w2s(pStart[0], pStart[1], cam);
      eng.drawHotSpot(spScr[0], spScr[1], 7.0, 1.0);
      eng.drawTextScreen('? 未知新轨迹（先旋转对齐 F_eq）', spScr[0] + 24, spScr[1] - 14, {
        channel: 'amber',
        font: '500 22px "Noto Serif SC", serif',
        scrim: true,
      });
    } else {
      const tauSpan = Math.min(4.8, Math.max(0.25, (t - b2) * 0.45));
      const ptsTilt = [];
      for (let i = 0; i <= 220; i++) {
        const tt = (i / 220) * tauSpan;
        const loc = solveCycloidLocal(tt, vpEq, 0, 0, QBM);
        const wx = pStart[0] + loc.x * Math.cos(thetaRad) - loc.y * Math.sin(thetaRad);
        const wy = pStart[1] + loc.x * Math.sin(thetaRad) + loc.y * Math.cos(thetaRad);
        ptsTilt.push(eng.w2s(wx, wy, cam));
      }
      eng.drawBeamCurve(ptsTilt, { width: 2.8, alpha: 0.96, fadeAge: true });
      const nowLoc = solveCycloidLocal(tauSpan, vpEq, 0, 0, QBM);
      const nowWx = pStart[0] + nowLoc.x * Math.cos(thetaRad) - nowLoc.y * Math.sin(thetaRad);
      const nowWy = pStart[1] + nowLoc.x * Math.sin(thetaRad) + nowLoc.y * Math.cos(thetaRad);
      const pNowScr = eng.w2s(nowWx, nowWy, cam);
      eng.drawHotSpot(pNowScr[0], pNowScr[1], 6.5, 1.0);

      const driftEnd = eng.w2s(pStart[0] + 520 * Math.cos(thetaRad), pStart[1] + 520 * Math.sin(thetaRad), cam);
      const driftStart = eng.w2s(pStart[0], pStart[1], cam);
      eng.drawBeamCurve([driftStart, driftEnd], { channel: 'amber', width: 1.5, alpha: 0.45, dash: [6, 6], dimSteep: false });
    }

    if (t >= b3) {
      const uM = easeOutCubic((t - b3) / 1.0);
      const tauPk = Math.PI / QBM;
      const locPk = solveCycloidLocal(tauPk, vpEq, 0, 0, QBM);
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
        scrim: true,
      });
    }

    if (t < b2) {
      eng.drawLatex('eq_s08_feq', 56, 38, { scale: 0.84, progress: easeOutCubic(lt / 1.4), tint: 'amber', scrim: true });
    } else {
      eng.drawLatex('eq_s08_rotated', 56, 38, { scale: 0.86, progress: easeOutCubic((t - b2) / 1.4), scrim: true });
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
  function renderS09(eng, t, meta) {
    const sc = meta.scenes.S09;
    const lt = t - sc.start;
    const u = easeOutCubic(lt / 4.0);

    const cam = { cx: 0, cy: -10, zoom: lerp(1.08, 0.90, u), rotDeg: 0, sx: W * 0.5, sy: H * 0.54 };
    eng.drawGraticule(cam, 0.9);

    const phase = lt * QBM;

    // 1. Circle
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

    // 2. E x B Cycloid
    const c2 = [-185, 55];
    const pts2 = [];
    for (let i = 0; i <= 160; i++) {
      const tt = (i / 160) * 4.4;
      const s = solveCycloidLocal(tt, 100, 0, 0, QBM * 1.25);
      pts2.push(eng.w2s(c2[0] + s.x, c2[1] + s.y, cam));
    }
    eng.drawBeamCurve(pts2, { width: 2.6, alpha: 0.95 });
    const s2 = solveCycloidLocal(phase % 4.4, 100, 0, 0, QBM * 1.25);
    const h2 = eng.w2s(c2[0] + s2.x, c2[1] + s2.y, cam);
    eng.drawHotSpot(h2[0], h2[1], 6, 1.0);
    const l2 = eng.w2s(c2[0] + 150, c2[1] - 210, cam);
    eng.drawTextScreen('电磁场: v_p = E/B', l2[0], l2[1], { font: '500 22px "Noto Serif SC", serif', align: 'center' });

    // 3. Equivalent Gravity+E Cycloid
    const c3 = [225, -75];
    const th = (36.87 * Math.PI) / 180;
    const pts3 = [];
    for (let i = 0; i <= 160; i++) {
      const tt = (i / 160) * 4.2;
      const s = solveCycloidLocal(tt, 95, 0, 0, QBM * 1.25);
      pts3.push(eng.w2s(c3[0] + s.x * Math.cos(th) - s.y * Math.sin(th), c3[1] + s.x * Math.sin(th) + s.y * Math.cos(th), cam));
    }
    eng.drawBeamCurve(pts3, { channel: 'amber', width: 2.5, alpha: 0.92 });
    const s3 = solveCycloidLocal(phase % 4.2, 95, 0, 0, QBM * 1.25);
    const h3 = eng.w2s(c3[0] + s3.x * Math.cos(th) - s3.y * Math.sin(th), c3[1] + s3.x * Math.sin(th) + s3.y * Math.cos(th), cam);
    eng.drawHotSpot(h3[0], h3[1], 6, 1.0, 'amber');
    const l3 = eng.w2s(c3[0] + 185, c3[1] - 80, cam);
    eng.drawTextScreen('等效场: v_p = F_eq/qB', l3[0], l3[1], {
      channel: 'amber',
      font: '500 22px "Noto Serif SC", serif',
      align: 'center',
    });

    eng.drawLatex('eq_s09_master', 64, 44, {
      scale: 1.05,
      progress: easeOutCubic(lt / 1.5),
      tint: 'amber',
      scrim: true,
    });
    eng.drawTextScreen('先解方程，再由特解与线性无关的叠加唯一推出全部运动', 64, 138, {
      font: '600 30px "Noto Serif SC", serif',
      alpha: easeOutCubic((lt - 1.2) / 1.5),
    });

    eng.drawHud(
      [
        { label: 'MASTER', value: 'v_p + (v₀-v_p)e^i(qB/m)t', amber: true },
        { label: 'BASIS', value: 'cos & sin INDEP.' },
        { label: 'FIELDS', value: 'B / E+B / E+B+g' },
      ],
      '1.00 s/div',
      '1.00 V/div',
      'RUN'
    );
  }

  // =========================================================================
  // SCENE 10: High-School Gaokao Standard Written Process for "配速法" + CRT Power-Off
  // =========================================================================
  function renderS10(eng, t, meta) {
    const sc = meta.scenes.S10;
    const bs = beatsOfScene(meta, 'S10');
    const lt = t - sc.start;
    const b1 = bs[0].start;
    const b2 = bs[1].voice_start;
    const b3 = bs[2].voice_start;
    const b4 = bs[3].voice_start;
    const b5 = bs[4].voice_start;

    const cam = { cx: 0, cy: 0, zoom: 1.0, rotDeg: 0, sx: 1520, sy: 560 };
    eng.drawGraticule(cam, 0.72);

    // Header on glass top-left
    const headAlpha = easeOutCubic(lt / 0.9);
    eng.drawTextScreen('考场实战 · 高中「配速法」标准书写四步法', 60, 32, {
      font: '600 36px "Noto Serif SC", serif',
      alpha: 0.96 * headAlpha,
      scrim: true,
    });
    eng.drawTextScreen('GAOKAO WRITTEN RUBRIC — EQUIVALENT FORCE + VELOCITY DECOMPOSITION', 62, 78, {
      font: 'italic 400 19px "STIX Two Text", serif',
      alpha: 0.78 * headAlpha,
    });

    const activeStep = t < b2 ? 1 : t < b3 ? 2 : t < b4 ? 3 : 4;
    const drawStepRow = (stepIdx, y0, tStart, heading, eqKey, eqScale) => {
      if (t < tStart) return;
      const u = easeOutCubic((t - tStart) / 0.9);
      const isAct = activeStep === stepIdx || t >= b5;
      const ch = isAct ? 'amber' : 'ui';

      // Soft card scrim
      eng.uiCtx.save();
      eng.uiCtx.fillStyle = `rgba(1, 7, 3, ${(0.76 * u).toFixed(3)})`;
      eng.uiCtx.fillRect(56, y0, 1085, 166);
      eng.uiCtx.restore();

      // Left vertical status stripe
      const stripeCtx = isAct ? eng.amberCtx : eng.uiCtx;
      stripeCtx.save();
      stripeCtx.fillStyle = isAct ? '#FFB547' : '#4DFF88';
      stripeCtx.globalAlpha = (isAct ? 0.92 : 0.45) * u;
      stripeCtx.fillRect(56, y0 + 8, 4, 150);
      stripeCtx.restore();

      eng.drawTextScreen(heading, 76, y0 + 12, {
        channel: ch,
        font: '600 23px "Noto Serif SC", serif',
        alpha: (isAct ? 0.98 : 0.84) * u,
      });

      eng.drawLatex(eqKey, 84, y0 + 50, {
        scale: eqScale,
        progress: u,
        tint: isAct ? 'amber' : 'ui',
        alpha: (isAct ? 0.98 : 0.85) * u,
      });
    };

    drawStepRow(1, 120, b1, '一、合恒力：求电场力与重力的等效合力（写清大小与方向）', 'eq_s10_step1', 0.78);
    drawStepRow(
      2,
      304,
      b2,
      '二、配平衡：设 v₀ = v₁ + v₂（静止则引入等大反向 ±v₁），分运动① 匀速直线',
      'eq_s10_step2',
      0.74
    );
    drawStepRow(
      3,
      488,
      b3,
      '三、算圆周：求出剩余速度 v₂ = v₀ - v₁，列向心力式 → 分运动② 匀速圆周',
      'eq_s10_step3',
      0.72
    );
    drawStepRow(
      4,
      672,
      b4,
      '四、叠极值：直接写出合速率极值与静止释放沿等效场最大偏距',
      'eq_s10_step4',
      0.74
    );

    // Right-side live synchronized physics diagram centered cleanly at axis intersection (0, 0)
    const oScr = eng.w2s(0, 0, cam);
    if (t < b2) {
      // Step 1: Equivalent constant force F_eq downward from (0, 0)
      drawFieldLinesAmber(eng, cam, -90, 120, 0.16);
      eng.drawHotSpot(oScr[0], oScr[1], 7.0, 1.0);
      const eTip = eng.w2s(90, 0, cam);
      const gTip = eng.w2s(0, -120, cam);
      const eqTip = eng.w2s(90, -120, cam);
      eng.drawVectorScreen(oScr[0], oScr[1], eTip[0], eTip[1], { channel: 'ui', width: 2.0, alpha: 0.7 });
      eng.drawVectorScreen(oScr[0], oScr[1], gTip[0], gTip[1], { channel: 'ui', width: 2.0, alpha: 0.7 });
      eng.drawBeamCurve([eTip, eqTip], { channel: 'amber', width: 1.3, alpha: 0.45, dash: [4, 4], dimSteep: false });
      eng.drawBeamCurve([gTip, eqTip], { channel: 'amber', width: 1.3, alpha: 0.45, dash: [4, 4], dimSteep: false });
      eng.drawVectorScreen(oScr[0], oScr[1], eqTip[0], eqTip[1], { channel: 'amber', width: 3.2 });
      eng.drawTextScreen('qE', eTip[0] + 10, eTip[1] - 10, { font: '500 19px "JetBrains Mono", monospace' });
      eng.drawTextScreen('mg', gTip[0] - 36, gTip[1] - 4, { font: '500 19px "JetBrains Mono", monospace' });
      eng.drawTextScreen('F_eq', eqTip[0] + 10, eqTip[1] - 10, {
        channel: 'amber',
        font: '600 22px "JetBrains Mono", monospace',
        scrim: true,
      });
    } else if (t < b3) {
      // Step 2: Virtual opposing velocities +v1 & v2=-v1 at (0,0), with q v1 B balancing F_eq!
      eng.drawHotSpot(oScr[0], oScr[1], 7.0, 1.0);
      const v1Tip = eng.w2s(145, 0, cam);
      const v2Tip = eng.w2s(-145, 0, cam);
      const fbTip = eng.w2s(0, 130, cam);
      const feTip = eng.w2s(0, -130, cam);
      eng.drawVectorScreen(oScr[0], oScr[1], v1Tip[0], v1Tip[1], { channel: 'amber', width: 3.0 });
      eng.drawVectorScreen(oScr[0], oScr[1], v2Tip[0], v2Tip[1], { channel: 'trace', width: 3.0 });
      eng.drawVectorScreen(oScr[0], oScr[1], fbTip[0], fbTip[1], { channel: 'trace', width: 2.6 });
      eng.drawVectorScreen(oScr[0], oScr[1], feTip[0], feTip[1], { channel: 'amber', width: 2.6 });
      eng.drawTextScreen('+v₁ (配速)', v1Tip[0] - 40, v1Tip[1] + 16, {
        channel: 'amber',
        font: '600 20px "Noto Serif SC", serif',
        scrim: true,
      });
      eng.drawTextScreen('v₂ = -v₁', v2Tip[0] - 40, v2Tip[1] + 16, {
        font: '600 20px "JetBrains Mono", monospace',
        scrim: true,
      });
      eng.drawTextScreen('qv₁B ↑', fbTip[0] + 12, fbTip[1] - 10, { font: '600 20px "JetBrains Mono", monospace' });
      eng.drawTextScreen('F_eq ↓', feTip[0] + 12, feTip[1] - 12, { channel: 'amber', font: '600 20px "JetBrains Mono", monospace' });
    } else if (t < b4) {
      // Step 3: Circular component 2 centered cleanly at (0, -R) starting from (0, 0)
      const R2 = 110;
      const c2Scr = eng.w2s(0, -R2, cam);
      const ang2 = Math.PI * 0.5 - QBM * (t - b3);
      eng.drawCircleScreen(c2Scr[0], c2Scr[1], R2, { width: 2.4, alpha: 0.9 });
      eng.drawHotSpot(c2Scr[0], c2Scr[1], 4.0, 0.85, 'amber');
      const px = R2 * Math.cos(ang2);
      const py = -R2 + R2 * Math.sin(ang2);
      const pScr = eng.w2s(px, py, cam);
      eng.drawHotSpot(pScr[0], pScr[1], 6.5, 1.0);
      eng.drawVectorScreen(c2Scr[0], c2Scr[1], pScr[0], pScr[1], { channel: 'amber', width: 2.0 });
      const v2Scr = eng.w2s(px + Math.sin(ang2) * 95, py - Math.cos(ang2) * 95, cam);
      eng.drawVectorScreen(pScr[0], pScr[1], v2Scr[0], v2Scr[1], { channel: 'hot', width: 2.6 });
      eng.drawTextScreen('R = mv₂/(qB)', c2Scr[0] + 10, c2Scr[1] - 12, {
        channel: 'amber',
        font: '600 19px "JetBrains Mono", monospace',
        scrim: true,
      });
      eng.drawTextScreen('v₂', v2Scr[0] + 10, v2Scr[1] - 10, { channel: 'hot', font: '600 20px "JetBrains Mono", monospace' });
    } else {
      // Step 4 & 5: Superposed cycloid trough right below (0, 0) with d_max = 2R & v_max cursor!
      const vp4 = 125;
      const R4 = vp4 / QBM; // ~78.1
      const ox = -Math.PI * R4;
      const oy = 78;
      const pts4 = [];
      const tauMax4 = Math.min(2 * Math.PI / QBM, Math.max(0.4, (t - b4) * 1.1));
      for (let i = 0; i <= 180; i++) {
        const tt = (i / 180) * tauMax4;
        const s = solveCycloidLocal(tt, vp4, 0, 0, QBM);
        pts4.push(eng.w2s(ox + s.x, oy + s.y, cam));
      }
      eng.drawBeamCurve(pts4, { width: 2.8, alpha: 0.96, fadeAge: true });
      const sNow = solveCycloidLocal(tauMax4, vp4, 0, 0, QBM);
      const pNow = eng.w2s(ox + sNow.x, oy + sNow.y, cam);
      eng.drawHotSpot(pNow[0], pNow[1], 6.5, 1.0);

      // Amber extreme measurement d_max = 2R at x = 0 trough
      const topY = eng.w2s(0, oy, cam);
      const botY = eng.w2s(0, oy - 2 * R4, cam);
      const topL = eng.w2s(-170, oy, cam);
      const topR = eng.w2s(170, oy, cam);
      eng.drawBeamCurve([topL, topR], { channel: 'amber', width: 1.6, alpha: 0.65, dash: [5, 5], dimSteep: false });
      eng.drawVectorScreen(topY[0], topY[1], botY[0], botY[1], { channel: 'amber', width: 2.2 });
      eng.drawVectorScreen(botY[0], botY[1], topY[0], topY[1], { channel: 'amber', width: 2.2 });
      eng.drawTextScreen('d_max = 2R', topY[0] + 12, (topY[1] + botY[1]) * 0.5 - 12, {
        channel: 'amber',
        font: '600 20px "JetBrains Mono", monospace',
        scrim: true,
      });
      const vMaxTip = eng.w2s(110, oy - 2 * R4, cam);
      eng.drawVectorScreen(botY[0], botY[1], vMaxTip[0], vMaxTip[1], { channel: 'hot', width: 2.6 });
      eng.drawTextScreen('v_max = v₁ + v₂', botY[0], botY[1] + 20, {
        channel: 'hot',
        font: '600 20px "JetBrains Mono", monospace',
        align: 'center',
        scrim: true,
      });
    }

    eng.drawHud(
      [
        { label: 'MODE', value: 'GAOKAO RUBRIC', amber: true },
        { label: 'STEP', value: `${activeStep} / 4`, amber: true },
        { label: 'DECOMP', value: 'v₀ = v₁ + v₂' },
        { label: 'CHECK', value: 'qB/m = 1.60 s⁻¹' },
      ],
      '500 ms/div',
      '0.80 m/div',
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
    S10: renderS10,
  };

  window.renderPhysicsFrame = function (eng, t, meta) {
    eng.clear();
    const beat = findBeatAt(meta, t);
    const fn = RENDERERS[beat.scene] || renderS01;
    fn(eng, t, meta, beat);

    if (t >= beat.voice_start - 0.1 && t <= beat.voice_end + 0.15 && t < meta.poweroff[0]) {
      eng.drawSubtitles(beat.subtitles);
    }

    eng.present(t, meta);
  };
})();
