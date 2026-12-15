// Luật thuộc hạ lên sao, lên cấp (Đợt 3 phiên 3). Số ở th-du-lieu.js. Ván: nha.th[id] = { manh, sao, cap, kn }.
import { van, sua } from "./luu.js";
import { QUAN } from "./tran-du-lieu.js";
import { SAO, CAP_TH, heSoTH } from "./th-du-lieu.js";
import { daCo, saoTH, capTH } from "./trieu-hoi.js";
import { lucChienTa } from "./phu-thuy-cap.js";
import { phat } from "./am-thanh.js";

export const THUOC_KN = "kinh-nghiem"; // id Thuốc Kinh Nghiệm trong du-lieu.js

const th = (id) => van().nha.th[id];
export const knTH = (id) => th(id)?.kn || 0;
export const knCanTH = (id) => CAP_TH.canKN(capTH(id));
export const capToiDaTH = (id) => SAO.capToiDa[saoTH(id) - 1];
export const chamTran = (id) => capTH(id) >= capToiDaTH(id); // chạm trần cấp của sao hiện tại

// Chỉ số đủ của một thuộc hạ (sao + cấp đã tính): { mau, cong?, hoi? }
export function chiSoTH(id, sao = saoTH(id), cap = capTH(id)) {
  const q = QUAN[id], k = heSoTH(sao, cap), o = { mau: Math.round(q.mau * k) };
  if (q.cong) o.cong = Math.round(q.cong * k);
  if (q.hoi) o.hoi = Math.round(q.hoi * k);
  return o;
}

// lên cấp trong một bản ghi thuộc hạ (dùng bên trong sua). KN chạm trần thì dồn lại, tối đa đầy thanh.
function lenCapGhi(t) {
  let len = 0;
  const tran = SAO.capToiDa[t.sao - 1];
  while (t.cap < tran && t.kn >= CAP_TH.canKN(t.cap)) { t.kn -= CAP_TH.canKN(t.cap); t.cap++; len++; }
  if (t.cap >= tran) t.kn = Math.min(t.kn, CAP_TH.canKN(t.cap));
  return len;
}
const ghiLC = (v) => { v.thanh.lucChien = lucChienTa(v.nha.pt); };

// Cộng KN cho nhiều thuộc hạ cùng lúc (sau trận). Trả về [{ id, len }] những ai vừa lên cấp.
export function themKNTH(ds, so) {
  so = Math.round(so);
  const ra = [];
  if (!so) return ra;
  sua((v) => {
    for (const id of new Set(ds)) {
      const t = v.nha.th[id];
      if (!t) continue;
      t.kn += so;
      const len = lenCapGhi(t);
      if (len) ra.push({ id, len, cap: t.cap });
    }
    ghiLC(v);
  });
  if (ra.length) phat("don-xong");
  return ra;
}

// ---------- Thuốc Kinh Nghiệm ----------
export const soThuocKN = () => van().nha.kho.thuoc[THUOC_KN] || 0;
// lý do không cho uống được (null = được)
export function chanUong(id) {
  if (!daCo(id)) return "chua-co";
  if (!soThuocKN()) return "het-thuoc";
  if (chamTran(id) && knTH(id) >= knCanTH(id)) return "day";
  return null;
}
// cho uống 1 lọ. Trả về số cấp vừa lên, hoặc null nếu không được.
export function choUong(id) {
  if (chanUong(id)) return null;
  let len = 0;
  sua((v) => {
    v.nha.kho.thuoc[THUOC_KN]--;
    const t = v.nha.th[id];
    t.kn += CAP_TH.thuoc;
    len = lenCapGhi(t);
    ghiLC(v);
  });
  phat(len ? "don-xong" : "mua");
  return len;
}

// ---------- lên sao ----------
// giá lên sao kế: { manh } hoặc { da } (3 quân có sẵn), null nếu đã 5 sao
export function giaSao(id) {
  const s = saoTH(id);
  if (s >= SAO.toiDa) return null;
  const bac = QUAN[id].bac;
  return bac === "san" ? { da: SAO.da[s - 1] } : { manh: SAO.manh[bac][s - 1] };
}
export function chanSao(id) {
  if (!daCo(id)) return "chua-co";
  const g = giaSao(id);
  if (!g) return "toi-da";
  const n = van().nha;
  if (g.manh != null && (th(id).manh || 0) < g.manh) return "thieu-manh";
  if (g.da != null && (n.da || 0) < g.da) return "thieu-da";
  return null;
}
// có thuộc hạ nào đủ mảnh/Đá lên sao không (chấm trên nút Thuộc hạ). Chỉ tính thuộc hạ gọi được: 3 quân có sẵn tốn Đá, không nhắc.
export const coTheLenSao = () => Object.keys(van().nha.th || {}).some((id) => QUAN[id] && QUAN[id].bac !== "san" && !chanSao(id));
// lên 1 sao. Trả về số cấp tự lên thêm nhờ KN dồn (0 trở lên), hoặc null nếu không được.
export function lenSao(id) {
  if (chanSao(id)) return null;
  const g = giaSao(id);
  let len = 0;
  sua((v) => {
    const t = v.nha.th[id];
    if (g.manh != null) t.manh -= g.manh;
    else v.nha.da -= g.da;
    t.sao++;
    len = lenCapGhi(t);
    ghiLC(v);
  });
  phat("quy");
  return len;
}
