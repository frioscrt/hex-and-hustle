// Bảng của phần đánh chiếm: chọn trận trong vùng, kết quả trận.
import { BANNER_VUNG } from "./trieu-hoi.js";
import { t as chu } from "./chu.js";
import { el, moBang, dongBang } from "./bang.js";
import { dsTran, saoCua, moTran, daChiem, dsCoThuoc, loaiMang, datLoaiMang, daLai, moVoTan, tangVoTan, caoVoTan, tranVoTan, VO_TAN } from "./chiem.js";
import { anhNL, anhXu, anhThuoc } from "./hinh-vat.js";
import { NEM } from "./tran-du-lieu.js";
import { dangNoiLoan, tranNoiLoan } from "./noi-loan.js";
import { van } from "./luu.js";
import { lucChienTa, lucChienTran, capPT } from "./phu-thuy-cap.js";
import { phat } from "./am-thanh.js";
import { demSo, thaVi } from "./hieu-ung.js";
import { matQuan } from "./bang-th.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
const sao = (n, tong = 3) => el("span", "sao-tran", "★".repeat(n), el("i", "", "★".repeat(tong - n)));
const da = (n) => el("span", "xu da", img("hinh/tran-icon/da-hon.png"), String(n));
const xu = (n) => el("span", "xu", img(anhXu()), String(n));

// lực chiến trận, đỏ khi mạnh hơn mình
const lcNho = (lc, ta) => el("small", "lc" + (lc > ta ? " manh" : ""), "⚔ " + lc);
// dòng KN nhận được + lên cấp
const dongKN = (k) => el("p", "kn-nhan", `+${k.kn} ${chu("pt.kn")}`, k.lenCap ? el("b", "", " · " + chu("pt.len-cap").replace("{n}", capPT())) : null);
// KN thuộc hạ đã ra sân + ai lên cấp
const dongKNTH = (th) => !th?.ds.length ? null : el("p", "kn-nhan",
  chu("th.kn-tran").replace("{n}", th.so).replace("{so}", th.ds.length),
  ...th.len.map((x) => el("b", "", " · " + chu("th.len-cap").replace("{ten}", chu("quan." + x.id)).replace("{n}", x.cap))));

// chon(i) khi bấm Đánh
export function moChonTran(vung, chon) {
  const ds = el("div", "danh-sach"), ta = lucChienTa();
  dsTran(vung).forEach((t, i) => {
    const mo = moTran(vung, i), s = saoCua(vung, t.id), lc = lucChienTran(t);
    const thuong = el("small", "", s ? [chu("tran.danh-lai") + " ", xu(Math.ceil(t.thuong.xu / 2)), " ", da(daLai(t))] : [xu(t.thuong.xu), " ", da(t.thuong.da), " + " + t.thuong.quy + " " + chu("quy")]);
    ds.append(el("div", "dong" + (mo ? "" : " khoa"),
      el("span", "ten", (t.trum ? "👑 " : `${i + 1}. `) + chu("tran." + t.id), " ", lcNho(lc, ta), el("br"), thuong),
      s ? sao(s) : null,
      nut(chu(mo ? "tran.danh" : "tran.khoa"), () => { if (mo) { dongBang(); chon(i); } }, mo ? "nho chinh" : "nho tat")));
  });
  // vùng 6 đã kết truyện: khối Tháp Vô Tận ở đầu bảng
  let vt = null;
  if (vung === "vung-6" && moVoTan()) {
    const n = tangVoTan(), t = tranVoTan(n), lc = lucChienTran(t);
    vt = el("div", "vo-tan",
      el("b", "", "∞ " + chu("vt.ten")), el("p", "goi-y", chu("vt.mo")),
      el("p", "", chu("vt.tang").replace("{n}", n) + " ", lcNho(lc, ta), " · ", xu(t.thuong.xu), " ", da(t.thuong.da),
        caoVoTan() ? " · " + chu("vt.cao").replace("{n}", caoVoTan()) : ""),
      nut(chu("vt.leo").replace("{n}", n), () => { dongBang(); chon("vo-tan"); }, "chinh"));
  }
  // vùng đang nổi loạn: khối dẹp loạn ở đầu bảng
  let nl = null;
  if (dangNoiLoan(vung)) {
    const t = tranNoiLoan(vung), lc = lucChienTran(t);
    nl = el("div", "vo-tan noi-loan",
      el("b", "", img("hinh/icon/noi-loan.png", "icon nl-anh"), chu("nl.tieu")), el("p", "goi-y", chu("nl.mo-" + vung)),
      el("p", "", chu("nl.ngan") + " ", lcNho(lc, ta), " · ", xu(t.thuong.xu), " ", da(t.thuong.da), " + " + t.thuong.quy + " " + chu("quy")),
      nut(chu("nl.dep"), () => { dongBang(); chon("noi-loan"); }, "chinh"));
  }
  moBang(chu("vat." + vung), [
    el("p", "goi-y", chu(daChiem(vung) ? "tran.da-chiem" : "tran.goi-" + vung)),
    el("p", "lc-ta", chu("lc.ta") + " ", el("b", "", String(ta)), " · " + chu("pt.cap") + " " + capPT()),
    nl,
    vt,
    ds,
    el("p", "goi-y nho", chu("tran.luat")),
  ]);
}

