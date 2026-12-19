// Khởi động game: vẽ cảnh (ảnh nền + lớp hình cắt), bấm đồ vật để chuyển cảnh, nút đổi ngôn ngữ, lưu cảnh đang đứng.
import { W, H, M, o, d, elip, vat, sac } from "./ve.js";
import { moVan, van, sua } from "./luu.js";
import { t as chu, datNgonNgu, layNgonNgu } from "./chu.js";
import { vePhuThuy, nhomPhuThuy, PHU_THUY } from "./phu-thuy.js";
import { veNen, muiTen, taiTruoc } from "./hinh.js";
import vuon from "./canh/vuon.js";
import lo from "./canh/lo.js";
import tiem from "./canh/tiem.js";
import banDo from "./canh/ban-do.js";
import tran from "./canh/tran.js";
import ruong from "./canh/ruong.js";
import canTin from "./canh/can-tin.js";
import boAo from "./canh/bo-ao.js";
import { soChoNhan } from "./bang-viec.js";
import { moTui, chonPhuThuy, fmtPhut } from "./bang.js";
import * as NVP from "./nhan-vat-phu.js";
import { tenNL } from "./lo-noi.js";
import { nhipTiem } from "./the-gioi.js";
import { nhipNoiLoan, vungNoiLoan } from "./noi-loan.js";
import { anhXu } from "./hinh-vat.js";
import { nhipSau, coSau } from "./sau-vuon.js";
import { phat, nhacCanh } from "./am-thanh.js";
import { bayVi, demSo, layNguon, dangGiuVi, datKhiThaVi, datNguon, diemMan } from "./hieu-ung.js";
import { moBangAm, veNutAm } from "./bang-am.js";
import { moBangPT } from "./bang-pt.js";
import { moBangTH } from "./bang-th.js";
import { coQua, coBannerMoi } from "./trieu-hoi.js";
import { coTheLenSao } from "./th-cap.js";
import { capPT, diemSk, datKhiLenCap } from "./phu-thuy-cap.js";
import { moCanh, chiDiem, canhCan, nhipDanDat, khoiDanDat, moDau } from "./dan-dat.js";
import { moBangSo } from "./bang-so.js";
import { VIEC_NGAY } from "./ngay-du-lieu.js";
import { coViecNgay, soChoNhanSo, layVuaXong, ngayCua } from "./viec-ngay.js";

const CANH = { vuon, lo, tiem, "ban-do": banDo, tran, ruong, "can-tin": canTin, "bo-ao": boAo };
const THU_TU = ["vuon", "lo", "tiem", "can-tin", "ban-do", "tran"];

const $ = (s) => document.querySelector(s);
const man = $("#man"), g = man.getContext("2d");
g.imageSmoothingQuality = "high";
const san = $("#san"), bong = $("#bong"), mo = $("#mo");

// phù thủy đang chơi: chọn ở màn đầu game, lưu trong ván. Xem thử người khác: thêm ?pt=nam-gia vào địa chỉ.
const ptHoi = new URLSearchParams(location.search).get("pt");
let PT = "nu-tre";
let tamPT = null; // dáng tạm của phù thủy: { kieu, den }

let canh = null, tiaSang = null, dangChuyen = false;
const no = { dang: false, tu: 0, den: 0 }; // nổ lò thử
const rung = { manh: 0, den: 0, dai: 1 }; // rung màn: độ mạnh (điểm ảnh khung vẽ), lúc hết
let cham = {}; // vật vừa bị bấm → lúc bấm (cho bù nhìn cười, quạ kêu)
let hopPT = null; // hộp phù thủy vừa vẽ, để bấm

// ---------- chặn phóng to trên iPhone (Clair chơi bằng web app ngoài màn hình chính) ----------
// iPhone vẫn phóng to khi chạm nhanh 2 lần dù CSS đã cấm, nhất là khi mở từ màn hình chính.
// Lần chạm thứ hai sát lần trước: chặn phóng to rồi tự bấm hộ nút đó, để bấm nhanh vẫn ăn.
let chamCuoi = 0;
document.addEventListener("touchend", (ev) => {
  const bay = performance.now(), sat = bay - chamCuoi < 350;
  chamCuoi = bay;
  if (!sat || ev.touches.length) return;
  const dich = ev.target instanceof Element ? ev.target : null;
  if (dich?.closest("input, textarea, select")) return;
  ev.preventDefault();
  (dich?.closest("button, a, label, [role=button]") || dich)?.click?.();
}, { passive: false });
// chụm hai ngón cũng không phóng to (phóng rồi khó thu lại trong web app)
for (const ten of ["gesturestart", "gesturechange"]) document.addEventListener(ten, (ev) => ev.preventDefault(), { passive: false });

