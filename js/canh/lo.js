// Cảnh Lò: trong chòi. Nồi đặt trên vòng đá, lửa cháy dưới nồi, hơi bốc lên. Quạ Mỹ đậu trên sào.
// Đợt 6.2: chế thuốc ngay trên nồi (js/lo-noi.js): dải nguyên liệu dưới màn, nút Nấu cạnh nồi, khuấy trên nồi.
// Đợt 10: Kệ thuốc (thuốc đã tìm ra, chế lại 1 chạm) mở bằng mấy tờ dán trên tường hoặc nút Kệ đầu dải. Nồi vỡ: bấm nồi để sửa.
// Nổ lò: nồi vỡ, phù thủy mặt đen, khói 3 giây.
import { veHinh } from "../hinh.js";
import { van } from "../luu.js";
import { NHOM_ICON } from "../hinh-vat.js";
import { moLoVo } from "../bang.js";
import { moKeThuoc, moPhatMinhMoi } from "../bang-gia-kim.js";
import { GIA_KIM } from "../gia-kim-du-lieu.js";
import { t as chu } from "../chu.js";
import { NL, NX, NY, veNoi, veTren, veUI, vaoLo, raLo, dienKetQua, khuayMot, dangKhuay, cheLai } from "../lo-noi.js";

const QB = "do/qua-bu-nhin";
const DIEM_BONG = { x: 440, y: 560, w: 200, h: 10 }; // bóng chữ kết quả nằm trên đầu phù thủy, chừa chỗ cho lọ bật lên
const DIEM_NOI = { khoa: "vat.noi", x: 615, y: 520, w: 285, h: 260, lam: true };
const DIEM_QUA = { khoa: "vat.qua", x: 300, y: 225, w: 120, h: 105, noi: "noi.qua" };
let khia = 0; // câu khịa kế tiếp của Quạ (xoay vòng)

export const QUA = { x: 358, y: 326, s: 0.5 };
export function khungQua(t, cham) {
  if (cham && t - cham < 1300) return "qua-keu";
  return t % 4200 < 160 ? "qua-chop" : "qua";
}

function sauKhiNau(kq, c) {
  if (!kq) return;
  const ten = chu("thuoc." + kq.thuoc), v = DIEM_BONG;
  if (kq.kq === "vo-nghia") { // ghép bậy: trả lại đồ, Quạ khịa
    c.bong(DIEM_QUA, chu("gk.khia." + (1 + (khia++ % GIA_KIM.soCauKhia))), "noi");
    c.capNhat(); veUI();
    return;
  }
  if (kq.kq === "noi-nho") { c.bong(DIEM_NOI, chu("gk.noi-nho")); return; }
  if (kq.kq === "dung") c.bong(v, kq.thuoc === "bun" ? chu("gk.ra-bun").replace("{n}", kq.so)
    : chu("bao.ra-thuoc").replace("{thuoc}", (kq.so > 1 ? kq.so + " " : "") + ten) + (kq.cheDoi ? " " + chu("bao.che-doi") : "") + (kq.khuayDep ? " " + chu("gk.khuay-dep") : ""));
  else if (kq.kq === "hong") { c.bong(v, chu("bao.hong")); c.rung(4, 200); }
  else { c.no(); c.bong(v, chu(van().nha.lo.vo ? "bao.no-vo" : "bao.no")); }
  if (kq.kq !== "no") dienKetQua(kq);
  c.capNhat();
  veUI();
  if (kq.moi) setTimeout(() => moPhatMinhMoi(kq.thuoc), 1300); // để lọ bật lên khỏi nồi trước
}

export default {
  id: "lo",
  nen: "lo",
  tai: [[NL, ["noi-dat-soi1", "noi-dat-soi2", "noi-dat-vo", "noi-sat", "vac-dong", "noi-da-den", "chao-hon", "lua2", "lua3", "hoi1", "hoi2", "hoi3", "no1", "no2", "no3", "khoi"]], [QB, ["qua", "qua-chop", "qua-keu"]], NHOM_ICON],
  phuThuy: { x: 548, y: 772, kieu: "khuay" },
  vao(c) {
    const capNhat = () => { c.capNhat(); veUI(); };
    vaoLo({
      kieuPT: c.kieuPT,
      bongNoi: (s) => c.bong(DIEM_NOI, s),
      moSo: () => moKeThuoc(capNhat, cheLai),
      quaNoi: (s) => c.bong(DIEM_QUA, s, "noi"),
      sauKhiNau: (kq) => sauKhiNau(kq, c),
    });
  },
  ra() { raLo(); },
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
      veNoi(g, t);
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
    veTren(g);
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
  lam(v, c) {
    const capNhat = () => { c.capNhat(); veUI(); };
    if (v.so) return moKeThuoc(capNhat, cheLai);
    if (van().nha.lo.vo) return moLoVo(capNhat);
    if (dangKhuay()) return khuayMot();
    c.bong(v, chu("lo.goi-tha-noi"));
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 30, y: 120, w: 250, h: 480, toi: "vuon" },
    { khoa: "vat.cua-tiem", x: 1240, y: 40, w: 270, h: 560, toi: "tiem" },
    { khoa: "vat.ke", x: 600, y: 100, w: 590, h: 260, tui: true },
    { khoa: "lo.so", x: 390, y: 115, w: 205, h: 255, lam: true, so: true }, // mấy tờ công thức dán trên tường
    DIEM_NOI,
    DIEM_QUA,
  ],
};
