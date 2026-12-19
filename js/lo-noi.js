// Đợt 6.2: chế thuốc ngay trên nồi ở cảnh Lò (thay bảng 10 ô).
// Dải nguyên liệu dưới màn: bấm một cái là nguyên liệu bay vòng cung rơi tõm vào nồi, nước bắn.
// Mặt nước đổi màu theo hỗn hợp, sủi to dần theo số đã bỏ, vạch nhỏ dưới miệng nồi đếm x/10.
// Nấu! → khuấy ngay trên nồi (bấm nồi hay nút Khuấy! khi que vào vùng vàng, có Bỏ qua) → lọ bật ra bay vào Túi.
// Đợt 10: ghép kiểu giả kim. Bấm 2 thứ (nguyên liệu vườn, Nước, Bùn, thuốc đã có) → rơi vào nồi → sôi → ra kết quả, không khuấy.
// Chế lại thuốc đã tìm ra: bấm Chế ở Kệ thuốc → nguyên liệu gốc bay vào nồi → khuấy (đẹp thì +1 lọ).
// Luật (cặp đúng/bậy/nổ, số lọ, gợi ý) ở the-gioi.js, ở đây chỉ cách bấm và cách hiện.
import { van } from "./luu.js";
import { t as chu, layNgonNgu as layNgonNguUI } from "./chu.js";
import { CAY, THU_TU_CAY, NUOC, BUN, LUAT, NOI, THUOC, THU_TU_MOI_THUOC } from "./du-lieu.js";
import { GIA_KIM, gocCheLai } from "./gia-kim-du-lieu.js";
import { anhNL, anhThuoc } from "./hinh-vat.js";
import * as TG from "./the-gioi.js";
import { phat } from "./am-thanh.js";
import { soSk } from "./phu-thuy-cap.js";
import { taiAnh, boHinh, veHinh } from "./hinh.js";
import { diemMan, bayTui, tiaVang, bayToi } from "./hieu-ung.js";
import { el } from "./bang.js";
import { W, H } from "./ve.js";

const nha = () => van().nha;
export const NL = "do/noi-lua";
export const NX = 757, NY = 752; // đáy nồi, giữa vòng đá
// Cách vẽ từng đời nồi: chỗ neo y, cỡ; mieng = [tâm x, tâm y, bán kính ngang, dọc] mặt nước tính theo điểm ảnh của hình.
// nhuom = nồi có sẵn nước vẽ trong hình (đổi màu thẳng các điểm ảnh nước); còn lại vẽ mặt nước vào miệng nồi trống.
const DANG = {
  dat: { y: NY - 10, s: 1.12, hinh: "noi-dat-soi1", mieng: [112, 74, 50, 11], nhuom: "xanh" },
  sat: { y: NY - 6, s: 0.95, mieng: [136, 27, 72, 13] },
  dong: { y: NY - 6, s: 0.95, mieng: [135, 25, 73, 14] },
  "da-den": { y: NY - 6, s: 0.95, mieng: [136, 25, 76, 13] },
  "chao-hon": { y: NY - 6, s: 0.85, mieng: [166, 98, 112, 22], nhuom: "tim" },
};
export const dangNoi = () => DANG[nha().lo.loai] || DANG.sat;

// ---------- trạng thái ----------
let chon = []; // [{ id, quy }] đã thả (kể cả đang bay)
let cheLaiId = null; // đang chế lại thuốc này (null = đang ghép thử)
let dangGhep = false; // 2 thứ đã vào nồi, đang sôi chờ kết quả
let phi = null; // ghép bậy: nồi phì khói { tu }
let roi = 0; // số đã rơi tới nồi (màu nước tính theo số này)
let dangBay = 0;
let khuay = null; // minigame khuấy đang chơi
let ketQua = null; // { loai: "dung" | "hong", id, so, tu }
let up = null; // úp nồi: { tu }
let mauHien = null; // màu nước đang hiện [r, g, b] (đổi dần về màu đích)
const giot = [], gon = [], bong = [], bun = []; // giọt bắn, gợn nước, bong bóng, bùn phọt
let ctx = null, ui = null, soiCuoi = 0;

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const MAU_NUOC = [64, 98, 128]; // nước giếng trong nồi khi chưa bỏ gì (tối hơn màu nước trong công thức)
function mauDich() {
  const ds = chon.slice(0, roi);
  if (!ds.length) return MAU_NUOC;
  const s = [0, 0, 0];
  for (const c of ds) { const m = hex((c.id === "nuoc" ? NUOC : c.id === "bun" ? BUN : CAY[c.id] || THUOC[c.id]).mau); s[0] += m[0]; s[1] += m[1]; s[2] += m[2]; }
  // trộn trung bình dễ ra màu xám bùn: đẩy độ rực lên để nhìn ra màu hỗn hợp
  const tb = s.map((x) => x / ds.length), xam = (tb[0] + tb[1] + tb[2]) / 3;
  return tb.map((x) => Math.max(20, Math.min(240, xam + (x - xam) * 1.9)));
}
const rgb = (m, a = 1, k = 1) => `rgba(${Math.min(255, m[0] * k) | 0},${Math.min(255, m[1] * k) | 0},${Math.min(255, m[2] * k) | 0},${a})`;
const sang = (m, k) => m.map((x) => x + (255 - x) * k);

