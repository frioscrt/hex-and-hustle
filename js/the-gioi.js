// Luật Đợt 1: vườn lớn theo phút thật, lò chế theo độ lệch, khách tới tiệm. Mọi thay đổi ván đi qua sua() của luu.js.
import { van, sua } from "./luu.js";
import { CAY, THUOC, THU_TU_THUOC, THU_TU_MOI_THUOC, BUN, BANG_LECH, NOI, THU_TU_NOI, KHACH, LUAT } from "./du-lieu.js";
import { taoNgauNhien } from "./ngau-nhien.js";
import { phat } from "./am-thanh.js";
import { themKN, soSk } from "./phu-thuy-cap.js";
import { CAP } from "./pt-du-lieu.js";
import { tgTrongVuon, dangTrongVuon, NHANH_VUON } from "./di-lam.js";
import { bao } from "./viec-ngay.js";

const PHUT = 60000;
const nha = () => van().nha;

// ---------- vườn ----------
// Cây lớn theo thời gian thật, kể cả lúc tắt game. Chưa tưới thì lớn bằng nửa tốc độ.
// skill Phân Bón Đen: cây lớn nhanh hơn
const heSoBon = () => 1 + (soSk("phan-bon")?.nhanh || 0) / 100;
// Đợt 8.1: lúc có thuộc hạ đi làm "Trông vườn" thì cây lớn nhanh thêm NHANH_VUON (tính đúng phần thời gian có người trông)
const daLon = (luc, bay) => (Math.max(0, bay - luc) + tgTrongVuon(luc, bay) * NHANH_VUON) * heSoBon();
function tinhLuong(o, bay) {
  const da = daLon(o.luc, bay);
  if (bay > o.luc) { o.tienDo += o.uot ? da : da / 2; o.luc = bay; }
}
// tính nốt tiến độ mọi luống tới bây giờ (trước khi bỏ một chuyến Trông vườn khỏi ván)
export function chotVuon() {
  const bay = Date.now();
  sua((v) => { for (const o of v.nha.vuon) if (o) tinhLuong(o, bay); });
}
export function trangLuong(i, bay = Date.now()) {
  const o = nha().vuon[i];
  if (!o) return null;
  const tong = CAY[o.cay].phut * PHUT;
  const hs = heSoBon() * (dangTrongVuon(bay) ? 1 + NHANH_VUON : 1);
  const da = daLon(o.luc, bay);
  const tienDo = Math.min(tong, o.tienDo + (o.uot ? da : da / 2));
  const p = tienDo / tong;
  const conLai = (tong - tienDo) / (o.uot ? 1 : 0.5) / hs;
  return { ...o, p, giai: p >= 1 ? 3 : p >= 0.5 ? 2 : p >= 0.15 ? 1 : 0, chin: p >= 1, conLai };
}
// Hạt hiếm (lái buôn) gieo bằng hạt trong kho; hạt thường mua thẳng ở luống bằng xu.
export const laHatHiem = (cay) => LUAT.laiBuon.hiem.includes(cay);
export const soHat = (cay) => nha().kho.hat?.[cay] || 0;
export function gieo(i, cay) {
  const n = nha(), hiem = laHatHiem(cay);
  if (n.vuon[i] || (hiem ? !soHat(cay) : n.xu < CAY[cay].gia)) return false;
  sua((v) => {
    if (hiem) v.nha.kho.hat[cay]--; else v.nha.xu -= CAY[cay].gia;
    v.nha.vuon[i] = { cay, gieo: Date.now(), tienDo: 0, luc: Date.now(), uot: false };
  });
  phat("gieo");
  return true;
}
export function tuoi(i) {
  const o = nha().vuon[i];
  if (!o || o.uot) return false;
  sua((v) => { const x = v.nha.vuon[i]; tinhLuong(x, Date.now()); x.uot = true; });
  phat("tuoi");
  return true;
}
// Thu: 1–3 nguyên liệu, mỗi cái có tỉ lệ nhỏ ra bản Quý
export function thu(i) {
  const tr = trangLuong(i);
  if (!tr?.chin) return null;
  const so = LUAT.thu[0] + Math.floor(Math.random() * (LUAT.thu[1] - LUAT.thu[0] + 1));
  let quy = 0;
  for (let k = 0; k < so; k++) if (Math.random() < LUAT.quyTi) quy++;
  sua((v) => {
    v.nha.vuon[i] = null;
    const nl = (v.nha.kho.nl[tr.cay] ??= { t: 0, q: 0 });
    nl.t += so - quy; nl.q += quy;
  });
  phat(quy ? "quy" : "thu");
  bao("thu", so);
  return { cay: tr.cay, so, quy };
}

