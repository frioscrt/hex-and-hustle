// Cảnh Bản đồ: tấm bản đồ trọn vẹn (lâu đài sát mép trên), 6 vòng tròn = chỗ cắm cờ / ổ khoá của 6 vùng.
// Vùng có trận (vùng 1, 2) bấm được khi vùng trước đã chiếm: mở bảng chọn trận. Vùng đã chiếm cắm cờ tím. Vùng 3–6: Đợt sau.
import { font } from "../phong-chu.js";
import { oKhoa, veHinh } from "../hinh.js";
import { vungNoiLoan } from "../noi-loan.js";
import { t as chu } from "../chu.js";
import { daChiem, dsTran, moVung, THU_TU_VUNG, moVoTan, tangVoTan, tranVoTan } from "../chiem.js";
import { moThoai } from "../truyen.js";
import { lucChienTa, lucChienTran } from "../phu-thuy-cap.js";
import { moChonTran } from "../bang-tran.js";
import { chonTran } from "./tran.js";
import { moThanhBan, datThanhDanh } from "../thanh-ban.js";
import { moBangThanh } from "../bang-thanh.js";

// biển "Thành bạn bè" góc dưới phải (mở sau khi chiếm vùng 1)
const BIEN_BAN = { x: 1290, y: 754, w: 230, h: 92 };
function bienBan(g, t) {
  const b = BIEN_BAN;
  g.fillStyle = "rgba(43,29,58,0.94)"; g.strokeStyle = "#1c1426"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 10); g.fill(); g.stroke();
  g.strokeStyle = `rgba(242,201,76,${0.45 + 0.35 * Math.sin(t / 400)})`; g.lineWidth = 3;
  g.beginPath(); g.roundRect(b.x + 6, b.y + 6, b.w - 12, b.h - 12, 7); g.stroke();
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
  g.font = font(34); g.lineWidth = 6; g.strokeStyle = "#1c1426"; g.fillStyle = "#f2c94c";
  g.strokeText("⚔ " + chu("ban.bien"), b.x + b.w / 2, b.y + 46); g.fillText("⚔ " + chu("ban.bien"), b.x + b.w / 2, b.y + 46);
  g.font = font(20); g.fillStyle = "#b8a8d0"; g.fillText(chu("ban.bien-nho"), b.x + b.w / 2, b.y + 76);
  g.textAlign = "left";
}

// cờ tím của phù thủy cắm trên vùng đã chiếm
function co(g, x, y, t) {
  const v = Math.sin(t / 300) * 4;
  g.lineJoin = "round"; g.strokeStyle = "#1c1426";
  g.fillStyle = "rgba(107,63,160,0.35)"; g.beginPath(); g.ellipse(x, y + 10, 44, 16, 0, 0, Math.PI * 2); g.fill();
  g.lineWidth = 8; g.beginPath(); g.moveTo(x - 12, y + 12); g.lineTo(x - 12, y - 62); g.stroke();
  g.lineWidth = 4; g.strokeStyle = "#c8a060"; g.beginPath(); g.moveTo(x - 12, y + 12); g.lineTo(x - 12, y - 62); g.stroke();
  g.fillStyle = "#6b3fa0"; g.strokeStyle = "#1c1426"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x - 10, y - 60); g.quadraticCurveTo(x + 18, y - 66 + v, x + 44, y - 56); g.lineTo(x + 34, y - 42); g.lineTo(x + 44, y - 28);
  g.quadraticCurveTo(x + 18, y - 38 + v, x - 10, y - 32); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(x + 14, y - 46, 6, 0, Math.PI * 2); g.fill();
}