// toạ độ miệng nồi trên khung vẽ
export function mieng() {
  const d = dangNoi(), lo = nha().lo, ten = d.hinh || NOI[lo.loai].hinh;
  const k = boHinh(NL).khung?.[ten];
  if (!k) return null;
  const [mx, my, rx, ry] = d.mieng;
  return { x: NX + (mx - k.ax) * d.s, y: d.y + (my - k.ay) * d.s, rx: rx * d.s, ry: ry * d.s };
}
const soO = () => (cheLaiId ? Math.max(2, chon.length) : 2);
const dayLen = () => Math.min(1, roi / soO());

// ---------- đổi màu nước vẽ sẵn trong hình (nồi đất xanh, chảo hồn tím) ----------
const matNa = new Map(); // tên hình -> { w, h, goc: ImageData, la: Uint8Array, can, mau }
function hinhNhuom(ten, loai, mau) {
  const im = taiAnh(`hinh/${NL}/${ten}.png`);
  if (!im.complete || !im.naturalWidth) return null;
  let m = matNa.get(ten);
  if (!m) {
    const w = im.naturalWidth, h = im.naturalHeight, can = document.createElement("canvas");
    can.width = w; can.height = h;
    const g = can.getContext("2d", { willReadFrequently: true });
    g.drawImage(im, 0, 0);
    let goc;
    try { goc = g.getImageData(0, 0, w, h); } catch { return null; }
    const d = goc.data, la = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
      if (a < 40) continue;
      la[i] = loai === "xanh" ? (gg >= r - 4 && gg > b + 30 ? 1 : 0) : (b > gg + 28 && r > gg + 12 && r + gg + b > 230 ? 1 : 0);
    }
    m = { w, h, goc, la, can, g, mau: "" };
    matNa.set(ten, m);
  }
  const khoa = mau.map((x) => (x / 6) | 0).join();
  if (m.mau !== khoa) {
    m.mau = khoa;
    const ra = m.g.createImageData(m.w, m.h), s = m.goc.data, d = ra.data;
    for (let i = 0; i < m.w * m.h; i++) {
      if (!m.la[i]) continue;
      const l = (0.3 * s[i * 4] + 0.59 * s[i * 4 + 1] + 0.11 * s[i * 4 + 2]) / 255;
      // giữ sáng tối của nét vẽ gốc, chỉ đổi sắc: tối → màu đậm, sáng → màu nhạt gần trắng
      const k = 0.35 + l * 1.25, tr = Math.max(0, l - 0.72) * 2.2;
      for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.min(255, mau[c] * k * (1 - tr) + 255 * tr);
      d[i * 4 + 3] = s[i * 4 + 3];
    }
    m.g.putImageData(ra, 0, 0);
  }
  return m.can;
}
function veNhuom(g, ten, x, y, s, mau, loai) {
  const k = boHinh(NL).khung?.[ten], can = hinhNhuom(ten, loai, mau);
  if (!k || !can) return;
  g.drawImage(can, x - k.ax * s, y - k.ay * s, k.w * s, k.h * s);
}

// ---------- vẽ nồi + nước (cảnh Lò gọi mỗi khung) ----------
export function veNoi(g, t) {
  const lo = nha().lo, d = dangNoi(), bay = performance.now();
  const dich = mauDich();
  if (!mauHien) mauHien = dich.slice();
  for (let c = 0; c < 3; c++) mauHien[c] += (dich[c] - mauHien[c]) * 0.06;
  // úp nồi: nghiêng sang phải rồi dựng lại
  let goc = 0;
  if (up) {
    const p = (bay - up.tu) / 800;
    if (p >= 1) up = null; else goc = Math.sin(Math.min(1, p) * Math.PI) * 0.42;
  }
  g.save();
  if (goc) { g.translate(NX + 90, NY); g.rotate(goc); g.translate(-NX - 90, -NY); }
  const nhun = Math.floor(t / 420) % 2;
  if (lo.loai === "dat") {
    const ten = nhun ? "noi-dat-soi2" : "noi-dat-soi1";
    veHinh(g, NL, ten, NX, NY - 10, 1.12);
    veNhuom(g, ten, NX, NY - 10, 1.12, mauHien, "xanh");
  } else {
    const y = d.y + nhun * (khuay ? 2 : 1);
    veHinh(g, NL, NOI[lo.loai].hinh, NX, y, d.s);
    if (d.nhuom) veNhuom(g, NOI[lo.loai].hinh, NX, y, d.s, mauHien, d.nhuom);
    else veMat(g, t);
  }
  const m = mieng();
  if (m) {
    veBong(g, m, bay);
    if (khuay) veXoay(g, m, t);
    veVach(g, m);
  }
  g.restore();
  veGiot(g, bay);
}

