// Bảng Sổ (nút "Sổ" trên thanh trên): trang Hôm nay (3 việc Quạ giao mỗi ngày, chuỗi ngày) và 4 trang sưu tầm
// (Thuốc, Món, Thuộc hạ, Cá). Luật ở js/viec-ngay.js, số nháp ở js/ngay-du-lieu.js.
import { t as chu } from "./chu.js";
import { el, moBang } from "./bang.js";
import { phat } from "./am-thanh.js";
import { datNguon } from "./hieu-ung.js";
import { anhThuoc, anhXu } from "./hinh-vat.js";
import { anhMon } from "./bang-bep.js";
import { matQuan } from "./bang-th.js";
import { noiDungSoCau } from "./bang-cau.js";
import { QUAN } from "./tran-du-lieu.js";
import { THUOC } from "./du-lieu.js";
import { GOC, THU_TU_TIM, LAM_TU, tang } from "./gia-kim-du-lieu.js";
import { tenNL, anhThu } from "./lo-noi.js";
import { aiMua } from "./the-gioi.js";
import { VIEC_NGAY, NGAY, MOC_SO } from "./ngay-du-lieu.js";
import * as VN from "./viec-ngay.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
const xu = (n) => el("span", "xu", img(anhXu()), String(n));
const da = (n) => el("span", "xu da", img("hinh/tran-icon/da-hon.png"), String(n));
const moi = (n) => el("span", "xu", img("hinh/viec-lam/moi-cau.png"), String(n));
const qua = (m) => [m.xu ? xu(m.xu) : null, m.da ? da(m.da) : null, m.moi ? moi(m.moi) : null, ...Object.entries(m.hat || {}).map(([id, n]) => el("span", "xu", img(`hinh/icon/${id}.png`), "×" + n))];

const TRANG = ["hom-nay", "thuoc", "mon", "th", "ca"];
let trang = "hom-nay";
let xemSo = null; // Đợt 9: thứ đang xem lời tả { tr, id }

export function moBangSo(capNhat) {
  const ve = () => {
    const tab = el("div", "pt-tab so-tab", ...TRANG.map((id) => {
      const cho = id === "hom-nay" ? VN.coViecNgay() && (VN.homNay().ds.some((x) => VN.xongViec(x) && !x.nhan) || VN.coQuaDu()) : MOC_SO[id] && VN.mocCho(id);
      return nut([chu("so.tab." + id), cho ? el("i", "cham", "!") : null], () => { trang = id; phat("bam"); ve(); }, trang === id ? "chinh" : "");
    }));
    const xong = () => { capNhat?.(); ve(); };
    moBang(chu("bang.so"), [tab, ...(trang === "hom-nay" ? theHomNay(xong) : trang === "ca" ? noiDungSoCau() : theSuuTam(trang, xong))]);
  };
  ve();
}

