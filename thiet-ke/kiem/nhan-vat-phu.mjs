// Kiểm dàn nhân vật phụ (Đợt 9 phiên 2). Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/nhan-vat-phu.mjs [thư-mục-ảnh]
// In "DAT"/"TRUOT" từng phép kiểm. Có ca cố ý sai (phải TRUOT) ở cuối để chắc máy kiểm không báo đạt bừa.
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const ANH = process.argv[2];
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
// ván giả phiên bản 24 (chưa có nvp): qua dẫn dắt, đã chiếm vùng 1, 1000 xu, có Bù Bì
await p.evaluate(() => {
  const c = JSON.parse(JSON.stringify(window.__hh.van()));
  c.phienBan = 24; delete c.nha.nvp;
  c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; c.nha.xu = 1000; c.nha.da = 0; c.nha.canh = "vuon";
  c.nha.truyen = { ...(c.nha.truyen || {}), xem: { ...(c.nha.truyen?.xem || {}), "mo-dau": true, "dd-het": true } };
  c.nha.chiem = { "vung-1": { sao: {}, xong: true } };
  c.nha.th = { ...(c.nha.th || {}), bu: { manh: 0, sao: 1, cap: 1, kn: 0 } };
  c.nha.kho.mon = {};
  localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c));
});
await p.reload(); await p.waitForTimeout(1500);
const out = [], ok = (ten, dk, them = "") => out.push((dk ? "DAT  " : "TRUOT") + " " + ten + (them ? "  (" + them + ")" : ""));
const V = () => p.evaluate(() => window.__hh.van());
const sua = (f, a) => p.evaluate(f, a);
const thoai = () => p.evaluate(() => { const h = document.querySelector(".thoai.nvp"); return h ? { ten: h.querySelector(".thoai-ten").textContent, cau: h.querySelector(".thoai-cau").textContent, nut: [...h.querySelectorAll(".nvp-chon button")].map((x) => ({ chu: x.textContent, tat: x.disabled })), anh: h.querySelector("img").src.split("/").pop() } : null; });
const cham = () => p.evaluate(() => document.querySelector(".thoai.nvp")?.click());
const bam = (chu) => p.evaluate((chu) => [...document.querySelectorAll(".thoai.nvp .nvp-chon button")].find((x) => x.textContent.includes(chu))?.click(), chu);
// chạm tới khi gặp bước có nút chọn (hoặc hết thoại)
async function toiChon(max = 8) { for (let i = 0; i < max; i++) { const t = await thoai(); if (!t || t.nut.length) return t; await cham(); await p.waitForTimeout(80); } return thoai(); }
async function chamHet() { for (let i = 0; i < 10 && (await thoai()); i++) { const t = await thoai(); if (t.nut.length) return t; await cham(); await p.waitForTimeout(80); } return thoai(); }

// ---------- nâng ván ----------
let v = await V();
ok("ván lên 25", v.phienBan === 25, v.phienBan);
ok("nâng ván: thanh tra coi vùng đã chiếm là đã biết (vung = 1)", v.nha.nvp?.thue.vung === 1);

// ---------- Mẹ ----------
ok("quả cầu reo trên thanh", await p.evaluate(() => !document.querySelector("#nut-cau").hidden));
await p.click("#nut-cau"); await p.waitForTimeout(200);
let t = await thoai();
ok("mẹ gọi: khung thoại có tên Mẹ + chân dung", t?.ten === "Mẹ" && t.anh.startsWith("me-"), t && t.anh);
if (ANH) await p.screenshot({ path: ANH + "/me-goi.png" });
v = await V();
ok("quà mẹ đưa ngay: 2 phần Cơm Nắm Mốc", v.nha.kho.mon["com-nam-moc"]?.t === 2);
t = await toiChon();
ok("mẹ hỏi ăn cơm chưa, có 2 nút", t?.nut.length === 2, t && t.nut.map((x) => x.chu).join(" / "));
if (ANH) await p.screenshot({ path: ANH + "/me-hoi.png" });
await bam("Chưa"); await p.waitForTimeout(100);
t = await thoai();
ok("chọn Chưa ạ: mẹ khóc", t?.anh === "me-khoc.png");
await chamHet(); await p.waitForTimeout(1200);
ok("hết thoại thì đóng", !(await thoai()));
ok("gọi rồi thì quả cầu tắt tới mai", await p.evaluate(() => document.querySelector("#nut-cau").hidden));