// ---------- ruộng sau chòi: mua thêm đất ----------
export const O_RUONG = 9; // luống j của Ruộng = ô O_RUONG + j trong mảng vuon
export const daMuaDat = (j) => !!nha().datMua[j];
export const soDatDaMua = () => nha().datMua.filter(Boolean).length;
export const giaDat = () => LUAT.dat.giaDau + LUAT.dat.them * soDatDaMua();
export function muaDat(j) {
  const n = nha(), gia = giaDat();
  if (n.datMua[j] || n.xu < gia) return false;
  sua((v) => { v.nha.xu -= gia; v.nha.datMua[j] = true; });
  phat("don-dat");
  return true;
}

// ---------- lái buôn hạt ----------
// Hàng hôm nay: mỗi hạt hiếm vài gói, sinh theo hạt giống = ngày (mở lại game cùng ngày vẫn ra đúng số đó).
export function hangLaiBuon() {
  const ngay = ngayNay() + (LUAT.laiBuon.lo > 1 ? "#" + LUAT.laiBuon.lo : ""); // có số lô: hàng bày lại một lần khi đổi luật
  if (nha().laiBuon.ngay !== ngay) {
    const r = taoNgauNhien(Number(ngayNay().replace(/-/g, "")) * 7 + 3);
    const con = {};
    for (const id of LUAT.laiBuon.hiem) con[id] = r.so(...LUAT.laiBuon.goi);
    sua((v) => { v.nha.laiBuon = { ngay, con }; });
  }
  return nha().laiBuon.con;
}
export const laiBuonHetHang = () => Object.values(hangLaiBuon()).every((n) => n <= 0);
export function muaHat(id) {
  const con = hangLaiBuon(), gia = CAY[id].gia;
  if (!(con[id] > 0) || nha().xu < gia) return false;
  sua((v) => { v.nha.xu -= gia; v.nha.laiBuon.con[id]--; v.nha.kho.hat[id] = (v.nha.kho.hat[id] || 0) + 1; });
  phat("tra");
  return true;
}

// ---------- kho, chợ ----------
export const soNL = (id) => { const x = nha().kho.nl[id]; return x ? x.t + x.q : 0; };
export function banNL(id, quy = false) {
  const x = nha().kho.nl[id];
  if (!x || !(quy ? x.q : x.t)) return 0;
  const gia = CAY[id].ban * (quy ? 3 : 1);
  sua((v) => { v.nha.kho.nl[id][quy ? "q" : "t"]--; v.nha.xu += gia; });
  phat("xu");
  return gia;
}

