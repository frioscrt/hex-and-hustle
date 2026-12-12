// Vẽ phù thủy người chơi từ lưới điểm ảnh (mỗi nhân vật một file trong js/phu-thuy/).
// Các dáng: dung (thở + chớp mắt), khuay (khuấy nồi), dua (đưa thuốc), no (nổ lò, mặt đen xì).
import NU_TRE from "./phu-thuy/nu-tre.js";

export const PT_W = 46, PT_H = 48;
export const NHAN_VAT = { "nu-tre": NU_TRE };

// Bảng màu chung cho mọi phù thủy (ký tự → màu). Thêm ký tự mới thì ghi chú nghĩa.
const BANG = {
  o: "#1c1426", // viền chung
  H: "#6b3fa0", h: "#4a2a75", J: "#8f62c8", // mũ: gốc, bóng, sáng
  B: "#4a2e2a", G: "#f2c94c", g: "#c08a2a", // dải mũ, vàng, vàng bóng
  P: "#c88ad8", p: "#9a5ab0", Q: "#ecc0f4", // tóc
  S: "#f6d0b8", s: "#e6a8a0", // da, má
  E: "#3a1a3a", R: "#e0507a", W: "#fff4f0", M: "#7a2e3a", // mắt, tròng, trắng, miệng
  C: "#5a2a80", c: "#3e1c5e", O: "#e0763a", // áo choàng, bóng, viền cam
  K: "#2f5d5a", k: "#224440", L: "#6a4030", V: "#e0763a", // áo, váy, thắt lưng, chai thuốc
  X: "#8a5ab0", x: "#2a1a30", D: "#6a3e2c", d: "#3a2018", // tất sọc, ủng
  Z: "#4a3c48", z: "#30262e", Y: "#a89aac", y: "#7a6a80", // nổ lò: da mồ hóng, tóc tro
  T: "#8a6a4a", // muỗng gỗ
};
const RGB = Object.fromEntries(Object.entries(BANG).map(([k, v]) => [k, [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16))]));

const chep = (l) => l.map((r) => r.slice());
const dat = (l, x, y, c) => { if (y >= 0 && y < l.length && x >= 0 && x < l[0].length) l[y][x] = c; };
const ve = (l, x, y, hang) => hang.forEach((r, j) => [...r].forEach((c, i) => { if (c !== " ") dat(l, x + i, y + j, c); }));

function tho(l, nv) {
  // đầu + mũ nhún xuống 1 điểm ảnh, đè lên cổ áo
  const m = chep(l);
  for (let y = 0; y < nv.dau; y++) m[y].fill(" ");
  for (let y = 0; y < nv.dau; y++) for (let x = 0; x < l[0].length; x++) if (l[y][x] !== " ") m[y + 1][x] = l[y][x];
  return m;
}
function nham(l, nv) {
  for (const [x, y] of nv.mat) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) l[y + j][x + i] = j === 2 ? "E" : "S";
}
function boTayHong(l, nv) { for (const [x, y] of nv.tayHong) l[y][x] = "C"; }
function tayRa(l, nv, dy = 0) {
  const [x, y] = nv.vai;
  ve(l, x, y + dy, ["oooo ", "CCCCoo", "CcCCSSo", "ooooSSo", "    oo"]);
}
function khuay(l, nv, f) {
  boTayHong(l, nv); tayRa(l, nv, 1);
  const [x, y] = nv.vai;
  // muỗng gỗ cắm xuống nồi, lắc qua lại
  for (let j = 0; j < 14; j++) { const lx = x + 5 + (f ? Math.floor(j / 5) : 0); dat(l, lx - 1, y + 4 + j, "o"); dat(l, lx, y + 4 + j, "T"); dat(l, lx + 1, y + 4 + j, "o"); }
}
function dua(l, nv) {
  boTayHong(l, nv);
  const [x, y] = nv.vai;
  ve(l, x, y + 1, ["ooooooo", "CCCCCCCoo", "CcCCCCCSSo", "oooooooSSo", "       oo"]);
  ve(l, x + 5, y - 7, ["  oo", " oTTo", " oWWo", "oVVVVo", "oVWVVVo", "oVVVVVo", "oVVVVo", " oooo"]);
}
function no(l, nv) {
  const doi = { S: "Z", s: "z", P: "Y", p: "y", Q: "Y", H: "h", J: "H", G: "g", R: "W" };
  for (const r of l) for (let i = 0; i < r.length; i++) if (doi[r[i]]) r[i] = doi[r[i]];
  // mắt xoáy
  for (const [x, y] of nv.mat) ve(l, x, y, ["WWWW", "WEEW", "WEWW", "WWWW"]);
  const [mx, my] = nv.mieng; ve(l, mx + 1, my, [" MM ", " MM "]);
  // tóc dựng: chỏm tua ra hai bên, hàng cách hàng
  for (let y = nv.mu + 1; y < nv.dau - 2; y += 2) {
    const r = l[y], trai = r.findIndex((c) => c !== " "), phai = r.length - 1 - [...r].reverse().findIndex((c) => c !== " ");
    if (trai > 2) { ve(l, trai - 2, y - 1, [" o", "oYY", " o"]); }
    if (phai > 0 && phai < r.length - 3) { ve(l, phai, y - 1, [" o", "YYo", " o"]); }
  }
  const goc = chep(l);
  // mũ bẹp xuống 2 điểm ảnh
  for (let y = nv.mu - 1; y >= 0; y--) for (let x = 0; x < l[0].length; x++) { if (goc[y][x] !== " ") l[y + 3][x] = goc[y][x]; l[y][x] = " "; }
}

