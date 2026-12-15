// Cảnh Lò: trong chòi. Nồi Đất Nung Cũ đặt trên vòng đá, lửa cháy dưới nồi, hơi bốc lên. Quạ Mỹ đậu trên sào.
// Đợt 1: bấm nồi = mở bảng chế thuốc. Nổ lò: nồi vỡ, phù thủy mặt đen, khói 3 giây. Nồi đất vỡ thì phải trả tiền sửa.
import { veHinh } from "../hinh.js";
import { van } from "../luu.js";
import { NOI } from "../du-lieu.js";
import { NHOM_ICON } from "../hinh-vat.js";
import { moLo, moPhatMinh } from "../bang.js";
import { t as chu } from "../chu.js";

let bay = null; // lọ thuốc / bùn bay lên khỏi nồi: { id, tu }

const NL = "do/noi-lua", QB = "do/qua-bu-nhin";
const NX = 757, NY = 752; // đáy nồi, giữa vòng đá

export const QUA = { x: 358, y: 326, s: 0.5 };
export function khungQua(t, cham) {
  if (cham && t - cham < 1300) return "qua-keu";
  return t % 4200 < 160 ? "qua-chop" : "qua";
}

function sauKhiNau(kq, c, v) {
  if (!kq) return;
  const ten = chu("thuoc." + kq.thuoc);
  if (kq.kq === "dung") { bay = { id: kq.thuoc, tu: performance.now() }; c.bong(v, chu("bao.ra-thuoc").replace("{thuoc}", (kq.so > 1 ? kq.so + " " : "") + ten) + (kq.cheDoi ? " " + chu("bao.che-doi") : "")); }
  else if (kq.kq === "hong") { bay = { id: "bun", tu: performance.now() }; c.bong(v, chu("bao.hong")); }
  else { c.no(); c.bong(v, chu(van().nha.lo.vo ? "bao.no-vo" : "bao.no")); }
  c.capNhat();
  if (kq.phatMinh) setTimeout(() => moPhatMinh(kq.thuoc), 900); // để lọ bay lên khỏi nồi trước
}

export default {
  id: "lo",
  nen: "lo",
  tai: [[NL, ["noi-dat-soi1", "noi-dat-soi2", "noi-dat-vo", "noi-sat", "vac-dong", "noi-da-den", "chao-hon", "lua2", "lua3", "hoi1", "hoi2", "hoi3", "no1", "no2", "no3", "khoi"]], [QB, ["qua", "qua-chop", "qua-keu"]], NHOM_ICON],
  phuThuy: { x: 548, y: 772, kieu: "khuay" },
  ve(g, t, cham, no) {
    // ánh lửa hắt lên sàn
    const s = 0.16 + 0.05 * Math.sin(t / 120) + 0.03 * Math.sin(t / 47);
    const r = g.createRadialGradient(NX, NY - 40, 20, NX, NY - 40, 420);
    r.addColorStop(0, `rgba(240,140,60,${s})`); r.addColorStop(1, "rgba(240,140,60,0)");
    g.fillStyle = r; g.fillRect(NX - 420, NY - 460, 840, 600);
    // lửa: hai ngọn sau nồi ló ra hai bên, một ngọn nhỏ trước đáy nồi
    const f = Math.floor(t / 170) % 2, lua = (a) => ((f + a) % 2 ? "lua3" : "lua2");
    veHinh(g, NL, lua(0), NX - 92, NY - 8, 0.95);
    veHinh(g, NL, lua(1), NX + 92, NY - 8, 0.95, true);
    const lo = van().nha.lo;
    if (no.dang || lo.vo) {
      veHinh(g, NL, "noi-dat-vo", NX, NY + 8, 1.0);
    } else {
      // nồi đời sau: hình tĩnh, sủi nhẹ bằng cách nhún 1–2 điểm ảnh
      if (lo.loai !== "dat") veHinh(g, NL, NOI[lo.loai].hinh, NX, NY - 6 + (Math.floor(t / 420) % 2), lo.loai === "chao-hon" ? 0.85 : 0.95);
      else veHinh(g, NL, Math.floor(t / 420) % 2 ? "noi-dat-soi2" : "noi-dat-soi1", NX, NY - 10, 1.12);
      veHinh(g, NL, lua(1), NX + 6, NY + 22, 0.7);
      // hơi bốc lên, đổi 3 khung, mờ dần
      const p = (t % 2400) / 2400;
      g.globalAlpha = 0.75 * (1 - p);
      veHinh(g, NL, ["hoi1", "hoi2", "hoi3"][Math.min(2, Math.floor(p * 3))], NX + 18, NY - 230 - p * 70, 1.1);
      g.globalAlpha = 1;
    }
    veHinh(g, QB, khungQua(t, cham["vat.qua"]), QUA.x, QUA.y, QUA.s);
  },
  truoc(g, t, cham, no) {
    if (bay) {
      const p = (performance.now() - bay.tu) / 1600;
      if (p >= 1) bay = null;
      else { g.globalAlpha = Math.min(1, 2 - p * 2); veHinh(g, "icon", bay.id, NX, NY - 190 - p * 160, 0.7); g.globalAlpha = 1; }
    }
    if (!no.dang) return;
    const p = t - no.tu;
    if (p < 700) veHinh(g, NL, p < 150 ? "no1" : p < 320 ? "no2" : "no3", NX, NY - 40, 1.6);
    if (p > 400) {
      const q = Math.min(1, (p - 400) / 2600);
      g.globalAlpha = 0.85 * (1 - q);
      veHinh(g, NL, "khoi", NX - 10, NY - 120 - q * 120, 1 + q * 0.3);
      g.globalAlpha = 1;
    }
  },
  lam(v, c) { moLo((kq) => sauKhiNau(kq, c, v), c.capNhat); },
  diem: [
    { khoa: "vat.cua-vuon", x: 30, y: 120, w: 250, h: 480, toi: "vuon" },
    { khoa: "vat.cua-tiem", x: 1240, y: 40, w: 270, h: 560, toi: "tiem" },
    { khoa: "vat.ke", x: 600, y: 100, w: 590, h: 260, tui: true },
    { khoa: "vat.noi", x: 615, y: 520, w: 285, h: 260, lam: true },
    { khoa: "vat.qua", x: 300, y: 225, w: 120, h: 105, noi: "noi.qua" },
  ],
};
