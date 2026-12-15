// Dữ liệu trận đánh (Đợt 2). Tên và số là BẢN NHÁP, Clair sửa thoải mái.
// Đơn vị: máu, công = điểm; nhip = giây giữa hai đòn; toc = ô mỗi giây; tam = số ô đánh xa tới.

// 5 hệ: Lửa thắng Mộc, Mộc thắng Nước, Nước thắng Lửa; Sáng và Tối khắc nhau.
export const KHAC = { lua: "moc", moc: "nuoc", nuoc: "lua" };
export function heSo(heDanh, heBi) {
  if (!heDanh || !heBi) return 1;
  if ((heDanh === "sang" && heBi === "toi") || (heDanh === "toi" && heBi === "sang")) return 1.5;
  if (KHAC[heDanh] === heBi) return 1.5;
  if (KHAC[heBi] === heDanh) return 0.7;
  return 1;
}

// Thuộc hạ có sẵn. gia = điểm triệu hồi để đặt; cao = chiều cao vẽ trên sân (điểm ảnh khung 1536×864).
export const QUAN = {
  bu: { he: "moc", vai: "chan", mau: 320, cong: 14, nhip: 1.2, gia: 2, cao: 128 },
  nhay: { he: "lua", vai: "xa", mau: 90, cong: 22, nhip: 1.6, gia: 3, cao: 96 },
  qua: { he: "toi", vai: "ho-tro", mau: 110, hoi: 20, nhip: 2.0, gia: 3, cao: 104 },
};
export const THU_TU_QUAN = ["bu", "nhay", "qua"];

// Quân Hội Pháp Sư. he: null = mỗi con bốc ngẫu nhiên Lửa/Mộc/Nước (vùng 1 "trộn").
export const DICH = {
  "tap-su": { he: null, mau: 60, cong: 9, nhip: 1.2, toc: 0.4, cao: 112 },
  "nem-sach": { he: "nuoc", mau: 50, cong: 11, nhip: 2.0, toc: 0.35, tam: 3, cao: 108 },
  "dan-quan": { he: "lua", mau: 170, cong: 12, nhip: 1.4, toc: 0.28, cao: 112 },
  "truong-lang": { he: "moc", mau: 1600, cong: 40, nhip: 2.2, toc: 0.16, cao: 190, trum: true },
  // Vùng 2, Đầm Sương Mù (hệ Nước). Chưa có tờ J: tạm mượn hình địch vùng 1 (hinhTam) nhuộm xanh đầm; có tờ J thì xoá hinhTam.
  //   cham: đạn sương làm quân ta đánh chậm (nhip x cham trong chamGiay giây) · hoi: hồi máu cho địch gần nhất đang mất máu (tam ô)
  //   song: trùm dâng sóng, đánh cả hàng quân trước mặt (nửa sát thương cho quân đứng sau)
  "khien-sen": { he: "nuoc", mau: 300, cong: 13, nhip: 1.5, toc: 0.24, cao: 116, hinhTam: "dan-quan" },
  "phap-su-suong": { he: "nuoc", mau: 70, cong: 12, nhip: 2.2, toc: 0.32, tam: 3, cham: 1.6, chamGiay: 3, cao: 112, hinhTam: "nem-sach" },
  "y-si-dia": { he: "nuoc", mau: 110, cong: 6, nhip: 1.4, toc: 0.3, hoi: 28, hoiNhip: 3, hoiTam: 2, cao: 108, hinhTam: "tap-su" },
  "dam-truong": { he: "nuoc", mau: 2000, cong: 40, nhip: 2.4, toc: 0.14, cao: 210, trum: true, song: true, hinhTam: "truong-lang" },
};
// cách nhuộm hình tạm (bộ lọc canvas), chỉ dùng khi còn hinhTam
export const LOC_TAM = "hue-rotate(150deg) saturate(0.8) brightness(0.95)";

// Phù thủy đứng mép trái sân: hết máu là thua. Tự bắn phép vào địch gần nhất.
export const PT_TRAN = { mau: 300, cong: 18, nhip: 1.8 };

// Điểm triệu hồi: có sẵn lúc xếp quân, hồi dần trong trận. Thẻ quân đặt giữa trận thì chờ hồi.
export const DIEM = { dau: 8, hoi: 2.5, toiDa: 12, choThe: 4, toiDaQuan: 6 };