// ---------- co giãn theo màn hình ----------
function coGian() {
  const s = Math.min(san.clientWidth / W, san.clientHeight / H);
  man.style.width = Math.floor(W * s) + "px";
  man.style.height = Math.floor(H * s) + "px";
}
addEventListener("resize", coGian);

// ---------- vẽ ----------
function khung1(t) {
  no.dang = t < no.den;
  let rx = no.dang && t - no.tu < 600 ? (Math.floor(t / 40) % 2 ? 8 : -8) : 0, ry = 0;
  // rung màn nhẹ (trận: đòn to, skill, thuốc nổ), tắt dần
  if (t < rung.den) { const k = rung.manh * ((rung.den - t) / rung.dai); rx += Math.sin(t * 0.09) * k; ry += Math.cos(t * 0.113) * k * 0.6; }
  g.setTransform(1, 0, 0, 1, rx, ry);
  g.fillStyle = M.vien; g.fillRect(-10, 0, W + 20, H);
  veNen(g, canh.nen);
  canh.ve?.(g, t, cham, no);
  hopPT = null;
  if (canh.phuThuy) {
    const p = canh.phuThuy;
    const kieu = no.dang ? "no" : tamPT && t < tamPT.den ? tamPT.kieu : p.kieu;
    hopPT = vePhuThuy(g, p.x, p.y, t, kieu, PT);
  }
  canh.truoc?.(g, t, cham, no);
  // mũi tên nhấp nhô trên lối ra
  const nh = Math.sin(t / 220) * 6;
  for (const v of diemCanh()) if (v.toi && v.muiTen !== false && moCanh(v.toi)) muiTen(g, v.x + v.w / 2, Math.max(8, v.y - 34 + nh));
  // dẫn dắt (Đợt 6.4): vòng sáng + mũi tên to trên vật cần bấm cho việc đang làm
  const c = chiDiem(canh.id, diemCanh());
  if (c) {
    const p = (t % 1100) / 1100, cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    g.strokeStyle = `rgba(242,201,76,${0.35 + 0.65 * (1 - p)})`; g.lineWidth = 7;
    g.beginPath(); g.ellipse(cx, cy, c.w * (0.35 + p * 0.25), c.h * (0.35 + p * 0.25), 0, 0, Math.PI * 2); g.stroke();
    g.save(); g.translate(cx, Math.max(30, c.y - 50 + nh * 1.6)); g.scale(1.6, 1.6); muiTen(g, 0, 0); g.restore();
  }
  // góc sáng quanh vật vừa bấm
  if (tiaSang && t - tiaSang.luc < 350) {
    const { x, y, w, h } = tiaSang.v, L = 26;
    g.strokeStyle = M.vang; g.lineWidth = 6; g.lineCap = "square";
    g.beginPath();
    for (const [a, b, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
      g.moveTo(a, b + sy * L); g.lineTo(a, b); g.lineTo(a + sx * L, b);
    }
    g.stroke();
  }
}
function vong(t) { if (canh) khung1(t); g.setTransform(1, 0, 0, 1, 0, 0); requestAnimationFrame(vong); }

// ---------- bấm ----------
function diemTai(ev) {
  const r = man.getBoundingClientRect();
  return [((ev.clientX - r.left) / r.width) * W, ((ev.clientY - r.top) / r.height) * H];
}
const diemCanh = () => (canh.diemDong ? [...canh.diem, ...canh.diemDong()] : canh.diem);
function vatTai(x, y) {
  const p = hopPT;
  // phù thủy: bấm vào giữa thân (bỏ bớt mép hình)
  if (p && x >= p.x + p.w * 0.2 && x < p.x + p.w * 0.8 && y >= p.y + p.h * 0.1 && y < p.y + p.h) return { khoa: "noi.phu-thuy", ...p, noi: "noi.phu-thuy" };
  const ds = diemCanh();
  for (let i = ds.length - 1; i >= 0; i--) {
    const v = ds[i];
    if (x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h) return v;
  }
  return null;
}
// tiếng riêng khi bấm vật biết nói; vật khác dùng tiếng lầm bầm chung
const TIENG_NOI = { "noi.phu-thuy": "phu-thuy", "vat.qua": "qua", "vat.bu-nhin": "bu-nhin", "vat.gieng": "gieng", "vat.chuong": "khach-toi", "vat.dam": "nau-hong" };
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
  if (dangChuyen || !canh) return;
  const [x, y] = diemTai(ev);
  if (canh.bam?.(x, y, CTX)) { bong.hidden = true; return; } // trò chơi nhỏ trong cảnh (Đập sâu) nhận cú bấm trước
  const v = vatTai(x, y);
  if (!v) { bong.hidden = true; return; }
  const bay = performance.now();
  tiaSang = { v, luc: bay };
  cham[v.khoa] = bay;
  if (v.toi && !moCanh(v.toi)) { hienBong(v, chu("dd.khoa"), "noi"); phat("qua"); }
  else if (v.toi) { hienBong(v, chu(v.khoa)); phat("chuyen"); setTimeout(() => sangCanh(v.toi), 220); }
  else if (v.lam) canh.lam(v, CTX);
  else if (v.tui) moTui(capNhatHud);
  else if (v.noi) { hienBong(v, ngauNhienTu(chu(v.noi)), "noi"); phat(TIENG_NOI[v.khoa] || "noi"); }
  else if (v.bao) {
    hienBong(v, chu(v.khoa) + " · " + chu(v.bao));
    if (v.no && !no.dang) { no.tu = bay; no.den = bay + 3000; phat("no"); } else phat("bam");
  }
});
// thả tay (câu cá: thả để quăng, thả khi dây căng). Nghe cả cửa sổ để kéo tay ra ngoài khung vẫn tính là thả.
for (const ten of ["pointerup", "pointercancel"]) addEventListener(ten, () => { if (canh?.tha) canh.tha(CTX); });
man.addEventListener("pointermove", (ev) => {
  if (ev.pointerType !== "mouse" || !canh) return;
  const [x, y] = diemTai(ev);
  canh.re?.(x, y);
  man.style.cursor = vatTai(x, y) ? "pointer" : "default";
});

