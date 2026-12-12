// Khởi động game: vẽ cảnh, bấm đồ vật để chuyển cảnh, nút đổi ngôn ngữ, lưu cảnh đang đứng.
import { W, H, M, khung, o, d, elip, vat, dan, sac } from "./ve.js";
import { moVan, van, sua } from "./luu.js";
import { t as chu, datNgonNgu, layNgonNgu } from "./chu.js";
import { vePhuThuy, PT_W, PT_H } from "./phu-thuy.js";
import { muiTen } from "./hinh.js";
import vuon from "./canh/vuon.js";
import lo from "./canh/lo.js";
import tiem from "./canh/tiem.js";
import banDo from "./canh/ban-do.js";
import tran from "./canh/tran.js";

const CANH = { vuon, lo, tiem, "ban-do": banDo, tran };
const THU_TU = ["vuon", "lo", "tiem", "ban-do", "tran"];

const $ = (s) => document.querySelector(s);
const man = $("#man"), g = man.getContext("2d");
g.imageSmoothingEnabled = false;
const san = $("#san"), bong = $("#bong"), mo = $("#mo");

let canh = null, tiaSang = null, dangChuyen = false, noDen = 0;

// ---------- phóng to theo màn hình ----------
function coGian() {
  const rong = san.clientWidth, cao = san.clientHeight;
  let s = Math.min(rong / W, cao / H);
  if (s >= 2) s = Math.floor(s); // số nguyên cho điểm ảnh đều
  man.style.width = W * s + "px";
  man.style.height = H * s + "px";
}
addEventListener("resize", coGian);

// ---------- vẽ ----------
function khung1(t) {
  const rung = t < noDen - 2400 ? (Math.floor(t / 40) % 2 ? 2 : -2) : 0;
  g.setTransform(1, 0, 0, 1, rung, 0);
  canh.ve(g, t);
  if (canh.phuThuy) {
    const p = canh.phuThuy;
    const dangNo = t < noDen;
    vePhuThuy(g, p.x, p.y, t, dangNo ? "no" : p.kieu);
  }
  canh.truoc?.(g, t);
  // mũi tên nhấp nhô trên lối ra
  const nh = Math.floor(t / 400) % 2;
  for (const v of canh.diem) if (v.toi && v.muiTen !== false) dan(g, muiTen, v.x + v.w / 2 - 3, v.y - 8 + nh);
  // góc sáng quanh vật vừa bấm
  if (tiaSang && t - tiaSang.luc < 350) {
    const { x, y, w, h } = tiaSang.v, c = M.vang;
    for (const [a, b, sx, sy] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) {
      o(g, sx > 0 ? a : a - 3, b, 4, 1, c); o(g, a, sy > 0 ? b : b - 3, 1, 4, c);
    }
  }
}
function vong(t) { khung1(t); g.setTransform(1, 0, 0, 1, 0, 0); requestAnimationFrame(vong); }

// ---------- bấm ----------
function diemTai(ev) {
  const r = man.getBoundingClientRect();
  return [((ev.clientX - r.left) / r.width) * W, ((ev.clientY - r.top) / r.height) * H];
}
function vatTai(x, y) {
  const p = canh.phuThuy;
  if (p && x >= p.x + 6 && x < p.x + PT_W - 8 && y >= p.y + 4 && y < p.y + PT_H) return { khoa: "noi.phu-thuy", x: p.x, y: p.y, w: PT_W, h: PT_H, noi: "noi.phu-thuy", laPhuThuy: true };
  for (let i = canh.diem.length - 1; i >= 0; i--) {
    const v = canh.diem[i];
    if (x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h) return v;
  }
  return null;
}
let henTat = 0;
function hienBong(v, chuHien, kieu = "") {
  const r = man.getBoundingClientRect(), rs = san.getBoundingClientRect();
  const k = r.width / W;
  bong.textContent = chuHien;
  bong.className = "bong " + kieu;
  bong.hidden = false;
  const bx = r.left - rs.left + (v.x + v.w / 2) * k;
  const by = r.top - rs.top + v.y * k;
  bong.style.left = Math.max(8, Math.min(rs.width - bong.offsetWidth - 8, bx - bong.offsetWidth / 2)) + "px";
  bong.style.top = Math.max(8, by - bong.offsetHeight - 6) + "px";
  clearTimeout(henTat);
  henTat = setTimeout(() => (bong.hidden = true), kieu === "noi" ? 2600 : 1800);
}
const ngauNhienTu = (ds) => ds[Math.floor(Math.random() * ds.length)];

