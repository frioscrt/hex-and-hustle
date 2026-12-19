import { THUOC_DI, THU_TU_DI, goc, tang, GIA_KIM } from "./gia-kim-du-lieu.js";
// Dữ liệu Đợt 1: 6 cây, 8 công thức, 3 kiểu khách, các đời nồi. Tên và số là BẢN NHÁP, Clair sửa thoải mái.
// Chữ hiện ra (tên, câu thoại) nằm trong chu.js theo khoá "cay.<id>", "thuoc.<id>", "khach.<id>"...

// Cây: phut = phút thật để lớn hết (đã tưới), gia = giá hạt, ban = giá bán 1 nguyên liệu cho chợ, mau = màu (icon tạm + màu nước trong nồi)
export const CAY = {
  nam: { phut: 1, gia: 2, ban: 1, mau: "#9a5cc8", la: "#d9c8a0" },
  co: { phut: 1.5, gia: 3, ban: 1, mau: "#e8d06a", la: "#7fa04a" },
  rong: { phut: 5, gia: 5, ban: 2, mau: "#3f6fb0", la: "#2f5d5a" },
  gai: { phut: 8, gia: 8, ban: 3, mau: "#5a7a2a", la: "#3e5a24" },
  ot: { phut: 15, gia: 14, ban: 5, mau: "#e0503a", la: "#4f6b3a" },
  sen: { phut: 30, gia: 25, ban: 9, mau: "#a8e0f0", la: "#4f8a6a" },
};
export const THU_TU_CAY = ["nam", "co", "rong", "gai", "ot", "sen"];
// Nước giếng: không phải cây, lấy miễn phí, không giới hạn
export const NUOC = { id: "nuoc", mau: "#5a8ab0" };

// Thuốc: gia = giá bán 1 lọ, mau = màu thuốc. cong = số nguyên liệu gốc (Đợt 10: tính từ cây ghép ở gia-kim-du-lieu.js, dòng cuối file này)
export const THUOC = {
  cam: { gia: 18, mau: "#8ad06a" },
  "moc-toc": { gia: 26, mau: "#c87a3a" },
  ngu: { gia: 18, mau: "#8a8ae0" },
  "hoi-mau": { gia: 75, mau: "#e04a5a" },
  "tang-luc": { gia: 60, mau: "#f2a030" },
  doc: { gia: 52, mau: "#6ad040" },
  khien: { gia: 105, mau: "#5ac8e0" },
  quen: { gia: 85, mau: "#d080d8" },
  // Đợt 3 phiên 3: cho thuộc hạ uống để lên cấp (bảng Thuộc hạ). Không ném trong trận, khách không hỏi mua.
  "kinh-nghiem": { gia: 80, mau: "#e8c84a" },
};
export const THU_TU_THUOC = ["cam", "moc-toc", "ngu", "hoi-mau", "tang-luc", "doc", "khien", "quen", "kinh-nghiem"];
// Đợt 4 phiên 5: công thức bí mật (Đợt 10: thành thuốc ghép như mọi thuốc khác, vẫn ra 1 lọ một mẻ). ban = bán thẳng cho chợ ở Túi đồ.
//   hon-loan, sam-set: ném trong trận (THUOC_TRAN) · vang-long: bán chợ giá cao · hoi-han: uống để lấy lại điểm skill (bảng Phù thủy)
Object.assign(THUOC, {
  "hon-loan": { gia: 120, mau: "#c070e0", biMat: true },
  "sam-set": { gia: 150, mau: "#8a70e0", biMat: true },
  "vang-long": { gia: 400, mau: "#f2c94c", biMat: true, ban: true },
  "hoi-han": { gia: 60, mau: "#8a7a9a", biMat: true },
});
export const THU_TU_BI_MAT = ["hon-loan", "sam-set", "vang-long", "hoi-han"];
export const BUN = { gia: 1, mau: "#6a5a3a" }; // Bùn Thất Bại
// Đợt 10: 36 thuốc dị ghép ra (khách đòi + ném trong trận ở phiên 10.2). Giá theo GIA_KIM (gia-kim-du-lieu.js).
export const THU_TU_MOI_THUOC = [...THU_TU_THUOC, ...THU_TU_BI_MAT, ...THU_TU_DI];
for (const id of THU_TU_DI) {
  const g = goc(id), tong = Object.entries(g).reduce((a, [k, n]) => a + n * (k === "nuoc" ? 0 : k === "bun" ? BUN.gia : CAY[k].ban), 0);
  const gia = (GIA_KIM.giaGoc + GIA_KIM.nhanBan * tong) * (1 + GIA_KIM.themTang * (tang(id) - 1));
  THUOC[id] = { gia: Math.max(GIA_KIM.giaToiThieu, Math.round(gia)), mau: THUOC_DI[id], di: true };
}
for (const id of THU_TU_MOI_THUOC) THUOC[id].cong = goc(id);

