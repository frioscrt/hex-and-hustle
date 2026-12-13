// Cửa duy nhất để đọc/ghi dữ liệu của game.
// Hôm nay cửa này lưu trên máy (localStorage). Sau này đổi sang máy chủ online thì chỉ thay "ngăn chứa" ở dưới,
// phần còn lại của game không đổi.
//
// Ván lưu có số phiên bản và chia hai phần:
//   nha   : thứ chỉ mình mình thấy (cảnh đang đứng, ngôn ngữ, sau này: vườn, lò, kho, tiền)
//   thanh : "thành của tớ" (đội hình thủ, lực chiến) — phần bạn bè sẽ đánh vào ở bản online
export const PHIEN_BAN = 3;
const KHOA = "hex-and-hustle:ban-luu";

function banMoi() {
  const bay = Date.now();
  return {
    phienBan: PHIEN_BAN,
    taoLuc: bay,
    capNhat: bay,
    nha: { canh: "vuon", ngonNgu: null, ...nhaDot1(), ...nhaDot1b() },
    thanh: { doiHinh: [], lucChien: 0 },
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
    kho: { nl: {}, thuoc: {}, bun: 0 }, // nl: { nam: { t: 3, q: 1 } } (t = thường, q = Quý)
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

// Đổi ván cũ lên phiên bản mới. Mỗi lần đổi cấu trúc ván thì thêm một bước ở đây, đừng xoá bước cũ.
const NANG_CAP = {
  1: (v) => { Object.assign(v.nha, nhaDot1(), { canh: v.nha.canh, ngonNgu: v.nha.ngonNgu }); v.phienBan = 2; return v; },
  2: (v) => { Object.assign(v.nha, nhaDot1b()); v.phienBan = 3; return v; },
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
