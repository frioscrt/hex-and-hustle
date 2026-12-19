// Bảng Thuộc hạ (Đợt 3 phiên 1): thẻ Triệu hồi (banner, gọi 1 / 10) và thẻ Đội hình (chọn tối đa DOI_HINH loại mang vào trận).
// Hình thuộc hạ: tờ N/O/P. Loại nào chưa có tờ (hinhTam) thì mượn chân dung 3 quân có sẵn, nhuộm theo hệ (giống trong trận).
import { t as chu } from "./chu.js";
import { el, moBang } from "./bang.js";
import { van } from "./luu.js";
import { QUAN, THU_TU_QUAN, DOI_HINH, CHIEU, CHIEU_CUOI, NO, hinhQuan, locQuan } from "./tran-du-lieu.js";

// mô tả chiêu riêng: {ten} lấy số trong CHIEU, {ten%} đổi ra phần trăm
// mô tả chiêu cuối (Đợt 7 phiên 1), cùng cách thay số
export const moCC = (id) => chu("cc-mo." + id).replace(/\{(\w+)(%?)\}/g, (_, k, pt) => { const v = CHIEU_CUOI[id][k]; return pt ? Math.round(v * 100) : v; });
export const moChieu = (id) => chu("chieu-mo." + id).replace(/\{(\w+)(%?)\}/g, (_, k, pt) => { const v = CHIEU[id][k]; return pt ? Math.round(v * 100) : v; });
import * as TH from "./trieu-hoi.js";
import * as TC from "./th-cap.js";
import { SAO, CAP_TH } from "./th-du-lieu.js";
import { anhThuoc } from "./hinh-vat.js";
import { hoatCanhGoi } from "./hoat-canh-goi.js";
import { soDo, dongTam } from "./tam-danh.js";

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

// hàng sao: sao vàng đã có, sao rỗng còn lại tới 5
const hangSao = (n, cls = "hang-sao") => el("span", cls, ...Array.from({ length: SAO.toiDa }, (_, k) => img(`hinh/trieu-hoi/${k < n ? "sao" : "sao-rong"}.png`, "icon sao")));
// khung chân dung đổi theo sao: 3 sao viền bạc, 5 sao viền cầu vồng (lớp sao-N trên khung)
const lopSao = (id) => (TH.daCo(id) ? " sao-" + TH.saoTH(id) : "");

export const MO_HS = [1, 3, 5]; // sao cần để mở từng mẩu hồ sơ nhân sự (nháp)
let the = "goi"; // "goi" | "doi"
let manTruoc = ""; // màn vừa vẽ (để biết lúc nào cuộn về đầu)
let xem = null; // thuộc hạ đang xem chi tiết trong thẻ Đội hình (null = lưới)
let vuaGoi = null; // kết quả lần gọi gần nhất, hiện trên đầu thẻ Triệu hồi
let bn = null; // banner đang xem (id vùng hoặc TH.BANNER_THUONG); null = banner vùng nếu có

