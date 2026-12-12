// Cảnh Lò: trong chòi, Nồi Đất Nung Cũ trên bếp lửa.
import { M, W, H, o, d, elip, ca, dai, vat, dan, sac, khung } from "../ve.js";
import { qua, chai } from "../hinh.js";
import { taoNgauNhien } from "../ngau-nhien.js";

const NX = 176, NY = 128; // tâm nồi

function noi() {
  const dn = "#a8583a";
  return vat(48, 34, (g) => {
    elip(g, 24, 18, 23, 15, dn);
    elip(g, 20, 14, 16, 9, sac(dn, 0.08));
    elip(g, 14, 12, 5, 3, sac(dn, 0.18));
    for (let y = 22; y < 34; y++) o(g, 6 + (y - 22), y, 36 - (y - 22) * 2, 1, sac(dn, -0.14));
    // vết nứt
    d(g, 34, 12, M.vien); d(g, 35, 13, M.vien); d(g, 35, 14, M.vien); d(g, 36, 15, M.vien); d(g, 35, 16, M.vien);
    d(g, 10, 20, sac(dn, -0.3)); d(g, 11, 21, sac(dn, -0.3)); d(g, 11, 22, sac(dn, -0.3));
    // miệng nồi
    elip(g, 24, 4, 20, 4, sac(dn, -0.05)); elip(g, 24, 4, 17, 3, "#2a1a1a");
    o(g, 4, 3, 3, 3, sac(dn, -0.2)); o(g, 41, 3, 3, 3, sac(dn, -0.2)); // quai
  });
}
function bep() {
  return vat(64, 14, (g) => {
    for (let i = 0; i < 8; i++) { const c = i % 2 ? M.da2 : sac(M.da2, -0.08); elip(g, 4 + i * 8, 8, 4, 5, c); d(g, 3 + i * 8, 5, sac(M.da2, 0.15)); }
  });
}
function cua() {
  return vat(36, 68, (g) => {
    o(g, 0, 0, 36, 68, M.goTam);
    o(g, 4, 4, 28, 64, "#3e5a40"); // nhìn ra vườn
    dai(g, 4, 4, 28, 26, ["#2b1d3a", "#55366a", "#a0566a"]);
    o(g, 4, 30, 28, 38, M.reu); ca(g, 4, 30, 28, 2, M.reu, sac(M.reu, -0.1));
    o(g, 10, 22, 4, 10, "#2a2540"); o(g, 22, 18, 5, 14, "#2a2540");
    // cánh cửa mở hé
    o(g, 26, 4, 8, 64, sac(M.goTam, 0.06)); o(g, 26, 4, 2, 64, sac(M.goTam, -0.1)); o(g, 28, 36, 2, 2, M.vang);
  });
}
function rem() {
  return vat(34, 66, (g) => {
    o(g, 0, 0, 34, 4, M.goTam);
    for (let x = 0; x < 34; x++) { const c = (x >> 2) % 2 ? M.co : sac(M.co, -0.1); o(g, x, 4, 1, 62 - (x % 4 === 0 ? 2 : 0), c); }
    o(g, 2, 20, 30, 3, M.vang); // dải
    // biển chai thuốc treo trên rèm
    o(g, 11, 30, 12, 14, M.go); elip(g, 17, 39, 3, 3, "#c8d8e8"); elip(g, 17, 40, 2, 2, M.hong); o(g, 16, 33, 2, 3, "#c8d8e8");
  });
}

