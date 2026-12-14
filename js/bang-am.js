// Nút loa trên thanh trên + bảng chỉnh âm thanh (nhạc nền, hiệu ứng, tắt hết).
import { t as chu } from "./chu.js";
import { el, moBang } from "./bang.js";
import { caiDat, datAm, phat } from "./am-thanh.js";
import { vat, o } from "./ve.js";

const $ = (s) => document.querySelector(s);
// loa pixel 14×14; tắt thì thêm dấu gạch chéo đỏ
const anhLoa = (tat) => vat(14, 14, (g) => {
  const c = "#f2e6c8";
  o(g, 1, 5, 3, 4, c); o(g, 4, 4, 1, 6, c); o(g, 5, 3, 1, 8, c); o(g, 6, 2, 1, 10, c);
  if (tat) for (let i = 0; i < 6; i++) { o(g, 8 + i, 4 + i, 1, 1, "#e0503a"); o(g, 13 - i, 4 + i, 1, 1, "#e0503a"); }
  else { o(g, 8, 5, 1, 4, c); o(g, 10, 3, 1, 8, c); o(g, 12, 1, 1, 12, c); }
}).toDataURL();

export function veNutAm() {
  const b = $("#nut-am"), tat = caiDat().tat;
  const i = new Image(); i.src = anhLoa(tat); i.alt = ""; i.className = "icon loa";
  b.replaceChildren(i);
  b.title = chu("bang.am"); b.setAttribute("aria-label", chu("bang.am"));
}

export function moBangAm() {
  const ve = () => {
    const c = caiDat();
    const thanh = (khoa, ten, thu) => {
      const r = el("input", "keo-am");
      Object.assign(r, { type: "range", min: 0, max: 100, step: 5, value: Math.round(c[khoa] * 100) });
      r.setAttribute("aria-label", chu(ten));
      r.addEventListener("input", () => datAm({ [khoa]: r.value / 100 }));
      r.addEventListener("change", () => phat(thu));
      return el("label", "dong-am", el("span", "", chu(ten)), r);
    };
    const nutTat = el("button", "nut" + (c.tat ? " chinh" : ""), chu(c.tat ? "am.bat" : "am.tat"));
    nutTat.addEventListener("click", () => { datAm({ tat: !caiDat().tat }); veNutAm(); ve(); });
    const nutThu = el("button", "nut", chu("am.thu"));
    nutThu.addEventListener("click", () => phat("xu-to"));
    $("#bang-than").replaceChildren(
      thanh("nhac", "am.nhac", "bam"), thanh("hieuUng", "am.hieu-ung", "xu"),
      el("div", "hang", nutTat, nutThu),
      el("p", "goi-y", chu("am.goi")), el("p", "goi-y nho", chu("am.iphone")),
    );
  };
  moBang(chu("bang.am"), []);
  ve();
}
