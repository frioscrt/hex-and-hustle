// Luật phù thủy (Đợt 2 phiên 3): kinh nghiệm, lên cấp, chỉ số, trang bị, cây skill, lực chiến.
// Ván: nha.pt = { cap, kn, diemSk, sk: { "mua-lua": 1 }, do: { mu: 0 } } (do[id] = bậc nâng; chưa có thì không có khoá).
import { van, sua } from "./luu.js";
import { CAP, CHI_SO_DAU, NHIP_PHEP, moiCap, DO, THU_TU_DO, NANG_TOI_DA, giaNang, SK_CAP, SK_TOI_DA, SK_CHUA_MO, SK_MO_SAN, canCap, LC } from "./pt-du-lieu.js";
import { QUAN, QUAN_SAN, DICH, SKILL } from "./tran-du-lieu.js";
import { phat } from "./am-thanh.js";
import { heSoQuan } from "./trieu-hoi.js";

const pt = () => van().nha.pt;

// ---------- cấp ----------
export const capPT = () => pt().cap;
export const knPT = () => pt().kn;
export const knCan = () => CAP.canKN(pt().cap);
export const diemSk = () => pt().diemSk;
export const quanToiDa = () => CAP.quan(pt().cap);

let khiLenCap = null; // main.js gắn vào để báo "Lên cấp!"
export const datKhiLenCap = (fn) => { khiLenCap = fn; };

// Cộng KN, lên cấp nếu đủ (có thể lên nhiều cấp một lúc). Trả về số cấp vừa lên.
export function themKN(so) {
  so = Math.round(so);
  if (!so || pt().cap >= CAP.toiDa) return 0;
  let len = 0;
  sua((v) => {
    const p = v.nha.pt;
    p.kn += so;
    while (p.cap < CAP.toiDa && p.kn >= CAP.canKN(p.cap)) { p.kn -= CAP.canKN(p.cap); p.cap++; p.diemSk++; len++; }
    if (p.cap >= CAP.toiDa) p.kn = 0;
    v.thanh.lucChien = lucChienTa(v.nha.pt);
  });
  if (len) { phat("don-xong"); khiLenCap?.({ cap: pt().cap, len }); }
  return len;
}

// ---------- chỉ số ----------
// Chỉ số đủ: gốc + theo cấp + đồ đang mặc
export function chiSo(p = pt()) {
  const c = { ...CHI_SO_DAU };
  const them = (o) => { for (const k in o) c[k] += o[k]; };
  them(moiCap(p.cap));
  for (const id of THU_TU_DO) if (p.do[id] != null) them(chiDo(id, p.do[id]));
  return c;
}
export function chiDo(id, bac) {
  const d = DO[id], c = { ...d.chi };
  for (const k in d.them) c[k] = (c[k] || 0) + d.them[k] * bac;
  return c;
}
// số đưa vào trận
export function ptTran(p = pt()) {
  const c = chiSo(p);
  return { mau: c.mau, cong: c.phep, giap: c.giap, nhip: +(NHIP_PHEP * 100 / (100 + c.toc)).toFixed(3) };
}

// ---------- trang bị ----------
export const bacDo = (id) => pt().do[id]; // undefined = chưa mua
export function giaDo(id) {
  const b = bacDo(id);
  if (b == null) return DO[id].gia;
  return b >= NANG_TOI_DA ? null : giaNang(id, b + 1);
}
export function muaDo(id) {
  const gia = giaDo(id), n = van().nha;
  if (gia == null || n.xu < gia) return false;
  sua((v) => {
    v.nha.xu -= gia;
    const p = v.nha.pt;
    p.do[id] = p.do[id] == null ? 0 : p.do[id] + 1;
    v.thanh.lucChien = lucChienTa(p);
  });
  phat("mua");
  return true;
}

// ---------- cây skill ----------
export const capSk = (id, p = pt()) => p.sk[id] || 0;
// lý do không nâng được (null = nâng được)
export function chanSk(id) {
  const k = capSk(id);
  if (SK_CHUA_MO.includes(id)) return "chua-mo";
  if (k >= SK_TOI_DA) return "toi-da";
  if (pt().cap < canCap[k]) return "can-cap";
  if (pt().diemSk < 1) return "het-diem";
  return null;
}
export function hocSk(id) {
  if (chanSk(id)) return false;
  sua((v) => { const p = v.nha.pt; p.sk[id] = (p.sk[id] || 0) + 1; p.diemSk--; });
  phat("mua");
  return true;
}
// Thuốc Hối Hận (công thức bí mật, Đợt 4 phiên 5): uống một lọ thì trả lại mọi điểm skill đã dùng, skill về cấp ban đầu.
export function diemDaDung(p = pt()) {
  let n = 0;
  for (const id in p.sk) n += Math.max(0, (p.sk[id] || 0) - (SK_MO_SAN[id] || 0));
  return n;
}
export function uongHoiHan() {
  const n = diemDaDung();
  if (!n || !(van().nha.kho.thuoc["hoi-han"] > 0)) return 0;
  sua((v) => { const p = v.nha.pt; v.nha.kho.thuoc["hoi-han"]--; p.sk = { ...SK_MO_SAN }; p.diemSk += n; });
  phat("nau-hong");
  return n;
}
// số của skill ở cấp hiện tại (cấp 0 = null)
export function soSk(id, k = capSk(id)) {
  if (!k) return null;
  const m = SK_CAP[id], o = {};
  for (const x in m) o[x] = m[x][k - 1];
  return o;
}
// skill nhánh Chiến đưa vào trận: { id: { cong, giay, cho, he } } chỉ gồm skill đã học
export function skTran(p = pt()) {
  const o = {};
  for (const id in SKILL) {
    const k = capSk(id, p);
    if (k) o[id] = { ...SKILL[id], ...soSk(id, k) };
  }
  return o;
}

// ---------- lực chiến ----------
const lcQuan = (m, k = 1) => (m.mau * LC.mau + (m.cong || m.hoi || 0) * LC.cong) * k;
export function lucChienTa(p = pt()) {
  const c = chiSo(p);
  // trung bình các thuộc hạ trong đội hình đang mang (Đợt 3), đã tính sao + cấp; ván chưa có đội hình thì lấy 3 quân có sẵn
  const doi = (van().thanh?.doiHinh || []).filter((l) => QUAN[l]);
  const ds = doi.length ? doi : QUAN_SAN;
  const tb = ds.reduce((a, l) => a + lcQuan(QUAN[l], heSoQuan(l)), 0) / ds.length;
  return Math.round(c.mau * LC.mau + c.phep * LC.phep + c.giap * LC.giap + c.toc * LC.toc + tb * CAP.quan(p.cap));
}
export function lucChienTran(tran) {
  let s = 0;
  for (const d of tran.dot) for (const [loai, so] of d.ds) s += lcQuan(DICH[loai]) * so;
  return Math.round(s * LC.dich * (tran.manh || 1)); // Tháp Vô Tận: địch mạnh theo tầng
}
