// Đánh thành bạn qua mã (Cách 1 trong tài liệu thiết kế, sau Đợt 4).
// Thành = thuộc hạ của mình xếp thành 3 đợt (giữ sao + cấp), phù thủy mình là trùm cuối.
// "Xuất thành" ra một dòng mã; bạn dán mã vào là đánh thành đó, máy tự điều khiển phe thủ (thuộc hạ đi từ phải sang như địch).
// Số là BẢN NHÁP. Ván: thanh.id, thanh.thu.dot, nha.ban (xem luu.js phiên bản 14).
import { van, sua } from "./luu.js";
import { QUAN, DICH, DAN_QUAN, DOI_HINH, CHIEU, SKILL, THU_TU_SKILL } from "./tran-du-lieu.js";
import { SK_CAP, SK_TOI_DA } from "./pt-du-lieu.js";
import { heSoTH } from "./th-du-lieu.js";
import { daCo, saoTH, capTH, doiHinh } from "./trieu-hoi.js";
import { ptTran, lucChienTran, themKN, capSk, lucChienTa } from "./phu-thuy-cap.js";
import { PHU_THUY } from "./phu-thuy.js";
import { daChiem } from "./chiem.js";

export const THANH = {
  soDot: 3,
  diemDot: [8, 8, 10], // điểm (giá thẻ thuộc hạ) mỗi đợt được xếp: cả thành cỡ 8–10 con, ngang số quân phe đánh được thả
  dot: { sau: [3, 16, 18], cach: 2.5 }, // giây trước mỗi đợt, giây giữa hai con trong đợt
  mau: 0.8, cong: 1.0, // thuộc hạ đi đánh: máu x0.8 (rời sân nhà, không ai che), đánh như số gốc
  hoTroCong: 0.4, // thuộc hạ hỗ trợ đi đánh: đánh gần bằng 40% sức hồi
  toc: { chan: 0.24, xa: 0.3, vung: 0.26, "ho-tro": 0.28 }, // ô mỗi giây
  pt: { mau: 5, cong: 1.5, toc: 0.14, tam: 3, cao: 200 }, // phù thủy làm trùm: máu x5, đánh x1.5, bắn phép xa 3 ô
  thuong: { xu: 200, da: 40, quy: 1 }, // thắng thành bạn lần đầu (hoặc khi thành đó mạnh hơn lần trước)
  lai: { xu: 20 }, // đánh lại thành đã hạ
  mo: "vung-1", // mở sau khi chiếm vùng này
  // Phiên 5.2. Phù thủy trùm dùng skill nhánh Chiến chủ thành đã học (số theo cấp skill như khi chủ thành tự dùng):
  //   ra sân `dau` phần thời gian hồi thì thi lần đầu; nhắm ô 3×3 đông quân ta nhất, báo trước `bao` giây;
  //   Xiềng Gai trên quân ta = không đánh được `xieng` phần số giây (quân ta đứng yên sẵn, trói chân thì vô nghĩa)
  sk: { dau: 0.35, bao: 1.3, xieng: 0.6 },
  nhatKy: 20, // sổ giữ thành giữ tối đa bấy nhiêu mã kết quả
};

const nha = () => van().nha;
export const moThanhBan = () => daChiem(THANH.mo);

// ---------- xếp thành ----------
export const diemCua = (ds) => ds.reduce((a, l) => a + (QUAN[l]?.gia || 0), 0);
// thành đang xếp: chưa xếp thì lấy đội hình chia đều 3 đợt (bỏ bớt cho vừa điểm)
export function dotThu() {
  const luu = van().thanh.thu?.dot;
  if (luu) return luu.map((ds) => ds.filter((l) => QUAN[l] && daCo(l)));
  const doi = doiHinh().slice(0, DOI_HINH), dot = [[], [], []];
  doi.forEach((l, i) => { const k = Math.min(2, Math.floor((i * 3) / doi.length)); dot[k].push(l); });
  // thêm cho đầy: lặp lại đội hình theo vòng tới khi hết điểm
  dot.forEach((ds, k) => { for (let i = 0; ds.length && i < 12; i++) { const l = doi[(i + k) % doi.length]; if (diemCua(ds) + QUAN[l].gia <= THANH.diemDot[k]) ds.push(l); } });
  return dot.map((ds, k) => { while (diemCua(ds) > THANH.diemDot[k]) ds.pop(); return ds; });
}
const luuDot = (dot) => sua((v) => { v.thanh.thu = { dot }; });
// thêm một thuộc hạ vào đợt k. Trả về lý do không được hoặc null.
export function themVaoDot(k, loai) {
  if (!daCo(loai)) return "chua-co";
  const dot = dotThu();
  if (diemCua(dot[k]) + QUAN[loai].gia > THANH.diemDot[k]) return "het-diem";
  dot[k].push(loai); luuDot(dot); return null;
}
export function boKhoiDot(k, i) {
  const dot = dotThu();
  dot[k].splice(i, 1); luuDot(dot);
}
export const coQuanThu = () => dotThu().some((ds) => ds.length);

