// Bảng của phần đánh chiếm: chọn trận trong vùng, kết quả trận.
import { t as chu } from "./chu.js";
import { el, moBang, dongBang } from "./bang.js";
import { dsTran, saoCua, moTran, daChiem } from "./chiem.js";
import { anhNL, anhXu } from "./hinh-vat.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
const sao = (n, tong = 3) => el("span", "sao-tran", "★".repeat(n), el("i", "", "★".repeat(tong - n)));
const da = (n) => el("span", "xu da", img("hinh/tran-icon/da-hon.png"), String(n));
const xu = (n) => el("span", "xu", img(anhXu()), String(n));

// chon(i) khi bấm Đánh
export function moChonTran(vung, chon) {
  const ds = el("div", "danh-sach");
  dsTran(vung).forEach((t, i) => {
    const mo = moTran(vung, i), s = saoCua(vung, t.id);
    const thuong = el("small", "", s ? [chu("tran.danh-lai") + " ", xu(Math.ceil(t.thuong.xu / 2))] : [xu(t.thuong.xu), " ", da(t.thuong.da), " + " + t.thuong.quy + " " + chu("quy")]);
    ds.append(el("div", "dong" + (mo ? "" : " khoa"),
      el("span", "ten", (t.trum ? "👑 " : `${i + 1}. `) + chu("tran." + t.id), el("br"), thuong),
      s ? sao(s) : null,
      nut(chu(mo ? "tran.danh" : "tran.khoa"), () => { if (mo) { dongBang(); chon(i); } }, mo ? "nho chinh" : "nho tat")));
  });
  moBang(chu("vat." + vung), [
    el("p", "goi-y", chu(daChiem(vung) ? "tran.da-chiem" : "tran.goi-vung")),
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
    if (k.chiemVung) khoi.push(el("p", "chiem", chu("tran.chiem-vung")));
    else if (!k.dau) khoi.push(el("p", "goi-y", chu("tran.danh-lai-it")));
  } else khoi.push(el("p", "", chu("tran.thua-loi")), el("p", "goi-y", chu("tran.thua-goi")));
  const coTiep = info.thang && info.i + 1 < dsTran(info.vung).length;
  khoi.push(el("div", "hang",
    coTiep ? nut(chu("tran.tiep"), () => xong("tiep"), "chinh") : null,
    nut(chu("tran.lai"), () => xong("lai")),
    nut(chu("tran.ve"), () => xong("ve"))));
  moBang(info.ten + " · " + chu(info.thang ? "tran.thang" : "tran.thua"), khoi, () => sau(chon));
}