// ---------- Thanh tra ----------
await p.evaluate(() => window.__hh.sang("tiem")); await p.waitForTimeout(1600);
t = await thoai();
ok("vào Tiệm: thanh tra tới (lần đầu sau nâng ván)", t?.ten === "Thanh tra Biên Lai", t && t.ten);
t = await toiChon();
ok("thuế = 10% xu = 100", t?.nut[0]?.chu.includes("100"), t && t.nut[0]?.chu);
if (ANH) await p.screenshot({ path: ANH + "/thue.png" });
await bam("Nộp"); await p.waitForTimeout(100);
v = await V();
ok("nộp: trừ 100 xu, được 1 dấu", v.nha.xu === 900 && v.nha.nvp.thue.dau === 1, v.nha.xu + " / " + v.nha.nvp.thue.dau);
t = await thoai(); ok("nộp xong: mặt cầm dấu", t?.anh === "thue-dau.png");
await chamHet(); await p.waitForTimeout(1500);
ok("tới rồi thì không tới lại ngay", !(await thoai()));
// từ chối: không mất gì
await sua(() => window.__hh.sua((v) => { v.nha.nvp.thue.ngay = ""; }));
await p.waitForTimeout(1300); await toiChon(); await bam("Lần sau"); await p.waitForTimeout(100);
v = await V(); const xuSauTuChoi = v.nha.xu;
ok("từ chối thuế: không mất xu (luật Clair chốt)", xuSauTuChoi === 900);
t = await thoai(); ok("từ chối: thanh tra toát mồ hôi", t?.anh === "thue-so.png");
await chamHet(); await p.waitForTimeout(300);
// đủ 5 dấu được Đá
await sua(() => window.__hh.sua((v) => { v.nha.nvp.thue.ngay = ""; v.nha.nvp.thue.dau = 4; }));
await p.waitForTimeout(1300); await toiChon(); await bam("Nộp"); await p.waitForTimeout(100);
v = await V();
ok("đủ 5 dấu: +300 Đá, dấu về 0", v.nha.da === 300 && v.nha.nvp.thue.dau === 0, v.nha.da + " / " + v.nha.nvp.thue.dau);
await chamHet(); await p.waitForTimeout(300);
// nghèo: miễn
await sua(() => window.__hh.sua((v) => { v.nha.nvp.thue.ngay = ""; v.nha.xu = 50; }));
await p.waitForTimeout(1300); await cham(); await p.waitForTimeout(80);
t = await thoai();
ok("dưới 100 xu: miễn thuế, không có nút", t && !t.nut.length && t.cau.includes("50"), t && t.cau);
await chamHet(); await p.waitForTimeout(300);
// chiếm vùng mới thì tới ngay
await sua(() => window.__hh.sua((v) => { v.nha.xu = 2000; v.nha.chiem["vung-2"] = { sao: {}, xong: true }; }));
await p.waitForTimeout(1300);
t = await thoai(); ok("chiếm vùng mới: thanh tra tới, nói về đất mới", t?.cau.includes("đất"), t && t.cau);
t = await toiChon(); ok("thuế tối đa 200", t?.nut[0]?.chu.includes("200"), t && t.nut[0]?.chu);
await bam("Lần sau"); await chamHet(); await p.waitForTimeout(300);

