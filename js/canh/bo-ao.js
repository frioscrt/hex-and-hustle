// Cảnh Bờ ao (Đợt 8.3, tờ AN; đồ câu tờ AO). Vào bằng cái đầm ở góc phải Vườn; về bằng cái chòi nhỏ bên kia bờ.
// Câu: giữ tay lấy đà (thanh lực chạy lên xuống), thả tay là quăng (lực càng đầy càng xa; xa thì dễ gặp cá lạ)
//   → chờ phao (vài lần nhúc nhích giả) → phao chìm thì bấm ngay (trễ là xổng)
//   → kéo: giữ để kéo, dây căng đỏ thì thả tay cho chùng; cá khoẻ thì giật từng cơn. Lên thì hiện thẻ cá.
// Cái xô trên cầu gỗ mở sổ câu cá. Nút mồi góc dưới phải: bật/tắt dùng mồi.
// Luật + số nháp: js/cau.js, js/cau-du-lieu.js. Chạy trong bộ nhớ, rời cảnh giữa chừng là thôi (mồi đã ăn thì mất).
import { veHinh } from "../hinh.js";
import { font } from "../phong-chu.js";
import { t as chu } from "../chu.js";
import { phat } from "../am-thanh.js";
import { CA, CAU } from "../cau-du-lieu.js";
import * as C from "../cau.js";
import { moSoCau } from "../bang-cau.js";
import { dangMo } from "../bang.js";

const N = "cau-ca";
const DO = ["can", "phao", "phao-chim", "toe", "gon-nho", "gon-to", "chop"];
// cần câu: gốc ở dưới trái (ngoài khung một chút), hình cần chéo lên phải. NGON = đầu cần so với gốc (ở phóng 1, chưa xoay).
const GOC = { x: 300, y: 905, s: 2 };
const NGON = [230.5 * GOC.s, -228 * GOC.s];
const XO = { x: 20, y: 560, w: 210, h: 190 }; // cái xô trên cầu gỗ → sổ câu cá
const VE = { x: 680, y: 60, w: 170, h: 130 }; // chòi bên kia bờ → về vườn
const NUT_MOI = { x: 1316, y: 762, w: 200, h: 82 };
const trong = (x, y, h) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h;
const ngau = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, p) => a + (b - a) * p;

let r = moi();
function moi() { return { pha: "san", t0: performance.now(), goc: 0, gon: [], chu: [] }; }
let hat = null; // ctx của main (rung, cập nhật ví)

// đầu cần sau khi xoay góc a (rad, âm = ngả về sau)
function dauCan(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: GOC.x + NGON[0] * c - NGON[1] * s, y: GOC.y + NGON[0] * s + NGON[1] * c };
}
const coPhao = (y) => 0.24 + ((y - 300) / 300) * 0.1; // phao gần thì to hơn
const lucDa = (bay) => { const p = ((bay - r.t0) / CAU.daMs) % 2; return p < 1 ? p : 2 - p; };
const gonNuoc = (x, y, to = false) => r.gon.push({ x, y, to, t0: performance.now() });
const noiChu = (s, x, y, mau = "#f2e6c8", co = 40) => r.chu.push({ s, x, y, mau, co, t0: performance.now() });
function veChu(g, s, x, y, co, mau, canh = "center") {
  g.font = font(co); g.textAlign = canh; g.textBaseline = "alphabetic";
  g.lineWidth = 7; g.strokeStyle = "#1c1426"; g.lineJoin = "round"; g.strokeText(s, x, y);
  g.fillStyle = mau; g.fillText(s, x, y);
}
// chữ dài: ngắt dòng cho vừa bề rộng w
function veDoan(g, s, x, y, w, co, mau) {
  g.font = font(co);
  const dong = [];
  let d = "";
  for (const tu of s.split(" ")) {
    const thu = d ? d + " " + tu : tu;
    if (g.measureText(thu).width > w && d) { dong.push(d); d = tu; } else d = thu;
  }
  if (d) dong.push(d);
  dong.forEach((l, i) => veChu(g, l, x, y + i * co * 1.2, co, mau));
}

