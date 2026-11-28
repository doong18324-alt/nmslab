/* Research-area 3D scenes: a scanned "hologram" body with instrument overlays.
   Illustrative motion and signals from simple models, not measured data.
   Falls back to the 2D panels in viz.js when WebGL or the model is unavailable. */
import * as THREE from "three";
import { GLTFLoader } from "../vendor/three/GLTFLoader.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const OR = 0xff7a18, BL = 0x6fa0d8, WH = 0xeef2f7;
const UP = new THREE.Vector3(0, 1, 0);
const deg = THREE.MathUtils.degToRad;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const tx = (L) => (typeof T === "function" ? T(L) : L.en);
const _p = new THREE.Quaternion(), _q = new THREE.Quaternion();
function rotW(bone, axis, a) { bone.parent.getWorldQuaternion(_p); _q.setFromAxisAngle(axis, a); bone.quaternion.premultiply(_p.clone().invert().multiply(_q).multiply(_p)); }

function dotTex(soft) {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(soft ? .25 : .45, "rgba(255,255,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const DOT = dotTex(false), GLOW = dotTex(true);
function points(n, color, size, scene, additive = true) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  const m = new THREE.PointsMaterial({ color, size, map: DOT, transparent: true, depthWrite: false, vertexColors: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true, fog: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 8; scene.add(p); return p;
}
function glow(color, scene) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, fog: false }));
  s.renderOrder = 7; scene.add(s); return s;
}
function line(n, color, opacity, scene) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthTest: false, fog: false }));
  l.frustumCulled = false; l.renderOrder = 6; scene.add(l); return l;
}
function setLine(l, pts) { const a = l.geometry.attributes.position.array; pts.forEach((p, i) => { a[i * 3] = p.x; a[i * 3 + 1] = p.y; a[i * 3 + 2] = p.z; }); l.geometry.attributes.position.needsUpdate = true; }

