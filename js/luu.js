// Cửa duy nhất để đọc/ghi dữ liệu của game.
// Hôm nay cửa này lưu trên máy (localStorage). Sau này đổi sang máy chủ online thì chỉ thay "ngăn chứa" ở dưới,
// phần còn lại của game không đổi.
//
// Ván lưu có số phiên bản và chia hai phần:
//   nha   : thứ chỉ mình mình thấy (cảnh đang đứng, ngôn ngữ, sau này: vườn, lò, kho, tiền)
//   thanh : "thành của tớ" (đội hình thủ, lực chiến) — phần bạn bè sẽ đánh vào ở bản online
import { SK_MO_SAN, CAP } from "./pt-du-lieu.js";
import { VUNG_TRAN, QUAN_SAN } from "./tran-du-lieu.js";

export const PHIEN_BAN = 25;
const KHOA = "hex-and-hustle:ban-luu";

function banMoi() {
  const bay = Date.now();
  return {
    phienBan: PHIEN_BAN,
    taoLuc: bay,
    capNhat: bay,
    nha: { canh: "vuon", ngonNgu: null, ...nhaDot1(), ...nhaDot1b(), ...nhaDot1c(), ...nhaDot1d(), ...nhaAm(), ...nhaDot2(), ...nhaPT(), ...nhaDot3(), ...nhaDot4(), ...nhaNoiLoan(), ...nhaBan(), ...nhaDanDat(), ...nhaDiLam(), ...nhaVanChoi(), ...nhaSau(), ...nhaCau(), ...nhaNgay(), ...nhaGiaKim(), ...nhaNVP() },
    thanh: { doiHinh: [...QUAN_SAN], lucChien: 0, ...thanhThu() },
  };
}

// Phần ván thêm ở Đợt 1 (phiên bản 2): phù thủy đã chọn, tiền, vườn, kho, lò, tiệm.
function nhaDot1() {
  return {
    phuThuy: null, // "nu-tre"...; null = chưa chọn, hiện màn chọn phù thủy
    tenPT: "",
    xu: 40,
    sao: 3,
    // 9 luống: null = trống; { cay, gieo, tienDo (ms đã lớn), luc (lần tính cuối), uot }
    vuon: Array(9).fill(null),
    kho: { nl: {}, thuoc: {}, bun: 0, hat: {}, moi: 0, mon: {}, cau: {} }, // hat: hạt hiếm mua ở lái buôn { gai: 2 }; nl: { nam: { t: 3, q: 1 } } (t = thường, q = Quý)
    lo: { loai: "dat", ben: 1, vo: false },
    congThuc: {}, // số lần chế đúng mỗi công thức
    khach: [], // { id, kieu, muon, toi (lúc tới) }
    khachSau: 0, // lúc khách kế tiếp tới
    soKhach: 0,
  };
}

// Phần thêm ở phiên bản 3: bảng đơn đặt trước.
function nhaDot1b() {
  return {
    donDat: { ngay: "", ds: [] }, // ngay = "2026-12-13"; ds: [{ thuoc, so, thuong, xong }]
  };
}

// Phần thêm ở phiên bản 4: Ruộng sau chòi. 16 luống, luống chưa mua phủ cỏ dại.
// Cây trên ruộng nằm chung mảng vuon: ô 0–8 là Vườn, ô 9–24 là Ruộng (luống j của Ruộng = ô 9 + j).
const SO_O_VUON = 25;
function nhaDot1c() {
  return {
    vuon: Array(SO_O_VUON).fill(null),
    datMua: Array(16).fill(false), // luống Ruộng đã mua (đã dọn cỏ)
  };
}

// Phần thêm ở phiên bản 5: lái buôn hạt. Hạt hiếm mua ở lái buôn cất vào kho.hat, gieo thì trừ hạt.
function nhaDot1d() {
  return {
    laiBuon: { ngay: "", con: {} }, // con = số gói còn bán hôm nay: { gai: 3, ot: 2, sen: 2 }
  };
}

// Phần thêm ở phiên bản 6: cài đặt âm thanh (âm lượng 0–1, tat = tắt hết tiếng). Đọc/ghi qua js/am-thanh.js.
function nhaAm() {
  return {
    amThanh: { nhac: 0.6, hieuUng: 0.8, tat: false },
  };
}

// Phần thêm ở phiên bản 7 (Đợt 2): đánh chiếm. da = Đá Linh Hồn; chiem["vung-1"] = { sao: { "cong-lang": 3 }, xong: false };
// soTran = số trận đã đánh (làm hạt giống cho trận kế).
function nhaDot2() {
  return { da: 0, chiem: {}, soTran: 0 };
}

