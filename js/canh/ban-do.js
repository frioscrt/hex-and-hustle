// Cảnh Bản đồ: tấm bản đồ trọn vẹn (lâu đài sát mép trên), 6 vòng tròn = chỗ cắm cờ / ổ khoá của 6 vùng.
// Đợt 0 chỉ vùng 1 bấm được (sang Sân trận).
import { oKhoa } from "../hinh.js";

// tâm vòng tròn trên ảnh nền 1536×864, thứ tự theo bảng vùng trong tài liệu thiết kế
export const VUNG = [
  { id: "vung-1", x: 497, y: 688, hop: [300, 505, 320, 205] },
  { id: "vung-2", x: 878, y: 684, hop: [640, 505, 410, 200] },
  { id: "vung-3", x: 1163, y: 497, hop: [800, 290, 500, 225] },
  { id: "vung-4", x: 480, y: 426, hop: [170, 175, 430, 270] },
  { id: "vung-5", x: 778, y: 243, hop: [490, 50, 450, 225] },
  { id: "vung-6", x: 1225, y: 238, hop: [940, 10, 460, 290] },
];

export default {
  id: "ban-do",
  nen: "ban-do",
  tai: [],
  phuThuy: null,
  ve(g, t) {
    // vùng 1: vòng sáng nhấp nháy mời bấm; vùng 2–6: ổ khoá
    const v = VUNG[0], p = (t % 1400) / 1400;
    g.strokeStyle = `rgba(242,201,76,${1 - p})`; g.lineWidth = 6;
    g.beginPath(); g.arc(v.x, v.y, 22 + p * 26, 0, Math.PI * 2); g.stroke();
    for (const k of VUNG.slice(1)) oKhoa(g, k.x, k.y - 4);
  },
  diem: [
    { khoa: "vat.nha", x: 135, y: 640, w: 180, h: 190, toi: "vuon" },
    { khoa: "vat.vung-1", x: 300, y: 505, w: 320, h: 205, toi: "tran", muiTen: false },
    ...VUNG.slice(1).map((v) => ({ khoa: "vat." + v.id, x: v.hop[0], y: v.hop[1], w: v.hop[2], h: v.hop[3], bao: "bao.khoa" })),
  ],
};
