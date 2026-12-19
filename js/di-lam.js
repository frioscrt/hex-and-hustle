// Đợt 8 phiên 1: sai thuộc hạ đi làm + no bụng. Số nháp ở js/viec-du-lieu.js.
// Ván: nha.diLam = { no: { <loại>: { v, luc, khoai? } } (no bụng lúc luc; chưa có = đầy), chuyen: [{ id, viec, ds, tu, phut }], so (số chuyến đã gửi) }
//      nha.kho.moi = số mồi câu (dùng ở 8.3).
// Tính theo giờ thật như cây: đóng game vẫn chạy. Chuyến hết giờ thì "đã về", chờ bấm nhận (thưởng bốc thăm lúc nhận, theo hạt giống của chuyến).
import { demChuyen, dangNghi, dangVui, CD } from "./nhan-vat-phu.js";
import { van, sua } from "./luu.js";
import { QUAN } from "./tran-du-lieu.js";
import { daCo, saoTH, capTH } from "./trieu-hoi.js";
import { taoNgauNhien } from "./ngau-nhien.js";
import { chotVuon } from "./the-gioi.js";
import { KHOAI } from "./bep-du-lieu.js";
import { NO, THOI_GIAN, MOI_CHUYEN, SO_CHUYEN, VIEC, HOP, THEO_SAO, THEO_CAP, MANH_DA, SO_CAU_CHUNG, CAU_RIENG } from "./viec-du-lieu.js";
import { bao } from "./viec-ngay.js";

const GIO = 3600000, PHUT = 60000;
const dl = () => van().nha.diLam || { no: {}, chuyen: [], so: 0 };
const het = (c) => c.tu + c.phut * PHUT;

// ---------- no bụng ----------
export function noBung(id, bay = Date.now()) {
  const x = dl().no[id];
  if (!x) return NO.toiDa;
  return Math.min(NO.toiDa, x.v + (Math.max(0, bay - x.luc) / GIO) * NO.hoiGio);
}
// giây tới lúc đủ n no bụng (0 = đủ rồi)
export const choNo = (id, n) => { const thieu = n - noBung(id); return thieu <= 0 ? 0 : (thieu / NO.hoiGio) * GIO + Math.max(0, (dl().no[id]?.luc || 0) - Date.now()); };

// ---------- chuyến ----------
export const dsChuyen = () => dl().chuyen;
export const chuyenCua = (id) => dl().chuyen.find((c) => c.ds.includes(id)) || null;
// đang ở ngoài (chưa hết giờ): không vào trận được
export const dangDi = (id, bay = Date.now()) => { const c = chuyenCua(id); return !!c && bay < het(c); };
export const daVe = (c, bay = Date.now()) => bay >= het(c);
export const conLai = (c, bay = Date.now()) => Math.max(0, het(c) - bay);
export const soVe = (bay = Date.now()) => dl().chuyen.filter((c) => daVe(c, bay)).length;
export const moViec = (viec) => { const m = VIEC[viec].mo; return !m || !!van().nha.chiem?.[m]?.xong; };
export const hopViec = (viec, id) => { const h = VIEC[viec].hop; return !!(h.loai?.includes(id) || h.he?.includes(QUAN[id]?.he)); };
export const heSoTH = (viec, id) => (1 + THEO_SAO * (saoTH(id) - 1) + THEO_CAP * (capTH(id) - 1)) * (hopViec(viec, id) ? 1 + HOP : 1);

// Lý do không đi được (null = đi được): chua-co · ban (đang trong chuyến khác, kể cả đã về mà chưa nhận) · doi (không đủ no bụng)
export function lyDoKhongDi(id, k) {
  if (!daCo(id)) return "chua-co";
  if (chuyenCua(id)) return "ban";
  if (noBung(id) < THOI_GIAN[k].no) return "doi";
  return null;
}
// Gửi đi: viec, ds (1–3 loại), k = chỉ số trong THOI_GIAN. Trả về lý do không được hoặc null.
export function guiDi(viec, ds, k) {
  if (!VIEC[viec] || !moViec(viec)) return "khoa";
  if (!ds.length || ds.length > MOI_CHUYEN) return "so";
  if (dl().chuyen.length >= SO_CHUYEN) return "day";
  if (dangNghi()) return "nghi"; // 9.2: cả đội nghỉ theo yêu sách công đoàn
  for (const id of ds) { const ly = lyDoKhongDi(id, k); if (ly) return ly; }
  const tg = THOI_GIAN[k], bay = Date.now();
  sua((v) => {
    const d = (v.nha.diLam ||= { no: {}, chuyen: [], so: 0 });
    const c = { id: d.so + 1, viec, ds: [...ds], tu: bay, phut: tg.phut };
    // 8.2: đứa vừa ăn trúng món khoái mang cờ theo chuyến (thưởng thêm lúc nhận), cờ dùng một lần
    const khoai = ds.filter((id) => d.no[id]?.khoai);
    if (khoai.length) c.khoai = khoai;
    if (dangVui(bay)) c.cd = true; // 9.2: công đoàn đang vui, chuyến này mang về thêm CD.them
    d.so++;
    d.chuyen.push(c);
    // trừ no bụng ngay; đang đi thì không hồi (luc = lúc về)
    for (const id of ds) d.no[id] = { v: Math.max(0, noBung(id, bay) - tg.no), luc: het(c) };
  });
  bao("di");
  return null;
}