// Phần thêm ở phiên bản 8 (Đợt 2 phiên 3): phù thủy lên cấp, trang bị, cây skill.
// pt = { cap, kn (KN đang có trong cấp này), diemSk (điểm skill chưa dùng), sk: { "mua-lua": 1 } (cấp skill), do: { mu: 0 } (bậc nâng đồ đã mua) }
function nhaPT() {
  return { pt: { cap: 1, kn: 0, diemSk: 0, sk: { ...SK_MO_SAN }, do: {} } };
}

// Phần thêm ở phiên bản 9 (Đợt 3): thuộc hạ và banner summon.
// th[id] = { manh } thuộc hạ đã có (3 quân có sẵn có từ đầu); manh = mảnh do gọi trùng (Đợt 3 phiên 3 dùng để lên sao).
// goi = { luot (số lượt đã gọi, làm hạt giống), bh (lượt từ lần ra SSR gần nhất, bảo hiểm), qua (đã nhận quà khai trương) }
// Đội hình mang vào trận nằm ở thanh.doiHinh (phần "thành", bạn bè sẽ đánh vào ở bản online).
// Phiên bản 11 (Đợt 3 phiên 4): goi thêm nb (lần SSR sau trên banner vùng chắc chắn là SSR nổi bật), xem (banner vùng đã xem, cho chấm đỏ).
// Phiên bản 17 (Đợt 7): nb thành { <id banner>: true }, mỗi banner một cờ (banner vùng không mất nữa, có thêm banner xoay vòng).
// Phiên bản 10 (Đợt 3 phiên 3): mỗi thuộc hạ thêm sao (1–5), cap, kn: th[id] = { manh, sao, cap, kn }.
const thMoi = () => ({ manh: 0, sao: 1, cap: 1, kn: 0 });
function nhaDot3() {
  return { th: Object.fromEntries(QUAN_SAN.map((l) => [l, thMoi()])), goi: { luot: 0, bh: 0, qua: false, nb: {}, xem: null } };
}

// Phần thêm ở phiên bản 12 (Đợt 4 phiên 4): cốt truyện và Tháp Vô Tận.
// truyen = { xem: { "mo-vung-1": true, "ket-vung-1": true } (đoạn thoại đã xem), het (đã xem màn kết truyện) }
// voTan = { tang (tầng đánh tiếp), cao (tầng cao nhất đã thắng) }
function nhaDot4() {
  return { truyen: { xem: {}, het: false }, voTan: { tang: 1, cao: 0 } };
}

// Phần thêm ở phiên bản 13 (Đợt 4 phiên 5): vùng đã chiếm nổi loạn (luật ở js/noi-loan.js).
// noiLoan = { dang: null | { vung, tu } (vùng đang nổi loạn, lúc bắt đầu), sau (lúc sớm nhất có thể nổi loạn lần kế; 0 = chưa hẹn),
//             lan (số lần đã nổi loạn, làm hạt giống), dep (số lần đã dẹp) }
function nhaNoiLoan() {
  return { noiLoan: { dang: null, sau: 0, lan: 0, dep: 0 } };
}

