// Đập sâu ở vườn (lấy cách chơi Whack-a-Mole của kho game dạy học msclair; Clair chọn 17/12, hình tờ AP).
// Có cây đang lớn thì cứ 8–15 phút thật sâu bò vào 1–3 luống (cùng ở Vườn hoặc cùng ở Ruộng), ngồi gặm chờ, không hại gì.
// Bấm một con đang ngồi → đợt đập 20 giây: sâu ngoi lên ở các luống rồi thụt xuống, nhanh dần; chạm là đập bằng muôi gỗ.
//   sâu thường 1 điểm, sâu vàng 3 điểm; sâu xanh (từ đợt thứ 3) đừng đập: lỡ đập thì Sâu Mẹ bò ngang màn, chạm đủ 10 lần thì nó chạy, rơi xu + mồi.
//   quạ trộm (chỉ khi có cây chín chưa thu): sà xuống mổ luống, chạm kịp thì nó đánh rơi xu.
// Hết đợt: 1 xu mỗi điểm, cứ 5 sâu thường = 1 mồi câu. Không phạt gì (Clair chốt 17/12): sâu không làm chậm cây, quạ không lấy gì.
// Bỏ đi giữa đợt: thời gian còn lại + điểm đã đập giữ lại, lần sau bấm sâu đập tiếp.
// Ván: nha.sau = { cho: [ô trong mảng vuon], ke (lúc sâu tới lần sau, 0 = chưa hẹn), dot (số đợt đã xong), conLai (ms của đợt dở, 0 = chưa bắt đầu),
//                 tam: { diem, thuong, xu, moi } (đếm của đợt dở), buBi (Bù Bì đang đi Trông vườn lúc sâu tới) }
// Ngẫu nhiên ở đây không phải trận đánh nên dùng Math.random.
import { van, sua } from "./luu.js";
import { veHinh } from "./hinh.js";
import { trangLuong, daMuaDat, O_RUONG } from "./the-gioi.js";
import { dsChuyen, daVe, dangTrongVuon } from "./di-lam.js";
import { dangDanDat } from "./dan-dat.js";
import { t as chu } from "./chu.js";
import { phat } from "./am-thanh.js";
import { font } from "./phong-chu.js";
import { moBang, el } from "./bang.js";
import { anhXu } from "./hinh-vat.js";
import { W } from "./ve.js";
import { bao } from "./viec-ngay.js";

// ---------- SỐ NHÁP (chờ Clair duyệt) ----------
export const SAU = {
  henPhut: [8, 15], // sâu tới sau 8–15 phút thật (có thuộc hạ Trông vườn: gấp đôi)
  soLuong: [1, 3], // số luống sâu bò vào
  dai: 20000, // một đợt đập 20 giây
  len: [900, 550], // mỗi con ngoi lên bao lâu: đầu đợt → cuối đợt
  gian: [620, 360], // cách bao lâu thì một con mới ngoi
  cungLuc: 3, // tối đa mấy con cùng ngoi
  vang: 1 / 15, diemVang: 3,
  xanh: 1 / 7, xanhTuDot: 2, // sâu xanh từ đợt thứ 3 (đã xong 2 đợt)
  me: { cham: 10, ms: 7000, xu: 20, moi: 2 },
  qua: { tiLe: 0.6, ms: 3000, xu: 3 },
  moiMoi: 5, // 5 sâu thường = 1 mồi câu
};

const N = "sau-vuon";
export const HINH_SAU = [N, ["sau-ngoi", "sau-gam", "sau-bep", "sau-thut", "vang-ngoi", "vang-gam", "vang-bep", "vang-thut",
  "xanh-ngoi", "xanh-gam", "xanh-bep", "me-bo", "me-chay", "qua-sa", "qua-mo", "qua-bay", "muoi", "bop", "lo-dat"]];
const PHUT = 60000;
const ngau = (a, b) => a + Math.random() * (b - a);
const sv = () => van().nha.sau;
const tamMoi = () => ({ con: 0, diem: 0, thuong: 0, xu: 0, moi: 0, qua: 0, me: 0 }); // con = số con đập trúng, diem = điểm (sâu vàng 3)
const canhCua = (o) => (o < O_RUONG ? "vuon" : "ruong");
const coO = (o) => o < O_RUONG || daMuaDat(o - O_RUONG);