// mặt nước trong miệng nồi trống (nồi sắt, vạc đồng, nồi đá đen): mực nước lên dần theo số đã bỏ
function veMat(g, t) {
  const m = mieng();
  if (!m) return;
  const f = 0.45 + 0.5 * dayLen();
  const cy = m.y + (1 - f) * m.ry * 0.9, rx = m.rx * (0.8 + 0.17 * f), ry = m.ry * (0.62 + 0.3 * f);
  g.save();
  g.beginPath(); g.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2); g.clip();
  g.beginPath(); g.ellipse(m.x, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = rgb(mauHien); g.fill();
  // bóng vành nồi đổ xuống nửa sau mặt nước, ánh sáng ở nửa trước
  g.beginPath(); g.ellipse(m.x, cy - ry * 0.55, rx * 1.02, ry * 0.75, 0, 0, Math.PI * 2);
  g.fillStyle = "rgba(20,12,30,.38)"; g.fill();
  g.strokeStyle = rgb(sang(mauHien, 0.45), 0.85); g.lineWidth = 3; g.lineCap = "round";
  const lac = Math.sin(t / 380) * 6;
  g.beginPath(); g.ellipse(m.x - rx * 0.25 + lac, cy + ry * 0.35, rx * 0.22, ry * 0.18, 0, 0.2, Math.PI - 0.6); g.stroke();
  g.beginPath(); g.ellipse(m.x + rx * 0.35 - lac, cy + ry * 0.15, rx * 0.12, ry * 0.12, 0, 0.3, Math.PI - 0.3); g.stroke();
  g.lineWidth = 2.5; g.strokeStyle = "rgba(28,20,38,.7)";
  g.beginPath(); g.ellipse(m.x, cy, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
}

// bong bóng: càng đầy càng sủi nhiều, bóng càng to
function veBong(g, m, bay) {
  const f = dayLen(), dang = !!khuay;
  const nhip = dang || dangGhep ? 70 : 620 - 520 * f; // ms giữa hai bóng
  if (!bong.cuoi || bay - bong.cuoi > nhip) {
    bong.cuoi = bay;
    if (bong.length < 26) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.75;
      bong.push({ x: m.x + Math.cos(a) * r * m.rx, y: m.y + Math.sin(a) * r * m.ry * 0.9 + m.ry * 0.15, tu: bay, song: 450 + Math.random() * 650,
        r: (3 + Math.random() * 3) * (1 + f * 1.4) * (dang ? 1.3 : 1) });
      if (f > 0.5 && bay - soiCuoi > 1400 && Math.random() < 0.3) { soiCuoi = bay; phat("soi"); }
    }
  }
  for (let i = bong.length - 1; i >= 0; i--) {
    const b = bong[i], p = (bay - b.tu) / b.song;
    if (p >= 1.25) { bong.splice(i, 1); continue; }
    if (p >= 1) { // vỡ: vòng tròn mỏng nở ra
      const q = (p - 1) / 0.25;
      g.strokeStyle = rgb(sang(mauHien, 0.5), 1 - q); g.lineWidth = 2;
      g.beginPath(); g.ellipse(b.x, b.y, b.r * (1 + q), b.r * 0.6 * (1 + q), 0, 0, Math.PI * 2); g.stroke();
      continue;
    }
    const r = b.r * (0.4 + 0.6 * Math.min(1, p * 2)), y = b.y - p * 4;
    g.fillStyle = rgb(sang(mauHien, 0.22)); g.strokeStyle = "#1c1426"; g.lineWidth = 2;
    g.beginPath(); g.arc(b.x, y, r, Math.PI, 0); g.ellipse(b.x, y, r, r * 0.35, 0, 0, Math.PI); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.75)";
    g.fillRect(b.x - r * 0.45, y - r * 0.6, Math.max(2, r * 0.3), Math.max(2, r * 0.3));
  }
}

