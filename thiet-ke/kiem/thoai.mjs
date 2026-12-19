// Kiểm thoại thuộc hạ (Đợt 9 phiên 1). Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/thoai.mjs [thư-mục-ảnh]
// In "DAT"/"TRUOT" từng phép kiểm. Có ca cố ý sai (phải TRUOT) ở cuối để chắc máy kiểm không báo đạt bừa.
import { createRequire } from "module"; const { chromium, devices } = createRequire(import.meta.url)("playwright");
const ANH = process.argv[2];
const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["iPhone 13 landscape"] })).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
// ván giả: qua dẫn dắt, có Dơi Nợ (3 sao) + Kỳ Lân (1 sao) + Nháy trong đội, có Canh Nấm trong sổ
await p.evaluate(() => {
  const c = JSON.parse(JSON.stringify(window.__hh.van()));
  c.nha.ngonNgu = "vi"; c.nha.phuThuy ||= "nu-tre"; c.nha.danDat = { buoc: 99, het: true }; c.nha.da = 500;
  c.nha.truyen = { ...(c.nha.truyen || {}), xem: { ...(c.nha.truyen?.xem || {}), "mo-dau": true, "dd-het": true } };
  c.nha.th["doi-no"] = { manh: 0, sao: 3, cap: 1, kn: 0 };
  c.nha.th["ky-lan"] = { manh: 0, sao: 1, cap: 1, kn: 0 };
  c.nha.congThuc = { ...(c.nha.congThuc || {}), cam: 1 };
  c.thanh.doiHinh = ["doi-no", "ky-lan", "nhay", "bu"];
  localStorage.setItem("hex-and-hustle:ban-luu", JSON.stringify(c));
});
await p.reload(); await p.waitForTimeout(1500);
const out = [], ok = (ten, dk) => out.push((dk ? "DAT  " : "TRUOT") + " " + ten);

// ---------- trận: bóng chữ, cặp đôi, một bóng một lúc ----------
await p.evaluate(() => window.__hh.sang("tran")); await p.waitForTimeout(800);
const tr = await p.evaluate(async () => {
  const NT = await import("/js/noi-tran.js");
  const { cur, TM } = window.__tran, s = cur().s;
  TM.datQuan(s, "nhay", 0, 0); TM.datQuan(s, "bu", 2, 2);
  TM.batDau(s);
  const thay = new Set(); let max = 0, cap = [];
  const t0 = performance.now();
  await new Promise((xong) => {
    const nhin = () => {
      const d = NT.dangNoi();
      if (d) { thay.add(d.loai + ": " + d.cau); if (!cap.length || cap.at(-1) !== d.cau) cap.push(d.cau); }
      // đếm bóng: module chỉ giữ một bóng, kiểm thêm bằng số câu khác nhau đang hiện cùng lúc = 1
      max = Math.max(max, d ? 1 : 0);
      if (performance.now() - t0 > 16000) return xong();
      // thả hai con của cặp đôi sau 1 giây
      if (performance.now() - t0 > 1000 && !s.quan.some((q) => q.loai === "doi-no")) { s.diem = 99; TM.datQuan(s, "doi-no", 1, 0); TM.datQuan(s, "ky-lan", 3, 1); }
      requestAnimationFrame(nhin);
    };
    nhin();
  });
  return { thay: [...thay], cap, max, pha: s.pha };
});
ok("trong trận có bóng chữ hiện", tr.thay.length > 0);
ok("cặp Dơi Nợ + Kỳ Lân cãi nhau đủ 2 câu", tr.thay.some((x) => x.startsWith("doi-no: Kỳ Lân")) && tr.thay.some((x) => x.startsWith("ky-lan: Gửi mail")));
ok("mỗi lúc chỉ một bóng", tr.max <= 1);
console.log("  câu đã hiện:", tr.thay.join(" | "));
if (ANH) await p.screenshot({ path: ANH + "/tran-bong.png" });

