// Phù thủy lên cấp, trang bị 5 ô, cây skill (Đợt 2 phiên 3). Mọi số ở đây là BẢN NHÁP, Clair sửa thoải mái.

// ---------- cấp ----------
// Kinh nghiệm (KN) kiếm từ: thắng trận (bằng số xu thưởng của trận; đánh lại nửa), thua trận, chế đúng thuốc, bán thuốc, giao đơn.
// Lên cấp n → n+1 cần canKN(n) KN. Mỗi cấp: +1 điểm skill, chỉ số cộng theo `moiCap`.
export const CAP = {
  toiDa: 30,
  canKN: (n) => 50 + 30 * (n - 1),
  kn: { thua: 5, cheDung: 5, ban: 3, don: 15 },
  // quân tối đa mỗi trận: 6, cứ 4 cấp thêm 1, tối đa 10 (tài liệu: "nâng dần lên 10 theo cấp phù thủy")
  quan: (n) => Math.min(10, 6 + Math.floor((n - 1) / 4)),
};

// Chỉ số phù thủy. Máu, Phép (sát thương mỗi phát), Giáp (giảm sát thương: nhận × 100/(100+Giáp)),
// Tốc (bắn nhanh hơn: nhịp × 100/(100+Tốc)).
export const CHI_SO_DAU = { mau: 300, phep: 18, giap: 0, toc: 0 };
export const NHIP_PHEP = 1.8; // giây giữa hai phát phép khi Tốc = 0
export const moiCap = (n) => ({ mau: 12 * (n - 1), phep: n - 1, giap: Math.floor((n - 1) / 2), toc: 0 });
export const THU_TU_CHI_SO = ["mau", "phep", "giap", "toc"];

// ---------- trang bị ----------
// Mua bằng Xu ở bậc +0, nâng +1 … +10. Giá nâng lên +k = gia × 0.4 × k (làm tròn).
// chi = chỉ số ở +0, them = cộng thêm mỗi bậc nâng. Hình: hinh/tran-icon/<id>.png (tờ L, bậc thường).
export const DO = {
  mu: { gia: 120, chi: { phep: 3 }, them: { phep: 1 } },
  ao: { gia: 150, chi: { mau: 20, giap: 4 }, them: { mau: 10, giap: 1 } },
  gay: { gia: 200, chi: { phep: 6 }, them: { phep: 2 } },
  bua: { gia: 150, chi: { mau: 50 }, them: { mau: 20 } },
  giay: { gia: 100, chi: { toc: 5 }, them: { toc: 2 } },
};
export const THU_TU_DO = ["mu", "ao", "gay", "bua", "giay"];
export const NANG_TOI_DA = 10;
export const giaNang = (id, k) => Math.round(DO[id].gia * 0.4 * k);

// ---------- cây skill ----------
// 3 nhánh. Mỗi skill cấp 1–5, mỗi cấp tốn 1 điểm skill và cần phù thủy đủ cấp `canCap[k-1]`.
// Nhánh Chiến mở sẵn cấp 1 (đã dùng được từ phiên 2.2). Giảm Giá Summon mở từ Đợt 3 phiên 3 (bớt giá gọi ở banner).
export const NHANH = {
  chien: ["mua-lua", "xieng-gai", "hut-mau"],
  lo: ["tay-vang", "mui-thinh", "che-doi"],
  buon: ["mieng-ngot", "phan-bon", "giam-gia"],
};
export const SK_CHUA_MO = []; // skill hiện trong cây mà chưa học được (chờ đợt sau)
// hình icon: tờ L ở hinh/tran-icon, tờ M ở hinh/sk-them
export const anhSk = (id) => (["che-doi", "phan-bon", "giam-gia"].includes(id) ? "hinh/sk-them/" : "hinh/tran-icon/") + "sk-" + id + ".png";
export const THU_TU_NHANH = ["chien", "lo", "buon"];
export const SK_TOI_DA = 5;
export const SK_MO_SAN = { "mua-lua": 1, "xieng-gai": 1, "hut-mau": 1 };
export const canCap = [1, 3, 6, 9, 12];

// Số theo cấp skill (phần tử thứ k-1 = cấp k).
export const SK_CAP = {
  "mua-lua": { cong: [45, 60, 75, 90, 110], cho: [20, 19, 18, 17, 15] }, // sát thương hệ Lửa, giây hồi
  "xieng-gai": { giay: [3.5, 4, 4.5, 5, 6], cho: [25, 24, 23, 22, 20] }, // giây trói chân
  "hut-mau": { cong: [25, 33, 41, 50, 60], cho: [30, 29, 28, 27, 25] }, // máu rút, hồi cho phù thủy
  "tay-vang": { bot: [10, 20, 30, 40, 50] }, // % bớt tỉ lệ nổ lò (phần bớt thành Bùn Thất Bại)
  "mui-thinh": { bao: [40, 55, 70, 85, 100] }, // Đợt 10: % đánh hơi được cặp sắp nổ lò (không cho bỏ vào)
  "mieng-ngot": { them: [10, 15, 20, 25, 30] }, // % khách trả thêm
  "che-doi": { ti: [15, 25, 35, 45, 60] }, // % chế đúng thì ra gấp đôi số lọ
  "phan-bon": { nhanh: [10, 20, 30, 40, 50] }, // % cây lớn nhanh hơn
  "giam-gia": { bot: [5, 10, 15, 20, 25] }, // % bớt giá gọi ở banner (Đá)
};

// ---------- lực chiến ----------
// Một con số gộp để so với vùng địch. Phù thủy + (quân trung bình × số quân tối đa).
// Địch: cộng hết quân của trận rồi nhân 0,5 (địch ra rải theo đợt chứ không đứng cùng lúc).
export const LC = { mau: 0.2, phep: 3, cong: 3, giap: 4, toc: 2, dich: 0.5 };