// cảnh gọi lại main qua đây: hiện bóng chữ, đổi dáng phù thủy, nổ lò, cập nhật tiền
const CTX = {
  bong: (v, s, kieu) => hienBong(v, s, kieu),
  kieuPT: (kieu, ms) => { tamPT = { kieu, den: performance.now() + ms }; },
  no: () => { const b = performance.now(); no.tu = b; no.den = b + 3000; },
  capNhat: () => capNhatHud(),
  // rung màn: manh điểm ảnh, ms; rung to hơn đè rung nhỏ đang chạy
  rung: (manh, ms = 220) => { const b = performance.now(); if (b < rung.den && rung.manh * ((rung.den - b) / rung.dai) > manh) return; rung.manh = manh; rung.dai = ms; rung.den = b + ms; },
  // tiền kiếm ở lần cộng kế tiếp bay ra từ điểm (x, y) trên khung vẽ
  nguonXu: (x, y) => datNguon(diemMan(x, y)),
  sang: (id) => sangCanh(id),
};

// ---------- chuyển cảnh ----------
const canTai = (id) => [[CANH[id].nen], [...CANH[id].tai, ...(CANH[id].phuThuy ? [nhomPhuThuy(PT)] : [])]];
function sangCanh(id, ngay = false) {
  if (!CANH[id] || (canh && canh.id === id) || !moCanh(id)) return;
  const doi = () => {
    canh?.ra?.();
    canh = CANH[id];
    man.dataset.canh = id;
    no.den = 0; cham = {}; tamPT = null;
    bong.hidden = true;
    sua((v) => { v.nha.canh = id; });
    canh.vao?.(CTX);
    capNhatChu();
    nhacCanh(id);
  };
  if (ngay) return taiTruoc(...canTai(id)).then(doi);
  dangChuyen = true;
  mo.classList.add("toi");
  // tải lâu quá 2 giây hay hỏng thì vẫn sang cảnh, hình nào tới sau thì hiện sau (trước đây kẹt màn tối, không bấm được)
  const tai = Promise.race([taiTruoc(...canTai(id)).catch(() => {}), new Promise((ok) => setTimeout(ok, 2000))]);
  Promise.all([tai, new Promise((ok) => setTimeout(ok, 220))]).then(doi).catch(() => {}).finally(() => {
    mo.classList.remove("toi"); dangChuyen = false;
  });
}

