// Cảnh Vườn: chòi, 9 luống đất, bù nhìn Bù Bì trên cọc, biển chỉ đường, đầm nhỏ. Toạ độ theo ảnh nền 1536×864.
// Đợt 1: bấm luống trống = gieo hạt; luống chưa tưới = tưới; cây chín = thu. Cây lớn theo phút thật.
import { veHinh } from "../hinh.js";
import { trangLuong, tuoi, thu, laiBuonHetHang } from "../the-gioi.js";
import { chonHat, fmtPhut, moLaiBuon } from "../bang.js";
import { t as chu } from "../chu.js";
import { phat } from "../am-thanh.js";
import { bayTui, diemMan } from "../hieu-ung.js";
import { anhNL, NHOM_CAY } from "../hinh-vat.js";
import * as SV from "../sau-vuon.js";

const BN = "do/qua-bu-nhin";
// Lái buôn hạt đứng trên bãi cỏ trước vườn, xe đẩy bên cạnh. Bán hết hàng thì đẩy xe đi, mai quay lại.
const LB = "lai-buon";
const LB_XY = [700, 845], XE_XY = [880, 840], LB_CO = 0.5, XE_CO = 0.42;
const lb = { dang: "dung", den: 0, di: 0 }; // dáng tạm + lúc bắt đầu bỏ đi
function veLaiBuon(g, t) {
  if (lb.di && !laiBuonHetHang()) lb.di = 0; // qua ngày mới, có hàng lại
  if (lb.di && t >= lb.di) {
    // đẩy xe sang trái rồi khuất
    const x = LB_XY[0] + 90 - (t - lb.di) * 0.25;
    if (x > -200) veHinh(g, LB, "di", x, LB_XY[1], LB_CO);
    return;
  }
  if (laiBuonHetHang() && !lb.di) return;
  veHinh(g, LB, "xe", XE_XY[0], XE_XY[1], XE_CO);
  veHinh(g, LB, t < lb.den ? lb.dang : "dung", LB_XY[0], LB_XY[1] + (t % 1800 < 900 ? 0 : 1), LB_CO);
}
// 9 luống (phần đất bên trong khung gỗ), hàng trên xa hơn nên nhỏ hơn
export const LUONG = [
  [545, 348, 140, 62], [720, 348, 145, 62], [890, 348, 150, 62],
  [535, 440, 145, 70], [715, 440, 155, 70], [900, 440, 155, 70],
  [505, 535, 160, 85], [710, 535, 170, 85], [915, 535, 175, 85],
];
const LO_SAU = LUONG.map(([x, y, w, h], o) => ({ x, y, w, h, o })); // luống làm lỗ cho trò Đập sâu
// bù nhìn: thường đứng yên, thỉnh thoảng nghiêng trái/phải; bị chọc thì cười
function khungBuNhin(t, cham) {
  if (cham && t - cham < 1600) return "bu-nhin-cuoi";
  const p = t % 7000;
  return p < 4200 ? "bu-nhin" : p < 4900 ? "bu-nhin-trai" : p < 5600 ? "bu-nhin" : p < 6300 ? "bu-nhin-phai" : "bu-nhin";
}

