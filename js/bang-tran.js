// Bảng của phần đánh chiếm: chọn trận trong vùng, kết quả trận.
import { BANNER_VUNG } from "./trieu-hoi.js";
import { t as chu } from "./chu.js";
import { el, moBang, dongBang } from "./bang.js";
import { dsTran, saoCua, moTran, daChiem, dsCoThuoc, loaiMang, datLoaiMang, daLai } from "./chiem.js";
import { anhNL, anhXu, anhThuoc } from "./hinh-vat.js";
import { NEM } from "./tran-du-lieu.js";
import { van } from "./luu.js";
import { lucChienTa, lucChienTran, capPT } from "./phu-thuy-cap.js";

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
  moBang(chu("vat." + vung), [
    el("p", "goi-y", chu(daChiem(vung) ? "tran.da-chiem" : "tran.goi-" + vung)),
    el("p", "lc-ta", chu("lc.ta") + " ", el("b", "", String(ta)), " · " + chu("pt.cap") + " " + capPT()),
    ds,
    el("p", "goi-y nho", chu("tran.luat")),
  ]);
}

// info: { thang, sao, kq: { xu, da, quy, dau, chiemVung }, i, ten }; sau("lai" | "tiep" | "ve")
export function moKetQua(info, sau) {
  let chon = "lai";
  const xong = (lam) => { chon = lam; dongBang(); };
  const khoi = [];
  if (info.thang) {
    const k = info.kq;
    khoi.push(el("p", "ket-sao", sao(info.sao)),
      el("p", "", chu(info.sao === 3 ? "tran.sao-3" : info.sao === 2 ? "tran.sao-2" : "tran.sao-1")),
      el("div", "hang thuong", xu(k.xu), k.da ? da(k.da) : null, ...k.quy.map((id) => el("span", "xu", img(anhNL(id, true)), "★"))));
    khoi.push(dongKN(k), dongKNTH(k.th));
    if (k.chiemVung) khoi.push(el("p", "chiem", chu("tran.chiem-" + info.vung)));
    if (k.chiemVung && BANNER_VUNG[info.vung]) khoi.push(el("p", "chiem", chu("tran.banner-moi").replace("{ten}", chu("bn." + info.vung))));
    else if (!k.dau) khoi.push(el("p", "goi-y", chu("tran.danh-lai-it")));
  } else khoi.push(el("p", "", chu(info.hetGio ? "tran.het-gio" : "tran.thua-loi")), el("p", "goi-y", chu("tran.thua-goi-" + info.vung.slice(5))), info.kq ? dongKN(info.kq) : null, dongKNTH(info.kq?.th));
  if (info.kq?.no) khoi.push(el("p", "goi-y", chu("tran.doi-no").replace("{n}", ""), xu(info.kq.no)));
  const dung = Object.entries(info.daNem || {}).filter(([, n]) => n);
  if (dung.length) khoi.push(el("p", "goi-y", chu("tran.da-dung") + " ", ...dung.map(([id, n]) => el("span", "xu", img(anhThuoc(id)), "×" + n))));
  const coTiep = info.thang && info.i + 1 < dsTran(info.vung).length;
  khoi.push(el("div", "hang",
    coTiep ? nut(chu("tran.tiep"), () => xong("tiep"), "chinh") : null,
    nut(chu("tran.lai"), () => xong("lai")),
    nut(chu("tran.ve"), () => xong("ve"))));
  moBang(info.ten + " · " + chu(info.thang ? "tran.thang" : "tran.thua"), khoi, () => sau(chon));
}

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
