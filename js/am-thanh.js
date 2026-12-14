// Âm thanh: hiệu ứng + nhạc nền, tạo hết bằng Web Audio (không dùng file âm thanh, không lo bản quyền).
// Dùng: phat("xu") ở chỗ có việc xảy ra; nhacCanh("vuon") khi sang cảnh.
// iPhone/iPad: trình duyệt chỉ cho phát tiếng sau lần chạm đầu, nên mọi tiếng chờ tới lần chạm đó.
// Cài đặt (âm lượng nhạc, hiệu ứng, tắt hết) lưu trong ván: van().nha.amThanh.
import { van, sua } from "./luu.js";

export const MAC_DINH = { nhac: 0.6, hieuUng: 0.8, tat: false };
let ac = null, tong = null, kenhHU = null, kenhNhac = null, onBuf = null;
export const caiDat = () => ({ ...MAC_DINH, ...(van()?.nha.amThanh || {}) });

// ---------- mở khoá (chạm đầu tiên) ----------
function taoAC() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  dungMang(new AC());
  apAmLuong(true);
  return ac;
}
function dungMang(ctx) {
  ac = ctx;
  const nen = ac.createDynamicsCompressor();
  nen.threshold.value = -14; nen.ratio.value = 4;
  tong = ac.createGain(); tong.gain.value = 0.9;
  kenhHU = ac.createGain(); kenhNhac = ac.createGain();
  kenhHU.connect(tong); kenhNhac.connect(tong); tong.connect(nen); nen.connect(ac.destination);
  // tiếng ồn trắng dùng chung (gió, nước, nổ)
  onBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = onBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function moKhoa() {
  if (!ac && !taoAC()) return;
  if (ac.state !== "running") ac.resume().catch(() => {});
  // iOS cần một tiếng phát ngay trong lúc chạm mới chịu mở loa
  const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0);
  if (canhCho && !bai) batBai(canhCho);
}
for (const ev of ["pointerdown", "touchend", "keydown"]) addEventListener(ev, moKhoa, { capture: true, passive: true });
// rời tab / khoá máy thì tạm dừng, quay lại thì chạy tiếp
document.addEventListener("visibilitychange", () => {
  if (!ac) return;
  if (document.hidden) ac.suspend().catch(() => {});
  else ac.resume().catch(() => {});
});
const san = () => ac && ac.state === "running";
// tiếng bấm chung cho mọi nút HTML (nút nào có tiếng riêng thì vẫn kêu thêm tiếng riêng)
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("button");
  if (b && !b.disabled && b.id !== "bang-dong" && !b.classList.contains("to-nut")) phat("bam");
}, true);

// ---------- âm lượng ----------
function apAmLuong(ngay = false) {
  if (!ac) return;
  const c = caiDat(), t = ac.currentTime;
  const hu = c.tat ? 0 : c.hieuUng, nh = c.tat ? 0 : c.nhac * 0.55;
  if (ngay) { kenhHU.gain.value = hu; kenhNhac.gain.value = nh; return; }
  kenhHU.gain.setTargetAtTime(hu, t, 0.05);
  kenhNhac.gain.setTargetAtTime(nh, t, 0.15);
}
export function datAm(doi) {
  sua((v) => { v.nha.amThanh = { ...caiDat(), ...doi }; });
  apAmLuong();
}