// ---------- lò ----------
export const noiDang = () => NOI[nha().lo.loai];
export function moTaCongThuc(id) {
  // số lần chế đúng → mức hiện: 0 = mô tả mờ, 1–2 = khoảng, 3+ = số đúng
  const lan = nha().congThuc[id] || 0;
  return { lan, muc: lan >= LUAT.thanhThao ? 2 : lan >= 1 ? 1 : 0, cong: THUOC[id].cong };
}
// Độ lệch giữa nồi (đếm ô) và công thức: tổng chênh phần trăm chia đôi. Thiếu hẳn nguyên liệu chính = lệch rất nặng.
export function doLech(dem, cong) {
  const tong = Object.values(dem).reduce((a, b) => a + b, 0);
  if (!tong) return 100;
  const ids = new Set([...Object.keys(dem), ...Object.keys(cong)]);
  let lech = 0;
  for (const id of ids) lech += Math.abs(((dem[id] || 0) / tong) * 100 - (cong[id] || 0));
  lech /= 2;
  const chinh = Object.entries(cong).sort((a, b) => b[1] - a[1])[0][0];
  if (!dem[chinh]) lech = Math.max(lech, 75);
  return Math.round(lech);
}
// Nồi đang hướng tới thuốc nào (công thức gần nhất)
export function ganNhat(dem) {
  let tot = null;
  for (const id of THU_TU_MOI_THUOC) { // cả công thức bí mật (chưa phát minh vẫn chế trúng được)
    const l = doLech(dem, THUOC[id].cong);
    if (!tot || l < tot.lech) tot = { id, lech: l };
  }
  return tot;
}
// keo = phần trăm kéo thêm từ minigame khuấy nồi (0–10). Nồi noNua: nổ giảm một nửa, phần bớt sang hỏng.
export function tiLe(lech, coQuy, keo = 0, noi = noiDang()) {
  const ti = [...BANG_LECH.find((b) => lech <= b.toi).ti];
  // kéo về phía tốt: lấy từ nổ trước, rồi tới hỏng
  let k = (coQuy ? LUAT.quyKeo : 0) + Math.min(LUAT.khuay.toiDa, keo);
  const a = Math.min(k, ti[2]); ti[2] -= a; k -= a;
  const b = Math.min(k, ti[1]); ti[1] -= b;
  ti[0] += a + b;
  if (noi.noNua) { const n = Math.floor(ti[2] / 2); ti[2] -= n; ti[1] += n; }
  // skill Bàn Tay Vàng: bớt tỉ lệ nổ, phần bớt thành hỏng
  const tv = soSk("tay-vang");
  if (tv) { const n = Math.round((ti[2] * tv.bot) / 100); ti[2] -= n; ti[1] += n; }
  return ti;
}
// Nấu. chon = [{ id, quy }] từng ô đã bỏ. Trả về { kq: "dung"|"hong"|"no", thuoc, lech, ti }
export function nau(chon, keo = 0) {
  const n = nha();
  if (n.lo.vo || !chon.length) return null;
  const dem = {};
  let coQuy = false;
  for (const c of chon) { dem[c.id] = (dem[c.id] || 0) + 1; if (c.quy) coQuy = true; }
  const { id, lech } = ganNhat(dem);
  const ti = tiLe(lech, coQuy, keo);
  const r = Math.random() * 100;
  const kq = r < ti[0] ? "dung" : r < ti[0] + ti[1] ? "hong" : "no";
  // chế đúng 1 mẻ ra LUAT.meRa lọ (thuốc bí mật 1 lọ); nồi đôi nhân 2. Hỏng thì vẫn 1 Bùn (nồi đôi 2).
  let so = (noiDang().doi ? 2 : 1) * (kq === "dung" && !THUOC[id].biMat ? LUAT.meRa : 1);
  // skill Chế Đôi: chế đúng thì có tỉ lệ ra gấp đôi
  const cd = soSk("che-doi");
  const doi = kq === "dung" && cd && Math.random() * 100 < cd.ti;
  if (doi) so *= 2;
  // công thức bí mật chế trúng lần đầu: "Tình cờ phát minh"
  const phatMinh = kq === "dung" && !!THUOC[id].biMat && !n.congThuc[id];
  sua((v) => {
    const k = v.nha.kho;
    for (const c of chon) if (c.id === "bun") k.bun--; else if (c.id !== "nuoc") k.nl[c.id][c.quy ? "q" : "t"]--;
    if (kq === "dung") { k.thuoc[id] = (k.thuoc[id] || 0) + so; v.nha.congThuc[id] = (v.nha.congThuc[id] || 0) + 1; }
    else if (kq === "hong") k.bun += so;
    else { v.nha.lo.ben--; if (v.nha.lo.ben <= 0) v.nha.lo.vo = true; }
  });
  phat(kq === "dung" ? "nau-dung" : kq === "hong" ? "nau-hong" : "no");
  if (kq === "dung") { themKN(CAP.kn.cheDung); bao("che"); }
  return { kq, thuoc: id, lech, ti, so, cheDoi: !!doi, phatMinh };
}
export function suaLo() {
  const n = nha(), noi = noiDang();
  if (!n.lo.vo || n.xu < noi.sua) return false;
  sua((v) => { v.nha.xu -= noi.sua; v.nha.lo.vo = false; v.nha.lo.ben = noi.ben; });
  phat("sua");
  return true;
}
// Nồi đời kế tiếp có thể mua (null = đã có đời cao nhất)
export const noiKe = () => THU_TU_NOI[THU_TU_NOI.indexOf(nha().lo.loai) + 1] || null;
export function muaNoi(loai) {
  const n = nha(), noi = NOI[loai];
  if (loai !== noiKe() || n.xu < noi.gia) return false;
  sua((v) => { v.nha.xu -= noi.gia; v.nha.lo = { loai, ben: noi.ben, vo: false }; });
  phat("mua");
  return true;
}

