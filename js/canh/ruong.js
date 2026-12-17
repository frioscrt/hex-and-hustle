// Cảnh Ruộng sau chòi: 16 luống (4×4), luống chưa mua phủ cỏ dại, bấm để mua (dọn cỏ). Toạ độ theo ảnh nền 1536×864.
// Luống đã mua dùng chung luật trồng với Vườn: luống j = ô O_RUONG + j trong mảng vuon của ván.
import { veHinh } from "../hinh.js";
import { NHOM_CAY } from "../hinh-vat.js";
import { daMuaDat, O_RUONG } from "../the-gioi.js";
import { muaDat } from "../bang.js";
import { t as chu } from "../chu.js";
import { veCay, lamLuong } from "./vuon.js";
import * as SV from "../sau-vuon.js";

const RG = "do/ruong";
// phần đất bên trong khung gỗ [x, y, w, h]; hàng trên xa hơn nên nhỏ hơn
const LUONG = [
  [419, 293, 147, 50], [617, 293, 151, 50], [827, 293, 153, 50], [1031, 293, 153, 50],
  [366, 391, 179, 70], [598, 391, 167, 70], [827, 391, 167, 70], [1057, 391, 179, 70],
  [304, 520, 216, 102], [575, 520, 193, 102], [838, 520, 207, 102], [1103, 520, 221, 102],
  [230, 697, 231, 120], [547, 697, 235, 120], [855, 697, 234, 120], [1156, 697, 248, 120],
];
// lỗ cho trò Đập sâu: chỉ luống đã mua
const loSau = () => LUONG.map(([x, y, w, h], j) => ({ x, y, w, h, o: O_RUONG + j })).filter((l) => daMuaDat(l.o - O_RUONG));
const bui = {}; // luống vừa dọn → lúc dọn (vẽ bụi bay)

export default {
  id: "ruong",
  nen: "ruong",
  tai: [[RG, ["co-dai", "bui"]], NHOM_CAY, SV.HINH_SAU],
  ve(g, t) {
    const bay = Date.now();
    LUONG.forEach(([x, y, w, h], j) => {
      if (!daMuaDat(j)) {
        // cỏ dại phủ kín luống: khung gỗ trong hình trùng khung gỗ của nền
        veHinh(g, RG, "co-dai", x + w / 2, y + h + 16, (w + 46) / 670);
        return;
      }
      veCay(g, t, O_RUONG + j, x, y, w, h, 0.62 * w / 150, bay);
      const luc = bui[j];
      if (luc && t - luc < 900) {
        const p = (t - luc) / 900;
        g.save(); g.globalAlpha = 1 - p;
        veHinh(g, RG, "bui", x + w / 2, y + h + 6 - p * 20, (w / 520) * (1 + p * 0.3));
        g.restore();
      }
    });
    SV.veSau(g, t, "ruong", loSau());
  },
  truoc: (g, t) => SV.veTruoc(g, t, "ruong"),
  bam: (x, y, c) => SV.bam("ruong", loSau(), x, y, c),
  ra: () => SV.ra(),
  vao: (c) => SV.baoCoSau("ruong", loSau(), c),
  lam(v, c) {
    const j = v.ruong;
    if (!daMuaDat(j)) {
      return muaDat(j, () => { bui[j] = performance.now(); c.bong(v, chu("bao.da-don")); c.capNhat(); });
    }
    lamLuong(O_RUONG + j, v, c);
  },
  diem: [
    { khoa: "vat.cua-sau", x: 90, y: 215, w: 120, h: 225, toi: "vuon" },
    { khoa: "vat.gieng", x: 1300, y: 160, w: 180, h: 260, noi: "noi.gieng" },
    ...LUONG.map(([x, y, w, h], j) => ({ khoa: "vat.o-dat", x: x - 6, y: y - 40, w: w + 12, h: h + 46, ruong: j, lam: true })),
  ],
};
