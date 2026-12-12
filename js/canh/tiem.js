// Cảnh Tiệm: phù thủy đứng sau quầy, kệ thuốc sau lưng.
import { M, W, H, o, d, elip, ca, dai, vat, dan, sac, khung } from "../ve.js";
import { chai } from "../hinh.js";

let nen = null, quay = null, chuong = null;
function veNen() {
  const [c, x] = khung(W, H);
  // giấy dán tường tím sọc, hoa văn trăng
  for (let i = 0; i < W; i++) o(x, i, 0, 1, 122, (i >> 3) % 2 ? "#3e2856" : "#452e60");
  for (let yy = 14; yy < 110; yy += 22) for (let xx = 8 + ((yy / 22) % 2) * 16; xx < W; xx += 32) { d(x, xx, yy, "#6a4a8a"); d(x, xx + 1, yy - 1, "#6a4a8a"); d(x, xx + 1, yy + 1, "#6a4a8a"); }
  o(x, 0, 0, W, 6, "#2a1824"); o(x, 0, 96, W, 3, "#2a1824"); o(x, 0, 99, W, 23, "#3a2430"); // ốp gỗ chân tường
  // sàn ô cờ
  for (let y = 122; y < H; y++) for (let i = 0; i < W; i += 16) o(x, i + ((y >> 3) % 2) * 8, y, 8, 1, "#3a2a3a");
  for (let y = 122; y < H; y++) for (let i = 0; i < W; i += 16) o(x, i + (((y >> 3) + 1) % 2) * 8, y, 8, 1, "#4a3646");
  // kệ thuốc sau quầy
  const mau = [M.hong, M.la, M.vang, "#5ab0d0", M.lua, "#a070d0", "#e0e0f0", M.la, M.hong, "#5ab0d0", M.vang, "#a070d0"];
  for (let k = 0; k < 3; k++) {
    o(x, 96, 30 + k * 22, 128, 3, M.go); o(x, 96, 33 + k * 22, 128, 2, sac(M.go, -0.25));
    for (let i = 0; i < 12; i++) if ((i + k) % 5 !== 3) dan(x, chai(mau[(i + k * 3) % 12], (i + k) % 2), 99 + i * 10, 20 + k * 22 + ((i + k) % 2));
  }
  o(x, 94, 18, 3, 80, M.goTam); o(x, 223, 18, 3, 80, M.goTam);
  // biển tiệm treo
  dan(x, vat(60, 12, (g) => { o(g, 0, 0, 60, 12, M.goTam); o(g, 0, 0, 60, 2, sac(M.goTam, 0.12)); for (let i = 0; i < 6; i++) elip(g, 8 + i * 9, 6, 2, 2, i % 2 ? M.vang : M.lua); }), 130, 6);
  // cửa ra vườn (trái)
  dan(x, vat(38, 84, (g) => {
    o(g, 0, 0, 38, 84, M.goTam); o(g, 4, 4, 30, 80, M.go);
    for (let i = 4; i < 34; i += 5) o(g, i, 4, 1, 80, sac(M.go, -0.15));
    o(g, 10, 12, 18, 14, "#2b1d3a"); o(g, 18, 12, 2, 14, M.goTam); o(g, 10, 18, 18, 2, M.goTam); elip(g, 24, 15, 2, 2, "#f2e6b0");
    o(g, 28, 46, 3, 3, M.vang);
    o(g, 8, 34, 22, 8, M.giay); o(g, 10, 36, 18, 1, M.hong); o(g, 10, 39, 12, 1, M.vien); // biển "Mở cửa"
  }), 12, 38);
  // bảng đơn đặt trước
  dan(x, vat(40, 34, (g) => {
    o(g, 0, 0, 40, 34, "#8a6a4a"); o(g, 2, 2, 36, 30, "#b08a5a");
    [[4, 4], [22, 6], [8, 18]].forEach(([a, b], i) => { o(g, a, b, 14, 11, M.giay); d(g, a + 7, b, M.hong); for (let k = 0; k < 3; k++) o(g, a + 2, b + 3 + k * 2, 9 - k * 2, 1, sac(M.giay, -0.35)); });
  }), 238, 12);
  // bản đồ ghim trên tường
  dan(x, vat(36, 26, (g) => {
    o(g, 0, 0, 36, 26, M.giay); o(g, 0, 0, 36, 1, sac(M.giay, -0.2)); o(g, 0, 25, 36, 1, sac(M.giay, -0.2));
    elip(g, 17, 13, 12, 8, "#9ab07a"); elip(g, 22, 10, 6, 4, "#8aa06a"); elip(g, 10, 16, 5, 3, "#a0b880");
    d(g, 10, 17, M.co); d(g, 14, 14, M.hong); d(g, 18, 12, M.hong); d(g, 24, 8, M.hong); d(g, 28, 6, M.vien);
    d(g, 2, 2, M.hong); d(g, 33, 2, M.hong);
  }), 242, 70);
  // rèm sau sang lò
  dan(x, vat(30, 52, (g) => { for (let i = 0; i < 30; i++) o(g, i, 0, 1, 52 - (i % 5 === 0 ? 2 : 0), (i >> 2) % 2 ? M.co : sac(M.co, -0.1)); o(g, 0, 0, 30, 3, M.goTam); }), 56, 46);
  return c;
}
function veQuay() {
  return vat(200, 34, (g) => {
    o(g, 0, 0, 200, 6, sac(M.go, 0.08)); o(g, 0, 0, 200, 2, sac(M.go, 0.2));
    o(g, 2, 6, 196, 28, M.goTam);
    for (let i = 0; i < 7; i++) { o(g, 8 + i * 28, 10, 22, 20, sac(M.goTam, -0.08)); o(g, 8 + i * 28, 10, 22, 1, sac(M.goTam, 0.1)); }
    // cái cân + sổ trên quầy
    o(g, 150, -1, 22, 2, M.vang);
  });
}