// ---------- tiệm ----------
// Đợt 6.3: khách và đơn đặt trước chỉ đòi thuốc làm được bằng hạt thường, hoặc thuốc mình đã từng chế đúng
export const lamDuoc = (id) => !!nha().congThuc[id] || Object.keys(THUOC[id].cong).every((nl) => !laHatHiem(nl));
const locLamDuoc = (ds) => { const c = ds.filter(lamDuoc); return c.length ? c : ds; };
const ngau = (a, b) => a + Math.random() * (b - a);
// Đợt 6.4: dẫn dắt đặt luật khách tạm thời: { chan } = chưa cho khách tới; { muon, kieu } = khách kế tiếp muốn đúng thuốc đó
let luatKhach = () => null;
export const datLuatKhach = (f) => { luatKhach = f; };
let khiGiao = () => {};
export const datKhiGiao = (f) => { khiGiao = f; };
// Gọi đều đặn: khách tới khi tới giờ, khách chờ quá lâu thì bỏ đi (bớt chút sao)
export function nhipTiem(bay = Date.now()) {
  const n = nha();
  const di = n.khach.filter((k) => bay - k.toi > KHACH[k.kieu].cho * PHUT);
  let toi = null;
  const lk = luatKhach() || {};
  const can = !lk.chan && n.khach.length - di.length < LUAT.khachToiDa && bay >= n.khachSau;
  if (!di.length && !can) return { di, toi };
  sua((v) => {
    if (di.length) {
      v.nha.khach = v.nha.khach.filter((k) => !di.includes(k));
      v.nha.sao = Math.max(1, +(v.nha.sao - 0.1 * di.length).toFixed(1));
    }
    if (can) {
      // sao càng cao càng hay có quý tộc
      const nang = { "dan-lang": 5, linh: 3, "quy-toc": Math.max(0.5, v.nha.sao - 1.5) };
      let r = Math.random() * Object.values(nang).reduce((a, b) => a + b);
      let kieu = "dan-lang";
      for (const [k, w] of Object.entries(nang)) { if ((r -= w) < 0) { kieu = k; break; } }
      if (lk.kieu) kieu = lk.kieu;
      const ds = lk.muon ? [lk.muon] : locLamDuoc(KHACH[kieu].muon);
      // cho = chỗ đứng trước quầy (0–2), lấy chỗ trống đầu tiên để khách khác không bị dời chỗ
      const dung = new Set(v.nha.khach.map((k) => k.cho));
      const cho = [0, 1, 2].find((c) => !dung.has(c)) ?? 0;
      toi = { id: ++v.nha.soKhach, kieu, muon: ds[Math.floor(Math.random() * ds.length)], toi: bay, cho };
      v.nha.khach.push(toi);
      v.nha.khachSau = bay + ngau(...LUAT.khachCach) * 1000;
    }
  });
  if (toi) phat("khach-toi"); else if (di.length) phat("khach-di");
  return { di, toi };
}
// skill Miệng Ngọt: khách trả thêm phần trăm
export const giaBan = (k) => Math.round(THUOC[k.muon].gia * KHACH[k.kieu].he * (1 + (soSk("mieng-ngot")?.them || 0) / 100));
// Giao thuốc. lua = đưa Bùn Thất Bại thay thuốc thật.
export function giao(khachId, lua = false) {
  const n = nha(), k = n.khach.find((x) => x.id === khachId);
  if (!k) return null;
  if (lua ? !n.kho.bun : !n.kho.thuoc[k.muon]) return null;
  const gia = giaBan(k);
  const nhanh = Date.now() - k.toi < LUAT.boTrongPhut * PHUT;
  const bo = !lua && nhanh ? Math.round(gia * LUAT.bo) : 0;
  const bit = lua && Math.random() < LUAT.bitLua;
  sua((v) => {
    const kho = v.nha.kho;
    if (lua) kho.bun--; else kho.thuoc[k.muon]--;
    v.nha.khach = v.nha.khach.filter((x) => x.id !== khachId);
    if (!bit) v.nha.xu += gia + bo;
    v.nha.sao = Math.min(5, Math.max(1, +(v.nha.sao + (bit ? -0.5 : lua ? 0 : 0.1)).toFixed(1)));
    if (v.nha.khachSau > Date.now() + 15000) v.nha.khachSau = Date.now() + 15000; // quầy trống thì khách sau tới sớm hơn
  });
  phat(bit ? "bi-bat" : "xu-to");
  if (!lua) themKN(CAP.kn.ban);
  if (!bit) bao("ban");
  const kq = { gia, bo, bit, lua };
  khiGiao(kq);
  return kq;
}
export function duoi(khachId) {
  sua((v) => { v.nha.khach = v.nha.khach.filter((x) => x.id !== khachId); });
  phat("khach-di");
}
// thuốc bán thẳng cho chợ (Vàng Lỏng)
export function banThuoc(id) {
  if (!THUOC[id]?.ban || !nha().kho.thuoc[id]) return 0;
  const gia = THUOC[id].gia;
  sua((v) => { v.nha.kho.thuoc[id]--; v.nha.xu += gia; });
  phat("xu-to");
  return gia;
}
export const daPhatMinh = (id) => (nha().congThuc[id] || 0) > 0;
export function banBun() {
  if (!nha().kho.bun) return 0;
  sua((v) => { v.nha.kho.bun--; v.nha.xu += BUN.gia; });
  phat("xu");
  return BUN.gia;
}