// info: { thang, sao, kq: { xu, da, quy, dau, chiemVung }, i, ten }; sau("lai" | "tiep" | "ve")
export function moKetQua(info, sau) {
  let chon = "lai";
  const xong = (lam) => { chon = lam; dongBang(); };
  const khoi = [];
  let hangThuong = null;
  if (info.thang) {
    const k = info.kq;
    // sao bật ra từng cái có tiếng, rồi Xu/Đá đếm lên, rồi bay vào ví (xem dien() dưới)
    saoBat = Array.from({ length: 3 }, () => el("span", "s-sao", "★"));
    soXu = el("span", "", "0"); soDa = k.da ? el("span", "", "0") : null;
    hangThuong = el("div", "hang thuong", el("span", "xu", img(anhXu()), soXu), soDa ? el("span", "xu da", img("hinh/tran-icon/da-hon.png"), soDa) : null,
      ...k.quy.map((id) => el("span", "xu", img(anhNL(id, true)), "★")));
    khoi.push(el("p", "ket-tieu", chu("tran.ket-thang")), el("p", "ket-sao", ...saoBat),
      el("p", "", chu(info.sao === 3 ? "tran.sao-3" : info.sao === 2 ? "tran.sao-2" : "tran.sao-1")),
      hangThuong);
    khoi.push(dongKN(k), dongKNTH(k.th));
    if (k.chiemVung) khoi.push(el("p", "chiem", chu("tran.chiem-" + info.vung)));
    if (k.depLoan) khoi.push(el("p", "chiem", chu("nl.da-dep").replace("{vung}", chu("vat." + info.vung))));
    if (k.chiemVung && BANNER_VUNG[info.vung]) khoi.push(el("p", "chiem", chu("tran.banner-moi").replace("{ten}", chu("bn." + info.vung))));
    else if (k.cuaTa) khoi.push(el("p", "goi-y", chu("ban.thang-ta")));
    else if (info.vung === "ban") khoi.push(el("p", k.dau ? "chiem" : "goi-y", chu(k.dau ? "ban.thang-dau" : "ban.thang-lai")));
    else if (!k.dau && !k.depLoan) khoi.push(el("p", "goi-y", chu("tran.danh-lai-it")));
  } else khoi.push(el("p", "ket-tieu thua", chu("tran.ket-thua")), el("p", "", chu(info.hetGio ? "tran.het-gio" : "tran.thua-loi")), el("p", "goi-y", chu(info.vung === "vo-tan" ? "tran.thua-goi-vo-tan" : info.vung === "ban" ? "ban.thua-goi" : "tran.thua-goi-" + info.vung.slice(5))), info.kq ? dongKN(info.kq) : null, dongKNTH(info.kq?.th));
  // Đợt 9: một thuộc hạ đã ra sân nói một câu (nháp ở chu-thoai.js)
  if (info.noi) khoi.push(el("p", "noi-ket", matQuan(info.noi.loai, "noi-mat"), el("span", "", el("b", "", chu("quan." + info.noi.loai) + ": "), "“" + info.noi.cau + "”")));
  if (info.kq?.no) khoi.push(el("p", "goi-y", chu("tran.doi-no").replace("{n}", ""), xu(info.kq.no)));
  if (info.noMat) khoi.push(el("p", "goi-y", chu("tran.no-mat-tong").replace("{n}", info.noMat)));
  if (info.maKQ) khoi.push(...khoiMaKQ(info.maKQ));
  const dung = Object.entries(info.daNem || {}).filter(([, n]) => n);
  if (dung.length) khoi.push(el("p", "goi-y", chu("tran.da-dung") + " ", ...dung.map(([id, n]) => el("span", "xu", img(anhThuoc(id)), "×" + n))));
  // Tháp Vô Tận: thắng thì leo tầng kế (không đánh lại tầng đã qua), thua thì đánh lại tầng đó
  const vt = info.vung === "vo-tan";
  const coTiep = info.thang && (vt || info.i + 1 < dsTran(info.vung).length);
  khoi.push(el("div", "hang",
    coTiep ? nut(chu(vt ? "tran.tiep-vt" : "tran.tiep"), () => xong("tiep"), "chinh") : null,
    (vt || info.i === "noi-loan") && info.thang ? null : nut(chu("tran.lai"), () => xong("lai")),
    nut(chu("tran.ve"), () => xong("ve"))));
  // đóng bảng sớm thì thôi diễn, tiền bay vào ví ngay
  let hen = [], dungDem = [], daTha = false;
  const tha = () => { if (daTha || !info.thang) return; daTha = true; thaVi(hangThuong?.isConnected ? hangThuong : null); };
  moBang(info.ten + " · " + chu(info.thang ? "tran.thang" : "tran.thua"), khoi, () => { hen.forEach(clearTimeout); dungDem.forEach((f) => f()); tha(); sau(chon); });
  if (!info.thang) return;
  const k = info.kq, T = 380;
  for (let i = 0; i < info.sao; i++) hen.push(setTimeout(() => { saoBat[i].classList.add("bat"); phat("sao", 1 + i * 0.12); }, 350 + i * T));
  const t1 = 350 + info.sao * T + 100;
  hen.push(setTimeout(() => {
    dungDem.push(demSo(0, k.xu, 700, (n) => { soXu.textContent = n; }, true));
    if (soDa) dungDem.push(demSo(0, k.da, 700, (n) => { soDa.textContent = n; }));
  }, t1));
  hen.push(setTimeout(tha, t1 + 950));
}
let saoBat = [], soXu = null, soDa = null;

