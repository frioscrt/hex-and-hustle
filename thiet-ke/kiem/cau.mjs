// Kiểm Đợt 8.3 (câu cá). Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/cau.mjs
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
// ván v21 giả: nâng lên v22
await p.evaluate(() => { const v = window.__hh.van(); const c = JSON.parse(JSON.stringify(v)); c.phienBan = 21; delete c.nha.cau; delete c.nha.kho.cau; c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c)); });
await p.reload(); await p.waitForTimeout(1200);
const r = await p.evaluate(async () => {
  const out = {}, v = window.__hh.van();
  out.ban = v.phienBan; out.cau = JSON.stringify(v.nha.cau); out.khoCau = JSON.stringify(v.nha.kho.cau);
  const C = await import("/js/cau.js"), D = await import("/js/cau-du-lieu.js"), B = await import("/js/bep.js"), { taoNgauNhien } = await import("/js/ngau-nhien.js");
  // bốc 20000 lần: ngày không mồi / đêm có mồi quăng xa
  const dem = (o) => { const rnd = taoNgauNhien(7), n = {}; for (let i = 0; i < 20000; i++) { const id = C.boc(o, rnd); const g = D.CA[id].nhom; n[g] = (n[g] || 0) + 1; n[id] = (n[id] || 0) + 1; } return n; };
  const ngay = dem({ moi: false, xa: false, dem: false }), demMoi = dem({ moi: true, xa: true, dem: true });
  out.ngay = { thuong: ngay.thuong, la: ngay.la, vua: ngay.vua || 0, rac: ngay.rac, koiBanNgay: ngay["koi-trang"] || 0 };
  out.demMoi = { thuong: demMoi.thuong, la: demMoi.la, vua: demMoi.vua, rac: demMoi.rac, koi: demMoi["koi-trang"] };
  out.laDem = [C.laDem(new Date(2026, 0, 1, 19)), C.laDem(new Date(2026, 0, 1, 3)), C.laDem(new Date(2026, 0, 1, 12))];
  // câu được: sổ, kỷ lục, túi vàng, thư, mốc 4 loại
  window.__hh.sua((v) => { v.nha.xu = 0; v.nha.kho.moi = 0; });
  const a = C.nhan("ca-bun", () => 0.1), b2 = C.nhan("ca-bun", () => 0.99), t = C.nhan("tui-vang", () => 0.5), th = C.nhan("thu-chai", () => 0.3), u = C.nhan("ung");
  out.nhan = { a, b2, t, th, u };
  out.sau = JSON.stringify(window.__hh.van().nha.cau) + " kho " + JSON.stringify(window.__hh.van().nha.kho.cau) + " xu " + window.__hh.van().nha.xu + " moi " + window.__hh.van().nha.kho.moi;
  // bán
  out.banUng = C.ban("ung"); out.banLai = C.ban("ung"); out.xuSauBan = window.__hh.van().nha.xu;
  // nấu: cá rẻ trước, ủng, cua chưa có
  window.__hh.sua((v) => { v.nha.kho.cau = { "vua-ao": 1, "ca-bun": 1, ung: 1 }; v.nha.kho.nl.ot = { t: 2, q: 0 }; });
  out.soCa = B.soNL("ca"); out.khoaCaKho = B.monKhoa("ca-kho"); out.duCaKho = B.duNau("ca-kho"); out.duXien = B.duNau("xien-cua");
  out.nau = JSON.stringify(B.nau(["ca", "ot"], "thuong")); out.conLai = JSON.stringify(window.__hh.van().nha.kho.cau);
  out.nau2 = JSON.stringify(B.nau(["ung"], "ngon")); out.conLai2 = JSON.stringify(window.__hh.van().nha.kho.cau);
  // mồi: hết mồi thì không ăn, mua ở lái buôn
  window.__hh.sua((v) => { v.nha.kho.moi = 0; });
  out.anMoiKhiHet = C.anMoi();
  window.__hh.sua((v) => { v.nha.xu = 25; });
  out.mua = [C.muaMoi(), C.muaMoi(), C.muaMoi()]; out.moiSauMua = window.__hh.van().nha.kho.moi;
  out.anMoi = C.anMoi(); C.doiMoi(); out.tatMoi = [C.dungMoi(), C.anMoi()];
  return out;
});
console.log(JSON.stringify(r, null, 1));
const chuOk = await p.evaluate(async () => {
  const Ch = await import("/js/chu.js"), D = await import("/js/cau-du-lieu.js");
  const keys = [...D.THU_TU_CA.map((id) => "cau.ten." + id), ...D.THU_TU_CA.filter((id) => !D.CA[id].thu && !D.CA[id].xu).map((id) => "cau.mo." + id),
    ...Array.from({ length: D.CAU.soThu }, (_, i) => "cau.thu." + (i + 1)),
    ...["canh.bo-ao","vat.dam","vat.xo-cau","bang.so-cau","cau.goi-san","cau.goi-da","cau.goi-cho","cau.goi-keo","cau.xa","cau.bam","cau.keo","cau.cang","cau.tha","cau.som","cau.xong","cau.dut","cau.chay","cau.moi","cau.moi-bat","cau.moi-tat","cau.het-moi","cau.het-moi-goi","cau.dem","cau.chi-dem","cau.moi-loai","cau.ky-luc","cau.cm","cau.xu","cau.da","cau.tiep","cau.moc","cau.so-goi","cau.da-cau","cau.luat","tui.cau","tui.cau-nau","tui.cau-mo","tui.so-cau","lb.moi","lb.moi-mo","cau.khong-co"]];
  const thieu = [];
  for (const n of ["vi", "en"]) { Ch.datNgonNgu(n); for (const k of keys) if (Ch.t(k) === k) thieu.push(n + ":" + k); }
  Ch.datNgonNgu("vi"); return thieu;
});
console.log("thieu chu (phai chi co cau.khong-co, khoa co y sai):", chuOk, "loi", loi);
await b.close();