// khuấy: vòng xoáy quay trên mặt nước, quay nhanh khi vừa khuấy
function veXoay(g, m, t) {
  const toc = khuay.xoayDen > performance.now() ? 0.012 : 0.004;
  khuay.goc = (khuay.goc || 0) + toc * 16;
  g.save();
  g.beginPath(); g.ellipse(m.x, m.y + m.ry * 0.1, m.rx * 0.85, m.ry * 0.8, 0, 0, Math.PI * 2); g.clip();
  g.translate(m.x, m.y + m.ry * 0.15); g.scale(1, m.ry / m.rx);
  g.lineCap = "round"; g.strokeStyle = rgb(sang(mauHien, 0.55), 0.8);
  for (let i = 0; i < 3; i++) {
    const r = m.rx * (0.25 + i * 0.2);
    g.lineWidth = 4 - i;
    g.beginPath(); g.arc(0, 0, r, khuay.goc + i * 2.1, khuay.goc + i * 2.1 + 1.6); g.stroke();
  }
  g.restore();
}

// vạch nhỏ dưới miệng nồi: 2 chấm khi ghép, số nguyên liệu gốc khi chế lại
function veVach(g, m) {
  const o = soO(), co = chon.length;
  const cx = m.x, cy = m.y + m.ry + (o > 10 ? 14 : 16), rx = m.rx * 0.82, ry = m.ry * 0.9;
  const r = o > 10 ? 4.5 : 6;
  for (let i = 0; i < o; i++) {
    const a = o === 2 ? Math.PI * (0.58 - 0.16 * i) : Math.PI * (0.92 - (0.84 * i) / (o - 1)); // trái → phải theo cung dưới
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry * 0.5;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = i < co ? (i < roi ? "#f2c94c" : "#a88a3a") : "rgba(28,20,38,.55)";
    g.strokeStyle = "#1c1426"; g.lineWidth = 2.5; g.fill(); g.stroke();
  }
}

// giọt nước bắn, gợn nước, bùn phọt (bay ra ngoài nồi nên vẽ ngoài phần nghiêng)
function veGiot(g, bay) {
  for (let i = gon.length - 1; i >= 0; i--) {
    const v = gon[i], p = (bay - v.tu) / 550;
    if (p >= 1) { gon.splice(i, 1); continue; }
    g.strokeStyle = rgb(sang(mauHien, 0.5), 1 - p); g.lineWidth = 3;
    g.beginPath(); g.ellipse(v.x, v.y, 10 + p * v.r, (10 + p * v.r) * 0.3, 0, 0, Math.PI * 2); g.stroke();
  }
  for (const ds of [giot, bun]) for (let i = ds.length - 1; i >= 0; i--) {
    const v = ds[i], dt = (bay - v.tu) / 1000;
    if (dt > v.song) { ds.splice(i, 1); continue; }
    let x = v.x + v.vx * dt, y = v.y + v.vy * dt + 900 * dt * dt;
    if (v.san && y > v.san) { y = v.san; x = v.x + v.vx * v.tSan; } // bùn rơi xuống sàn thì nằm bẹp
    else if (v.san && !v.tSan && y >= v.san - 1) v.tSan = dt;
    const bep = v.san && y >= v.san, a = Math.min(1, (v.song - dt) * 2.5);
    g.globalAlpha = a;
    g.fillStyle = v.mau ? rgb(v.mau) : rgb(sang(mauHien, 0.15)); g.strokeStyle = "#1c1426"; g.lineWidth = 2;
    g.beginPath();
    if (bep) g.ellipse(x, y, v.r * 1.8, v.r * 0.6, 0, 0, Math.PI * 2);
    else g.arc(x, y, v.r, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.globalAlpha = 1;
  }
}
function banGiot(x, y, n, manh = 1) {
  for (let i = 0; i < n; i++) giot.push({ x, y, vx: (Math.random() * 2 - 1) * 220 * manh, vy: -(260 + Math.random() * 320) * manh, r: 3 + Math.random() * 4, tu: performance.now(), song: 0.75 });
  gon.push({ x, y, r: 30 + n * 3, tu: performance.now() });
}

// ---------- lọ thuốc bật ra / bùn phọt (vẽ trên cùng) ----------
const bounce = (p) => { const c = 1.7; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; };
export function veTren(g) {
  if (phi) { // ghép bậy: cụm khói phì lên khỏi nồi rồi tan
    const m = mieng() || { x: NX, y: NY - 200 };
    const p = (performance.now() - phi.tu) / 1400;
    if (p >= 1) phi = null;
    else { g.globalAlpha = 0.9 * (1 - p); veHinh(g, NL, "khoi", m.x, m.y + 30 - p * 140, 0.7 + p * 0.5); g.globalAlpha = 1; }
  }
  if (!ketQua) return;
  const m = mieng() || { x: NX, y: NY - 190 };
  const p = (performance.now() - ketQua.tu) / 1000;
  if (p < 0.3) { // loé sáng ở miệng nồi
    const r = g.createRadialGradient(m.x, m.y, 4, m.x, m.y, 260);
    const a = ketQua.loai === "dung" ? 0.85 * (1 - p / 0.3) : 0.4 * (1 - p / 0.3);
    r.addColorStop(0, ketQua.loai === "dung" ? `rgba(255,246,200,${a})` : `rgba(140,110,60,${a})`); r.addColorStop(1, "rgba(255,240,180,0)");
    g.fillStyle = r; g.fillRect(m.x - 260, m.y - 260, 520, 520);
  }
  const len = Math.min(1, p / 0.45), cao = ketQua.loai === "dung" ? 230 : 150;
  const x = m.x, y = m.y - 20 - bounce(len) * cao + Math.sin(p * 6) * 4;
  const s = (ketQua.loai === "dung" ? 1.15 : 0.75) * (0.4 + 0.6 * bounce(len));
  if (ketQua.loai === "dung") { // tia sáng xoay sau lọ
    g.save(); g.translate(x, y - 40); g.rotate(p * 1.2);
    g.fillStyle = `rgba(255,226,122,${0.35 * Math.min(1, len * 2)})`;
    for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(-14, -120); g.lineTo(14, -120); g.closePath(); g.fill(); }
    g.restore();
  }
  veHinh(g, "icon", ketQua.loai === "dung" ? ketQua.id : "bun", x, y, s);
  if (p > 1.15) { // bay vào Túi
    const k = ketQua; ketQua = null;
    bayTui(anhThuoc(k.loai === "dung" ? k.id : "bun"), diemMan(x, y - 40), Math.min(k.so, 3), false);
  }
}

