// Việc hôm nay (Quạ Mỹ giao 3 việc nhỏ mỗi ngày, có thưởng, chuỗi ngày) + Sổ sưu tầm (thuốc, món, thuộc hạ, cá).
// Chỉ có luật + ván, không đụng màn hình (bảng ở js/bang-so.js). Số nháp ở js/ngay-du-lieu.js.
//
// Ván lưu (phiên bản 23):
//   nha.viecNgay = { ngay: "2026-12-18", ds: [{ id, n (đã làm), nhan (đã nhận thưởng) }], doi (số lần đã đổi), du (đã nhận quà đủ 3) }
//   nha.chuoi    = { n (số ngày đã xong cả 3 việc), last (ngày gần nhất được tính), qua (số quà lớn đã nhận) }
//   nha.so       = { mon: { <món>: true } (món đã từng nấu), moc: { thuoc, mon, th } (số mốc đã nhận mỗi trang) }
// Ngày theo giờ máy, qua 0h là ngày mới. Việc chỉ giao khi đã xong (hoặc bỏ qua) chuỗi dẫn dắt mở đầu.
import { van, sua } from "./luu.js";
import { taoNgauNhien } from "./ngau-nhien.js";
import { VIEC_NGAY, THU_TU_VIEC_NGAY, NGAY, MOC_SO } from "./ngay-du-lieu.js";
import { THU_TU_TIM } from "./gia-kim-du-lieu.js";
import { THU_TU_MON } from "./bep-du-lieu.js";
import { THU_TU_QUAN } from "./tran-du-lieu.js";
import { THU_TU_CA } from "./cau-du-lieu.js";