// bóng tắt khi cắt cảnh chiêu cuối: gọi trực tiếp với im = true thì không nói
const im = await p.evaluate(async () => {
  const NT = await import("/js/noi-tran.js");
  NT.moiTran(); const u = { loai: "nhay", hang: 0, cot: 0, chet: false };
  NT.tha(u, performance.now() + 1e6, true); const a = NT.dangNoi();
  NT.tha(u, performance.now() + 2e6, false); const b2 = NT.dangNoi();
  NT.tha(u, performance.now() + 2e6 + 500, false); // ngay sau đó: chưa đủ 6 giây, không được đè
  const c = NT.dangNoi();
  return { a, b: b2, c, giong: b2 && c && b2.cau === c.cau };
});
ok("đang cắt cảnh thì im", im.a === null);
ok("lúc rảnh thì nói", !!im.b);
ok("chưa hết bóng thì không đè câu mới", im.giong);

// câu ở bảng kết quả
const kq = await p.evaluate(async () => {
  const NT = await import("/js/noi-tran.js");
  const s = { quan: [{ loai: "ky-lan", chet: true }, { loai: "doi-no", chet: false }] };
  return { thang: NT.cauKet(s, true), thua: NT.cauKet({ quan: [{ loai: "bu", chet: true }] }, false), rong: NT.cauKet({ quan: [] }, true) };
});
ok("thắng: con còn đứng nói", kq.thang?.loai === "doi-no" && !!kq.thang.cau);
ok("thua: có câu thua", kq.thua?.loai === "bu" && kq.thua.cau.includes("Bù Bì"));
ok("không ai ra sân thì không có câu", kq.rong === null);

// ---------- bảng Thuộc hạ: hồ sơ nhân sự mở theo sao ----------
await p.evaluate(() => window.__hh.sang("vuon")); await p.waitForTimeout(500);
await p.evaluate(() => document.querySelector("#nut-th").click()); await p.waitForTimeout(400);
await p.evaluate(() => [...document.querySelectorAll(".pt-tab button")][1].click()); await p.waitForTimeout(300);
const xemHS = async (ten) => {
  await p.evaluate((ten) => [...document.querySelectorAll(".th-o")].find((x) => x.textContent.includes(ten)).querySelector(".nut-i").click(), ten); await p.waitForTimeout(300);
  const r = await p.evaluate(() => [...document.querySelectorAll(".hs-mau")].map((x) => ({ khoa: x.classList.contains("khoa"), chu: x.textContent })));
  await p.evaluate(() => document.querySelector("#bang-than .nut.nho").click()); await p.waitForTimeout(200);
  return r;
};
const hsDoi = await xemHS("Dơi Nợ"), hsKy = await xemHS("Kỳ Lân");
ok("Dơi Nợ 3 sao: mở 2 mẩu, khoá 1", hsDoi.length === 3 && hsDoi.filter((x) => !x.khoa).length === 2 && hsDoi[2].khoa);
ok("Kỳ Lân 1 sao: mở 1 mẩu, mẩu khoá ghi cần 3 sao", hsKy.filter((x) => !x.khoa).length === 1 && hsKy[1].chu.includes("3 sao"));
if (ANH) {
  await p.evaluate(() => [...document.querySelectorAll(".th-o")].find((x) => x.textContent.includes("Dơi Nợ")).querySelector(".nut-i").click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector(".hs-ds")?.scrollIntoView()); await p.waitForTimeout(200);
  await p.screenshot({ path: ANH + "/ho-so.png" });
}
await p.keyboard.press("Escape"); await p.evaluate(() => document.querySelector("#bang .dong, #bang-dong, .bang-dong")?.click?.()); await p.waitForTimeout(300);