// ---------- mã ----------
// Mã: "HH1." + JSON (UTF-8, base64url) + "." + tổng kiểm. Dán kèm chữ khác hay bị xuống dòng vẫn đọc được.
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const tuB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
function tongKiem(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
export function xuatMa() {
  const v = van(), n = v.nha, p = ptTran(), dot = dotThu();
  const q = {};
  for (const ds of dot) for (const l of ds) q[l] = [saoTH(l), capTH(l)];
  const sk = {};
  for (const id of THU_TU_SKILL) if (capSk(id)) sk[id] = capSk(id);
  const o = { v: 1, id: v.thanh.id, t: n.tenPT || "", h: n.phuThuy || "nu-tre", c: n.pt?.cap || 1, p: [p.mau, p.cong, p.nhip], q, d: dot, s: sk };
  const tai = b64(JSON.stringify(o));
  return `HH1.${tai}.${tongKiem(tai)}`;
}
const so = (x, a, b, md) => (typeof x === "number" && isFinite(x) ? Math.min(b, Math.max(a, x)) : md);
// Đọc mã dán vào. Trả về thành đã kiểm (mọi số đã kẹp trong giới hạn) hoặc null nếu mã hỏng.
export function docMa(chuoi) {
  const m = String(chuoi || "").replace(/\s+/g, "").match(/HH1\.([A-Za-z0-9_-]+)\.([a-z0-9]+)/);
  if (!m || tongKiem(m[1]) !== m[2]) return null;
  let o;
  try { o = JSON.parse(tuB64(m[1])); } catch { return null; }
  if (!o || o.v !== 1 || !Array.isArray(o.d) || typeof o.q !== "object") return null;
  const q = {};
  for (const [l, sc] of Object.entries(o.q)) if (QUAN[l] && Array.isArray(sc)) q[l] = [Math.round(so(sc[0], 1, 5, 1)), Math.round(so(sc[1], 1, 30, 1))];
  const d = [0, 1, 2].map((k) => {
    const ds = (Array.isArray(o.d[k]) ? o.d[k] : []).filter((l) => q[l]);
    while (diemCua(ds) > THANH.diemDot[k]) ds.pop();
    return ds;
  });
  const p = Array.isArray(o.p) ? o.p : [];
  // skill của phù thủy trùm (mã phiên 5.1 chưa có: coi như cấp 1 cả ba, ai cũng có sẵn)
  const sk = {};
  for (const id of THU_TU_SKILL) {
    const k = o.s && typeof o.s === "object" ? o.s[id] : 1;
    if (k) sk[id] = Math.round(so(k, 1, SK_TOI_DA, 1));
  }
  return {
    id: String(o.id || "").slice(0, 16), ten: String(o.t || "").slice(0, 16), hinh: PHU_THUY.includes(o.h) ? o.h : "nu-tre",
    cap: Math.round(so(o.c, 1, 99, 1)), pt: { mau: so(p[0], 100, 5000, 300), cong: so(p[1], 5, 500, 18), nhip: so(p[2], 0.3, 5, 1.8) }, q, d, sk,
  };
}
export const laCuaTa = (th) => th.id === van().thanh.id;

// ---------- trận ----------
// Đăng ký địch cho thành này vào DICH: "ban-<loại>" (thuộc hạ đi đánh), "ban-pt" (phù thủy trùm).
// Cảnh trận đọc `quan` / `pt` để vẽ bằng hình thuộc hạ / phù thủy lật sang trái.
function dangKy(th) {
  for (const k of Object.keys(DICH)) if (k.startsWith("ban-")) delete DICH[k];
  for (const [l, [sao, cap]] of Object.entries(th.q)) {
    const q = QUAN[l], k = heSoTH(sao, cap);
    const d = { he: q.he, mau: Math.round(q.mau * k * THANH.mau), cong: +((q.cong || q.hoi * THANH.hoTroCong) * k * THANH.cong).toFixed(1), nhip: q.nhip, toc: THANH.toc[q.vai], cao: q.cao, quan: l, sao };
    if (q.vai === "xa") Object.assign(d, { tam: 3, dan: DAN_QUAN[l] || "cau-lua" });
    // Cô Băng: mảnh băng làm quân ta đánh chậm (nhịp chia cho `cham`)
    if (l === "co-bang") Object.assign(d, { cham: +(1 / CHIEU["co-bang"].cham).toFixed(2), chamGiay: CHIEU["co-bang"].giay });
    else if (q.vai === "vung") Object.assign(d, { tam: q.tam, vungQ: true });
    else if (q.vai === "ho-tro") Object.assign(d, { hoi: Math.round(q.hoi * k), hoiNhip: q.nhip, hoiTam: 2 });
    DICH["ban-" + l] = d;
  }
  const P = THANH.pt;
  const skPT = {};
  for (const [id, k] of Object.entries(th.sk || {})) {
    const so = Object.fromEntries(Object.entries(SK_CAP[id]).map(([x, ds]) => [x, ds[k - 1]]));
    skPT[id] = { ...SKILL[id], ...so, dau: so.cho * THANH.sk.dau, bao: THANH.sk.bao };
    if (id === "xieng-gai") skPT[id].giay = +(so.giay * THANH.sk.xieng).toFixed(2);
  }
  DICH["ban-pt"] = { he: "toi", mau: Math.round(th.pt.mau * P.mau), cong: Math.round(th.pt.cong * P.cong), nhip: th.pt.nhip, toc: P.toc, tam: P.tam, cao: P.cao, trum: true, pt: th.hinh, dan: "phep-dich", skPT };
}
export function tranBan(th) {
  dangKy(th);
  const dot = [];
  th.d.forEach((ds, k) => {
    const dem = {};
    for (const l of ds) dem["ban-" + l] = (dem["ban-" + l] || 0) + 1;
    const dd = Object.entries(dem);
    if (k === THANH.soDot - 1) dd.push(["ban-pt", 1]);
    if (dd.length) dot.push({ sau: dot.length ? THANH.dot.sau[k] : THANH.dot.sau[0], ds: dd, cach: THANH.dot.cach });
  });
  const t = { id: "ban", trum: true, ten: th.ten, cuaTa: laCuaTa(th), thanhId: th.id, dot, soDotThu: th.d.filter((ds) => ds.length).length };
  t.lc = lucChienTran(t);
  return t;
}
// thưởng: lần đầu hạ thành này (hoặc thành đó mạnh hơn lần hạ trước) đủ thưởng; đánh lại ít; thành của chính mình không thưởng
export function thuongBan(t) {
  if (t.cuaTa) return null;
  const truoc = nha().ban?.thang?.[t.thanhId] || 0;
  return t.lc > truoc ? { ...THANH.thuong, dau: true } : { xu: THANH.lai.xu, da: 0, quy: 0, dau: false };
}
export function thangBan(t, r, no = 0) {
  const th = thuongBan(t) || { xu: 0, da: 0, quy: 0, dau: false };
  const kq = { xu: th.xu, da: th.da, quy: [], dau: th.dau, chiemVung: false, kn: th.xu, no, cuaTa: t.cuaTa };
  const kho = ["nam", "co", "rong", "gai", "ot", "sen"];
  for (let k = 0; k < th.quy; k++) kq.quy.push(r.chon(kho));
  sua((v) => {
    const n = v.nha;
    n.ban ||= { thang: {}, so: 0 };
    n.ban.so++;
    if (!t.cuaTa) n.ban.thang[t.thanhId] = Math.max(n.ban.thang[t.thanhId] || 0, t.lc);
    n.xu += kq.xu + no; n.da = (n.da || 0) + kq.da;
    for (const id of kq.quy) { const x = (n.kho.nl[id] ||= { t: 0, q: 0 }); x.q++; }
  });
  kq.lenCap = themKN(kq.kn);
  return kq;
}

// thành bạn đang đánh (giữ trong lúc chơi để "Đánh lại")
let dangDanh = null;
export const datThanhDanh = (th) => { dangDanh = th; };
export const thanhDanh = () => dangDanh;

// ---------- mã kết quả (phiên 5.2) ----------
// Đánh xong thành bạn thì có một dòng "HK1." gửi lại cho chủ thành. Chủ thành dán vào ô dán mã: ghi vào sổ giữ thành.
// Không có thưởng khi nhận (tự làm mã giả cũng chẳng được gì), chỉ để khoe / để biết thành mình trụ thế nào.
// s = trạng thái trận lúc kết thúc (tran-may.js)
export function maKetQua(s) {
  const t = s.tran, v = van(), n = v.nha;
  const pt = s.dich.find((d) => d.loai === "ban-pt");
  const o = {
    v: 1, th: t.thanhId, t: n.tenPT || "", h: n.phuThuy || "nu-tre", c: n.pt?.cap || 1, lc: lucChienTa(),
    w: s.pha === "thang" ? 1 : 0, sao: s.pha === "thang" ? (s.soChet === 0 ? 3 : s.soChet <= 2 ? 2 : 1) : 0,
    dot: dotDaVao(s), tong: t.dot.length,
    pt: pt ? Math.round((100 * Math.max(0, pt.mau)) / pt.mauMax) : 100, g: Math.round(s.t), het: s.hetGio ? 1 : 0,
    n: Date.now().toString(36), // để nhận ra mã dán hai lần
  };
  const tai = b64(JSON.stringify(o));
  return `HK1.${tai}.${tongKiem(tai)}`;
}
// đợt xa nhất đã ra sân (1, 2, 3)
const dotDaVao = (s) => (s.iLich ? s.lich[s.iLich - 1].dot + 1 : 1);
// đọc mã kết quả: { ...kết quả } | null nếu hỏng
export function docKetQua(chuoi) {
  const m = String(chuoi || "").replace(/\s+/g, "").match(/HK1\.([A-Za-z0-9_-]+)\.([a-z0-9]+)/);
  if (!m || tongKiem(m[1]) !== m[2]) return null;
  let o;
  try { o = JSON.parse(tuB64(m[1])); } catch { return null; }
  if (!o || o.v !== 1 || typeof o.th !== "string") return null;
  return {
    th: o.th.slice(0, 16), ten: String(o.t || "").slice(0, 16), hinh: PHU_THUY.includes(o.h) ? o.h : "nu-tre", cap: Math.round(so(o.c, 1, 99, 1)),
    lc: Math.round(so(o.lc, 0, 1e7, 0)), thang: o.w === 1, sao: Math.round(so(o.sao, 0, 3, 0)), dot: Math.round(so(o.dot, 1, 3, 1)), tong: Math.round(so(o.tong, 1, 3, 3)),
    pt: Math.round(so(o.pt, 0, 100, 100)), giay: Math.round(so(o.g, 0, 9999, 0)), hetGio: o.het === 1, n: String(o.n || "").slice(0, 12),
  };
}
export const laMaKetQua = (chuoi) => /HK1\./.test(String(chuoi || "").replace(/\s+/g, ""));
// ghi mã kết quả vào sổ. Trả về "moi" | "trung" (đã dán rồi) | "khac" (thành người khác)
export function nhanKetQua(kq) {
  if (kq.th !== van().thanh.id) return "khac";
  let ra = "moi";
  sua((v) => {
    const b = v.nha.ban;
    b.nhat ||= [];
    if (b.nhat.some((x) => x.n === kq.n && x.ten === kq.ten)) { ra = "trung"; return; }
    b.nhat.unshift({ ...kq, luc: Date.now() });
    b.nhat.length = Math.min(b.nhat.length, THANH.nhatKy);
    if (kq.thang) b.biHa = (b.biHa || 0) + 1; else b.giu = (b.giu || 0) + 1;
  });
  return ra;
}
export const soGiuThanh = () => { const b = nha().ban || {}; return { nhat: b.nhat || [], giu: b.giu || 0, biHa: b.biHa || 0 }; };
