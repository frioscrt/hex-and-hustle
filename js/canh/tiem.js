// Cảnh Tiệm: quầy bán, phù thủy đứng sau quầy. Đợt 1: khách (hình tạm) đứng trước quầy, bấm khách để xem đơn và giao thuốc.
import { nen } from "../hinh.js";
import { van } from "../luu.js";
import { hinhKhach, iconThuoc, dan } from "../hinh-tam.js";
import { moKhach } from "../bang.js";
import { KHACH } from "../du-lieu.js";
import { t as chu } from "../chu.js";

const QUAY_Y = 450; // mép sau mặt quầy: phần dưới mép này vẽ đè lên phù thủy
const CHO = [520, 800, 1080]; // 3 chỗ đứng trước quầy (chân ở y = 812)
const CHAN = 812, CO = 7;

export default {
  id: "tiem",
  nen: "tiem",
  tai: [],
  phuThuy: { x: 760, y: 500, kieu: "dua" },
  truoc(g, t) {
    const im = nen("tiem");
    if (im.complete) g.drawImage(im, 280, QUAY_Y, 995, 250, 280, QUAY_Y, 995, 250);
    const bay = Date.now();
    van().nha.khach.forEach((k, i) => {
      const x = CHO[i], nhun = Math.round(Math.sin(t / 400 + i * 2) * 3);
      dan(g, hinhKhach(k.kieu), x, CHAN + nhun, CO);
      // bong bóng đơn: lọ thuốc khách muốn + vòng thời gian chờ
      const p = Math.min(1, (bay - k.toi) / (KHACH[k.kieu].cho * 60000));
      const by = CHAN - 34 * CO - 70;
      g.fillStyle = "#fff8e6"; g.strokeStyle = "#1c1426"; g.lineWidth = 5;
      g.beginPath(); g.roundRect(x - 44, by - 44, 88, 88, 10); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 10, by + 44); g.lineTo(x, by + 62); g.lineTo(x + 10, by + 44); g.fill(); g.stroke();
      dan(g, iconThuoc(k.muon), x, by + 34, 4.5);
      g.strokeStyle = p > 0.75 ? "#e0503a" : "#6b3fa0"; g.lineWidth = 6;
      g.beginPath(); g.arc(x + 44, by - 44, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); g.stroke();
    });
  },
  diemDong() {
    return van().nha.khach.map((k, i) => ({ khoa: "khach." + k.kieu, x: CHO[i] - 85, y: CHAN - 34 * CO - 120, w: 170, h: 34 * CO + 130, khach: k.id, lam: true }));
  },
  lam(v, c) {
    const k = van().nha.khach.find((x) => x.id === v.khach);
    if (!k) return;
    moKhach(k, (kq) => {
      if (!kq) return;
      if (kq.duoi) c.bong(v, chu("bao.duoi"));
      else if (kq.bit) c.bong(v, chu("bao.bi-bat"));
      else c.bong(v, chu(kq.lua ? "bao.lua-xong" : "bao.ban").replace("{xu}", kq.gia + kq.bo) + (kq.bo ? " " + chu("bao.bo").replace("{bo}", kq.bo) : ""));
      if (!kq.duoi) c.kieuPT("dua", 1200);
      c.capNhat();
    }, c.capNhat);
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 40, y: 30, w: 250, h: 550, toi: "vuon" },
    { khoa: "vat.vao-lo", x: 1300, y: 30, w: 225, h: 530, toi: "lo" },
    { khoa: "vat.ban-do-tuong", x: 870, y: 80, w: 255, h: 225, toi: "ban-do" },
    { khoa: "vat.bang-don", x: 1140, y: 65, w: 118, h: 190, bao: "bao.dot-sau" },
    { khoa: "vat.ke-thuoc", x: 420, y: 20, w: 420, h: 400, tui: true },
    { khoa: "vat.chuong", x: 480, y: 400, w: 75, h: 72, noi: "noi.chuong" },
  ],
};