// ---------- các bước ----------
function quang(bay) {
  const luc = lucDa(bay);
  const dich = { x: 660 + luc * 140 + ngau(-50, 50), y: 590 - luc * 290 + ngau(-15, 15) };
  r = { ...r, pha: "bay", t0: bay, luc, xa: luc >= CAU.xaTu, tu: dauCan(-0.3), dich, goc: 0.08 };
  phat("nem");
}
function rotXuong(bay) {
  const moiCo = C.dungMoi();
  const cho = CAU.cho[moiCo ? "moi" : "tron"];
  const can = bay + ngau(...cho);
  const soNhu = Math.floor(ngau(CAU.nhu[0], CAU.nhu[1] + 1));
  const nhu = Array.from({ length: soNhu }, () => ngau(bay + 900, can - 500)).filter((x) => x > bay).sort((a, b) => a - b);
  r = { ...r, pha: "cho", t0: bay, phao: { ...r.dich }, can, nhu, moiCo };
  phat("tom");
  gonNuoc(r.dich.x, r.dich.y, true);
}
function caCan(bay) {
  // cá cắn: ăn mồi ngay lúc này (có mồi thì cá lạ hơn)
  const coMoi = r.moiCo && C.anMoi();
  r = { ...r, pha: "can", t0: bay, id: C.boc({ moi: coMoi, xa: r.xa, dem: C.laDem() }) };
  phat("tuoi"); hat?.rung(3, 160);
  gonNuoc(r.phao.x, r.phao.y, true);
}
function moc(bay) {
  const suc = CA[r.id].suc;
  r = { ...r, pha: "keo", t0: bay, keo: { p: CAU.keo.dau, cang: 0.15, giu: true, giat: bay + ngau(...CAU.keo.giatMs) / suc, rung: 0 }, luc0: bay };
  phat("trung");
}
function hong(khoa, bay) {
  r = { ...r, pha: "hong", t0: bay };
  phat("khong");
  noiChu(chu(khoa), 768, 300, "#e0807a", 44);
}
function len(bay) {
  r = { ...r, pha: "len", t0: bay };
  phat("tuoi"); phat("thang");
  gonNuoc(r.phao.x, r.phao.y, true);
}
function hienThe() {
  hat?.nguonXu(768, 380);
  const kq = C.nhan(r.id);
  r = { ...r, pha: "the", t0: performance.now(), kq };
  if (kq.moi || kq.kyLuc || CA[kq.id].nhom !== "thuong") phat(kq.id === "vua-ao" ? "trum" : "sao");
  if (kq.xu || kq.qua) phat("xu-to");
  hat?.capNhat();
}

function nhipKeo(bay, dt) {
  const k = r.keo, c = CA[r.id], K = CAU.keo;
  if (k.giu) { k.p += (K.len / Math.sqrt(c.suc)) * dt; k.cang += K.cangLen * c.suc * dt; }
  else { k.p -= K.tuot * dt; k.cang -= K.cangXuong * dt; }
  if (c.nhom !== "rac" && bay >= k.giat) {
    k.cang += K.giat * c.suc;
    k.giat = bay + ngau(...K.giatMs) / c.suc;
    k.rung = bay;
    gonNuoc(r.phao.x + ngau(-20, 20), r.phao.y, false);
    hat?.rung(2, 120);
  }
  k.cang = Math.max(0, k.cang);
  if (k.cang >= 1) return hong("cau.dut", bay);
  if (k.p <= 0) return hong("cau.chay", bay);
  if (k.p >= 1) return len(bay);
  // phao bị kéo dần về phía cần
  const dau = dauCan(r.goc);
  r.phao = { x: lerp(r.dich.x, dau.x + 60, k.p * 0.55), y: lerp(r.dich.y, Math.min(700, dau.y + 260), k.p * 0.55) };
}

let truoc = 0;
function nhip(bay) {
  const dt = Math.min(0.05, (bay - (truoc || bay)) / 1000);
  truoc = bay;
  if (r.pha === "da") r.goc = -0.35 * lucDa(bay);
  else if (r.pha === "bay") {
    r.goc = lerp(r.goc, 0, 0.2);
    if (bay - r.t0 >= 550) rotXuong(bay);
  } else if (r.pha === "cho") {
    r.goc = lerp(r.goc, 0, 0.1);
    if (r.nhu.length && bay >= r.nhu[0]) { r.nhu.shift(); r.nhuLuc = bay; gonNuoc(r.phao.x, r.phao.y); phat("bam", 0.6); }
    if (bay >= r.can) caCan(bay);
  } else if (r.pha === "can") {
    if (bay - r.t0 > CAU.can) hong("cau.xong", bay);
  } else if (r.pha === "keo") {
    nhipKeo(bay, dt);
    if (r.pha === "keo") r.goc = -0.05 - 0.14 * r.keo.cang + (bay - r.keo.rung < 150 ? Math.sin(bay / 18) * 0.03 : 0);
  } else if (r.pha === "len") {
    r.goc = lerp(r.goc, -0.3, 0.15);
    if (bay - r.t0 > 750) hienThe();
  } else if (r.pha === "hong") {
    r.goc = lerp(r.goc, 0, 0.1);
    if (bay - r.t0 > 1100) r = { ...moi(), gon: r.gon, chu: r.chu };
  } else r.goc = lerp(r.goc, 0, 0.1);
}