man.addEventListener("pointerdown", (ev) => {
  if (dangChuyen) return;
  const [x, y] = diemTai(ev), v = vatTai(x, y);
  if (!v) { bong.hidden = true; return; }
  tiaSang = { v, luc: performance.now() };
  if (v.toi) { hienBong(v, chu(v.khoa)); setTimeout(() => sangCanh(v.toi), 220); }
  else if (v.noi) hienBong(v, ngauNhienTu(chu(v.noi)), "noi");
  else if (v.bao) {
    hienBong(v, chu(v.khoa) + " · " + chu(v.bao));
    if (v.no) noDen = performance.now() + 3000;
  }
});
man.addEventListener("pointermove", (ev) => {
  if (ev.pointerType !== "mouse") return;
  const [x, y] = diemTai(ev);
  man.style.cursor = vatTai(x, y) ? "pointer" : "default";
});

// ---------- chuyển cảnh ----------
function sangCanh(id, ngay = false) {
  if (!CANH[id] || (canh && canh.id === id)) return;
  const doi = () => {
    canh = CANH[id];
    noDen = 0;
    bong.hidden = true;
    sua((v) => { v.nha.canh = id; });
    capNhatChu();
  };
  if (ngay) return doi();
  dangChuyen = true;
  mo.classList.add("toi");
  setTimeout(() => { doi(); mo.classList.remove("toi"); dangChuyen = false; }, 220);
}

// ---------- thanh chuyển nhanh + chữ ----------
const ICON = {
  vuon: (g) => { o(g, 0, 10, 14, 4, M.dat); o(g, 6, 3, 2, 8, M.la); o(g, 1, 2, 5, 3, M.la); o(g, 8, 0, 5, 3, sac(M.la, 0.1)); },
  lo: (g) => { elip(g, 7, 8, 7, 5, "#a8583a"); elip(g, 7, 4, 6, 1, "#4a9a5a"); o(g, 3, 12, 8, 2, M.lua); },
  tiem: (g) => { elip(g, 7, 9, 5, 5, "#c8d8e8"); elip(g, 7, 10, 4, 3, M.hong); o(g, 6, 1, 3, 4, "#c8d8e8"); o(g, 6, 0, 3, 1, M.go); },
  "ban-do": (g) => { o(g, 0, 2, 14, 10, M.giay); o(g, 0, 2, 1, 10, sac(M.giay, -0.2)); o(g, 13, 2, 1, 10, sac(M.giay, -0.2)); d(g, 4, 8, M.hong); d(g, 6, 7, M.hong); d(g, 8, 6, M.hong); o(g, 9, 4, 2, 2, M.co); },
  tran: (g) => { for (let i = 0; i < 10; i++) d(g, 2 + i, 11 - i, "#d8e0f0"), d(g, 3 + i, 11 - i, "#a0a8c0"); o(g, 1, 10, 4, 1, M.vang); o(g, 3, 8, 1, 5, M.vang); },
};
const nav = $("#nav");
for (const id of THU_TU) {
  const b = document.createElement("button");
  b.dataset.canh = id;
  const anh = vat(14, 14, ICON[id]);
  const img = document.createElement("img");
  img.src = anh.toDataURL(); img.alt = "";
  b.append(img, document.createElement("span"));
  b.addEventListener("click", () => sangCanh(id));
  nav.append(b);
}
function capNhatChu() {
  document.title = chu("ten");
  $("#ten-canh").textContent = chu("canh." + canh.id);
  $("#ten-game").textContent = chu("ten");
  $("#xoay").textContent = chu("xoay");
  const nn = $("#nut-ngon-ngu");
  nn.textContent = chu("nut.ngon-ngu"); nn.title = chu("tieu.ngon-ngu"); nn.setAttribute("aria-label", chu("tieu.ngon-ngu"));
  nav.querySelectorAll("button").forEach((b) => {
    b.querySelector("span").textContent = chu("canh." + b.dataset.canh);
    b.classList.toggle("dang", b.dataset.canh === canh.id);
  });
}
function doiNgonNgu(n) {
  datNgonNgu(n);
  sua((v) => { v.nha.ngonNgu = n; });
  capNhatChu();
}
$("#nut-ngon-ngu").addEventListener("click", () => doiNgonNgu(layNgonNgu() === "vi" ? "en" : "vi"));

// ---------- mở ván ----------
moVan();
const v0 = van();
datNgonNgu(v0.nha.ngonNgu || "vi");
sangCanh(CANH[v0.nha.canh] ? v0.nha.canh : "vuon", true);
coGian();
requestAnimationFrame(vong);
if (!v0.nha.ngonNgu) {
  const hop = $("#chon-ngon-ngu");
  hop.hidden = false;
  hop.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { doiNgonNgu(b.dataset.nn); hop.hidden = true; }));
}
// để kiểm tra bằng máy: window.__hh.sang("lo")
window.__hh = { sang: (id) => sangCanh(id, true) };
