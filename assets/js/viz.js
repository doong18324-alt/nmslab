/* Research-area visualizations: four instrument displays drawn on canvas.
   Illustrative signals generated from simple models, not measured data. */
(function () {
  const OR = "#FF7A18", OR2 = "rgba(255,122,24,", BL = "#6FA0D8", BL2 = "rgba(111,160,216,";
  const MONO = '500 10px "JetBrains Mono", ui-monospace, Menlo, monospace';
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const noise = (t, s) => Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 3.1 + s * 2.3) * .3 + Math.sin(t * 7.3 + s * .7) * .2;
  const tx = (L) => (typeof T === "function" ? T(L) : L.en);

  function grid(c, w, h, step) {
    c.strokeStyle = "rgba(255,255,255,.045)"; c.lineWidth = 1; c.beginPath();
    for (let x = step; x < w; x += step) { c.moveTo(Math.round(x) + .5, 0); c.lineTo(Math.round(x) + .5, h); }
    for (let y = step; y < h; y += step) { c.moveTo(0, Math.round(y) + .5); c.lineTo(w, Math.round(y) + .5); }
    c.stroke();
  }
  function label(c, s, x, y, col, align) { c.font = MONO; c.fillStyle = col || "rgba(255,255,255,.5)"; c.textAlign = align || "left"; c.textBaseline = "alphabetic"; c.fillText(s, x, y); }
  function trace(c, x0, x1, f, col, lw) {
    c.beginPath(); for (let x = x0; x <= x1; x += 2) { const y = f(x); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.strokeStyle = col; c.lineWidth = lw || 1.6; c.lineJoin = "round"; c.stroke();
  }

  /* 01 Frailty: prefrontal haemodynamics during single vs dual-task walking, with gait events */
  function frailty(c, w, h, t) {
    const P = 22, win = 24, top = 54, bot = h * .62, mid = (top + bot) / 2;
    const cyc = 24, phase = (tt) => ((tt % cyc) + cyc) % cyc;
    const dual = (tt) => { const p = phase(tt); return p >= 8 && p < 16; };
    const resp = (tt) => { const p = phase(tt); return ss(9, 13, p) * (1 - ss(16.5, 21, p)); };
    const hbo = (tt) => resp(tt) * 1 + noise(tt * .9, 1) * .07 + Math.sin(tt * .63) * .05;
    const hbr = (tt) => -resp(tt) * .38 + noise(tt * .8, 4) * .05;
    const X = (tt) => P + (1 - (t - tt) / win) * (w - 2 * P);
    const Y = (v) => mid - v * (bot - top) * .42;
    for (let k = Math.floor((t - win) / cyc) - 1; k <= Math.floor(t / cyc) + 1; k++) {
      const a = X(k * cyc + 8), b = X(k * cyc + 16);
      if (b < P || a > w - P) continue;
      const xa = Math.max(a, P), xb = Math.min(b, w - P);
      c.fillStyle = OR2 + ".07)"; c.fillRect(xa, top - 18, xb - xa, bot - top + 26);
      c.strokeStyle = OR2 + ".35)"; c.setLineDash([3, 4]); c.beginPath();
      if (a > P) { c.moveTo(a + .5, top - 18); c.lineTo(a + .5, bot + 8); }
      if (b < w - P) { c.moveTo(b + .5, top - 18); c.lineTo(b + .5, bot + 8); }
      c.stroke(); c.setLineDash([]);
      if (xb - xa > 70) label(c, "DUAL-TASK", xa + 8, bot + 2, OR2 + ".85)");
    }
    c.strokeStyle = "rgba(255,255,255,.14)"; c.beginPath(); c.moveTo(P, mid + .5); c.lineTo(w - P, mid + .5); c.stroke();
    const tt = (x) => t - (1 - (x - P) / (w - 2 * P)) * win;
    trace(c, P, w - P, (x) => Y(hbr(tt(x))), BL, 1.5);
    trace(c, P, w - P, (x) => Y(hbo(tt(x))), OR, 2);
    c.fillStyle = OR; c.beginPath(); c.arc(w - P, Y(hbo(t)), 3.2, 0, 7); c.fill();
    label(c, "PFC · fNIRS", P, 22, "rgba(255,255,255,.75)");
    label(c, "HbO₂", P, 38, OR); label(c, "HbR", P + 46, 38, BL);
    label(c, "ΔHbO₂ " + (hbo(t) * 0.42).toFixed(2) + " μM", w - P, 22, "rgba(255,255,255,.75)", "right");
    label(c, dual(t) ? "WALK + SERIAL-7" : "WALK", w - P, 38, dual(t) ? OR : "rgba(255,255,255,.45)", "right");
    // gait events
    const g0 = h * .72, g1 = h * .84;
    label(c, "HEEL STRIKE", P, g0 - 14, "rgba(255,255,255,.55)");
    label(c, "L", P, g0 + 4); label(c, "R", P, g1 + 4);
    let s = Math.floor((t - win) * 2) - 2, n = 0, last = null, cvs = [];
    let tk = (t - win) - 1;
    while (tk < t && n < 200) {
      const d = dual(tk);
      const step = (d ? .62 : .54) + (d ? noise(tk * 3.3, s) * .09 : noise(tk * 2.1, s) * .02);
      tk += step; s++; n++;
      if (tk > t) break;
      const x = X(tk); if (x < P + 16) continue;
      const y = s % 2 ? g0 : g1;
      c.fillStyle = d ? OR : "rgba(255,255,255,.8)"; c.fillRect(x - 1, y - 7, 2, 14);
      if (last !== null && tk > t - 6) cvs.push(step);
      last = tk;
    }
    c.strokeStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.moveTo(P + 16, g0 + .5); c.lineTo(w - P, g0 + .5); c.moveTo(P + 16, g1 + .5); c.lineTo(w - P, g1 + .5); c.stroke();
    const m = cvs.reduce((a, b) => a + b, 0) / (cvs.length || 1);
    const sd = Math.sqrt(cvs.reduce((a, b) => a + (b - m) ** 2, 0) / (cvs.length || 1));
    label(c, "STEP-TIME CV " + (100 * sd / (m || 1)).toFixed(1) + "%", w - P, h - 14, "rgba(255,255,255,.75)", "right");
    label(c, "−" + win + " s", P, h - 14);
  }

  /* 02 Pain: tDCS montage with current flow, stimulation waveform and pain rating */
  function pain(c, w, h, t) {
    const P = 22, cyc = 14, p = ((t % cyc) + cyc) % cyc;
    const I = ss(0, 2.2, p) * (1 - ss(11, 13, p));
    const cx = w * .3, cy = h * .45, R = Math.min(w * .22, h * .3);
    // head (top view)
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(cx, cy, R * .86, R, 0, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(cx - R * .12, cy - R * .98); c.lineTo(cx, cy - R * 1.12); c.lineTo(cx + R * .12, cy - R * .98); c.stroke();
    c.beginPath(); c.ellipse(cx - R * .9, cy, R * .07, R * .16, 0, 0, 7); c.ellipse(cx + R * .9, cy, R * .07, R * .16, 0, 0, 7); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.moveTo(cx - R * .86, cy); c.lineTo(cx + R * .86, cy); c.stroke();
    // 10-20 dots
    const pts = [[0, -.72], [-.5, -.5], [.5, -.5], [-.6, 0], [.6, 0], [0, 0], [-.45, .5], [.45, .5], [0, .72], [-.3, 0], [.3, 0]];
    c.fillStyle = "rgba(255,255,255,.22)"; pts.forEach(([a, b]) => { c.beginPath(); c.arc(cx + a * R * .86, cy + b * R, 2, 0, 7); c.fill(); });
    const A = [cx - R * .3 * .86 * 1.6, cy - R * .05], K = [cx + R * .3, cy - R * .72];
    // current flow lines
    for (let i = 0; i < 7; i++) {
      const bend = (i - 3) * R * .13;
      const mx = (A[0] + K[0]) / 2 + bend, my = (A[1] + K[1]) / 2 + bend * .6;
      c.strokeStyle = OR2 + (.08 + .25 * I) + ")"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(mx, my, K[0], K[1]); c.stroke();
      for (let k = 0; k < 3; k++) {
        const u = ((t * (.25 + .55 * I) + k / 3 + i * .13) % 1);
        const x = (1 - u) ** 2 * A[0] + 2 * (1 - u) * u * mx + u * u * K[0], y = (1 - u) ** 2 * A[1] + 2 * (1 - u) * u * my + u * u * K[1];
        c.fillStyle = OR2 + (.25 + .7 * I) + ")"; c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill();
      }
    }
    const pad = (P2, col, lab) => {
      c.save(); c.translate(P2[0], P2[1]); c.fillStyle = col; c.globalAlpha = .9;
      c.beginPath(); c.roundRect(-13, -9, 26, 18, 3); c.fill(); c.restore();
      label(c, lab, P2[0], P2[1] - 15, col, "center");
    };
    pad(A, OR, "ANODE · M1"); pad(K, BL, "CATHODE · SO");
    // right channels
    const x0 = w * .6, x1 = w - P, win = 28;
    const X = (tt) => x0 + (1 - (t - tt) / win) * (x1 - x0);
    const curr = (tt) => { const q = ((tt % cyc) + cyc) % cyc; return ss(0, 2.2, q) * (1 - ss(11, 13, q)); };
    const r1 = h * .22, r2 = h * .62;
    label(c, "tDCS  mA", x0, r1 - 34, "rgba(255,255,255,.75)");
    label(c, (2 * I).toFixed(2), x1, r1 - 34, OR, "right");
    c.strokeStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.moveTo(x0, r1 + 24.5); c.lineTo(x1, r1 + 24.5); c.stroke();
    trace(c, x0, x1, (x) => r1 + 24 - curr(t - (1 - (x - x0) / (x1 - x0)) * win) * 44, OR, 1.8);
    label(c, "PAIN NRS", x0, r2 - 40, "rgba(255,255,255,.75)");
    const nrs = (tt) => 6.2 - 1.6 * (.5 + .5 * Math.sin(tt * .11)) - .5 * curr(tt - 3) + noise(tt * .4, 9) * .12;
    label(c, nrs(t).toFixed(1) + " / 10", x1, r2 - 40, BL, "right");
    c.strokeStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.moveTo(x0, r2 + 30.5); c.lineTo(x1, r2 + 30.5); c.stroke();
    trace(c, x0, x1, (x) => r2 + 30 - nrs(t - (1 - (x - x0) / (x1 - x0)) * win) * 8, BL, 1.6);
    label(c, "2 mA · 20 min · anodal", P, h - 14, "rgba(255,255,255,.55)");
    label(c, "−" + win + " s", x0, h - 14);
  }

  /* 03 Movement under load: sagittal squat with joint angles and quadriceps EMG */
  function movement(c, w, h, t) {
    const P = 22, per = 4.2, ph = ((t % per) + per) % per / per;
    const k = 1.55 * (.5 - .5 * Math.cos(ph * Math.PI * 2));
    const S = Math.min(h * .2, w * .14), gx = w * .3, gy = h * .86;
    const ts = .46 * k, tt = ts - k, tr = .55 * k;
    const ank = [gx, gy - S * .14];
    const kne = [ank[0] + S * Math.sin(ts) * 1.05, ank[1] - S * Math.cos(ts) * 1.05];
    const hip = [kne[0] + S * Math.sin(tt) * 1.1, kne[1] - S * Math.cos(tt) * 1.1];
    const sh = [hip[0] + S * 1.25 * Math.sin(tr), hip[1] - S * 1.25 * Math.cos(tr)];
    const toe = [gx + S * .58, gy], heel = [gx - S * .14, gy];
    c.strokeStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(P, gy + .5); c.lineTo(w * .55, gy + .5); c.stroke();
    for (let x = P; x < w * .55; x += 10) { c.beginPath(); c.moveTo(x, gy + 1); c.lineTo(x - 6, gy + 7); c.stroke(); }
    // plumb line through mid-foot
    c.setLineDash([2, 5]); c.strokeStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.moveTo(gx + S * .2, gy); c.lineTo(gx + S * .2, P + 30); c.stroke(); c.setLineDash([]);
    // knee path trail
    c.strokeStyle = OR2 + ".25)"; c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const kk = 1.55 * (.5 - .5 * Math.cos(i / 40 * Math.PI));
      const s2 = .46 * kk; const x = ank[0] + S * Math.sin(s2) * 1.05, y = ank[1] - S * Math.cos(s2) * 1.05;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    // segments
    c.lineCap = "round"; c.strokeStyle = "rgba(245,245,247,.92)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(heel[0], heel[1]); c.lineTo(toe[0], toe[1]); c.moveTo(heel[0], heel[1]); c.lineTo(ank[0], ank[1]);
    c.lineTo(kne[0], kne[1]); c.lineTo(hip[0], hip[1]); c.lineTo(sh[0], sh[1]); c.stroke();
    // bar on shoulders
    c.strokeStyle = OR; c.lineWidth = 3; c.beginPath(); c.moveTo(sh[0] - S * .55, sh[1] - 3); c.lineTo(sh[0] + S * .55, sh[1] - 3); c.stroke();
    c.fillStyle = OR; [-1, 1].forEach((d) => c.fillRect(sh[0] + d * S * .5 - 4, sh[1] - 14, 8, 22));
    c.lineCap = "butt";
    // angle arcs
    const arc = (o, a0, a1, r, col, txt, dx, dy) => {
      c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.arc(o[0], o[1], r, a0, a1, a1 < a0); c.stroke();
      label(c, txt, o[0] + dx, o[1] + dy, col);
    };
    const kdeg = k * 180 / Math.PI, adeg = ts * 180 / Math.PI, hdeg = (tr - tt) * 180 / Math.PI;
    const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    arc(kne, ang(kne, ank), ang(kne, hip), 18, OR, "KNEE " + kdeg.toFixed(0) + "°", 14, 4);
    arc(ank, -Math.PI / 2, ang(ank, kne), 22, BL, "ANKLE DF " + adeg.toFixed(0) + "°", 16, -14);
    arc(hip, ang(hip, kne), ang(hip, sh), 16, "rgba(255,255,255,.7)", "HIP " + hdeg.toFixed(0) + "°", -80, 4);
    // markers
    [sh, hip, kne, ank, heel, toe].forEach((m) => { c.fillStyle = "#000"; c.beginPath(); c.arc(m[0], m[1], 4.5, 0, 7); c.fill(); c.strokeStyle = OR; c.lineWidth = 1.5; c.stroke(); });
    // right: knee angle and EMG traces
    const x0 = w * .6, x1 = w - P, win = 12;
    const kAt = (tt2) => { const q = ((tt2 % per) + per) % per / per; return 1.55 * (.5 - .5 * Math.cos(q * Math.PI * 2)); };
    const r1 = h * .3, r2 = h * .72;
    label(c, "KNEE FLEXION", x0, P + 10, "rgba(255,255,255,.75)"); label(c, kdeg.toFixed(0) + "°", x1, P + 10, OR, "right");
    c.strokeStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.moveTo(x0, r1 + 30.5); c.lineTo(x1, r1 + 30.5); c.stroke();
    trace(c, x0, x1, (x) => r1 + 30 - kAt(t - (1 - (x - x0) / (x1 - x0)) * win) * 40, OR, 1.8);
    const emg = (tt2) => { const kk = kAt(tt2), v = kAt(tt2 + .02) - kk; return .25 + kk * .45 + Math.max(0, -v) * 6; };
    label(c, "VL · EMG  RMS", x0, r2 - 42, "rgba(255,255,255,.75)");
    c.strokeStyle = BL2 + ".9)"; c.lineWidth = 1; c.beginPath();
    for (let x = x0; x <= x1; x += 1.5) {
      const tt2 = t - (1 - (x - x0) / (x1 - x0)) * win, e = emg(tt2), j = Math.sin(x * 12.9898 + Math.floor(t * 30)) * 43758.5453;
      const r = (j - Math.floor(j) - .5) * 2 * e * 26; c.moveTo(x, r2 + .5); c.lineTo(x, r2 + r);
    }
    c.stroke();
    trace(c, x0, x1, (x) => r2 - emg(t - (1 - (x - x0) / (x1 - x0)) * win) * 26, BL, 1.6);
    label(c, "BACK SQUAT · SAGITTAL", P, P + 10, "rgba(255,255,255,.75)");
    label(c, "−" + win + " s", x0, h - 14);
  }

  /* 04 Prediction: multimodal inputs fused into interpretable phenotypes */
  const pts = Array.from({ length: 96 }, (_, i) => ({ g: i % 3, rx: Math.sin(i * 91.7) * .5 + .5, ry: Math.sin(i * 47.3 + 2) * .5 + .5, a: Math.sin(i * 13.1) * 3.14, r: (Math.sin(i * 7.7) * .5 + .5) }));
  function ai(c, w, h, t) {
    const P = 22, ins = ["fNIRS", "HRV", "RESP", "GAIT", "PRO"], L = [5, 6, 6, 3];
    const lx = [P + 96, w * .36, w * .47, w * .58], top = h * .2, bot = h * .82;
    const node = (l, i) => [lx[l], top + (bot - top) * (L[l] === 1 ? .5 : i / (L[l] - 1))];
    // input mini-signals
    ins.forEach((n, i) => {
      const [x, y] = node(0, i);
      label(c, n, P, y + 3, "rgba(255,255,255,.7)");
      c.strokeStyle = i === 0 ? OR : i === 1 ? BL : "rgba(255,255,255,.55)"; c.lineWidth = 1.2; c.beginPath();
      for (let k = 0; k <= 44; k++) {
        const u = t * 2 + k * .18, v = i === 1 ? Math.pow(Math.max(0, Math.sin(u * 2.2)), 18) * 9 - 2 : i === 2 ? Math.sin(u * .6) * 5 : i === 3 ? (Math.sin(u * 1.6) > .7 ? -5 : 2) : i === 4 ? Math.round(Math.sin(u * .3) * 2) * 2 : noise(u * .5, i) * 6;
        const px = x - 52 + k, py = y - v; k ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
    });
    // edges and pulses
    for (let l = 0; l < 3; l++) for (let i = 0; i < L[l]; i++) for (let j = 0; j < L[l + 1]; j++) {
      const a = node(l, i), b = node(l + 1, j);
      c.strokeStyle = "rgba(255,255,255,.07)"; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      const u = (t * .5 + i * .37 + j * .21 + l * .5) % 1;
      if ((i + j + l) % 3 === 0) { c.fillStyle = OR2 + (.85 * Math.sin(u * Math.PI)) + ")"; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1.8, 0, 7); c.fill(); }
    }
    for (let l = 0; l < 4; l++) for (let i = 0; i < L[l]; i++) {
      const [x, y] = node(l, i); c.fillStyle = "#000"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
      c.strokeStyle = l === 3 ? OR : "rgba(255,255,255,.6)"; c.lineWidth = 1.4; c.stroke();
    }
    label(c, "FUSION", (lx[1] + lx[2]) / 2, top - 20, "rgba(255,255,255,.5)", "center");
    // embedding with phenotype clusters
    const ex0 = w * .66, ex1 = w - P, ey0 = top - 10, ey1 = bot + 10;
    c.strokeStyle = "rgba(255,255,255,.14)"; c.strokeRect(ex0 + .5, ey0 + .5, ex1 - ex0, ey1 - ey0);
    label(c, "LATENT SPACE", ex0, ey0 - 10, "rgba(255,255,255,.75)");
    const cyc = 10, p = ((t % cyc) + cyc) % cyc, m = ss(1, 5, p) * (1 - ss(8.6, 10, p));
    const cs = [[.3, .3], [.72, .4], [.45, .76]], cols = [OR, BL, "rgba(235,235,240,.85)"], names = ["A", "B", "C"];
    pts.forEach((q) => {
      const cc = cs[q.g], tx2 = cc[0] + Math.cos(q.a) * q.r * .13, ty2 = cc[1] + Math.sin(q.a) * q.r * .13;
      const x = ex0 + 8 + (ex1 - ex0 - 16) * (q.rx + (tx2 - q.rx) * m), y = ey0 + 8 + (ey1 - ey0 - 16) * (q.ry + (ty2 - q.ry) * m);
      c.fillStyle = m > .05 ? cols[q.g] : "rgba(255,255,255,.55)"; c.globalAlpha = .35 + .6 * Math.max(m, .3); c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill();
    });
    c.globalAlpha = 1;
    if (m > .85) cs.forEach((cc, i) => {
      const x = ex0 + 8 + (ex1 - ex0 - 16) * cc[0], y = ey0 + 8 + (ey1 - ey0 - 16) * cc[1];
      c.strokeStyle = cols[i]; c.globalAlpha = (m - .85) / .15 * .8; c.setLineDash([3, 3]); c.beginPath(); c.arc(x, y, (ex1 - ex0) * .16, 0, 7); c.stroke(); c.setLineDash([]);
      label(c, "PHENO " + names[i], x, y - (ex1 - ex0) * .16 - 6, cols[i], "center"); c.globalAlpha = 1;
    });
    // matched intervention readout
    const [ox, oy] = node(3, 0);
    label(c, "MATCH →", lx[3] - 4, bot + 30, "rgba(255,255,255,.55)", "center");
    label(c, m > .85 ? "A: PNE + graded exercise" : "clustering…", ex0, h - 14, m > .85 ? OR : "rgba(255,255,255,.5)");
    void ox; void oy;
  }

  const DRAW = { frailty, pain, movement, ai };
  const CAP = {
    frailty: { en: "Prefrontal HbO₂ rises when a cognitive task is added to walking; rings on the floor mark each heel strike.", ko: "보행에 인지과제가 더해지면 전전두엽 HbO₂가 오릅니다. 바닥의 고리는 발뒤꿈치가 닿는 순간을 표시합니다.", ja: "歩行に認知課題が加わると前頭前野のHbO₂が上昇します。床のリングは踵接地の瞬間を示します。" },
    pain: { en: "Anodal tDCS over the motor cortex: the current ramps to 2 mA and flows from anode to cathode through the cortex.", ko: "운동피질 양극 tDCS: 전류가 2 mA까지 서서히 오르고, 양극에서 대뇌피질을 지나 음극으로 흐릅니다.", ja: "運動野への陽極tDCS:電流が2 mAまで漸増し、陽極から大脳皮質を通って陰極へ流れます。" },
    movement: { en: "Squat in the sagittal plane: knee and hip angles, the path of the knee and ground reaction force at each foot.", ko: "시상면 스쿼트: 무릎·엉덩관절 각도, 무릎의 이동 궤적, 양발의 지면반력을 함께 봅니다.", ja: "矢状面のスクワット:膝・股関節の角度、膝の軌跡、両足の床反力を示します。" },
    ai: { en: "Signals from fNIRS, HRV, respiration, gait and patient reports are fused, then sorted into phenotypes matched to an intervention.", ko: "fNIRS·HRV·호흡·보행·자기보고 신호를 융합해 표현형으로 나누고, 표현형마다 맞는 중재를 연결합니다.", ja: "fNIRS・HRV・呼吸・歩行・自己報告の信号を融合して表現型に分け、それぞれに合う介入を対応づけます。" }
  };

  function mount(fig) {
    const id = fig.dataset.viz, fn = DRAW[id]; if (!fn) return;
    const cv = document.createElement("canvas"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", tx(CAP[id]));
    fig.prepend(cv);
    const cap = fig.querySelector("figcaption"); if (cap) cap.textContent = tx(CAP[id]);
    const c = cv.getContext("2d"); let W = 0, H = 0, on = false, raf = 0, t0 = performance.now();
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); };
    const frame = (now) => {
      const t = reduce ? 7.5 : (now - t0) / 1000 + 30;
      c.clearRect(0, 0, W, H); grid(c, W, H, 24); fn(c, W, H, t);
      if (on && !reduce) raf = requestAnimationFrame(frame);
    };
    size(); frame(performance.now());
    fig._stop = () => { on = false; cancelAnimationFrame(raf); cv.remove(); };
    new ResizeObserver(() => { size(); frame(performance.now()); }).observe(cv);
    new IntersectionObserver((es) => es.forEach((e) => { if (!cv.isConnected) return; on = e.isIntersecting; cancelAnimationFrame(raf); if (on && !reduce) raf = requestAnimationFrame(frame); }), { threshold: .05 }).observe(cv);
    if (document.fonts) document.fonts.ready.then(() => frame(performance.now()));
  }
  window.mountViz = () => document.querySelectorAll("[data-viz]").forEach(mount);
})();
