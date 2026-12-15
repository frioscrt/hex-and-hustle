// Thuộc hạ lên sao và lên cấp (Đợt 3 phiên 3). Mọi số ở đây là BẢN NHÁP, Clair sửa thoải mái.
//
// Sao 1–5: có thuộc hạ là 1 sao. Lên sao tốn mảnh (gọi trùng ở banner ra mảnh, xem BANNER.manh trong trieu-hoi.js).
// 3 quân có sẵn (Bù Bì, Nháy, Quạ Mỹ) không ra ở banner nên không có mảnh: lên sao bằng Đá Linh Hồn.
// Mỗi sao trên 1: máu và công/hồi +`them`. Sao còn mở trần cấp: cấp tối đa = capToiDa[sao - 1].
export const SAO = {
  toiDa: 5,
  manh: { R: [10, 20, 40, 60], SR: [20, 40, 80, 120], SSR: [40, 80, 160, 240] }, // mảnh để lên sao k → k+1 (phần tử k-1)
  da: [60, 120, 240, 400], // Đá cho 3 quân có sẵn
  them: 0.15,
  capToiDa: [10, 15, 20, 25, 30],
};

// Cấp thuộc hạ. KN kiếm từ: ra sân trong trận (thắng = số xu thưởng như phù thủy, thua = `thua`), uống Thuốc Kinh Nghiệm.
// Lên cấp n → n+1 cần canKN(n) KN. Mỗi cấp trên 1: máu và công/hồi +`them`.
// Chạm trần cấp của sao hiện tại thì KN dồn lại (tối đa đầy thanh), lên sao xong tự lên cấp tiếp.
export const CAP_TH = {
  canKN: (n) => 30 + 20 * (n - 1),
  them: 0.03,
  thua: 3,
  thuoc: 60, // KN mỗi lọ Thuốc Kinh Nghiệm
};

// hệ số nhân máu, công, hồi theo sao và cấp
export const heSoTH = (sao = 1, cap = 1) => (1 + SAO.them * (sao - 1)) * (1 + CAP_TH.them * (cap - 1));