// ---------- sâu tới (tính theo giờ thật, gọi mỗi giây) ----------
function luongDangLon(bay) {
  const ds = [];
  for (let o = 0; o < van().nha.vuon.length; o++) {
    if (!coO(o)) continue;
    const x = trangLuong(o, bay);
    if (x && !x.chin) ds.push(o);
  }
  return ds;
}
const buBiTrong = (bay) => dsChuyen().some((c) => c.viec === "trong-vuon" && c.ds.includes("bu") && !daVe(c, bay));
// trả true khi vừa có sâu tới
export function nhipSau(bay = Date.now()) {
  const s = sv();
  if (!s || s.cho.length || r || dangDanDat()) return false;
  const lon = luongDangLon(bay);
  if (!lon.length) { if (s.ke) sua((v) => { v.nha.sau.ke = 0; }); return false; }
  if (!s.ke) {
    const ke = bay + ngau(...SAU.henPhut) * PHUT * (dangTrongVuon(bay) ? 2 : 1);
    sua((v) => { v.nha.sau.ke = ke; });
    return false;
  }
  if (bay < s.ke) return false;
  // chọn cảnh có nhiều luống đang lớn hơn (bằng nhau thì bốc thăm), rồi 1–3 luống trong cảnh đó
  const vuon = lon.filter((o) => o < O_RUONG), ruong = lon.filter((o) => o >= O_RUONG);
  const nhom = vuon.length > ruong.length || (vuon.length === ruong.length && Math.random() < 0.5) ? vuon : ruong;
  const n = Math.min(nhom.length, Math.floor(ngau(SAU.soLuong[0], SAU.soLuong[1] + 1)));
  const cho = [...nhom].sort(() => Math.random() - 0.5).slice(0, n);
  const buBi = buBiTrong(bay);
  sua((v) => { Object.assign(v.nha.sau, { cho, ke: 0, conLai: 0, tam: tamMoi(), buBi }); });
  return true;
}
// sâu đang chờ ở cảnh nào ("vuon" / "ruong" / null) — cho chấm sâu trên nút Vườn
export const coSau = () => (sv()?.cho.length ? canhCua(sv().cho[0]) : null);
export const dangDap = () => !!r;
export const _dot = () => r; // để kiểm bằng máy
// vào cảnh có sâu đang chờ: bóng chữ "Có sâu!" trên con đầu tiên
export function baoCoSau(canh, lo, ctx) {
  const s = sv();
  if (r || !s?.cho.length || canhCua(s.cho[0]) !== canh) return;
  const l = lo.find((x) => s.cho.includes(x.o));
  if (l) setTimeout(() => ctx.bong({ x: l.x, y: l.y - 50, w: l.w, h: l.h }, chu("sv.co-sau")), 450);
}

// ---------- một đợt đập (chỉ trong bộ nhớ; bỏ đi thì cất phần còn lại vào ván) ----------
let r = null;
// lo: [{ x, y, w, h, o }] luống của cảnh (o = ô trong mảng vuon)
function batDau(canh, lo, bay, ctx) {
  const s = sv();
  const dai = s.conLai > 0 ? s.conLai : SAU.dai;
  r = {
    canh, lo, ctx, bd: bay, dai, daQua: SAU.dai - dai, // daQua: đợt dở đã chạy bao lâu (để giữ nhịp nhanh dần)
    tam: { ...tamMoi(), ...(s.tam || {}) }, con: [], ke: bay + 400, me: null, daMe: false, qua: null,
    henQua: Math.random() < SAU.qua.tiLe ? bay + ngau(3000, Math.max(3500, dai - 5000)) : 0,
    chu: [], muoi: null, xong: false,
  };
  phat("chuyen");
}
const conLaiR = (bay) => Math.max(0, r.dai - (bay - r.bd));
const tienDo = (bay) => Math.min(1, (r.daQua + (bay - r.bd)) / SAU.dai);
const lerp = (a, b, p) => a + (b - a) * p;