// ---------- thanh chuyển nhanh + chữ ----------
const ICON = {
  vuon: (g) => { o(g, 0, 10, 14, 4, M.dat); o(g, 6, 3, 2, 8, M.la); o(g, 1, 2, 5, 3, M.la); o(g, 8, 0, 5, 3, sac(M.la, 0.1)); },
  lo: (g) => { elip(g, 7, 8, 7, 5, "#a8583a"); elip(g, 7, 4, 6, 1, "#4a9a5a"); o(g, 3, 12, 8, 2, M.lua); },
  tiem: (g) => { elip(g, 7, 9, 5, 5, "#c8d8e8"); elip(g, 7, 10, 4, 3, M.hong); o(g, 6, 1, 3, 4, "#c8d8e8"); o(g, 6, 0, 3, 1, M.go); },
  "ban-do": (g) => { o(g, 0, 2, 14, 10, M.giay); o(g, 0, 2, 1, 10, sac(M.giay, -0.2)); o(g, 13, 2, 1, 10, sac(M.giay, -0.2)); d(g, 4, 8, M.hong); d(g, 6, 7, M.hong); d(g, 8, 6, M.hong); o(g, 9, 4, 2, 2, M.co); },
  // Căng tin (Đợt 8.1): bát canh bốc khói
  "can-tin": (g) => { o(g, 4, 0, 1, 3, "#d8d0e0"); o(g, 8, 1, 1, 3, "#d8d0e0"); o(g, 1, 6, 12, 2, "#c8b8e0"); elip(g, 7, 9, 6, 4, "#8a5ac8"); o(g, 1, 6, 12, 1, "#f2e6c8"); o(g, 4, 13, 6, 1, M.go); },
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
  $("#ten-canh").textContent = canh ? chu("canh." + canh.id) : "";
  $("#ten-game").textContent = chu("ten");
  $("#xoay").textContent = chu("xoay");
  const nn = $("#nut-ngon-ngu");
  nn.textContent = chu("nut.ngon-ngu"); nn.title = chu("tieu.ngon-ngu"); nn.setAttribute("aria-label", chu("tieu.ngon-ngu"));
  nav.querySelectorAll("button").forEach((b) => {
    b.querySelector("span").textContent = chu("canh." + b.dataset.canh);
    b.classList.toggle("dang", b.dataset.canh === canh?.id);
  });
  capNhatKhoa();
}
// dẫn dắt (Đợt 6.4): nút cảnh chưa mở thì ẩn; nút cảnh việc đang làm cần tới thì sáng lên
function capNhatKhoa() {
  let can = canhCan();
  if (can && !THU_TU.includes(can)) can = "vuon"; // Ruộng không có nút: chỉ về Vườn, lối ra ruộng ở đó
  nav.querySelectorAll("button").forEach((b) => {
    b.hidden = !moCanh(b.dataset.canh);
    b.classList.toggle("chi-dd", b.dataset.canh === can && b.dataset.canh !== canh?.id);
  });
  $("#nut-th").hidden = !moCanh("th");
}
// ---------- ví (Xu, Đá): tiền tăng thì đồng xu bay vào ô rồi số đếm lên dần; tiêu tiền thì đổi ngay ----------
const vi = {
  xu: { so: null, muc: null, dung: null, anh: anhXu() },
  da: { so: null, muc: null, dung: null, anh: "hinh/tran-icon/da-hon.png" },
};
for (const loai of ["xu", "da"]) {
  const o = $("#" + loai), so = document.createElement("span");
  so.className = "so-vi";
  o.replaceChildren(Object.assign(new Image(), { src: vi[loai].anh, alt: "", className: "icon" }), so);
  vi[loai].o = so;
}
const veVi = (loai, so) => { vi[loai].so = so; vi[loai].o.textContent = String(so); };
function capNhatVi(loai, moi) {
  const v = vi[loai];
  if (v.muc == null || moi < v.muc) { v.dung?.(); v.dung = null; v.muc = moi; veVi(loai, moi); return; }
  if (moi === v.muc || dangGiuVi()) return;
  const them = moi - v.muc;
  v.muc = moi;
  bayVi(loai, layNguon(), them, () => {
    v.dung?.();
    v.dung = demSo(v.so, v.muc, Math.min(900, 300 + them * 6), (so) => veVi(loai, so));
  });
}
datKhiThaVi(() => capNhatHud());