// ---------- viên gạch: một nốt, một tiếng ồn ----------
const hz = (ten) => {
  // "a4", "c#5" → tần số
  const m = /^([a-g])(#?)(-?\d)$/.exec(ten);
  if (!m) return 0;
  const so = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (so - 69) / 12);
};
// o: { song, f, f2 (tần số cuối), luc, dai, am, cong (lúc lên), loc, rung (vibrato hz), rungSau, ra }
function not(o) {
  const t = o.luc ?? ac.currentTime, dai = o.dai ?? 0.15, cong = o.cong ?? 0.005;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = o.song || "triangle";
  osc.frequency.setValueAtTime(o.f, t);
  if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + (o.truot ?? dai));
  if (o.lech) osc.detune.value = o.lech;
  if (o.rung) {
    const l = ac.createOscillator(), lg = ac.createGain();
    l.frequency.value = o.rung; lg.gain.value = o.rungSau ?? o.f * 0.03;
    l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dai + 0.05);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(o.am ?? 0.2, t + cong);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
  let cuoi = g;
  if (o.loc) {
    const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(o.loc, t);
    if (o.loc2) f.frequency.exponentialRampToValueAtTime(o.loc2, t + dai);
    g.connect(f); cuoi = f;
  }
  osc.connect(g); cuoi.connect(o.ra || kenhHU);
  osc.start(t); osc.stop(t + dai + 0.05);
}
// tiếng ồn qua bộ lọc: { loai: lowpass|bandpass|highpass, f, f2, q, luc, dai, am, cong }
function on(o) {
  const t = o.luc ?? ac.currentTime, dai = o.dai ?? 0.2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = onBuf; s.loop = true;
  f.type = o.loai || "bandpass"; f.Q.value = o.q ?? 1;
  f.frequency.setValueAtTime(o.f ?? 1000, t);
  if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dai);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(o.am ?? 0.2, t + (o.cong ?? 0.005));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
  s.connect(f); f.connect(g); g.connect(o.ra || kenhHU);
  s.start(t, Math.random() * 0.5); s.stop(t + dai + 0.05);
}
const ngau = (a, b) => a + Math.random() * (b - a);
// líu lo kiểu nói lầm bầm: n tiếng ngắn quanh tần số f
function lamBam(t, n, f, song = "square", am = 0.07) {
  for (let i = 0; i < n; i++) {
    const a = f * ngau(0.8, 1.35);
    not({ song, f: a, f2: a * ngau(0.85, 1.15), luc: t + i * 0.075, dai: 0.06, am, loc: 2200 });
  }
}