// Phần thêm ở phiên bản 14 (đánh thành bạn qua mã, luật ở js/thanh-ban.js).
// thanh.id = mã riêng của thành này (để biết mã dán vào có phải thành của chính mình); thanh.thu = { dot: [[loại...] x3] | null } thành xếp
//   để bạn đánh (null = tự lấy đội hình). nha.ban = { thang: { <id thành bạn>: lực chiến cao nhất đã hạ }, so (số trận đã đánh thành bạn) }
const idMoi = () => Array.from({ length: 8 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]).join("");
function thanhThu() { return { id: idMoi(), thu: { dot: null } }; }
function nhaBan() { return { ban: { thang: {}, so: 0, ...banSo() } }; }
// Phần thêm ở phiên bản 15 (phiên 5.2): sổ giữ thành. nha.ban.nhat = [mã kết quả bạn gửi lại, mới nhất trước] (xem docKetQua trong
// js/thanh-ban.js), giu = số lần bạn thua trước thành mình, biHa = số lần bạn hạ được thành mình.
function banSo() { return { nhat: [], giu: 0, biHa: 0 }; }
// Phần thêm ở phiên bản 16 (Đợt 6.4): chuỗi việc dẫn dắt 10 phút đầu (luật ở js/dan-dat.js).
// danDat = { buoc (việc đang làm, đếm từ 0), het (đã xong chuỗi hoặc bỏ qua: mọi cảnh, nút mở hết) }
function nhaDanDat() { return { danDat: { buoc: 0, het: false } }; }
// Phần thêm ở phiên bản 18 (Đợt 8.1): sai thuộc hạ đi làm + no bụng (luật ở js/di-lam.js).
// diLam = { no: { <loại>: { v, luc } } (chưa có = no đầy), chuyen: [{ id, viec, ds, tu, phut }], so (số chuyến đã gửi) }; kho.moi = mồi câu.
function nhaDiLam() { return { diLam: { no: {}, chuyen: [], so: 0 } }; }
// Phần thêm ở phiên bản 20 (mang từ Mini Corner): mã quà đã dùng (16 ký tự đầu của băm, xem js/ma-qua.js) + lúc lưu file sao lưu gần nhất.
function nhaVanChoi() { return { maQua: [], saoLuuLuc: 0 }; }
// Phiên bản 21: Đập sâu ở vườn (js/sau-vuon.js). cho = ô có sâu đang chờ, ke = lúc sâu tới lần sau, dot = số đợt đã đập,
// conLai + tam = đợt đập bỏ dở (thời gian còn lại, điểm đã đập), buBi = Bù Bì đang Trông vườn lúc sâu tới.
function nhaSau() { return { sau: { cho: [], ke: 0, dot: 0, conLai: 0, tam: { con: 0, diem: 0, thuong: 0, xu: 0, moi: 0, qua: 0, me: 0 }, buBi: false } }; }

// Đổi ván cũ lên phiên bản mới. Mỗi lần đổi cấu trúc ván thì thêm một bước ở đây, đừng xoá bước cũ.
// Phần thêm ở phiên bản 22 (Đợt 8.3 câu cá, js/cau.js): sổ câu cá + bật/tắt dùng mồi. Đồ câu được cất ở kho.cau.
function nhaCau() {
  return { cau: { so: {}, moc: 0, lan: 0, moi: true } };
}

// Phần thêm ở phiên bản 23: Việc hôm nay (3 việc nhỏ mỗi ngày + chuỗi ngày) và Sổ sưu tầm (món đã nấu, mốc quà đã nhận).
function nhaNgay() {
  return { viecNgay: { ngay: "", ds: [], doi: 0, du: false }, chuoi: { n: 0, last: "", qua: 0 }, so: { mon: {}, moc: {} } };
}

// Phần thêm ở phiên bản 24 (Đợt 10.1 ghép thuốc kiểu giả kim): các cặp đã thử (khoá "a+b"), lúc xin gợi ý miễn phí gần nhất.
// Thuốc đã tìm ra vẫn là congThuc[id] > 0 (Bùn cũng ghi ở đây).
function nhaGiaKim() {
  return { giaKim: { thu: {}, goiY: 0 } };
}

// Phần thêm ở phiên bản 25 (Đợt 9.2 dàn nhân vật phụ):
//  me   — ngày mẹ gọi gần nhất ("YYYY-MM-DD"), số lần đã gọi (xoay quà)
//  thue — vung: số vùng đã chiếm lúc thanh tra tới lần cuối, ngay: ngày tới lần cuối, dau: dấu biên lai đang gom (0–4), lan: tổng lần nộp
//  ngai — dem: số lần bán cho khách từ lần thách trước, don: { id, het } đơn thách đang mở, cuoi: vừa hết giờ, chờ cười
//  cd   — dem: số chuyến đi làm đã nhận từ yêu sách trước, yeu: yêu sách đang chờ (null), lan: đếm để xoay loại, nghi/vui: mốc giờ
function nhaNVP(soVung = 0) {
  return { nvp: { me: { ngay: "", lan: 0 }, thue: { vung: soVung, ngay: "", dau: 0, lan: 0 }, ngai: { dem: 0, don: null, cuoi: false },
    cd: { dem: 0, yeu: null, lan: 0, nghi: 0, vui: 0 } } };
}

