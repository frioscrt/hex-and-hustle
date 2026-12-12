// Cảnh Sân trận: bãi cỏ, lưới 5 hàng × 9 cột do game vẽ đè. 3 cột trái là chỗ xếp quân ta. Đợt 2 mới đánh.
import { veHinh } from "../hinh.js";

export const LUOI = { x: 250, y: 222, cot: 9, hang: 5, ow: 133, oh: 120 };
const { x: LX, y: LY, ow: OW, oh: OH, cot: C, hang: R } = LUOI;
const QB = "do/qua-bu-nhin";

export default {
  id: "tran",
  nen: "tran",
  tai: [[QB, ["bu-nhin-danh", "qua", "qua-chop"]]],
  phuThuy: { x: 140, y: 620, kieu: "dung" },
  ve(g, t) {
    for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
      const x = LX + i * OW, y = LY + j * OH;
      g.fillStyle = i < 3 ? "rgba(107,63,160,0.22)" : (i + j) % 2 ? "rgba(28,20,38,0.10)" : "rgba(28,20,38,0.02)";
      g.fillRect(x + 3, y + 3, OW - 6, OH - 6);
      g.strokeStyle = "rgba(28,20,38,0.28)"; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, OW - 6, OH - 6);
    }
    // vạch ranh giới quân ta
    g.strokeStyle = "rgba(242,201,76,0.8)"; g.lineWidth = 4; g.setLineDash([14, 12]);
    g.beginPath(); g.moveTo(LX + 3 * OW, LY); g.lineTo(LX + 3 * OW, LY + R * OH); g.stroke(); g.setLineDash([]);
    // xem thử quân ta trên lưới
    const o = (i, j) => [LX + i * OW + OW / 2, LY + j * OH + OH - 14];
    veHinh(g, QB, "bu-nhin-danh", ...o(2, 2), 0.36);
    veHinh(g, QB, t % 3800 < 160 ? "qua-chop" : "qua", ...o(1, 0), 0.42);
  },
  diem: [
    { khoa: "vat.co-rut", x: 0, y: 0, w: 205, h: 350, toi: "ban-do" },
    { khoa: "vat.o-quan", x: LX, y: LY, w: OW * 3, h: OH * R, bao: "bao.dot-2" },
    { khoa: "vat.dich", x: LX + 6 * OW, y: LY, w: OW * 3, h: OH * R, bao: "bao.dot-2" },
  ],
};
