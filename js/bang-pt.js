// Bảng Phù thủy (Đợt 2 phiên 3): cấp + KN, chỉ số, lực chiến; thẻ Trang bị (5 ô) và thẻ Skill (cây 3 nhánh).
import { t as chu } from "./chu.js";
import { el, moBang } from "./bang.js";
import { van } from "./luu.js";
import { anhXu } from "./hinh-vat.js";
import * as P from "./phu-thuy-cap.js";
import { CAP, THU_TU_CHI_SO, THU_TU_DO, NANG_TOI_DA, NHANH, THU_TU_NHANH, SK_TOI_DA, canCap, anhSk } from "./pt-du-lieu.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
const xu = (n) => el("span", "xu", img(anhXu()), String(n));
// chỉ số dạng chữ: { phep: 3, mau: 20 } → "Phép +3 · Máu +20"
const chiChu = (c) => THU_TU_CHI_SO.filter((k) => c[k]).map((k) => `${chu("cs." + k)} +${c[k]}${k === "toc" ? "%" : ""}`).join(" · ");

let the = "do"; // thẻ đang mở: "do" | "sk"

export function moBangPT(capNhat) {
  const ve = () => {
    const n = van().nha, cs = P.chiSo(), cap = P.capPT(), toiDa = cap >= CAP.toiDa;
    const dau = el("div", "pt-dau",
      img(`hinh/phu-thuy/${n.phuThuy || "nu-tre"}/portrait.png`, "pt-mat"),
      el("div", "pt-thong",
        el("b", "", n.tenPT || chu("pt." + (n.phuThuy || "nu-tre"))),
        el("div", "", chu("pt.cap") + " " + cap + (toiDa ? " · " + chu("pt.toi-da") : "")),
        toiDa ? null : el("div", "thanh-kn", el("i", "", null)),
        toiDa ? null : el("small", "", `${chu("pt.kn")} ${P.knPT()}/${P.knCan()}`)),
      el("div", "pt-lc", el("small", "", chu("lc.ta")), el("b", "", String(P.lucChienTa()))));
    const thanh = dau.querySelector(".thanh-kn i");
    if (thanh) thanh.style.width = Math.min(100, (P.knPT() / P.knCan()) * 100) + "%";
    const chiSo = el("div", "pt-cs",
      ...THU_TU_CHI_SO.map((k) => el("span", "", el("small", "", chu("cs." + k)), el("b", "", String(cs[k]) + (k === "toc" ? "%" : "")))),
      el("span", "", el("small", "", chu("cs.quan")), el("b", "", String(P.quanToiDa()))));
    const diem = P.diemSk();
    const tab = el("div", "pt-tab",
      nut(chu("pt.trang-bi"), () => { the = "do"; ve(); }, the === "do" ? "chinh" : ""),
      nut([chu("pt.skill"), diem ? el("i", "cham", String(diem)) : null], () => { the = "sk"; ve(); }, the === "sk" ? "chinh" : ""));
    moBang(chu("bang.pt"), [dau, chiSo, tab, ...(the === "do" ? theDo(ve) : theSk(ve)), el("p", "goi-y nho", chu("pt.goi-kn"))]);
  };
  const theDo = (lai) => {
    const n = van().nha, ds = el("div", "danh-sach");
    for (const id of THU_TU_DO) {
      const bac = P.bacDo(id), gia = P.giaDo(id), co = bac != null;
      const tieu = chu("do." + id) + (co && bac ? ` +${bac}` : "");
      const mo = co ? chiChu(P.chiDo(id, bac)) : chu("pt.chua-co");
      const sau = gia == null ? null : chiChu(P.chiDo(id, co ? bac + 1 : 0));
      ds.append(el("div", "dong do" + (co ? "" : " chua"),
        img(`hinh/tran-icon/${id}.png`, "icon do-anh"),
        el("span", "ten", tieu, el("br"), el("small", "", mo), sau && co ? el("small", "sau", " → " + sau) : null),
        gia == null ? el("small", "toi-da", chu("pt.toi-da"))
          : nut([chu(co ? "pt.nang" : "nut.mua") + " ", xu(gia)], () => { if (P.muaDo(id)) { capNhat?.(); lai(); } }, "nho" + (n.xu < gia ? " tat" : co ? "" : " chinh"))));
    }
    return [el("p", "goi-y", chu("pt.goi-do").replace("{n}", NANG_TOI_DA)), ds];
  };
  const theSk = (lai) => {
    const khoi = [el("p", "goi-y", chu("pt.goi-sk").replace("{d}", P.diemSk()))];
    // Thuốc Hối Hận (công thức bí mật): có lọ trong túi và đã tiêu điểm thì hiện nút uống để tẩy điểm
    const hh = van().nha.kho.thuoc["hoi-han"] || 0, dd = P.diemDaDung();
    if (hh) khoi.push(el("div", "dong hoi-han", img("hinh/icon/hoi-han.png"),
      el("span", "ten", chu("thuoc.hoi-han") + " ×" + hh, el("br"), el("small", "", chu(dd ? "hh.goi" : "hh.chua").replace("{n}", dd))),
      nut(chu("hh.uong"), () => { if (P.uongHoiHan()) { capNhat?.(); lai(); } }, "nho" + (dd ? " chinh" : " tat"))));
    for (const nh of THU_TU_NHANH) {
      const ds = el("div", "danh-sach");
      for (const id of NHANH[nh]) {
        const k = P.capSk(id), chan = P.chanSk(id);
        const hien = k ? moTaSk(id, P.soSk(id, k)) : chu("pt.chua-hoc");
        const sau = k < SK_TOI_DA ? moTaSk(id, P.soSk(id, k + 1)) : null;
        const lyDo = chan === "can-cap" ? chu("pt.can-cap").replace("{n}", canCap[k]) : chan === "chua-mo" ? chu("pt.chua-mo") : null;
        ds.append(el("div", "dong sk" + (k ? "" : " chua"),
          img(anhSk(id), "icon sk-anh"),
          el("span", "ten", chu("sk." + id) + " ", el("small", "cap-sk", "★".repeat(k), el("i", "", "★".repeat(SK_TOI_DA - k))), el("br"),
            el("small", "", chu("skmo." + id)), el("br"),
            el("small", "", hien), sau ? el("small", "sau", (k ? " → " : " · ") + sau) : null,
            lyDo ? el("small", "canh-bao", " · " + lyDo) : null),
          chan === "toi-da" ? el("small", "toi-da", chu("pt.toi-da"))
            : nut(chu(k ? "pt.nang" : "pt.hoc") + " (1)", () => { if (P.hocSk(id)) { capNhat?.(); lai(); } }, "nho" + (chan ? " tat" : " chinh"))));
      }
      khoi.push(el("h3", "", chu("nhanh." + nh)), ds);
    }
    return khoi;
  };
  ve();
}

// mô tả số của skill ở một cấp
function moTaSk(id, s) {
  if (!s) return "";
  return chu("sks." + id).replace(/\{(\w+)\}/g, (_, k) => s[k]);
}