// ---------- hiệu ứng ----------
const HU = {
  bam: (t) => not({ f: 880, f2: 640, luc: t, dai: 0.05, am: 0.12 }),
  khong: (t) => { not({ song: "square", f: 150, luc: t, dai: 0.08, am: 0.06, loc: 900 }); not({ song: "square", f: 130, luc: t + 0.09, dai: 0.1, am: 0.06, loc: 900 }); },
  mo: (t) => { not({ f: 520, f2: 1040, luc: t, dai: 0.08, am: 0.12 }); not({ song: "sine", f: 1560, luc: t + 0.05, dai: 0.12, am: 0.06 }); },
  dong: (t) => not({ f: 900, f2: 420, luc: t, dai: 0.08, am: 0.1 }),
  chuyen: (t) => on({ loai: "bandpass", f: 350, f2: 1800, q: 1.5, luc: t, dai: 0.32, am: 0.12, cong: 0.12 }),
  gieo: (t) => {
    not({ song: "sine", f: 190, f2: 70, luc: t, dai: 0.14, am: 0.35 });
    on({ loai: "lowpass", f: 900, luc: t, dai: 0.08, am: 0.12 });
    not({ f: 660, luc: t + 0.1, dai: 0.12, am: 0.1 });
  },
  tuoi: (t) => {
    on({ loai: "highpass", f: 2500, luc: t, dai: 0.45, am: 0.06, cong: 0.08 });
    for (let i = 0; i < 6; i++) { const f = ngau(380, 900); not({ song: "sine", f, f2: f * 1.7, luc: t + i * 0.06 + ngau(0, 0.02), dai: 0.06, am: 0.13 }); }
  },
  thu: (t) => {
    on({ loai: "bandpass", f: 1200, luc: t, dai: 0.05, am: 0.15, q: 3 });
    ["c5", "e5", "g5"].forEach((n, i) => not({ f: hz(n), luc: t + 0.04 + i * 0.06, dai: 0.18, am: 0.14 }));
  },
  quy: (t) => {
    HU.thu(t);
    ["g6", "c7", "e7", "g7"].forEach((n, i) => not({ song: "sine", f: hz(n), luc: t + 0.22 + i * 0.05, dai: 0.3, am: 0.07 }));
  },
  xu: (t) => { not({ f: hz("b5"), luc: t, dai: 0.07, am: 0.12 }); not({ f: hz("e6"), luc: t + 0.07, dai: 0.3, am: 0.12 }); not({ song: "sine", f: hz("e7"), luc: t + 0.07, dai: 0.2, am: 0.03 }); },
  "xu-to": (t) => { HU.xu(t); HU.xu(t + 0.12); },
  tra: (t) => { not({ song: "sine", f: hz("e6"), f2: hz("b5"), luc: t, dai: 0.12, am: 0.1 }); on({ loai: "highpass", f: 5000, luc: t + 0.1, dai: 0.04, am: 0.08 }); },
  mua: (t) => { HU.tra(t); ["c6", "e6", "g6", "c7"].forEach((n, i) => not({ song: "sine", f: hz(n), luc: t + 0.15 + i * 0.05, dai: 0.25, am: 0.06 })); },
  "don-dat": (t) => {
    on({ loai: "bandpass", f: 2400, f2: 600, q: 2, luc: t, dai: 0.3, am: 0.2, cong: 0.04 });
    on({ loai: "bandpass", f: 2000, f2: 500, q: 2, luc: t + 0.25, dai: 0.3, am: 0.17, cong: 0.04 });
    not({ song: "sine", f: 300, f2: 120, luc: t + 0.5, dai: 0.12, am: 0.2 });
  },
  "khuay-giua": (t) => { not({ f: hz("e5"), f2: hz("e6"), luc: t, dai: 0.12, am: 0.13, truot: 0.08 }); ["b6", "e7"].forEach((n, i) => not({ song: "sine", f: hz(n), luc: t + 0.1 + i * 0.05, dai: 0.25, am: 0.06 })); },
  "khuay-vung": (t) => not({ f: hz("e5"), f2: hz("b5"), luc: t, dai: 0.14, am: 0.12, truot: 0.06 }),
  "khuay-truot": (t) => not({ song: "sine", f: 260, f2: 140, luc: t, dai: 0.2, am: 0.2, rung: 18, rungSau: 25 }),
  "nau-dung": (t) => {
    ["a4", "c5", "e5", "a5", "c6", "e6"].forEach((n, i) => { not({ f: hz(n), luc: t + i * 0.06, dai: 0.4, am: 0.1 }); not({ song: "sine", f: hz(n) * 2, luc: t + i * 0.06, dai: 0.3, am: 0.03 }); });
    on({ loai: "highpass", f: 4000, f2: 9000, luc: t + 0.1, dai: 0.6, am: 0.04, cong: 0.2 });
  },
  "nau-hong": (t) => {
    not({ song: "sine", f: 320, f2: 70, luc: t, dai: 0.6, am: 0.28, rung: 9, rungSau: 30 });
    for (let i = 0; i < 4; i++) not({ song: "sine", f: ngau(120, 220), f2: 300, luc: t + 0.15 + i * 0.11, dai: 0.07, am: 0.12 });
  },
  no: (t) => {
    on({ loai: "lowpass", f: 3200, f2: 160, luc: t, dai: 1.3, am: 0.55 });
    not({ song: "sine", f: 110, f2: 32, luc: t, dai: 0.7, am: 0.6 });
    on({ loai: "bandpass", f: 900, f2: 300, q: 0.7, luc: t + 0.25, dai: 1.6, am: 0.12, cong: 0.3 }); // khói xì
  },
  sua: (t) => {
    for (let i = 0; i < 3; i++) {
      not({ song: "square", f: 1250, f2: 1180, luc: t + i * 0.22, dai: 0.1, am: 0.06, loc: 4000 });
      not({ song: "sine", f: 2600, luc: t + i * 0.22, dai: 0.2, am: 0.04 });
      on({ loai: "highpass", f: 3000, luc: t + i * 0.22, dai: 0.04, am: 0.1 });
    }
  },
  "khach-toi": (t) => {
    for (const [d, f] of [[0, hz("e6")], [0.16, hz("c6")]]) {
      not({ song: "sine", f, luc: t + d, dai: 0.9, am: 0.12 });
      not({ song: "sine", f: f * 2.76, luc: t + d, dai: 0.35, am: 0.03 });
    }
  },
  "khach-di": (t) => not({ song: "square", f: 220, f2: 150, luc: t, dai: 0.22, am: 0.06, loc: 1000 }),
  "bi-bat": (t) => {
    ["g3", "f#3", "f3", "e3"].forEach((n, i) => not({ song: "sawtooth", f: hz(n), luc: t + i * 0.28, dai: i === 3 ? 0.8 : 0.26, am: 0.1, loc: 1100, cong: 0.04, rung: i === 3 ? 6 : 0, rungSau: 4 }));
  },
  "don-xong": (t) => {
    ["c5", "e5", "g5", "c6"].forEach((n, i) => not({ song: "square", f: hz(n), luc: t + i * 0.09, dai: i === 3 ? 0.5 : 0.12, am: 0.06, loc: 3000 }));
    HU["xu-to"](t + 0.45);
  },
  qua: (t) => {
    for (const d of [0, 0.24]) {
      not({ song: "sawtooth", f: 820, f2: 520, luc: t + d, dai: 0.18, am: 0.12, loc: 1800, rung: 40, rungSau: 60 });
      on({ loai: "bandpass", f: 1400, q: 4, luc: t + d, dai: 0.15, am: 0.08 });
    }
  },
  "bu-nhin": (t) => { for (let i = 0; i < 5; i++) not({ f: i % 2 ? 640 : 820, luc: t + i * 0.09, dai: 0.07, am: 0.09 }); },
  "phu-thuy": (t) => {
    // cười khà khà kiểu ác
    for (let i = 0; i < 4; i++) {
      const f = 520 - i * 50;
      not({ song: "sawtooth", f, f2: f * 0.85, luc: t + i * 0.13, dai: 0.11, am: 0.09, loc: 1600, rung: 30, rungSau: 20 });
    }
  },
  noi: (t, cao = 1) => lamBam(t, 4, 520 * cao),
  "lai-buon": (t) => lamBam(t, 6, 260, "square", 0.08),
  khach: (t, cao = 1) => lamBam(t, 4, 420 * cao, "triangle", 0.12),
  gieng: (t) => { for (let i = 0; i < 4; i++) not({ song: "sine", f: 520, luc: t + i * 0.18, dai: 0.2, am: 0.14 * Math.pow(0.55, i) }); },
};