// biển nhỏ ghi lực chiến: nhãn trên, số dưới
function bien(g, x, y, nhan, so, mau) {
  g.font = font(24);
  const w = Math.max(g.measureText(nhan).width, g.measureText("⚔ " + so).width * 1.35) + 28;
  g.fillStyle = "rgba(43,29,58,0.92)"; g.strokeStyle = "#1c1426"; g.lineWidth = 5;
  g.beginPath(); g.roundRect(x, y, w, 82, 8); g.fill(); g.stroke();
  g.textAlign = "left"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
  g.fillStyle = "#b8a8d0"; g.fillText(nhan, x + 14, y + 30);
  g.font = font(34); g.lineWidth = 6; g.strokeText("⚔ " + so, x + 14, y + 70);
  g.fillStyle = mau; g.fillText("⚔ " + so, x + 14, y + 70);
}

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
  tai: [["icon", ["noi-loan"]]],
  phuThuy: null,
  ve(g, t) {
    // vùng đang đánh: vòng sáng nhấp nháy mời bấm; đã chiếm: cờ tím; chưa mở: ổ khoá
    const p = (t % 1400) / 1400;
    const vong = (v) => { g.strokeStyle = `rgba(242,201,76,${1 - p})`; g.lineWidth = 6; g.beginPath(); g.arc(v.x, v.y, 22 + p * 26, 0, Math.PI * 2); g.stroke(); };
    let dang = null; // vùng đang đánh = vùng mở đầu tiên chưa chiếm
    for (const v of VUNG) {
      if (daChiem(v.id)) {
        co(g, v.x, v.y, t);
        // vùng đang nổi loạn: vòng đỏ nháy + biển đuốc chĩa lên cạnh cờ
        if (vungNoiLoan() === v.id) {
          g.strokeStyle = `rgba(224,80,58,${1 - p})`; g.lineWidth = 7; g.beginPath(); g.arc(v.x, v.y, 26 + p * 34, 0, Math.PI * 2); g.stroke();
          veHinh(g, "icon", "noi-loan", v.x + 6, v.y - 70 + Math.sin(t / 160) * 4, 0.42);
        }
      }
      else if (THU_TU_VUNG.includes(v.id) && moVung(v.id)) { vong(v); dang ||= v; }
      else oKhoa(g, v.x, v.y - 4);
    }
    // lực chiến: của ta ở góc trên trái, của vùng (trận mạnh nhất) cạnh vòng tròn vùng đang đánh
    const ta = lucChienTa();
    bien(g, 24, 24, chu("lc.ta"), String(ta), "#f2c94c");
    if (dang) {
      const dich = Math.max(...dsTran(dang.id).map(lucChienTran));
      bien(g, dang.x + 40, dang.y - 96, chu("lc.vung"), String(dich), dich > ta ? "#ff8a7a" : "#9be08a");
    } else if (moVoTan()) {
      // đã kết truyện: biển Tháp Vô Tận cạnh Thủ Đô, vòng sáng mời leo
      const v6 = VUNG[5], n = tangVoTan(), lc = lucChienTran(tranVoTan(n));
      vong(v6);
      bien(g, v6.x - 330, v6.y + 40, chu("vt.ten") + " · " + chu("vt.tang").replace("{n}", n), String(lc), lc > ta ? "#ff8a7a" : "#9be08a");
    }
    if (moThanhBan()) bienBan(g, t);
  },
  lam(v, c) {
    if (v.thanhBan) return moBangThanh((th) => { datThanhDanh(th); chonTran("ban", 0); c.sang("tran"); });
    const vung = v.vung;
    // lần đầu bấm vào vùng: thoại mở chương trước, rồi mới mở bảng chọn trận. Bảng vùng 6 có thêm nút Tháp Vô Tận ("vo-tan").
    if (THU_TU_VUNG.includes(vung) && moVung(vung)) moThoai("mo-" + vung, () => moChonTran(vung, (i) => {
      if (i === "vo-tan") chonTran("vo-tan", tangVoTan()); else chonTran(vung, i);
      c.sang("tran");
    }));
    else {
      // vùng chưa có trận: nếu vùng trước đã chiếm thì báo "Đợt sau", không thì báo khoá
      const truoc = VUNG[VUNG.findIndex((k) => k.id === vung) - 1];
      const sap = !THU_TU_VUNG.includes(vung) && truoc && daChiem(truoc.id);
      c.bong(v, chu("vat." + vung) + " · " + chu(sap ? "tran.vung-sap" : "bao.khoa"));
    }
  },
  diemDong: () => (moThanhBan() ? [{ khoa: "ban.ten", ...BIEN_BAN, thanhBan: true, lam: true }] : []),
  diem: [
    { khoa: "vat.nha", x: 135, y: 640, w: 180, h: 190, toi: "vuon" },
    { khoa: "vat.vung-1", x: 300, y: 505, w: 320, h: 205, vung: "vung-1", lam: true },
    { khoa: "vat.vung-2", x: 640, y: 505, w: 410, h: 200, vung: "vung-2", lam: true },
    ...VUNG.slice(2).map((v) => ({ khoa: "vat." + v.id, x: v.hop[0], y: v.hop[1], w: v.hop[2], h: v.hop[3], vung: v.id, lam: true })),
  ],
};