export default {
  id: "tiem",
  phuThuy: { x: 146, y: 82, kieu: "dung" },
  ve(g, t) {
    if (!nen) { nen = veNen(); quay = veQuay(); }
    g.drawImage(nen, 0, 0);
    // đèn lồng treo chập chờn
    [[88, 8], [232, 8]].forEach(([lx, ly], i) => {
      const s = 0.14 + 0.05 * Math.sin(t / 140 + i * 2);
      g.globalAlpha = s; elip(g, lx, ly + 10, 22, 18, M.vang); g.globalAlpha = 1;
      o(g, lx, 0, 1, ly, M.vien); o(g, lx - 4, ly, 9, 12, M.vien); o(g, lx - 3, ly + 1, 7, 10, Math.sin(t / 90 + i) > 0.6 ? "#ffe08a" : M.vang);
    });
  },
  truoc(g, t) {
    dan(g, quay, 60, 118);
    // chuông trên quầy, rung nhẹ
    const lac = Math.floor(t / 2500) % 3 === 0 ? (Math.floor(t / 80) % 2) : 0;
    elip(g, 214 + lac, 113, 4, 3, M.vang); o(g, 210 + lac, 116, 9, 1, sac(M.vang, -0.2)); d(g, 214 + lac, 109, M.vien);
    // sổ tính tiền
    o(g, 82, 112, 16, 6, M.hong); o(g, 82, 112, 16, 1, sac(M.hong, 0.2)); o(g, 89, 112, 1, 6, M.vien);
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 12, y: 38, w: 38, h: 84, toi: "vuon" },
    { khoa: "vat.vao-lo", x: 56, y: 46, w: 30, h: 52, toi: "lo" },
    { khoa: "vat.ban-do-tuong", x: 242, y: 70, w: 36, h: 26, toi: "ban-do" },
    { khoa: "vat.bang-don", x: 238, y: 12, w: 40, h: 34, bao: "bao.dot-1" },
    { khoa: "vat.quay", x: 100, y: 118, w: 100, h: 34, bao: "bao.dot-1" },
  ],
};
