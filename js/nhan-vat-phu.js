// Đợt 9 phiên 2: dàn nhân vật phụ quay lại nhiều lần. Clair chốt 19/12: KHÔNG ai làm người chơi mất đồ thật
// (thuế nộp tuỳ ý để gom dấu biên lai, từ chối công đoàn thì chỉ không có thưởng, Cô Ngải hết giờ thì thôi).
//  - Mẹ: mỗi ngày gọi qua quả cầu một lần (nút quả cầu trên thanh), hỏi han theo tiến độ, gửi kèm quà.
//  - Thanh tra Biên Lai: ghé Tiệm sau mỗi lần chiếm vùng mới và cứ THUE.cachNgay ngày một lần.
//  - Cô Ngải: cứ NGAI.moi lần bán cho khách thì sang Tiệm thách một lọ thuốc, có NGAI.phut phút; khịa trong trận cứ 4 trận một lần.
//  - Trưởng công đoàn: cứ CD.moi chuyến đi làm đã nhận thì đưa một yêu sách ở Căng tin.
// SỐ LIỆU LÀ NHÁP, Clair sửa ở các hằng dưới. Chữ ở chu-nvp.js. Ván: nha.nvp (xem luu.js, phiên bản 25).
import { van, sua } from "./luu.js";
import { t as chu } from "./chu.js";
import { el, fmtPhut } from "./bang.js";
import { phat } from "./am-thanh.js";
import { ngayCua } from "./viec-ngay.js";
import { THUOC, THU_TU_THUOC, LUAT } from "./du-lieu.js";
import { daTim } from "./the-gioi.js";
import { noBung } from "./di-lam.js";
import { tenNL } from "./lo-noi.js";

export const ME = { quaMon: 2, quaHat: 2, doi: 30 }; // quà: 2 phần món / 2 hạt hiếm; "đói" = no bụng dưới 30
const MON_QUA = ["com-nam-moc", "canh-nam", "goi-rong", "ot-xao-ot", "banh-sen", "che-suong"]; // món mẹ nấu được (không cần cá)
export const THUE = { phan: 0.1, toiDa: 200, toiThieu: 10, cachNgay: 2, du: 5, qua: 300 }; // 10% xu, tối đa 200; 5 dấu = 300 Đá
export const NGAI = { moi: 8, phut: 10, he: 2, khiaMoi: 4, neVung: 3 }; // khịa cứ 4 trận; chiếm từ vùng 3 thì đổi giọng nể
export const CD = { moi: 6, luong: 80, nghiPhut: 15, vuiGio: 1, them: 0.1, loai: ["luong", "lien-hoan", "nghi"] };

const PHUT = 60000, GIO = 3600000;
const nha = () => van().nha;
const nv = () => nha().nvp;
const chon1 = (ds, i) => (Array.isArray(ds) ? ds[((i % ds.length) + ds.length) % ds.length] : ds);
export const soVung = () => Object.values(nha().chiem || {}).filter((x) => x?.xong).length;
const xongDanDat = () => !!nha().danDat?.het;

// ---------- khung thoại có chân dung + nút chọn ----------
// buoc: [{ mat, cau, chon?: [{ chu, chinh?, tat?, lam?: () => buoc thêm }] }]. Bước có nút chọn thì chạm nền không qua được.
let dangMo = false;
export const dangNoi = () => dangMo;
export function moNoi(ai, buoc, xong) {
  dangMo = true;
  const hop = el("div", "thoai nvp");
  hop.dataset.phe = "dich";
  const anh = Object.assign(new Image(), { alt: "", draggable: false, className: "thoai-anh" });
  const ten = el("b", "thoai-ten"), cau = el("p", "thoai-cau"), hang = el("div", "hang nvp-chon");
  const tiep = el("small", "thoai-tiep", chu("nvp.cham"));
  hop.append(anh, el("div", "thoai-hop", ten, cau, hang, tiep));
  document.body.append(hop);
  phat("mo");
  let ds = [...buoc], cur = null;
  const het = () => { hop.remove(); dangMo = false; xong?.(); };
  const toi = () => {
    cur = ds.shift();
    if (!cur) return het();
    anh.src = `hinh/nhan-vat-phu/${ai}-${cur.mat}.png`;
    ten.textContent = chu("nvp.ten." + ai);
    cau.textContent = cur.cau;
    hang.replaceChildren();
    tiep.hidden = !!cur.chon;
    for (const c of cur.chon || []) {
      const b = el("button", "nut" + (c.chinh ? " chinh" : "") + (c.tat ? " tat" : ""), c.chu);
      b.disabled = !!c.tat;
      b.addEventListener("click", (e) => { e.stopPropagation(); phat("bam"); ds = [...(c.lam?.() || []), ...ds]; toi(); });
      hang.append(b);
    }
  };
  hop.addEventListener("click", () => { if (!cur?.chon) toi(); });
  toi();
}