// vị trí vẽ sâu ở luống: giữa luống, chân ở gần đáy luống
function choSau(l) {
  const s = Math.min(0.62, (l.w * 0.82) / 220);
  return { cx: l.x + l.w / 2, cy: l.y + l.h - 2, s };
}
function sinhCon(bay) {
  const p = tienDo(bay);
  const ban = new Set(r.con.map((c) => c.lo));
  const trong = r.lo.map((_, i) => i).filter((i) => !ban.has(i));
  if (!trong.length || r.con.filter((c) => !c.bep).length >= Math.min(SAU.cungLuc, Math.max(1, r.lo.length - 1))) return;
  const lo = trong[Math.floor(Math.random() * trong.length)];
  const x = Math.random();
  const loai = sv().dot >= SAU.xanhTuDot && x < SAU.xanh ? "xanh" : x > 1 - SAU.vang ? "vang" : "sau";
  r.con.push({ lo, loai, t0: bay, len: lerp(SAU.len[0], SAU.len[1], p), bep: 0 });
}

function nhip(bay) {
  if (!r || r.xong) return;
  const het = conLaiR(bay) <= 0;
  if (!het && bay >= r.ke) {
    sinhCon(bay);
    r.ke = bay + lerp(SAU.gian[0], SAU.gian[1], tienDo(bay)) * ngau(0.8, 1.2);
  }
  r.con = r.con.filter((c) => (c.bep ? bay - c.bep < 500 : bay - c.t0 < c.len));
  // quạ trộm: chỉ khi trong cảnh có cây chín chưa thu
  if (r.henQua && bay >= r.henQua && !het) {
    r.henQua = 0;
    const chin = r.lo.filter((l) => trangLuong(l.o)?.chin);
    if (chin.length) r.qua = { l: chin[Math.floor(Math.random() * chin.length)], t0: bay, di: 0, bi: false };
  }
  if (r.qua?.di && bay - r.qua.di > 900) r.qua = null;
  if (r.qua && !r.qua.di && bay - r.qua.t0 > 400 + SAU.qua.ms) { r.qua.di = bay; phat("qua"); }
  if (r.me) {
    const m = r.me;
    if (m.chay) { if (bay - m.chay > 1400) r.me = null; }
    else if (bay - m.t0 > SAU.me.ms) r.me = null; // bò khỏi màn: thôi, không mất gì
  }
  if (het && !r.me && !r.qua && !r.con.some((c) => c.bep && bay - c.bep < 500)) ketThuc();
}
// vị trí Sâu Mẹ: bò từ mép phải sang trái; bị đập đủ thì chạy vụt sang trái
function choMe(m, bay) {
  if (m.chay) return { x: m.xChay - (bay - m.chay) * 1.3, y: 800 };
  return { x: W + 240 - ((bay - m.t0) / SAU.me.ms) * (W + 480), y: 800 + Math.sin(bay / 140) * 3 };
}
function choQua(q, bay) {
  const { cx, cy } = choSau(q.l);
  const tx = cx + 30, ty = cy - 6;
  if (q.di) { const p = (bay - q.di) / 900; return { x: tx + p * 700, y: ty - p * 520, ten: "qua-bay" }; }
  const p = Math.min(1, (bay - q.t0) / 400);
  if (p < 1) return { x: lerp(W + 120, tx, p), y: lerp(60, ty, p), ten: "qua-sa" };
  return { x: tx, y: ty + (Math.floor(bay / 220) % 2 ? 4 : 0), ten: Math.floor(bay / 330) % 3 ? "qua-mo" : "qua-sa" };
}
const noiChu = (x, y, s, mau = "#f2c94c") => r.chu.push({ x, y, s, mau, t0: performance.now() });