// ---------- giao diện HTML trong cảnh ----------
const nut = (noiDung, fn, cls = "") => { const b = el("button", "nut " + cls, noiDung); b.addEventListener("click", fn); return b; };
const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
export const tenNL = (id) => chu(id === "nuoc" ? "nl.nuoc" : CAY[id] ? "cay." + id : "thuoc." + id);
export const anhThu = (id, quy = false) => (CAY[id] || id === "nuoc" ? anhNL(id, quy) : anhThuoc(id));
function conLai(id, quy) {
  return TG.coTrongKho(id, quy) - chon.filter((c) => c.id === id && !!c.quy === !!quy).length;
}
// nguyên liệu bán ở Túi trong lúc đang để trong nồi: bỏ bớt cho khớp kho
function khopKho() {
  const giu = [];
  for (const c of chon) { const tam = chon; chon = giu; if (conLai(c.id, !!c.quy) > 0) giu.push(c); chon = tam; }
  chon = giu; roi = Math.min(roi, chon.length);
}

function taoUI() {
  ui = el("div", "lo-ui");
  ui.id = "lo-ui";
  document.querySelector("#san").append(ui);
  new ResizeObserver(datKhung).observe(document.querySelector("#man"));
  addEventListener("resize", datKhung);
}
function datKhung() {
  if (!ui) return;
  const r = document.querySelector("#man").getBoundingClientRect(), rs = document.querySelector("#san").getBoundingClientRect();
  Object.assign(ui.style, { left: r.left - rs.left + "px", top: r.top - rs.top + "px", width: r.width + "px", height: r.height + "px" });
  ui.style.setProperty("--k", r.width / W);
}

