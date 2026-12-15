// Bảng Thuộc hạ (Đợt 3 phiên 1): thẻ Triệu hồi (banner, gọi 1 / 10) và thẻ Đội hình (chọn tối đa DOI_HINH loại mang vào trận).
// Hình thuộc hạ: tờ N/O/P. Loại nào chưa có tờ (hinhTam) thì mượn chân dung 3 quân có sẵn, nhuộm theo hệ (giống trong trận).
import { t as chu } from "./chu.js";
import { el, moBang } from "./bang.js";
import { van } from "./luu.js";
import { QUAN, THU_TU_QUAN, DOI_HINH, CHIEU, hinhQuan, locQuan } from "./tran-du-lieu.js";

// mô tả chiêu riêng: {ten} lấy số trong CHIEU, {ten%} đổi ra phần trăm
export const moChieu = (id) => chu("chieu-mo." + id).replace(/\{(\w+)(%?)\}/g, (_, k, pt) => { const v = CHIEU[id][k]; return pt ? Math.round(v * 100) : v; });
import * as TH from "./trieu-hoi.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
const da = (n) => el("span", "xu da", img("hinh/tran-icon/da-hon.png"), String(n));
const he = (h) => img(`hinh/tran-icon/he-${h}.png`, "icon he");
// chân dung thuộc hạ (ảnh thật nếu đã có tờ, không thì ảnh tạm nhuộm màu)
// Trả về khung (span) bọc ảnh. Chân dung 3 quân có sẵn có dải tên tiếng Anh vẽ dưới khung: lớp "cat" cắt bỏ.
export function matQuan(id, cls = "th-mat", loc = locQuan(id)) {
  const i = img(`hinh/quan/${hinhQuan(id)}-the.png`, "");
  if (loc !== "none") i.style.filter = loc;
  return el("span", "khung-mat " + cls + (QUAN[hinhQuan(id)].bac === "san" ? " cat" : ""), i);
}

let the = "goi"; // "goi" | "doi"
let vuaGoi = null; // kết quả lần gọi gần nhất, hiện trên đầu thẻ Triệu hồi

export function moBangTH(capNhat) {
  const ve = () => {
    const tab = el("div", "pt-tab",
      nut(chu("th.goi"), () => { the = "goi"; ve(); }, the === "goi" ? "chinh" : ""),
      nut(chu("th.doi"), () => { the = "doi"; vuaGoi = null; ve(); }, the === "doi" ? "chinh" : ""));
    moBang(chu("bang.th"), [tab, ...(the === "goi" ? theGoi(ve) : theDoi(ve))], () => { vuaGoi = null; });
  };

  const theGoi = (lai) => {
    const n = van().nha, khoi = [];
    if (vuaGoi) {
      const luoi = el("div", "th-ket");
      vuaGoi.forEach((x, k) => {
        const o = el("div", `th-the bac-${x.bac}`, matQuan(x.id), el("b", "", chu("quan." + x.id)),
          el("small", x.moi ? "moi" : "", x.moi ? chu("th.moi") : [img(`hinh/trieu-hoi/manh-${x.bac}.png`, "icon manh"), chu("th.manh").replace("{n}", x.manh)]), el("i", "bac", x.bac));
        o.style.animationDelay = k * 0.12 + "s";
        luoi.append(o);
      });
      khoi.push(el("h3", "", chu("th.ket-qua")), luoi);
    }
    if (TH.coQua()) {
      khoi.push(el("div", "dong qua-kt", el("span", "ten", chu("th.qua").replace("{n}", TH.BANNER.qua)),
        nut(chu("th.nhan"), () => { if (TH.nhanQua()) { capNhat?.(); lai(); } }, "nho chinh")));
    }
    const tl = TH.BANNER.tiLe, pc = (x) => +(x * 100).toFixed(1);
    khoi.push(el("div", "banner",
      el("div", "banner-anh", ...TH.dsBac("SSR").slice(0, 3).map((id) => matQuan(id, "banner-mat"))),
      el("b", "", chu("th.banner")),
      el("p", "goi-y", chu("th.banner-mo")),
      el("p", "goi-y nho", chu("th.ti-le").replace("{ssr}", pc(tl.SSR)).replace("{sr}", pc(tl.SR)).replace("{r}", pc(1 - tl.SSR - tl.SR))),
      el("p", "goi-y nho", chu("th.bao-hiem").replace("{n}", TH.conBaoHiem())),
      el("p", "", chu("th.co-da") + " ", da(n.da || 0)),
      el("div", "hang",
        ...[1, 10].map((k) => nut([chu("th.goi-" + k) + " ", da(TH.giaGoi(k))], () => {
          const kq = TH.goi(k);
          if (!kq) return;
          vuaGoi = kq; capNhat?.(); lai();
        }, "to-nut" + (TH.duDa(k) ? (k === 10 ? " chinh" : "") : " tat")))),
      TH.duDa(1) ? null : el("p", "goi-y nho", chu("th.thieu-da"))));
    return khoi;
  };

  const theDoi = (lai) => {
    const doi = TH.doiHinh(), co = THU_TU_QUAN.filter(TH.daCo).length;
    let bao = null;
    const o = doi.map((id) => matQuan(id, "doi-mat"));
    while (o.length < DOI_HINH) o.push(el("span", "khung-mat doi-mat trong"));
    const ds = el("div", "th-luoi");
    for (const id of THU_TU_QUAN) {
      const q = QUAN[id], dang = doi.includes(id), coRoi = TH.daCo(id), m = TH.manh(id);
      const so = q.vai === "ho-tro" ? `${chu("th.hoi")} ${q.hoi}` : `${chu("th.cong")} ${q.cong}`;
      const mat = matQuan(id, "th-mat", coRoi ? locQuan(id) : "brightness(0) opacity(0.55)"); // chưa có: chỉ thấy bóng
      const b = el("button", `th-o bac-${q.bac}` + (dang ? " dang" : "") + (coRoi ? "" : " chua"),
        mat,
        el("b", "", chu("quan." + id)),
        el("small", "", he(q.he), " " + chu("vai." + q.vai)),
        el("small", "", `${chu("cs.mau")} ${q.mau} · ${so} · ${chu("th.diem")} ${q.gia}`),
        CHIEU[id] ? el("small", "chieu", "✦ " + chu("chieu." + id)) : null,
        CHIEU[id] ? el("small", "chieu-mo", moChieu(id)) : null,
        el("small", "", coRoi ? (dang ? "✓ " + chu("th.trong-doi") : m ? [img(`hinh/trieu-hoi/manh-${q.bac}.png`, "icon manh"), chu("th.manh-co").replace("{n}", m)] : "") : chu("th.chua-co")),
        el("i", "bac", q.bac === "san" ? chu("bac.san") : q.bac));
      b.title = chu("thn." + id);
      b.addEventListener("click", () => {
        const ly = TH.doiQuan(id);
        if (ly) { bao.textContent = chu("th." + (ly === "chua-co" ? "chua-goi" : ly)).replace("{n}", DOI_HINH); bao.hidden = false; return; }
        capNhat?.(); lai();
      });
      ds.append(b);
    }
    bao = el("p", "canh-bao"); bao.hidden = true;
    return [
      el("p", "goi-y", chu("th.doi-goi").replace("{n}", DOI_HINH)),
      el("div", "doi-hang", ...o),
      bao,
      el("p", "goi-y nho", chu("th.bo-suu-tap").replace("{co}", co).replace("{tong}", THU_TU_QUAN.length)),
      ds,
    ];
  };
  ve();
}