// ---------- Hôm nay ----------
function theHomNay(xong) {
  if (!VN.coViecNgay()) return [el("p", "goi-y", chu("vn.chua-mo"))];
  const vn = VN.homNay();
  const dau = el("div", "vn-dau", img("hinh/do/qua-bu-nhin/qua.png", "vn-qua"), el("p", "", chu("vn.loi-qua")));
  const ds = el("div", "danh-sach vn-ds", ...vn.ds.map((x, i) => {
    const can = VIEC_NGAY[x.id].n, ok = VN.xongViec(x);
    const thanh = el("span", "vn-thanh", Object.assign(el("i"), { style: `width:${Math.round((100 * x.n) / can)}%` }));
    let hanh;
    if (x.nhan) hanh = el("b", "vn-da-nhan", "✓");
    else if (ok) hanh = nut([chu("vn.nhan") + " ", xu(NGAY.xu)], (e) => {
      datNguon(e.currentTarget);
      if (VN.nhanViec(i)) { phat("don-xong"); xong(); }
    }, "chinh");
    else if (VN.conDoi() > 0) hanh = nut(chu("vn.doi"), () => { if (VN.doiViec(i)) { phat("bam"); xong(); } }, "nho");
    return el("div", "dong vn-dong" + (ok ? " xong" : ""),
      el("span", "ten", chu("vn." + x.id).replace("{n}", can), el("br"), thanh, el("small", "", ` ${x.n}/${can}`)),
      hanh);
  }));
  // quà đủ 3 việc
  const du = vn.du
    ? el("p", "vn-du da-nhan", chu("vn.du-roi"))
    : el("div", "vn-du", el("span", "", chu("vn.du") + " "), da(NGAY.du.da), moi(NGAY.du.moi),
      VN.coQuaDu() ? nut(chu("vn.nhan"), (e) => {
        datNguon(e.currentTarget);
        const kq = VN.nhanQuaDu();
        if (kq) { phat("thang"); xong(); }
      }, "chinh") : null);
  // chuỗi ngày: 7 ô, ô đã xong sáng lên
  const n = VN.soChuoi(), trongChuoi = n % NGAY.chuoi, vuaTron = n > 0 && trongChuoi === 0 && vn.du;
  const soO = vuaTron ? NGAY.chuoi : trongChuoi;
  const chuoi = el("div", "vn-chuoi",
    el("span", "", chu("vn.chuoi").replace("{n}", n)),
    el("span", "vn-o", ...Array.from({ length: NGAY.chuoi }, (_, k) => el("i", k < soO ? "sang" : k === NGAY.chuoi - 1 ? "qua" : ""))),
    el("small", "", (vuaTron ? chu("vn.chuoi-vua") : chu("vn.chuoi-con").replace("{k}", NGAY.chuoi - trongChuoi)) + " ", da(NGAY.quaChuoi.da)));
  return [dau, ds, du, chuoi,
    el("p", "goi-y nho", chu(NGAY.lienNhau ? "vn.luat-lien" : "vn.luat").replace("{d}", NGAY.doi))];
}

// ---------- sưu tầm ----------
// lời tả một dòng (nháp ở chu-thoai.js); thuộc hạ thì câu cửa miệng + mẩu hồ sơ đầu
const loiTa = (tr, id) => (tr === "th" ? ["“" + chu("thn." + id) + "”", chu("tn.hs." + id)?.[0]] : [chu(`so-mo.${tr}.${id}`)]).filter((x) => typeof x === "string" && !x.startsWith("so-mo."));
const tenSo = (tr, id) => chu(tr === "thuoc" ? "thuoc." + id : tr === "mon" ? "mon." + id : "quan." + id);
function oSo(tr, id, lai) {
  const co = VN.daCoSo(tr, id);
  let anh;
  if (tr === "th") anh = co ? matQuan(id, "so-mat") : el("span", "khung-mat so-mat so-hoi", "?"); // chân dung là thẻ vuông: bóng đen chỉ ra ô đen, nên hiện dấu hỏi
  else anh = img(tr === "thuoc" ? anhThuoc(id) : anhMon(id), "so-anh");
  const ten = tr === "thuoc" ? "thuoc." + id : tr === "mon" ? "mon." + id : "quan." + id;
  const o = el("div", "so-o" + (co ? " co" : " chua") + (tr === "th" ? " bac-" + QUAN[id].bac : "") + (xemSo?.tr === tr && xemSo.id === id ? " dang" : ""),
    anh, el("b", "", co ? chu(ten) : "???"),
    tr === "th" ? el("small", "", QUAN[id].bac === "san" ? chu("so.san") : QUAN[id].bac) : null);
  if (co) o.addEventListener("click", () => { xemSo = xemSo?.tr === tr && xemSo.id === id ? null : { tr, id }; phat("bam"); lai(); });
  return o;
}
function theSuuTam(tr, xong) {
  const ds = VN.DS_SO[tr], n = VN.soDaCo(tr), m = VN.mocKe(tr);
  const mocs = el("div", "so-cau-mocs", ...MOC_SO[tr].map((x) => el("span", "so-cau-moc" + (n >= x.so ? " xong" : ""), (n >= x.so ? "✓ " : "") + x.so + ": ", ...qua(x))));
  const nhan = m && n >= m.so
    ? el("div", "vn-du", el("span", "", chu("so.moc").replace("{n}", m.so) + " "), ...qua(m), nut(chu("vn.nhan"), (e) => {
      datNguon(e.currentTarget);
      if (VN.nhanMocSo(tr)) { phat("don-xong"); xong(); }
    }, "chinh"))
    : null;
  return [
    el("p", "goi-y", chu("so.dem").replace("{n}", n).replace("{tong}", ds.length)),
    mocs, nhan,
    ...(tr === "thuoc" ? cayThuoc(xong) : [
      xemSo?.tr === tr && VN.daCoSo(tr, xemSo.id) ? el("div", "so-xem",
        tr === "th" ? matQuan(xemSo.id) : img(anhMon(xemSo.id), "so-anh"),
        el("div", "", el("b", "", tenSo(tr, xemSo.id)), ...loiTa(tr, xemSo.id).map((x) => el("p", "", x)))) : el("p", "goi-y nho", chu("so.bam")),
      el("div", "so-luoi", ...ds.map((id) => oSo(tr, id, xong)))]),
    el("p", "goi-y nho", chu("so.goi." + tr)),
  ];
}

