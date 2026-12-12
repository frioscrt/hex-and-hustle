// Cảnh Vườn: vườn sau chòi bên rìa đầm lầy, lúc chạng vạng.
import { M, W, H, o, d, elip, ca, dai, vat, dan, sac, khung } from "../ve.js";
import { buNhin } from "../hinh.js";
import { taoNgauNhien } from "../ngau-nhien.js";

const OX = 118, OY = 112, OW = 22, OH = 13, GAP = 4; // lưới đất 3×3

function choi() {
  return vat(92, 96, (g) => {
    // thân chòi gỗ, hơi nghiêng
    for (let x = 6; x < 86; x++) {
      const nghieng = Math.round((x - 6) * 0.04);
      const tam = Math.floor((x - 6) / 8);
      const c = tam % 2 ? M.go : sac(M.go, -0.05);
      o(g, x, 40 + nghieng, 1, 56 - nghieng, c);
      if ((x - 6) % 8 === 0) o(g, x, 40 + nghieng, 1, 56 - nghieng, sac(M.go, -0.18));
    }
    o(g, 6, 92, 80, 4, sac(M.go, -0.15)); // chân tường
    // mái rơm xệ
    for (let y = 0; y < 46; y++) {
      const trai = 44 - Math.round(y * 1.05), phai = 46 + Math.round(y * 0.98);
      o(g, Math.max(0, trai), y, Math.min(92, phai) - Math.max(0, trai), 1, y % 6 < 3 ? M.rom : sac(M.rom, -0.08));
    }
    for (let x = 0; x < 92; x += 3) o(g, x, 44 + (x % 2), 2, 3, sac(M.rom, -0.18)); // mép rơm tua
    for (let i = 0; i < 8; i++) o(g, 20 + i * 7, 12 + (i % 3) * 9, 3, 1, sac(M.rom, 0.12));
    o(g, 30, 22, 8, 6, M.reu); o(g, 58, 30, 6, 5, sac(M.reu, -0.05)); // mảng rêu trên mái
    // ống khói đá
    o(g, 64, 4, 10, 18, M.da2); o(g, 64, 4, 3, 18, sac(M.da2, 0.1)); o(g, 62, 2, 14, 3, sac(M.da2, -0.1));
    // cửa
    o(g, 34, 58, 20, 38, "#3a2530"); o(g, 36, 60, 16, 36, M.goTam);
    for (let x = 36; x < 52; x += 4) o(g, x, 60, 1, 36, sac(M.goTam, -0.12));
    o(g, 48, 76, 2, 2, M.vang); // tay nắm
    elip(g, 44, 64, 3, 3, sac(M.goTam, -0.2)); d(g, 44, 63, M.vang); // lỗ cửa tròn
    // cửa sổ (sáng vàng, khung lệch)
    o(g, 62, 52, 18, 16, "#2a1d24"); o(g, 64, 54, 14, 12, M.vang); o(g, 70, 54, 2, 12, "#2a1d24"); o(g, 64, 59, 14, 2, "#2a1d24");
    o(g, 64, 54, 6, 5, sac(M.vang, 0.12));
    // thùng gỗ, chổi dựa tường
    o(g, 12, 80, 14, 16, sac(M.go, 0.05)); o(g, 12, 85, 14, 2, sac(M.go, -0.2)); o(g, 12, 91, 14, 2, sac(M.go, -0.2));
    o(g, 28, 62, 2, 34, "#8a6a3a"); o(g, 25, 86, 8, 10, M.rom);
  });
}

