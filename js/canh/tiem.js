// Cảnh Tiệm: quầy bán, phù thủy đứng sau quầy. Khách đứng trước quầy, bấm khách để xem đơn và giao thuốc.
// Giao xong khách cười rồi đi ra cửa; bị lừa mà phát hiện thì khách giận dỗi bỏ đi.
import { font } from "../phong-chu.js";
import { nen, veHinh } from "../hinh.js";
import { van } from "../luu.js";
import { NHOM_KHACH, NHOM_ICON } from "../hinh-vat.js";
import { moKhach, moDonDat } from "../bang.js";
import { donHomNay } from "../the-gioi.js";
import { KHACH } from "../du-lieu.js";
import { t as chu } from "../chu.js";

const QUAY_Y = 450; // mép sau mặt quầy: phần dưới mép này vẽ đè lên phù thủy
const CHO = [520, 800, 1080]; // 3 chỗ đứng trước quầy
const CHAN = 830, CO = 0.95;
const CUA = 150; // khách đi ra phía cửa trái
let diRa = []; // khách vừa xong: { kieu, dang: "vui"|"gian", x, tu }

export default {
  id: "tiem",
  nen: "tiem",
  tai: [NHOM_KHACH, NHOM_ICON],
  phuThuy: { x: 760, y: 500, kieu: "dua" },
  ve(g, t) {
    // bảng đơn đặt trước: chấm vàng ghi số đơn chưa giao hôm nay
    const con = donHomNay().filter((d) => !d.xong).length;
    if (!con) return;
    const x = 1246, y = 78 + Math.sin(t / 300) * 3;
    g.fillStyle = "#1c1426"; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill();
    g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill();
    g.fillStyle = "#1c1426"; g.font = font(26); g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(String(con), x, y + 1);
  },
  truoc(g, t) {
    const im = nen("tiem");
    if (im.complete) g.drawImage(im, 280, QUAY_Y, 995, 250, 280, QUAY_Y, 995, 250);
    const bay = Date.now();
    van().nha.khach.forEach((k, i) => {
      const x = CHO[k.cho ?? i];
      veHinh(g, "khach", `${k.kieu}-dung`, x, CHAN, CO);
      // bong bóng đơn: lọ thuốc khách muốn + vòng thời gian chờ
      const p = Math.min(1, (bay - k.toi) / (KHACH[k.kieu].cho * 60000));
      const by = CHAN - 330 + Math.sin(t / 400 + i * 2) * 4;
      g.fillStyle = "#fff8e6"; g.strokeStyle = "#1c1426"; g.lineWidth = 5;
      g.beginPath(); g.roundRect(x - 48, by - 50, 96, 96, 12); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 10, by + 46); g.lineTo(x, by + 64); g.lineTo(x + 10, by + 46); g.fill(); g.stroke();
      veHinh(g, "icon", k.muon, x, by + 38, 0.42);
      g.strokeStyle = "#1c1426"; g.lineWidth = 10;
      g.beginPath(); g.arc(x + 46, by - 48, 14, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = p > 0.75 ? "#e0503a" : "#f2c94c"; g.lineWidth = 6;
      g.beginPath(); g.arc(x + 46, by - 48, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); g.stroke();
    });
    // khách vừa xong: đứng cười/giận 0.8 giây rồi đi về phía cửa, mờ dần
    const b = performance.now();
    diRa = diRa.filter((d) => b - d.tu < 2200);
    for (const d of diRa) {
      const p = Math.max(0, (b - d.tu - 800) / 1400), q = (b - d.tu) / 800;
      // khách vui nhún một cái trước khi đi
      const nhun = d.dang === "vui" && q < 1 ? Math.abs(Math.sin(q * Math.PI * 2)) * 26 * (1 - q * 0.5) : 0;
      g.globalAlpha = 1 - p;
      veHinh(g, "khach", `${d.kieu}-${d.dang}`, d.x + (CUA - d.x) * p, CHAN - nhun - Math.abs(Math.sin(p * 12)) * 10 * (p > 0), CO, p > 0);
      g.globalAlpha = 1;
      // "+xu" nảy lên trên đầu khách
      const r = (b - d.tu) / 1300;
      if (d.xu && r < 1) {
        const co = r < 0.12 ? 0.5 + (r / 0.12) * 0.8 : r < 0.24 ? 1.3 - ((r - 0.12) / 0.12) * 0.3 : 1;
        g.save(); g.globalAlpha = r > 0.7 ? (1 - r) / 0.3 : 1;
        g.translate(d.x, CHAN - 400 - r * 70); g.scale(co, co);
        g.font = font(56); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
        g.lineWidth = 10; g.strokeStyle = "#1c1426"; g.strokeText("+" + d.xu, 0, 0);
        g.fillStyle = "#f2c94c"; g.fillText("+" + d.xu, 0, 0);
        g.restore();
      }
    }
  },
  diemDong() {
    return van().nha.khach.map((k, i) => ({ khoa: "khach." + k.kieu, x: CHO[k.cho ?? i] - 110, y: CHAN - 390, w: 220, h: 390, khach: k.id, lam: true }));
  },
  lam(v, c) {
    if (v.don) return moDonDat(c.capNhat);
    const ds = van().nha.khach, i = ds.findIndex((x) => x.id === v.khach);
    const k = ds[i];
    if (!k) return;
    moKhach(k, (kq) => {
      if (!kq) return;
      if (kq.duoi) c.bong(v, chu("bao.duoi"));
      else if (kq.bit) c.bong(v, chu("bao.bi-bat"));
      else c.bong(v, chu(kq.lua ? "bao.lua-xong" : "bao.ban").replace("{xu}", kq.gia + kq.bo) + (kq.bo ? " " + chu("bao.bo").replace("{bo}", kq.bo) : ""));
      const x = CHO[k.cho ?? i], vui = !(kq.bit || kq.duoi);
      diRa.push({ kieu: k.kieu, dang: vui ? "vui" : "gian", x, tu: performance.now(), xu: vui ? kq.gia + kq.bo : 0 });
      if (!kq.duoi) c.kieuPT("dua", 1200);
      if (vui) c.nguonXu(x, CHAN - 300); // xu bay từ khách vào ví
      c.capNhat();
    }, c.capNhat);
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 40, y: 30, w: 250, h: 550, toi: "vuon" },
    { khoa: "vat.vao-lo", x: 1300, y: 30, w: 225, h: 530, toi: "lo" },
    { khoa: "vat.ban-do-tuong", x: 870, y: 80, w: 255, h: 225, toi: "ban-do" },
    { khoa: "vat.bang-don", x: 1140, y: 65, w: 118, h: 190, don: true, lam: true },
    { khoa: "vat.ke-thuoc", x: 420, y: 20, w: 420, h: 400, tui: true },
    { khoa: "vat.chuong", x: 480, y: 400, w: 75, h: 72, noi: "noi.chuong" },
  ],
};