// Nhận chuyến đã về: cộng thưởng, trả về { viec, ds, xu, da, moi, nl: { cay: { t, q } }, manh: { loại: n }, daManh, cau: [[loại, khoá câu]] }
export function nhan(idChuyen) {
  const c = dl().chuyen.find((x) => x.id === idChuyen);
  if (!c || !daVe(c)) return null;
  const v = VIEC[c.viec], tg = THOI_GIAN.find((x) => x.phut === c.phut) || THOI_GIAN[0];
  const r = taoNgauNhien(c.tu ^ (c.id * 2654435761));
  const lam = (e) => Math.floor(e) + (r() < e - Math.floor(e) ? 1 : 0);
  const kq = { viec: c.viec, ds: c.ds, phut: c.phut, khoai: c.khoai || [], xu: 0, da: 0, moi: 0, nl: {}, manh: {}, daManh: 0, cau: [] };
  for (const id of c.ds) {
    const m = tg.he * heSoTH(c.viec, id) * (c.khoai?.includes(id) ? 1 + KHOAI.thuong : 1) * (c.cd ? 1 + CD.them : 1);
    kq.xu += lam((v.xu || 0) * m);
    kq.da += lam((v.da || 0) * m);
    kq.moi += lam((v.moi || 0) * m);
    for (let i = lam((v.nl || 0) * m); i > 0; i--) {
      const cay = r.chon(v.tu), x = (kq.nl[cay] ||= { t: 0, q: 0 });
      if (r() < v.quy) x.q++; else x.t++;
    }
    const mn = lam((v.manh || 0) * m);
    if (mn) { if (QUAN[id].bac === "san") kq.daManh += mn * MANH_DA; else kq.manh[id] = mn; }
    kq.cau.push([id, cauBaoCao(c.viec, id, r)]);
  }
  if (c.viec === "trong-vuon") chotVuon(); // tính nốt phần cây lớn nhanh trước khi bỏ chuyến khỏi danh sách
  sua((s) => {
    const n = s.nha;
    n.xu += kq.xu;
    n.da = (n.da || 0) + kq.da + kq.daManh;
    n.kho.moi = (n.kho.moi || 0) + kq.moi;
    for (const [cay, x] of Object.entries(kq.nl)) { const o = (n.kho.nl[cay] ??= { t: 0, q: 0 }); o.t += x.t; o.q += x.q; }
    for (const [id, so] of Object.entries(kq.manh)) if (n.th[id]) n.th[id].manh = (n.th[id].manh || 0) + so;
    n.diLam.chuyen = n.diLam.chuyen.filter((x) => x.id !== idChuyen);
    demChuyen(n); // 9.2: trưởng công đoàn đếm chuyến
  });
  return kq;
}
function cauBaoCao(viec, id, r) {
  const rieng = CAU_RIENG[id] || [];
  const co = rieng.includes(viec) ? `vl.bcr.${id}.${viec}` : rieng.includes("*") ? `vl.bcr.${id}` : null;
  if (co && r() < 0.6) return co;
  return `vl.bc.${viec}.${Math.floor(r() * SO_CAU_CHUNG)}`;
}

// Trông vườn: cây lớn nhanh hơn trong lúc có chuyến Trông vườn đang chạy. Trả về số ms trong [a, b] có người trông (gộp các chuyến chồng nhau).
export function tgTrongVuon(a, b) {
  if (b <= a) return 0;
  const ds = dl().chuyen.filter((c) => c.viec === "trong-vuon").map((c) => [Math.max(a, c.tu), Math.min(b, het(c))]).filter(([x, y]) => y > x).sort((p, q) => p[0] - q[0]);
  let tong = 0, dau = -Infinity, cuoi = -Infinity;
  for (const [x, y] of ds) {
    if (x > cuoi) { if (cuoi > dau) tong += cuoi - dau; dau = x; cuoi = y; } else cuoi = Math.max(cuoi, y);
  }
  if (cuoi > dau) tong += cuoi - dau;
  return tong;
}
export const dangTrongVuon = (bay = Date.now()) => tgTrongVuon(bay - 1, bay) > 0;
export const NHANH_VUON = VIEC["trong-vuon"].vuon;
