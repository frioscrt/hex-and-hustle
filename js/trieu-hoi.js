// Banner summon (Đợt 3 phiên 1): gọi thuộc hạ bằng Đá Linh Hồn, đội hình mang vào trận.
// Số là BẢN NHÁP. Ngẫu nhiên đi theo hạt giống (số lượt đã gọi), nên tải lại trang không gọi lại ra kết quả khác.
import { van, sua } from "./luu.js";
import { QUAN, THU_TU_QUAN, DOI_HINH } from "./tran-du-lieu.js";
import { taoNgauNhien } from "./ngau-nhien.js";
import { phat } from "./am-thanh.js";
import { SK_CAP } from "./pt-du-lieu.js";
import { heSoTH } from "./th-du-lieu.js";

export const BANNER = {
  gia1: 100, gia10: 900, // Đá cho 1 lượt / 10 lượt
  tiLe: { SSR: 0.03, SR: 0.22 }, // còn lại là R
  baoHiem: 60, // lượt thứ 60 chưa ra SSR thì chắc chắn SSR
  manh: { R: 5, SR: 10, SSR: 20 }, // gọi trùng thì thành mảnh
  qua: 900, // quà khai trương: đủ một lượt 10
};
export const BAC = ["R", "SR", "SSR"];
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

// Gọi n lượt (1 hoặc 10). Trả về [{ id, bac, moi, manh }] hoặc null nếu thiếu Đá.
export function goi(n) {
  if (!duDa(n)) return null;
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
      const id = r.chon(dsBac(bac));
      const moi = !th[id];
      if (moi) th[id] = { manh: 0, sao: 1, cap: 1, kn: 0 };
      else th[id].manh += BANNER.manh[bac];
      kq.push({ id, bac, moi, manh: moi ? 0 : BANNER.manh[bac] });
    }
  });
  phat(kq.some((x) => x.bac === "SSR") ? "quy" : "mua");
  return kq;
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