// Chọn thuốc mang vào trận (tối đa 3 loại). xong() sau khi đổi.
export function moChonThuoc(xong) {
  let chon = loaiMang();
  const ve = () => {
    const co = dsCoThuoc(), ds = el("div", "luoi-chon");
    for (const id of co) {
      const dang = chon.includes(id), so = van().nha.kho.thuoc[id] || 0;
      const b = el("button", "o-chon nho" + (dang ? " dang" : ""), img(anhThuoc(id)), el("b", "", chu("thuoc." + id)),
        el("small", "", `×${Math.min(so, NEM.moiLoai)} · ` + chu("nem." + id)));
      b.addEventListener("click", () => {
        if (dang) chon = chon.filter((x) => x !== id);
        else if (chon.length < NEM.toiDaLoai) chon = [...chon, id];
        datLoaiMang(chon); xong?.(); ve();
      });
      ds.append(b);
    }
    moBang(chu("tran.mang-thuoc"), [
      el("p", "goi-y", chu(co.length ? "tran.goi-thuoc" : "tran.chua-co-thuoc")),
      ds,
      el("p", "goi-y nho", chu("tran.luat-nem")),
    ]);
  };
  ve();
}

// mã kết quả đánh thành bạn: ô chữ + nút sao chép (giống ô xuất mã thành)
function khoiMaKQ(ma) {
  const o = el("textarea", "o-ma"); o.readOnly = true; o.value = ma; o.rows = 2;
  o.addEventListener("focus", () => o.select());
  const daChep = el("small", "goi-y nho"); daChep.hidden = true;
  return [el("p", "goi-y nho", chu("ban.goi-kq")), o,
    el("div", "hang", nut(chu("ban.chep"), async () => {
      try { await navigator.clipboard.writeText(ma); daChep.textContent = chu("ban.da-chep"); }
      catch { o.focus(); o.select(); daChep.textContent = chu("ban.chep-tay"); }
      daChep.hidden = false;
    })), daChep];
}