// ---------- Đợt 10.2: trang Thuốc thành cây phát minh ----------
// Chia theo tầng (Đồ gốc → Tầng 1 → ...). Lọ đã tìm ghi cặp ghép bằng hai icon nhỏ; chưa tìm thì bóng đen + "? + ?".
// Bấm lọ đã tìm: khung chi tiết đầu trang (câu tả, dùng làm gì, khách nào hay đòi, ghép tiếp ra gì).
let chonThuoc = null;
function cayThuoc(xong) {
  const co = (id) => VN.daCoSo("thuoc", id);
  const khoi = [el("p", "goi-y nho", chu("so.tieu-cay"))];
  if (chonThuoc && co(chonThuoc)) khoi.push(chiTietThuoc(chonThuoc, xong));
  khoi.push(el("h3", "so-tang", chu("so.goc")), el("div", "so-goc", ...GOC.map((id) => el("span", "so-goc-o", img(anhThu(id), "so-goc-anh"), el("small", "", tenNL(id))))));
  const tangs = {};
  for (const id of THU_TU_TIM) (tangs[tang(id)] ||= []).push(id);
  for (const [t, ds] of Object.entries(tangs)) {
    khoi.push(el("h3", "so-tang", chu("so.tang").replace("{n}", t)), el("div", "so-luoi", ...ds.map((id) => {
      const da = co(id), [a, b] = LAM_TU[id];
      const o = el("div", "so-o so-cay" + (da ? "" : " chua") + (chonThuoc === id ? " dang-chon" : ""),
        img(anhThu(id), "so-anh"), el("b", "", da ? tenNL(id) : "???"),
        da ? el("span", "so-cap", img(anhThu(a), "so-cap-anh"), "+", img(anhThu(b), "so-cap-anh")) : el("small", "", chu("so.chua-ghep")));
      if (da) o.addEventListener("click", () => { chonThuoc = chonThuoc === id ? null : id; phat("bam"); xong(); });
      return o;
    })));
  }
  return khoi;
}
function chiTietThuoc(id, xong) {
  // thuốc mới có lời tả gk.ta (Đợt 10); 13 thuốc cũ dùng lời tả Sổ của 9.1
  let ta = chu("gk.ta." + id); if (ta.startsWith("gk.ta.")) ta = chu("so-mo.thuoc." + id).startsWith("so-mo.") ? ta : chu("so-mo.thuoc." + id);
  const dung = chu("dung." + id), [a, b] = LAM_TU[id];
  const ai = THUOC[id] ? aiMua(id) : [];
  // thứ đã tìm mà ghép từ thuốc này
  const tiep = THU_TU_TIM.filter((x) => LAM_TU[x].includes(id) && VN.daCoSo("thuoc", x));
  return el("div", "so-chi-tiet",
    img(anhThu(id), "so-ct-anh"),
    el("div", "so-ct-than",
      el("b", "", tenNL(id)),
      el("span", "so-cap", img(anhThu(a), "so-cap-anh"), " " + tenNL(a) + " + " + tenNL(b) + " ", img(anhThu(b), "so-cap-anh")),
      ta.startsWith("gk.ta.") ? null : el("p", "", ta),
      dung.startsWith("dung.") ? null : el("p", "goi-y nho", dung),
      ai.length ? el("p", "goi-y nho", chu("tui.ai-mua").replace("{ds}", ai.map((k) => chu("khach." + k)).join(", "))) : null,
      tiep.length ? el("span", "so-cap", "→ ", ...tiep.map((x) => img(anhThu(x), "so-cap-anh"))) : null),
    nut("✕", () => { chonThuoc = null; xong(); }, "nho"));
}
