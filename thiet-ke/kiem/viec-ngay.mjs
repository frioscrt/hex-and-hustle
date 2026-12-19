// Kiểm Việc hôm nay + Sổ sưu tầm (ván v23). Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/viec-ngay.mjs
// In "DAT"/"TRUOT" từng phép kiểm. Có ca cố ý sai (phải TRUOT) ở cuối để chắc máy kiểm không báo đạt bừa.
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
// ván v22 giả (đã qua dẫn dắt, có 1 món trong kho): nâng lên v23
await p.evaluate(() => {
  const c = JSON.parse(JSON.stringify(window.__hh.van()));
  c.phienBan = 22; delete c.nha.viecNgay; delete c.nha.chuoi; delete c.nha.so;
  c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; c.nha.da = 500;
  c.nha.kho.mon = { "canh-nam": { t: 2, n: 0 }, chay: { t: 1, n: 0 } };
  c.nha.truyen = { ...(c.nha.truyen || {}), xem: { ...(c.nha.truyen?.xem || {}), "mo-dau": true, "dd-het": true } };
  localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c));
});
await p.reload(); await p.waitForTimeout(1500);
const kq = await p.evaluate(async () => {
  const out = [], ok = (ten, dk) => out.push((dk ? "DAT  " : "TRUOT") + " " + ten);
  const v = window.__hh.van(), VN = await import("/js/viec-ngay.js"), D = await import("/js/ngay-du-lieu.js");
  ok("nâng lên bản mới nhất (≥ v23)", v.phienBan >= 23);
  ok("món trong kho cũ ghi vào sổ, món cháy không", v.nha.so.mon["canh-nam"] === true && !v.nha.so.mon.chay);
  const vn = VN.homNay();
  ok("3 việc, không trùng", vn.ds.length === 3 && new Set(vn.ds.map((x) => x.id)).size === 3);
  const lai = VN.homNay(); ok("gọi lại cùng ngày ra đúng việc cũ", JSON.stringify(lai.ds) === JSON.stringify(vn.ds));
  // ngày khác ra bộ khác (thử vài ngày, ít nhất một ngày khác)
  const cu = JSON.stringify(vn.ds.map((x) => x.id));
  let khac = false;
  for (let k = 1; k <= 5 && !khac; k++) { window.__hh.sua((x) => { x.nha.viecNgay.ngay = ""; }); khac = JSON.stringify(VN.homNay(new Date(2027, 0, k)).ds.map((x) => x.id)) !== cu; }
  ok("ngày khác ra việc khác", khac);
  window.__hh.sua((x) => { x.nha.viecNgay.ngay = ""; });
  const ds = VN.homNay().ds;
  // nhận khi chưa xong: phải không được
  ok("chưa xong thì không nhận được", VN.nhanViec(0) === null);
  // báo đủ việc 0
  const id0 = ds[0].id, can0 = D.VIEC_NGAY[id0].n;
  VN.bao(id0, can0 - 1); ok("chưa đủ chưa xong", !VN.xongViec(VN.homNay().ds[0]));
  VN.bao(id0, 5); ok("đủ thì xong, không vượt", VN.xongViec(VN.homNay().ds[0]) && VN.homNay().ds[0].n === can0);
  ok("việc vừa xong vào hàng báo", VN.layVuaXong().includes(id0));
  ok("chấm đỏ đếm 1", VN.soChoNhanSo() === 1);
  const xu0 = window.__hh.van().nha.xu;
  ok("nhận lương 20 xu", VN.nhanViec(0)?.xu === D.NGAY.xu && window.__hh.van().nha.xu === xu0 + D.NGAY.xu);
  ok("nhận lần hai không được", VN.nhanViec(0) === null);
  // đổi việc 1: được 1 lần, việc mới không trùng
  const doi = VN.doiViec(1);
  ok("đổi được 1 lần, không trùng", !!doi && new Set(VN.homNay().ds.map((x) => x.id)).size === 3 && VN.doiViec(2) === null);
  ok("việc đã xong không đổi được", VN.conDoi() === 0);
  // báo loại không có trong danh sách: không đổi gì
  const truoc = JSON.stringify(VN.homNay().ds);
  const ngoai = D.THU_TU_VIEC_NGAY.find((id) => !VN.homNay().ds.some((x) => x.id === id));
  VN.bao(ngoai, 9); ok("việc không được giao thì bỏ qua", JSON.stringify(VN.homNay().ds) === truoc);
  ok("chưa đủ 3 thì chưa có quà đủ", !VN.coQuaDu() && VN.nhanQuaDu() === null);
  for (const [i, x] of VN.homNay().ds.entries()) { VN.bao(x.id, 99); VN.nhanViec(i); }
  const da0 = window.__hh.van().nha.da, moi0 = window.__hh.van().nha.kho.moi || 0;
  const qd = VN.nhanQuaDu();
  ok("quà đủ 3: +15 Đá +2 mồi, chuỗi 1", qd && window.__hh.van().nha.da === da0 + 15 && window.__hh.van().nha.kho.moi === moi0 + 2 && VN.soChuoi() === 1);
  ok("quà đủ không nhận hai lần", VN.nhanQuaDu() === null);
  // chuỗi: giả 6 ngày đã có, ngày thứ 7 có quà lớn
  window.__hh.sua((x) => { x.nha.chuoi = { n: 6, last: "2026-01-01", qua: 0 }; x.nha.viecNgay.du = false; });
  const da1 = window.__hh.van().nha.da, q7 = VN.nhanQuaDu();
  ok("tròn 7 ngày: thêm 100 Đá (cộng dồn, nghỉ ngày không mất)", q7?.quaLon && window.__hh.van().nha.da === da1 + 115 && window.__hh.van().nha.chuoi.qua === 1);
  // sổ
  ok("sổ món đếm 1", VN.soDaCo("mon") === 1);
  ok("sổ thuộc hạ có 3 quân sẵn", VN.soDaCo("th") >= 3);
  // Đợt 10: trang Thuốc = 50 thứ ghép được, mốc 10/20/...
  window.__hh.sua((x) => { for (const id of VN.DS_SO.thuoc.slice(0, 10)) x.nha.congThuc[id] = 1; x.nha.so.moc = {}; });
  ok("đủ 10 thuốc: mốc chờ nhận", VN.mocCho("thuoc"));
  const xu1 = window.__hh.van().nha.xu, m = VN.nhanMocSo("thuoc");
  ok("nhận mốc 10 thuốc: +100 xu, mốc kế là 20", m?.xu === 100 && window.__hh.van().nha.xu === xu1 + 100 && VN.mocKe("thuoc").so === 20 && !VN.mocCho("thuoc"));
  // bếp ghi món vào sổ, cháy thì không
  VN.ghiMon("chay"); VN.ghiMon("goi-rong");
  ok("ghiMon: Gỏi Rong vào sổ, cháy không", VN.daCoSo("mon", "goi-rong") && !window.__hh.van().nha.so.mon.chay);
  // ván chưa qua dẫn dắt: không có việc ngày, báo không làm gì
  window.__hh.sua((x) => { x.nha.danDat.het = false; });
  const t2 = JSON.stringify(window.__hh.van().nha.viecNgay); VN.bao("thu", 99);
  ok("đang dẫn dắt: không giao việc", !VN.coViecNgay() && JSON.stringify(window.__hh.van().nha.viecNgay) === t2);
  window.__hh.sua((x) => { x.nha.danDat.het = true; });
  // ca cố ý sai: phải TRUOT
  ok("(CA CỐ Ý SAI, phải TRUOT) chuỗi đang là 0", VN.soChuoi() === 0);
  return out;
});
console.log(kq.join("\n"));
// móc vào game thật: thu cây, chế thuốc, nấu, câu
const moc = await p.evaluate(async () => {
  const out = [], ok = (ten, dk) => out.push((dk ? "DAT  " : "TRUOT") + " " + ten);
  const VN = await import("/js/viec-ngay.js"), TG = await import("/js/the-gioi.js"), C = await import("/js/cau.js"), B = await import("/js/bep.js");
  const dat = (ids) => window.__hh.sua((x) => { x.nha.viecNgay = { ngay: VN.ngayCua(), ds: ids.map((id) => ({ id, n: 0, nhan: false })), doi: 0, du: false }; });
  dat(["thu", "cau", "nau"]);
  window.__hh.sua((x) => { x.nha.vuon[0] = { cay: "nam", gieo: 0, tienDo: 1e9, luc: Date.now(), uot: false }; x.nha.kho.nl.nam = { t: 5, q: 0 }; });
  const t = TG.thu(0); C.nhan("ca-bun"); B.nau(["nam"], "thuong");
  const d = VN.homNay().ds;
  ok("thu cây báo đúng số nguyên liệu", t && d[0].n === t.so);
  ok("câu cá báo 1", d[1].n === 1);
  ok("nấu món báo 1 + ghi sổ Cơm Nắm Mốc", d[2].n === 1 && VN.daCoSo("mon", "com-nam-moc"));
  return out;
});
console.log(moc.join("\n"));
// chữ đủ hai thứ tiếng
const thieu = await p.evaluate(async () => {
  const Ch = await import("/js/chu.js"), D = await import("/js/ngay-du-lieu.js");
  const keys = [...D.THU_TU_VIEC_NGAY.map((id) => "vn." + id), ...["hom-nay", "thuoc", "mon", "th", "ca"].map((x) => "so.tab." + x), ...["thuoc", "mon", "th"].map((x) => "so.goi." + x),
    "nut.so", "hud.so", "bang.so", "vn.chua-mo", "vn.loi-qua", "vn.nhan", "vn.doi", "vn.du", "vn.du-roi", "vn.xong", "vn.chuoi", "vn.chuoi-con", "vn.chuoi-vua", "vn.luat", "vn.luat-lien", "so.dem", "so.moc", "so.san", "vn.khong-co"];
  const t = [];
  for (const n of ["vi", "en"]) { Ch.datNgonNgu(n); for (const k of keys) if (Ch.t(k) === k) t.push(n + ":" + k); }
  Ch.datNgonNgu("vi"); return t;
});
console.log("thiếu chữ (phải chỉ có vn.khong-co, khoá cố ý sai):", thieu);
// chụp bảng
await p.evaluate(() => window.__hh.hud());
await p.click("#nut-so"); await p.waitForTimeout(500);
await p.screenshot({ path: "/tmp/so-hom-nay.png" });
for (const [i, ten] of [[2, "so-thuoc"], [4, "so-th"]]) {
  await p.click(`.so-tab .nut:nth-child(${i})`); await p.waitForTimeout(500);
  await p.screenshot({ path: `/tmp/${ten}.png` });
}
console.log("lỗi trang:", loi);
await b.close();
