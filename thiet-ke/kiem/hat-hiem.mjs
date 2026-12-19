// Kiểm hạt hiếm dễ kiếm hơn (19/12): lái buôn 5–8 gói mỗi loại, hàng hôm nay bày lại một lần, Lục lọi ra nhiều sen/ớt/gai.
// Chạy: python3 -m http.server 8765 (ở gốc repo) rồi node thiet-ke/kiem/hat-hiem.mjs. Có ca cố ý sai (phải TRUOT) ở cuối.
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(); const p = await (await b.newContext()).newPage();
const loi = []; p.on("pageerror", (e) => loi.push(e.message));
await p.goto("http://localhost:8765/"); await p.waitForTimeout(1200);
const kq = await p.evaluate(async () => {
  const out = [], ok = (ten, dk) => out.push((dk ? "DAT  " : "TRUOT") + " " + ten);
  const TG = await import("/js/the-gioi.js"), { VIEC } = await import("/js/viec-du-lieu.js");
  const d = new Date(), hom = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  // ván cũ: hôm nay đã mua hết hàng theo luật cũ
  window.__hh.sua((v) => { v.nha.laiBuon = { ngay: hom, con: { gai: 0, ot: 0, sen: 0 } }; v.nha.xu = 9999; });
  const con = { ...TG.hangLaiBuon() };
  ok("ván cũ đã hết hàng hôm nay: bày lại theo số mới", ["gai", "ot", "sen"].every((k) => con[k] >= 5 && con[k] <= 8));
  TG.muaHat("sen"); const sau = TG.hangLaiBuon().sen;
  ok("mua 1 gói rồi mở lại không bày lại nữa", sau === con.sen - 1);
  ok("lục lọi: 2/3 là hạt hiếm", VIEC["luc-loi"].tu.filter((c) => ["gai", "ot", "sen"].includes(c)).length / VIEC["luc-loi"].tu.length === 2 / 3);
  ok("CA CỐ Ý SAI: hàng có loại dưới 5", ["gai", "ot", "sen"].some((k) => con[k] < 5));
  return out;
});
console.log(kq.join("\n")); if (loi.length) console.log("LỖI TRANG:", loi);
await b.close();
