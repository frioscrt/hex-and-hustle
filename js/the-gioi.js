// Luật Đợt 1: vườn lớn theo phút thật, lò chế theo độ lệch, khách tới tiệm. Mọi thay đổi ván đi qua sua() của luu.js.
import { demBan } from "./nhan-vat-phu.js";
import { van, sua } from "./luu.js";
import { CAY, THUOC, THU_TU_THUOC, BUN, NOI, THU_TU_NOI, KHACH, LUAT } from "./du-lieu.js";
import { GOC, GHEP, KET_QUA, NO, THU_TU_TIM, GIA_KIM, KHACH_DI, khoaCap, gocCheLai } from "./gia-kim-du-lieu.js";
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

// ---------- lò: ghép thuốc kiểu giả kim (Đợt 10) ----------
// Bỏ 2 thứ vào nồi: cặp đúng ra thuốc (lần đầu = phát minh mới), cặp bậy trả lại đồ, cặp nguy hiểm nổ lò.
// Thuốc đã tìm ra thì chế lại 1 chạm ở Kệ thuốc: trừ thẳng nguyên liệu gốc, khuấy đẹp thêm 1 lọ.
// congThuc[id] = số lần đã ra thuốc đó (> 0 = đã tìm ra). giaKim.thu = các cặp đã thử (Vạc Đồng đếm ở 10.2), giaKim.goiY = lúc xin gợi ý miễn phí gần nhất.
export const noiDang = () => NOI[nha().lo.loai];
export const daTim = (id) => (nha().congThuc[id] || 0) > 0;
export const soDaTim = () => THU_TU_TIM.filter(daTim).length;
export const TONG_TIM = THU_TU_TIM.length;
// còn bao nhiêu trong kho (Nước vô hạn). quy = nguyên liệu Quý
export function coTrongKho(id, quy = false) {
  const k = nha().kho;
  if (id === "nuoc") return Infinity;
  if (id === "bun") return k.bun || 0;
  if (CAY[id]) { const x = k.nl[id]; return x ? (quy ? x.q : x.t) : 0; }
  return k.thuoc[id] || 0;
}
// thuốc cần nhiều nguyên liệu gốc thì nồi đất không chịu nổi
export const canNoiSat = (id) => nha().lo.loai === "dat" && Object.entries(gocCheLai(id)).reduce((a, [k, n]) => a + (k === "nuoc" ? 0 : n), 0) >= GIA_KIM.canNoiSat;
export const laNguyHiem = (a, b) => NO.has(khoaCap(a, b));
// số lọ ra một mẻ: 3 (thuốc bí mật cũ 1), có Quý +1, khuấy đẹp +1, nồi đôi ×2, skill Chế Đôi có lúc ×2
function soRa(id, coQuy, khuayDep) {
  let so = (THUOC[id]?.biMat ? 1 : LUAT.meRa) + (coQuy ? 1 : 0) + (khuayDep ? 1 : 0);
  if (noiDang().doi) so *= 2;
  const cd = soSk("che-doi");
  const doi = !!cd && Math.random() * 100 < cd.ti;
  return { so: doi ? so * 2 : so, cheDoi: doi };
}
function truDo(v, id, quy, n = 1) {
  const k = v.nha.kho;
  if (id === "nuoc") return;
  if (id === "bun") k.bun -= n;
  else if (CAY[id]) k.nl[id][quy ? "q" : "t"] -= n;
  else k.thuoc[id] -= n;
}
function themRa(v, id, so) {
  const k = v.nha.kho;
  if (id === "bun") k.bun += so; else k.thuoc[id] = (k.thuoc[id] || 0) + so;
  v.nha.congThuc[id] = (v.nha.congThuc[id] || 0) + 1;
}
function raDung(id, so, cheDoi, moi) {
  phat("nau-dung");
  if (id !== "bun") { themKN(CAP.kn.cheDung); bao("che"); }
  return { kq: "dung", thuoc: id, so, cheDoi, moi };
}
// Ghép 2 thứ. a, b = { id, quy }. Trả về { kq: "dung" | "vo-nghia" | "noi-nho" | "hong" | "no", thuoc, so, moi, cheDoi }
export function ghep(a, b) {
  const n = nha();
  if (n.lo.vo || !a || !b) return null;
  const cung = a.id === b.id && !!a.quy === !!b.quy;
  if (cung ? coTrongKho(a.id, a.quy) < 2 : coTrongKho(a.id, a.quy) < 1 || coTrongKho(b.id, b.quy) < 1) return null;
  const khoa = khoaCap(a.id, b.id), ra = KET_QUA.get(khoa);
  sua((v) => { (v.nha.giaKim ||= { thu: {}, goiY: 0 }).thu[khoa] = 1; });
  const tru = (v) => { truDo(v, a.id, a.quy); truDo(v, b.id, b.quy); };
  if (NO.has(khoa)) {
    // skill Bàn Tay Vàng: có lúc chỉ hỏng (ra Bùn) thay vì nổ
    const tv = soSk("tay-vang"), hong = !!tv && Math.random() * 100 < tv.bot;
    const so = noiDang().noNua && !hong && Math.random() < 0.5 ? null : 1; // Chảo Linh Hồn: nổ giảm một nửa (nửa còn lại thành hỏng)
    const kq = hong || so === null ? "hong" : "no";
    sua((v) => { tru(v); v.nha.kho.bun += 1; if (kq === "no") { v.nha.lo.ben--; if (v.nha.lo.ben <= 0) v.nha.lo.vo = true; } });
    phat(kq === "no" ? "no" : "nau-hong");
    return { kq, thuoc: "bun", so: 1 };
  }
  if (!ra) { phat("khong"); return { kq: "vo-nghia" }; }
  if (canNoiSat(ra)) { phat("khong"); return { kq: "noi-nho", thuoc: ra }; }
  const moi = !daTim(ra);
  const { so, cheDoi } = soRa(ra, !!(a.quy || b.quy), false);
  sua((v) => { tru(v); themRa(v, ra, so); });
  return raDung(ra, so, cheDoi, moi);
}
// Chế lại thuốc đã tìm ra: cần đủ nguyên liệu gốc (dùng thường trước, thiếu thì lấy Quý). Trả về null nếu thiếu.
export function canCheLai(id) {
  const ds = [];
  for (const [k, n] of Object.entries(gocCheLai(id))) {
    if (k === "nuoc") continue;
    const t = coTrongKho(k, false), q = CAY[k] ? coTrongKho(k, true) : 0;
    if (t + q < n) return null;
    ds.push([k, Math.min(t, n), n - Math.min(t, n)]); // [id, số thường, số Quý]
  }
  return ds;
}
export const duCheLai = (id) => daTim(id) && !canNoiSat(id) && !!canCheLai(id);
export function cheLai(id, diemKhuay = 0) {
  const ds = canCheLai(id);
  if (nha().lo.vo || !daTim(id) || canNoiSat(id) || !ds) return null;
  const { so, cheDoi } = soRa(id, ds.some((x) => x[2] > 0), diemKhuay >= GIA_KIM.khuayDep);
  sua((v) => {
    for (const [k, t, q] of ds) { if (t) truDo(v, k, false, t); if (q) truDo(v, k, true, q); }
    themRa(v, id, so);
  });
  return { ...raDung(id, so, cheDoi, false), khuayDep: diemKhuay >= GIA_KIM.khuayDep };
}
// Gợi ý của Quạ: một thứ chưa tìm ra mà cả hai thứ để ghép đều đã có (gốc hoặc đã tìm ra). Miễn phí mỗi 10 phút, không thì tốn xu.
export const goiYMienPhiSau = () => Math.max(0, (nha().giaKim?.goiY || 0) + GIA_KIM.goiYPhut * PHUT - Date.now());
const coSan = (id) => GOC.includes(id) || daTim(id);
export function coGoiY() {
  return GHEP.find(([a, b, ra]) => !daTim(ra) && coSan(a) && coSan(b)) || null;
}
export function xinGoiY() {
  const g = coGoiY();
  if (!g) return null;
  const free = goiYMienPhiSau() <= 0;
  if (!free && nha().xu < GIA_KIM.goiYGia) return { thieuXu: true };
  sua((v) => { const gk = (v.nha.giaKim ||= { thu: {}, goiY: 0 }); if (free) gk.goiY = Date.now(); else v.nha.xu -= GIA_KIM.goiYGia; });
  phat(free ? "bam" : "xu");
  const [a, b] = g;
  return { a, b, free };
}
// 10.2, Vạc Đồng trở lên: còn bao nhiêu cặp ra thuốc chưa tìm với thứ này
export const capMoiCon = (id) => GHEP.filter(([a, b, ra]) => (a === id || b === id) && !daTim(ra)).length;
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
      // 10.2: đã tìm ra thuốc dị khách này hay đòi thì có lúc khách đòi thuốc dị
      const di = diKhachDoi(kieu);
      const ds = lk.muon ? [lk.muon] : di.length && Math.random() < GIA_KIM.khachDi ? di : locLamDuoc(KHACH[kieu].muon);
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
// 10.2: thuốc dị đã tìm ra mà kiểu khách này hay đòi
export const diKhachDoi = (kieu) => (KHACH_DI[kieu] || []).filter(daTim);
// 10.2: kiểu khách nào hay đòi thuốc này (cho Túi, Sổ)
export const aiMua = (id) => Object.keys(KHACH).filter((k) => KHACH[k].muon.includes(id) || KHACH_DI[k]?.includes(id));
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
    if (lua) kho.bun--; else { kho.thuoc[k.muon]--; demBan(v.nha); } // 9.2: Cô Ngải đếm lần bán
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
    // 10.2: tối đa GIA_KIM.donDi đơn là thuốc dị đã tìm ra (trong các thuốc dị khách hay đòi)
    const di = [...new Set(Object.keys(KHACH).flatMap(diKhachDoi))];
    let soDi = 0;
    for (let k = 0; k < LUAT.don.so && con.length; k++) {
      const layDi = di.length && soDi < GIA_KIM.donDi && r() < 0.5;
      if (layDi) soDi++;
      const nguon = layDi ? di : con;
      const thuoc = nguon.splice(Math.floor(r() * nguon.length), 1)[0];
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