let nen = null, hinh = {};
function veNen() {
  const [c, x] = khung(W, H);
  // tường ván tối
  for (let i = 0; i < W; i++) {
    const tam = Math.floor(i / 12);
    o(x, i, 0, 1, 124, tam % 2 ? "#3a2430" : "#41293a");
    if (i % 12 === 0) o(x, i, 0, 1, 124, "#2a1824");
  }
  const r = taoNgauNhien(3);
  for (let i = 0; i < 60; i++) d(x, r.so(0, W), r.so(0, 120), "#4c3246"); // vân gỗ
  o(x, 0, 0, W, 8, "#2a1824"); // xà nhà
  o(x, 0, 118, W, 6, "#2a1824");
  // sàn ván
  for (let y = 124; y < H; y++) o(x, 0, y, W, 1, (y >> 3) % 2 ? "#5a3a2c" : "#523426");
  for (let y = 124; y < H; y += 8) o(x, 0, y, W, 1, "#3e2820");
  // cửa sổ có trăng
  dan(x, vat(30, 26, (g) => {
    o(g, 0, 0, 30, 26, "#2a1824"); dai(g, 2, 2, 26, 22, ["#1e1530", "#2b1d3a", "#3b2a58"]);
    elip(g, 20, 9, 4, 4, "#f2e6b0"); d(g, 6, 6, "#f7e8b0"); d(g, 12, 16, "#8a7aa8");
    o(g, 14, 2, 2, 22, "#2a1824"); o(g, 2, 12, 26, 2, "#2a1824");
  }), 112, 22);
  // kệ nguyên liệu
  for (let k = 0; k < 2; k++) o(x, 206, 40 + k * 26, 76, 4, M.go), o(x, 206, 44 + k * 26, 76, 2, sac(M.go, -0.2));
  const mau = [M.hong, M.la, M.vang, "#5ab0d0", M.lua, "#a070d0", M.la, M.hong, "#5ab0d0"];
  mau.forEach((m, i) => dan(x, chai(m, i % 2), 210 + i * 8, 30 + (i % 2)));
  for (let i = 0; i < 5; i++) dan(x, vat(10, 10, (g) => { elip(g, 5, 5, 5, 5, ["#8a6a4a", "#6a8a4a", "#7a5a7a", "#8a5a3a", "#5a6a8a"][i]); o(g, 2, 0, 6, 2, M.giay); }), 210 + i * 14, 56);
  // bó thảo mộc treo trần
  for (let i = 0; i < 6; i++) { const xx = 40 + i * 26; o(x, xx, 8, 1, 6 + (i % 3) * 2, M.giay); dan(x, vat(6, 9, (g) => { o(g, 1, 0, 4, 9, i % 2 ? M.la : M.reu); d(g, 0, 7, M.hong); }), xx - 3, 14 + (i % 3) * 2); }
  // sào cho quạ
  o(x, 82, 76, 26, 2, M.go); o(x, 94, 78, 2, 46, M.goTam);
  // cửa ra vườn bên trái, rèm sang tiệm bên phải
  dan(x, cua(), 10, 56);
  dan(x, rem(), 282, 58);
  // bếp đá
  dan(x, bep(), NX - 32, NY + 18);
  return c;
}

export default {
  id: "lo",
  phuThuy: { x: 112, y: 110, kieu: "khuay" },
  ve(g, t) {
    if (!nen) { nen = veNen(); hinh.noi = noi(); }
    g.drawImage(nen, 0, 0);
    // ánh lửa hắt lên tường
    const s = 0.12 + 0.05 * Math.sin(t / 120) + 0.03 * Math.sin(t / 47);
    for (let k = 0; k < 4; k++) { g.globalAlpha = s * 0.45; elip(g, NX, NY + 6, 90 - k * 18, 60 - k * 12, k < 2 ? M.lua : M.vang); }
    g.globalAlpha = 1;
    // lửa dưới nồi
    for (let i = 0; i < 7; i++) {
      const h = 6 + Math.round(4 * Math.abs(Math.sin(t / 110 + i * 1.3)));
      const xx = NX - 21 + i * 7;
      o(g, xx, NY + 22 - h, 4, h, M.lua); o(g, xx + 1, NY + 22 - h + 3, 2, h - 3, M.vang);
    }
    dan(g, hinh.noi, NX - 24, NY - 16);
    // nước thuốc sủi
    elip(g, NX, NY - 12, 16, 2, "#4a9a5a");
    for (let i = 0; i < 4; i++) { const p = (t / 900 + i / 4) % 1; if (p < 0.6) elip(g, NX - 10 + i * 7, NY - 13, p < 0.3 ? 1 : 2, 1, "#8adc7a"); }
    // hơi bốc lên
    for (let i = 0; i < 6; i++) {
      const p = (t / 2400 + i / 6) % 1, yy = NY - 16 - p * 50, xx = NX - 6 + Math.sin(p * 5 + i) * 6 + (i % 3) * 4;
      g.globalAlpha = 0.35 * (1 - p); elip(g, xx | 0, yy | 0, 1 + Math.round(p * 3), 1 + Math.round(p * 2), "#b8e0c0"); g.globalAlpha = 1;
    }
    // quạ trên sào
    dan(g, qua(Math.floor(t / 1600) % 4 === 0 ? 1 : 0), 86, 62);
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 10, y: 56, w: 36, h: 68, toi: "vuon" },
    { khoa: "vat.cua-tiem", x: 282, y: 58, w: 34, h: 66, toi: "tiem" },
    { khoa: "vat.noi", x: NX - 26, y: NY - 18, w: 52, h: 40, bao: "bao.thu-no", no: true },
    { khoa: "vat.ke", x: 206, y: 26, w: 76, h: 46, bao: "bao.dot-1" },
    { khoa: "vat.qua", x: 84, y: 58, w: 22, h: 18, noi: "noi.qua" },
  ],
};
