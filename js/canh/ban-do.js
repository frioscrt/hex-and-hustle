// Cảnh Bản đồ: tấm bản đồ lục địa, 6 vùng từ dễ tới khó. Đợt 0 chỉ vùng 1 bấm được (sang Sân trận).
import { M, W, H, o, d, elip, ca, vat, dan, sac, khung } from "../ve.js";
import { khoa } from "../hinh.js";
import { taoNgauNhien } from "../ngau-nhien.js";

// vị trí các vùng (giữ theo bảng vùng trong tài liệu thiết kế)
export const VUNG = [
  { id: "nha", x: 58, y: 142 },
  { id: "vung-1", x: 104, y: 120, mau: "#8aa06a" },
  { id: "vung-2", x: 150, y: 132, mau: M.nuoc },
  { id: "vung-3", x: 170, y: 88, mau: "#3e5a30" },
  { id: "vung-4", x: 218, y: 112, mau: "#8a3a2a" },
  { id: "vung-5", x: 236, y: 62, mau: "#9ad0e0" },
  { id: "vung-6", x: 270, y: 34, mau: M.co },
];

let nen = null;
function veNen() {
  const [c, x] = khung(W, H);
  o(x, 0, 0, W, H, "#1c1426");
  // tấm giấy da
  const gx = 8, gy = 6, gw = W - 16, gh = H - 12;
  o(x, gx, gy, gw, gh, M.giay);
  const r = taoNgauNhien(11);
  for (let i = 0; i < 500; i++) d(x, gx + r.so(0, gw - 1), gy + r.so(0, gh - 1), r() < 0.5 ? sac(M.giay, -0.06) : sac(M.giay, 0.04));
  for (let i = 0; i < gw; i++) { if (r() < 0.6) d(x, gx + i, gy, sac(M.giay, -0.25)); if (r() < 0.6) d(x, gx + i, gy + gh - 1, sac(M.giay, -0.25)); }
  ca(x, gx, gy, gw, 2, sac(M.giay, -0.15), M.giay); ca(x, gx, gy + gh - 2, gw, 2, sac(M.giay, -0.15), M.giay);
  // biển quanh lục địa
  elip(x, 160, 92, 146, 78, "#a8c4b8");
  for (let i = 0; i < 30; i++) { const xx = 30 + r.so(0, 260), yy = 20 + r.so(0, 140); o(x, xx, yy, 4, 1, "#90b0a4"); }
  // lục địa
  const dat = "#c8b47a";
  [[150, 92, 120, 62], [96, 128, 52, 32], [230, 60, 60, 40], [200, 118, 50, 34], [270, 40, 34, 26], [60, 142, 30, 20]].forEach(([a, b, rx, ry]) => elip(x, a, b, rx, ry, sac(dat, -0.12)));
  [[150, 90, 116, 58], [96, 126, 48, 28], [230, 58, 56, 36], [200, 116, 46, 30], [270, 38, 30, 22], [60, 140, 26, 16]].forEach(([a, b, rx, ry]) => elip(x, a, b, rx, ry, dat));
  // vùng tô màu nhạt theo hệ
  VUNG.slice(1).forEach((v) => { x.globalAlpha = 0.45; elip(x, v.x, v.y, 20, 13, v.mau); x.globalAlpha = 1; });
  // cây, núi, sóng nhỏ trang trí
  for (let i = 0; i < 9; i++) { const xx = 150 + i * 4, yy = 80 + (i % 3) * 5; o(x, xx, yy, 3, 4, "#3e5a30"); d(x, xx + 1, yy - 1, "#3e5a30"); }
  for (let i = 0; i < 3; i++) { const xx = 208 + i * 9; for (let k = 0; k < 6; k++) o(x, xx + 3 - (k >> 1), 104 + k, 1 + (k >> 1) * 2, 1, "#7a4a3a"); }
  // đường đi chấm đứt
  for (let i = 0; i < VUNG.length - 1; i++) {
    const a = VUNG[i], b = VUNG[i + 1], n = Math.hypot(b.x - a.x, b.y - a.y) / 4;
    for (let k = 1; k < n; k++) if (k % 2) d(x, a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n, M.hong);
  }
  // hoa gió góc
  dan(x, vat(17, 17, (g) => { o(g, 8, 0, 1, 17, M.vien); o(g, 0, 8, 17, 1, M.vien); elip(g, 8, 8, 3, 3, M.lua); d(g, 8, 8, M.vang); }), 24, 16);
  // chòi nhà (điểm xuất phát)
  dan(x, vat(14, 12, (g) => { for (let y = 0; y < 6; y++) o(g, 6 - y, y, 2 + y * 2, 1, M.rom); o(g, 2, 6, 10, 6, M.go); o(g, 6, 8, 3, 4, M.vien); }), 51, 128);
  // các vùng: cờ trắng (chưa chiếm), vùng 2–6 có khoá
  VUNG.slice(1).forEach((v, i) => {
    if (v.id === "vung-6") dan(x, vat(18, 16, (g) => { o(g, 2, 6, 14, 10, M.da2); o(g, 0, 2, 4, 14, sac(M.da2, -0.1)); o(g, 14, 2, 4, 14, sac(M.da2, -0.1)); o(g, 7, 0, 4, 16, sac(M.da2, 0.1)); o(g, 8, 11, 2, 5, M.vien); }), v.x - 9, v.y - 14);
    else dan(x, vat(9, 12, (g) => { o(g, 0, 0, 1, 12, M.goTam); o(g, 1, 0, 8, 5, "#f0ece0"); o(g, 1, 4, 8, 1, sac("#f0ece0", -0.2)); }), v.x - 1, v.y - 12);
    if (i > 0) dan(x, khoa, v.x + 4, v.y - 2);
  });
  return c;
}

export default {
  id: "ban-do",
  phuThuy: null,
  ve(g, t) {
    if (!nen) nen = veNen();
    g.drawImage(nen, 0, 0);
    // vòng sáng nhấp nháy quanh vùng 1 (vùng đánh được)
    const v = VUNG[1], p = (t / 1200) % 1, n = 6 + Math.round(p * 8);
    g.globalAlpha = 1 - p; elip(g, v.x, v.y, n + 4, n, M.co); g.globalAlpha = 1;
  },
  diem: [
    { khoa: "vat.nha", x: 46, y: 110, w: 24, h: 34, toi: "vuon" },
    { khoa: "vat.vung-1", x: 90, y: 104, w: 30, h: 26, toi: "tran" },
    ...VUNG.slice(2).map((v) => ({ khoa: "vat." + v.id, x: v.x - 14, y: v.y - 16, w: 28, h: 24, bao: "bao.khoa" })),
  ],
};