// ---------- Mẹ ----------
export const coMeGoi = () => xongDanDat() && !!nv() && nv().me.ngay !== ngayCua();
export function moMe(capNhat) {
  const n = nha(), lan = n.nvp.me.lan;
  // quà đưa ngay lúc bắt máy (tắt giữa chừng cũng không mất)
  const laMon = lan % 2 === 0;
  const mon = MON_QUA[(lan >> 1) % MON_QUA.length], hat = LUAT.laiBuon.hiem[(lan >> 1) % LUAT.laiBuon.hiem.length];
  sua((v) => {
    const m = v.nha.nvp.me;
    m.ngay = ngayCua(); m.lan++;
    if (laMon) { const o = (v.nha.kho.mon[mon] ||= { t: 0, n: 0 }); o.t = (o.t || 0) + ME.quaMon; }
    else v.nha.kho.hat[hat] = (v.nha.kho.hat[hat] || 0) + ME.quaHat;
  });
  phat("qua");
  capNhat?.();
  // một câu theo tiến độ thật, xoay theo lần gọi
  const sv = soVung(), doi = Object.keys(n.th || {}).filter((id) => noBung(id) < ME.doi).length;
  const soDi = Object.keys(THUOC).filter((id) => THUOC[id].di && daTim(id)).length;
  const tienDo = [];
  if (n.truyen?.het) tienDo.push({ mat: "khoc", cau: chu("me.het") });
  if (doi) tienDo.push({ mat: "cang", cau: chu("me.doi").replace("{n}", doi) });
  if (soDi >= 3) tienDo.push({ mat: "hien", cau: chu("me.thuoc").replace("{n}", soDi) });
  tienDo.push(sv ? { mat: "khoc", cau: chu("me.vung").replace("{n}", sv) } : { mat: "cang", cau: chu("me.vung0") });
  const quaCau = laMon ? chu("me.qua-mon").replace("{n}", ME.quaMon).replace("{mon}", chu("mon." + mon))
    : chu("me.qua-hat").replace("{n}", ME.quaHat).replace("{hat}", chu("cay." + hat));
  const sau = (mat, khoa) => [{ mat, cau: chu(khoa) }, { mat: "hien", cau: quaCau }, { mat: "hien", cau: chu("me.tat") }];
  moNoi("me", [
    { mat: "hien", cau: chon1(chu("me.chao"), lan) },
    chon1(tienDo, lan),
    { mat: "hien", cau: chu("me.hoi"), chon: [
      { chu: chu("me.da-an"), lam: () => sau("cang", "me.dap-da") },
      { chu: chu("me.chua-an"), chinh: true, lam: () => sau("khoc", "me.dap-chua") },
    ] },
  ], capNhat);
}

// ---------- Thanh tra Biên Lai ----------
const cachNgay = (a, b) => (a ? Math.round((new Date(b) - new Date(a)) / 864e5) : 99);
export const thueDen = () => {
  const t = nv()?.thue, sv = soVung();
  return !!t && sv >= 1 && (sv > t.vung || cachNgay(t.ngay, ngayCua()) >= THUE.cachNgay);
};
export const tienThue = (xu = nha().xu) => Math.min(THUE.toiDa, Math.round(xu * THUE.phan));
export function moThue(capNhat) {
  const t = nv().thue, sv = soVung(), moiVung = sv > t.vung, lan = t.lan + t.dau + sv;
  sua((v) => { v.nha.nvp.thue.vung = sv; v.nha.nvp.thue.ngay = ngayCua(); });
  const x = tienThue();
  const dau = { mat: "nghiem", cau: moiVung ? chu("thue.vung") : chon1(chu("thue.den"), lan) };
  if (x < THUE.toiThieu) return moNoi("thue", [dau, { mat: "so", cau: chu("thue.ngheo").replace("{xu}", nha().xu) }], capNhat);
  const nop = () => {
    if (nha().xu < x) return [{ mat: "so", cau: chu("thue.ngheo").replace("{xu}", nha().xu) }];
    let du = false;
    sua((v) => {
      const th = v.nha.nvp.thue;
      v.nha.xu -= x; th.lan++; th.dau++;
      if (th.dau >= THUE.du) { th.dau = 0; v.nha.da = (v.nha.da || 0) + THUE.qua; du = true; }
    });
    phat("xu"); capNhat?.();
    const ra = [{ mat: "dau", cau: chu("thue.da-nop").replace("{n}", nv().thue.lan) }];
    if (du) { ra.push({ mat: "dau", cau: chu("thue.qua").replace("{da}", THUE.qua) }); phat("qua"); }
    return ra;
  };
  moNoi("thue", [dau, { mat: "nghiem", cau: chu("thue.so").replace("{x}", x).replace("{d}", t.dau), chon: [
    { chu: chu("thue.nop").replace("{x}", x), chinh: true, lam: nop },
    { chu: chu("thue.khong"), lam: () => [{ mat: "so", cau: chon1(chu("thue.tu-choi"), lan) }] },
  ] }], capNhat);
}

