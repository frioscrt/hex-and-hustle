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

// Công thức: phần trăm từng nguyên liệu (cộng = 100), gia = giá bán 1 lọ, mau = màu thuốc
export const THUOC = {
  cam: { cong: { nam: 50, co: 30, nuoc: 20 }, gia: 18, mau: "#8ad06a" },
  "moc-toc": { cong: { rong: 50, nam: 30, nuoc: 20 }, gia: 26, mau: "#c87a3a" },
  ngu: { cong: { co: 70, nuoc: 30 }, gia: 18, mau: "#8a8ae0" },
  "hoi-mau": { cong: { rong: 40, sen: 30, nuoc: 30 }, gia: 75, mau: "#e04a5a" },
  "tang-luc": { cong: { ot: 50, nam: 30, nuoc: 20 }, gia: 60, mau: "#f2a030" },
  doc: { cong: { gai: 60, nam: 20, rong: 20 }, gia: 52, mau: "#6ad040" },
  khien: { cong: { gai: 40, sen: 40, nuoc: 20 }, gia: 105, mau: "#5ac8e0" },
  quen: { cong: { co: 40, rong: 30, sen: 30 }, gia: 85, mau: "#d080d8" },
  // Đợt 3 phiên 3: cho thuộc hạ uống để lên cấp (bảng Thuộc hạ). Không ném trong trận, khách không hỏi mua.
  "kinh-nghiem": { cong: { sen: 40, nam: 40, co: 20 }, gia: 80, mau: "#e8c84a" },
};
export const THU_TU_THUOC = ["cam", "moc-toc", "ngu", "hoi-mau", "tang-luc", "doc", "khien", "quen", "kinh-nghiem"];
// Đợt 4 phiên 5: công thức bí mật. Không có tờ trong sổ: bỏ bậy mà trúng thì ra thuốc hiếm, sổ ghi "Tình cờ phát minh".
// Số là BẢN NHÁP. "bun" = Bùn Thất Bại bỏ vào nồi như nguyên liệu. ban = bán thẳng cho chợ ở Túi đồ.
//   hon-loan, sam-set: ném trong trận (THUOC_TRAN) · vang-long: bán chợ giá cao · hoi-han: uống để lấy lại điểm skill (bảng Phù thủy)
Object.assign(THUOC, {
  "hon-loan": { cong: { nam: 20, co: 20, rong: 20, gai: 20, ot: 20 }, gia: 120, mau: "#c070e0", biMat: true },
  "sam-set": { cong: { ot: 50, sen: 30, gai: 20 }, gia: 150, mau: "#8a70e0", biMat: true },
  "vang-long": { cong: { sen: 70, co: 30 }, gia: 400, mau: "#f2c94c", biMat: true, ban: true },
  "hoi-han": { cong: { bun: 50, nam: 30, nuoc: 20 }, gia: 60, mau: "#8a7a9a", biMat: true },
});
export const THU_TU_BI_MAT = ["hon-loan", "sam-set", "vang-long", "hoi-han"];
export const THU_TU_MOI_THUOC = [...THU_TU_THUOC, ...THU_TU_BI_MAT];
export const BUN = { gia: 1, mau: "#6a5a3a" }; // Bùn Thất Bại

// Kết quả theo độ lệch (tài liệu thiết kế, mục Lò): [đúng, hỏng, nổ] phần trăm
export const BANG_LECH = [
  { toi: 10, ti: [92, 6, 2] },
  { toi: 25, ti: [55, 27, 18] },
  { toi: 50, ti: [15, 45, 40] },
  { toi: 101, ti: [5, 25, 70] },
];

// Nồi (tài liệu thiết kế, bảng "Các đời lò"): o = số ô, ben = số lần nổ chịu được, sua = giá sửa khi vỡ, gia = giá mua.
// Điểm riêng cộng dồn lên đời sau: hienSo = hiện số ô đã bỏ từng loại, doi = chế 2 lọ một lần, noNua = nổ lò giảm một nửa.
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
  quyKeo: 10, // mỗi lần chế có nguyên liệu Quý kéo tỉ lệ tốt thêm 10%
  thanhThao: 3, // số lần chế đúng để công thức hiện đủ số
  // Bảng đơn đặt trước: mỗi ngày (theo ngày trên máy) 3 đơn lớn, hết ngày thì đơn mới
  don: { so: 3, nhanGia: 1.5, sao: 0.2 }, // thưởng = giá thuốc × số lọ × nhanGia, giao xong +sao
  // Minigame khuấy nồi: 3 lượt bấm, mỗi lượt trúng giữa +4, trúng vùng +2; tổng kéo tỉ lệ tốt tối đa 10%
  khuay: { luot: 3, giua: 4, vung: 2, toiDa: 10 },
  // Ruộng sau chòi (số nháp, chờ Clair duyệt): luống thứ k mua (k = số luống đã mua, từ 0) giá giaDau + them × k
  dat: { so: 16, giaDau: 60, them: 30 },
  // Lái buôn hạt (Clair chốt 14/12): 3 hạt hiếm chỉ mua được ở lái buôn, mỗi ngày bày cả 3 loại, mỗi loại số gói theo hạt giống ngày.
  // Giá gói = giá hạt trong CAY. Số gói/ngày là số nháp (19/12: Clair thấy khó kiếm, nâng từ 2–4 lên 5–8 mỗi loại).
  // lo: đổi số này thì hàng hôm nay bày lại ngay theo số mới (không cần đợi qua ngày).
  laiBuon: { hiem: ["gai", "ot", "sen"], goi: [5, 8], lo: 2 },
};
