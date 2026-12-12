// Cửa duy nhất để đọc/ghi dữ liệu của game.
// Hôm nay cửa này lưu trên máy (localStorage). Sau này đổi sang máy chủ online thì chỉ thay "ngăn chứa" ở dưới,
// phần còn lại của game không đổi.
//
// Ván lưu có số phiên bản và chia hai phần:
//   nha   : thứ chỉ mình mình thấy (cảnh đang đứng, ngôn ngữ, sau này: vườn, lò, kho, tiền)
//   thanh : "thành của tớ" (đội hình thủ, lực chiến) — phần bạn bè sẽ đánh vào ở bản online
export const PHIEN_BAN = 1;
const KHOA = "hex-and-hustle:ban-luu";

function banMoi() {
  const bay = Date.now();
  return {
    phienBan: PHIEN_BAN,
    taoLuc: bay,
    capNhat: bay,
    nha: { canh: "vuon", ngonNgu: null },
    thanh: { doiHinh: [], lucChien: 0 },
  };
}

// Đổi ván cũ lên phiên bản mới. Mỗi lần đổi cấu trúc ván thì thêm một bước ở đây, đừng xoá bước cũ.
const NANG_CAP = {
  // 1: (v) => { ...; v.phienBan = 2; return v; },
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