// ---------- Cô Ngải ----------
// thuốc cô ấy thách: thuốc dị đã tìm ra; chưa có thuốc dị nào thì thuốc thường đã chế được
function dsNgai() {
  const di = Object.keys(THUOC).filter((id) => THUOC[id].di && daTim(id));
  return di.length ? di : THU_TU_THUOC.filter(daTim);
}
export const ngaiDen = () => { const g = nv()?.ngai; return !!g && xongDanDat() && !g.don && !g.cuoi && g.dem >= NGAI.moi && dsNgai().length > 0; };
export const donNgai = () => nv()?.ngai?.don || null;
export const giaNgai = (id) => Math.round(THUOC[id].gia * NGAI.he);
export function moNgaiThach(capNhat) {
  const ds = dsNgai(), lan = nha().soTran || 0;
  const id = ds[Math.floor(Math.random() * ds.length)];
  sua((v) => { v.nha.nvp.ngai = { dem: 0, don: { id, het: Date.now() + NGAI.phut * PHUT }, cuoi: false }; });
  capNhat?.();
  moNoi("ngai", [
    { mat: "dac-y", cau: chon1(chu("ngai.thach"), lan).replace("{thuoc}", tenNL(id)), chon: [{ chu: chu("ngai.nhan"), chinh: true }] },
  ], capNhat);
}
// bấm nút Cô Ngải trên thanh: có thuốc thì bán gấp đôi, chưa có thì nghe khịa
export function moNgaiDon(capNhat) {
  const d = donNgai();
  if (!d) return;
  const ten = tenNL(d.id), gia = giaNgai(d.id);
  if (!(nha().kho.thuoc[d.id] > 0)) {
    return moNoi("ngai", [{ mat: "dac-y", cau: chu("ngai.chua-co").replace("{thuoc}", ten).replace("{t}", fmtPhut(d.het - Date.now())) }], capNhat);
  }
  moNoi("ngai", [{ mat: "dac-y", cau: chu("ngai.chua-co").replace("{thuoc}", ten).replace("{t}", fmtPhut(d.het - Date.now())), chon: [
    { chu: chu("ngai.ban").replace("{thuoc}", ten).replace("{gia}", gia), chinh: true, lam: () => {
      if (!donNgai() || !(nha().kho.thuoc[d.id] > 0)) return [];
      sua((v) => { v.nha.kho.thuoc[d.id]--; v.nha.xu += gia; v.nha.nvp.ngai.don = null; });
      phat("xu-to"); capNhat?.();
      return [{ mat: "cay", cau: chu("ngai.thua") }];
    } },
    { chu: chu("nvp.thoi") },
  ] }], capNhat);
}
// đếm lần bán (gọi trong sua của the-gioi.giao)
export function demBan(n) { if (n.nvp) n.nvp.ngai.dem++; }
// khịa trong trận: cứ NGAI.khiaMoi trận một lần, một dải nhỏ trên đầu sân, trận không dừng
export function khiaTran() {
  const n = nha();
  if (!xongDanDat() || (n.soTran || 0) % NGAI.khiaMoi !== 1) return;
  const ne = soVung() >= NGAI.neVung;
  const cau = chon1(chu(ne ? "ngai.khia-ne" : "ngai.khia"), Math.floor((n.soTran || 0) / NGAI.khiaMoi));
  setTimeout(() => {
    const san = document.getElementById("san");
    if (!san) return;
    const d = el("div", "ngai-khia", Object.assign(new Image(), { src: `hinh/nhan-vat-phu/ngai-${ne ? "cay" : "cuoi"}.png`, alt: "" }), el("span", "", cau));
    san.append(d);
    setTimeout(() => d.remove(), 4500);
  }, 1500);
}

