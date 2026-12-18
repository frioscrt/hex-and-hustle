// Đợt 8.2: nấu ăn + cho thuộc hạ ăn. MỌI SỐ Ở ĐÂY LÀ BẢN NHÁP chờ Clair duyệt.
// Luật ở js/bep.js, bảng Bếp ở js/bang-bep.js, cho ăn trong cảnh Căng tin (js/canh/can-tin.js). Chữ "bep.*", "mon.*" trong js/chu.js.
// Hình: tờ AM cắt ra hinh/bep/<id món>.png (+ chao, chao-xeo, lua1/2, khoi, chay, no-day, no-het, tim, khoai, o, bat-sach).

// Nguyên liệu câu cá (có ở 8.3): cá, cua ma, ủng rách. Món cần mấy thứ này hiện ổ khoá "cần câu cá" tới lúc đó.
export const NL_CAU = ["ca", "cua", "ung"];
export const CO_CAU = true; // 8.3: có câu cá (js/cau.js). Cá = mọi loại cá câu được, dùng cá rẻ trước

// 12 món, công thức cố định (đủ đúng số mới ra món, không tính %). no = no bụng hồi khi ăn một phần món thường.
export const MON = {
  "com-nam-moc": { cong: { nam: 1 }, no: 25 },
  "canh-nam": { cong: { nam: 2, co: 1 }, no: 35 },
  "goi-rong": { cong: { rong: 2 }, no: 40 },
  "ot-xao-ot": { cong: { ot: 2 }, no: 50 },
  "banh-sen": { cong: { sen: 1 }, no: 60 },
  "che-suong": { cong: { sen: 1, rong: 1 }, no: 70 },
  "ca-nuong": { cong: { ca: 1 }, no: 40 },
  "sup-ung": { cong: { ung: 1 }, no: 30 },
  "ca-kho": { cong: { ca: 1, ot: 1 }, no: 60 },
  "xien-cua": { cong: { cua: 1 }, no: 55 },
  "lau-gai": { cong: { gai: 1, ot: 1, ca: 1 }, no: 75 },
  "lau-hon-loan": { cong: { ca: 1, ung: 1, nam: 1, ot: 1, gai: 1 }, no: 80 },
};
export const THU_TU_MON = Object.keys(MON);
export const CHAY = { no: 15 }; // món cháy ("burnt mess"): vẫn ăn được
export const CHAO = 5; // chảo chứa tối đa 5 nguyên liệu
export const PHAN = 2; // một lần nấu ra 2 phần

// Lật chảo: kim chạy qua lại trên thanh (một lượt đi hết thanh mất `chu` ms). Bấm Lật! một lần:
// trúng giữa (ngon, bề rộng tính theo cả thanh) = Ngon, trúng vùng vàng (vua) = thường, ngoài nữa = Cháy. Để quá `het` ms không bấm = Cháy.
export const LAT = { chu: 900, ngon: 0.14, vua: 0.5, het: 7000 };
export const NGON = 1.5; // món Ngon hồi no x1.5
export const KHOAI = { nhan: 2, thuong: 0.2 }; // món khoái: hồi x2 + chuyến đi làm kế tiếp thưởng +20%

// Mỗi thuộc hạ 1 món khoái (câu thoại "khoai.<loại>"), vài đứa có món ghét (nhăn mặt, vẫn ăn, hồi như thường).
export const KHAU_VI = {
  bu: { khoai: "com-nam-moc", ghet: "goi-rong" },
  nhay: { khoai: "ot-xao-ot", ghet: "che-suong" },
  qua: { khoai: "banh-sen" },
  "ma-choi": { khoai: "canh-nam", ghet: "lau-hon-loan" },
  "nam-lun": { khoai: "goi-rong", ghet: "canh-nam" },
  "ech-suong": { khoai: "che-suong", ghet: "ot-xao-ot" },
  "doi-no": { khoai: "ca-kho" },
  "khong-dau": { khoai: "sup-ung" },
  "buon-ran": { khoai: "ot-xao-ot" },
  "co-bang": { khoai: "che-suong", ghet: "lau-gai" },
  "chuong-gio": { khoai: "banh-sen" },
  "nen-thanh": { khoai: "canh-nam", ghet: "ot-xao-ot" },
  "hoang-hau-tro": { khoai: "lau-gai", ghet: "che-suong" },
  "re-co-thu": { khoai: "goi-rong" },
  "thuy-than": { khoai: "xien-cua", ghet: "ca-nuong" },
  "thien-su": { khoai: "banh-sen", ghet: "com-nam-moc" },
  "bong-khong-ten": { khoai: "lau-hon-loan" },
  "am-tra": { khoai: "che-suong" },
  "sau-but": { khoai: "goi-rong" },
  "sua-den": { khoai: "xien-cua" },
  "goi-om": { khoai: "com-nam-moc" },
  "meo-den": { khoai: "ca-nuong", ghet: "goi-rong" },
  "cung-thu": { khoai: "canh-nam" },
  "tien-ca": { khoai: "goi-rong", ghet: "ca-nuong" },
  guong: { khoai: "banh-sen", ghet: "com-nam-moc" },
  "bia-mo": { khoai: "com-nam-moc" },
  "rong-cam-do": { khoai: "ot-xao-ot" },
  "ba-dong": { khoai: "lau-hon-loan" },
  "ky-lan": { khoai: "che-suong", ghet: "sup-ung" },
};