// ---------- vẽ ----------
function veDay(g, dau, phao, cang, bay) {
  g.strokeStyle = cang > CAU.keo.do ? "#ff5a4a" : cang > 0.5 ? "#f2c94c" : "rgba(242,230,200,0.85)";
  g.lineWidth = cang > CAU.keo.do ? 3.5 : 2.5;
  const sx = (dau.x + phao.x) / 2, sy = Math.max(dau.y, phao.y) + (1 - Math.min(1, cang * 1.4)) * 90;
  g.beginPath(); g.moveTo(dau.x, dau.y); g.quadraticCurveTo(sx, sy, phao.x, phao.y - 6); g.stroke();
  if (cang > CAU.keo.do && Math.floor(bay / 90) % 2) { g.lineWidth = 8; g.strokeStyle = "rgba(255,90,74,0.25)"; g.stroke(); }
}
function veGon(g, bay) {
  r.gon = r.gon.filter((o) => bay - o.t0 < 1200);
  for (const o of r.gon) {
    const k = (bay - o.t0) / 1200, s = coPhao(o.y) * (o.to ? 1.4 : 1.1) * (0.6 + k * 0.9);
    g.save(); g.globalAlpha = 0.8 * (1 - k);
    veHinh(g, N, o.to ? "gon-to" : "gon-nho", o.x, o.y + 10 * s, s);
    g.restore();
  }
}
function vePhao(g, bay) {
  const p = r.phao, s = coPhao(p.y);
  if (r.pha === "can") {
    veHinh(g, N, "phao-chim", p.x, p.y + 16 * s, s * 1.1);
    const nh = 1 + Math.sin(bay / 50) * 0.12;
    veHinh(g, N, "chop", p.x + 70 * s, p.y - 120 * s, s * 1.1 * nh);
    veChu(g, chu("cau.bam"), p.x, p.y - 230 * s, 64, "#f2c94c");
    return;
  }
  let lech = Math.sin(bay / 420) * 4;
  if (r.pha === "cho" && r.nhuLuc && bay - r.nhuLuc < 260) lech += Math.sin(((bay - r.nhuLuc) / 260) * Math.PI) * 14;
  if (r.pha === "keo") lech += bay - r.keo.rung < 200 ? 12 : 6;
  veHinh(g, N, r.pha === "keo" ? "phao-chim" : "phao", p.x, p.y + lech, s);
}
function veThanh(g, x, y, w, h, p, mau, nen = "#3a2c48") {
  g.fillStyle = "#1c1426"; g.fillRect(x - 5, y - 5, w + 10, h + 10);
  g.fillStyle = nen; g.fillRect(x, y, w, h);
  g.fillStyle = mau; g.fillRect(x, y, w * Math.max(0, Math.min(1, p)), h);
}
function veNutMoi(g) {
  const n = C.soMoi(), bat = C.dungMoi(), h = NUT_MOI;
  g.fillStyle = "#1c1426"; g.fillRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
  g.fillStyle = bat ? "#4a3a22" : "#2a2232"; g.fillRect(h.x, h.y, h.w, h.h);
  if (bat) { g.strokeStyle = "#f2c94c"; g.lineWidth = 3; g.strokeRect(h.x + 3, h.y + 3, h.w - 6, h.h - 6); }
  g.save(); if (!bat) g.globalAlpha = 0.5;
  veHinh(g, "viec-lam", "moi-cau", h.x + 42, h.y + h.h - 8, 0.36);
  g.restore();
  veChu(g, chu("cau.moi") + " ×" + n, h.x + 132, h.y + 36, 28, bat ? "#f2c94c" : "#a898b8");
  veChu(g, chu(n ? (bat ? "cau.moi-bat" : "cau.moi-tat") : "cau.het-moi"), h.x + 132, h.y + 66, 20, bat ? "#f2e6c8" : "#a898b8");
}
function veThe(g, bay) {
  const kq = r.kq, c = CA[kq.id], k = Math.min(1, (bay - r.t0) / 220);
  const x = 768, w = 640, h = 520, y0 = 70;
  g.fillStyle = `rgba(14,8,22,${0.55 * k})`; g.fillRect(0, 0, 1536, 864);
  g.save(); g.globalAlpha = k;
  g.fillStyle = "#1c1426"; g.fillRect(x - w / 2 - 6, y0 - 6, w + 12, h + 12);
  g.fillStyle = c.nhom === "vua" ? "#4a3a1a" : c.nhom === "la" ? "#33264a" : "#2a2232"; g.fillRect(x - w / 2, y0, w, h);
  // tia sáng sau cá lạ / Vua Ao
  if (c.nhom === "la" || c.nhom === "vua") {
    g.save(); g.translate(x, y0 + 230); g.rotate(bay / 3000);
    g.fillStyle = c.nhom === "vua" ? "rgba(242,201,76,0.16)" : "rgba(190,150,255,0.12)";
    for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -300); g.lineTo(40, -300); g.fill(); }
    g.restore();
  }
  veChu(g, chu("cau.ten." + kq.id), x, y0 + 64, 46, c.nhom === "vua" ? "#ffd86b" : c.nhom === "la" ? "#d8b8ff" : "#f2e6c8");
  const nhun = 1 + Math.sin(bay / 260) * 0.03;
  veHinh(g, N, kq.id, x, y0 + 335, (c.nhom === "vua" ? 1.2 : 1.3) * nhun);
  let y = y0 + 380;
  const nhan = [];
  if (kq.moi) nhan.push([chu("cau.moi-loai"), "#9be36b"]);
  if (kq.kyLuc) nhan.push([chu("cau.ky-luc"), "#ffd86b"]);
  if (kq.cm) veChu(g, chu("cau.cm").replace("{n}", kq.cm) + (nhan.length ? "   " + nhan.map((n) => n[0]).join("  ") : ""), x, y, 34, nhan.length ? nhan[0][1] : "#f2e6c8");
  else if (nhan.length) veChu(g, nhan.map((n) => n[0]).join("  "), x, y, 34, nhan[0][1]);
  y += 46;
  const mo = kq.thu ? "“" + chu(kq.thu) + "”" : kq.xu ? chu("cau.xu").replace("{n}", kq.xu) : chu("cau.mo." + kq.id);
  veDoan(g, mo, x, y, w - 70, 25, kq.xu ? "#ffd86b" : "#d8cce8");
  if (kq.qua) {
    const q = [kq.qua.xu && kq.qua.xu + " " + chu("sv.xu"), kq.qua.da && kq.qua.da + " " + chu("cau.da"), kq.qua.moi && kq.qua.moi + " " + chu("sv.moi")].filter(Boolean).join(" + ");
    veChu(g, chu("cau.moc").replace("{n}", kq.qua.loai).replace("{qua}", q), x, y0 + h + 52, 30, "#ffd86b");
  }
  if (bay - r.t0 > 600) veChu(g, chu("cau.tiep"), x, y0 + h - 18, 22, "#a898b8");
  g.restore();
}