// ---------- bấm ----------
// trả true nếu cú bấm thuộc về trò đập sâu (không cho cảnh xử lý tiếp)
export function bam(canh, lo, x, y, ctx) {
  const bay = performance.now();
  if (!r) {
    const s = sv();
    if (!s?.cho.length || canhCua(s.cho[0]) !== canh) return false;
    const trung = lo.find((l) => s.cho.includes(l.o) && x >= l.x - 10 && x < l.x + l.w + 10 && y >= l.y - 70 && y < l.y + l.h + 10);
    if (!trung) return false;
    batDau(canh, lo, bay, ctx);
    return true;
  }
  if (r.canh !== canh || r.xong) return false;
  r.muoi = { x, y, t0: bay };
  // Sâu Mẹ trước (to, đè lên trên)
  if (r.me && !r.me.chay) {
    const m = choMe(r.me, bay);
    if (x > m.x - 170 && x < m.x + 170 && y > m.y - 150 && y < m.y + 10) {
      r.me.cham++;
      phat("trung", 0.9 + r.me.cham * 0.04); ctx.rung(4, 140);
      r.me.bop = { x, y, t0: bay };
      if (r.me.cham >= SAU.me.cham) {
        r.me.chay = bay; r.me.xChay = m.x;
        r.tam.xu += SAU.me.xu; r.tam.moi += SAU.me.moi; r.tam.me = (r.tam.me || 0) + 1;
        phat("trung-to"); phat("xu-to"); ctx.rung(10, 300);
        noiChu(m.x, m.y - 170, `+${SAU.me.xu} ${chu("sv.xu")} +${SAU.me.moi} ${chu("sv.moi")}`);
      }
      return true;
    }
  }
  if (r.qua && !r.qua.di) {
    const q = choQua(r.qua, bay);
    if (Math.abs(x - q.x) < 90 && y > q.y - 120 && y < q.y + 20) {
      r.qua.di = bay; r.qua.bi = true;
      r.tam.xu += SAU.qua.xu; r.tam.qua = (r.tam.qua || 0) + 1;
      phat("qua"); phat("xu");
      noiChu(q.x, q.y - 110, `+${SAU.qua.xu} ${chu("sv.xu")}`);
      return true;
    }
  }
  // sâu đang ngoi: chọn con gần chỗ bấm nhất
  let tot = null, gan = Infinity;
  for (const c of r.con) {
    if (c.bep) continue;
    const { cx, cy, s } = choSau(r.lo[c.lo]);
    const dx = x - cx, dy = y - (cy - 55 * s);
    if (Math.abs(dx) < 120 * s && dy > -110 * s && dy < 60 * s && Math.hypot(dx, dy) < gan) { gan = Math.hypot(dx, dy); tot = c; }
  }
  if (!tot) { phat("khong", 1.2); return true; } // đập hụt
  tot.bep = bay;
  const { cx, cy, s } = choSau(r.lo[tot.lo]);
  if (tot.loai === "xanh") {
    phat("khong"); ctx.rung(5, 200);
    noiChu(cx, cy - 120 * s, chu("sv.xanh"), "#9be36b");
    if (!r.daMe) { r.daMe = true; r.me = { t0: bay, cham: 0, chay: 0 }; phat("trum"); }
    return true;
  }
  const d = tot.loai === "vang" ? SAU.diemVang : 1;
  r.tam.diem += d; r.tam.con++;
  if (tot.loai === "sau") r.tam.thuong++;
  phat(tot.loai === "vang" ? "trung-to" : "trung"); if (tot.loai === "vang") phat("xu");
  ctx.rung(tot.loai === "vang" ? 5 : 2, 120);
  noiChu(cx, cy - 110 * s, "+" + d, tot.loai === "vang" ? "#ffd86b" : "#f2e6c8");
  return true;
}

// rời cảnh giữa đợt: cất thời gian còn lại + điểm, sâu vẫn ngồi chờ
export function ra() {
  if (!r || r.xong) { r = null; return; }
  const con = conLaiR(performance.now());
  const tam = r.tam;
  r = null;
  if (con <= 0) return ketThucVoi(tam); // hết giờ rồi thì tính luôn
  sua((v) => { v.nha.sau.conLai = Math.max(1000, con); v.nha.sau.tam = tam; });
}