/* ---------------- scenes ---------------- */
const SCENES = {
  frailty: {
    clip: "walk", walk: true, cam: { az: .3, dist: 2.5, hgt: .62, look: .55 },
    hud: (c) => `<b>PFC · fNIRS · 15 CH</b><span data-k="st">WALK</span><span data-k="hb">ΔHbO₂ 0.00 μM</span>`,
    setup(c) {
      const { scene, H } = c;
      c.opt = []; c.optLines = [];
      const sG = new THREE.SphereGeometry(.0068 * H, 14, 10);
      const mS = new THREE.MeshBasicMaterial({ color: OR, depthTest: false, fog: false, toneMapped: false });
      const mD = new THREE.MeshBasicMaterial({ color: BL, depthTest: false, fog: false, toneMapped: false });
      for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) {
        const m = new THREE.Mesh(sG, (r + q) % 2 ? mD : mS); m.renderOrder = 9; scene.add(m); c.opt.push({ m, r, q });
      }
      c.chan = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(22 * 6), 3)),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthTest: false, fog: false }));
      c.chan.renderOrder = 8; c.chan.frustumCulled = false; scene.add(c.chan);
      c.hbo = glow(OR, scene); c.hbo2 = glow(0xff3d1a, scene);
      c.rings = Array.from({ length: 8 }, () => {
        const m = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 48), new THREE.MeshBasicMaterial({ color: WH, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false }));
        m.rotation.x = -Math.PI / 2; m.renderOrder = 4; scene.add(m); return { m, t0: -9 };
      });
      c.ri = 0; c.prev = { L: [0, 0], R: [0, 0] };
    },
    update(c, t, dt) {
      const { H } = c, cyc = 16, p = ((t % cyc) + cyc) % cyc;
      const dual = p >= 6 && p < 12, resp = ss(6.5, 9.5, p) * (1 - ss(12, 15, p));
      const head = c.W("Head").clone(), top = c.W("HeadTop_End").clone();
      const ctr = head.clone().lerp(top, .5).addScaledVector(c.fwd, .085 * H);
      const pos = [];
      c.opt.forEach(({ m, r, q }) => {
        const u = (q - 2) * .024 * H, v = (1 - r) * .02 * H;
        m.position.copy(ctr).addScaledVector(c.right, u).addScaledVector(UP, v).addScaledVector(c.fwd, -((u * u + v * v) / (.09 * H)));
        pos.push(m.position);
      });
      const a = c.chan.geometry.attributes.position.array; let k = 0;
      for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) {
        const i = r * 5 + q, nb = [];
        if (q < 4) nb.push(i + 1); if (r < 2) nb.push(i + 5);
        nb.forEach((j) => { if (k < 22) { a.set([pos[i].x, pos[i].y, pos[i].z, pos[j].x, pos[j].y, pos[j].z], k * 6); k++; } });
      }
      c.chan.geometry.attributes.position.needsUpdate = true;
      c.chan.material.opacity = .25 + .5 * resp;
      const g = ctr.clone().addScaledVector(c.fwd, -.05 * H).addScaledVector(UP, .01 * H);
      c.hbo.position.copy(g); c.hbo.scale.setScalar((.16 + .14 * resp + Math.sin(t * 6) * .006) * H); c.hbo.material.opacity = .25 + .7 * resp;
      c.hbo2.position.copy(g); c.hbo2.scale.setScalar((.07 + .06 * resp) * H); c.hbo2.material.opacity = .15 + .8 * resp;
      // heel strikes
      ["L", "R"].forEach((s) => {
        const f = c.W(s === "L" ? "LeftFoot" : "RightFoot"), y = f.y, pr = c.prev[s], dy = y - pr[0];
        if (pr[1] < 0 && dy >= 0 && y < .09 * H) {
          const ring = c.rings[c.ri++ % c.rings.length]; ring.t0 = t; ring.m.position.set(f.x, .003, f.z); ring.m.material.color.set(dual ? OR : WH);
        }
        c.prev[s] = [y, dy];
      });
      c.rings.forEach((r) => { const u = (t - r.t0) / .9; if (u > 1 || u < 0) { r.m.material.opacity = 0; return; } r.m.scale.setScalar((.02 + u * .11) * H); r.m.material.opacity = (1 - u) * .9; r.m.position.addScaledVector(c.fwd, -dt * c.speed); });
      c.hud.st.textContent = dual ? "WALK + SERIAL-7" : "WALK"; c.hud.st.classList.toggle("on", dual);
      c.hud.hb.textContent = "ΔHbO₂ " + (resp * .42 + Math.sin(t * 1.7) * .012).toFixed(2) + " μM";
    }
  },

  pain: {
    clip: "idle", cam: { az: .95, dist: .82, hgt: .9, look: .885 },
    hud: () => `<b>tDCS · ANODAL M1</b><span data-k="ma">0.00 mA</span><span>20 MIN · 35 cm²</span>`,
    setup(c) {
      const { scene, H } = c;
      const geo = new THREE.IcosahedronGeometry(1, 3);
      c.bv = geo.attributes.position; // unit sphere verts
      const uniq = []; const seen = new Set();
      for (let i = 0; i < c.bv.count; i++) { const k = [c.bv.getX(i), c.bv.getY(i), c.bv.getZ(i)].map((v) => v.toFixed(3)).join(); if (!seen.has(k)) { seen.add(k); uniq.push(new THREE.Vector3(c.bv.getX(i), c.bv.getY(i), c.bv.getZ(i))); } }
      c.bu = uniq;
      c.brain = points(uniq.length, 0xffffff, .011 * H, scene);
      c.mesh = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: BL, transparent: true, opacity: .16, depthTest: false, fog: false }));
      c.mesh.renderOrder = 6; scene.add(c.mesh);
      const pad = (col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.05 * H, .038 * H, .007 * H), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .92, depthTest: false, fog: false, toneMapped: false })); m.renderOrder = 9; scene.add(m); return m; };
      c.an = pad(OR); c.ca = pad(BL);
      c.cabA = line(24, OR, .7, scene); c.cabC = line(24, BL, .7, scene);
      c.N = 70; c.flow = points(c.N, 0xffffff, .012 * H, scene);
      c.seed = Array.from({ length: c.N }, (_, i) => [Math.sin(i * 12.9) * .5, Math.sin(i * 78.2) * .5, (i * .618) % 1]);
      c.gA = glow(OR, scene);
    },
    update(c, t) {
      const { H } = c, cyc = 12, p = ((t % cyc) + cyc) % cyc, I = ss(0, 2, p) * (1 - ss(9.5, 11.5, p));
      const head = c.W("Head").clone(), top = c.W("HeadTop_End").clone();
      const hc = head.clone().lerp(top, .42).addScaledVector(c.fwd, .012 * H);
      const rx = .06 * H, ry = .055 * H, rz = .072 * H;
      const toW = (v) => hc.clone().addScaledVector(c.right, v.x * rx).addScaledVector(UP, v.y * ry).addScaledVector(c.fwd, v.z * rz);
      const sk = (v) => hc.clone().addScaledVector(c.right, v.x * rx * 1.32).addScaledVector(UP, v.y * ry * 1.32).addScaledVector(c.fwd, v.z * rz * 1.32);
      const aDir = new THREE.Vector3(-.55, .8, -.05).normalize(), cDir = new THREE.Vector3(.42, .28, .86).normalize();
      const aIn = toW(aDir), cIn = toW(cDir);
      // brain point cloud, lit under the anode
      const pa = c.brain.geometry.attributes.position.array, col = c.brain.geometry.attributes.color.array;
      c.bu.forEach((v, i) => {
        const w = toW(v); pa.set([w.x, w.y, w.z], i * 3);
        const d = v.distanceTo(aDir), e = I * Math.exp(-d * d * 3.2) * (.85 + .15 * Math.sin(t * 5 + i));
        col.set([.32 + .68 * e, .45 + .1 * e, .62 - .55 * e], i * 3);
      });
      c.brain.geometry.attributes.position.needsUpdate = true; c.brain.geometry.attributes.color.needsUpdate = true;
      c.mesh.position.copy(hc); c.mesh.scale.set(rx, ry, rz); c.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(c.right, UP, c.fwd));
      // electrodes on the scalp
      const aOut = sk(aDir), cOut = sk(cDir);
      c.an.position.copy(aOut); c.an.lookAt(aOut.clone().add(aOut.clone().sub(hc)));
      c.ca.position.copy(cOut); c.ca.lookAt(cOut.clone().add(cOut.clone().sub(hc)));
      c.gA.position.copy(aIn); c.gA.scale.setScalar((.06 + .07 * I) * H); c.gA.material.opacity = .2 + .8 * I;
      // cables
      const back = hc.clone().addScaledVector(c.fwd, -.16 * H).addScaledVector(UP, -.2 * H);
      [[c.cabA, aOut, -1], [c.cabC, cOut, 1]].forEach(([l, s, sd]) => {
        const mid = s.clone().add(back).multiplyScalar(.5).addScaledVector(c.right, sd * .06 * H).addScaledVector(UP, .05 * H);
        const cur = new THREE.QuadraticBezierCurve3(s, mid, back.clone().addScaledVector(c.right, sd * .02 * H));
        setLine(l, cur.getPoints(23));
      });
      // current flow anode -> cathode through cortex
      const fa = c.flow.geometry.attributes.position.array, fc = c.flow.geometry.attributes.color.array;
      c.seed.forEach(([sx, sy, ph], i) => {
        const u = (t * (.12 + .3 * I) + ph) % 1;
        const ctl = hc.clone().addScaledVector(UP, .015 * H).addScaledVector(c.right, sx * .05 * H).addScaledVector(c.fwd, sy * .04 * H);
        const w = new THREE.QuadraticBezierCurve3(aIn, ctl, cIn).getPoint(u);
        fa.set([w.x, w.y, w.z], i * 3);
        const k = I * Math.sin(u * Math.PI);
        fc.set([1 * k + .05, (.48 * (1 - u) + .63 * u) * k, (.1 * (1 - u) + .85 * u) * k], i * 3);
      });
      c.flow.geometry.attributes.position.needsUpdate = true; c.flow.geometry.attributes.color.needsUpdate = true;
      c.hud.ma.textContent = (2 * I).toFixed(2) + " mA";
    }
  },

  movement: {
    clip: "idle", cam: { az: 1.2, dist: 2.3, hgt: .55, look: .42 },
    hud: () => `<b>SQUAT · SAGITTAL</b><span data-k="kn">KNEE 0°</span><span data-k="hp">HIP 0°</span><span data-k="gr">GRF 1.00 BW</span>`,
    pose(c, t) {
      const per = 4.4, u = ((t % per) + per) % per / per, e = .5 - .5 * Math.cos(u * Math.PI * 2);
      c.e = e; c.desc = u < .5;
      const th = deg(98) * e, ts = deg(34) * e, lean = deg(38) * e, R = c.right;
      ["Left", "Right"].forEach((s) => {
        rotW(c.B(s + "UpLeg"), R, th);
        rotW(c.B(s + "Leg"), R, -(th + ts));
        rotW(c.B(s + "Foot"), R, ts);
        rotW(c.B(s + "Arm"), R, deg(72) + lean * .9);
      });
      rotW(c.B("Spine"), R, -lean * .55); rotW(c.B("Spine1"), R, -lean * .45);
    },
    preRender(c) {
      c.model.position.copy(c.basePos); c.model.updateMatrixWorld(true);
      const a = c.W("LeftFoot").clone().add(c.W("RightFoot")).multiplyScalar(.5);
      c.model.position.add(c.restAnk.clone().sub(a)); c.model.updateMatrixWorld(true);
    },
    setup(c) {
      const { scene, H } = c;
      c.model.updateMatrixWorld(true);
      c.restAnk = c.W("LeftFoot").clone().add(c.W("RightFoot")).multiplyScalar(.5);
      const N = 40;
      c.arc = line(N, OR, 1, scene); c.arcN = N;
      const fan = new THREE.BufferGeometry(); fan.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N + 1) * 3), 3));
      const idx = []; for (let i = 1; i < N; i++) idx.push(0, i, i + 1); fan.setIndex(idx);
      c.fan = new THREE.Mesh(fan, new THREE.MeshBasicMaterial({ color: OR, transparent: true, opacity: .2, side: THREE.DoubleSide, depthTest: false, fog: false }));
      c.fan.frustumCulled = false; c.fan.renderOrder = 5; scene.add(c.fan);
      c.arrows = [0, 1].map(() => { const a = new THREE.ArrowHelper(UP, new THREE.Vector3(), .2 * H, OR, .04 * H, .022 * H); a.renderOrder = 9; a.line.material.depthTest = false; a.cone.material.depthTest = false; scene.add(a); return a; });
      c.plumb = line(2, 0xffffff, .3, scene);
      c.com = glow(WH, scene);
      c.trail = points(90, OR, .012 * H, scene); c.hist = [];
    },
    update(c, t) {
      const { H } = c;
      const hip = c.W("RightUpLeg").clone(), kn = c.W("RightLeg").clone(), an = c.W("RightFoot").clone();
      const d1 = hip.clone().sub(kn).normalize(), d2 = an.clone().sub(kn).normalize();
      const ang = d1.angleTo(d2), flex = 180 - THREE.MathUtils.radToDeg(ang);
      const ax = d1.clone().cross(d2).normalize(), r = .075 * H;
      const pa = c.arc.geometry.attributes.position.array, fa = c.fan.geometry.attributes.position.array;
      fa.set([kn.x, kn.y, kn.z], 0);
      for (let i = 0; i < c.arcN; i++) {
        const v = d1.clone().applyAxisAngle(ax, ang * i / (c.arcN - 1)).multiplyScalar(r).add(kn);
        pa.set([v.x, v.y, v.z], i * 3); fa.set([v.x, v.y, v.z], (i + 1) * 3);
      }
      c.arc.geometry.attributes.position.needsUpdate = true; c.fan.geometry.attributes.position.needsUpdate = true;
      const vel = c.e - (c.pe ?? c.e); c.pe = c.e;
      const grf = 1 + (c.desc ? -.25 : .35) * Math.sin(c.e * Math.PI) + Math.abs(vel) * 3;
      ["LeftFoot", "RightFoot"].forEach((n, i) => {
        const f = c.W(n).clone(); f.y = .004; f.addScaledVector(c.fwd, .03 * H);
        const dir = UP.clone().addScaledVector(c.fwd, -.12 * c.e).normalize();
        c.arrows[i].position.copy(f); c.arrows[i].setDirection(dir); c.arrows[i].setLength(.17 * H * grf, .035 * H, .02 * H);
      });
      const hips = c.W("Hips").clone();
      setLine(c.plumb, [hips, new THREE.Vector3(hips.x, 0, hips.z)]);
      c.com.position.copy(hips).addScaledVector(c.fwd, .03 * H); c.com.scale.setScalar(.05 * H); c.com.material.opacity = .9;
      c.hist.push(kn.clone()); if (c.hist.length > 90) c.hist.shift();
      const ta = c.trail.geometry.attributes.position.array, tc = c.trail.geometry.attributes.color.array;
      c.hist.forEach((v, i) => { ta.set([v.x, v.y, v.z], i * 3); const k = i / c.hist.length; tc.set([k, k * .5, k * .1], i * 3); });
      c.trail.geometry.attributes.position.needsUpdate = true; c.trail.geometry.attributes.color.needsUpdate = true;
      const hipA = 180 - THREE.MathUtils.radToDeg(kn.clone().sub(hip).angleTo(c.W("Spine2").clone().sub(hips)));
      c.hud.kn.textContent = "KNEE " + flex.toFixed(0) + "°";
      c.hud.hp.textContent = "HIP " + Math.max(0, hipA).toFixed(0) + "°";
      c.hud.gr.textContent = "GRF " + grf.toFixed(2) + " BW";
    }
  },

  ai: {
    clip: "idle", cam: { az: .12, dist: 3.05, hgt: .62, look: .55, shift: .72 },
    hud: () => `<b>MULTIMODAL FUSION</b><span data-k="ph">PHENOTYPE —</span><span data-k="iv"></span>`,
    setup(c) {
      const { scene, H } = c;
      const L = [5, 7, 7, 3], X = [.45, .7, .95, 1.2];
      c.nodes = [];
      const sG = new THREE.SphereGeometry(.012 * H, 14, 10);
      L.forEach((n, l) => {
        for (let i = 0; i < n; i++) {
          const y = H * (.32 + .5 * (n === 1 ? .5 : i / (n - 1)));
          const p = new THREE.Vector3().addScaledVector(c.side, -X[l] * H).addScaledVector(UP, y).addScaledVector(c.fwd, Math.sin(i * 1.7 + l) * .06 * H);
          const m = new THREE.Mesh(sG, new THREE.MeshBasicMaterial({ color: l === 3 ? OR : 0xd8dde5, transparent: true, opacity: .95, fog: false, toneMapped: false }));
          m.position.copy(p); m.renderOrder = 7; scene.add(m); (c.nodes[l] = c.nodes[l] || []).push(m);
        }
      });
      const seg = []; c.edges = [];
      for (let l = 0; l < 3; l++) c.nodes[l].forEach((a) => c.nodes[l + 1].forEach((b) => { seg.push(a.position.x, a.position.y, a.position.z, b.position.x, b.position.y, b.position.z); c.edges.push([a.position, b.position]); }));
      const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
      scene.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .07, fog: false })));
      c.pulse = points(90, 0xffffff, .016 * H, scene);
      c.sens = ["Head", "Spine2", "Neck", "RightFoot", "LeftHand"];
      c.sCol = [OR, BL, 0xffffff, 0xffffff, 0xffffff];
      c.sMark = c.sens.map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.011 * H, 12, 8), new THREE.MeshBasicMaterial({ color: c.sCol[i], depthTest: false, fog: false, toneMapped: false })); m.renderOrder = 9; scene.add(m); return m; });
      c.stream = points(5 * 14, 0xffffff, .014 * H, scene);
      // phenotype clusters
      c.cl = [OR, BL, 0xe8e8ee].map((col, k) => {
        const ctr = new THREE.Vector3().addScaledVector(c.side, -1.48 * H).addScaledVector(UP, H * (.38 + k * .25));
        const p = points(60, col, .022 * H, scene, false);
        const a = p.geometry.attributes.position.array;
        const off = Array.from({ length: 60 }, (_, i) => new THREE.Vector3(Math.sin(i * 12.3 + k), Math.sin(i * 4.7 + k * 2), Math.sin(i * 8.1 + k * 3)).normalize().multiplyScalar(.045 * H * (.3 + .7 * Math.abs(Math.sin(i * 3.3)))));
        off.forEach((o, i) => a.set([ctr.x + o.x, ctr.y + o.y, ctr.z + o.z], i * 3));
        const g = glow(col, scene); g.position.copy(ctr);
        return { p, ctr, off, g };
      });
      c.labels = [["A", { en: "PNE + graded exercise", ko: "통증신경과학교육 + 점진적 운동", ja: "疼痛神経科学教育 + 段階的運動" }], ["B", { en: "tDCS + motor training", ko: "tDCS + 운동 훈련", ja: "tDCS + 運動トレーニング" }], ["C", { en: "Breathing + HRV biofeedback", ko: "호흡 + HRV 바이오피드백", ja: "呼吸 + HRVバイオフィードバック" }]];
    },
    update(c, t) {
      const { H } = c;
      const sp = c.sens.map((n, i) => {
        const v = c.W(n).clone();
        if (n === "Head") v.lerp(c.W("HeadTop_End"), .5).addScaledVector(c.fwd, .08 * H);
        if (n === "Spine2") v.addScaledVector(c.fwd, .09 * H);
        if (n === "Neck") v.lerp(c.W("Head"), .9).addScaledVector(c.fwd, .1 * H).addScaledVector(UP, -.03 * H);
        c.sMark[i].position.copy(v); return v;
      });
      const sa = c.stream.geometry.attributes.position.array, sc = c.stream.geometry.attributes.color.array;
      sp.forEach((s, i) => {
        const dst = c.nodes[0][i].position, mid = s.clone().lerp(dst, .5).addScaledVector(UP, .08 * H).addScaledVector(c.fwd, .1 * H);
        const cur = new THREE.QuadraticBezierCurve3(s, mid, dst), col = new THREE.Color(c.sCol[i]);
        for (let k = 0; k < 14; k++) {
          const u = (t * .35 + k / 14 + i * .11) % 1, w = cur.getPoint(u), j = i * 14 + k;
          sa.set([w.x, w.y, w.z], j * 3); const b = Math.sin(u * Math.PI); sc.set([col.r * b, col.g * b, col.b * b], j * 3);
        }
      });
      c.stream.geometry.attributes.position.needsUpdate = true; c.stream.geometry.attributes.color.needsUpdate = true;
      const pa = c.pulse.geometry.attributes.position.array, pc = c.pulse.geometry.attributes.color.array;
      for (let i = 0; i < 90; i++) {
        const e = c.edges[(i * 37) % c.edges.length], u = (t * .6 + i * .173) % 1;
        const w = e[0].clone().lerp(e[1], u); pa.set([w.x, w.y, w.z], i * 3);
        const b = Math.sin(u * Math.PI); pc.set([b, .55 * b, .2 * b], i * 3);
      }
      c.pulse.geometry.attributes.position.needsUpdate = true; c.pulse.geometry.attributes.color.needsUpdate = true;
      const sel = Math.floor(t / 4) % 3;
      c.cl.forEach((q, k) => {
        const on = k === sel, s = on ? 1 + .08 * Math.sin(t * 4) : .85, a = q.p.geometry.attributes.position.array;
        q.off.forEach((o, i) => { const v = o.clone().applyAxisAngle(UP, t * .3 + k).multiplyScalar(s); a.set([q.ctr.x + v.x, q.ctr.y + v.y, q.ctr.z + v.z], i * 3); });
        q.p.geometry.attributes.position.needsUpdate = true; q.p.material.opacity = on ? 1 : .35;
        q.g.scale.setScalar((on ? .2 : .1) * H); q.g.material.opacity = on ? .55 : .12;
      });
      c.nodes[3].forEach((m, k) => m.material.color.set(k === 2 - sel ? OR : 0x6e6e73));
      c.hud.ph.textContent = "PHENOTYPE " + c.labels[sel][0];
      c.hud.iv.textContent = "→ " + tx(c.labels[sel][1]);
    }
  }
};