function ve(g) {
  const bay = performance.now();
  nhip(bay);
  veGon(g, bay);
  const dau = dauCan(r.goc);
  // dây + phao
  if (r.pha === "san" || r.pha === "da" || r.pha === "hong") {
    const lac = Math.sin(bay / 600) * 8;
    const phao = { x: dau.x + 14 + lac, y: dau.y + 120 };
    veDay(g, dau, phao, 0.6, bay);
    veHinh(g, N, "phao", phao.x, phao.y + 12, 0.22);
  } else if (r.pha === "bay") {
    const k = Math.min(1, (bay - r.t0) / 550);
    const p = { x: lerp(r.tu.x, r.dich.x, k), y: lerp(r.tu.y, r.dich.y, k) - Math.sin(k * Math.PI) * 220 };
    veDay(g, dau, p, 0.7, bay);
    veHinh(g, N, "phao", p.x, p.y, coPhao(r.dich.y));
  } else if (r.pha === "cho" || r.pha === "can" || r.pha === "keo") {
    veDay(g, dau, r.phao, r.pha === "keo" ? r.keo.cang : 0, bay);
    vePhao(g, bay);
  } else if (r.pha === "len" || r.pha === "the") {
    const k = Math.min(1, (bay - r.t0) / 700);
    if (r.pha === "len") {
      const p = { x: lerp(r.phao.x, 768, k), y: lerp(r.phao.y, 400, k) - Math.sin(k * Math.PI) * 200 };
      veDay(g, dau, { x: p.x, y: p.y - 60 }, 0.3, bay);
      if (k < 0.5) veHinh(g, N, "toe", r.phao.x, r.phao.y + 20, coPhao(r.phao.y) * 1.6);
      g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(bay / 70) * 0.25); veHinh(g, N, r.id, 0, 0, 0.4 + k * 0.4); g.restore();
    }
  }
  // cần câu
  g.save(); g.translate(GOC.x, GOC.y); g.rotate(r.goc); veHinh(g, N, "can", 0, 0, GOC.s); g.restore();
}
function veTren(g) {
  const bay = performance.now();
  // chữ gợi ý dưới màn
  const goi = { san: "cau.goi-san", da: "cau.goi-da", cho: "cau.goi-cho", keo: "cau.goi-keo" }[r.pha];
  if (goi && !dangMo()) veChu(g, chu(goi), 830, 838, 30, "#f2e6c8");
  // thanh lực khi lấy đà
  if (r.pha === "da") {
    const p = lucDa(bay), x = 560, y = 770, w = 480;
    veThanh(g, x, y, w, 26, p, p >= CAU.xaTu ? "#f2c94c" : "#9be36b");
    g.fillStyle = "rgba(242,201,76,0.35)"; g.fillRect(x + w * CAU.xaTu, y, w * (1 - CAU.xaTu), 26);
    veChu(g, chu("cau.xa"), x + w, y - 12, 22, "#f2c94c", "right");
  }
  // kéo: tiến độ + dây căng
  if (r.pha === "keo") {
    const k = r.keo, x = 518, w = 500;
    veThanh(g, x, 30, w, 22, k.p, "#9be36b");
    veHinh(g, N, r.id, x + w * k.p, 60, 0.22);
    veChu(g, chu("cau.keo"), x - 16, 50, 24, "#f2e6c8", "right");
    veThanh(g, x, 92, w, 22, k.cang, k.cang > CAU.keo.do ? "#ff5a4a" : "#f2c94c");
    g.fillStyle = "rgba(255,90,74,0.3)"; g.fillRect(x + w * CAU.keo.do, 92, w * (1 - CAU.keo.do), 22);
    veChu(g, chu("cau.cang"), x - 16, 112, 24, k.cang > CAU.keo.do ? "#ff5a4a" : "#f2e6c8", "right");
    if (k.cang > CAU.keo.do && Math.floor(bay / 160) % 2) veChu(g, chu("cau.tha"), 768, 170, 40, "#ff5a4a");
  }
  // đêm: cá đêm ra ăn
  if (C.laDem()) veChu(g, "☾ " + chu("cau.dem"), 24, 48, 26, "#d8c8ff", "left");
  if (r.pha === "san" || r.pha === "hong") veNutMoi(g);
  // chữ nảy
  r.chu = r.chu.filter((c) => bay - c.t0 < 1200);
  for (const c of r.chu) {
    const k = (bay - c.t0) / 1200;
    g.save(); g.globalAlpha = 1 - k * k; veChu(g, c.s, c.x, c.y - k * 50, c.co, c.mau); g.restore();
  }
  if (r.pha === "the") veThe(g, bay);
}

