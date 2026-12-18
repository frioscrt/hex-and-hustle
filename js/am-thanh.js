// Âm thanh: hiệu ứng + nhạc nền phát từ file trong am-thanh/ (CC0, nguồn ở am-thanh/NGUON.md,
// làm lại bằng thiet-ke/am-thanh/lam-am.py). Riêng tiếng nói lầm bầm vẫn tạo bằng Web Audio.
// Dùng: phat("xu") ở chỗ có việc xảy ra; nhacCanh("vuon") khi sang cảnh.
// iPhone/iPad: trình duyệt chỉ cho phát tiếng sau lần chạm đầu, nên mọi tiếng chờ tới lần chạm đó.
// Cài đặt (âm lượng nhạc, hiệu ứng, tắt hết) lưu trong ván: van().nha.amThanh.
import { van, sua } from "./luu.js";

export const MAC_DINH = { nhac: 0.6, hieuUng: 0.8, tat: false };
let ac = null, tong = null, kenhHU = null, kenhNhac = null;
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
}
function moKhoa() {
  if (!ac && !taoAC()) return;
  if (ac.state !== "running") ac.resume().catch(() => {});
  // iOS cần một tiếng phát ngay trong lúc chạm mới chịu mở loa
  const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0);
  moLoaNhac();
  taiHU();
  if (canhCho && !bai) batBai(canhCho);
}
for (const ev of ["pointerdown", "touchend", "keydown"]) addEventListener(ev, moKhoa, { capture: true, passive: true });
// rời tab / khoá máy thì tạm dừng, quay lại thì chạy tiếp
document.addEventListener("visibilitychange", () => {
  if (!ac) return;
  if (document.hidden) { ac.suspend().catch(() => {}); bai?.m.a.pause(); }
  else { ac.resume().catch(() => {}); bai?.m.a.play().catch(() => {}); }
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

// ---------- tiếng nói lầm bầm (tạo bằng Web Audio) ----------
const ngau = (a, b) => a + Math.random() * (b - a);
function not(o) {
  const t = o.luc, dai = o.dai;
  const osc = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
  osc.type = o.song;
  osc.frequency.setValueAtTime(o.f, t);
  osc.frequency.exponentialRampToValueAtTime(o.f2, t + dai);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(o.am, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
  f.type = "lowpass"; f.frequency.value = 2200;
  osc.connect(g); g.connect(f); f.connect(kenhHU);
  osc.start(t); osc.stop(t + dai + 0.05);
}
// n tiếng ngắn quanh tần số f
function lamBam(t, n, f, song = "square", am = 0.07) {
  for (let i = 0; i < n; i++) {
    const a = f * ngau(0.8, 1.35);
    not({ song, f: a, f2: a * ngau(0.85, 1.15), luc: t + i * 0.075, dai: 0.06, am });
  }
}
const NOI = {
  noi: (t, cao = 1) => lamBam(t, 4, 520 * cao),
  "lai-buon": (t) => lamBam(t, 6, 260, "square", 0.08),
  khach: (t, cao = 1) => lamBam(t, 4, 420 * cao, "triangle", 0.12),
};

// ---------- hiệu ứng từ file ----------
// Mỗi tên một file am-thanh/hu/<tên>.mp3. Tải hết sau lần chạm đầu (tổng chừng 300 KB).
const HU = ["bam", "khong", "mo", "dong", "chuyen", "gieo", "tuoi", "thu", "quy", "xu", "xu-to", "tra", "mua", "don-dat",
  "khuay-giua", "khuay-vung", "khuay-truot", "nau-dung", "nau-hong", "no", "sua", "khach-toi", "khach-di", "bi-bat",
  "don-xong", "qua", "bu-nhin", "phu-thuy", "gieng",
  // Đợt 6.1: trận đánh + thưởng
  "tha", "danh-gan", "ban-xa", "trung", "trung-to", "nga", "nem", "skill", "hoi", "chan", "trum", "thang", "thua", "sao", "dem",
  // Đợt 6.2: chế thuốc trên nồi
  "tom", "soi", "up-noi"];
// Giới hạn để trận đông quân không ồn: mỗi tiếng cách nhau tối thiểu (giây) và tối đa mấy bản cùng kêu.
const GIAN = { trung: 0.06, "danh-gan": 0.07, "ban-xa": 0.07, hoi: 0.15, chan: 0.08, nga: 0.08, xu: 0.045, dem: 0.03, tom: 0.05, soi: 0.12 };
const TOI_DA_CUNG = 3, TOI_DA_TONG = 10;
// tiếng hay lặp thì đổi cao độ một chút mỗi lần nghe cho đỡ nhàm
const LECH = { trung: 0.12, "trung-to": 0.08, "danh-gan": 0.1, "ban-xa": 0.1, xu: 0.1, nga: 0.1, tha: 0.08, sao: 0, dem: 0.15, tom: 0.15, soi: 0.2 };
const dangKeu = {}; let tongKeu = 0; const lanCuoi = {};
const dem = {}; // tên -> AudioBuffer (đã tải xong)
let daTai = false;
const docFile = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })
  .then((b) => new Promise((ok, loi) => ac.decodeAudioData(b, ok, loi))); // kiểu gọi cũ cho Safari đời cũ
function taiHU() {
  if (daTai || !ac) return;
  daTai = true;
  for (const ten of HU) docFile(`am-thanh/hu/${ten}.mp3`).then((b) => { dem[ten] = b; }).catch(() => {});
}

// phat("xu"), phat("noi", 1.3) — số thứ hai là độ cao giọng (tiếng nói) hay tốc độ phát (tiếng file, 1.2 = cao hơn)
export function phat(ten, them) {
  if (!san() || caiDat().tat) return;
  try {
    if (NOI[ten]) return NOI[ten](ac.currentTime + 0.01, them);
    const b = dem[ten];
    if (!b) return; // chưa tải xong thì thôi, không chờ
    const bay = ac.currentTime;
    if (bay - (lanCuoi[ten] ?? -9) < (GIAN[ten] || 0)) return;
    if ((dangKeu[ten] || 0) >= TOI_DA_CUNG || tongKeu >= TOI_DA_TONG) return;
    lanCuoi[ten] = bay;
    const s = ac.createBufferSource();
    s.buffer = b;
    const l = LECH[ten] || 0;
    s.playbackRate.value = (typeof them === "number" ? them : 1) * (1 + (Math.random() * 2 - 1) * l);
    s.connect(kenhHU); s.start();
    dangKeu[ten] = (dangKeu[ten] || 0) + 1; tongKeu++;
    s.onended = () => { dangKeu[ten]--; tongKeu--; };
  } catch { /* máy không đủ tính năng: im lặng */ }
}

// ---------- nhạc nền từ file ----------
// Mỗi cảnh một file am-thanh/nhac/<cảnh>.mp3, lặp mãi. Hai máy phát thay phiên để mờ chéo khi đổi cảnh.
// iPhone chỉ cho máy phát chạy nếu nó đã được bấm phát một lần trong lúc chạm, nên mở loa cả hai ở lần chạm đầu.
const BAI = { vuon: "vuon", ruong: "vuon", lo: "lo", tiem: "tiem", "ban-do": "ban-do", tran: "tran", "can-tin": "lo", "bo-ao": "vuon" }; // Bờ ao (Đợt 8.3) tạm dùng nhạc Vườn // Căng tin (Đợt 8.1) tạm dùng nhạc Lò
const MO_CHEO = 0.6;
const may = []; // [{ a: <audio>, g: GainNode }]
function moLoaNhac() {
  if (may.length || !ac) return;
  for (let i = 0; i < 2; i++) {
    const a = new Audio();
    a.loop = true; a.preload = "auto"; a.crossOrigin = "anonymous";
    const g = ac.createGain(); g.gain.value = 0;
    try { ac.createMediaElementSource(a).connect(g); } catch { continue; }
    g.connect(kenhNhac);
    // phát một file rỗng cho iPhone ghi nhận lần chạm
    a.src = "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
    a.play().catch(() => {});
    may.push({ a, g });
  }
}

let canhCho = null; // cảnh đang đứng (để bật nhạc sau khi mở khoá)
let bai = null; // { id (tên file), m (máy đang phát) }
export function nhacCanh(id) {
  canhCho = id;
  if (san()) batBai(id);
}
function batBai(id) {
  const file = BAI[id] || null;
  if (bai && bai.id === file) return; // cùng bài thì phát tiếp, không bắt đầu lại
  if (!may.length) return;
  const t = ac.currentTime, cu = bai?.m;
  if (cu) {
    cu.g.gain.cancelScheduledValues(t); cu.g.gain.setValueAtTime(cu.g.gain.value, t); cu.g.gain.linearRampToValueAtTime(0, t + MO_CHEO);
    setTimeout(() => { if (bai?.m !== cu) cu.a.pause(); }, MO_CHEO * 1000 + 100);
  }
  bai = null;
  if (!file) return;
  const m = may.find((x) => x !== cu) || may[0]; // máy còn lại, để bài cũ mờ dần
  bai = { id: file, m };
  m.a.src = `am-thanh/nhac/${file}.mp3`;
  m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(0, t); m.g.gain.linearRampToValueAtTime(1, t + 1.2);
  m.a.play().catch(() => {});
}

// để kiểm bằng máy
window.__am = { phat, nhacCanh, caiDat, ds: () => [...HU, ...Object.keys(NOI)], daTai: () => Object.keys(dem).length,
  bai: () => bai?.id || null, dangPhat: () => !!bai && !bai.m.a.paused, giay: () => bai?.m.a.currentTime ?? 0, trang: () => ac?.state || "chua" };
