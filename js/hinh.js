// Hình tạm dùng chung giữa các cảnh (thuộc hạ, chai thuốc, mũi tên...). Sẽ thay bằng bản vẽ lại từ tờ tham khảo.
import { M, vat, o, d, elip, sac } from "./ve.js";

const nho = new Map();
const giu = (k, f) => (nho.has(k) ? nho.get(k) : (nho.set(k, f()), nho.get(k)));

// Bù Bì: bù nhìn rơm vá, cây chỉa ba
export const buNhin = (f = 0) => giu("bn" + f, () => vat(22, 40, (g) => {
  o(g, 10, 14, 2, 26, M.goTam); // cọc
  o(g, 2, 17 + f, 18, 2, M.goTam); // tay ngang
  o(g, 5, 15, 12, 12, "#6a5a8a"); // áo vá
  o(g, 5, 15, 2, 12, sac("#6a5a8a", -0.1)); o(g, 12, 19, 4, 4, M.reu); // miếng vá
  for (let i = 0; i < 4; i++) d(g, 2 + i * 5, 19 + f + (i & 1), M.rom); // rơm thò tay
  elip(g, 11, 8, 6, 6, "#d8c08a"); // đầu bao tải
  o(g, 8, 7, 2, 2, M.vien); o(g, 13, 7, 2, 2, M.vien); // mắt khâu
  o(g, 9, 11, 5, 1, sac("#d8c08a", -0.3));
  o(g, 4, 1, 14, 2, M.goTam); o(g, 7, 0, 8, 2, sac(M.goTam, 0.1)); // mũ rơm cũ
  for (let i = 0; i < 4; i++) d(g, 6 + i * 3, 27 + (i & 1), M.rom);
}));

// Quạ Mỹ: quạ đen đeo kính một mắt
export const qua = (f = 0) => giu("q" + f, () => vat(16, 14, (g) => {
  const den = "#2a2238";
  elip(g, 8, 8, 6, 5, den);
  o(g, 3, 7, 4, 3, sac(den, 0.08));
  elip(g, 11, 4 - f, 4, 3, den); // đầu
  o(g, 14, 4 - f, 2, 1, M.vang); d(g, 15, 5 - f, sac(M.vang, -0.2)); // mỏ
  d(g, 11, 2 - f, M.vang); d(g, 13, 2 - f, M.vang); d(g, 11, 4 - f, M.vang); d(g, 13, 4 - f, M.vang); d(g, 12, 3 - f, "#fff"); // kính
  o(g, 0, 9, 3, 2, den); // đuôi
  d(g, 7, 13, M.vang); d(g, 10, 13, M.vang); // chân
}));

// Nháy: đốm lửa nhỏ có mắt
export const nhay = (f = 0) => giu("nh" + f, () => vat(14, 16, (g) => {
  elip(g, 7, 10, 6, 5, M.lua);
  for (let y = 0; y < 7; y++) o(g, 7 - (y >> 1) + (f && y < 3 ? 1 : 0), 2 + y, 1 + (y >> 1) * 2, 1, M.lua);
  elip(g, 7, 11, 3, 3, M.vang);
  d(g, 5, 9, M.vien); d(g, 9, 9, M.vien);
}));

// Lính Hội Pháp Sư (áo choàng có mũ trùm, màu theo hệ)
export const linhHoi = (mau, f = 0) => giu("lh" + mau + f, () => vat(16, 24, (g) => {
  for (let y = 6; y < 23; y++) { const n = 3 + Math.floor((y - 6) * 0.3); o(g, 8 - n, y, n * 2, 1, mau); o(g, 8 - n, y, 2, 1, sac(mau, -0.12)); }
  elip(g, 8, 5 + f, 5, 5, sac(mau, -0.05)); // mũ trùm
  o(g, 5, 4 + f, 6, 4, "#1a1424"); d(g, 6, 5 + f, M.vang); d(g, 9, 5 + f, M.vang); // mặt tối, mắt sáng
  o(g, 6, 12, 4, 1, M.giay); // dây lưng
  o(g, 13, 8, 1, 15, M.go); elip(g, 13, 7, 1, 1, "#e8f0ff"); // gậy
}));

// Chai thuốc
export const chai = (mau, kieu = 0) => giu("c" + mau + kieu, () => vat(8, 10, (g) => {
  if (kieu === 1) { o(g, 1, 3, 6, 7, "#c8d8e8"); o(g, 2, 5, 4, 4, mau); }
  else elip(g, 4, 6, 3, 3, "#c8d8e8"), elip(g, 4, 7, 2, 2, mau);
  o(g, 3, 1, 2, 3, "#c8d8e8"); o(g, 3, 0, 2, 1, M.go);
  d(g, kieu === 1 ? 2 : 3, kieu === 1 ? 4 : 5, "#ffffff");
}));

// Mũi tên vàng nhấp nhô chỉ lối ra
export const muiTen = giu("mt", () => vat(7, 5, (g) => {
  o(g, 0, 0, 7, 1, M.vang); o(g, 1, 1, 5, 1, M.vang); o(g, 2, 2, 3, 1, sac(M.vang, -0.1)); d(g, 3, 3, sac(M.vang, -0.2));
}));

// Ổ khoá nhỏ (vùng chưa mở)
export const khoa = giu("kh", () => vat(7, 8, (g) => {
  o(g, 1, 0, 5, 1, M.da2); o(g, 1, 0, 1, 4, M.da2); o(g, 5, 0, 1, 4, M.da2);
  o(g, 0, 3, 7, 5, M.vang); d(g, 3, 5, M.vien); d(g, 3, 6, M.vien);
}));
