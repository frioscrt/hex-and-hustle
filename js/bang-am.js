// Nút loa trên thanh trên + bảng chỉnh âm thanh (nhạc nền, hiệu ứng, tắt hết)
// + mục Ván chơi: lưu/mở file sao lưu và nhập mã quà (mang từ Mini Corner, 17/12/2026).
import { t as chu, layNgonNgu } from "./chu.js";
import { van, sua, chuSaoLuu, tenFileSaoLuu, docSaoLuu, thayVan } from "./luu.js";
import { kiemMa, quaThat, nhanQua } from "./ma-qua.js";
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

export function moBangAm(capNhat) {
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
    const pv = phanVan(ve, capNhat);
    $("#bang-than").replaceChildren(
      ...pv.ma,
      thanh("nhac", "am.nhac", "bam"), thanh("hieuUng", "am.hieu-ung", "xu"),
      el("div", "hang", nutTat, nutThu),
      el("p", "goi-y", chu("am.goi")), el("p", "goi-y nho", chu("am.iphone")),
      ...pv.van,
    );
  };
  moBang(chu("bang.am"), []);
  ve();
}

// ---------- Ván chơi ----------
const thay = (k, d) => Object.entries(d).reduce((s, [a, b]) => s.replaceAll("{" + a + "}", b), chu(k));
function ghiChuSaoLuu(luc, bay = Date.now()) {
  if (!luc) return chu("van.chua");
  const n = Math.floor((bay - luc) / 864e5);
  return (n <= 0 ? chu("van.hom-nay") : n === 1 ? chu("van.hom-qua") : thay("van.ngay", { n })) + (n >= 7 ? chu("van.cu") : "");
}
async function luuFile(ve) {
  const ten = tenFileSaoLuu(), file = new File([chuSaoLuu(van())], ten, { type: "application/json" });
  const xong = () => { sua((v) => { v.nha.saoLuuLuc = Date.now(); }); phat("mua"); ve(chu("van.da-luu")); };
  // iPhone/iPad: bảng Chia sẻ có "Lưu vào Tệp"; máy khác: tải file về
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Hex & Hustle" }); xong(); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file); a.download = ten;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  xong();
}
function moFile(ve, f) {
  const r = new FileReader();
  r.onload = () => {
    const v = docSaoLuu(String(r.result));
    if (!v) { phat("khong"); ve(chu("van.sai"), true); return; }
    const n = v.nha, ngay = new Date(v.capNhat || v.taoLuc || Date.now()).toLocaleDateString(layNgonNgu() === "vi" ? "vi-VN" : "en-GB");
    const hoi = el("div", "hoi-van",
      el("p", "", el("b", "", chu("van.hoi"))),
      el("p", "", thay("van.chi-tiet", { ten: n.tenPT || "?", cap: n.pt?.cap || 1, xu: n.xu ?? 0, ngay })),
      el("p", "goi-y nho", chu("van.thay")));
    const co = el("button", "nut chinh", chu("van.co")), khong = el("button", "nut", chu("van.khong"));
    co.addEventListener("click", () => { thayVan(v); location.reload(); });
    khong.addEventListener("click", () => ve());
    hoi.append(el("div", "hang", co, khong));
    ve(null, false, hoi);
  };
  r.readAsText(f);
}
async function nhapMa(o, ve, capNhat) {
  const kq = await kiemMa(o.value, van().nha.maQua, undefined);
  if (!kq.ok) { phat("khong"); ve(chu("ma." + kq.why), true); return; }
  const q = quaThat(kq.entry.qua);
  sua((v) => nhanQua(v.nha, q, kq.key));
  const ds = [];
  if (q.xu) ds.push(thay("ma.xu", { n: q.xu }));
  if (q.da) ds.push(thay("ma.da", { n: q.da }));
  for (const [k, n] of Object.entries(q.hat)) ds.push(thay("ma.hat", { n, ten: chu("cay." + k) }));
  for (const [k, n] of Object.entries(q.nl)) ds.push(n + " " + chu("cay." + k));
  for (const [k, n] of Object.entries(q.thuoc)) ds.push(n + " " + chu("thuoc." + k));
  if (q.moi) ds.push(thay("ma.moi", { n: q.moi }));
  phat("xu-to");
  capNhat?.();
  ve(thay("ma.duoc", { ds: ds.join(", ") }));
}
// trả các phần tử của mục Mã quà (đặt đầu bảng cho dễ thấy, Clair 17/12) và mục Ván chơi; veAm vẽ lại cả bảng (giữ phần âm thanh)
let bao = null, hoiMo = null;
function phanVan(veAm, capNhat) {
  const ve = (chuBao = null, loi = false, hoi = null) => { bao = chuBao ? { chuBao, loi } : null; hoiMo = hoi; veAm(); };
  const luu = el("button", "nut", chu("van.luu"));
  luu.addEventListener("click", () => luuFile(ve));
  const chonFile = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json", hidden: true });
  chonFile.addEventListener("change", () => { const f = chonFile.files[0]; chonFile.value = ""; if (f) moFile(ve, f); });
  const mo = el("button", "nut", chu("van.mo"));
  mo.addEventListener("click", () => chonFile.click());
  const o = Object.assign(document.createElement("input"), { type: "text", placeholder: chu("ma.go"), autocomplete: "off", spellcheck: false });
  o.setAttribute("autocapitalize", "characters"); o.setAttribute("aria-label", chu("ma.go"));
  const nhan = el("button", "nut chinh", chu("ma.nhan"));
  nhan.addEventListener("click", () => nhapMa(o, ve, capNhat));
  o.addEventListener("keydown", (e) => { if (e.key === "Enter") nhapMa(o, ve, capNhat); });
  const dongBao = bao ? el("p", "bao-van" + (bao.loi ? " loi" : ""), bao.chuBao) : null;
  const hoi = hoiMo; bao = null; hoiMo = null;
  if (dongBao || hoi) setTimeout(() => (dongBao || hoi).scrollIntoView({ block: "nearest" }), 0);
  return {
    ma: [el("h3", "tieu-van dau", chu("ma.tieu")), el("div", "hang nhap-ma", o, nhan), dongBao].filter(Boolean),
    van: [
      el("h3", "tieu-van", chu("van.tieu")),
      hoi || el("div", "hang", luu, mo, chonFile),
      hoi ? null : el("p", "goi-y nho", ghiChuSaoLuu(van().nha.saoLuuLuc) + " " + chu("van.iphone")),
    ].filter(Boolean),
  };
}
