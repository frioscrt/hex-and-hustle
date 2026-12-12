// Đồ nghề vẽ cho cả game.
// Từ 13/12 cảnh và nhân vật là ảnh ChatGPT đã cắt (hinh/), khung cảnh 1536×864 = đúng cỡ ảnh nền, thu nhỏ theo màn hình.
// Các hàm pixel dưới đây chỉ còn dùng cho icon nhỏ trên thanh chuyển nhanh.
// Màu: tối, đậm (tím đêm, xanh rêu, cam lửa), một màu viền tím than #1c1426.
export const W = 1536, H = 864;

export const M = {
  dem: "#2b1d3a", co: "#6b3fa0", reu: "#4f6b3a", dam: "#2f5d5a", lua: "#e0763a",
  vang: "#f2c94c", da: "#f1c9a5", vien: "#1c1426",
  // thêm cho cảnh tạm
  go: "#7a4b32", goTam: "#5a3626", rom: "#c9a14a", dat: "#5b3f2e", datUot: "#3e2a22",
  da2: "#6e6a7c", giay: "#e8d6a8", hong: "#c8506a", la: "#7fa04a", troi: "#3b2a58", nuoc: "#3f7f86",
};

// ---------- màu ----------
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function fromHsl([h, s, l]) {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
}
const toward = (h, t, k) => { const d = ((t - h + 540) % 360) - 180; return h + Math.max(-k, Math.min(k, d)); };
const CACHE = new Map();
// k âm = tối (ngả tím), k dương = sáng (ngả vàng ấm). k khoảng -0.3..0.3
export function sac(hex, k) {
  const key = hex + k;
  if (CACHE.has(key)) return CACHE.get(key);
  const [h, s, l] = toHsl(hx(hex));
  const v = k < 0
    ? fromHsl([toward(h, 270, -k * 90), Math.min(1, s + 0.05), l + k])
    : fromHsl([toward(h, 50, k * 60), s, l + k]);
  CACHE.set(key, v);
  return v;
}

// ---------- tô ----------
export function khung(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return [c, g];
}
export function o(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
export function d(g, x, y, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); }
// bầu dục tô bằng hàng điểm ảnh, không khử răng cưa
export function elip(g, cx, cy, rx, ry, c) {
  g.fillStyle = c;
  for (let y = -ry; y <= ry; y++) {
    const n = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1))));
    g.fillRect(cx - n, cy + y, n * 2 + 1, 1);
  }
}
// tô ô vuông xen kẽ hai màu (dither kiểu máy cầm tay đời cũ)
export function ca(g, x, y, w, h, c1, c2) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d(g, x + i, y + j, (i + j) & 1 ? c2 : c1);
}
// dải chuyển màu có dither giữa các bậc
export function dai(g, x, y, w, h, mau) {
  const n = mau.length, b = h / n;
  for (let i = 0; i < n; i++) o(g, x, y + Math.round(i * b), w, Math.ceil(b), mau[i]);
  for (let i = 1; i < n; i++) {
    const yy = y + Math.round(i * b) - 1;
    for (let k = 0; k < w; k += 2) d(g, x + k + (i & 1), yy, mau[i]);
    for (let k = 0; k < w; k += 2) d(g, x + k + ((i + 1) & 1), yy + 1, mau[i - 1]);
  }
}

// Vẽ một vật vào khung riêng rồi tự viền mép ngoài bằng màu viền chung.
// Trả về canvas rộng w+2, cao h+2 (đã gồm viền); vẽ ra cảnh ở (x-1, y-1).
export function vat(w, h, fn) {
  const [c, g] = khung(w + 2, h + 2);
  g.save(); g.translate(1, 1); fn(g); g.restore();
  const im = g.getImageData(0, 0, w + 2, h + 2), p = im.data, W2 = w + 2;
  const dac = (x, y) => x >= 0 && y >= 0 && x < W2 && y < h + 2 && p[(y * W2 + x) * 4 + 3] > 0;
  const vien = [];
  for (let y = 0; y < h + 2; y++) for (let x = 0; x < W2; x++) {
    if (dac(x, y)) continue;
    if (dac(x - 1, y) || dac(x + 1, y) || dac(x, y - 1) || dac(x, y + 1)) vien.push(x, y);
  }
  const [r, gg, b] = hx(M.vien);
  for (let i = 0; i < vien.length; i += 2) {
    const k = (vien[i + 1] * W2 + vien[i]) * 4;
    p[k] = r; p[k + 1] = gg; p[k + 2] = b; p[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}
export const dan = (g, hinh, x, y) => g.drawImage(hinh, (x | 0) - 1, (y | 0) - 1);
