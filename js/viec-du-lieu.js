// Đợt 8 phiên 1: sai thuộc hạ đi làm + no bụng. MỌI SỐ Ở ĐÂY LÀ BẢN NHÁP chờ Clair duyệt.
// Luật ở js/di-lam.js, bảng ở js/bang-viec.js, cảnh Căng tin ở js/canh/can-tin.js. Chữ "vl.*" trong js/chu.js.

// No bụng: 0–100. Khởi đầu đầy. Tự hồi chậm theo giờ thật; cho ăn (8.2, js/bep.js) là cách hồi chính.
// Đang đi làm thì không hồi; về rồi mới hồi tiếp.
export const NO = { toiDa: 100, hoiGio: 10 }; // 8.1 để tạm 20; 8.2 có món ăn nên hạ về 10 như kế hoạch

// Thời gian một chuyến (phút thật): no bụng tốn và hệ số thưởng. Đi lâu thì mỗi phút được ít hơn nhưng đỡ tốn no hơn.
export const THOI_GIAN = [
  { phut: 5, no: 10, he: 1 },
  { phut: 15, no: 20, he: 2.5 },
  { phut: 30, no: 30, he: 4.5 },
  { phut: 60, no: 45, he: 8 },
  { phut: 120, no: 60, he: 14 },
];
export const MOI_CHUYEN = 3; // tối đa 3 thuộc hạ một chuyến
export const SO_CHUYEN = 3; // tối đa 3 chuyến cùng lúc (chưa nhận về tính là còn chiếm chỗ)

// Thuộc hạ hợp việc: thưởng thêm. Sao, cấp cũng làm thưởng nhiều hơn chút.
export const HOP = 0.3;
export const THEO_SAO = 0.1, THEO_CAP = 0.02;

// 6 việc. mo = vùng phải chiếm xong mới mở (null = mở sẵn). Mỗi số thưởng = số trung bình mỗi thuộc hạ cho chuyến 5 phút (hệ số 1),
// nhân hệ số thời gian; phần lẻ thì bốc thăm. nl = nguyên liệu (tu = chọn từ mấy loại, quy = tỉ lệ ra bản Quý),
// da = Đá Linh Hồn, manh = mảnh sao của chính con đi làm (3 quân có sẵn lên sao bằng Đá nên được Đá: manhDa mỗi mảnh), moi = mồi câu (dùng ở 8.3).
// hop = loại thuộc hạ hoặc hệ hợp việc (+30%).
// Lục lọi (19/12, nháp): tu có hạt hiếm lặp 2 lần nên 2/3 số nguyên liệu nhặt về là sen/ớt/gai (trước 1/2); nl 0.6 → 0.8.
export const VIEC = {
  "trong-vuon": { mo: null, xu: 3, nl: 0.5, tu: ["nam", "co", "rong"], quy: 0.05, vuon: 0.2, hop: { he: ["moc"], loai: ["bu"] } },
  "ban-dao": { mo: null, xu: 9, hop: { loai: ["doi-no", "buon-ran", "rong-cam-do", "ba-dong"] } },
  "don-dep": { mo: "vung-1", xu: 4, moi: 0.35, hop: { loai: ["ma-choi", "goi-om", "am-tra"] } },
  "luc-loi": { mo: "vung-2", xu: 2, nl: 0.8, tu: ["sen", "ot", "gai", "sen", "ot", "gai", "nam", "co", "rong"], quy: 0.25, moi: 0.15, hop: { he: ["toi"], loai: ["nam-lun"] } },
  "dua-thu": { mo: "vung-3", xu: 5, da: 0.3, manh: 0.12, hop: { loai: ["qua", "thien-su", "sau-but", "nhay"] } },
  "ca-mo": { mo: "vung-4", xu: 4, da: 0.7, hop: { he: ["lua"], loai: ["khong-dau", "bia-mo", "re-co-thu"] } },
};
export const THU_TU_VIEC = Object.keys(VIEC);
export const MANH_DA = 3; // quân có sẵn: mỗi mảnh đổi thành 3 Đá

// Câu báo cáo: mỗi việc 4 câu chung ("vl.bc.<việc>.<0-3>"), vài thuộc hạ có câu riêng cho một việc ("vl.bcr.<loại>.<việc>")
// hoặc cho mọi việc ("vl.bcr.<loại>"). Câu riêng ra 60% khi có.
export const SO_CAU_CHUNG = 4;
export const CAU_RIENG = {
  "doi-no": ["ban-dao", "*"], "buon-ran": ["ban-dao"], "ma-choi": ["don-dep"], bu: ["trong-vuon"], qua: ["dua-thu", "*"],
  "nam-lun": ["luc-loi"], "khong-dau": ["dua-thu", "ca-mo"], "ech-suong": ["*"], "meo-den": ["*"], "goi-om": ["*"],
  "rong-cam-do": ["ban-dao"], "ba-dong": ["dua-thu"], "ky-lan": ["*"], "am-tra": ["*"], "guong": ["*"], "thien-su": ["dua-thu"],
};
