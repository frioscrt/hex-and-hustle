// Mã quà của Hex & Hustle (lấy cách làm của Mini Corner, 17/12/2026). Phần chung (băm, kiểm hạn, mã đã dùng) ở js/ma-qua-chung.js.
// Danh sách mã nằm sẵn trong game, chỉ lưu dạng băm SHA-256 của "hex-and-hustle:<MÃ ĐÃ CHUẨN HOÁ>", nên soi file không đọc ra mã.
// Mỗi ván dùng mỗi mã một lần (mã đã dùng cất ở nha.maQua trong ván). Hạn dùng theo ngày thật trên máy.
//
// Một dòng: { note, h: "<băm>", qua: {...}, from?: "2026-12-20", until?: "2026-12-31" }
//   qua: { xu, da (Đá Linh Hồn), hat: { gai: 2 } (hạt hiếm), nl: { nam: 5 } (nguyên liệu thường), thuoc: { "hoi-mau": 3 }, moi (mồi câu) }
// Tạo dòng mới: mở thiet-ke/tao-ma-qua.html (trên web: frioscrt.github.io/hex-and-hustle/thiet-ke/tao-ma-qua.html), chép dòng nó in ra vào MA dưới đây.
import { checkCode, cleanUsed } from "./ma-qua-chung.js";
import { CAY, THUOC } from "./du-lieu.js";

export const GAME = "hex-and-hustle";

export const MA = [
  // mã mẫu (nháp, Clair đổi/xoá thoải mái): TANGCA
  { note: "mã mẫu khai trương", h: "f76502cbe112b340df1657527cfde47b38f5e7c944a0d3e137697d7bb08eb7be", qua: { xu: 300, da: 30 } },
  // mã Đá để quay thuộc hạ (17/12, số nháp; 1 lượt = 100 Đá, 10 lượt = 900 Đá). Mã thật Clair giữ, không ghi ở đây.
  { note: "Đá quay: đủ 1 lượt 10", h: "a09586a0fec8bbb7b74b5023b597540e3d9e61f6ad805e9659af55d25c7eee15", qua: { da: 900 } },
  { note: "Đá quay: đủ 2 lượt 10", h: "1ab486e810e45bbed7598bf8325c7db8924d9aa4d49741ce3e9e58984fbb173b", qua: { da: 1800 } },
  { note: "Đá quay: đủ 6 lượt 10 (chạm bảo hiểm SSR 60 lượt)", h: "cc5e0753c9285dac64490a723e1c2adc573edbe6ec57dc474d2e1af9f6d4dc00", qua: { da: 5400 } },
];

export const kiemMa = (ma, daDung, ngay) => checkCode(GAME, ma, MA, cleanUsed(daDung), ngay);

// Quà thật sự nhận: bỏ thứ lạ (loại không có trong game, số âm), chặn số quá to.
const so = (v, max) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.floor(+v))) : 0);
const cap = (o, hop) => Object.fromEntries(Object.entries(o && typeof o === "object" && !Array.isArray(o) ? o : {})
  .filter(([k]) => hop(k)).map(([k, v]) => [k, so(v, 999)]).filter(([, n]) => n > 0));
export function quaThat(qua = {}) {
  return {
    xu: so(qua.xu, 1e6), da: so(qua.da, 1e5), moi: so(qua.moi, 999),
    hat: cap(qua.hat, (k) => !!CAY[k]), nl: cap(qua.nl, (k) => !!CAY[k]), thuoc: cap(qua.thuoc, (k) => !!THUOC[k]),
  };
}

// Cộng quà vào phần nha của ván (sửa tại chỗ, gọi trong sua()).
export function nhanQua(nha, q, key) {
  nha.xu += q.xu;
  nha.da = (nha.da || 0) + q.da;
  nha.kho.moi = (nha.kho.moi || 0) + q.moi;
  for (const [k, n] of Object.entries(q.hat)) nha.kho.hat[k] = (nha.kho.hat[k] || 0) + n;
  for (const [k, n] of Object.entries(q.nl)) { const x = (nha.kho.nl[k] ??= { t: 0, q: 0 }); x.t += n; }
  for (const [k, n] of Object.entries(q.thuoc)) nha.kho.thuoc[k] = (nha.kho.thuoc[k] || 0) + n;
  nha.maQua = [...cleanUsed(nha.maQua), key];
}