// tiền, sao tiệm, số khách đang chờ (chấm đỏ trên nút Tiệm)
function capNhatHud() {
  const n = van().nha;
  capNhatVi("xu", n.xu);
  $("#xu").title = chu("hud.xu");
  $("#sao").textContent = "★ " + n.sao.toFixed(1);
  $("#sao").title = chu("hud.sao");
  // Đá Linh Hồn: chỉ hiện khi đã có (thắng trận đầu)
  $("#da").hidden = !n.da && !vi.da.muc;
  capNhatVi("da", n.da || 0);
  $("#da").title = chu("hud.da");
  $("#nut-tui").textContent = chu("nut.tui");
  // nút Sổ (việc hôm nay + sưu tầm): mở sau chuỗi dẫn dắt; chấm đỏ = số thứ chờ nhận
  const ns = $("#nut-so");
  ns.hidden = !coViecNgay();
  ns.textContent = chu("nut.so"); ns.title = chu("hud.so");
  ns.dataset.diem = ns.hidden ? "" : soChoNhanSo() || "";
  // 9.2: quả cầu reo khi mẹ chưa gọi hôm nay; nút Cô Ngải khi đang có đơn thách (đếm giờ)
  const nc = $("#nut-cau");
  nc.hidden = !NVP.coMeGoi(); nc.title = chu("hud.cau"); nc.setAttribute("aria-label", chu("hud.cau"));
  veNutNgai();
  // nút Phù thủy: cấp + chấm đỏ khi còn điểm skill chưa dùng
  const np = $("#nut-pt");
  np.textContent = chu("nut.pt").replace("{n}", capPT());
  np.title = chu("hud.pt"); np.setAttribute("aria-label", chu("hud.pt"));
  np.dataset.diem = diemSk() || "";
  // nút Thuộc hạ: chấm đỏ khi còn quà khai trương chưa nhận
  const nt = $("#nut-th");
  nt.textContent = chu("nut.th"); nt.title = chu("hud.th");
  nt.dataset.diem = coQua() || coBannerMoi() ? "!" : coTheLenSao() ? "★" : "";
  veNutAm();
  capNhatKhoa();
  const b = nav.querySelector('[data-canh="tiem"]');
  b.dataset.khach = n.khach.length || "";
  // nút Căng tin: số chuyến đi làm đã về, chờ nhận
  nav.querySelector('[data-canh="can-tin"]').dataset.khach = soChoNhan() || "";
  // nút Vườn: con sâu nhỏ khi có sâu đang chờ đập (ở Vườn hay Ruộng)
  nav.querySelector('[data-canh="vuon"]').dataset.sau = coSau() ? "1" : "";
  // nút Bản đồ: đuốc nhỏ khi có vùng nổi loạn
  nav.querySelector('[data-canh="ban-do"]').dataset.loan = vungNoiLoan() ? "1" : "";
}
$("#nut-tui").addEventListener("click", () => moTui(capNhatHud));
$("#nut-so").addEventListener("click", () => moBangSo(capNhatHud));
$("#nut-cau").addEventListener("click", () => { if (NVP.coMeGoi() && !NVP.dangNoi()) NVP.moMe(capNhatHud); });
$("#nut-ngai").addEventListener("click", () => { if (!NVP.dangNoi()) NVP.moNgaiDon(capNhatHud); });
function veNutNgai() {
  const d = NVP.donNgai(), b = $("#nut-ngai");
  b.hidden = !d;
  if (!d) return;
  const con = fmtPhut(Math.max(0, d.het - Date.now()));
  b.querySelector("span").textContent = con;
  b.title = chu("hud.ngai").replace("{thuoc}", tenNL(d.id)).replace("{t}", con);
  b.setAttribute("aria-label", b.title);
}
$("#nut-am").addEventListener("click", () => moBangAm(capNhatHud));
$("#nut-pt").addEventListener("click", () => moBangPT(capNhatHud));
$("#nut-th").addEventListener("click", () => moBangTH(capNhatHud));
// lên cấp: dải chữ vàng giữa màn hình vài giây
let henCap = 0;
function baoGiua(chuBao) {
  const b = $("#bao-cap");
  b.textContent = chuBao;
  b.hidden = false; b.classList.remove("hien"); void b.offsetWidth; b.classList.add("hien");
  clearTimeout(henCap); henCap = setTimeout(() => (b.hidden = true), 3800);
}
datKhiLenCap(({ cap, len }) => {
  baoGiua(chu("bao.len-cap").replace("{n}", cap).replace("{d}", len));
  capNhatHud();
});
let soVeTruoc = 0, ngayTruoc = ngayCua();
setInterval(() => {
  // việc hôm nay vừa xong: báo một dải vàng (để dành tới lúc ra khỏi trận); sang ngày mới thì vẽ lại chấm đỏ
  if (canh?.id !== "tran") {
    const xong = layVuaXong();
    if (xong.length) { baoGiua(chu("vn.xong").replace("{viec}", xong.map((id) => chu("vn." + id).replace("{n}", VIEC_NGAY[id].n)).join(", "))); phat("don-xong"); capNhatHud(); }
  }
  if (ngayCua() !== ngayTruoc) { ngayTruoc = ngayCua(); capNhatHud(); }
  nhipDanDat();
  // 9.2: nhân vật phụ (thanh tra, Cô Ngải ở Tiệm; công đoàn ở Căng tin)
  NVP.nhipNVP(canh?.id, capNhatHud);
  veNutNgai();
  const { di, toi } = nhipTiem();
  const ve = soChoNhan();
  const sauToi = nhipSau();
  if (di.length || toi || sauToi || ve !== soVeTruoc) { soVeTruoc = ve; capNhatHud(); }
  // vùng đã chiếm nổi loạn (không báo giữa trận, để báo lúc ra khỏi trận)
  if (canh?.id !== "tran") {
    const vung = nhipNoiLoan();
    if (vung) { baoGiua(chu("nl.bao").replace("{vung}", chu("vat." + vung))); phat("khach-di"); capNhatHud(); }
  }
}, 1000);

