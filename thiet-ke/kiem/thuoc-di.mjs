// Kiểm Đợt 10.2: khách + đơn đặt đòi thuốc dị, giá mới, Túi ghi ai mua, Sổ Thuốc dạng cây, Vạc Đồng đếm cặp.
// Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/thuoc-di.mjs [thư-mục-ảnh]. Có ca cố ý sai ở cuối (phải TRUOT).
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const ANH = process.argv[2];
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
// ván v24: đã tìm một ít thuốc cũ, chưa tìm thuốc dị
await p.evaluate(() => {
  const c = JSON.parse(JSON.stringify(window.__hh.van()));
  c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; c.nha.xu = 500; c.nha.sao = 4;
  c.nha.congThuc = { cam: 2, ngu: 1, "moc-toc": 1 }; c.nha.kho.thuoc = { cam: 5 }; c.nha.khach = [];
  c.nha.kho.nl = { nam: { t: 10, q: 0 }, co: { t: 6, q: 0 }, ot: { t: 4, q: 0 }, sen: { t: 3, q: 0 }, rong: { t: 3, q: 0 }, gai: { t: 3, q: 0 } };
  c.nha.lo = { loai: "dong", ben: 5, vo: false };
  c.nha.truyen = { ...(c.nha.truyen || {}), xem: { ...(c.nha.truyen?.xem || {}), "mo-dau": true, "dd-het": true } };
  localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c));
});
await p.reload(); await p.waitForTimeout(1500);
const kq = await p.evaluate(async () => {
  const out = [], ok = (ten, dk) => out.push((dk ? "DAT  " : "TRUOT") + " " + ten);
  const v = () => window.__hh.van(), sua = window.__hh.sua, TG = await import("/js/the-gioi.js"), D = await import("/js/du-lieu.js"), GK = await import("/js/gia-kim-du-lieu.js");
  ok("giá: thuốc cũ giữ, thuốc dị theo cách mới", D.THUOC.cam.gia === 18 && D.THUOC.khien.gia === 105 && D.THUOC["ngap-lay"].gia === 22 && D.THUOC["giau-1p"].gia === 364 && GK.THU_TU_DI.every((id) => D.THUOC[id].gia >= 20));
  // bốc 400 khách khi chưa tìm thuốc dị: không ai đòi thuốc dị
  const boc = (n) => { const ds = []; for (let i = 0; i < n; i++) { sua((x) => { x.nha.khach = []; x.nha.khachSau = 0; }); const r = TG.nhipTiem(); if (r.toi) ds.push(r.toi); } sua((x) => { x.nha.khach = []; }); return ds; };
  let ds = boc(400);
  ok("chưa tìm thuốc dị: 400 khách không ai đòi thuốc dị", ds.length === 400 && ds.every((k) => !D.THUOC[k.muon].di));
  // tìm ra Ngứa, Hắt Xì (dân làng), Giáp Gai (lính), Đòi Nợ (quý tộc) + Nhớt (không ai đòi)
  sua((x) => { for (const id of ["ngua", "hat-xi", "giap-gai", "doi-no", "nhot"]) x.nha.congThuc[id] = 1; });
  ds = boc(600);
  const di = ds.filter((k) => D.THUOC[k.muon].di);
  const dung = di.every((k) => GK.KHACH_DI[k.kieu].includes(k.muon) && TG.daTim(k.muon));
  const ti = di.length / ds.length;
  ok(`đã tìm: khách đòi thuốc dị đúng kiểu, chỉ thứ đã tìm (${Math.round(ti * 100)}%)`, dung && ti > 0.3 && ti < 0.6 && !di.some((k) => k.muon === "nhot"));
  ok("đủ 3 kiểu khách đều có lúc đòi thuốc dị", ["dan-lang", "linh", "quy-toc"].every((kieu) => di.some((k) => k.kieu === kieu)));
  // giao thuốc dị cho khách: được trả giá × hệ số
  sua((x) => { x.nha.kho.thuoc["giap-gai"] = 2; x.nha.khach = [{ id: 999, kieu: "linh", muon: "giap-gai", toi: Date.now(), cho: 0 }]; });
  const xu0 = v().nha.xu, g = TG.giao(999);
  ok("giao Giáp Gai cho lính: nhận giá × 1.1 + bo", g && g.gia === Math.round(148 * 1.1) && v().nha.xu === xu0 + g.gia + g.bo && v().nha.kho.thuoc["giap-gai"] === 1);
  // đơn đặt trước: bốc lại nhiều ngày, mỗi ngày tối đa 1 đơn thuốc dị, có ngày có
  let coDi = 0, quaMot = 0;
  const RealDate = Date;
  for (let k = 1; k <= 30; k++) {
    sua((x) => { x.nha.donDat = { ngay: "", ds: [] }; });
    // đổi ngày: ghi đè ngày bằng hạt giống khác (giả ngày k)
    window.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [2027, 0, k, 12])); } static now() { return new RealDate(2027, 0, k, 12).getTime(); } };
    const dd = TG.donHomNay(); window.Date = RealDate;
    const n = dd.filter((d) => D.THUOC[d.thuoc].di).length;
    if (n) coDi++; if (n > 1) quaMot++;
    if (dd.some((d) => D.THUOC[d.thuoc].di && !TG.daTim(d.thuoc))) quaMot += 99;
  }
  ok(`đơn đặt trước: ${coDi}/30 ngày có 1 đơn thuốc dị, không ngày nào quá 1`, coDi > 5 && coDi < 30 && quaMot === 0);
  sua((x) => { x.nha.donDat = { ngay: "", ds: [] }; });
  // Vạc Đồng: đếm cặp mới
  const capNam = GK.GHEP.filter(([a, b, r]) => (a === "nam" || b === "nam") && !TG.daTim(r)).length;
  ok(`Vạc Đồng: Nấm còn ${TG.capMoiCon("nam")} cặp mới`, TG.capMoiCon("nam") === capNam && capNam > 0 && TG.capMoiCon("cam") === 1);
  ok("aiMua: Thuốc Cảm = dân làng + lính, Nhớt = không ai", TG.aiMua("cam").join() === "dan-lang,linh" && TG.aiMua("nhot").length === 0);
  // ca cố ý sai
  ok("(CA CỐ Ý SAI, phải TRUOT) Nhớt có khách đòi", TG.aiMua("nhot").length > 0);
  return out;
});
console.log(kq.join("\n"));
// Túi: Giáp Gai ghi khách hay đòi + Ném trong trận
await p.click("#nut-tui"); await p.waitForTimeout(500);
const tui = await p.evaluate(() => [...document.querySelectorAll("#bang .dong")].find((d) => d.textContent.includes("Giáp Gai"))?.textContent || "");
console.log(/Lính đánh thuê/.test(tui) && /Ném trong trận/.test(tui) ? "DAT   Túi: Giáp Gai ghi lính hay đòi + ném được" : "TRUOT Túi: " + tui);
if (ANH) await p.screenshot({ path: ANH + "/tui.png" });
await p.click("#bang-dong"); await p.waitForTimeout(300);
// Sổ: trang Thuốc dạng cây, bấm Giáp Gai ra chi tiết
await p.evaluate(() => { document.querySelector("#nut-so").hidden = false; }); await p.click("#nut-so"); await p.waitForTimeout(400);
await p.evaluate(() => [...document.querySelectorAll(".so-tab .nut")].find((b) => /Thuốc/.test(b.textContent)).click()); await p.waitForTimeout(400);
const tang = await p.evaluate(() => [...document.querySelectorAll(".so-tang")].map((h) => h.textContent).join("|"));
console.log(tang === "Đồ gốc|Tầng 1|Tầng 2|Tầng 3|Tầng 4" ? "DAT   Sổ: chia Đồ gốc + 4 tầng" : "TRUOT Sổ tầng: " + tang);
if (ANH) await p.screenshot({ path: ANH + "/so-cay.png" });
await p.evaluate(() => [...document.querySelectorAll(".so-cay")].find((o) => o.textContent.includes("Giáp Gai")).click()); await p.waitForTimeout(400);
const ct = await p.evaluate(() => document.querySelector(".so-chi-tiet")?.textContent || "");
console.log(/Thuốc Xù Lông \+ Thuốc Khiên/.test(ct) && /Lính/.test(ct) && /Ném trong trận/.test(ct) ? "DAT   Sổ: chi tiết Giáp Gai (cặp ghép, ai mua, dùng)" : "TRUOT Sổ chi tiết: " + ct);
if (ANH) await p.screenshot({ path: ANH + "/so-chi-tiet.png" });
await p.click("#bang-dong"); await p.waitForTimeout(300);
// Lò với Vạc Đồng: bấm Nấm → dòng "Còn n cặp"
await p.evaluate(() => window.__hh.sang("lo")); await p.waitForTimeout(1200);
await p.click('.lo-nl[data-nl="nam"]'); await p.waitForTimeout(900);
const cap = await p.evaluate(() => document.querySelector(".gk-con-cap")?.textContent || "");
console.log(/^Còn \d+ cặp/.test(cap) ? "DAT   Lò Vạc Đồng: " + cap : "TRUOT Lò Vạc Đồng: " + cap);
if (ANH) await p.screenshot({ path: ANH + "/vac-dong.png" });
// Tiệm: khách đòi thuốc dị có bong bóng hình lọ
await p.evaluate(() => window.__hh.sua((x) => { x.nha.khach = [{ id: 1001, kieu: "quy-toc", muon: "doi-no", toi: Date.now(), cho: 0 }, { id: 1002, kieu: "dan-lang", muon: "hat-xi", toi: Date.now(), cho: 1 }]; x.nha.khachSau = Date.now() + 999999; }));
await p.evaluate(() => window.__hh.sang("tiem")); await p.waitForTimeout(1500);
if (ANH) await p.screenshot({ path: ANH + "/tiem.png" });
console.log(loi.length ? "TRUOT lỗi trang: " + loi.join(" | ") : "DAT   không có lỗi trang");
await b.close();