// ---------- Cô Ngải ----------
const idDi = await p.evaluate(async () => { const { THUOC } = await import("/js/du-lieu.js"); return Object.keys(THUOC).find((id) => THUOC[id].di); });
const gia = await p.evaluate(async (id) => { const { THUOC } = await import("/js/du-lieu.js"); return THUOC[id].gia; }, idDi);
await sua((id) => window.__hh.sua((v) => { v.nha.congThuc[id] = 1; v.nha.kho.thuoc[id] = 1; v.nha.nvp.ngai.dem = 8; v.nha.xu = 0; }), idDi);
await p.waitForTimeout(1300);
t = await thoai();
ok("bán đủ 8 lần: Cô Ngải sang thách", t?.ten === "Cô Ngải" && t.anh === "ngai-dac-y.png", t && t.ten);
if (ANH) await p.screenshot({ path: ANH + "/ngai-thach.png" });
await bam("Đợi"); await p.waitForTimeout(1200);
v = await V();
ok("đơn thách mở 10 phút, thuốc dị đã tìm", v.nha.nvp.ngai.don?.id === idDi && Math.abs(v.nha.nvp.ngai.don.het - Date.now() - 600000) < 5000);
ok("nút Cô Ngải trên thanh có đếm giờ", await p.evaluate(() => { const b = document.querySelector("#nut-ngai"); return !b.hidden && /\d/.test(b.textContent); }));
if (ANH) await p.screenshot({ path: ANH + "/ngai-nut.png" });
await p.click("#nut-ngai"); await p.waitForTimeout(150);
await bam("Bán"); await p.waitForTimeout(100);
v = await V();
ok("bán cho Cô Ngải: gấp đôi giá, mất lọ, đóng đơn", v.nha.xu === gia * 2 && v.nha.kho.thuoc[idDi] === 0 && !v.nha.nvp.ngai.don, v.nha.xu + " vs " + gia * 2);
t = await thoai(); ok("Cô Ngải cay cú", t?.anh === "ngai-cay.png");
await chamHet(); await p.waitForTimeout(300);
// hết giờ: không mất gì, lần tới ở Tiệm nghe cười
await sua((id) => window.__hh.sua((v) => { v.nha.nvp.ngai.don = { id, het: Date.now() - 1000 }; }), idDi);
const xuTruoc = (await V()).nha.xu;
await p.waitForTimeout(2300);
t = await thoai(); v = await V();
ok("hết giờ: Cô Ngải cười, không mất xu", t?.anh === "ngai-cuoi.png" && v.nha.xu === xuTruoc && !v.nha.nvp.ngai.don);
await chamHet(); await p.waitForTimeout(300);
// bán cho khách thì đếm
await p.evaluate(async () => {
  const TG = await import("/js/the-gioi.js");
  window.__hh.sua((v) => { v.nha.khach = [{ id: 991, kieu: "dan-lang", muon: "cam", toi: Date.now(), cho: 0 }]; v.nha.kho.thuoc.cam = 1; });
  TG.giao(991);
});
ok("bán cho khách: đếm lần bán", (await V()).nha.nvp.ngai.dem === 1);

