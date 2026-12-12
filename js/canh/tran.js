// Cảnh Sân trận: lưới 5 hàng × 9 cột nhìn ngang. Quân mình 3 cột trái, địch từ phải sang.
// Đợt 0 chỉ là hình tạm đứng yên; Đợt 2 mới đánh thật.
import { M, W, H, o, d, elip, ca, dai, vat, dan, sac, khung } from "../ve.js";
import { buNhin, qua, nhay, linhHoi } from "../hinh.js";
import { taoNgauNhien } from "../ngau-nhien.js";

export const LUOI = { x: 44, y: 66, cot: 9, hang: 5, ow: 30, oh: 22 };
const { x: LX, y: LY, ow: OW, oh: OH } = LUOI;

let nen = null;
const co = [0, 1].map((f) => vat(18, 12, (gg) => { o(gg, 0, 0, 18 - f, 10 + f, M.co); o(gg, 0, 0, 18 - f, 2, sac(M.co, 0.12)); elip(gg, 8, 5, 3, 3, M.vang); d(gg, 8, 5, M.vien); }));
function veNen() {
  const [c, x] = khung(W, H);
  dai(x, 0, 0, W, 64, ["#2b1d3a", "#3b2a58", "#55366a", "#6a4a6a"]);
  const r = taoNgauNhien(5);
  for (let i = 0; i < W; i++) { const h = 16 + Math.round(5 * Math.sin(i * 0.09) + 4 * Math.sin(i * 0.31)); o(x, i, 64 - h, 1, h, "#2a2540"); }
  for (let i = 0; i < W; i++) { const h = 8 + Math.round(3 * Math.sin(i * 0.2 + 1)); o(x, i, 66 - h, 1, h, "#2e3a3a"); }
  // nền đầm lầy
  o(x, 0, 62, W, H - 62, sac(M.reu, -0.1));
  for (let i = 0; i < 400; i++) d(x, r.so(0, W), r.so(64, H), r() < 0.5 ? sac(M.reu, 0.04) : sac(M.reu, -0.16));
  // lưới ô
  for (let j = 0; j < LUOI.hang; j++) for (let i = 0; i < LUOI.cot; i++) {
    const xx = LX + i * OW, yy = LY + j * OH, ta = i < 3;
    const c1 = (i + j) % 2 ? sac(M.reu, -0.02) : sac(M.reu, -0.07);
    o(x, xx, yy, OW, OH, c1);
    if (ta) { x.globalAlpha = 0.22; o(x, xx, yy, OW, OH, M.co); x.globalAlpha = 1; }
    o(x, xx, yy, OW, 1, sac(c1, 0.06));
  }
  // vũng nước rải rác
  [[5, 1], [7, 3], [4, 4]].forEach(([i, j]) => elip(x, LX + i * OW + 15, LY + j * OH + 14, 9, 3, M.dam));
  // vạch ranh giới quân mình
  for (let y = LY; y < LY + LUOI.hang * OH; y += 3) d(x, LX + 3 * OW, y, M.vang);
  return c;
}

export default {
  id: "tran",
  phuThuy: { x: 8, y: 104, kieu: "dung" },
  ve(g, t) {
    if (!nen) nen = veNen();
    g.drawImage(nen, 0, 0);
    // cờ rút lui
    const f = Math.floor(t / 300) % 2;
    o(g, 12, 18, 2, 40, M.goTam);
    dan(g, co[f], 14, 18);
    // quân mình (hình tạm 3 nhân vật có sẵn)
    const nh = (k) => Math.floor(t / 500 + k) % 2;
    dan(g, buNhin(nh(0)), LX + 2 * OW + 4, LY + 2 * OH - 22);
    dan(g, nhay(nh(1)), LX + 1 * OW + 8, LY + 0 * OH + 4);
    dan(g, qua(nh(2)), LX + 1 * OW + 7, LY + 4 * OH + 6);
    // địch Hội Pháp Sư, 5 màu hệ
    const he = [M.lua, M.la, "#4a8ad0", "#f0e8c0", "#5a3a7a"];
    he.forEach((m, j) => dan(g, linhHoi(m, nh(j + 3)), LX + (7 + (j % 2)) * OW + 7, LY + j * OH - 4));
  },
  diem: [
    { khoa: "vat.co-rut", x: 8, y: 14, w: 28, h: 46, toi: "ban-do" },
    { khoa: "vat.o-quan", x: LX, y: LY, w: OW * 3, h: OH * 5, bao: "bao.dot-2" },
    { khoa: "vat.dich", x: LX + 6 * OW, y: LY, w: OW * 3, h: OH * 5, bao: "bao.dot-2" },
  ],
};