const NANG_CAP = {
  1: (v) => { Object.assign(v.nha, nhaDot1(), { canh: v.nha.canh, ngonNgu: v.nha.ngonNgu }); v.phienBan = 2; return v; },
  2: (v) => { Object.assign(v.nha, nhaDot1b()); v.phienBan = 3; return v; },
  3: (v) => {
    const cu = v.nha.vuon || [];
    Object.assign(v.nha, nhaDot1c());
    cu.forEach((o, i) => { if (i < SO_O_VUON) v.nha.vuon[i] = o; }); // giữ cây đang trồng ở 9 luống Vườn
    v.phienBan = 4; return v;
  },
  4: (v) => { Object.assign(v.nha, nhaDot1d()); v.nha.kho.hat = {}; v.phienBan = 5; return v; },
  5: (v) => { Object.assign(v.nha, nhaAm()); v.phienBan = 6; return v; },
  6: (v) => { Object.assign(v.nha, nhaDot2()); v.phienBan = 7; return v; },
  7: (v) => {
    Object.assign(v.nha, nhaPT());
    // ván đã đánh trận trước khi có cấp: bù KN bằng xu thưởng các trận đã thắng (như thắng lần đầu)
    let kn = 0;
    for (const [vung, g] of Object.entries(v.nha.chiem || {})) for (const t of VUNG_TRAN[vung]?.tran || []) if (g.sao?.[t.id]) kn += t.thuong.xu;
    const p = v.nha.pt;
    p.kn = kn;
    while (p.cap < CAP.toiDa && p.kn >= CAP.canKN(p.cap)) { p.kn -= CAP.canKN(p.cap); p.cap++; p.diemSk++; }
    v.phienBan = 8; return v;
  },
  8: (v) => {
    Object.assign(v.nha, nhaDot3());
    v.thanh ||= {};
    if (!v.thanh.doiHinh?.length) v.thanh.doiHinh = [...QUAN_SAN];
    v.phienBan = 9; return v;
  },
  9: (v) => {
    for (const id in v.nha.th || {}) v.nha.th[id] = { ...thMoi(), ...v.nha.th[id] };
    v.phienBan = 10; return v;
  },
  10: (v) => {
    v.nha.goi = { nb: false, xem: null, ...v.nha.goi };
    v.phienBan = 11; return v;
  },
  11: (v) => {
    Object.assign(v.nha, nhaDot4());
    // ván đã đánh: vùng đã chiếm coi như đã xem thoại mở + kết; vùng đang đánh dở (đã thắng trận nào) coi như đã xem thoại mở
    for (const [vung, g] of Object.entries(v.nha.chiem || {})) {
      if (g.xong) v.nha.truyen.xem["ket-" + vung] = true;
      if (g.xong || Object.keys(g.sao || {}).length) v.nha.truyen.xem["mo-" + vung] = true;
    }
    v.phienBan = 12; return v;
  },
  12: (v) => { Object.assign(v.nha, nhaNoiLoan()); v.phienBan = 13; return v; },
  13: (v) => { Object.assign(v.nha, nhaBan()); v.thanh = { ...thanhThu(), ...v.thanh }; v.phienBan = 14; return v; },
  14: (v) => { v.nha.ban = { ...banSo(), ...v.nha.ban }; v.phienBan = 15; return v; },
  // ván cũ đã chọn phù thủy (đã chơi) coi như xong chuỗi dẫn dắt: không khoá lại cảnh nào. Ván chưa chọn phù thủy thì đi chuỗi từ đầu.
  15: (v) => { v.nha.danDat = { buoc: 0, het: !!v.nha.phuThuy }; v.phienBan = 16; return v; },
  // Phiên bản 17 (Đợt 7, thuộc hạ mới + banner không mất): goi.nb từ true/false (chung cho banner vùng đang mở)
  // thành { <id banner>: true } (mỗi banner một cờ "SSR sau chắc chắn nổi bật"). Cờ cũ đang bật thì gắn cho banner vùng mở gần nhất.
  16: (v) => {
    const g = (v.nha.goi ||= { luot: 0, bh: 0, qua: false, xem: null });
    const cu = g.nb === true;
    g.nb = {};
    if (cu) {
      const bn = ["vung-1", "vung-2", "vung-3", "vung-4", "vung-5"].filter((k) => v.nha.chiem?.[k]?.xong).pop();
      if (bn) g.nb[bn] = true;
    }
    v.phienBan = 17; return v;
  },
  // ván cũ: mọi thuộc hạ no đầy, chưa ai đi làm, chưa có mồi câu
  17: (v) => { Object.assign(v.nha, nhaDiLam()); v.nha.kho = { moi: 0, ...v.nha.kho }; v.phienBan = 18; return v; },
  // Đợt 8.2: kho thêm món ăn đã nấu (kho.mon = { <món>: { t, n } }, t = thường, n = Ngon; "chay" = món cháy).
  // diLam.no[loại].khoai = vừa ăn trúng món khoái (chuyến đi làm kế tiếp thưởng thêm); chuyến mang theo khoai = [loại...].
  18: (v) => { v.nha.kho.mon ||= {}; v.phienBan = 19; return v; },
  // mã quà + sao lưu (mang từ Mini Corner)
  19: (v) => { Object.assign(v.nha, nhaVanChoi()); v.phienBan = 20; return v; },
  // Đập sâu ở vườn: ván cũ chưa có sâu nào, hẹn lần đầu tính từ lúc mở game
  20: (v) => { Object.assign(v.nha, nhaSau()); v.phienBan = 21; return v; },
  // Đợt 8.3 câu cá: sổ câu cá trống, túi đồ câu trống
  21: (v) => { Object.assign(v.nha, nhaCau()); v.nha.kho.cau ||= {}; v.phienBan = 22; return v; },
  // Việc hôm nay + Sổ sưu tầm: món đang có trong kho coi như đã từng nấu (ghi vào sổ), mốc sổ chưa nhận cái nào
  22: (v) => {
    Object.assign(v.nha, nhaNgay());
    for (const [id, o] of Object.entries(v.nha.kho?.mon || {})) if (id !== "chay" && (o.t || o.n)) v.nha.so.mon[id] = true;
    v.phienBan = 23; return v;
  },
  // Đợt 10.1: thuốc nào từng chế đúng coi như đã tìm ra (congThuc giữ nguyên); đang có Bùn thì Bùn cũng tính đã tìm.
  // Sổ trang Thuốc đổi mốc (4/8/13 → 10/20/30/40/50): đã nhận đủ 3 mốc cũ thì coi như đã nhận mốc 10, còn lại tính lại từ đầu.
  23: (v) => {
    Object.assign(v.nha, nhaGiaKim());
    v.nha.congThuc ||= {};
    if (v.nha.kho?.bun > 0) v.nha.congThuc.bun ||= 1;
    const moc = v.nha.so?.moc;
    if (moc?.thuoc) moc.thuoc = moc.thuoc >= 3 ? 1 : 0;
    v.phienBan = 24; return v;
  },
  // Đợt 9.2: vùng đã chiếm từ trước không bắt thanh tra tới từng vùng; ngày tới lần cuối để trống nên ghé tiệm là gặp một lần
  24: (v) => {
    Object.assign(v.nha, nhaNVP(Object.values(v.nha.chiem || {}).filter((x) => x?.xong).length));
    v.phienBan = 25; return v;
  },
};
function nangCap(v) {
  while (v.phienBan < PHIEN_BAN && NANG_CAP[v.phienBan]) v = NANG_CAP[v.phienBan](v);
  return v;
}