// ---------- Công đoàn ----------
await sua(async () => { const N = await import("/js/nhan-vat-phu.js"); window.__hh.sua((v) => { v.nha.xu = 500; for (let i = 0; i < 6; i++) N.demChuyen(v.nha); }); });
ok("6 chuyến: có yêu sách tăng lương", (await V()).nha.nvp.cd.yeu === "luong");
await p.evaluate(() => window.__hh.sang("can-tin")); await p.waitForTimeout(1600);
t = await thoai(); ok("vào Căng tin: trưởng công đoàn hét loa", t?.ten === "Trưởng công đoàn" && t.anh === "cd-het.png", t && t.ten);
t = await toiChon();
if (ANH) await p.screenshot({ path: ANH + "/cong-doan.png" });
await bam("Trả"); await p.waitForTimeout(100);
v = await V();
ok("trả lương: -80 xu, công đoàn vui 1 giờ", v.nha.xu === 420 && !v.nha.nvp.cd.yeu && Math.abs(v.nha.nvp.cd.vui - Date.now() - 3600000) < 5000);
await chamHet(); await p.waitForTimeout(300);
const chuyen = await p.evaluate(async () => {
  const DL = await import("/js/di-lam.js"); const { THU_TU_VIEC } = await import("/js/viec-du-lieu.js");
  const viec = THU_TU_VIEC.find((x) => DL.moViec(x));
  const ly = DL.guiDi(viec, ["bu"], 0);
  return { ly, c: window.__hh.van().nha.diLam.chuyen.at(-1) };
});
ok("gửi đi làm lúc công đoàn vui: chuyến có cờ +10%", chuyen.ly === null && chuyen.c?.cd === true, JSON.stringify(chuyen.ly));
// yêu sách 2 (liên hoan) mà không có món: nút tắt; từ chối không mất gì
await sua(async () => { const N = await import("/js/nhan-vat-phu.js"); window.__hh.sua((v) => { v.nha.kho.mon = {}; for (let i = 0; i < 6; i++) N.demChuyen(v.nha); }); });
await p.waitForTimeout(1300);
t = await toiChon();
ok("liên hoan mà không có món: nút Đãi bị tắt", t?.nut[0]?.tat === true, t && JSON.stringify(t.nut));
const xuCD = (await V()).nha.xu;
await bam("Không"); await p.waitForTimeout(100);
t = await thoai(); v = await V();
ok("từ chối công đoàn: không mất gì, mặt phụng phịu", t?.anh === "cd-doi.png" && v.nha.xu === xuCD && !v.nha.nvp.cd.yeu);
await chamHet(); await p.waitForTimeout(300);
// yêu sách 3 (nghỉ): đồng ý thì 15 phút không ai đi làm
await sua(async () => { const N = await import("/js/nhan-vat-phu.js"); window.__hh.sua((v) => { v.nha.diLam.chuyen = []; for (let i = 0; i < 6; i++) N.demChuyen(v.nha); }); });
await p.waitForTimeout(1300); await toiChon(); await bam("Cho nghỉ"); await p.waitForTimeout(100); await chamHet();
const nghi = await p.evaluate(async () => {
  const DL = await import("/js/di-lam.js"); const { THU_TU_VIEC } = await import("/js/viec-du-lieu.js");
  return DL.guiDi(THU_TU_VIEC.find((x) => DL.moViec(x)), ["bu"], 0);
});
ok("cho nghỉ: 15 phút không gửi đi làm được", nghi === "nghi", nghi);

// ---------- khịa trong trận ----------
await sua(() => window.__hh.sua((v) => { v.nha.soTran = 0; }));
await p.evaluate(() => window.__hh.sang("tran")); await p.waitForTimeout(2200);
const khia = await p.evaluate(() => document.querySelector(".ngai-khia")?.textContent || "");
ok("trận thứ 1 trong vòng 4: Cô Ngải khịa một dải nhỏ", khia.startsWith("Cô Ngải:"), khia);
if (ANH) await p.screenshot({ path: ANH + "/khia.png" });
ok("đang trận thì không mở thoại nhân vật phụ", !(await thoai()));
await p.waitForTimeout(4000);
ok("dải khịa tự tắt", await p.evaluate(() => !document.querySelector(".ngai-khia")));

// ---------- chữ hai thứ tiếng ----------
const thieu = await p.evaluate(async () => { const { CHU_NVP } = await import("/js/chu-nvp.js"); const a = Object.keys(CHU_NVP.vi), e = Object.keys(CHU_NVP.en); return [...a.filter((k) => !e.includes(k)), ...e.filter((k) => !a.includes(k))]; });
ok("tiếng Anh đủ mọi câu", !thieu.length, thieu.join(","));
ok("không có lỗi trang", !loi.length, loi.join(" | "));
// ca cố ý sai: từ chối thuế mà bị trừ xu (luật Clair chốt là không mất gì) → phải TRUOT
ok("(cố ý sai) từ chối thuế bị trừ xu", xuSauTuChoi < 900);

console.log(out.join("\n"));
await b.close();
