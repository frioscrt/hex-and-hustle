// HÌNH TẠM cho Đợt 1 (vẽ bằng code, pixel nhỏ phóng to) trong lúc chờ tờ ChatGPT cây / thuốc / khách
// (prompt ở thiet-ke/prompt-dot-1.md). Có tờ rồi thì cắt bằng cat.py và thay các hàm này bằng veHinh().
import { vat, o, d, elip, sac, M } from "./ve.js";
import { CAY, THUOC, BUN, NUOC, KHACH } from "./du-lieu.js";

const nho = new Map();
const giu = (k, fn) => { if (!nho.has(k)) nho.set(k, fn()); return nho.get(k); };
export const url = (c) => giu("u" + c.__id, () => c.toDataURL());
let dem = 0;
const dat = (c) => ((c.__id = ++dem), c);

// ---------- nguyên liệu (14×14) ----------
const VE_NL = {
  nam: (g, c) => { o(g, 5, 8, 4, 6, "#e8dcc0"); elip(g, 7, 6, 6, 3, c.mau); d(g, 4, 5, "#f0e0ff"); d(g, 9, 6, "#f0e0ff"); o(g, 3, 8, 8, 1, sac(c.mau, -0.2)); },
  co: (g, c) => { for (const [x, h] of [[3, 9], [6, 12], [9, 10], [11, 7]]) o(g, x, 14 - h, 1, h, c.la); elip(g, 6, 2, 2, 2, c.mau); elip(g, 10, 5, 1, 1, c.mau); },
  rong: (g, c) => { for (let y = 0; y < 14; y++) { d(g, 4 + Math.round(Math.sin(y / 2) * 2), y, c.mau); d(g, 9 + Math.round(Math.cos(y / 2) * 2), y, sac(c.mau, 0.1)); } },
  gai: (g, c) => { for (let i = 0; i < 12; i++) { const x = 1 + i, y = 12 - i; o(g, x, y, 2, 2, c.mau); if (i % 3 === 0) d(g, x - 1, y - 1, "#e8e0c0"), d(g, x + 2, y + 1, "#e8e0c0"); } },
  ot: (g, c) => { elip(g, 7, 8, 3, 5, c.mau); d(g, 6, 5, "#ffb0a0"); o(g, 6, 1, 2, 3, c.la); o(g, 4, 13, 6, 1, "#2a1a1a"); },
  sen: (g, c) => { elip(g, 7, 9, 6, 4, c.mau); elip(g, 7, 6, 3, 4, sac(c.mau, 0.1)); elip(g, 3, 8, 2, 3, c.mau); elip(g, 11, 8, 2, 3, c.mau); d(g, 7, 7, "#fff8d0"); },
  nuoc: (g) => { elip(g, 7, 9, 5, 4, NUOC.mau); o(g, 6, 1, 2, 5, NUOC.mau); d(g, 5, 8, "#c8e8ff"); d(g, 6, 7, "#c8e8ff"); },
};
export const iconNL = (id) => giu("nl" + id, () => dat(vat(14, 14, (g) => VE_NL[id](g, CAY[id] || NUOC))));

// ---------- lọ thuốc (12×14) ----------
function lo(g, mau) {
  o(g, 4, 0, 4, 2, M.go); o(g, 4, 2, 4, 3, "#c8d8e8");
  elip(g, 6, 9, 5, 4, "#c8d8e8"); elip(g, 6, 10, 4, 3, mau); d(g, 4, 8, "#ffffff"); d(g, 3, 9, "#ffffff");
}
export const iconThuoc = (id) => giu("th" + id, () => dat(vat(12, 14, (g) => lo(g, id === "bun" ? BUN.mau : THUOC[id].mau))));
export const iconXu = () => giu("xu", () => dat(vat(10, 10, (g) => { elip(g, 5, 5, 5, 5, "#c9902a"); elip(g, 5, 5, 4, 4, M.vang); o(g, 4, 3, 2, 4, "#c9902a"); })));