export function moBangTH(capNhat) {
  // banner vùng mới mở: lần đầu mở bảng thì nhảy thẳng vào banner đó
  if (TH.coBannerMoi()) { the = "goi"; bn = TH.bannerVung(); }
  const ve = () => {
    const tab = el("div", "pt-tab",
      nut(chu("th.goi"), () => { the = "goi"; ve(); }, the === "goi" ? "chinh" : ""),
      nut(chu("th.doi"), () => { the = "doi"; vuaGoi = null; xem = null; ve(); }, the === "doi" ? "chinh" : ""));
    moBang(chu("bang.th"), [tab, ...(the === "goi" ? theGoi(ve) : xem ? theXem(ve) : theDoi(ve))], () => { vuaGoi = null; xem = null; });
    // đổi giữa lưới và chi tiết thì cuộn về đầu bảng
    const man = `${the}:${xem}`;
    if (man !== manTruoc) { for (let e = document.getElementById("bang-than"); e; e = e.parentElement) e.scrollTop = 0; manTruoc = man; }
  };

  const theGoi = (lai) => {
    const n = van().nha, khoi = [];
    if (vuaGoi) {
      const luoi = el("div", "th-ket");
      vuaGoi.forEach((x, k) => {
        const o = el("div", `th-the bac-${x.bac}`, matQuan(x.id), el("b", "", chu("quan." + x.id)),
          el("small", x.moi ? "moi" : "", x.moi ? chu("th.moi") : [img(`hinh/trieu-hoi/manh-${x.bac}.png`, "icon manh"), chu("th.manh").replace("{n}", x.manh)]), el("i", "bac", x.bac));
        if (x.noiBat) o.append(el("i", "noi-bat-nho", "★"));
        o.style.animationDelay = k * 0.04 + "s";
        luoi.append(o);
      });
      khoi.push(el("h3", "", chu("th.ket-qua")), luoi);
    }
    if (TH.coQua()) {
      khoi.push(el("div", "dong qua-kt", el("span", "ten", chu("th.qua").replace("{n}", TH.BANNER.qua)),
        nut(chu("th.nhan"), () => { if (TH.nhanQua()) { capNhat?.(); lai(); } }, "nho chinh")));
    }
    const tl = TH.BANNER.tiLe, pc = (x) => +(x * 100).toFixed(1);
    const ds = TH.dsBanner();
    if (!ds.includes(bn)) bn = ds[0];
    const xoay = bn === TH.BANNER_XOAY, vung = bn !== TH.BANNER_THUONG && !xoay ? bn : null, bv = TH.noiBatCua(bn);
    const moiMo = TH.coBannerMoi(), vungMoi = TH.bannerVung();
    if (vung && moiMo) { TH.daXemBanner(); capNhat?.(); }
    // chọn banner (chỉ hiện khi có hơn một banner). Banner vùng không mất nữa (Đợt 7): mọi vùng đã chiếm đều có nút.
    if (ds.length > 1) khoi.push(el("div", "chon-banner", ...ds.map((b) => {
      const ten = b === TH.BANNER_THUONG ? chu("th.banner") : b === TH.BANNER_XOAY ? chu("th.xoay") : chu("bn." + b);
      const k = nut(ten, () => { bn = b; vuaGoi = null; ve(); }, "nho" + (b === bn ? " chinh" : "") + (b === vungMoi && moiMo ? " moi-mo" : ""));
      return k;
    })));
    const ngay = TH.ngayMay(), mai = TH.xoayNgay(ngay + 1);
    const dauBanner = bv ? [
      el("span", "gioi-han", xoay ? chu("th.xoay-nhan") : chu("th.gioi-han").replace("{vung}", chu("vat." + vung))),
      el("b", "", xoay ? chu("th.xoay") : chu("bn." + vung)),
      el("div", "banner-noi-bat", matQuan(bv.noiBat, "noi-bat-mat"),
        el("div", "chu-nb", el("b", "", "★ " + chu("quan." + bv.noiBat)), el("small", "", xoay ? chu("thn." + bv.noiBat) : chu("bn-mo." + vung)))),
      el("p", "goi-y nho", chu("th.noi-bat").replaceAll("{ten}", chu("quan." + bv.noiBat)).replace("{p}", Math.round(bv.tiLe * 100)).replace("{ssr}", pc(tl.SSR))),
      xoay ? el("p", "goi-y nho", chu("th.xoay-mai").replace("{ten}", chu("quan." + mai))) : null,
      TH.chacNoiBat(bn) ? el("p", "goi-y nho giam", chu("th.chac-noi-bat").replace("{ten}", chu("quan." + bv.noiBat))) : null,
    ] : [
      el("div", "banner-anh", ...TH.dsBac("SSR").slice(-3).map((id) => matQuan(id, "banner-mat"))),
      el("b", "", chu("th.banner")),
      el("p", "goi-y", chu("th.banner-mo")),
      el("p", "goi-y nho", chu("th.co-moi")),
    ];
    khoi.push(el("div", "banner" + (bv ? " vung" : ""),
      ...dauBanner,
      el("p", "goi-y nho", chu("th.ti-le").replace("{ssr}", pc(tl.SSR)).replace("{sr}", pc(tl.SR)).replace("{r}", pc(1 - tl.SSR - tl.SR))),
      el("p", "goi-y nho", chu("th.bao-hiem").replace("{n}", TH.conBaoHiem())),
      TH.botGia() ? el("p", "goi-y nho giam", chu("th.giam-gia").replace("{n}", TH.botGia())) : null,
      el("p", "", chu("th.co-da") + " ", da(n.da || 0)),
      el("div", "hang",
        ...[1, 10].map((k) => nut([chu("th.goi-" + k) + " ", da(TH.giaGoi(k))], () => {
          const kq = TH.goi(k, bn);
          if (!kq) return;
          capNhat?.();
          // hoạt cảnh trước, xong mới hiện kết quả trong bảng
          hoatCanhGoi(kq, () => { vuaGoi = kq; lai(); });
        }, "to-nut" + (TH.duDa(k) ? (k === 10 ? " chinh" : "") : " tat")))),
      TH.duDa(1) ? null : el("p", "goi-y nho", chu("th.thieu-da")),
      ds.length === 1 ? el("p", "goi-y nho", chu("th.banner-vung-sau")) : null));
    return khoi;
  };

  // Đội hình (19/12, Clair chọn "đội B"): bấm thẻ là cho vào / rút khỏi đội luôn; nút ⓘ ở góc mở trang chi tiết.
  // 5 ô đội dính trên đầu khi cuộn, bấm ô để rút ra. Mỗi thẻ có sơ đồ ô tầm đánh + một dòng ngắn (Clair chọn "chiêu B").
  const theDoi = (lai) => {
    const doi = TH.doiHinh(), co = THU_TU_QUAN.filter(TH.daCo).length;
    const bao = el("p", "canh-bao bao-doi"); bao.hidden = true;
    const baoChu = (s, tot = false) => { bao.textContent = s; bao.className = "canh-bao bao-doi" + (tot ? " tot" : ""); bao.hidden = false; };
    const doiQ = (id) => {
      const vao = !TH.doiHinh().includes(id), ly = TH.doiQuan(id);
      if (ly) return baoChu(chu("th." + ly).replace("{n}", DOI_HINH));
      capNhat?.(); lai();
      // lai() vẽ lại cả bảng: báo trên bảng mới
      const b2 = document.querySelector(".bao-doi");
      if (b2) { b2.textContent = chu(vao ? "th.da-vao" : "th.da-rut").replace("{ten}", chu("quan." + id)); b2.className = "canh-bao bao-doi tot"; b2.hidden = false; }
    };
    const o = doi.map((id) => {
      const k = el("button", "o-doi", matQuan(id, "doi-mat" + lopSao(id)), el("i", "rut", "−"));
      k.title = chu("quan." + id);
      k.addEventListener("click", () => doiQ(id));
      return k;
    });
    while (o.length < DOI_HINH) o.push(el("span", "o-doi", el("span", "khung-mat doi-mat trong")));
    const ds = el("div", "th-luoi gon");
    for (const id of THU_TU_QUAN) {
      const q = QUAN[id], dang = doi.includes(id), coRoi = TH.daCo(id), m = TH.manh(id);
      const mat = matQuan(id, "th-mat" + lopSao(id), coRoi ? locQuan(id) : "brightness(0) opacity(0.55)"); // chưa có: chỉ thấy bóng
      const duSao = coRoi && q.bac !== "san" && !TC.chanSao(id);
      const b = el("div", `th-o bac-${q.bac}` + (dang ? " dang" : "") + (coRoi ? "" : " chua"),
        el("i", "bac", q.bac === "san" ? chu("bac.san") : q.bac),
        el("span", "gia-o", img("hinh/tran-icon/diem-goi.png", "icon"), String(q.gia)),
        mat,
        el("b", "", chu("quan." + id)),
        coRoi ? hangSao(TH.saoTH(id)) : null,
        el("small", "", he(q.he), " " + chu("vai." + q.vai) + (coRoi ? " · " + chu("th.cap").replace("{n}", TH.capTH(id)) : "")),
        el("span", "tam-o", soDo(id), el("small", "", dongTam(id))),
        CHIEU[id] ? el("small", "chieu", "✦ " + chu("chieu." + id)) : null,
        el("small", "trang-thai" + (duSao ? " du-sao" : dang ? " trong" : ""), coRoi ? (dang ? "✓ " + chu("th.trong-doi") : duSao ? "★ " + chu("th.du-sao") : m ? [img(`hinh/trieu-hoi/manh-${q.bac}.png`, "icon manh"), chu("th.manh-co").replace("{n}", m)] : "") : chu("th.chua-co")));
      b.setAttribute("role", "button");
      b.title = chu("thn." + id);
      b.addEventListener("click", () => {
        if (!coRoi) return baoChu(chu("th.chua-goi"));
        doiQ(id);
      });
      if (coRoi) {
        const i = el("button", "nut-i" + (duSao ? " cham" : ""), "i");
        i.setAttribute("aria-label", chu("th.xem-chi-tiet"));
        i.addEventListener("click", (e) => { e.stopPropagation(); xem = id; lai(); });
        b.append(i);
      }
      ds.append(b);
    }
    return [
      el("div", "doi-dinh", el("div", "doi-hang", ...o), bao),
      el("p", "goi-y nho", chu("th.bam-doi").replace("{n}", DOI_HINH) + " " + chu("th.bo-suu-tap").replace("{co}", co).replace("{tong}", THU_TU_QUAN.length)),
      ds,
    ];
  };
  // chi tiết một thuộc hạ: sao, cấp, chỉ số, chiêu; nút vào/rút đội, lên sao, cho uống Thuốc Kinh Nghiệm
  const theXem = (lai) => {
    const id = xem, q = QUAN[id], cs = TC.chiSoTH(id), sao = TH.saoTH(id), cap = TH.capTH(id);
    const dang = TH.doiHinh().includes(id);
    const bao = el("p", "canh-bao"); bao.hidden = true;
    const baoLoi = (k) => { bao.textContent = chu(k).replace("{n}", DOI_HINH); bao.hidden = false; };
    const baoDoi = el("p", "canh-bao"); baoDoi.hidden = true;
    const dong = (ten, gt, sau) => el("div", "dong", el("span", "ten", ten), el("b", "", String(gt)), sau != null ? el("small", "len", "→ " + sau) : null);
    // số sau khi lên sao kế (nếu còn lên được)
    const g = TC.giaSao(id), csSau = g ? TC.chiSoTH(id, sao + 1, cap) : null;
    const kn = TC.knTH(id), can = TC.knCanTH(id), tran = TC.chamTran(id);
    const khoi = [
      nut("‹ " + chu("th.ve-luoi"), () => { xem = null; lai(); }, "nho"),
      el("div", "th-xem bac-" + q.bac,
        matQuan(id, "xem-mat" + lopSao(id)),
        el("div", "th-xem-chu",
          el("b", "ten-to", chu("quan." + id)), el("i", "bac", q.bac === "san" ? chu("bac.san") : q.bac),
          hangSao(sao, "hang-sao to"),
          el("small", "", he(q.he), " " + chu("vai." + q.vai) + " · " + chu("th.diem") + " " + q.gia),
          el("small", "", chu("thn." + id))),
        // vào / rút đội ngay cạnh tên (trước đây nằm tận cuối trang)
        el("div", "xem-doi", nut(dang ? "− " + chu("th.rut") : "＋ " + chu("th.vao"), () => {
          const ly = TH.doiQuan(id);
          if (ly) { baoDoi.textContent = chu("th." + ly).replace("{n}", DOI_HINH); baoDoi.hidden = false; return; }
          capNhat?.(); lai();
        }, "to-nut" + (dang ? "" : " chinh")))),
      baoDoi,
      // tầm đánh: sơ đồ ô to + một dòng
      el("div", "tam-xem", soDo(id, "to"), el("div", "", el("b", "", chu("th.tam")), el("small", "", dongTam(id)))),
      // cấp + thanh KN
      el("div", "dong cap-th", el("span", "ten", chu("th.cap").replace("{n}", cap) + " / " + TC.capToiDaTH(id)),
        el("small", "", tran && kn >= can ? chu("th.cham-tran") : `${kn}/${can} ${chu("pt.kn")}`)),
      el("div", "thanh-kn", Object.assign(el("i"), { style: `width:${Math.min(100, Math.round((kn / can) * 100))}%` })),
      el("div", "danh-sach cs-th",
        dong(chu("cs.mau"), cs.mau, csSau?.mau),
        q.vai === "ho-tro" ? dong(chu("th.hoi"), cs.hoi, csSau?.hoi) : dong(chu("th.cong"), cs.cong, csSau?.cong)),
      CHIEU[id] ? el("p", "chieu-xem", el("b", "", "✦ " + chu("chieu." + id)), " ", moChieu(id)) : null,
      CHIEU_CUOI[id] ? el("p", "chieu-xem", el("b", "", "★ " + chu("th.cc") + ": " + chu("cc." + id)), " ", moCC(id), sao > 1 ? ` (+${Math.round(NO.sao * (sao - 1) * 100)}%)` : "") : null,
    ];
    // Đợt 9: hồ sơ nhân sự, 3 mẩu mở ở 1 / 3 / 5 sao (nháp ở chu-thoai.js)
    const hs = chu("tn.hs." + id);
    if (Array.isArray(hs)) khoi.push(el("h3", "", chu("hs.tieu-de")), el("div", "hs-ds", ...hs.map((x, i) => {
      const can = MO_HS[i], mo = sao >= can;
      return el("p", "hs-mau" + (mo ? "" : " khoa"), mo ? x : "🔒 " + chu("hs.khoa").replace("{n}", can));
    })));
    // lên sao
    const ch = TC.chanSao(id);
    let giaChu;
    if (!g) giaChu = chu("th.sao-toi-da");
    else if (g.manh != null) giaChu = [img(`hinh/trieu-hoi/manh-${q.bac}.png`, "icon manh"), ` ${TH.manh(id)}/${g.manh}`];
    else giaChu = da(g.da);
    khoi.push(el("h3", "", chu("th.len-sao")),
      el("p", "goi-y nho", g ? chu(q.bac === "san" ? "th.sao-goi-san" : "th.sao-goi").replace("{p}", Math.round(SAO.them * 100)).replace("{c}", SAO.capToiDa[sao]) : chu("th.sao-toi-da")),
      g ? el("div", "hang", nut([chu("th.len-sao") + " ", ...[].concat(giaChu)], () => {
        const len = TC.lenSao(id);
        if (len == null) return baoLoi("th." + ch);
        capNhat?.(); lai();
      }, "to-nut" + (ch ? " tat" : " chinh"))) : null);
    // Thuốc Kinh Nghiệm
    const sl = TC.soThuocKN(), chU = TC.chanUong(id);
    khoi.push(el("h3", "", chu("thuoc." + TC.THUOC_KN)),
      el("p", "goi-y nho", chu("th.uong-goi").replace("{n}", CAP_TH.thuoc)),
      el("div", "hang", nut([img(anhThuoc(TC.THUOC_KN)), " " + chu("th.uong") + ` (×${sl})`], () => {
        const len = TC.choUong(id);
        if (len == null) return baoLoi("th.uong-" + chU);
        capNhat?.(); lai();
      }, "to-nut" + (chU ? " tat" : ""))),
      bao);
    return khoi;
  };
  ve();
}
