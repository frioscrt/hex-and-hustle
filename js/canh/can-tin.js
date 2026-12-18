// Cảnh Căng tin thuộc hạ (Đợt 8.1, tờ AK): thuộc hạ ở nhà ngồi sau bàn ăn dài (ló nửa người trên mặt bàn, nhún nhẹ),
// thanh no bụng nhỏ trên đầu. Bảng việc trên tường phải (và dãy ba lô) mở bảng Đi làm. Chuyến đã về thì túi đồ nằm trên bàn,
// bấm túi = nhận đồ + đọc cuộn báo cáo.
// Đợt 8.2 (tờ AM): bếp sắt góc trái có lửa trong cửa lò + chảo trên mặt bếp, bấm bếp mở bảng Bếp (js/bang-bep.js).
// Món đã nấu nằm ở dải dưới màn: bấm món rồi bấm một đứa ở bàn → món bay tới, tim + ợ (món khoái thì sao + câu riêng).
import { font } from "../phong-chu.js";
import { veHinh, boHinh } from "../hinh.js";
import { QUAN, THU_TU_QUAN } from "../tran-du-lieu.js";
import { daCo, doiHinh } from "../trieu-hoi.js";
import { t as chu } from "../chu.js";
import { noBung, dangDi, dsChuyen, daVe, conLai } from "../di-lam.js";
import { NO } from "../viec-du-lieu.js";
import { moBangViec, moBaoCao } from "../bang-viec.js";
import { fmtPhut } from "../bang.js";
import { phat } from "../am-thanh.js";
import { moBep, chaoDangCo } from "../bang-bep.js";
import * as B from "../bep.js";

const VL = "viec-lam", Q = "quan";
const MAT_BAN = 510; // mép trên mặt bàn: thuộc hạ ló phần trên mép này
const CHO = [340, 470, 600, 728, 995, 1122, 1250]; // chỗ ngồi sau bàn (né cái bình ở giữa)
const TUI = [[470, 520], [1150, 522], [745, 516]]; // túi đồ đặt cạnh mấy cái bát
const BEP = { x: 214, y: 462 }; // giữa ô cửa lò có song sắt
const CUA_LO = [188, 438, 54, 47]; // lửa vẽ trong ô này
const CHAO = { x: 228, y: 394, s: 0.42 }; // chảo đặt trên mặt bếp, bên phải ống khói
const BEP_NHOM = "bep";
// dải món dưới màn
const DAI = { y: 806, o: 112, h: 104, toiDa: 8 };
let chonMon = null; // { mon, ngon } đang cầm
const bay = []; // món đang bay tới thuộc hạ { mon, tu: [x,y], den: [x,y], luc, loai, kq }
const noi = []; // tim / ợ / sao nổi lên trên đầu { anh, x, y, luc, dai }
const viTri = {}; // loại → [x, y] đầu thuộc hạ (để món bay tới)

// thuộc hạ đang ở nhà: đội trận trước, rồi theo thứ tự sưu tập
function oNha() {
  const doi = doiHinh(), ds = [...doi, ...THU_TU_QUAN.filter((l) => !doi.includes(l) && daCo(l))];
  return ds.filter((l) => !dangDi(l)).slice(0, CHO.length);
}
let ngoi = []; // [{ loai, x }] vẽ khung trước, để bấm
const cham = {}; // loại → lúc bị bấm (nhảy lên)
const demBam = {}; // loại → câu Căng tin vừa nói (lần bấm sau nói câu kế)

