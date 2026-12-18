// Banner summon (Đợt 3 phiên 1): gọi thuộc hạ bằng Đá Linh Hồn, đội hình mang vào trận.
// Số là BẢN NHÁP. Ngẫu nhiên đi theo hạt giống (số lượt đã gọi), nên tải lại trang không gọi lại ra kết quả khác.
import { van, sua } from "./luu.js";
import { QUAN, THU_TU_QUAN, DOI_HINH, VUNG_TRAN } from "./tran-du-lieu.js";
import { taoNgauNhien } from "./ngau-nhien.js";
import { phat } from "./am-thanh.js";
import { SK_CAP } from "./pt-du-lieu.js";
import { heSoTH } from "./th-du-lieu.js";
import { bao } from "./viec-ngay.js";

export const BANNER = {
  gia1: 100, gia10: 900, // Đá cho 1 lượt / 10 lượt
  tiLe: { SSR: 0.03, SR: 0.22 }, // còn lại là R
  baoHiem: 60, // lượt thứ 60 chưa ra SSR thì chắc chắn SSR
  manh: { R: 5, SR: 10, SSR: 20 }, // gọi trùng thì thành mảnh
  qua: 900, // quà khai trương: đủ một lượt 10
};
export const BAC = ["R", "SR", "SSR"];

