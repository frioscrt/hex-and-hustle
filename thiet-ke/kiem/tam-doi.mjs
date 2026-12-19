// Kiểm tầm đánh + đội hình bấm-là-vào (19/12). Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/tam-doi.mjs [thư-mục-ảnh]
// In "DAT"/"TRUOT" từng phép kiểm. Có ca cố ý sai (phải TRUOT) ở cuối để chắc máy kiểm không báo đạt bừa.
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const ANH = process.argv[2];
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
await p.evaluate(() => {
  const c = JSON.parse(JSON.stringify(window.__hh.van()));
  c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; c.nha.da = 500;
  c.nha.truyen = { ...(c.nha.truyen || {}), xem: { ...(c.nha.truyen?.xem || {}), "mo-dau": true, "dd-het": true } };
  for (const id of ["doi-no", "ky-lan", "nam-lun", "ma-choi", "thuy-than", "re-co-thu"]) c.nha.th[id] = { manh: 0, sao: 2, cap: 3, kn: 0 };
  c.thanh.doiHinh = ["doi-no", "ky-lan", "nhay", "bu"];
  localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c));
});
await p.reload(); await p.waitForTimeout(1500);
const out = [], ok = (ten, dk) => out.push((dk ? "DAT  " : "TRUOT") + " " + ten);

// ---------- tầm đánh theo vai ----------
const tam = await p.evaluate(async () => {
  const T = await import("/js/tam-danh.js");
  const k = (id) => T.tamDanh(id).kieu;
  return { bu: k("bu"), nhay: k("nhay"), qua: k("qua"), re: k("re-co-thu"), nam: T.tamDanh("nam-lun"), hh: T.tamDanh("hoang-hau-tro").n,
    chuong: k("chuong-gio"), thuy: k("thuy-than"), san: T.oTrenSan("nhay", 0, 2).length, sanBu: T.oTrenSan("bu", 4, 0), dong: T.dongTam("nhay") };
});
ok("Bù Bì đánh ô trước mặt", tam.bu === "chan" && JSON.stringify(tam.sanBu) === "[[4,1]]");
ok("Nháy bắn cả hàng (đứng cột 3 thì 6 ô tới mép sân)", tam.nhay === "xa" && tam.san === 6);
ok("Quạ hồi 1 người quanh, Chuông Gió hồi quanh, Thủy Thần hồi cả đội", tam.qua === "ho-1" && tam.chuong === "ho-quanh" && tam.thuy === "ho-doi");
ok("Rễ Cổ Thụ lan 2 hàng kề", tam.re === "lan");
ok("Nấm Lùn 3 hàng × 2 ô", tam.nam.kieu === "vung" && tam.nam.o.length === 6 && tam.hh === 2);
ok("một dòng có chữ", tam.dong === "Bắn thẳng cả hàng");

// ---------- bảng Thuộc hạ: bấm thẻ = vào / rút ----------
await p.evaluate(() => document.querySelector("#nut-th").click()); await p.waitForTimeout(400);
await p.evaluate(() => [...document.querySelectorAll(".pt-tab button")][1].click()); await p.waitForTimeout(300);
if (ANH) await p.screenshot({ path: ANH + "/doi-1.png" });
const doi = () => p.evaluate(() => window.__hh.van().thanh.doiHinh.join(","));
const theCua = (ten) => p.evaluate((ten) => { const e = [...document.querySelectorAll(".th-o")].find((x) => x.querySelector("b")?.textContent === ten); e?.click(); return !!e; }, ten);
ok("mỗi thẻ có sơ đồ ô", await p.evaluate(() => document.querySelectorAll(".th-o .so-do").length === document.querySelectorAll(".th-o").length));
await theCua("Nấm Lùn"); await p.waitForTimeout(200);
ok("bấm thẻ Nấm Lùn: vào đội ngay", (await doi()).endsWith("nam-lun"));
ok("báo đã vào", await p.evaluate(() => document.querySelector(".bao-doi")?.textContent.includes("Nấm Lùn")));
await theCua("Ma Chổi"); await p.waitForTimeout(200);
ok("đội đủ 5 thì báo, không thêm", (await doi()).split(",").length === 5 && await p.evaluate(() => !document.querySelector(".bao-doi").hidden));
await theCua("Bù Bì"); await p.waitForTimeout(200);
ok("bấm thẻ đang trong đội: rút ra", !(await doi()).includes("bu"));
await p.evaluate(() => document.querySelector(".o-doi")?.click()); await p.waitForTimeout(200);
ok("bấm ô đội trên đầu: rút ra", !(await doi()).startsWith("doi-no"));
await theCua("Ếch Sương"); await p.waitForTimeout(200);
ok("thẻ chưa có: không vào đội", !(await doi()).includes("ech-suong"));
// cuộn xuống: ô đội vẫn thấy
await p.evaluate(() => { const e = document.querySelector(".hop .bang"); e.scrollTop = 600; }); await p.waitForTimeout(200);
const dinh = await p.evaluate(() => { const r = document.querySelector(".doi-dinh").getBoundingClientRect(), k = document.querySelector(".hop .bang").getBoundingClientRect(); return r.top >= k.top - 1 && r.bottom < k.top + 160; });
ok("cuộn xuống vẫn thấy 5 ô đội", dinh);
if (ANH) await p.screenshot({ path: ANH + "/doi-2.png" });
// nút i mở chi tiết, không đổi đội
const truoc = await doi();
await p.evaluate(() => document.querySelector(".th-o:not(.chua) .nut-i").click()); await p.waitForTimeout(300);
ok("nút i mở chi tiết, đội không đổi", await p.evaluate(() => !!document.querySelector(".th-xem")) && (await doi()) === truoc);
ok("chi tiết có nút vào/rút ngay đầu + sơ đồ to", await p.evaluate(() => !!document.querySelector(".xem-doi button") && !!document.querySelector(".tam-xem .so-do.to")));
if (ANH) await p.screenshot({ path: ANH + "/xem.png" });

// ---------- trận: đặt quân thì tô tầm ----------
await p.evaluate(() => document.querySelector("#bang-dong").click());
await p.evaluate(() => window.__hh.sang("tran")); await p.waitForTimeout(1200);
const mau = async (hang, cot) => p.evaluate(([hang, cot]) => {
  const cv = document.querySelector("canvas"), g = cv.getContext("2d"), k = cv.width / 1536;
  const d = g.getImageData(Math.round((250 + cot * 133 + 20) * k), Math.round((222 + hang * 120 + 20) * k), 1, 1).data;
  return [d[0], d[1], d[2]];
}, [hang, cot]);
const truocDat = await mau(1, 5), truocNgoai = await mau(3, 5);
await p.evaluate(async () => { const { cur, TM } = window.__tran; TM.datQuan(cur().s, "nhay", 1, 1); });
await p.waitForTimeout(300);
const sauDat = await mau(1, 5);
console.log("  màu trước/sau:", truocDat, sauDat);
ok("xếp quân: ô trong hàng Nháy bắn tới sáng cam", sauDat[0] > truocDat[0] + 10);
const ngoai = await mau(3, 5);
ok("ô ngoài tầm không đổi màu", Math.abs(ngoai[0] - truocNgoai[0]) < 4);
if (ANH) await p.screenshot({ path: ANH + "/tran-tam.png" });
ok("không lỗi trang", loi.length === 0);
// ca cố ý sai: Bù Bì không bắn cả hàng
ok("CA CỐ Ý SAI (phải TRUOT): Bù Bì bắn cả hàng", tam.bu === "xa");
console.log(out.join("\n")); if (loi.length) console.log(loi);
await b.close();