// phat("xu"), phat("noi", 1.3) — số thứ hai là độ cao giọng (chỉ cho tiếng nói)
export function phat(ten, them) {
  if (!san() || caiDat().tat || !HU[ten]) return;
  try { HU[ten](ac.currentTime + 0.01, them); } catch { /* máy không đủ tính năng: im lặng */ }
}

// ---------- nhạc nền ----------
// Mỗi bài là vài ô nhịp, lặp mãi. Một bước = một nốt móc đơn. "." = nghỉ.
// Nhạc cụ: hop (hộp nhạc), dan (đàn gảy), tram (bè trầm), dem (hợp âm nền kéo dài), nhot (gảy ngắn), trong (trống nhẹ), sui (nồi sủi).
const NC = {
  hop: (f, t, ra, am) => { not({ song: "sine", f, luc: t, dai: 1.1, am: 0.16 * am, ra }); not({ song: "sine", f: f * 2, luc: t, dai: 0.4, am: 0.04 * am, ra }); },
  dan: (f, t, ra, am) => not({ song: "sawtooth", f, luc: t, dai: 0.45, am: 0.07 * am, loc: 3200, loc2: 500, ra }),
  tram: (f, t, ra, am) => not({ song: "triangle", f, luc: t, dai: 0.5, am: 0.22 * am, ra }),
  nhot: (f, t, ra, am) => not({ song: "triangle", f, luc: t, dai: 0.18, am: 0.2 * am, ra }),
  ken: (f, t, ra, am) => not({ song: "square", f, luc: t, dai: 0.5, am: 0.05 * am, loc: 1400, cong: 0.04, rung: 5, rungSau: f * 0.01, ra }),
  dem: (f, t, ra, am, dai) => { for (const l of [-7, 7]) not({ song: "triangle", f, luc: t, dai, am: 0.045 * am, cong: dai * 0.35, lech: l, loc: 1200, ra }); },
  trong: (k, t, ra, am) => {
    if (k === "k") not({ song: "sine", f: 140, f2: 45, luc: t, dai: 0.2, am: 0.4 * am, ra });
    else if (k === "s") on({ loai: "bandpass", f: 1800, q: 0.8, luc: t, dai: 0.12, am: 0.14 * am, ra });
    else on({ loai: "highpass", f: 7000, luc: t, dai: 0.04, am: 0.06 * am, ra });
  },
  sui: (k, t, ra, am) => { const f = ngau(180, 320); not({ song: "sine", f, f2: f * 1.8, luc: t, dai: 0.07, am: 0.09 * am, ra }); },
};
// buoc: số bước mỗi ô nhịp; nhip: nốt đen mỗi phút. Hợp âm nền: một hợp âm mỗi ô.
const BAI = {
  // Vườn đêm: điệu valse 3/4, Rê thứ, hộp nhạc
  vuon: {
    to: 1.5, nhip: 84, buoc: 6,
    nen: ["d3 f3 a3", "a#2 d3 f3", "g2 a#2 d3", "a2 c#3 e3", "d3 f3 a3", "a#2 d3 f3", "g2 a#2 e3", "a2 c#3 g3"],
    lop: [
      { nc: "hop", am: 1, o: ["a4 . d5 . f5 .", "e5 . d5 . a#4 .", "d5 . c5 . a#4 .", "a4 . . . c#5 .", "a4 . d5 . f5 .", "a5 . g5 . f5 .", "e5 . f5 . g5 .", "c#5 . . . . ."] },
      { nc: "tram", am: 0.8, o: ["d2 . . . . .", "a#1 . . . . .", "g1 . . . . .", "a1 . . . . .", "d2 . . . . .", "a#1 . . . . .", "g1 . . . . .", "a1 . . . a1 ."] },
    ],
  },
  // Lò: La thứ, bè gảy nhún nhảy, nồi sủi lục bục
  lo: {
    to: 1.4, nhip: 96, buoc: 8,
    nen: ["a2 c3 e3", "f2 a2 c3", "d3 f3 a3", "e2 g#2 b2", "a2 c3 e3", "f2 a2 c3", "d3 f3 a3", "e2 g#2 d3"],
    lop: [
      { nc: "nhot", am: 1, o: ["a2 . e3 . a2 . e3 .", "f2 . c3 . f2 . c3 .", "d2 . a2 . d2 . a2 .", "e2 . b2 . e2 . g#2 .", "a2 . e3 . a2 . e3 .", "f2 . c3 . f2 . c3 .", "d2 . a2 . d2 . a2 .", "e2 . b2 . e2 . e2 ."] },
      { nc: "dan", am: 1, o: ["e5 . . c5 . . a4 .", "f5 . . e5 . . c5 .", "d5 . f5 . a5 . f5 .", "g#5 . . . e5 . . .", "e5 . . c5 . . a4 .", "c6 . . b5 . . a5 .", "f5 . e5 . d5 . f5 .", "e5 . . . g#4 . . ."] },
      { nc: "sui", am: 1, o: [". . . x . . . x", ". x . . . . . x", ". . . x . . x .", ". . . x . . . x"] },
    ],
  },
  // Tiệm: Mi thứ, điệu polka tung tăng, hợp âm gảy phách lẻ
  tiem: {
    nhip: 116, buoc: 8,
    nen: ["e3 g3 b3", "a2 c3 e3", "b2 d#3 a3", "e3 g3 b3", "c3 e3 g3", "a2 c3 e3", "b2 d#3 a3", "e3 g3 b3"],
    lop: [
      { nc: "hop", am: 0.9, o: ["b4 . e5 . g5 . f#5 .", "e5 . c5 . a4 . . .", "d#5 . f#5 . a5 . f#5 .", "e5 . . . b4 . . .", "c5 . e5 . g5 . e5 .", "a5 . g5 . f#5 . e5 .", "d#5 . e5 . f#5 . d#5 .", "e5 . . . . . . ."] },
      { nc: "tram", am: 0.7, o: ["e2 . . . b1 . . .", "a1 . . . e2 . . .", "b1 . . . f#2 . . .", "e2 . . . b1 . . .", "c2 . . . g2 . . .", "a1 . . . e2 . . .", "b1 . . . f#2 . . .", "e2 . . . e2 . . ."] },
      { nc: "dan", am: 0.45, o: [". . g4 . . . b4 .", ". . c5 . . . e5 .", ". . d#5 . . . a4 .", ". . g4 . . . b4 .", ". . e4 . . . g4 .", ". . c5 . . . e5 .", ". . d#5 . . . a4 .", ". . g4 . . . . ."] },
      { nc: "trong", am: 0.7, o: [". . h . . . h .", ". . h . . . h ."] },
    ],
  },
  // Bản đồ: Đô thứ chậm, kèn đi xa
  "ban-do": {
    to: 2.2, nhip: 72, buoc: 8,
    nen: ["c3 d#3 g3", "g#2 c3 d#3", "d#3 g3 a#3", "a#2 d3 f3", "c3 d#3 g3", "g#2 c3 d#3", "f2 g#2 c3", "g2 b2 d3"],
    lop: [
      { nc: "ken", am: 1, o: ["g4 . . . c5 . . .", "d#5 . . . c5 . . .", "a#4 . . . g4 . . .", "f4 . . . a#4 . . .", "g4 . . . c5 . . .", "d#5 . . . f5 . g5 .", "g#5 . . . f5 . . .", "d5 . . . b4 . . ."] },
      { nc: "tram", am: 0.7, o: ["c2 . . . . . . .", "g#1 . . . . . . .", "d#2 . . . . . . .", "a#1 . . . . . . .", "c2 . . . . . . .", "g#1 . . . . . . .", "f1 . . . . . . .", "g1 . . . g1 . . ."] },
    ],
  },
  // Sân trận: Rê, gấp gáp, trống dồn (bản tạm cho Đợt 2)
  tran: {
    to: 1.1, nhip: 132, buoc: 8,
    nen: ["d3 f3 a3", "d#3 g3 a#3", "d3 f3 a3", "c3 e3 g3"],
    lop: [
      { nc: "nhot", am: 1, o: ["d2 d2 d3 d2 d#2 d2 d3 d2", "d#2 d#2 d#3 d#2 d2 d#2 d#3 d#2", "d2 d2 d3 d2 d#2 d2 d3 d2", "c2 c2 c3 c2 e2 c2 a2 c#3"] },
      { nc: "ken", am: 0.9, o: ["a4 . . . a4 d#5 d5 .", "a#4 . . . g4 . . .", "a4 . . . d5 . f5 .", "e5 . . . c#5 . . ."] },
      { nc: "trong", am: 1, o: ["k . h . s . h .", "k . h k s . h h"] },
    ],
  },
};
BAI.ruong = BAI.vuon; // ruộng sau chòi nghe tiếp nhạc vườn