// Banner giới hạn theo vùng (Đợt 3 phiên 4). Đợt 7 (17/12, Clair thấy banner mất là chán): chiếm xong vùng nào thì banner vùng đó
// MỞ LUÔN, không mất khi chiếm vùng sau. Banner Khai Trương luôn còn.
// Trên banner vùng: tỉ lệ bậc như banner thường, nhưng ra SSR thì `tiLe` phần là SSR nổi bật;
// lỡ ra SSR khác thì lần SSR sau trên CHÍNH banner đó chắc chắn là SSR nổi bật (goi.nb[id banner]). Bảo hiểm 60 lượt dùng chung.
export const BANNER_VUNG = {
  "vung-1": { noiBat: "re-co-thu", tiLe: 0.5 },
  "vung-2": { noiBat: "thuy-than", tiLe: 0.5 },
  "vung-3": { noiBat: "hoang-hau-tro", tiLe: 0.5 },
  "vung-4": { noiBat: "bong-khong-ten", tiLe: 0.5 },
  "vung-5": { noiBat: "thien-su", tiLe: 0.5 },
  "vung-6": { noiBat: "ky-lan", tiLe: 0.5 },
};
// Banner xoay vòng "Ca Trực Hôm Nay" (Đợt 7, số nháp): mở sau khi chiếm vùng 1; mỗi ngày (theo ngày máy) nổi bật một SSR,
// lần lượt theo THU_TU, hết vòng quay lại. Luật nổi bật + chắc chắn như banner vùng (chắc chắn giữ qua ngày, rơi vào người trực hôm đó).
export const BANNER_XOAY = "xoay";
export const XOAY = { tiLe: 0.5, moSau: "vung-1", thuTu: ["rong-cam-do", "ba-dong", "ky-lan", "re-co-thu", "thuy-than", "hoang-hau-tro", "bong-khong-ten", "thien-su"] };
export const BANNER_THUONG = "khai-truong";
// số ngày theo lịch máy (đổi lúc nửa đêm giờ máy), để biết hôm nay ai trực
export const ngayMay = (luc = Date.now()) => { const d = new Date(luc); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
export const xoayNgay = (ngay = ngayMay()) => XOAY.thuTu[((ngay % XOAY.thuTu.length) + XOAY.thuTu.length) % XOAY.thuTu.length];
// banner vùng đã mở (theo thứ tự trong VUNG_TRAN)
export const bannerDaMo = () => Object.keys(VUNG_TRAN).filter((vung) => nha().chiem?.[vung]?.xong && BANNER_VUNG[vung]);
// banner vùng mở gần nhất (null nếu chưa có)
export function bannerVung() { const ds = bannerDaMo(); return ds.length ? ds[ds.length - 1] : null; }
export const coXoay = () => !!nha().chiem?.[XOAY.moSau]?.xong;
// thứ tự nút chọn banner: xoay vòng, banner vùng mới nhất trước, Khai Trương cuối
export const dsBanner = () => [coXoay() ? BANNER_XOAY : null, ...bannerDaMo().reverse(), BANNER_THUONG].filter(Boolean);
// banner có SSR nổi bật: { noiBat, tiLe } hoặc null (Khai Trương)
export function noiBatCua(bn) {
  if (bn === BANNER_XOAY) return coXoay() ? { noiBat: xoayNgay(), tiLe: XOAY.tiLe } : null;
  return bannerDaMo().includes(bn) ? BANNER_VUNG[bn] : null;
}
// banner vùng mới mở mà chưa mở bảng xem lần nào (chấm đỏ trên nút Thuộc hạ)
export const coBannerMoi = () => { const bn = bannerVung(); return !!bn && nha().goi?.xem !== bn; };
export function daXemBanner() {
  const bn = bannerVung();
  if (bn && nha().goi.xem !== bn) sua((v) => { v.nha.goi.xem = bn; });
}
export const chacNoiBat = (bn) => !!nha().goi?.nb?.[bn];
export const dsBac = (b) => THU_TU_QUAN.filter((l) => QUAN[l].bac === b);

const nha = () => van().nha;
export const daCo = (id) => !!nha().th?.[id];
export const manh = (id) => nha().th?.[id]?.manh || 0;
export const conBaoHiem = () => BANNER.baoHiem - (nha().goi?.bh || 0);
export const coQua = () => !nha().goi?.qua;
// skill Giảm Giá Summon (nhánh Buôn): bớt phần trăm giá gọi
export const botGia = () => { const k = nha().pt?.sk?.["giam-gia"] || 0; return k ? SK_CAP["giam-gia"].bot[k - 1] : 0; };
export const giaGoc = (n) => (n === 10 ? BANNER.gia10 : BANNER.gia1 * n);
export const giaGoi = (n) => Math.round(giaGoc(n) * (100 - botGia()) / 100);
export const duDa = (n) => (nha().da || 0) >= giaGoi(n);

export function nhanQua() {
  if (!coQua()) return false;
  sua((v) => { v.nha.goi.qua = true; v.nha.da = (v.nha.da || 0) + BANNER.qua; });
  phat("don-xong");
  return true;
}

// Một lượt: bh = số lượt liền chưa ra SSR tính cả lượt này. chacSR = lượt cuối của 10 lượt chưa ra SR nào.
function bocBac(r, bh, chacSR) {
  if (bh >= BANNER.baoHiem) return "SSR";
  const x = r();
  if (x < BANNER.tiLe.SSR) return "SSR";
  if (x < BANNER.tiLe.SSR + BANNER.tiLe.SR || chacSR) return "SR";
  return "R";
}

// Gọi n lượt (1 hoặc 10) trên banner bn (BANNER_THUONG, BANNER_XOAY hoặc id vùng). Trả về [{ id, bac, moi, manh, noiBat }] hoặc null nếu thiếu Đá.
export function goi(n, bn = BANNER_THUONG) {
  if (!duDa(n)) return null;
  const bv = noiBatCua(bn);
  const kq = [];
  sua((v) => {
    const g = v.nha.goi, th = v.nha.th;
    v.nha.da -= giaGoi(n);
    // hạt giống = số lượt đã gọi trộn với lúc tạo ván: mỗi ván một dãy riêng, tải lại trang không đổi kết quả
    const r = taoNgauNhien((g.luot * 2246822519 + (v.taoLuc % 4294967296) * 374761393 + 3266489917) >>> 0);
    let coSR = false;
    for (let k = 0; k < n; k++) {
      g.luot++; g.bh++;
      const bac = bocBac(r, g.bh, n === 10 && k === n - 1 && !coSR);
      if (bac !== "R") coSR = true;
      if (bac === "SSR") g.bh = 0;
      let id;
      if (bac === "SSR" && bv) {
        // banner vùng: trúng SSR nổi bật theo tiLe, hoặc chắc chắn nếu lần SSR trước lỡ
        g.nb ||= {};
        if (g.nb[bn] || r() < bv.tiLe) { id = bv.noiBat; delete g.nb[bn]; }
        else { id = r.chon(dsBac("SSR").filter((l) => l !== bv.noiBat)); g.nb[bn] = true; }
      } else id = r.chon(dsBac(bac));
      const moi = !th[id];
      if (moi) th[id] = { manh: 0, sao: 1, cap: 1, kn: 0 };
      else th[id].manh += BANNER.manh[bac];
      kq.push({ id, bac, moi, manh: moi ? 0 : BANNER.manh[bac], noiBat: !!bv && id === bv.noiBat });
    }
  });
  bao("goi", n);
  return kq; // tiếng do hoạt cảnh triệu hồi phát
}

// sao, cấp của thuộc hạ đã có; hệ số nhân máu, công, hồi (chưa có thì 1)
export const saoTH = (id) => nha().th?.[id]?.sao || 1;
export const capTH = (id) => nha().th?.[id]?.cap || 1;
export const heSoQuan = (id) => (daCo(id) ? heSoTH(saoTH(id), capTH(id)) : 1);

// ---------- đội hình ----------
export const doiHinh = () => (van().thanh.doiHinh || []).filter((l) => QUAN[l] && daCo(l));
// bấm một thuộc hạ: có trong đội thì bỏ ra (giữ ít nhất 1), chưa có thì thêm nếu còn chỗ. Trả về lý do không được hoặc null.
export function doiQuan(id) {
  if (!daCo(id)) return "chua-co";
  const ds = doiHinh();
  if (ds.includes(id)) {
    if (ds.length <= 1) return "it-nhat";
    sua((v) => { v.thanh.doiHinh = ds.filter((l) => l !== id); });
  } else {
    if (ds.length >= DOI_HINH) return "day";
    sua((v) => { v.thanh.doiHinh = [...ds, id]; });
  }
  return null;
}