// Vùng 1, Làng Rêm Mốc: 4 trận nhỏ + 1 trận trùm, mở lần lượt.
// dot = các đợt địch: sau = giây chờ từ khi đợt trước bắt đầu ra; ds = [loại, số con]; cach = giây giữa hai con.
// thuong: xu, da (Đá Linh Hồn, chỉ lần thắng đầu), quy (số nguyên liệu Quý, chỉ lần thắng đầu). Đánh lại: nửa số xu.
export const VUNG_TRAN = {
  "vung-1": {
    nen: "tran",
    tran: [
      { id: "cong-lang", dot: [{ sau: 3, ds: [["tap-su", 3]], cach: 4 }, { sau: 16, ds: [["tap-su", 3]], cach: 3 }], thuong: { xu: 30, da: 10, quy: 1 } },
      { id: "cho-moc", dot: [{ sau: 3, ds: [["tap-su", 3]], cach: 3.5 }, { sau: 14, ds: [["nem-sach", 2], ["tap-su", 3]], cach: 3 }], thuong: { xu: 40, da: 10, quy: 1 } },
      { id: "coi-xay", dot: [{ sau: 3, ds: [["tap-su", 3], ["nem-sach", 1]], cach: 3 }, { sau: 16, ds: [["dan-quan", 2], ["tap-su", 2]], cach: 3 }, { sau: 16, ds: [["nem-sach", 2], ["dan-quan", 1], ["tap-su", 2]], cach: 2.5 }], thuong: { xu: 50, da: 10, quy: 1 } },
      { id: "kho-thoc", dot: [{ sau: 3, ds: [["tap-su", 4], ["nem-sach", 2]], cach: 2.5 }, { sau: 16, ds: [["dan-quan", 2], ["nem-sach", 2]], cach: 2.5 }, { sau: 18, ds: [["tap-su", 4], ["dan-quan", 2], ["nem-sach", 2]], cach: 2 }], thuong: { xu: 70, da: 20, quy: 2 } },
      { id: "toa-thi-chinh", trum: true, dot: [{ sau: 3, ds: [["tap-su", 4], ["nem-sach", 2]], cach: 2.5 }, { sau: 16, ds: [["dan-quan", 2], ["tap-su", 3]], cach: 2.5 }, { sau: 16, ds: [["truong-lang", 1], ["dan-quan", 2], ["tap-su", 3], ["nem-sach", 2]], cach: 3 }], thuong: { xu: 150, da: 50, quy: 3 } },
    ],
  },
  // Vùng 2, Đầm Sương Mù: toàn quân hệ Nước (Bù Bì hệ Mộc khắc, Nháy hệ Lửa bị khắc). quy = nguyên liệu Quý rơi ở vùng này.
  "vung-2": {
    nen: "tran-dam",
    quy: ["rong", "rong", "nam"],
    tran: [
      { id: "ben-say", dot: [{ sau: 3, ds: [["khien-sen", 2], ["nem-sach", 2]], cach: 3.5 }, { sau: 16, ds: [["khien-sen", 2], ["phap-su-suong", 2]], cach: 3 }], thuong: { xu: 80, da: 20, quy: 1 } },
      { id: "cau-van", dot: [{ sau: 3, ds: [["khien-sen", 2], ["phap-su-suong", 2]], cach: 3 }, { sau: 16, ds: [["khien-sen", 2], ["y-si-dia", 1], ["nem-sach", 2]], cach: 3 }], thuong: { xu: 95, da: 20, quy: 1 } },
      { id: "bai-dia", dot: [{ sau: 3, ds: [["khien-sen", 2], ["y-si-dia", 1], ["phap-su-suong", 1]], cach: 3 }, { sau: 16, ds: [["khien-sen", 3], ["y-si-dia", 2]], cach: 3 }, { sau: 16, ds: [["phap-su-suong", 3], ["khien-sen", 2]], cach: 2.5 }], thuong: { xu: 110, da: 25, quy: 1 } },
      { id: "choi-san", dot: [{ sau: 3, ds: [["khien-sen", 3], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 16, ds: [["khien-sen", 2], ["y-si-dia", 2], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 18, ds: [["khien-sen", 4], ["y-si-dia", 1], ["phap-su-suong", 3]], cach: 2 }], thuong: { xu: 140, da: 30, quy: 2 } },
      { id: "don-suong", trum: true, dot: [{ sau: 3, ds: [["khien-sen", 3], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 16, ds: [["khien-sen", 2], ["y-si-dia", 2], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 18, ds: [["dam-truong", 1], ["khien-sen", 3], ["y-si-dia", 2], ["phap-su-suong", 2]], cach: 3 }], thuong: { xu: 300, da: 80, quy: 3 } },
    ],
  },
};

// Thuốc ném trong trận (Đợt 2 phiên 2). Mang tối đa 3 loại, mỗi loại tối đa `moiLoai` lọ; ném lọ nào thì trừ lọ đó trong túi
// (thua cũng mất lọ đã ném). Lọ vỡ trúng ô bấm và 8 ô quanh nó. ta = hiệu ứng cho quân ta, dich = cho địch.
//   hoi: hồi máu · luc: nhân công trong `giay` · khien: chặn sát thương trong `giay` · doc: mất máu mỗi giây trong `giay`
//   ngu: đứng ngủ, không đánh · quen: quên đường, đi lùi · toc: mọc tóc che mắt, đánh trượt `truot`
export const NEM = { toiDaLoai: 3, moiLoai: 3, cho: 1.5, bay: 0.55 };
export const THUOC_TRAN = {
  "hoi-mau": { phe: "ta", hoi: 80 },
  cam: { phe: "ta", hoi: 30 },
  "tang-luc": { phe: "ta", luc: 1.5, giay: 10 },
  khien: { phe: "ta", khien: 60, giay: 15 },
  doc: { phe: "dich", doc: 8, giay: 6 },
  ngu: { phe: "dich", ngu: 4 },
  quen: { phe: "dich", quen: 2.5 },
  "moc-toc": { phe: "dich", toc: 6, truot: 0.5 },
};

// Skill phù thủy nhánh Chiến, dùng trong trận: bấm skill rồi bấm ô, trúng ô đó và 8 ô quanh. cho = giây hồi chiêu.
//   mua-lua: sát thương hệ Lửa · xieng-gai: trói chân (đứng yên, vẫn đánh) · hut-mau: rút máu địch, hồi cho phù thủy
export const SKILL = {
  "mua-lua": { cong: 45, he: "lua", cho: 20 },
  "xieng-gai": { giay: 3.5, cho: 25 },
  "hut-mau": { cong: 25, cho: 30 },
};
export const THU_TU_SKILL = ["mua-lua", "xieng-gai", "hut-mau"];