function doiNgonNgu(n) {
  datNgonNgu(n);
  sua((v) => { v.nha.ngonNgu = n; });
  capNhatChu();
  capNhatHud();
}
$("#nut-ngon-ngu").addEventListener("click", () => doiNgonNgu(layNgonNgu() === "vi" ? "en" : "vi"));

// ---------- mở ván ----------
moVan();
const v0 = van();
PT = PHU_THUY.includes(ptHoi) ? ptHoi : v0.nha.phuThuy || "nu-tre";
datNgonNgu(v0.nha.ngonNgu || "vi");
const dangTai = $("#dang-tai");
dangTai.textContent = chu("dang-tai");
coGian();
requestAnimationFrame(vong);
khoiDanDat({ bao: baoGiua, capNhat: () => { capNhatHud(); capNhatChu(); } });
sangCanh(CANH[v0.nha.canh] && moCanh(v0.nha.canh) ? v0.nha.canh : "vuon", true).then(() => {
  dangTai.hidden = true;
  // tải sẵn các cảnh còn lại cho lần chuyển sau nhanh
  for (const id of THU_TU) taiTruoc(...canTai(id));
});
capNhatHud();
// lần đầu: chọn ngôn ngữ → chọn phù thủy + đặt tên
const moChonPT = () => {
  if (van().nha.phuThuy) return moDau();
  chonPhuThuy((id, ten) => {
    sua((v) => { v.nha.phuThuy = id; v.nha.tenPT = ten; });
    PT = id;
    taiTruoc([], [nhomPhuThuy(PT)]);
    moDau(); // Quạ nói mở đầu rồi giao việc đầu tiên
  });
};
if (!v0.nha.ngonNgu) {
  const hop = $("#chon-ngon-ngu");
  hop.hidden = false;
  hop.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { doiNgonNgu(b.dataset.nn); hop.hidden = true; moChonPT(); }));
} else moChonPT();
// để kiểm tra bằng máy: window.__hh.sang("lo")
window.__hh = { sang: (id) => sangCanh(id, true), canh: () => canh?.id, van, sua, hud: capNhatHud, vi: () => ({ xu: vi.xu.so, da: vi.da.so }) };