function caiBien() {
  return vat(34, 48, (g) => {
    o(g, 15, 6, 4, 42, M.goTam); o(g, 15, 6, 1, 42, sac(M.goTam, 0.1));
    // tấm trên chỉ phải: Tiệm (chai thuốc)
    o(g, 4, 6, 26, 11, M.go); o(g, 30, 8, 2, 7, M.go); o(g, 32, 10, 2, 3, M.go);
    o(g, 4, 6, 26, 2, sac(M.go, 0.12));
    elip(g, 13, 12, 3, 3, "#c8d8e8"); elip(g, 13, 13, 2, 2, M.hong); o(g, 12, 7, 2, 2, "#c8d8e8"); // chai
    o(g, 19, 10, 8, 1, M.vang); o(g, 19, 13, 6, 1, M.vang);
    // tấm dưới chỉ trái: Bản đồ (cuộn giấy)
    o(g, 2, 22, 28, 11, sac(M.go, -0.05)); o(g, 0, 24, 2, 7, sac(M.go, -0.05));
    o(g, 2, 22, 28, 2, sac(M.go, 0.08));
    o(g, 16, 25, 10, 6, M.giay); o(g, 16, 25, 1, 6, sac(M.giay, -0.2)); o(g, 25, 25, 1, 6, sac(M.giay, -0.2));
    d(g, 19, 27, M.hong); d(g, 21, 28, M.hong); d(g, 23, 27, M.hong); // đường đi chấm đỏ
    o(g, 6, 26, 7, 1, M.vang); o(g, 6, 29, 5, 1, M.vang);
  });
}

function oDat(uot) {
  return vat(OW, OH, (g) => {
    const c = uot ? M.datUot : M.dat;
    o(g, 0, 0, OW, OH, c);
    for (let y = 1; y < OH; y += 3) o(g, 1, y, OW - 2, 1, sac(c, -0.08));
    for (let y = 2; y < OH; y += 3) for (let x = 2; x < OW - 2; x += 4) d(g, x + (y & 1) * 2, y, sac(c, 0.1));
  });
}
function mam(f) {
  return vat(7, 6, (g) => {
    o(g, 3, 2, 1, 4, M.la);
    o(g, 0 + f, 1, 3, 2, M.la); o(g, 4, 0 + f, 3, 2, sac(M.la, 0.08));
  });
}

let nen = null, hinh = {};
function veNen() {
  const [c, x] = khung(W, H);
  // trời chạng vạng
  dai(x, 0, 0, W, 78, ["#1e1530", "#2b1d3a", "#3b2a58", "#55366a", "#7a4466", "#a0566a"]);
  const r = taoNgauNhien(7);
  for (let i = 0; i < 40; i++) d(x, r.so(0, W), r.so(0, 40), r() < 0.3 ? "#f7e8b0" : "#8a7aa8");
  for (let yy = -10; yy <= 10; yy++) for (let xx = -10; xx <= 10; xx++) { // trăng khuyết
    if (xx * xx + yy * yy <= 100 && (xx - 5) ** 2 + (yy + 2) ** 2 > 72) d(x, 262 + xx, 24 + yy, xx < -6 ? "#d8c890" : "#f2e6b0");
  }
  // rặng cây xa
  for (let i = 0; i < W; i += 1) {
    const h = 14 + Math.round(6 * Math.sin(i * 0.11) + 4 * Math.sin(i * 0.37 + 1));
    o(x, i, 78 - h, 1, h, "#2a2540");
  }
  for (let i = 0; i < W; i += 1) {
    const h = 8 + Math.round(4 * Math.sin(i * 0.19 + 2) + 3 * Math.sin(i * 0.5));
    o(x, i, 82 - h, 1, h, "#2e3a3a");
  }
  // đất cỏ rêu
  dai(x, 0, 76, W, 104, [sac(M.reu, -0.08), M.reu, sac(M.reu, -0.03)]);
  for (let i = 0; i < 260; i++) { const xx = r.so(0, W), yy = r.so(80, H); d(x, xx, yy, r() < 0.5 ? sac(M.reu, 0.1) : sac(M.reu, -0.12)); d(x, xx, yy - 1, sac(M.reu, 0.06)); }
  // lối đi đất từ cửa chòi
  for (let y = 116; y < H; y++) {
    const cx = 56 + Math.round((y - 116) * 0.55), n = 9 + Math.round((y - 116) * 0.1);
    o(x, cx - n, y, n * 2, 1, (y >> 2) & 1 ? "#6a4e38" : "#62482f");
  }
  // đầm lầy góc phải dưới
  for (let y = 128; y < H; y++) {
    const n = Math.round(70 * Math.sqrt(Math.max(0, 1 - ((y - 180) / 52) ** 2)));
    o(x, 320 - n - 6, y, n + 6, 1, y < 132 ? sac(M.dam, -0.1) : M.dam);
  }
  ca(x, 270, 150, 40, 2, M.dam, sac(M.dam, 0.08));
  elip(x, 268, 160, 6, 2, M.la); elip(x, 298, 142, 5, 2, sac(M.la, -0.08)); d(x, 268, 158, M.hong);
  // cỏ lau mép đầm
  for (let i = 0; i < 12; i++) { const xx = 248 + i * 5 + (i % 3); o(x, xx, 120 + (i % 4), 1, 12, sac(M.reu, 0.12)); o(x, xx, 118 + (i % 4), 1, 3, "#8a5a3a"); }
  // hàng rào sau luống
  for (let i = 0; i < 6; i++) dan(x, vat(3, 14, (g) => { o(g, 0, 0, 3, 14, "#8a6a4a"); o(g, 0, 0, 1, 14, "#a08060"); }), 112 + i * 17, 96);
  o(x, 112, 100, 88, 2, "#7a5a3a"); o(x, 112, 106, 88, 2, "#6a4a30");
  // luống đất 3×3
  const kho = oDat(false), uot = oDat(true);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) dan(x, (i + j) % 3 === 1 ? uot : kho, OX + i * (OW + GAP), OY + j * (OH + GAP));
  // chòi
  dan(x, choi(), 6, 26);
  // biển chỉ đường
  dan(x, caiBien(), 270, 76);
  return c;
}

