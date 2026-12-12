// Cảnh Vườn: chòi, 9 luống đất, bù nhìn Bù Bì trên cọc, biển chỉ đường, đầm nhỏ. Toạ độ theo ảnh nền 1536×864.
import { veHinh } from "../hinh.js";

const BN = "do/qua-bu-nhin";
// bù nhìn: thường đứng yên, thỉnh thoảng nghiêng trái/phải; bị chọc thì cười
function khungBuNhin(t, cham) {
  if (cham && t - cham < 1600) return "bu-nhin-cuoi";
  const p = t % 7000;
  return p < 4200 ? "bu-nhin" : p < 4900 ? "bu-nhin-trai" : p < 5600 ? "bu-nhin" : p < 6300 ? "bu-nhin-phai" : "bu-nhin";
}

export default {
  id: "vuon",
  nen: "vuon",
  tai: [[BN, ["bu-nhin", "bu-nhin-trai", "bu-nhin-phai", "bu-nhin-cuoi"]]],
  phuThuy: { x: 330, y: 716, kieu: "dung" },
  ve(g, t, cham) {
    veHinh(g, BN, khungBuNhin(t, cham["vat.bu-nhin"]), 1166, 512, 0.72);
  },
  diem: [
    { khoa: "vat.cua-cho", x: 250, y: 262, w: 182, h: 238, toi: "lo" },
    { khoa: "vat.bien-tiem", x: 1335, y: 245, w: 180, h: 92, toi: "tiem" },
    { khoa: "vat.bien-ban-do", x: 1330, y: 345, w: 180, h: 82, toi: "ban-do", muiTen: false },
    { khoa: "vat.o-dat", x: 490, y: 335, w: 620, h: 305, bao: "bao.dot-1" },
    { khoa: "vat.bu-nhin", x: 1085, y: 270, w: 165, h: 240, noi: "noi.bu-nhin" },
    { khoa: "vat.dam", x: 1200, y: 545, w: 336, h: 150, bao: "bao.dot-1" },
  ],
};