// ---------- bảng đơn đặt trước ----------
// Mỗi ngày 3 đơn lớn, sinh theo hạt giống = ngày (cùng ngày mở lại game vẫn ra đúng 3 đơn đó).
const ngayNay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function donHomNay() {
  const ngay = ngayNay();
  if (nha().donDat.ngay !== ngay) {
    const r = taoNgauNhien(Number(ngay.replace(/-/g, "")));
    const con = locLamDuoc([...THU_TU_THUOC]), ds = [];
    for (let k = 0; k < LUAT.don.so && con.length; k++) {
      const thuoc = con.splice(Math.floor(r() * con.length), 1)[0];
      const gia = THUOC[thuoc].gia;
      const so = gia < 40 ? r.so(4, 6) : gia < 90 ? r.so(2, 4) : r.so(2, 3); // thuốc rẻ đặt nhiều lọ
      ds.push({ thuoc, so, thuong: Math.round(gia * so * LUAT.don.nhanGia), xong: false });
    }
    sua((v) => { v.nha.donDat = { ngay, ds }; });
  }
  return nha().donDat.ds;
}
export function giaoDon(i) {
  const d = donHomNay()[i], kho = nha().kho;
  if (!d || d.xong || (kho.thuoc[d.thuoc] || 0) < d.so) return null;
  sua((v) => {
    v.nha.kho.thuoc[d.thuoc] -= d.so;
    v.nha.donDat.ds[i].xong = true;
    v.nha.xu += d.thuong;
    v.nha.sao = Math.min(5, +(v.nha.sao + LUAT.don.sao).toFixed(1));
  });
  phat("don-xong");
  themKN(CAP.kn.don);
  bao("don");
  return d;
}
// giờ còn lại tới hết ngày (ms)
export function conTrongNgay() {
  const d = new Date(); const mai = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return mai - d;
}