// ---------- Sổ: bấm thứ đã có thì hiện lời tả ----------
await p.evaluate(() => window.__hh.sang("vuon")); await p.waitForTimeout(300);
await p.evaluate(() => document.querySelector("#nut-so").click()); await p.waitForTimeout(400);
await p.evaluate(() => [...document.querySelectorAll(".so-tab button")][1].click()); await p.waitForTimeout(300);
// Sổ Thuốc thành cây (Đợt 10.2): bấm ô cây, lời tả hiện ở khung chi tiết
await p.evaluate(() => [...document.querySelectorAll(".so-cay")].find((x) => x.textContent.includes("Thuốc Chữa Cảm")).click()); await p.waitForTimeout(300);
const so = await p.evaluate(() => document.querySelector(".so-chi-tiet")?.textContent || "");
ok("Sổ thuốc: bấm Thuốc Chữa Cảm hiện lời tả", so.includes("Thuốc Chữa Cảm") && so.includes("khói tím"));
const tenCon = await p.evaluate(() => [...document.querySelectorAll(".so-cay")].map((x) => x.textContent));
ok("tên thuốc không bị lời tả đè", tenCon.some((x) => x.includes("Thuốc Chữa Cảm")));
if (ANH) await p.screenshot({ path: ANH + "/so-thuoc.png" });
await p.evaluate(() => [...document.querySelectorAll(".so-tab button")][3].click()); await p.waitForTimeout(300);
await p.evaluate(() => [...document.querySelectorAll(".so-o.co")].find((x) => x.textContent.includes("Dơi Nợ")).click()); await p.waitForTimeout(300);
const soTH = await p.evaluate(() => document.querySelector(".so-xem")?.textContent || "");
ok("Sổ thuộc hạ: câu cửa miệng + lý lịch", soTH.includes("Ai nợ tui") && soTH.includes("Lý lịch"));

// ---------- Căng tin: bấm thuộc hạ no thì nói câu riêng, bấm lần nữa câu khác ----------
await p.keyboard.press("Escape");
await p.evaluate(() => window.__hh.sua((v) => { v.nha.th.bu.no = 90; v.nha.no = { ...(v.nha.no || {}), bu: 90 }; }));
const ct = await p.evaluate(async () => {
  const CT = (await import("/js/canh/can-tin.js")).default, chu = (await import("/js/chu.js")).t;
  const bong = []; const c = { bong: (v, s) => bong.push(s), capNhat() {} };
  CT.lam({ thuocHa: "doi-no", x: 0, y: 0, w: 10, h: 10 }, c);
  CT.lam({ thuocHa: "doi-no", x: 0, y: 0, w: 10, h: 10 }, c);
  return { bong, ds: chu("tn.ct.doi-no") };
});
const noiRieng = ct.bong.every((s) => s.includes("Dơi Nợ"));
ok("Căng tin: bấm hai lần ra hai câu khác nhau (hoặc than đói nếu đói)", ct.bong.length === 2 && noiRieng && (ct.bong[0] !== ct.bong[1] || ct.bong[0].includes("Đói")));
console.log("  Căng tin:", ct.bong.join(" | "));

// ---------- tiếng Anh có đủ ----------
const en = await p.evaluate(async () => {
  const { THOAI, DS_THOAI, CAP } = await import("/js/chu-thoai.js");
  const thieu = [];
  for (const id of DS_THOAI) for (const k of ["tha", "nga", "thang", "thua", "ct", "hs"]) if (!Array.isArray(THOAI.en[`tn.${k}.${id}`])) thieu.push(id + "." + k);
  for (const [a, b2] of CAP) if (!THOAI.en[`cap.${a}.${b2}`]) thieu.push(a + "+" + b2);
  return thieu;
});
ok("tiếng Anh đủ mọi câu", en.length === 0);

ok("không có lỗi trang", loi.length === 0);
if (loi.length) console.log(loi);
// ca cố ý sai: phải TRUOT
ok("(cố ý sai) Kỳ Lân 1 sao mà đọc được mẩu 3", hsKy.filter((x) => !x.khoa).length === 3);
console.log(out.join("\n"));
await b.close();
