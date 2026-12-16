// Hiệu ứng "đã tay" (Đợt 6.1) chạy bằng HTML đè lên màn: xu/Đá bay vào ví, nguyên liệu bay vào Túi, chữ nảy.
// Ví trên thanh trên đếm lên dần khi đồng đầu tiên chạm tới (main.js lo phần đếm, xem datVi).
import { phat } from "./am-thanh.js";
import { W, H } from "./ve.js";

const lop = document.createElement("div");
lop.id = "lop-bay";
document.body.append(lop);
const $ = (s) => document.querySelector(s);

// toạ độ trên khung vẽ 1536×864 → toạ độ màn hình
export function diemMan(x, y) {
  const r = $("#man").getBoundingClientRect();
  return { x: r.left + (x / W) * r.width, y: r.top + (y / H) * r.height };
}
const giua = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const diem = (a) => (a instanceof Element ? giua(a) : a);

// lần chạm gần nhất: tiền kiếm được mà không ai nói bay từ đâu thì bay từ chỗ ngón tay vừa bấm
let chamCuoi = null, nguon = null;
addEventListener("pointerdown", (e) => { chamCuoi = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
// đặt chỗ xu bay ra cho lần cộng tiền kế tiếp (toạ độ màn hình hay một phần tử)
export const datNguon = (a) => { nguon = diem(a); };
export function layNguon() {
  const n = nguon || chamCuoi || giua($("#san"));
  nguon = null;
  return n;
}

// nảy nhẹ một phần tử (ô ví, nút Túi)
export function nay(e) {
  if (!e) return;
  e.classList.remove("nay"); void e.offsetWidth; e.classList.add("nay");
}

const ANH = { xu: "hinh/icon/xu.png", da: "hinh/tran-icon/da-hon.png" };
// Bay một hình theo vòng cung từ tu tới den. Trả về Promise khi tới nơi.
function bay1(src, tu, den, tre, { co = 30, cao = 110, vang = false, tung = 50 } = {}) {
  const im = new Image();
  im.src = src; im.alt = "";
  im.className = "bay" + (vang ? " vang" : "");
  im.style.width = im.style.height = co + "px";
  im.style.left = tu.x - co / 2 + "px"; im.style.top = tu.y - co / 2 + "px";
  lop.append(im);
  // bật ra một chút quanh chỗ kiếm được rồi mới bay vòng về đích
  const bx = (Math.random() * 2 - 1) * tung, by = -20 - Math.random() * tung;
  const dx = den.x - tu.x, dy = den.y - tu.y, k = [];
  k.push({ transform: "translate(0,0) scale(0.3)", opacity: 0, offset: 0 });
  k.push({ transform: `translate(${bx}px,${by}px) scale(1.15)`, opacity: 1, offset: 0.22 });
  for (let i = 1; i <= 6; i++) {
    const p = i / 6, e = p * p; // nhanh dần khi về đích
    const x = bx + (dx - bx) * e, y = by + (dy - by) * e - Math.sin(p * Math.PI) * cao;
    k.push({ transform: `translate(${x}px,${y}px) scale(${1.1 - 0.45 * p})`, opacity: 1, offset: 0.22 + 0.78 * p });
  }
  const a = im.animate(k, { duration: 720 + Math.random() * 120, delay: tre, easing: "linear", fill: "both" });
  return a.finished.catch(() => {}).then(() => im.remove());
}

// Xu/Đá bay vào ô ví. so = số tiền (để tính bao nhiêu đồng bay), toi(): gọi khi đồng đầu tiên chạm ví.
export function bayVi(loai, tu, so, toi) {
  const dich = $("#" + loai);
  if (!dich || dich.hidden || !dich.getClientRects().length) { toi?.(); return Promise.resolve(); }
  const n = Math.max(loai === "xu" ? 3 : 2, Math.min(loai === "xu" ? 10 : 6, Math.round(Math.sqrt(so))));
  const den = giua(dich.querySelector(".icon") || dich), goc = diem(tu);
  let dau = true;
  return Promise.all(Array.from({ length: n }, (_, i) => bay1(ANH[loai], goc, den, i * 55).then(() => {
    phat("xu");
    nay(dich);
    if (dau) { dau = false; toi?.(); }
  })));
}

// Nguyên liệu vừa thu bay vào nút Túi (Quý thì vàng rực)
export function bayTui(src, tu, so = 1, vang = false) {
  const tui = $("#nut-tui");
  if (!tui || !tui.getClientRects().length) return;
  const goc = diem(tu);
  for (let i = 0; i < so; i++) bay1(src, goc, giua(tui), 120 + i * 110, { co: 44, cao: 140, vang: vang && i === 0, tung: 40 }).then(() => { nay(tui); if (i === so - 1) phat("thu"); });
  if (vang) tiaVang(goc);
}
// chùm tia sáng vàng toả ra (nguyên liệu Quý)
export function tiaVang(tu) {
  const goc = diem(tu);
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("i");
    s.className = "tia"; s.textContent = "✦";
    s.style.left = goc.x + "px"; s.style.top = goc.y + "px";
    lop.append(s);
    const a = (i / 8) * Math.PI * 2, r = 50 + (i % 2) * 25;
    s.animate([{ transform: "translate(-50%,-50%) scale(0.4)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1.2)`, opacity: 0 }],
      { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" }).finished.catch(() => {}).then(() => s.remove());
  }
}

// Đếm số từ a lên b trong ms, gọi ve(số) mỗi khung. Trả về hàm dừng.
export function demSo(a, b, ms, ve, tick = false) {
  const t0 = performance.now();
  let dung = false, cu = a;
  const buoc = (t) => {
    if (dung) return;
    const p = Math.min(1, (t - t0) / ms), so = Math.round(a + (b - a) * (1 - (1 - p) ** 3));
    if (so !== cu) { cu = so; ve(so); if (tick) phat("dem"); }
    if (p < 1) requestAnimationFrame(buoc);
  };
  ve(a);
  requestAnimationFrame(buoc);
  return () => { dung = true; ve(b); };
}

// ---------- giữ ví: tiền đã cộng trong ván nhưng chưa cho ví đếm (chờ bảng kết quả trận diễn xong) ----------
let giu = 0, khiTha = null;
export const dangGiuVi = () => giu > 0;
export const giuVi = () => { giu++; };
// thả ví: xu bay từ tu (phần tử hay điểm) rồi ví mới đếm
export function thaVi(tu) {
  if (!giu) return;
  giu--;
  if (!giu) { if (tu) datNguon(tu); khiTha?.(); }
}
export const datKhiThaVi = (f) => { khiTha = f; };

// Một hình bay vòng cung từ tu (phần tử hay điểm màn hình) tới den (Đợt 6.2: nguyên liệu rơi vào nồi). Promise khi tới.
export const bayToi = (src, tu, den, { co = 48, cao = 150 } = {}) => bay1(src, diem(tu), diem(den), 0, { co, cao, tung: 18 });