// Vẽ cây ở ô i (mảng vuon của ván) trong luống [x, y, w, h], phóng s. Dùng chung cho Vườn và Ruộng.
export function veCay(g, t, i, x, y, w, h, s, bay = Date.now()) {
  const o = trangLuong(i, bay);
  if (!o) return;
  if (o.uot) { g.fillStyle = "rgba(20,10,30,0.32)"; g.fillRect(x + 4, y + 4, w - 8, h - 8); }
  // chín: nhún nhẹ (co giãn theo chiều cao, chân đứng yên)
  const nhun = o.chin ? 1 + Math.sin(t / 260 + i) * 0.03 : 1;
  if (nhun !== 1) { g.save(); g.translate(0, y + h - 6); g.scale(1, nhun); g.translate(0, -(y + h - 6)); }
  veHinh(g, "cay", `${o.cay}-${o.giai}`, x + w / 2, y + h - 6, s);
  if (nhun !== 1) g.restore();
  if (o.chin) {
    // lấp lánh mời thu
    const p = (t / 600 + i) % 1;
    g.fillStyle = `rgba(242,201,76,${1 - p})`;
    for (const [a, b] of [[0.2, 0.1], [0.8, 0.3], [0.5, -0.2]]) g.fillRect(x + w * a - 4, y + h * b - p * 20 - 4, 8, 8);
  } else {
    // thanh lớn
    g.fillStyle = "#1c1426"; g.fillRect(x + 10, y + h - 2, w - 20, 10);
    g.fillStyle = o.uot ? "#5ac8e0" : "#c9a14a"; g.fillRect(x + 12, y + h, (w - 24) * o.p, 6);
    if (!o.uot) { // giọt nước nhắc tưới
      const by = y - 10 + Math.sin(t / 300 + i) * 5;
      g.fillStyle = "#1c1426"; g.beginPath(); g.arc(x + w / 2, by, 13, 0, 7); g.fill();
      g.fillStyle = "#5a8ab0"; g.beginPath(); g.arc(x + w / 2, by + 2, 8, 0, 7); g.moveTo(x + w / 2 - 7, by); g.lineTo(x + w / 2, by - 12); g.lineTo(x + w / 2 + 7, by); g.fill();
    }
  }
}
// Bấm luống ở ô i: trống = gieo; chín = thu; chưa tưới = tưới; đang lớn = báo giờ còn lại.
export function lamLuong(i, v, c) {
  const o = trangLuong(i);
  if (!o) return chonHat(i, (cay) => { c.bong(v, chu("bao.da-gieo").replace("{cay}", chu("cay." + cay))); c.capNhat(); });
  if (o.chin) {
    const kq = thu(i);
    // nguyên liệu bật lên khỏi luống rồi bay vào nút Túi (Quý: tia sáng vàng)
    bayTui(anhNL(kq.cay, kq.quy > 0), diemMan(v.x + v.w / 2, v.y + v.h * 0.6), Math.min(kq.so, 3), kq.quy > 0);
    c.bong(v, `+${kq.so} ${chu("cay." + kq.cay)}` + (kq.quy ? ` (${kq.quy} ★${chu("quy")}!)` : ""));
    return;
  }
  if (!o.uot) { tuoi(i); c.kieuPT("tuoi", 1400); c.bong(v, chu("bao.da-tuoi")); return; }
  c.bong(v, chu("cay." + o.cay) + " · " + chu("bao.con-lai") + " " + fmtPhut(o.conLai));
}

export default {
  id: "vuon",
  nen: "vuon",
  tai: [[BN, ["bu-nhin", "bu-nhin-trai", "bu-nhin-phai", "bu-nhin-cuoi"]], NHOM_CAY, [LB, ["dung", "noi", "vui", "di", "xe"]], SV.HINH_SAU],
  phuThuy: { x: 330, y: 716, kieu: "dung" },
  ve(g, t, cham) {
    const bay = Date.now();
    LUONG.forEach(([x, y, w, h], i) => veCay(g, t, i, x, y, w, h, 0.62 + Math.floor(i / 3) * 0.06, bay)); // hàng dưới gần hơn → to hơn
    veHinh(g, BN, khungBuNhin(t, cham["vat.bu-nhin"]), 1166, 512, 0.72);
    veLaiBuon(g, t);
    SV.veSau(g, t, "vuon", LO_SAU);
    SV.veGoiRuong(g, t, 495, 330);
  },
  truoc: (g, t) => SV.veTruoc(g, t, "vuon"),
  bam: (x, y, c) => SV.bam("vuon", LO_SAU, x, y, c),
  ra: () => SV.ra(),
  vao: (c) => SV.baoCoSau("vuon", LO_SAU, c),
  // lái buôn chỉ bấm được khi đang đứng bán
  diemDong: () => (lb.di || laiBuonHetHang() ? [] : [{ khoa: "vat.lai-buon", x: 620, y: 620, w: 380, h: 230, laiBuon: true, lam: true }]),
  lam(v, c) {
    if (v.laiBuon) {
      lb.dang = "noi"; lb.den = performance.now() + 1800;
      phat("lai-buon");
      return moLaiBuon(c.capNhat, () => {
        lb.dang = "vui"; lb.den = performance.now() + 1500;
        if (laiBuonHetHang()) { lb.di = performance.now() + 1500; c.bong(v, chu("lb.het")); }
      });
    }
    lamLuong(v.luong, v, c);
  },
  diem: [
    { khoa: "vat.cua-cho", x: 250, y: 262, w: 182, h: 238, toi: "lo" },
    { khoa: "vat.bien-tiem", x: 1335, y: 245, w: 180, h: 92, toi: "tiem" },
    { khoa: "vat.bien-ban-do", x: 1330, y: 345, w: 180, h: 82, toi: "ban-do", muiTen: false },
    { khoa: "vat.loi-ruong", x: 445, y: 215, w: 100, h: 120, toi: "ruong" }, // khe giữa chòi và hàng rào: lối ra ruộng sau chòi
    ...LUONG.map(([x, y, w, h], i) => ({ khoa: "vat.o-dat", x: x - 6, y: y - 40, w: w + 12, h: h + 46, luong: i, lam: true })),
    { khoa: "vat.bu-nhin", x: 1085, y: 270, w: 165, h: 240, noi: "noi.bu-nhin" },
    { khoa: "vat.dam", x: 1200, y: 545, w: 336, h: 150, toi: "bo-ao" }, // Đợt 8.3: ra bờ ao câu cá
  ],
};