function veThuocHa(g, t, loai, x, k) {
  const k1 = boHinh(Q).khung?.[`${loai}-dung1`];
  if (!k1) return;
  const s = (QUAN[loai].cao * 1.6) / k1.h, cao = k1.h * s;
  const lat = x > 860; // nửa bên phải quay mặt vào giữa bàn
  const nhun = Math.sin(t / 380 + k * 1.7) * 2;
  const nhay = cham[loai] && t - cham[loai] < 500 ? -Math.sin(((t - cham[loai]) / 500) * Math.PI) * 26 : 0;
  const y = MAT_BAN + cao * 0.3 + nhun + nhay;
  const dang = Math.floor((t + k * 370) / 600) % 2 ? "dung2" : "dung1";
  g.save();
  g.beginPath(); g.rect(x - 200, 0, 400, MAT_BAN + 2); g.clip();
  veHinh(g, Q, `${loai}-${dang}`, x, y, s, lat);
  g.restore();
  // thanh no bụng trên đầu
  const p = noBung(loai) / NO.toiDa, w = 64, yb = y - cao - 16;
  g.fillStyle = "#1c1426"; g.fillRect(x - w / 2 - 3, yb - 3, w + 6, 12);
  g.fillStyle = p < 0.3 ? "#e0604a" : p < 0.6 ? "#e0b040" : "#7ac860";
  g.fillRect(x - w / 2, yb, w * p, 6);
  veHinh(g, "bep", p < 0.3 ? "no-het" : "no-day", x - w / 2 - 10, yb + 14, 0.13);
  if (B.dangKhoai(loai)) veHinh(g, "bep", "khoai", x + w / 2 + 12, yb + 14, 0.15); // vừa ăn món khoái: chuyến kế được thưởng thêm
  viTri[loai] = [x, yb - 10];
  return { x: x - 60, y: yb - 10, w: 120, h: MAT_BAN - yb + 10 };
}

// ---------- dải món + cho ăn (8.2) ----------
function oDai() {
  const ds = B.dsMon().slice(0, DAI.toiDa), x0 = 768 - ((ds.length - 1) * DAI.o) / 2;
  return ds.map((m, k) => ({ m, x: x0 + k * DAI.o }));
}
function veDai(g, t) {
  const ds = oDai();
  if (chonMon && !ds.some(({ m }) => m.mon === chonMon.mon && m.ngon === chonMon.ngon)) chonMon = null; // hết món đang cầm
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (!ds.length) {
    const s = chu("bep.goi-dai");
    g.font = font(28); g.lineWidth = 6; g.strokeStyle = "#1c1426"; g.strokeText(s, 768, DAI.y + 10); g.fillStyle = "#f2e6c8"; g.fillText(s, 768, DAI.y + 10);
    return;
  }
  const w = ds.length * DAI.o + 16;
  g.fillStyle = "rgba(28,20,38,.82)"; g.strokeStyle = "#1c1426"; g.lineWidth = 4;
  g.beginPath(); g.roundRect(768 - w / 2, DAI.y - DAI.h / 2, w, DAI.h, 14); g.fill(); g.stroke();
  for (const { m, x } of ds) {
    const dang = chonMon && chonMon.mon === m.mon && chonMon.ngon === m.ngon, nhac = dang ? -10 + Math.sin(t / 150) * 3 : 0;
    if (dang) { g.fillStyle = "rgba(242,201,76,.35)"; g.strokeStyle = "#f2c94c"; g.lineWidth = 4; g.beginPath(); g.roundRect(x - DAI.o / 2 + 4, DAI.y - DAI.h / 2 + 4, DAI.o - 8, DAI.h - 8, 10); g.fill(); g.stroke(); }
    const k = boHinh(BEP_NHOM).khung?.[m.mon], sc = k ? Math.min(86 / k.w, 74 / k.h) : 0.35;
    veHinh(g, BEP_NHOM, m.mon, x, DAI.y + 26 + nhac, sc);
    if (m.ngon) { g.font = font(24); g.lineWidth = 5; g.strokeStyle = "#1c1426"; g.strokeText("★", x - 36, DAI.y - 30); g.fillStyle = "#f2c94c"; g.fillText("★", x - 36, DAI.y - 30); }
    g.font = font(30); g.lineWidth = 6; g.strokeStyle = "#1c1426"; g.strokeText("×" + m.so, x + 32, DAI.y + 30); g.fillStyle = "#f2e6c8"; g.fillText("×" + m.so, x + 32, DAI.y + 30);
  }
  if (chonMon) {
    const s = chu("bep.chon-ai");
    g.font = font(28); g.lineWidth = 6; g.strokeStyle = "#1c1426"; g.strokeText(s, 768, DAI.y - DAI.h / 2 - 18); g.fillStyle = "#f2c94c"; g.fillText(s, 768, DAI.y - DAI.h / 2 - 18);
  }
}
function choAn(v, c) {
  const loai = v.thuocHa, { mon, ngon } = chonMon;
  const tu = oDai().find(({ m }) => m.mon === mon && m.ngon === ngon)?.x ?? 768;
  const kq = B.choAn(loai, mon, ngon);
  if (typeof kq === "string") { phat("khong"); c.bong(v, chu("bep.loi-" + kq).replace("{ten}", chu("quan." + loai))); return; }
  phat("nem");
  bay.push({ mon, tu: [tu, DAI.y], den: viTri[loai] || [v.x + v.w / 2, v.y], luc: performance.now(), loai, kq, v });
  c.capNhat();
}
const BAY_MS = 450;
function veBay(g, t) {
  for (let i = bay.length - 1; i >= 0; i--) {
    const b = bay[i], p = (t - b.luc) / BAY_MS;
    if (p >= 1) {
      bay.splice(i, 1);
      const [x, y] = viTri[b.loai] || b.den;
      cham[b.loai] = t;
      noi.push({ anh: "tim", x, y: y - 10, luc: t, dai: 1100 });
      noi.push({ anh: "o", x: x + 50, y: y + 10, luc: t + 350, dai: 900 });
      if (b.kq.khoai) { noi.push({ anh: "khoai", x: x - 40, y: y - 20, luc: t + 150, dai: 1400 }); phat("sao"); }
      else phat("thu");
      const cau = b.kq.khoai ? chu("khoai." + b.loai) : b.kq.ghet ? pick(chu("bep.ghet")) : pick(chu("bep.an"));
      CTX_BONG?.(b.v, `${cau} (+${b.kq.tang} ${chu("vl.no-ngan")})`);
      continue;
    }
    const [x0, y0] = b.tu, [x1, y1] = b.den, x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 160;
    const k = boHinh(BEP_NHOM).khung?.[b.mon];
    veHinh(g, BEP_NHOM, b.mon, x, y, k ? Math.min(64 / k.w, 56 / k.h) : 0.3);
  }
  for (let i = noi.length - 1; i >= 0; i--) {
    const n = noi[i], p = (t - n.luc) / n.dai;
    if (p < 0) continue;
    if (p >= 1) { noi.splice(i, 1); continue; }
    g.save(); g.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3;
    veHinh(g, BEP_NHOM, n.anh, n.x, n.y - p * 60, n.anh === "o" ? 0.28 : 0.3);
    g.restore();
  }
}
const pick = (x) => (Array.isArray(x) ? x[Math.floor(Math.random() * x.length)] : x);
let CTX_BONG = null;