// ---------- Trưởng công đoàn ----------
// gọi trong sua của di-lam.nhan: đếm chuyến, đủ thì đưa yêu sách
export function demChuyen(n) {
  const c = n.nvp?.cd;
  if (!c) return;
  c.dem++;
  if (c.dem >= CD.moi && !c.yeu) { c.yeu = CD.loai[c.lan % CD.loai.length]; c.lan++; c.dem = 0; }
}
export const cdDen = () => !!nv()?.cd?.yeu && xongDanDat();
export const dangNghi = (bay = Date.now()) => bay < (nv()?.cd?.nghi || 0);
export const conNghi = (bay = Date.now()) => Math.max(0, (nv()?.cd?.nghi || 0) - bay);
// chuyến gửi lúc công đoàn đang vui (sau giờ nghỉ) thì mang về thêm CD.them
export const dangVui = (bay = Date.now()) => !dangNghi(bay) && bay < (nv()?.cd?.vui || 0);
export const conVui = (bay = Date.now()) => Math.max(0, (nv()?.cd?.vui || 0) - bay);
function monDai() {
  const kho = nha().kho.mon || {};
  return Object.keys(kho).find((id) => (kho[id].t || 0) + (kho[id].n || 0) > 0) || null;
}
const tenMon = (id) => (id === "chay" ? chu("mon.chay") : chu("mon." + id));
export function moCD(capNhat) {
  const loai = nv().cd.yeu;
  const xong = (nghi) => {
    const bay = Date.now();
    sua((v) => {
      const c = v.nha.nvp.cd;
      c.yeu = null;
      if (nghi) c.nghi = bay + CD.nghiPhut * PHUT;
      c.vui = (nghi ? c.nghi : bay) + CD.vuiGio * GIO;
    });
    phat("don-xong"); capNhat?.();
    return [{ mat: "hai-long", cau: chu(nghi ? "cd.vui-nghi" : "cd.vui") }];
  };
  let dongY;
  if (loai === "luong") {
    dongY = { chu: chu("cd.tra").replace("{xu}", CD.luong), tat: nha().xu < CD.luong, lam: () => {
      if (nha().xu < CD.luong) return [];
      sua((v) => { v.nha.xu -= CD.luong; });
      return xong(false);
    } };
  } else if (loai === "lien-hoan") {
    const mon = monDai();
    dongY = { chu: chu("cd.dai").replace("{mon}", mon ? tenMon(mon) : "…"), tat: !mon, lam: () => {
      const m = monDai();
      if (!m) return [];
      sua((v) => { const o = v.nha.kho.mon[m]; if (o.t > 0) o.t--; else o.n--; });
      return xong(false);
    } };
  } else {
    dongY = { chu: chu("cd.cho-nghi"), lam: () => xong(true) };
  }
  dongY.chinh = true;
  moNoi("cd", [
    { mat: "het", cau: chu("cd.den") },
    { mat: "het", cau: chu("cd.yeu." + loai).replace("{xu}", CD.luong), chon: [
      dongY,
      { chu: chu("cd.tu-choi"), lam: () => { sua((v) => { v.nha.nvp.cd.yeu = null; }); capNhat?.(); return [{ mat: "doi", cau: chu("cd.doi") }]; } },
    ] },
  ], capNhat);
}

// ---------- nhịp mỗi giây (main.js): ai tới thì mở thoại ----------
// Chỉ mở khi không có bảng/thoại nào khác đang mở và không đang trong trận.
function dangBan() {
  if (dangMo) return true;
  const bang = document.getElementById("bang"), pt = document.getElementById("chon-pt"), nn = document.getElementById("chon-ngon-ngu");
  return (bang && !bang.hidden) || (pt && !pt.hidden) || (nn && !nn.hidden) || !!document.querySelector(".thoai, .ket-truyen, .ket-qua, .cat-canh");
}
export function nhipNVP(canh, capNhat) {
  const g = nv();
  if (!g) return;
  // đơn Cô Ngải hết giờ: lần tới ở Tiệm thì nghe cười
  if (g.ngai.don && Date.now() > g.ngai.don.het) { sua((v) => { v.nha.nvp.ngai.don = null; v.nha.nvp.ngai.cuoi = true; }); capNhat?.(); }
  if (!xongDanDat() || canh === "tran" || dangBan()) return;
  if (canh === "tiem") {
    if (nv().ngai.cuoi) {
      sua((v) => { v.nha.nvp.ngai.cuoi = false; });
      return moNoi("ngai", [{ mat: "cuoi", cau: chu("ngai.het") }], capNhat);
    }
    if (thueDen()) return moThue(capNhat);
    if (ngaiDen()) return moNgaiThach(capNhat);
  }
  if (canh === "can-tin" && cdDen()) return moCD(capNhat);
}