// Ngăn chứa trên máy. Bản online sau này viết một ngăn khác có cùng hai hàm doc/ghi.
const nganMay = {
  doc() { try { return JSON.parse(localStorage.getItem(KHOA)); } catch { return null; } },
  ghi(v) { try { localStorage.setItem(KHOA, JSON.stringify(v)); } catch { /* hết chỗ hoặc chế độ riêng tư: chơi tiếp, không lưu */ } },
};

let ngan = nganMay;
let ban = null;

export function moVan() {
  const cu = ngan.doc();
  ban = cu && typeof cu.phienBan === "number" ? nangCap(cu) : banMoi();
  return ban;
}
export const van = () => ban;

// Đổi một phần ván rồi lưu: sua((v) => { v.nha.canh = "lo"; })
export function sua(fn) {
  fn(ban);
  ban.capNhat = Date.now();
  ngan.ghi(ban);
}

// ---------- sao lưu ra file / mở file (cách làm lấy từ Fashionista, repo clair-minicorner) ----------
// App thêm ra màn hình chính trên iPhone/iPad lưu ván riêng với Safari: muốn mang ván qua lại thì lưu file rồi mở file.
export function tenFileSaoLuu(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `hex-and-hustle-sao-luu-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
}
export const chuSaoLuu = (v = ban) => JSON.stringify({ game: "hex-and-hustle", ...v }, null, 1);
// đọc chữ trong file sao lưu: đúng thì trả ván (đã nâng lên phiên bản mới nhất), không thì null.
// File của bản game mới hơn bản đang chạy cũng trả null (mở ra sẽ mất phần mới).
export function docSaoLuu(chu) {
  try {
    const d = JSON.parse(chu);
    if (!d || typeof d !== "object" || (d.game && d.game !== "hex-and-hustle")) return null;
    if (typeof d.phienBan !== "number" || d.phienBan < 1 || d.phienBan > PHIEN_BAN || !d.nha || typeof d.nha !== "object") return null;
    delete d.game;
    d.thanh ||= {};
    return nangCap(d);
  } catch { return null; }
}
// thay cả ván trên máy bằng ván khác (bản sao lưu)
export function thayVan(v) {
  ban = v;
  ban.capNhat = Date.now();
  ngan.ghi(ban);
}