// Nồi (tài liệu thiết kế, bảng "Các đời lò"): o = số ô, ben = số lần nổ chịu được, sua = giá sửa khi vỡ, gia = giá mua.
// Điểm riêng cộng dồn lên đời sau: hienSo = hiện số ô đã bỏ từng loại, doi = chế 2 lọ một lần, noNua = nổ lò giảm một nửa.
// Đợt 10: o (số ô) không còn dùng (ghép 2 thứ một lần). Thuốc cần từ GIA_KIM.canNoiSat nguyên liệu gốc phải có Nồi Sắt trở lên.
// Mua theo thứ tự, mua đời mới thì nồi cũ thay luôn (chưa làm nhiều lò chế song song).
export const NOI = {
  dat: { o: 10, ben: 1, sua: 10, gia: 0, hinh: "noi-dat" },
  sat: { o: 10, ben: 3, sua: 40, gia: 250, hinh: "noi-sat" },
  dong: { o: 10, ben: 5, sua: 80, gia: 700, hinh: "vac-dong", hienSo: true },
  "da-den": { o: 20, ben: 8, sua: 150, gia: 1800, hinh: "noi-da-den", hienSo: true, doi: true },
  "chao-hon": { o: 20, ben: 12, sua: 300, gia: 4500, hinh: "chao-hon", hienSo: true, doi: true, noNua: true },
};
export const THU_TU_NOI = ["dat", "sat", "dong", "da-den", "chao-hon"];

// Khách: muon = thuốc hay mua, he = nhân giá, cho = phút chờ được
export const KHACH = {
  "dan-lang": { muon: ["cam", "moc-toc", "ngu"], he: 1, cho: 5, ao: "#7a8a4a", mu: "#c9a14a", da: "#f1c9a5" },
  linh: { muon: ["hoi-mau", "tang-luc", "khien", "cam"], he: 1.1, cho: 4, ao: "#8a5a3a", mu: "#9aa0b0", da: "#d8a880" },
  "quy-toc": { muon: ["ngu", "doc", "quen"], he: 1.6, cho: 3, ao: "#6b3fa0", mu: "#2b1d3a", da: "#f6dccc" },
};

export const LUAT = {
  xuDau: 40,
  saoDau: 3,
  khachToiDa: 3,
  khachCach: [40, 75], // giây giữa hai khách
  boTrongPhut: 1, // giao trong 1 phút đầu thì được bo
  bo: 0.2,
  bitLua: 0.35, // tỉ lệ bị phát hiện khi đưa Bùn Thất Bại
  quyTi: 0.1, // tỉ lệ thu ra nguyên liệu Quý
  // Đợt 6.3 (số nháp, chờ Clair duyệt): thu 1 luống ra thuDau..thuCuoi nguyên liệu; chế đúng 1 mẻ ra meRa lọ (thuốc bí mật 1 lọ)
  thu: [2, 4],
  meRa: 3,
  // Đợt 10: có nguyên liệu Quý trong mẻ thì +1 lọ (bỏ kéo tỉ lệ, bỏ thành thạo)
  // Bảng đơn đặt trước: mỗi ngày (theo ngày trên máy) 3 đơn lớn, hết ngày thì đơn mới
  don: { so: 3, nhanGia: 1.5, sao: 0.2 }, // thưởng = giá thuốc × số lọ × nhanGia, giao xong +sao
  // Minigame khuấy nồi (Đợt 10: chỉ khi chế lại): 3 lượt bấm, trúng giữa +4, trúng vùng +2; đủ GIA_KIM.khuayDep điểm thì +1 lọ
  khuay: { luot: 3, giua: 4, vung: 2, toiDa: 12 },
  // Ruộng sau chòi (số nháp, chờ Clair duyệt): luống thứ k mua (k = số luống đã mua, từ 0) giá giaDau + them × k
  dat: { so: 16, giaDau: 60, them: 30 },
  // Lái buôn hạt (Clair chốt 14/12): 3 hạt hiếm chỉ mua được ở lái buôn, mỗi ngày bày cả 3 loại, mỗi loại số gói theo hạt giống ngày.
  // Giá gói = giá hạt trong CAY. Số gói/ngày là số nháp (19/12: Clair thấy khó kiếm, nâng từ 2–4 lên 5–8 mỗi loại).
  // lo: đổi số này thì hàng hôm nay bày lại ngay theo số mới (không cần đợi qua ngày).
  laiBuon: { hiem: ["gai", "ot", "sen"], goi: [5, 8], lo: 2 },
};