function ketThuc() {
  r.xong = true;
  const tam = r.tam, ctx = r.ctx;
  setTimeout(() => { r = null; ketThucVoi(tam, ctx); }, 350);
}
function ketThucVoi(tam, ctx) {
  const s = sv();
  const buBi = s.buBi ? Math.floor(tam.thuong / 2) : 0; // Bù Bì trông vườn: đập hộ thêm một nửa số sâu thường
  const thuong = tam.thuong + buBi;
  const kq = { con: (tam.con || 0) + buBi, xu: tam.diem + buBi + tam.xu, moi: Math.floor(thuong / SAU.moiMoi) + tam.moi, buBi };
  ctx?.nguonXu(768, 420);
  sua((v) => {
    v.nha.xu += kq.xu;
    v.nha.kho.moi = (v.nha.kho.moi || 0) + kq.moi;
    Object.assign(v.nha.sau, { cho: [], ke: 0, conLai: 0, tam: tamMoi(), buBi: false, dot: (v.nha.sau.dot || 0) + 1 });
  });
  phat("thang");
  bao("sau");
  ctx?.capNhat();
  const img = (src) => Object.assign(new Image(), { src, alt: "", className: "icon" });
  const dong = (src, so) => el("span", "xu", img(src), so);
  moBang(chu("sv.tieu"), [
    el("div", "sv-dau", img("hinh/sau-vuon/sau-bep.png"), el("b", "ten-to", chu("sv.dap-duoc").replace("{n}", kq.con))),
    tam.me ? el("p", "goi-y nho", chu("sv.me-bat").replace("{xu}", SAU.me.xu).replace("{moi}", SAU.me.moi)) : null,
    tam.qua ? el("p", "goi-y nho", chu("sv.qua-bat").replace("{xu}", SAU.qua.xu)) : null,
    buBi ? el("p", "goi-y nho", chu("sv.bu-bi").replace("{n}", buBi)) : null,
    el("div", "hang thuong", kq.xu ? dong(anhXu(), "+" + kq.xu) : null, kq.moi ? dong("hinh/viec-lam/moi-cau.png", "+" + kq.moi) : null),
    kq.xu || kq.moi ? null : el("p", "goi-y", chu("sv.trang")),
    el("p", "goi-y nho", chu("sv.luat").replace("{n}", SAU.moiMoi)),
  ]);
}