export function veUI() {
  if (!ui || ui.hidden) return;
  const n = nha(), khoi = [];
  if (khuay) { ui.replaceChildren(khuay.khoi); return; }
  if (n.lo.vo) {
    khoi.push(el("p", "lo-goi canh", chu("lo.goi-vo")));
    ui.replaceChildren(...khoi);
    return;
  }
  // dải dưới màn: Nước, cây vườn (thường + Quý), Bùn, thuốc đang có. Giữ nguyên các nút (chỉ đổi số) để bấm liên tục không hụt
  const ds = [["nuoc", false]];
  for (const id of THU_TU_CAY) { const x = n.kho.nl[id]; if (x?.t) ds.push([id, false]); if (x?.q) ds.push([id, true]); }
  if (n.kho.bun) ds.push(["bun", false]);
  for (const id of THU_TU_MOI_THUOC) if (n.kho.thuoc[id] > 0) ds.push([id, false]);
  const khoa = ds.map(([id, q]) => id + (q ? "*" : "")).join() + layNgonNguUI();
  let ke = ui.keCu;
  if (!ke || ke.khoa !== khoa) {
    ke = el("div", "lo-ke"); ke.khoa = khoa; ke.nut = [];
    const so = el("button", "lo-so", el("span", "", chu("gk.nut-ke")));
    so.addEventListener("click", () => ctx?.moSo());
    so.setAttribute("aria-label", chu("gk.ke"));
    ke.append(so);
    for (const [id, quy] of ds) {
      const b = el("button", "lo-nl" + (quy ? " quy" : "") + (CAY[id] || id === "nuoc" ? "" : " lo-thuoc"), img(anhThu(id, quy)), el("b", "", ""));
      b.title = tenNL(id) + (quy ? " ★" : "");
      b.setAttribute("aria-label", b.title);
      b.addEventListener("click", () => tha(id, quy, b));
      b.dataset.nl = id + (quy ? "*" : "");
      ke.append(b); ke.nut.push([b, id, quy]);
    }
    ui.keCu = ke;
  }
  for (const [b, id, quy] of ke.nut) {
    const con = conLai(id, quy);
    b.querySelector("b").textContent = con === Infinity ? "∞" : String(Math.max(0, con));
    b.classList.toggle("het", con <= 0);
  }
  khoi.push(ke);
  // gợi ý trên dải
  const coNL = ds.length > 1;
  khoi.push(el("p", "lo-goi", cheLaiId ? chu("gk.goi-che-lai").replace("{thuoc}", tenNL(cheLaiId))
    : !coNL && !chon.length ? chu("goi.chua-co-nl") : chon.length === 1 ? chu("gk.goi-mot").replace("{a}", tenNL(chon[0].id)) : chu("gk.goi-tha")));
  // góc nồi: đếm đã tìm + nút gợi ý của Quạ; nút đổ ra khi mới bỏ 1 thứ
  const cot = el("div", "lo-cot");
  cot.append(el("p", "gk-dem", chu("gk.dem").replace("{n}", TG.soDaTim()).replace("{tong}", TG.TONG_TIM)));
  if (!chon.length && TG.coGoiY()) {
    const cho = TG.goiYMienPhiSau();
    cot.append(nut([img("hinh/do/qua-bu-nhin/qua.png", "gk-qua"), " " + (cho > 0 ? chu("gk.nut-goi-y-xu").replace("{xu}", GIA_KIM.goiYGia) : chu("gk.nut-goi-y"))], () => goiY(), "lo-do gk-goi-y"));
  }
  if (chon.length === 1 && !cheLaiId && TG.noiDang().hienSo) {
    const con = TG.capMoiCon(chon[0].id);
    cot.append(el("p", "gk-dem gk-con-cap", con ? chu("gk.con-cap").replace("{n}", con) : chu("gk.het-cap")));
  }
  if (chon.length === 1 && !dangBay && !cheLaiId) cot.append(nut(chu("gk.nut-lay-ra"), () => upNoi(), "lo-do"));
  khoi.push(cot);
  ui.replaceChildren(...khoi);
}

function goiY() {
  const g = TG.xinGoiY();
  if (!g) return;
  if (g.thieuXu) { phat("khong"); ctx?.quaNoi(chu("gk.goi-y-het-xu").replace("{xu}", GIA_KIM.goiYGia)); return; }
  // nói tên một thứ, thứ kia chỉ nói là đồ vườn hay một lọ thuốc
  const [a, b] = Math.random() < 0.5 ? [g.a, g.b] : [g.b, g.a];
  const loai = a === b ? "chinh-no" : CAY[b] || b === "nuoc" ? "vuon" : "thuoc";
  ctx?.quaNoi(chu("gk.goi-y").replace("{a}", tenNL(a)).replace("{b}", chu("gk.goi-y." + loai)));
  veUI();
}

