// Cảnh Căng tin thuộc hạ (Đợt 8.1, tờ AK): thuộc hạ ở nhà ngồi sau bàn ăn dài (ló nửa người trên mặt bàn, nhún nhẹ),
// thanh no bụng nhỏ trên đầu. Bảng việc trên tường phải (và dãy ba lô) mở bảng Đi làm. Chuyến đã về thì túi đồ nằm trên bàn,
// bấm túi = nhận đồ + đọc cuộn báo cáo. Bếp sắt góc trái: ánh cam hắt ra (lửa nấu thật ở 8.2).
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

const VL = "viec-lam", Q = "quan";
const MAT_BAN = 510; // mép trên mặt bàn: thuộc hạ ló phần trên mép này
const CHO = [340, 470, 600, 728, 995, 1122, 1250]; // chỗ ngồi sau bàn (né cái bình ở giữa)
const TUI = [[470, 520], [1150, 522], [745, 516]]; // túi đồ đặt cạnh mấy cái bát
const BEP = { x: 172, y: 470 };

// thuộc hạ đang ở nhà: đội trận trước, rồi theo thứ tự sưu tập
function oNha() {
  const doi = doiHinh(), ds = [...doi, ...THU_TU_QUAN.filter((l) => !doi.includes(l) && daCo(l))];
  return ds.filter((l) => !dangDi(l)).slice(0, CHO.length);
}
let ngoi = []; // [{ loai, x }] vẽ khung trước, để bấm
const cham = {}; // loại → lúc bị bấm (nhảy lên)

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
  return { x: x - 60, y: yb - 10, w: 120, h: MAT_BAN - yb + 10 };
}

export default {
  id: "can-tin",
  nen: "can-tin",
  get tai() {
    return [[VL, ["tui-do", "dong-ho", "cuon"]], [Q, oNha().flatMap((l) => [`${l}-dung1`, `${l}-dung2`])]];
  },
  vao() { ngoi = []; },
  ve(g, t) {
    // ánh cam từ bếp sắt (chưa có lửa; 8.2 mới nấu)
    const s = 0.32 + 0.07 * Math.sin(t / 140) + 0.03 * Math.sin(t / 53);
    const r = g.createRadialGradient(BEP.x, BEP.y, 10, BEP.x, BEP.y, 300);
    r.addColorStop(0, `rgba(255,150,60,${s})`); r.addColorStop(1, "rgba(255,150,60,0)");
    g.fillStyle = r; g.fillRect(BEP.x - 260, BEP.y - 260, 520, 520);
    g.fillStyle = `rgba(255,170,70,${0.35 + 0.15 * Math.sin(t / 90)})`; g.fillRect(BEP.x - 26, BEP.y - 8, 70, 30); // cửa lò hắt sáng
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
  },
  lam(v, c) {
    if (v.bang) return moBangViec(c.capNhat);
    if (v.tui != null) {
      const ve = dsChuyen().filter((x) => daVe(x))[v.tui];
      if (ve) moBaoCao(ve.id, c.capNhat);
      return;
    }
    if (v.thuocHa) {
      cham[v.thuocHa] = performance.now();
      phat("noi");
      const n = Math.floor(noBung(v.thuocHa));
      c.bong(v, chu("quan." + v.thuocHa) + " · " + chu("vl.no").replace("{n}", n) + " · " + chu(n < 30 ? "vl.doi-noi" : n < 70 ? "vl.vua-noi" : "vl.no-noi"));
      return;
    }
    if (v.bep) return c.bong(v, chu("vl.bep"));
  },
  diemDong() {
    const ve = dsChuyen().filter((x) => daVe(x)).slice(0, TUI.length);
    return [
      ...ngoi.map(({ loai, h }) => ({ khoa: "quan." + loai, ...h, lam: true, thuocHa: loai })),
      ...ve.map((_, k) => ({ khoa: "vl.tui", x: TUI[k][0] - 50, y: TUI[k][1] - 100, w: 100, h: 100, lam: true, tui: k })),
    ];
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 885, y: 150, w: 200, h: 340, toi: "vuon" },
    { khoa: "vl.bang", x: 1130, y: 110, w: 380, h: 250, lam: true, bang: true },
    { khoa: "vl.ba-lo", x: 1210, y: 365, w: 240, h: 130, lam: true, bang: true },
    { khoa: "vl.bep-ten", x: 70, y: 370, w: 220, h: 180, lam: true, bep: true },
    { khoa: "vl.chuot", x: 1455, y: 480, w: 70, h: 60, noi: "vl.chuot-noi" },
  ],
};
