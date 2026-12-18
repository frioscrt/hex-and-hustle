// Đợt 8.3: luật câu cá (số nháp ở js/cau-du-lieu.js). Ngẫu nhiên ở đây không phải trận đánh nên mặc định Math.random,
// hàm nào bốc thăm cũng nhận rnd riêng để máy kiểm dùng hạt giống.
// Ván: nha.cau = { so: { <id>: { n, cm } } (sổ: đã câu mấy lần, kỷ lục cỡ), moc (số mốc sổ đã nhận quà), lan (tổng số lần câu được), moi (bật dùng mồi) }
//      nha.kho.cau = { <id>: số } (cá + đồ linh tinh giữ được; nấu ăn và bán ở Túi)
import { van, sua } from "./luu.js";
import { CA, THU_TU_CA, NHOM_W, CAU, MOC } from "./cau-du-lieu.js";
import { bao } from "./viec-ngay.js";

const nha = () => van().nha;
export const laDem = (d = new Date()) => d.getHours() >= CAU.dem[0] || d.getHours() < CAU.dem[1];

// ---------- mồi ----------
export const soMoi = () => nha().kho.moi || 0;
export const batMoi = () => nha().cau?.moi !== false;
export const dungMoi = () => batMoi() && soMoi() > 0;
export function doiMoi() { sua((v) => { v.nha.cau.moi = !batMoi(); }); }
// cá cắn câu thì ăn mất mồi (nếu đang dùng). Trả true nếu có mồi.
export function anMoi() {
  if (!dungMoi()) return false;
  sua((v) => { v.nha.kho.moi--; });
  return true;
}
export function muaMoi() {
  if (nha().xu < CAU.giaMoi) return false;
  sua((v) => { v.nha.xu -= CAU.giaMoi; v.nha.kho.moi = (v.nha.kho.moi || 0) + 1; });
  return true;
}

// ---------- bốc thứ cắn câu ----------
function chon(w, rnd) {
  let tong = 0;
  for (const k in w) tong += w[k];
  let x = rnd() * tong;
  for (const k in w) { x -= w[k]; if (x < 0) return k; }
  return Object.keys(w).pop();
}
// moi: có mồi · xa: quăng xa · dem: đang là đêm
export function boc({ moi = false, xa = false, dem = laDem() } = {}, rnd = Math.random) {
  const w = { ...(moi ? NHOM_W.moi : NHOM_W.tron) };
  if (xa) { w.la *= CAU.xa; w.vua *= CAU.xa; }
  const nhom = chon(w, rnd);
  const ds = THU_TU_CA.filter((id) => CA[id].nhom === nhom && (dem || !CA[id].dem));
  return chon(Object.fromEntries(ds.map((id) => [id, CA[id].w])), rnd);
}

// ---------- câu được ----------
// Ghi sổ, cất túi, cộng xu (túi vàng). Trả { id, cm, xu, thu (khoá chữ thư tình), moi (loài mới), kyLuc, qua (quà mốc sổ) }
export function nhan(id, rnd = Math.random) {
  const c = CA[id], kq = { id };
  if (c.cm) kq.cm = Math.round(c.cm[0] + (c.cm[1] - c.cm[0]) * Math.pow(rnd(), 1.6));
  if (c.xu) kq.xu = Math.round(c.xu[0] + (c.xu[1] - c.xu[0]) * rnd());
  if (c.thu) kq.thu = "cau.thu." + (1 + Math.floor(rnd() * CAU.soThu));
  const cu = nha().cau.so[id];
  kq.moi = !cu;
  kq.kyLuc = !!(cu && kq.cm && kq.cm > (cu.cm || 0));
  sua((v) => {
    const s = (v.nha.cau.so[id] ||= { n: 0, cm: 0 });
    s.n++;
    if (kq.cm && kq.cm > s.cm) s.cm = kq.cm;
    v.nha.cau.lan = (v.nha.cau.lan || 0) + 1;
    if (kq.xu) v.nha.xu += kq.xu;
    if (c.giu) v.nha.kho.cau[id] = (v.nha.kho.cau[id] || 0) + 1;
  });
  kq.qua = nhanMoc();
  bao("cau");
  return kq;
}
export const soLoai = () => Object.keys(nha().cau?.so || {}).filter((id) => CA[id]).length;
export const daCau = (id) => nha().cau?.so?.[id] || null;
// đủ mốc sổ: cộng quà, trả tổng quà vừa nhận (hoặc null)
function nhanMoc() {
  const n = soLoai(), da = nha().cau.moc || 0, ds = [];
  for (let i = da; i < MOC.length && n >= MOC[i].loai; i++) ds.push(MOC[i]);
  if (!ds.length) return null;
  const tong = { loai: ds[ds.length - 1].loai, xu: 0, da: 0, moi: 0 };
  for (const m of ds) { tong.xu += m.xu; tong.da += m.da; tong.moi += m.moi; }
  sua((v) => {
    v.nha.cau.moc = da + ds.length;
    v.nha.xu += tong.xu;
    v.nha.da = (v.nha.da || 0) + tong.da;
    v.nha.kho.moi = (v.nha.kho.moi || 0) + tong.moi;
  });
  return tong;
}

// ---------- túi: bán ----------
export const soCau = (id) => nha().kho.cau?.[id] || 0;
export function ban(id) {
  if (!soCau(id) || !CA[id].gia) return false;
  sua((v) => { v.nha.kho.cau[id]--; v.nha.xu += CA[id].gia; });
  return true;
}

// ---------- nấu ăn (js/bep.js) ----------
// Nguyên liệu "ca" = mọi loại cá giữ được (dùng cá rẻ trước), "cua" = Cua Ma, "ung" = Ủng Rách
export const CA_NAU = THU_TU_CA.filter((id) => CA[id].nau === "ca").sort((a, b) => CA[a].gia - CA[b].gia);
const dsNL = (nl) => (nl === "ca" ? CA_NAU : THU_TU_CA.filter((id) => CA[id].nau === nl));
export const soNLCau = (nl) => dsNL(nl).reduce((s, id) => s + soCau(id), 0);
// trừ n nguyên liệu câu: gọi bên trong sua((v) => ...) với kho = v.nha.kho
export function truNLCau(kho, nl, n) {
  for (const id of dsNL(nl)) {
    const bot = Math.min(n, kho.cau[id] || 0);
    if (bot) kho.cau[id] -= bot;
    n -= bot;
    if (!n) break;
  }
}