let canhCho = null; // cảnh đang đứng (để bật nhạc sau khi mở khoá)
let bai = null; // { id, b, g, buoc, luc }
let hen = 0;
export function nhacCanh(id) {
  canhCho = id;
  if (san()) batBai(id);
}
function batBai(id) {
  const moi = BAI[id];
  if (bai && BAI[bai.id] === moi) return; // cùng bài thì phát tiếp, không bắt đầu lại
  const t = ac.currentTime;
  if (bai) {
    const cu = bai.g;
    cu.gain.cancelScheduledValues(t); cu.gain.setValueAtTime(cu.gain.value, t); cu.gain.linearRampToValueAtTime(0, t + 0.6);
    setTimeout(() => cu.disconnect(), 1500);
  }
  bai = null;
  if (!moi) return;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(moi.to ?? 1, t + 1.2);
  g.connect(kenhNhac);
  bai = { id, b: moi, g, buoc: 0, luc: t + 0.1 };
  if (!hen) hen = setInterval(xepNot, 60);
  xepNot();
}
// xếp lịch các nốt trong 0.25 giây tới (đều tay dù khung hình giật)
function xepNot() {
  if (!bai || !san()) return;
  const b = bai.b, dB = 60 / b.nhip / 2, oNhip = b.buoc;
  if (bai.luc < ac.currentTime - 0.5) bai.luc = ac.currentTime + 0.05; // vừa quay lại từ tab khác: đừng dồn nốt
  xepToi(bai, ac.currentTime + 0.25);
}
function xepToi(x, den) {
  const b = x.b, dB = 60 / b.nhip / 2, oNhip = b.buoc;
  while (x.luc < den) {
    const s = x.buoc, o = Math.floor(s / oNhip), trong = s % oNhip;
    if (trong === 0 && b.nen) for (const n of b.nen[o % b.nen.length].split(" ")) NC.dem(hz(n), x.luc, x.g, 1, dB * oNhip + 0.3);
    for (const l of b.lop) {
      const k = l.o[o % l.o.length].split(" ")[trong];
      if (!k || k === ".") continue;
      NC[l.nc](l.nc === "trong" || l.nc === "sui" ? k : hz(k), x.luc, x.g, l.am);
    }
    x.buoc++;
    x.luc += dB;
  }
}

// Ghi thử ra âm thanh (không phát loa), để xuất file nghe thử: viec = tên bài, hoặc danh sách hiệu ứng.
async function ghiThu(viec, giay) {
  const cu = [ac, tong, kenhHU, kenhNhac, onBuf];
  dungMang(new OfflineAudioContext(1, Math.ceil(44100 * giay), 44100));
  kenhHU.gain.value = 0.8; kenhNhac.gain.value = 0.6 * 0.55;
  if (typeof viec === "string") {
    const g = ac.createGain(); g.gain.value = BAI[viec].to ?? 1; g.connect(kenhNhac);
    xepToi({ b: BAI[viec], g, buoc: 0, luc: 0.05 }, giay - 1.2);
  }
  else viec.forEach((ten, i) => HU[ten](0.1 + i * 1.6));
  const kq = await ac.startRendering();
  [ac, tong, kenhHU, kenhNhac, onBuf] = cu;
  return Array.from(kq.getChannelData(0));
}

// để kiểm bằng máy
window.__am = { ghiThu, phat, nhacCanh, caiDat, ds: () => Object.keys(HU), bai: () => bai?.id || null, trang: () => ac?.state || "chua" };
