// Kiểm Đợt 8.2 (nấu ăn + cho ăn). Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/bep.mjs
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
// 1) ván v18 giả: nâng lên v19
await p.evaluate(() => { const v = window.__hh.van(); const c = JSON.parse(JSON.stringify(v)); c.phienBan = 18; delete c.nha.kho.mon; c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c)); });
await p.reload(); await p.waitForTimeout(1200);
const r = await p.evaluate(async () => {
  const out = {};
  const v = window.__hh.van(); out.ban = v.phienBan; out.mon = JSON.stringify(v.nha.kho.mon);
  const B = await import("/js/bep.js"), DL = await import("/js/di-lam.js");
  // khoái: Bù Bì ăn cơm nắm → cờ → gửi đi → chuyến có khoai → nhận nhiều hơn chuyến tương tự không khoái
  window.__hh.sua((v) => { v.nha.kho.mon = { "com-nam-moc": { t: 5, n: 0 }, "goi-rong": { t: 2, n: 0 } }; v.nha.diLam.no = { bu: { v: 10, luc: Date.now() } }; });
  out.an = B.choAn("bu", "com-nam-moc", false);
  out.ghet = B.choAn("bu", "goi-rong", false);
  out.co = B.dangKhoai("bu");
  out.gui = DL.guiDi("ban-dao", ["bu"], 4);
  out.chuyen = JSON.stringify(DL.dsChuyen());
  out.saukhiGui = B.dangKhoai("bu");
  // no căng
  window.__hh.sua((v) => { v.nha.diLam.no.nhay = { v: 100, luc: Date.now() }; });
  out.noCang = B.choAn("nhay", "com-nam-moc", false);
  out.dangDi = B.choAn("bu", "com-nam-moc", false);
  // nhận: tua giờ chuyến
  const sum = (khoai) => { let t = 0; for (let i = 0; i < 40; i++) { window.__hh.sua((v) => { v.nha.diLam.chuyen = [{ id: 100 + i, viec: "ban-dao", ds: ["bu"], tu: 1000 * i, phut: 5, ...(khoai ? { khoai: ["bu"] } : {}) }]; }); t += DL.nhan(100 + i).xu; } return t; };
  out.xuThuong = sum(false); out.xuKhoai = sum(true);
  // món sai công thức → cháy, thiếu nguyên liệu → null
  window.__hh.sua((v) => { v.nha.kho.nl = { nam: { t: 0, q: 2 }, sen: { t: 1, q: 0 } }; });
  out.quy = JSON.stringify(B.nau(["nam"], "ngon")) + JSON.stringify(window.__hh.van().nha.kho.nl.nam);
  out.thieu = B.nau(["sen", "sen"], "ngon");
  out.timMon = [B.timMon(["rong", "sen"]), B.timMon(["sen", "rong"]), B.timMon(["sen", "rong", "rong"]), B.monKhoa("ca-kho"), B.monKhoa("che-suong")];
  // chữ đủ hai thứ tiếng
  const { CHU } = await import("/js/chu.js").then((m) => ({ CHU: null, m }));
  return out;
});
console.log(JSON.stringify(r, null, 1));
// chữ: kiểm khoá trong code mới có đủ ở vi + en
const chuOk = await p.evaluate(async () => {
  const C = await import("/js/chu.js"); const { THU_TU_MON } = await import("/js/bep-du-lieu.js"); const { THU_TU_QUAN } = await import("/js/tran-du-lieu.js");
  const keys = [...THU_TU_MON.map((m) => "mon." + m), "mon.chay", ...THU_TU_QUAN.map((q) => "khoai." + q),
    ...["bep.nau","bep.lat","bep.kq-ngon","bep.kq-thuong","bep.kq-chay","bep.goi-dai","bep.chon-ai","bep.loi-no","bep.loi-het","bep.loi-di","bep.an","bep.ghet","bang.bep","tui.mon","vl.khoai-bc","bep.nl.ca","bep.can-cau","khoai.khong-co-ai"]];
  const thieu = [];
  for (const n of ["vi", "en"]) { C.datNgonNgu(n); for (const k of keys) if (C.t(k) === k) thieu.push(n + ":" + k); }
  C.datNgonNgu("vi"); return thieu;
});
console.log("thieu chu (phai co dung 2 ca sai khoai.khong-co-ai):", chuOk, "loi", loi);
await b.close();