function raAnh(l) {
  const w = l[0].length, h = l.length;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const m = RGB[l[y][x]]; if (!m) continue;
    const k = (y * w + x) * 4; im.data[k] = m[0]; im.data[k + 1] = m[1]; im.data[k + 2] = m[2]; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}

const cache = new Map();
function anh(nv, kieu, thoF, nhamF, f) {
  const key = `${nv.ten}|${kieu}|${thoF}|${nhamF}|${f}`;
  if (cache.has(key)) return cache.get(key);
  let l = nv.luoi.map((r) => [...r.padEnd(PT_W)]);
  if (kieu === "khuay") khuay(l, nv, f);
  if (kieu === "dua") dua(l, nv);
  if (kieu === "no") no(l, nv);
  if (nhamF && kieu !== "no") nham(l, nv);
  if (thoF) l = tho(l, nv);
  const c = raAnh(l);
  cache.set(key, c);
  return c;
}

// Vẽ phù thủy, góc trên trái ở (x, y). t tính bằng ms.
export function vePhuThuy(g, x, y, t, kieu = "dung", ten = "nu-tre") {
  const nv = NHAN_VAT[ten] || NU_TRE;
  const thoF = Math.floor(t / 650) % 2;
  const nhamF = t % 3400 < 140;
  const f = Math.floor(t / 300) % 2;
  g.drawImage(anh(nv, kieu, kieu === "no" ? 0 : thoF, nhamF, f), x | 0, y | 0);
  if (kieu === "no") {
    // khói bốc từ đầu
    for (let i = 0; i < 4; i++) {
      const p = (t / 1600 + i / 4) % 1, r = 2 + Math.round(p * 3);
      g.globalAlpha = 0.6 * (1 - p); g.fillStyle = "#6a6070";
      const cx = x + 10 + i * 6 + Math.sin(p * 6 + i) * 2, cy = y + 6 - p * 16;
      for (let yy = -r; yy <= r; yy++) { const n = Math.round(Math.sqrt(r * r - yy * yy)); g.fillRect((cx - n) | 0, (cy + yy) | 0, n * 2 + 1, 1); }
      g.globalAlpha = 1;
    }
  }
}
// cho trang xem thử: trả về ảnh một dáng
export const anhDang = (kieu, thoF = 0, nhamF = 0, f = 0, ten = "nu-tre") => anh(NHAN_VAT[ten] || NU_TRE, kieu, thoF, nhamF, f);
