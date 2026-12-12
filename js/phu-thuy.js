// Phù thủy tạm (một bản chung cho tới khi có tờ tham khảo 6 ngoại hình).
// Cử động: thở (đầu nhún 1 điểm ảnh), chớp mắt, khuấy nồi.
import { M, vat, o, d, elip, sac } from "./ve.js";

export const PT_W = 26, PT_H = 38; // khung vẽ (chưa gồm viền)
const AO = "#4a2a6e", TOC = "#3a2440";
const cache = new Map();

function ve(tho, nham, kieu, khuay) {
  return vat(PT_W, PT_H, (g) => {
    const y0 = tho; // phần trên người nhún xuống khi thở
    // ---- áo choàng ----
    for (let y = 22; y <= 34; y++) {
      const n = 5 + Math.floor((y - 22) * 0.45);
      const yy = y < 30 ? y + y0 : y;
      o(g, 13 - n, yy, n * 2, 1, AO);
      o(g, 13 - n, yy, 2, 1, sac(AO, -0.08));
      o(g, 13 + n - 3, yy, 3, 1, sac(AO, -0.1));
    }
    o(g, 12, 23 + y0, 2, 9, sac(AO, -0.12)); // nếp giữa
    o(g, 9, 22 + y0, 8, 2, M.co); // cổ áo
    d(g, 12, 23 + y0, M.vang); d(g, 13, 23 + y0, M.vang); d(g, 12, 24 + y0, sac(M.vang, -0.15)); // trâm cài
    // ---- tay ----
    d(g, 6, 29 + y0, M.da); d(g, 6, 30 + y0, sac(M.da, -0.1));
    if (kieu === "khuay") {
      // tay phải đưa ra cầm muỗng gỗ, muỗng lắc qua lại
      const lx = khuay ? 1 : 0;
      o(g, 18, 26 + y0, 4, 2, AO);
      o(g, 22, 27 + y0, 2, 2, M.da);
      o(g, 23 + lx, 28 + y0, 1, 9 - y0, M.go);
      o(g, 23 + lx, 28 + y0, 1, 2, sac(M.go, 0.12));
    } else {
      d(g, 19, 29 + y0, M.da); d(g, 19, 30 + y0, sac(M.da, -0.1));
    }
    // ---- ủng ----
    o(g, 9, 35, 3, 2, "#2a1a30"); o(g, 14, 35, 3, 2, "#2a1a30");
    // ---- tóc sau + mặt ----
    o(g, 7, 13 + y0, 12, 9, TOC);
    elip(g, 13, 17 + y0, 5, 4, M.da);
    o(g, 8, 18 + y0, 1, 2, sac(M.da, -0.1));
    o(g, 7, 15 + y0, 2, 7, TOC); o(g, 17, 15 + y0, 2, 7, TOC); // tóc hai bên
    o(g, 8, 13 + y0, 10, 2, TOC); d(g, 10, 15 + y0, TOC); d(g, 15, 15 + y0, TOC); // mái
    // mắt + miệng cười đểu
    if (nham) { o(g, 10, 17 + y0, 2, 1, sac(M.da, -0.25)); o(g, 14, 17 + y0, 2, 1, sac(M.da, -0.25)); }
    else { d(g, 11, 17 + y0, M.vien); d(g, 15, 17 + y0, M.vien); d(g, 11, 16 + y0, "#fff8e0"); }
    d(g, 10, 16 + y0, TOC); d(g, 16, 16 + y0, TOC); // lông mày nhếch
    o(g, 12, 20 + y0, 3, 1, "#7a2e3a"); d(g, 15, 19 + y0, "#7a2e3a");
    d(g, 9, 19 + y0, "#e8a08a"); d(g, 17, 19 + y0, "#e8a08a"); // má
    // ---- mũ nhọn cong ----
    for (let y = 0; y <= 12; y++) {
      const n = Math.round(y * 0.62);
      const lech = y < 6 ? Math.round((6 - y) * 0.9) : 0; // chóp gãy sang phải
      o(g, 13 - n + lech, y + y0, n * 2 + 1, 1, M.co);
      o(g, 13 + n + lech - 1, y + y0, 2, 1, sac(M.co, -0.12));
      if (n > 1) d(g, 13 - n + lech + 1, y + y0, sac(M.co, 0.12));
    }
    o(g, 8, 10 + y0, 11, 2, "#3a1f55"); // dải mũ
    o(g, 12, 10 + y0, 2, 2, M.vang); // khoá
    elip(g, 13, 13 + y0, 11, 1, sac(M.co, -0.06)); // vành mũ
    o(g, 3, 13 + y0, 20, 1, sac(M.co, -0.18));
  });
}

// Vẽ phù thủy, chân chạm (x + PT_W/2, y + PT_H). t tính bằng ms.
export function vePhuThuy(g, x, y, t, kieu = "dung", lat = false) {
  const tho = Math.floor(t / 650) % 2;
  const nham = t % 3400 < 140;
  const khuay = kieu === "khuay" ? Math.floor(t / 300) % 2 : 0;
  const k = `${tho}${nham ? 1 : 0}${kieu}${khuay}`;
  if (!cache.has(k)) cache.set(k, ve(tho, nham, kieu, khuay));
  const h = cache.get(k);
  if (lat) { g.save(); g.translate(x + PT_W + 1, y - 1); g.scale(-1, 1); g.drawImage(h, 0, 0); g.restore(); }
  else g.drawImage(h, x - 1, y - 1);
}
