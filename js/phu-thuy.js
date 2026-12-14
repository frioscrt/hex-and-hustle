// Phù thủy người chơi: ảnh cắt từ tờ ChatGPT (hinh/phu-thuy/<tên>/). Cử động = đổi khung ảnh.
//   dung  : idle1 ↔ idle2 (thở), thỉnh thoảng blink (chớp mắt)
//   khuay : stir1 ↔ stir2       dua: hand (đưa thuốc)       no: exploded (nổ lò)       tuoi: water1 ↔ water2
//   phep  : cast (bắn phép trong trận)   dau: hurt (trúng đòn)   nem: throw (ném thuốc)
import { veHinh, boHinh } from "./hinh.js";

export const PHU_THUY = ["nu-tre", "nu-trung-nien", "nu-gia", "nam-tre", "nam-trung-nien", "nam-gia"];
export const CO = 1.15; // phóng so với tờ gốc, khớp bản ghép thử Clair đã duyệt
export const KHUNG_DUNG = ["idle1", "idle2", "blink", "stir1", "stir2", "hand", "exploded", "water1", "water2", "cast", "hurt", "throw"];

function khungLuc(kieu, t) {
  if (kieu === "khuay") return Math.floor(t / 380) % 2 ? "stir2" : "stir1";
  if (kieu === "dua") return "hand";
  if (kieu === "tuoi") return Math.floor(t / 300) % 2 ? "water2" : "water1";
  if (kieu === "no") return "exploded";
  if (kieu === "phep") return "cast";
  if (kieu === "dau") return "hurt";
  if (kieu === "nem") return "throw";
  if (t % 3600 < 150) return "blink";
  return t % 1800 < 1050 ? "idle1" : "idle2";
}

// Vẽ phù thủy, chân ở (x, y). Trả về hộp đã vẽ (để bấm).
export function vePhuThuy(g, x, y, t, kieu = "dung", ten = "nu-tre", s = CO) {
  return veHinh(g, "phu-thuy/" + ten, khungLuc(kieu, t), x, y, s);
}
export const nhomPhuThuy = (ten) => ["phu-thuy/" + ten, KHUNG_DUNG];
export const taiPhuThuy = (ten) => boHinh("phu-thuy/" + ten);