export default {
  id: "vuon",
  phuThuy: { x: 82, y: 110, kieu: "dung" },
  ve(g, t) {
    if (!nen) { nen = veNen(); hinh.mam = [mam(0), mam(1)]; }
    g.drawImage(nen, 0, 0);
    // khói ống khói
    for (let i = 0; i < 5; i++) {
      const p = ((t / 2600 + i / 5) % 1), yy = 26 - p * 30, xx = 75 + Math.sin(p * 6 + i) * 3 + p * 8;
      const r = 2 + Math.round(p * 3);
      g.globalAlpha = 0.55 * (1 - p); elip(g, xx | 0, yy | 0, r, r, "#8a7a98"); g.globalAlpha = 1;
    }
    // ánh đèn cửa sổ chập chờn
    if (Math.sin(t / 180) + Math.sin(t / 77) > 1.2) o(g, 70, 81, 14, 12, "rgba(255,180,80,.25)");
    // mầm cây đung đưa ở vài ô
    const f = Math.floor(t / 700) % 2;
    [[0, 0], [2, 0], [1, 1], [0, 2]].forEach(([i, j], k) => dan(g, hinh.mam[(f + k) % 2], OX + i * (OW + GAP) + 8, OY + j * (OH + GAP) + 3));
    // bù nhìn
    dan(g, buNhin(Math.floor(t / 900) % 2), 212, 84);
    // gợn nước đầm
    for (let i = 0; i < 3; i++) {
      const p = ((t / 2200 + i / 3) % 1), n = 2 + Math.round(p * 8);
      g.globalAlpha = 1 - p; o(g, 286 - n + i * 6, 164 - i * 9, n * 2, 1, "#6fb0a8"); g.globalAlpha = 1;
    }
    // đom đóm
    for (let i = 0; i < 6; i++) {
      const xx = 150 + 140 * Math.sin(t / 4000 + i * 1.7) * 0.5 + i * 18, yy = 90 + 14 * Math.sin(t / 1300 + i * 2.3);
      if (Math.sin(t / 300 + i * 3) > -0.2) d(g, xx, yy, "#e8f07a");
    }
  },
  diem: [
    { khoa: "vat.cua-cho", x: 40, y: 84, w: 22, h: 40, toi: "lo" },
    { khoa: "vat.bien-tiem", x: 272, y: 80, w: 32, h: 14, toi: "tiem" },
    { khoa: "vat.bien-ban-do", x: 270, y: 96, w: 32, h: 14, toi: "ban-do", muiTen: false },
    { khoa: "vat.o-dat", x: OX, y: OY, w: OW * 3 + GAP * 2, h: OH * 3 + GAP * 2, bao: "bao.dot-1" },
    { khoa: "vat.bu-nhin", x: 212, y: 84, w: 22, h: 40, noi: "noi.bu-nhin" },
  ],
};