const diemNut = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
// bấm một thứ ở dải: bay vòng cung vào nồi, tới nơi thì tõm + bắn nước. Đủ 2 thứ thì nồi sôi rồi ra kết quả.
function tha(id, quy, nutBam) {
  if (khuay || dangGhep || cheLaiId || nha().lo.vo) return;
  if (chon.length >= 2) return;
  if (conLai(id, quy) <= 0) { phat("khong"); return; }
  // skill Mũi Thính: có lúc đánh hơi được cặp sắp nổ, không cho bỏ vào
  const mt = soSk("mui-thinh");
  if (chon.length === 1 && mt && TG.laNguyHiem(chon[0].id, id) && Math.random() * 100 < mt.bao) {
    phat("khong"); ctx?.bongNoi(chu("lo.mui-thinh")); return;
  }
  chon.push({ id, quy });
  bay(id, quy, diemNut(nutBam)).then(() => { if (chon.length === 2 && roi === 2) soiGhep(); });
}
function bay(id, quy, tu) {
  dangBay++;
  phat("nem");
  veUI();
  const m = mieng() || { x: NX, y: NY - 200, rx: 60, ry: 12 };
  const dx = (Math.random() * 2 - 1) * m.rx * 0.35;
  return bayToi(anhThu(id, quy), tu, diemMan(m.x + dx, m.y), { co: 54, cao: 170 }).then(() => {
    dangBay--;
    roi = Math.min(chon.length, roi + 1);
    phat("tom");
    banGiot(m.x + dx, m.y, 7);
    if (quy) tiaVang(diemMan(m.x + dx, m.y - 10));
    veUI();
  });
}
// 2 thứ đã vào nồi: sủi mạnh một nhịp rồi ra kết quả
function soiGhep() {
  dangGhep = true;
  phat("soi");
  veUI();
  setTimeout(() => {
    const [a, b] = chon;
    const kq = TG.ghep(a, b);
    dangGhep = false;
    chon = []; roi = 0;
    if (kq?.kq === "vo-nghia") phi = { tu: performance.now() };
    veUI();
    ctx?.sauKhiNau(kq);
  }, 700);
}
// Kệ thuốc bấm Chế: nguyên liệu gốc bay vào nồi lần lượt rồi khuấy
export function cheLai(id) {
  if (khuay || dangGhep || dangBay || cheLaiId || nha().lo.vo) return false;
  const ds = TG.canCheLai(id);
  if (!ds || !TG.duCheLai(id)) return false;
  chon = []; roi = 0; cheLaiId = id;
  const thu = [];
  for (const [k, t, q] of ds) { for (let i = 0; i < t; i++) thu.push([k, false]); for (let i = 0; i < q; i++) thu.push([k, true]); }
  if (gocCheLai(id).nuoc) thu.push(["nuoc", false]);
  const r = document.querySelector("#man").getBoundingClientRect();
  const tu = { x: r.left + r.width / 2, y: r.bottom - 20 };
  let xong = 0;
  thu.forEach(([k, q], i) => setTimeout(() => {
    chon.push({ id: k, quy: q });
    bay(k, q, tu).then(() => { if (++xong === thu.length && cheLaiId === id) batDauNau(); });
  }, i * 180));
  return true;
}

function upNoi() {
  if (!chon.length || khuay || up || dangGhep || cheLaiId) return;
  up = { tu: performance.now() };
  phat("up-noi");
  const m = mieng();
  setTimeout(() => {
    if (m) for (let i = 0; i < 12; i++) giot.push({ x: m.x + m.rx, y: m.y, vx: 120 + Math.random() * 260, vy: -(80 + Math.random() * 200), r: 3 + Math.random() * 5, tu: performance.now(), song: 0.8 });
    chon = []; roi = 0; veUI();
  }, 300);
}

