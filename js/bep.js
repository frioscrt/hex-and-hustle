// Đợt 8.2: nấu ăn + cho thuộc hạ ăn. Số nháp ở js/bep-du-lieu.js.
// Ván: nha.kho.mon = { <món>: { t, n } } (t = phần thường, n = phần Ngon; "chay" = món cháy, chỉ t).
//      nha.diLam.no[loại].khoai = vừa ăn món khoái: chuyến đi làm kế tiếp của nó thưởng thêm (di-lam.js chuyển cờ sang chuyến).
import { van, sua } from "./luu.js";
import { noBung, dangDi } from "./di-lam.js";
import { NO } from "./viec-du-lieu.js";
import { soNLCau, truNLCau } from "./cau.js";
import { MON, THU_TU_MON, NL_CAU, CO_CAU, CHAY, PHAN, NGON, KHOAI, KHAU_VI } from "./bep-du-lieu.js";
import { bao, ghiMon } from "./viec-ngay.js";

const kho = () => van().nha.kho;
export const laNLCau = (id) => NL_CAU.includes(id);
// số nguyên liệu đang có (thường + Quý; nguyên liệu câu cá: 8.3 mới có chỗ cất)
export function soNL(id) {
  if (laNLCau(id)) return CO_CAU ? soNLCau(id) : 0;
  const x = kho().nl[id];
  return x ? x.t + x.q : 0;
}
// món cần thứ câu cá mà chưa có câu cá
export const monKhoa = (id) => !CO_CAU && Object.keys(MON[id].cong).some(laNLCau);

const dem = (chao) => chao.reduce((o, id) => ((o[id] = (o[id] || 0) + 1), o), {});
// chảo đang có đúng công thức món nào (null = không ra món nào: nấu thì ra món cháy)
export function timMon(chao) {
  if (!chao.length) return null;
  const d = dem(chao), k = Object.keys(d);
  return THU_TU_MON.find((m) => {
    const c = MON[m].cong, kc = Object.keys(c);
    return kc.length === k.length && kc.every((x) => d[x] === c[x]);
  }) || null;
}
// đủ nguyên liệu để bỏ thêm id vào chảo chưa
export const conNL = (chao, id) => soNL(id) > chao.filter((x) => x === id).length;
export const duNau = (m) => !monKhoa(m) && Object.entries(MON[m].cong).every(([id, n]) => soNL(id) >= n);

// Nấu: trừ nguyên liệu (thường trước, Quý sau), cộng PHAN phần món. kieu = "ngon" | "thuong" | "chay".
// Chảo không ra món nào thì luôn ra món cháy. Trả về { mon, kieu, so } hoặc null nếu thiếu nguyên liệu.
export function nau(chao, kieu) {
  const d = dem(chao);
  if (!chao.length || Object.entries(d).some(([id, n]) => soNL(id) < n)) return null;
  const m = timMon(chao), k = m ? kieu : "chay", id = k === "chay" ? "chay" : m;
  sua((v) => {
    const kh = v.nha.kho;
    for (const [x, n] of Object.entries(d)) {
      if (laNLCau(x)) { truNLCau(kh, x, n); continue; }
      const o = kh.nl[x], bot = Math.min(o.t, n);
      o.t -= bot; o.q -= n - bot;
    }
    const o = ((kh.mon ||= {})[id] ||= { t: 0, n: 0 });
    o[k === "ngon" ? "n" : "t"] += PHAN;
  });
  bao("nau");
  ghiMon(id);
  return { mon: id, kieu: k, so: PHAN };
}

// Món đang có, xếp theo thứ tự món: [{ mon, ngon, so }]
export function dsMon() {
  const ds = [], km = kho().mon || {};
  for (const m of [...THU_TU_MON, "chay"]) {
    const o = km[m];
    if (!o) continue;
    if (o.n) ds.push({ mon: m, ngon: true, so: o.n });
    if (o.t) ds.push({ mon: m, ngon: false, so: o.t });
  }
  return ds;
}
export const khoai = (loai) => KHAU_VI[loai]?.khoai || null;
export const ghet = (loai) => KHAU_VI[loai]?.ghet || null;
export const noMon = (mon, ngon, loai) => Math.round((mon === "chay" ? CHAY.no : MON[mon].no) * (ngon ? NGON : 1) * (mon === khoai(loai) ? KHOAI.nhan : 1));

// Cho một thuộc hạ ăn một phần món. Trả về lý do không ăn ("no" = no căng, "het" = hết món, "di" = đang đi làm) hoặc
// { tang (no bụng tăng thật), khoai, ghet }.
export function choAn(loai, mon, ngon) {
  const o = kho().mon?.[mon];
  if (!o || !o[ngon ? "n" : "t"]) return "het";
  if (dangDi(loai)) return "di";
  const bay = Date.now(), cu = noBung(loai, bay);
  if (cu >= NO.toiDa - 0.5) return "no";
  const la = mon === khoai(loai), moi = Math.min(NO.toiDa, cu + noMon(mon, ngon, loai));
  sua((v) => {
    v.nha.kho.mon[mon][ngon ? "n" : "t"]--;
    const d = (v.nha.diLam ||= { no: {}, chuyen: [], so: 0 }), cuX = d.no[loai];
    d.no[loai] = { v: moi, luc: bay, ...(la || cuX?.khoai ? { khoai: true } : {}) };
  });
  bao("an");
  return { tang: Math.round(moi - cu), khoai: la, ghet: mon === ghet(loai) };
}
export const dangKhoai = (loai) => !!van().nha.diLam?.no?.[loai]?.khoai;