/* ---------------- shared stage ---------------- */
function make(fig, buf) {
  const cfg = SCENES[fig.dataset.viz]; if (!cfg) return;
  const canvas = document.createElement("canvas");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false }); } catch (e) { return; }
  if (fig._stop) fig._stop();
  const old = fig.querySelector("canvas"); if (old) old.remove();
  fig.classList.add("v3");
  const stage = document.createElement("div"); stage.className = "v3-stage";
  stage.innerHTML = `<div class="v3-hud">${cfg.hud()}</div><span class="v3-c tl"></span><span class="v3-c tr"></span><span class="v3-c bl"></span><span class="v3-c br"></span>`;
  stage.prepend(canvas); fig.prepend(stage);
  canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", fig.querySelector("figcaption")?.textContent || "");
  const hud = {}; stage.querySelectorAll("[data-k]").forEach((e) => (hud[e.dataset.k] = e));

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x050506, 1);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x050506, 6, 13);
  const camera = new THREE.PerspectiveCamera(28, 1, .05, 60);
  scene.add(new THREE.HemisphereLight(0x8aa4c8, 0x050505, .7));
  const key = new THREE.DirectionalLight(0xdfe8ff, 1.2); key.position.set(-2, 4, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(OR, 2.4); rim.position.set(3, 2, -3); scene.add(rim);
  const uT = { value: 0 }, uH = { value: 1 };

  new GLTFLoader().parse(buf.slice(0), "", (gltf) => {
    const model = gltf.scene;
    const body = new THREE.MeshStandardMaterial({ color: 0x0b0d12, metalness: .3, roughness: .45, transparent: true, depthWrite: false });
    body.onBeforeCompile = (sh) => {
      sh.uniforms.uT = uT; sh.uniforms.uH = uH;
      sh.vertexShader = "varying float vWY;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n  vWY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = "uniform float uT; uniform float uH; varying float vWY;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `
        float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0);
        float y = vWY / uH;
        float st = smoothstep(0.42, 0.5, abs(fract(y * 110.0) - 0.5));
        float sweep = fract(uT * 0.16) * 1.3 - 0.15;
        float band = exp(-pow((y - sweep) * 16.0, 2.0));
        vec3 cool = vec3(0.44, 0.63, 0.85), warm = vec3(1.0, 0.48, 0.1);
        vec3 rimc = mix(cool, warm, band);
        gl_FragColor.rgb = gl_FragColor.rgb * 0.35 + rimc * (fr * 1.25 + band * 0.55) + cool * st * 0.06;
        gl_FragColor.a = clamp(0.1 + fr * 0.85 + band * 0.3 + st * 0.05, 0.0, 1.0);
        #include <dithering_fragment>`);
    };
    const wire = new THREE.MeshBasicMaterial({ color: BL, wireframe: true, transparent: true, opacity: .05, depthWrite: false, fog: false });
    model.traverse((o) => {
      if (!o.isMesh) return;
      if (/Joints/i.test((o.material && o.material.name) || "")) { o.visible = false; return; }
      o.geometry.clearGroups(); o.geometry.addGroup(0, Infinity, 0); o.geometry.addGroup(0, Infinity, 1);
      o.material = [body, wire]; o.renderOrder = 1; o.frustumCulled = false;
    });
    scene.add(model);
    const B = (n) => model.getObjectByName("mixamorig" + n);
    const clip = gltf.animations.find((a) => a.name === cfg.clip);
    clip.tracks = clip.tracks.filter((tr) => !/\.scale$/.test(tr.name));
    const hp = clip.tracks.find((tr) => tr.name === "mixamorigHips.position");
    if (hp) { const v = hp.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } }
    const mixer = new THREE.AnimationMixer(model); mixer.clipAction(clip).play(); mixer.update(0);
    const box = new THREE.Box3().setFromObject(model), H = box.max.y - box.min.y;
    model.position.y -= box.min.y; const ctr = new THREE.Vector3(); box.getCenter(ctr); model.position.x -= ctr.x; model.position.z -= ctr.z;
    model.updateMatrixWorld(true);
    uH.value = H; scene.fog.near = H * 3.5; scene.fog.far = H * 8;
    const v = {}; const W = (n) => (v[n] = v[n] || new THREE.Vector3(), B(n).getWorldPosition(v[n]), v[n]);
    const right = W("RightUpLeg").clone().sub(W("LeftUpLeg")); right.y = 0; right.normalize();
    const fwd = UP.clone().cross(right).normalize();
    const c = { H, B, W, scene, camera, model, mixer, hud, fwd, right, side: right, basePos: model.position.clone(), speed: 0 };

    // floor: dot matrix + instrument rings
    const ft = (() => {
      const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d");
      g.fillStyle = "#050506"; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,255,255,.28)";
      for (let y = 8; y < 128; y += 32) for (let x = 8; x < 128; x += 32) g.fillRect(x, y, 2, 2);
      const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 14); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace; return tex;
    })();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ map: ft }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    [.32, .36, .5].forEach((r, i) => {
      const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 129 }, (_, k) => new THREE.Vector3(Math.cos(k / 128 * Math.PI * 2) * r * H, .002, Math.sin(k / 128 * Math.PI * 2) * r * H)));
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: i === 1 ? OR : 0xffffff, transparent: true, opacity: i === 1 ? .55 : .14 })); scene.add(l);
    });
    const ticks = []; for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, r0 = .5 * H, r1 = (k % 6 ? .52 : .55) * H; ticks.push(Math.cos(a) * r0, .002, Math.sin(a) * r0, Math.cos(a) * r1, .002, Math.sin(a) * r1); }
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(ticks, 3)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22 })));
    if (cfg.walk) c.speed = .55 * (20 / 14) * 1.0;

    if (cfg.setup) cfg.setup(c);
    let narrow = false;
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h; narrow = w < 460; camera.fov = narrow ? 34 : 28; camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(canvas); resize();
    let visible = true, t = 0;
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: "120px" }).observe(stage);
    const clock = new THREE.Clock();
    const look = new THREE.Vector3();
    fig.classList.add("ready");
    const frame = () => {
      requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), .05);
      if (!visible) return;
      const step = reduce ? 0 : dt; t += step; uT.value = reduce ? 1.5 : t;
      mixer.update(step);
      if (cfg.pose) cfg.pose(c, reduce ? 1.1 : t);
      if (cfg.preRender) cfg.preRender(c, t);
      model.updateMatrixWorld(true);
      const cm = cfg.cam, az = cm.az + (reduce ? 0 : Math.sin(t * .13) * .12), dist = H * cm.dist * (narrow ? 1.2 : 1);
      look.set(0, H * cm.look, 0); if (cm.shift) look.addScaledVector(right, -cm.shift * H);
      if (fig.dataset.viz === "pain") look.copy(W("Head")).lerp(W("HeadTop_End"), .45);
      const dir = right.clone().multiplyScalar(Math.sin(az)).addScaledVector(fwd, Math.cos(az));
      camera.position.copy(look).addScaledVector(dir, dist).addScaledVector(UP, H * (cm.hgt - cm.look));
      camera.lookAt(look);
      if (cfg.walk) ft.offset.y = (ft.offset.y + step * .55) % 1;
      if (cfg.update) cfg.update(c, reduce ? 7 : t, step);
      renderer.render(scene, camera);
    };
    frame();
  }, () => {});
}

async function start() {
  const figs = [...document.querySelectorAll("[data-viz]")];
  if (!figs.length) return;
  let buf;
  try { buf = await (await fetch(new URL("../models/xbot.glb", import.meta.url).href)).arrayBuffer(); } catch (e) { return; }
  figs.forEach((f) => { try { make(f, buf); } catch (e) { console.error(e); } });
}
const go = () => { if (document.querySelector("[data-viz]")) start(); else setTimeout(go, 60); };
go();