// ---------- vẽ ----------
const TEN = { sau: "sau", vang: "vang", xanh: "xanh" };
function veCon(g, c, l, bay) {
  const { cx, cy, s } = choSau(l);
  const tg = bay - c.t0, p = TEN[c.loai];
  const lo = 0.55 * s;
  veHinh(g, N, "lo-dat", cx, cy + 14 * s, lo);
  if (c.bep) {
    const k = (bay - c.bep) / 500;
    veHinh(g, N, p + "-bep", cx, cy, s);
    // sao "bốp" nảy ra rồi mờ
    g.save(); g.globalAlpha = Math.max(0, 1 - k);
    veHinh(g, N, "bop", cx, cy - 70 * s, s * (0.6 + k * 0.5));
    g.restore();
    return;
  }
  // ngoi lên (trượt từ dưới đất), ngồi gặm, thụt xuống
  const vao = 140, ra = 160;
  let lech = 0, ten = p + (Math.floor(tg / 260) % 2 ? "-gam" : "-ngoi");
  if (tg < vao) lech = 1 - tg / vao;
  else if (tg > c.len - ra) { lech = (tg - (c.len - ra)) / ra; ten = c.loai === "xanh" ? "xanh-ngoi" : p + "-thut"; }
  g.save();
  g.beginPath(); g.rect(cx - 200, 0, 400, cy + 4); g.clip();
  veHinh(g, N, ten, cx, cy + lech * 135 * s, s);
  g.restore();
}
// sâu ngồi chờ trên luống (chưa đập): gặm lá, nhún nhẹ
function veCho(g, l, t, i) {
  const { cx, cy, s } = choSau(l);
  const ten = Math.floor(t / 520 + i) % 3 ? "sau-gam" : "sau-ngoi";
  veHinh(g, N, ten, cx, cy + Math.sin(t / 300 + i) * 2, s);
  // vòng vàng nhấp nháy mời bấm
  const p = (t % 1200) / 1200;
  g.strokeStyle = `rgba(242,201,76,${0.7 * (1 - p)})`; g.lineWidth = 5;
  g.beginPath(); g.ellipse(cx, cy - 40 * s, 90 * s * (1 + p * 0.4), 60 * s * (1 + p * 0.4), 0, 0, 7); g.stroke();
}
// gọi trong ve() của cảnh, sau khi vẽ cây
export function veSau(g, t, canh, lo) {
  const bay = performance.now();
  if (r && r.canh === canh) {
    nhip(bay);
    if (!r) return;
    for (const c of r.con) veCon(g, c, r.lo[c.lo], bay);
    if (r.qua) { const q = choQua(r.qua, bay); veHinh(g, N, q.ten, q.x, q.y, 0.5); }
    return;
  }
  const s = sv();
  if (!s?.cho.length || canhCua(s.cho[0]) !== canh) return;
  lo.forEach((l, i) => { if (s.cho.includes(l.o)) veCho(g, l, t, i); });
}
// gọi trong truoc() của cảnh (đè lên phù thủy): Sâu Mẹ, muôi, chữ nảy, thanh giờ
export function veTruoc(g, t, canh) {
  if (!r || r.canh !== canh) return;
  const bay = performance.now();
  if (r.me) {
    const m = choMe(r.me, bay);
    veHinh(g, N, r.me.chay ? "me-chay" : "me-bo", m.x, m.y, 0.75);
    if (!r.me.chay) {
      const b = r.me.bop;
      if (b && bay - b.t0 < 300) { g.save(); g.globalAlpha = 1 - (bay - b.t0) / 300; veHinh(g, N, "bop", b.x, b.y + 30, 0.5); g.restore(); }
      chuVien(g, `${r.me.cham}/${SAU.me.cham}`, m.x, m.y - 165, 34, "#f2c94c");
    }
  }
  // chữ nảy
  r.chu = r.chu.filter((c) => bay - c.t0 < 900);
  for (const c of r.chu) {
    const k = (bay - c.t0) / 900;
    g.save(); g.globalAlpha = 1 - k * k;
    chuVien(g, c.s, c.x, c.y - k * 60, 40, c.mau);
    g.restore();
  }
  // muôi gỗ vung xuống chỗ vừa bấm
  if (r.muoi && bay - r.muoi.t0 < 220) {
    const k = (bay - r.muoi.t0) / 220;
    g.save(); g.translate(r.muoi.x, r.muoi.y); g.rotate(-0.9 + k * 0.9);
    veHinh(g, N, "muoi", 50, 10, 0.45);
    g.restore();
  }
  // thanh giờ + điểm ở giữa trên
  const con = conLaiR(bay), p = con / SAU.dai;
  const x = 768 - 260, y = 22, w = 520;
  g.fillStyle = "#1c1426"; g.fillRect(x - 6, y - 6, w + 12, 30);
  g.fillStyle = "#3a2c48"; g.fillRect(x, y, w, 18);
  g.fillStyle = con < 5000 ? "#e0605a" : "#9be36b"; g.fillRect(x, y, w * p, 18);
  chuVien(g, `${chu("sv.diem")} ${r.tam.con}`, 768, y + 64, 34, "#f2e6c8");
  if (con <= 0 && (r.me || r.qua)) chuVien(g, chu("sv.nhanh"), 768, y + 104, 26, "#f2c94c");
}
function chuVien(g, s, x, y, co, mau) {
  g.font = font(co); g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.lineWidth = 7; g.strokeStyle = "#1c1426"; g.lineJoin = "round"; g.strokeText(s, x, y);
  g.fillStyle = mau; g.fillText(s, x, y);
}

// Ở Vườn mà sâu đang chờ ngoài Ruộng: một con ló đầu ở lối ra ruộng
export function veGoiRuong(g, t, x, y) {
  if (r || coSau() !== "ruong") return;
  veHinh(g, N, Math.floor(t / 600) % 2 ? "sau-gam" : "sau-ngoi", x, y + Math.sin(t / 250) * 3, 0.32);
}