export const _r = () => r; // để máy kiểm xem
export default {
  id: "bo-ao",
  nen: "bo-ao",
  tai: [[N, [...DO, ...Object.keys(CA)]], ["viec-lam", ["moi-cau"]]],
  ve: (g) => ve(g),
  truoc: (g) => veTren(g),
  vao: (ctx) => { hat = ctx; r = moi(); },
  ra: () => { r = moi(); },
  bam(x, y, ctx) {
    hat = ctx;
    const bay = performance.now();
    if (r.pha === "the") { if (bay - r.t0 > 400) r = { ...moi(), gon: r.gon }; return true; }
    if (r.pha === "san" || r.pha === "hong") {
      if (trong(x, y, VE) || trong(x, y, XO)) return false; // để main xử lý: về vườn / mở sổ
      if (trong(x, y, NUT_MOI)) {
        if (!C.soMoi()) { phat("khong"); noiChu(chu("cau.het-moi-goi"), 1300, 720, "#f2c94c", 26); return true; }
        C.doiMoi(); phat("bam"); return true;
      }
      if (r.pha === "hong") return true;
      r = { ...r, pha: "da", t0: bay };
      return true;
    }
    if (r.pha === "cho") { hong("cau.som", bay); return true; }
    if (r.pha === "can") { moc(bay); return true; }
    if (r.pha === "keo") { r.keo.giu = true; return true; }
    return true;
  },
  tha() {
    const bay = performance.now();
    if (r.pha === "da") quang(bay);
    else if (r.pha === "keo") r.keo.giu = false;
  },
  lam(v, c) { if (v.so) moSoCau(c.capNhat); },
  diem: [
    { khoa: "vat.cua-sau", ...VE, toi: "vuon" },
    { khoa: "vat.xo-cau", ...XO, so: true, lam: true, muiTen: false },
  ],
};
