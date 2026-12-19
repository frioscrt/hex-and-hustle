// Kiểm: một hình tải hỏng không được làm các lần chuyển cảnh sau đứng màn tối (lỗi Clair gặp 19/12). Chạy: node thiet-ke/kiem/anh-hong.mjs http://localhost:8765/
// Đạt: in [ "xong", ..., "xong", ... ]. Ca cố ý sai: chạy với bản cũ (trước 19/12) thì lần 2 in "kẹt >3s".
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(); const p = await (await b.newContext()).newPage();
await p.goto(process.argv[2]); await p.waitForTimeout(1500);
console.log(await p.evaluate(async () => {
  const H = await import("./js/hinh.js");
  const t = () => Promise.race([H.taiTruoc([], [["khong-co", ["x"]]]).then(() => "xong"), new Promise((ok) => setTimeout(() => ok("kẹt >3s"), 3000))]);
  const a = performance.now(); const r1 = await t(); const a2 = performance.now(); const r2 = await t();
  return [r1, Math.round(a2 - a), r2, Math.round(performance.now() - a2)];
}));
await b.close();
