// Kiểm Đợt 10.1 ghép thuốc kiểu giả kim (ván v24). Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/gia-kim.mjs [thư-mục-ảnh]
// In "DAT"/"TRUOT" từng phép kiểm. Có ca cố ý sai (phải TRUOT) ở cuối để chắc máy kiểm không báo đạt bừa.
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const ANH = process.argv[2];
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
// ván v23 giả: đã chế Thuốc Cảm 2 lần, có Bùn, đã nhận đủ 3 mốc sổ thuốc cũ, có nguyên liệu
await p.evaluate(() => {
  const c = JSON.parse(JSON.stringify(window.__hh.van()));
  c.phienBan = 23; delete c.nha.giaKim;
  c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; c.nha.xu = 100;
  c.nha.congThuc = { cam: 2, doc: 1 }; c.nha.kho.bun = 2; c.nha.kho.thuoc = { doc: 2 };
  c.nha.kho.nl = { nam: { t: 10, q: 1 }, co: { t: 6, q: 0 }, ot: { t: 4, q: 0 }, sen: { t: 3, q: 0 }, rong: { t: 3, q: 0 } };
  c.nha.so = { ...(c.nha.so || {}), moc: { thuoc: 3 } };
  c.nha.lo = { loai: "dat", ben: 3, vo: false };
  c.nha.truyen = { ...(c.nha.truyen || {}), xem: { ...(c.nha.truyen?.xem || {}), "mo-dau": true, "dd-het": true } };
  localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c));
});
await p.reload(); await p.waitForTimeout(1500);
const kq = await p.evaluate(async () => {
  const out = [], ok = (ten, dk) => out.push((dk ? "DAT  " : "TRUOT") + " " + ten);
  const v = () => window.__hh.van(), TG = await import("/js/the-gioi.js"), D = await import("/js/du-lieu.js"), VN = await import("/js/viec-ngay.js");
  ok("nâng lên v24 trở lên, có giaKim", v().phienBan >= 24 && v().nha.giaKim?.goiY === 0);
  ok("ván cũ: Thuốc Cảm + Độc đã tìm, Bùn đang có nên cũng tính", TG.daTim("cam") && TG.daTim("doc") && TG.daTim("bun") && TG.soDaTim() === 3);
  ok("mốc sổ thuốc: đã nhận đủ 3 mốc cũ → coi như nhận mốc 10", v().nha.so.moc.thuoc === 1 && VN.mocKe("thuoc").so === 20);
  ok("50 thứ trong sổ, 36 thuốc mới có giá", VN.DS_SO.thuoc.length === 50 && D.THU_TU_MOI_THUOC.length === 49 && D.THU_TU_MOI_THUOC.every((id) => D.THUOC[id].gia > 0));
  ok("giá thuốc cũ giữ nguyên", D.THUOC.cam.gia === 18 && D.THUOC["vang-long"].gia === 400);
  // ghép cặp đã tìm: 3 lọ, trừ 1 nấm, không phải phát minh mới
  let r = TG.ghep({ id: "nam" }, { id: "nuoc" });
  ok("Nấm + Nước = 3 Thuốc Cảm, không mới", r.kq === "dung" && r.thuoc === "cam" && r.so === 3 && !r.moi && v().nha.kho.thuoc.cam === 3 && v().nha.kho.nl.nam.t === 9);
  r = TG.ghep({ id: "nuoc" }, { id: "ot" });
  ok("Ớt + Nước (đảo thứ tự) = phát minh mới Nước Ớt Cay Xè", r.kq === "dung" && r.thuoc === "ot-cay" && r.moi && TG.daTim("ot-cay"));
  r = TG.ghep({ id: "nam", quy: true }, { id: "nam" });
  ok("Nấm Quý + Nấm = 4 Bùn (Quý +1)", r.kq === "dung" && r.thuoc === "bun" && r.so === 4 && v().nha.kho.bun === 6 && v().nha.kho.nl.nam.q === 0);
  const truoc = JSON.stringify(v().nha.kho);
  r = TG.ghep({ id: "sen" }, { id: "ot" });
  ok("cặp bậy: trả đồ, kho không đổi, ghi đã thử", r.kq === "vo-nghia" && JSON.stringify(v().nha.kho) === truoc && v().nha.giaKim.thu["ot+sen"] === 1);
  const ben = v().nha.lo.ben;
  r = TG.ghep({ id: "doc" }, { id: "doc" });
  ok("Độc + Độc: nổ lò, mất 2 lọ, độ bền -1, ra 1 Bùn", r.kq === "no" && v().nha.kho.thuoc.doc === 0 && v().nha.lo.ben === ben - 1 && v().nha.kho.bun === 7);
  ok("thiếu đồ thì không ghép", TG.ghep({ id: "doc" }, { id: "sen" }) === null);
  // nồi đất không chế được thuốc cần ≥5 nguyên liệu gốc
  ok("Vàng Lỏng cần Nồi Sắt khi đang dùng nồi đất", TG.canNoiSat("vang-long") && !TG.canNoiSat("cam"));
  // chế lại 1 chạm
  const nam0 = v().nha.kho.nl.nam.t;
  r = TG.cheLai("cam", 6);
  ok("chế lại Thuốc Cảm, khuấy đẹp: 4 lọ, trừ 1 nấm", r?.so === 4 && r.khuayDep && v().nha.kho.nl.nam.t === nam0 - 1);
  r = TG.cheLai("cam", 2);
  ok("khuấy chưa đẹp: 3 lọ", r?.so === 3 && !r.khuayDep);
  ok("chưa tìm ra thì không chế lại", TG.cheLai("chill") === null);
  window.__hh.sua((x) => { x.nha.kho.nl.ot.t = 0; });
  ok("thiếu nguyên liệu thì không chế lại", TG.cheLai("ot-cay") === null && !TG.duCheLai("ot-cay"));
  // gợi ý: lần đầu miễn phí, lần sau 15 xu
  const xu0 = v().nha.xu, g1 = TG.xinGoiY(), g2 = TG.xinGoiY();
  ok("gợi ý lần đầu miễn phí, lần hai 15 xu", g1?.free && g2 && !g2.free && v().nha.xu === xu0 - 15);
  ok("gợi ý chỉ chỉ cặp có đủ cả hai thứ", [g1.a, g1.b].every((x) => ["nuoc", "nam", "co", "rong", "gai", "ot", "sen"].includes(x) || TG.daTim(x)));
  // ca cố ý sai: phải TRUOT
  ok("(CA CỐ Ý SAI, phải TRUOT) Sen + Ớt ra thuốc", TG.ghep({ id: "sen" }, { id: "ot" })?.kq === "dung");
  return out;
});
console.log(kq.join("\n"));
// giao diện: vào Lò, bấm Cỏ rồi Nước → nồi sôi → Thuốc Ngủ (phát minh mới), bảng Phát minh mới hiện
await p.evaluate(() => window.__hh.sang("lo")); await p.waitForTimeout(1200);
const soNgu = () => p.evaluate(() => window.__hh.van().nha.kho.thuoc.ngu || 0);
await p.click('.lo-nl[data-nl="co"]'); await p.waitForTimeout(150); await p.click('.lo-nl[data-nl="nuoc"]');
await p.waitForTimeout(400);
if (ANH) await p.screenshot({ path: ANH + "/gk-soi.png" });
await p.waitForTimeout(2600);
const pm = await p.evaluate(() => !document.querySelector("#bang").hidden && document.querySelector("#bang-tieu-de").textContent);
console.log((await soNgu()) === 3 ? "DAT   giao diện: bấm Cỏ + Nước ra 3 Thuốc Ngủ" : "TRUOT giao diện: bấm Cỏ + Nước ra 3 Thuốc Ngủ");
console.log(pm === "Phát minh mới!" ? "DAT   bảng Phát minh mới hiện" : "TRUOT bảng Phát minh mới hiện (" + pm + ")");
if (ANH) await p.screenshot({ path: ANH + "/gk-phat-minh.png" });
await p.click("#bang-dong"); await p.waitForTimeout(300);
// ghép bậy bằng giao diện: Quạ khịa, kho không đổi
const kho0 = await p.evaluate(() => JSON.stringify(window.__hh.van().nha.kho));
await p.click('.lo-nl[data-nl="sen"]'); await p.waitForTimeout(150); await p.click('.lo-nl[data-nl="nam"]'); await p.waitForTimeout(1900);
const khia = await p.evaluate(() => document.querySelector("#bong").textContent);
console.log(khia.startsWith("Quạ:") && kho0 === (await p.evaluate(() => JSON.stringify(window.__hh.van().nha.kho))) ? "DAT   giao diện: ghép bậy, Quạ khịa, kho không đổi" : "TRUOT giao diện: ghép bậy (" + khia + ")");
if (ANH) await p.screenshot({ path: ANH + "/gk-khia.png" });
// Kệ thuốc: có nút Chế, bấm Chế Thuốc Ngủ → khuấy → bỏ qua → +3
await p.click(".lo-so"); await p.waitForTimeout(400);
if (ANH) await p.screenshot({ path: ANH + "/gk-ke.png" });
const soO = await p.evaluate(() => document.querySelectorAll(".gk-o").length);
console.log(soO >= 4 ? "DAT   Kệ thuốc liệt kê thuốc đã tìm (" + soO + ")" : "TRUOT Kệ thuốc (" + soO + ")");
const ngu0 = await soNgu();
await p.evaluate(() => [...document.querySelectorAll(".gk-o")].find((o) => o.textContent.includes("Thuốc Ngủ")).querySelector("button").click());
await p.waitForTimeout(1500);
if (ANH) await p.screenshot({ path: ANH + "/gk-khuay.png" });
await p.evaluate(() => [...document.querySelectorAll("#lo-ui .nut")].find((b) => /Bỏ qua/.test(b.textContent))?.click());
await p.waitForTimeout(1200);
console.log((await soNgu()) === ngu0 + 3 ? "DAT   chế lại từ Kệ: +3 Thuốc Ngủ" : "TRUOT chế lại từ Kệ: " + ngu0 + " → " + (await soNgu()));
console.log(loi.length ? "TRUOT lỗi trang: " + loi.join(" | ") : "DAT   không có lỗi trang");
await b.close();
