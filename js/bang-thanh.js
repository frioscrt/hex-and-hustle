// Bảng "Thành bạn bè" (đánh thành bạn qua mã): thẻ Thành của tớ (xếp 3 đợt, xuất mã) và thẻ Đánh thành bạn (dán mã, xem, đánh).
import { t as chu } from "./chu.js";
import { el, moBang, dongBang } from "./bang.js";
import { van } from "./luu.js";
import { QUAN, THU_TU_QUAN } from "./tran-du-lieu.js";
import { daCo, saoTH, capTH } from "./trieu-hoi.js";
import { lucChienTa, lucChienTran } from "./phu-thuy-cap.js";
import { matQuan } from "./bang-th.js";
import * as TB from "./thanh-ban.js";
import { anhXu } from "./hinh-vat.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
const da = (n) => el("span", "xu da", img("hinh/tran-icon/da-hon.png"), String(n));
const xu = (n) => el("span", "xu", img(anhXu()), String(n));

let the = "ta"; // "ta" | "ban"
let dotChon = 0; // đợt đang thêm thuộc hạ
let maDan = ""; // mã đang dán
let maXuat = null; // mã vừa xuất (hiện ô sao chép)

// danhThanh(th): bắt đầu trận với thành đã đọc
export function moBangThanh(danhThanh) {
  const ve = () => {
    const tab = el("div", "pt-tab",
      nut(chu("ban.the-ta"), () => { the = "ta"; ve(); }, the === "ta" ? "chinh" : ""),
      nut(chu("ban.the-ban"), () => { the = "ban"; ve(); }, the === "ban" ? "chinh" : ""));
    moBang(chu("ban.ten"), [tab, ...(the === "ta" ? theTa(ve) : theBan(ve))], () => { maXuat = null; });
  };

  const hangDot = (ds, k, sua) => {
    const o = ds.map((l, i) => {
      const b = el("button", "o-thanh", matQuan(l, "doi-mat sao-" + saoTH(l)));
      b.title = chu("quan." + l);
      if (sua) b.addEventListener("click", (e) => { e.stopPropagation(); TB.boKhoiDot(k, i); maXuat = null; ve(); });
      return b;
    });
    return o;
  };

  const theTa = (lai) => {
    const dot = TB.dotThu(), n = van().nha;
    const bao = el("p", "canh-bao"); bao.hidden = true;
    const khoi = [el("p", "goi-y", chu("ban.goi-ta"))];
    dot.forEach((ds, k) => {
      const h = el("div", "thanh-dot" + (k === dotChon ? " dang" : ""),
        el("div", "thanh-dot-dau", el("b", "", chu("tran.dot") + " " + (k + 1)), el("small", "", `${TB.diemCua(ds)}/${TB.THANH.diemDot[k]} ${chu("th.diem")}`)),
        el("div", "thanh-dot-quan", ...hangDot(ds, k, true), ds.length ? null : el("small", "goi-y nho", chu("ban.dot-trong"))));
      h.addEventListener("click", () => { dotChon = k; lai(); });
      khoi.push(h);
    });
    khoi.push(el("div", "thanh-dot trum",
      el("div", "thanh-dot-dau", el("b", "", chu("ban.trum")), el("small", "", chu("ban.pt-cap").replace("{ten}", n.tenPT || chu("ban.vo-danh")).replace("{n}", n.pt?.cap || 1))),
      el("div", "thanh-dot-quan", img(`hinh/phu-thuy/${n.phuThuy || "nu-tre"}/portrait.png`, "pt-mat"))));
    // thuộc hạ đã có: bấm để thêm vào đợt đang chọn
    khoi.push(el("p", "goi-y nho", chu("ban.them-vao").replace("{n}", dotChon + 1)), bao);
    const luoi = el("div", "thanh-chon");
    for (const l of THU_TU_QUAN.filter(daCo)) {
      const b = el("button", "o-thanh", matQuan(l, "doi-mat sao-" + saoTH(l)), el("small", "", `${QUAN[l].gia}`));
      b.title = chu("quan." + l);
      b.addEventListener("click", () => {
        const loi = TB.themVaoDot(dotChon, l);
        if (loi) { bao.textContent = chu("ban.loi-" + loi); bao.hidden = false; return; }
        maXuat = null; lai();
      });
      luoi.append(b);
    }
    khoi.push(luoi);
    // lực chiến thành + xuất mã
    const th = TB.docMa(TB.xuatMa()), lc = lucChienTran(TB.tranBan(th));
    khoi.push(el("p", "", chu("ban.lc-thanh") + " ", el("b", "", "⚔ " + lc)));
    khoi.push(el("div", "hang",
      nut(chu("ban.xuat"), () => { if (!TB.coQuanThu()) { bao.textContent = chu("ban.loi-trong"); bao.hidden = false; return; } maXuat = TB.xuatMa(); lai(); }, "chinh"),
      nut(chu("ban.thu"), () => { dongBang(); danhThanh(TB.docMa(TB.xuatMa())); })));
    if (maXuat) {
      const o = el("textarea", "o-ma"); o.readOnly = true; o.value = maXuat; o.rows = 3;
      o.addEventListener("focus", () => o.select());
      const daChep = el("small", "goi-y nho"); daChep.hidden = true;
      khoi.push(el("p", "goi-y nho", chu("ban.goi-xuat")), o,
        el("div", "hang", nut(chu("ban.chep"), async () => {
          try { await navigator.clipboard.writeText(maXuat); daChep.textContent = chu("ban.da-chep"); }
          catch { o.focus(); o.select(); daChep.textContent = chu("ban.chep-tay"); }
          daChep.hidden = false;
        }, "chinh")), daChep);
    }
    return khoi;
  };

  const theBan = (lai) => {
    const o = el("textarea", "o-ma"); o.rows = 3; o.placeholder = chu("ban.dan-day"); o.value = maDan;
    o.addEventListener("input", () => { maDan = o.value; });
    const khoi = [el("p", "goi-y", chu("ban.goi-ban")), o, el("div", "hang", nut(chu("ban.doc"), () => { maDan = o.value; lai(); }, "chinh"))];
    if (!maDan.trim()) return khoi;
    const th = TB.docMa(maDan);
    if (!th) { khoi.push(el("p", "canh-bao", chu("ban.ma-hong"))); return khoi; }
    const t = TB.tranBan(th), ta = lucChienTa(), th2 = TB.thuongBan(t);
    khoi.push(el("div", "thanh-xem",
      img(`hinh/phu-thuy/${th.hinh}/portrait.png`, "pt-mat to"),
      el("div", "", el("b", "ten-to", t.cuaTa ? chu("ban.thanh-ta") : chu("ban.thanh-cua").replace("{ten}", th.ten || chu("ban.vo-danh"))),
        el("small", "", chu("ban.pt-cap").replace("{ten}", th.ten || chu("ban.vo-danh")).replace("{n}", th.cap)),
        el("p", "", chu("ban.lc-thanh") + " ", el("b", t.lc > ta ? "manh-hon" : "yeu-hon", "⚔ " + t.lc), "  ·  " + chu("lc.ta") + " ", el("b", "", "⚔ " + ta)))));
    th.d.forEach((ds, k) => {
      if (!ds.length) return;
      khoi.push(el("div", "thanh-dot", el("div", "thanh-dot-dau", el("b", "", chu("tran.dot") + " " + (k + 1))),
        el("div", "thanh-dot-quan", ...ds.map((l) => { const s = el("span", "o-thanh", matQuan(l, "doi-mat sao-" + th.q[l][0])); s.title = chu("quan." + l) + " · " + chu("th.cap").replace("{n}", th.q[l][1]); return s; }))));
    });
    khoi.push(el("p", "goi-y", !th2 ? chu("ban.khong-thuong") : th2.dau ? [chu("ban.thuong") + " ", xu(th2.xu), " ", da(th2.da), " + " + th2.quy + " " + chu("quy")] : [chu("ban.thuong-lai") + " ", xu(th2.xu)]));
    khoi.push(el("div", "hang", nut(chu("ban.danh"), () => { dongBang(); danhThanh(th); }, "to-nut chinh")));
    return khoi;
  };
  ve();
}