// ---------- cây trong luống (giai 0–3), 24×30, vẽ ra cảnh phóng 4 lần ----------
function veCay(g, id, giai) {
  const c = CAY[id], la = c.la;
  const L = (x, y, w, h) => o(g, x, y, w, h, la);
  if (giai === 0) { elip(g, 12, 27, 6, 2, "#4a3226"); d(g, 10, 26, "#e8d6a8"); d(g, 14, 27, "#e8d6a8"); return; }
  if (giai === 1) { o(g, 11, 22, 2, 8, la); elip(g, 9, 21, 2, 1, la); elip(g, 15, 20, 2, 1, sac(la, 0.1)); return; }
  if (giai === 2) {
    o(g, 11, 14, 2, 16, la); elip(g, 7, 18, 4, 2, la); elip(g, 17, 16, 4, 2, sac(la, 0.1)); elip(g, 8, 24, 3, 2, sac(la, -0.1));
    if (id === "nam") { elip(g, 12, 15, 4, 2, sac(c.mau, -0.15)); }
    return;
  }
  // chín: mỗi cây một dáng
  if (id === "nam") {
    o(g, 6, 20, 3, 10, "#e8dcc0"); elip(g, 7, 19, 5, 3, c.mau); o(g, 14, 14, 4, 16, "#e8dcc0"); elip(g, 16, 13, 7, 5, c.mau);
    d(g, 13, 11, "#f0e0ff"); d(g, 18, 12, "#f0e0ff"); d(g, 6, 18, "#f0e0ff");
  } else if (id === "co") {
    for (const [x, h] of [[4, 16], [8, 22], [12, 26], [16, 20], [20, 14]]) L(x, 30 - h, 2, h);
    for (const [x, y] of [[8, 7], [12, 3], [16, 9], [5, 14]]) elip(g, x + 1, y, 2, 2, c.mau);
  } else if (id === "rong") {
    for (let y = 2; y < 30; y++) for (const [x0, k] of [[6, 0], [12, 2], [18, 4]]) o(g, x0 + Math.round(Math.sin((y + k) / 3) * 2), y, 2, 1, y % 7 < 4 ? c.mau : sac(c.mau, 0.15));
  } else if (id === "gai") {
    for (let i = 0; i < 26; i++) { const x = 12 + Math.round(Math.sin(i / 3) * 7), y = 29 - i; o(g, x, y, 3, 1, c.mau); if (i % 4 === 0) d(g, x - 1, y, "#e8e0c0"), d(g, x + 3, y - 1, "#e8e0c0"); }
    elip(g, 7, 6, 2, 2, "#8a2a5a"); elip(g, 17, 12, 2, 2, "#8a2a5a");
  } else if (id === "ot") {
    L(11, 10, 2, 20); elip(g, 12, 12, 9, 6, la); elip(g, 12, 20, 7, 4, sac(la, -0.1));
    for (const [x, y] of [[6, 14], [12, 17], [17, 13], [9, 21], [15, 22]]) { elip(g, x, y + 2, 1, 3, c.mau); d(g, x, y - 1, la); }
  } else if (id === "sen") {
    elip(g, 12, 27, 10, 2, sac(la, -0.1)); L(11, 16, 2, 11);
    elip(g, 12, 13, 8, 5, c.mau); elip(g, 12, 10, 4, 6, sac(c.mau, 0.12)); elip(g, 5, 12, 3, 4, c.mau); elip(g, 19, 12, 3, 4, c.mau); d(g, 12, 9, "#fff8d0");
  }
}
export const hinhCay = (id, giai) => giu(`c${id}${giai}`, () => dat(vat(24, 30, (g) => veCay(g, id, giai))));

// ---------- khách (22×34), phóng 7 lần ----------
function veKhach(g, kieu) {
  const k = KHACH[kieu];
  elip(g, 11, 33, 8, 1, "rgba(0,0,0,0.35)");
  // áo choàng
  for (let y = 14; y < 33; y++) { const n = 4 + Math.floor((y - 14) / 3); o(g, 11 - n, y, n * 2 + 1, 1, y > 30 ? sac(k.ao, -0.15) : k.ao); }
  o(g, 10, 15, 2, 16, sac(k.ao, -0.12));
  // mặt
  elip(g, 11, 11, 4, 4, k.da); d(g, 9, 11, M.vien); d(g, 13, 11, M.vien); o(g, 10, 14, 3, 1, sac(k.da, -0.2));
  if (kieu === "dan-lang") { o(g, 3, 6, 17, 2, k.mu); elip(g, 11, 5, 5, 2, k.mu); o(g, 7, 16, 9, 2, "#e8d6a8"); }
  else if (kieu === "linh") { elip(g, 11, 7, 5, 4, k.mu); o(g, 6, 7, 11, 2, k.mu); o(g, 10, 2, 2, 3, "#c8506a"); o(g, 3, 18, 3, 12, "#9aa0b0"); o(g, 2, 17, 5, 1, "#6a6a7a"); }
  else { o(g, 7, 0, 9, 6, k.mu); o(g, 5, 6, 13, 1, k.mu); o(g, 7, 4, 9, 1, M.vang); o(g, 15, 0, 2, 4, "#c8506a"); o(g, 8, 15, 7, 2, M.vang); d(g, 15, 10, "#ffffff"); }
}
export const hinhKhach = (kieu) => giu("k" + kieu, () => dat(vat(22, 34, (g) => veKhach(g, kieu))));

// vẽ hình pixel nhỏ ra cảnh: chân giữa ở (x, y), phóng s, không làm nhoè
export function dan(g, c, x, y, s) {
  const tr = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  g.drawImage(c, Math.round(x - (c.width * s) / 2), Math.round(y - c.height * s), c.width * s, c.height * s);
  g.imageSmoothingEnabled = tr;
}