export default {
  id: "can-tin",
  nen: "can-tin",
  get tai() {
    return [[VL, ["tui-do", "dong-ho", "cuon"]], [Q, oNha().flatMap((l) => [`${l}-dung1`, `${l}-dung2`])],
      [BEP_NHOM, ["chao", "chao-xeo", "lua1", "lua2", "tim", "o", "khoai", "no-day", ...B.dsMon().map((x) => x.mon)]]];
  },
  vao() { ngoi = []; chonMon = null; bay.length = 0; noi.length = 0; },
  ve(g, t) {
    // lửa trong cửa lò + ánh cam hắt ra
    const s = 0.32 + 0.07 * Math.sin(t / 140) + 0.03 * Math.sin(t / 53);
    const r = g.createRadialGradient(BEP.x, BEP.y, 10, BEP.x, BEP.y, 300);
    r.addColorStop(0, `rgba(255,150,60,${s})`); r.addColorStop(1, "rgba(255,150,60,0)");
    g.fillStyle = r; g.fillRect(BEP.x - 260, BEP.y - 260, 520, 520);
    const [cx, cy, cw, ch] = CUA_LO;
    g.save(); g.beginPath(); g.rect(cx, cy, cw, ch); g.clip();
    g.fillStyle = "#3a1408"; g.fillRect(cx, cy, cw, ch);
    veHinh(g, BEP_NHOM, Math.floor(t / 180) % 2 ? "lua2" : "lua1", BEP.x, cy + ch + 4, 0.34);
    g.restore();
    // chảo trên mặt bếp: có đồ trong chảo thì xèo xèo
    veHinh(g, BEP_NHOM, chaoDangCo() ? "chao-xeo" : "chao", CHAO.x, CHAO.y + (chaoDangCo() ? Math.sin(t / 90) : 0), CHAO.s);
    // thuộc hạ ngồi sau bàn
    ngoi = [];
    oNha().forEach((loai, k) => { const h = veThuocHa(g, t, loai, CHO[k], k); if (h) ngoi.push({ loai, h }); });
  },
  truoc(g, t) {
    const ds = dsChuyen(), bay = Date.now();
    // túi đồ của chuyến đã về, nảy nhẹ
    ds.filter((c) => daVe(c, bay)).slice(0, TUI.length).forEach((c, k) => {
      const [x, y] = TUI[k], nay = Math.abs(Math.sin(t / 260 + k)) * 10;
      veHinh(g, VL, "tui-do", x, y - nay, 0.36);
      g.fillStyle = "#e0604a"; g.strokeStyle = "#1c1426"; g.lineWidth = 4;
      g.beginPath(); g.arc(x + 36, y - 80 - nay, 13, 0, 7); g.fill(); g.stroke();
      g.fillStyle = "#fff"; g.font = font(22); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", x + 36, y - 79 - nay);
    });
    // chuyến đang đi: đồng hồ cát + giờ còn lại, xếp dưới bảng việc
    const di = ds.filter((c) => !daVe(c, bay));
    di.forEach((c, k) => {
      const x = 1180 + k * 110, y = 470;
      veHinh(g, VL, "dong-ho", x, y + 30, 0.2);
      g.font = font(24); g.textAlign = "left"; g.textBaseline = "alphabetic";
      g.lineWidth = 6; g.strokeStyle = "#1c1426"; g.lineJoin = "round";
      const s = fmtPhut(conLai(c, bay));
      g.strokeText(s, x + 20, y + 26); g.fillStyle = "#f2e6c8"; g.fillText(s, x + 20, y + 26);
    });
    veDai(g, t);
    veBay(g, t);
  },
  lam(v, c) {
    CTX_BONG = c.bong;
    if (v.bang) return moBangViec(c.capNhat);
    if (v.tui != null) {
      const ve = dsChuyen().filter((x) => daVe(x))[v.tui];
      if (ve) moBaoCao(ve.id, c.capNhat);
      return;
    }
    if (v.mon) {
      const dang = chonMon && chonMon.mon === v.mon.mon && chonMon.ngon === v.mon.ngon;
      chonMon = dang ? null : { mon: v.mon.mon, ngon: v.mon.ngon };
      phat("bam");
      if (chonMon) c.bong(v, chu("mon." + v.mon.mon) + (v.mon.ngon ? " ★" : "") + " · " + chu("bep.chon-ai"));
      return;
    }
    if (v.thuocHa && chonMon) return choAn(v, c);
    if (v.thuocHa) {
      cham[v.thuocHa] = performance.now();
      phat("noi");
      const n = Math.floor(noBung(v.thuocHa));
      // Đợt 9: đói thì than đói như cũ; không đói thì nói câu riêng của nó (xoay vòng, nháp ở chu-thoai.js)
      const ds = chu("tn.ct." + v.thuocHa), cau = n >= 30 && Array.isArray(ds) ? ds[(demBam[v.thuocHa] = ((demBam[v.thuocHa] ?? -1) + 1) % ds.length)] : null;
      c.bong(v, chu("quan." + v.thuocHa) + (cau ? ": “" + cau + "”" : "") + " · " + chu("vl.no").replace("{n}", n) + (cau ? "" : " · " + chu(n < 30 ? "vl.doi-noi" : n < 70 ? "vl.vua-noi" : "vl.no-noi")));
      return;
    }
    if (v.bep) { chonMon = null; return moBep(() => c.capNhat()); }
  },
  diemDong() {
    const ve = dsChuyen().filter((x) => daVe(x)).slice(0, TUI.length);
    return [
      ...ngoi.map(({ loai, h }) => ({ khoa: "quan." + loai, ...h, lam: true, thuocHa: loai })),
      ...ve.map((_, k) => ({ khoa: "vl.tui", x: TUI[k][0] - 50, y: TUI[k][1] - 100, w: 100, h: 100, lam: true, tui: k })),
      ...oDai().map(({ m, x }) => ({ khoa: "mon." + m.mon, x: x - DAI.o / 2, y: DAI.y - DAI.h / 2, w: DAI.o, h: DAI.h, lam: true, mon: m })),
    ];
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 885, y: 150, w: 200, h: 340, toi: "vuon" },
    { khoa: "vl.bang", x: 1130, y: 110, w: 380, h: 250, lam: true, bang: true },
    { khoa: "vl.ba-lo", x: 1210, y: 365, w: 240, h: 130, lam: true, bang: true },
    { khoa: "vl.bep-ten", x: 70, y: 340, w: 230, h: 210, lam: true, bep: true },
    { khoa: "vl.chuot", x: 1455, y: 480, w: 70, h: 60, noi: "vl.chuot-noi" },
  ],
};