// ---------- khuấy ngay trên nồi ----------
// Kim chạy qua lại trên thanh nổi trên nồi, bấm nồi hay nút Khuấy! khi kim nằm trong vùng vàng. 3 lượt, vùng hẹp dần.
// Trúng giữa +4, trúng vùng +2, trượt 0 (không phạt). Bỏ qua = nấu bình thường.
const VUNG = [0.3, 0.22, 0.15], TAM = [0.5, 0.35, 0.65], TOC = [1.1, 1.35, 1.6];
function batDauNau() {
  if (!chon.length || !cheLaiId || khuay || dangBay || up) return;
  roi = chon.length;
  const L = LUAT.khuay;
  const thanh = el("div", "khuay-thanh"), vg = el("div", "khuay-vung"), giua = el("div", "khuay-giua"), kim = el("div", "khuay-kim");
  vg.append(giua); thanh.append(vg, kim);
  const bao = el("p", "khuay-bao", chu("khuay.goi")), diem = el("p", "lo-goi nho", "");
  const k = { luot: 0, keo: 0, chay: true, xong: false, vi: 0, t0: performance.now(), kim, vg, bao, diem, xoayDen: 0 };
  k.khoi = el("div", "lo-khuay-goc",
    el("div", "lo-khuay", bao, thanh, diem),
    el("div", "lo-cot", nut(chu("nut.khuay"), () => khuayMot(), "chinh lo-nau"), nut(chu("nut.bo-qua"), () => ketKhuay(0), "lo-do")),
    el("p", "lo-goi", chu("lo.goi-khuay")));
  khuay = k;
  const datVung = () => { vg.style.left = (TAM[k.luot] - VUNG[k.luot] / 2) * 100 + "%"; vg.style.width = VUNG[k.luot] * 100 + "%"; };
  k.ghi = () => { diem.textContent = `${chu("khuay.luot")} ${Math.min(k.luot + 1, L.luot)}/${L.luot} · ${chu("khuay.keo")} ${Math.min(k.keo, L.toiDa)}/${GIA_KIM.khuayDep}`; };
  k.datVung = datVung;
  datVung(); k.ghi();
  veUI();
  const chayKim = (t) => {
    if (khuay !== k || k.xong) return;
    if (k.chay) {
      const p = ((t - k.t0) / 1000) * TOC[Math.min(k.luot, 2)];
      k.vi = 1 - Math.abs((((p % 2) + 2) % 2) - 1);
      kim.style.left = k.vi * 100 + "%";
    }
    requestAnimationFrame(chayKim);
  };
  requestAnimationFrame(chayKim);
}
export function khuayMot() {
  const k = khuay, L = LUAT.khuay;
  if (!k || !k.chay || k.xong) return;
  const w = VUNG[k.luot], d = Math.abs(k.vi - TAM[k.luot]);
  const kq = d <= w * 0.18 ? "giua" : d <= w / 2 ? "vung" : "truot";
  k.keo += kq === "giua" ? L.giua : kq === "vung" ? L.vung : 0;
  k.bao.textContent = chu("khuay." + kq);
  k.bao.className = "khuay-bao " + kq;
  phat("khuay-" + kq);
  k.xoayDen = performance.now() + 500;
  const m = mieng();
  if (m && kq !== "truot") banGiot(m.x + (Math.random() - 0.5) * m.rx, m.y, kq === "giua" ? 8 : 4, 0.8);
  ctx?.kieuPT("khuay", 600);
  k.luot++;
  k.chay = false;
  if (k.luot >= L.luot) {
    k.ghi();
    k.diem.textContent = chu(k.keo >= GIA_KIM.khuayDep ? "khuay.xong" : "khuay.xong-thuong");
    setTimeout(() => ketKhuay(Math.min(k.keo, L.toiDa)), 800);
    return;
  }
  setTimeout(() => { if (khuay !== k) return; k.chay = true; k.datVung(); k.ghi(); k.t0 = performance.now(); }, 500);
}
function ketKhuay(keo) {
  const k = khuay;
  if (!k || k.xong) return;
  k.xong = true;
  const kq = TG.cheLai(cheLaiId, keo);
  khuay = null; chon = []; roi = 0; cheLaiId = null;
  veUI();
  ctx?.sauKhiNau(kq);
}

// cảnh gọi sau khi nấu xong để diễn kết quả (nổ thì cảnh tự lo như cũ)
export function dienKetQua(kq) {
  const m = mieng() || { x: NX, y: NY - 200, rx: 60, ry: 12 };
  if (kq.kq === "dung") {
    ketQua = { loai: kq.thuoc === "bun" ? "hong" : "dung", id: kq.thuoc, so: kq.so, tu: performance.now() };
    banGiot(m.x, m.y, 14, 1.2);
    setTimeout(() => tiaVang(diemMan(m.x, m.y - 230)), 380);
  } else if (kq.kq === "hong") {
    ketQua = { loai: "hong", id: "bun", so: kq.so, tu: performance.now() };
    for (let i = 0; i < 12; i++) {
      const vx = (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 340);
      bun.push({ x: m.x + vx * 0.05, y: m.y, vx, vy: -(300 + Math.random() * 300), r: 6 + Math.random() * 7, tu: performance.now(), song: 1.9, mau: [106, 90, 58], san: NY - 40 + Math.random() * 45 });
    }
  }
}

// ---------- vào / ra cảnh ----------
export function vaoLo(c) {
  ctx = c;
  if (!ui) taoUI();
  ui.hidden = false;
  khopKho();
  mauHien = null;
  datKhung();
  veUI();
}
export function raLo() {
  if (khuay) { khuay.xong = true; khuay = null; } // bỏ dở lượt khuấy chế lại: chưa trừ gì, nồi trống lại
  if (cheLaiId) { cheLaiId = null; chon = []; roi = 0; }
  if (ui) ui.hidden = true;
}
export const dangKhuay = () => !!khuay;
export const soTrongNoi = () => chon.length;
// để kiểm bằng máy
export const __lo = { chon: () => chon, roi: () => roi, khuay: () => khuay, cheLaiId: () => cheLaiId };