const nha = () => van().nha;
export const ngayCua = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const homQua = (d = new Date()) => ngayCua(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
export const coViecNgay = () => !!nha().phuThuy && !!nha().danDat?.het;

// việc giao được lúc này (lượt quay chỉ khi đang đủ Đá)
const giaoDuoc = (id) => !VIEC_NGAY[id].canDa || (nha().da || 0) >= VIEC_NGAY[id].canDa;

// Danh sách việc hôm nay (tạo mới nếu sang ngày). Bốc theo hạt giống = ngày + lúc tạo ván: mở lại game cùng ngày ra đúng việc cũ.
export function homNay(d = new Date()) {
  const ngay = ngayCua(d);
  const vn = nha().viecNgay;
  if (vn?.ngay === ngay) return vn;
  const r = taoNgauNhien((Number(ngay.replace(/-/g, "")) * 2654435761 + (van().taoLuc % 4294967296)) >>> 0);
  const con = THU_TU_VIEC_NGAY.filter(giaoDuoc), ds = [];
  for (let k = 0; k < NGAY.so && con.length; k++) ds.push({ id: con.splice(Math.floor(r() * con.length), 1)[0], n: 0, nhan: false });
  sua((v) => { v.nha.viecNgay = { ngay, ds, doi: 0, du: false }; });
  return nha().viecNgay;
}
export const xongViec = (x) => x.n >= VIEC_NGAY[x.id].n;
export const conDoi = () => NGAY.doi - (homNay().doi || 0);

// việc vừa xong (chưa báo lên màn hình); main lấy ra báo khi không đang trận
let vuaXong = [];
export const layVuaXong = () => { const a = vuaXong; vuaXong = []; return a; };

// Game báo một việc vừa làm: bao("thu", 3)
export function bao(loai, so = 1) {
  if (!VIEC_NGAY[loai] || !coViecNgay() || so <= 0) return;
  const vn = homNay();
  const i = vn.ds.findIndex((x) => x.id === loai && !xongViec(x));
  if (i < 0) return;
  sua((v) => { const x = v.nha.viecNgay.ds[i]; x.n = Math.min(VIEC_NGAY[loai].n, x.n + so); });
  if (xongViec(nha().viecNgay.ds[i])) vuaXong.push(loai);
}

// Đổi một việc chưa xong lấy việc khác chưa có trong danh sách. Trả về id việc mới hoặc null.
export function doiViec(i) {
  const vn = homNay(), x = vn.ds[i];
  if (!x || xongViec(x) || conDoi() <= 0) return null;
  const con = THU_TU_VIEC_NGAY.filter((id) => giaoDuoc(id) && !vn.ds.some((y) => y.id === id));
  if (!con.length) return null;
  const moi = con[Math.floor(Math.random() * con.length)];
  sua((v) => { v.nha.viecNgay.ds[i] = { id: moi, n: 0, nhan: false }; v.nha.viecNgay.doi = (v.nha.viecNgay.doi || 0) + 1; });
  return moi;
}

// Nhận thưởng một việc đã xong. Trả về { xu } hoặc null.
export function nhanViec(i) {
  const x = homNay().ds[i];
  if (!x || x.nhan || !xongViec(x)) return null;
  sua((v) => { v.nha.viecNgay.ds[i].nhan = true; v.nha.xu += NGAY.xu; });
  return { xu: NGAY.xu };
}

// Chuỗi ngày: số đang hiện (kiểu liền nhau thì bỏ một ngày là về 0)
export function soChuoi(d = new Date()) {
  const c = nha().chuoi || { n: 0, last: "" };
  if (NGAY.lienNhau && c.last !== ngayCua(d) && c.last !== homQua(d)) return 0;
  return c.n;
}
export const coQuaDu = () => { const vn = homNay(); return !vn.du && vn.ds.length > 0 && vn.ds.every((x) => x.nhan); };

// Nhận quà đủ 3 việc: Đá + mồi, cộng một ngày vào chuỗi; tròn chuỗi thì thêm quà lớn. Trả về { da, moi, chuoi, quaLon }.
export function nhanQuaDu(d = new Date()) {
  if (!coQuaDu()) return null;
  const n = soChuoi(d) + 1, quaLon = n % NGAY.chuoi === 0;
  const da = NGAY.du.da + (quaLon ? NGAY.quaChuoi.da : 0);
  sua((v) => {
    v.nha.viecNgay.du = true;
    v.nha.da = (v.nha.da || 0) + da;
    v.nha.kho.moi = (v.nha.kho.moi || 0) + NGAY.du.moi;
    const c = (v.nha.chuoi ||= { n: 0, last: "", qua: 0 });
    c.n = n; c.last = ngayCua(d);
    if (quaLon) c.qua = (c.qua || 0) + 1;
  });
  return { da, moi: NGAY.du.moi, chuoi: n, quaLon };
}

// số thứ cần chạm (việc xong chưa nhận + quà đủ + mốc sổ chưa nhận): chấm đỏ trên nút Sổ
export function soChoNhanSo() {
  let n = 0;
  if (coViecNgay()) { const vn = homNay(); n += vn.ds.filter((x) => xongViec(x) && !x.nhan).length + (coQuaDu() ? 1 : 0); }
  for (const trang of Object.keys(MOC_SO)) if (mocCho(trang)) n++;
  return n;
}

// ---------- Sổ sưu tầm ----------
export const DS_SO = {
  thuoc: THU_TU_TIM, // Đợt 10: 50 thứ ghép ra được (gồm Bùn)
  mon: THU_TU_MON,
  th: THU_TU_QUAN,
  ca: THU_TU_CA,
};
export function daCoSo(trang, id) {
  const n = nha();
  if (trang === "thuoc") return (n.congThuc?.[id] || 0) > 0;
  if (trang === "mon") return !!n.so?.mon?.[id];
  if (trang === "th") return !!n.th?.[id];
  if (trang === "ca") return !!n.cau?.so?.[id];
  return false;
}
export const soDaCo = (trang) => DS_SO[trang].filter((id) => daCoSo(trang, id)).length;
// mốc kế tiếp chưa nhận của một trang, và có nhận được chưa
export const mocKe = (trang) => MOC_SO[trang]?.[nha().so?.moc?.[trang] || 0] || null;
export const mocCho = (trang) => { const m = mocKe(trang); return !!m && soDaCo(trang) >= m.so; };
export function nhanMocSo(trang) {
  const m = mocKe(trang);
  if (!m || soDaCo(trang) < m.so) return null;
  sua((v) => {
    const s = (v.nha.so ||= { mon: {}, moc: {} });
    s.moc[trang] = (s.moc[trang] || 0) + 1;
    v.nha.xu += m.xu || 0;
    v.nha.da = (v.nha.da || 0) + (m.da || 0);
    v.nha.kho.moi = (v.nha.kho.moi || 0) + (m.moi || 0);
    for (const [id, n] of Object.entries(m.hat || {})) v.nha.kho.hat[id] = (v.nha.kho.hat[id] || 0) + n; // hạt hiếm (mốc trang Thuốc)
  });
  return m;
}
// bếp báo món vừa nấu (món cháy không ghi vào sổ)
export function ghiMon(id) {
  if (!THU_TU_MON.includes(id) || nha().so?.mon?.[id]) return;
  sua((v) => { (v.nha.so ||= { mon: {}, moc: {} }).mon[id] = true; });
}
