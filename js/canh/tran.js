// Cảnh Sân trận (Đợt 2): lưới 5 hàng × 9 cột vẽ đè lên bãi cỏ. Quân ta xếp ở 3 cột trái, địch đi từ phải sang theo đợt.
// Luật trận nằm ở tran-may.js; cảnh này chỉ vẽ và nhận bấm. Thẻ quân, điểm triệu hồi, nút Bắt đầu vẽ trên dải trời phía trên.
import { font } from "../phong-chu.js";
import { veHinh, veTrang, boHinh, nen as anhNen } from "../hinh.js";
import { phat } from "../am-thanh.js";
import { giuVi } from "../hieu-ung.js";
import { NHOM_ICON } from "../hinh-vat.js";
import { t as chu } from "../chu.js";
import { QUAN, DICH, THU_TU_QUAN, DIEM, NEM, THU_TU_SKILL, THUOC_TRAN, VUNG_TRAN, locDich, DOI_HINH, CHIEU, CHIEU_CUOI, NO, hinhQuan, locQuan, CONG_HUONG, PHA, COMBO } from "../tran-du-lieu.js";
import { doiHinh as doiDu, heSoQuan, saoTH } from "../trieu-hoi.js";
import { dangDi } from "../di-lam.js";
// Đợt 8.1: thuộc hạ đang đi làm không vào trận được: đội trận tự bỏ con đó (báo một dòng lúc xếp quân)
const doiHinh = () => doiDu().filter((l) => !dangDi(l));
const vangDoi = () => doiDu().slice(0, DOI_HINH).filter(dangDi);
import { themKNTH } from "../th-cap.js";
import { CAP_TH } from "../th-du-lieu.js";
import * as TM from "../tran-may.js";
import { dsTran, tranKe, hatMoi, thang, thua, tuiMang, loaiMang, truThuoc, tranVoTan, thangVoTan, tangVoTan } from "../chiem.js";
import { tranNoiLoan, depLoan, dangNoiLoan } from "../noi-loan.js";
import { moThoai, moKetTruyen } from "../truyen.js";
import { tranBan, thangBan, thanhDanh, maKetQua } from "../thanh-ban.js";
import * as NT from "../noi-tran.js";
import { khiaTran } from "../nhan-vat-phu.js";
import { taiPhuThuy } from "../phu-thuy.js";
import { moKetQua, moChonThuoc } from "../bang-tran.js";
import { ptTran, quanToiDa, skTran } from "../phu-thuy-cap.js";
import { bao } from "../viec-ngay.js";
import { oTrenSan, tamDanh, laHoi, dongTam } from "../tam-danh.js";

export const LUOI = { x: 250, y: 222, cot: 9, hang: 5, ow: 133, oh: 120 };
const { x: LX, y: LY, ow: OW, oh: OH, cot: C, hang: R } = LUOI;
const Q = "quan", D = "dich", IC = "tran-icon";
const VIEN = "#1c1426", VANG = "#f2c94c", TIM = "#3b2a58";

// cỡ vẽ: mỗi loại một hệ số, tính từ chiều cao dáng đứng trên tờ gốc
const CAO_GOC = { bu: 243, nhay: 187, qua: 231, "tap-su": 182, "nem-sach": 179, "dan-quan": 161, "truong-lang": 226, "khien-sen": 173, "phap-su-suong": 175, "y-si-dia": 172, "dam-truong": 268,
  "linh-gai": 167, "cung-doc": 179, "thay-bao-tu": 157, "lam-chu": 267,
  "linh-lo-ren": 187, "tho-mo-bom": 188, "phap-su-than": 166, "quan-doc": 230,
  "thuy-binh-bang": 184, "linh-lao-moc": 166, "phap-su-bao-tuyet": 161, "do-doc-floe": 236,
  "hiep-si": 156, "tin-do-dem": 136, "lang-kinh": 131, "truong-lao": 142, solenne: 211,
  // Đợt 3: tờ N/O/P
  "ma-choi": 132, "nam-lun": 139, "ech-suong": 143, "doi-no": 166, "khong-dau": 169, "buon-ran": 182, "co-bang": 182, "chuong-gio": 196, "nen-thanh": 203,
  "hoang-hau-tro": 210, "re-co-thu": 195, "thuy-than": 185, "thien-su": 195, "bong-khong-ten": 210,
  // Đợt 7: tờ AE/AF/AG (12 thuộc hạ mới)
  "am-tra": 159, "sau-but": 136, "sua-den": 140, "goi-om": 145, "meo-den": 137, "cung-thu": 176, "tien-ca": 197, guong: 182, "bia-mo": 167,
  "rong-cam-do": 203, "ba-dong": 218, "ky-lan": 252 };
const coQuan = (l) => QUAN[l].cao / CAO_GOC[hinhQuan(l)];
const HINH_QUAN = [...new Set(THU_TU_QUAN.map(hinhQuan))];
// hình địch: loại chưa có tờ thì mượn hình loại khác (hinhTam), nhuộm bằng locDich
const hinhDich = (l) => DICH[l].hinhTam || l;
const coDich = (l) => DICH[l].cao / CAO_GOC[hinhDich(l)];
const HINH_DICH = [...new Set(Object.keys(DICH).map(hinhDich))];

// thẻ quân trên dải trời: một thẻ cho mỗi thuộc hạ trong đội hình (tối đa DOI_HINH), lấy lúc nạp trận
const O_THE = Array.from({ length: DOI_HINH }, (_, i) => ({ x: 214 + i * 118, y: 12, w: 110, h: 196 }));
const dsThe = () => (cur?.doi || []).map((loai, i) => ({ loai, ...O_THE[i] }));
const NUT = { x: 1316, y: 40, w: 196, h: 96 };
// ô thuốc và ô skill ở góc dưới trái, dưới chân phù thủy
const O_THUOC = [0, 1, 2].map((i) => ({ i, x: 10 + i * 79, y: 700, w: 72, h: 74 }));
const O_SK = THU_TU_SKILL.map((id, i) => ({ id, x: 10 + i * 79, y: 782, w: 72, h: 74 }));
// Đợt 7 phiên 1: dải chiêu cuối ở mép phải (ngoài lưới, không đè ô nào): chân dung thuộc hạ đầy nộ, bấm là tung
const O_CC = Array.from({ length: 5 }, (_, i) => ({ x: 1450, y: 226 + i * 118, w: 82, h: 110 }));
const dsCC = () => (cur ? TM.dsSanCC(cur.s).slice(0, O_CC.length).map((q, i) => ({ q, ...O_CC[i] })) : []);
const CC = "chieu-cuoi", DS_CC = Object.keys(CHIEU_CUOI);
const MAU_HE = { lua: "224,96,48", moc: "92,170,70", nuoc: "70,150,220", sang: "236,200,90", toi: "130,70,200" };
// Đợt 7 phiên 2: huy hiệu cộng hưởng hệ trên hàng rào, dưới điểm triệu hồi (mỗi hệ đang có trên sân một ô; sáng khi đủ bậc)
const THU_TU_HE = ["lua", "moc", "nuoc", "sang", "toi"];
const O_CH = (i) => ({ x: 822 + i * 94, y: 152, w: 88, h: 50 });
const dsCH = () => {
  if (!cur) return [];
  const dem = {};
  for (const q of cur.s.quan) if (!q.chet) (dem[q.he] ||= new Set()).add(q.loai);
  return THU_TU_HE.filter((he) => dem[he]).map((he, i) => ({ he, n: dem[he].size, bac: cur.s.ch?.[he] || 0, ...O_CH(i) }));
};
const motaCH = (he, bac) => {
  const v = CONG_HUONG[he][Math.max(0, bac - 1)];
  return chu("ch." + he).replace("{n}", he === "moc" ? v : Math.round(v * 100));
};
let chTruoc = {}, baoCH = null; // bậc cộng hưởng khung trước; baoCH = { he, bac, bd } dòng báo vừa bật cộng hưởng
let catCanh = null; // { loai, he, bd } cắt cảnh chiêu cuối đang chạy (performance.now lúc bắt đầu)
let daCatCanh = new Set(); // loại thuộc hạ đã có cắt cảnh đầy đủ trong trận này (Clair chốt 18/12: chỉ lần đầu mỗi con)
let tenNho = []; // lần tung sau: tên chiêu nhỏ nổi trên đầu con đó, trận không dừng { loai, hang, cot, bd }
const daDay = new WeakSet(); // quân đã kêu "đầy nộ" (kêu một lần mỗi lần đầy)

let cur = null; // { vung, i, s, ketQua }
let chon = null; // loại quân đang cầm để đặt
let chonX = null; // { k: "thuoc" | "sk", id } đang cầm để ném / dùng
let toc = 1, lucTruoc = 0, ctx = null;
let ptPhep = -9, ptDau = -9, ptNem = -9;
let dungDen = 0; // dừng hình tới lúc này (performance.now)
let tocNho = 1; // tốc độ x1/x2 người chơi chọn: giữ qua các trận (chỉ trong lần mở game này, không ghi vào ván)

// ---------- tiếng + rung màn theo việc vừa xảy ra trong trận ----------
// Máy trận ghi việc vào s.hieu / s.dan / s.quan / s.dich; mỗi khung xem cái nào mới thì kêu (mỗi việc kêu một lần).
const daNghe = new WeakSet(), daNga = new WeakSet(), danhCu = new WeakMap();
const RUNG = { // loại hiệu ứng -> [tiếng, độ rung, dừng hình ms]
  vo: ["bi-bat", 7, 0], set: ["trung-to", 12, 60], bom: ["no", 14, 60], "giai-doan": ["trum", 16, 90],
  "gai-dam": ["trung-to", 8, 0], "dung-nham": ["trung-to", 8, 0], "dong-hang": ["trung-to", 8, 0], song: ["trung-to", 6, 0],
  "hoi-sinh": ["quy", 0, 0], chan: ["chan", 0, 0], "don-to": ["trung-to", 9, 0], pha: ["trum", 16, 140], combo: ["sao", 0, 0], "noi-dien": ["trum", 6, 0], "goi-tap-su": ["tha", 0, 0],
  te: ["chan", 0, 0], gach: ["trung-to", 10, 80], chuoc: ["quy", 0, 0], "goi-hon": ["quy", 0, 0], bia: ["chan", 0, 0], "phan-guong": ["chan", 0, 0],
};
function rungMan(manh, ms, dung = 0) {
  if (manh) ctx?.rung(manh, ms);
  if (dung) dungDen = Math.max(dungDen, performance.now() + dung);
}
function nghe(s, bay) {
  for (const h of s.hieu) {
    if (daNghe.has(h)) continue;
    daNghe.add(h);
    if (h.loai === "trung") {
      const to = h.khac > 1 || h.x < 0; // đánh khắc hệ, hay phù thủy bị đánh
      phat(to ? "trung-to" : "trung");
      if (h.x < 0) rungMan(6, 180);
      else if (h.so >= 80) rungMan(4, 160);
    } else if (h.loai === "hoi" || h.loai === "hoi-dich") phat("hoi");
    else if (h.loai.startsWith("sk-")) { phat("skill"); rungMan(9, 260, 60); }
    else if (h.loai === "cc") { if (h.dich || !catCanh) { phat("trum"); rungMan(12, 360, 60); } } // chiêu cuối phe ta: tiếng nổ lúc cắt cảnh xong
    else if (h.loai === "cc-bao") phat("bi-bat");
    else if (RUNG[h.loai]) { const [ti, r, d] = RUNG[h.loai]; phat(ti); rungMan(r, 240, d); }
  }
  // đạn mới bay ra: tiếng bắn xa (đạn phù thủy cũng vậy)
  const hangBan = new Set();
  for (const b of s.dan) if (!daNghe.has(b)) { daNghe.add(b); phat("ban-xa"); hangBan.add(b.hang); }
  // quân vừa đặt, quân/địch vừa đánh gần, vừa ngã; trùm vừa ra sân
  for (const [ds, laQuan] of [[s.quan, true], [s.dich, false]]) for (const u of ds) {
    if (!daNghe.has(u)) {
      daNghe.add(u); danhCu.set(u, u.danh);
      if (laQuan) { phat("tha"); if (!u.hon) NT.tha(u, bay, !!catCanh); }
      else if (DICH[u.loai]?.trum) { phat("trum"); rungMan(10, 400); }
      continue;
    }
    if (u.chet) { if (!daNga.has(u)) { daNga.add(u); phat("nga"); if (laQuan && !u.hon) NT.nga(u, bay, !!catCanh); } continue; }
    if (u.danh !== danhCu.get(u)) {
      danhCu.set(u, u.danh);
      if (!hangBan.has(u.hang) && !(laQuan && QUAN[u.loai]?.vai === "ho-tro")) phat("danh-gan");
    }
  }
  NT.xemCap(s, bay, !!catCanh); // cặp đôi cãi nhau (một lần mỗi trận)
  // thuộc hạ vừa đầy nộ: kêu một tiếng
  for (const q of s.quan) {
    if (TM.coTheCC(s, q)) { if (!daDay.has(q)) { daDay.add(q); phat("sao"); } }
    else daDay.delete(q);
  }
  // lọ thuốc vừa ném
  for (const l of s.bayLo) if (!daNghe.has(l)) { daNghe.add(l); phat("nem"); }
}

// bảng chọn trận gọi: nạp trận mới ngay (kể cả khi đang đứng ở Sân trận)
export function chonTran(vung, i) { nap(vung, i); }
function nap(vung = cur?.vung || "vung-1", i = tranKe(vung)) {
  const doi = doiHinh().slice(0, DOI_HINH), hs = Object.fromEntries(doi.map((l) => [l, heSoQuan(l)]));
  // Tháp Vô Tận: i = số tầng, trận dựng theo tầng
  // Tháp Vô Tận: i = số tầng, trận dựng theo tầng; i = "noi-loan": trận dẹp loạn của vùng (vùng đã hết loạn thì về trận thường)
  if (i === "noi-loan" && !dangNoiLoan(vung)) i = tranKe(vung);
  if (vung === "ban" && !thanhDanh()) vung = "vung-1", i = tranKe(vung);
  const tran = vung === "ban" ? tranBan(thanhDanh()) : vung === "vo-tan" ? tranVoTan(i) : i === "noi-loan" ? tranNoiLoan(vung) : dsTran(vung)[i];
  if (vung === "ban") taiPhuThuy(thanhDanh().hinh);
  const sao = Object.fromEntries(doi.map((l) => [l, saoTH(l)]));
  cur = { vung, i, doi, vang: vangDoi(), s: TM.taoTran(tran, hatMoi(), tuiMang(), { pt: ptTran(), quanToiDa: quanToiDa(), sk: skTran(), hs, sao }) };
  chon = null; chonX = null; vuaDat = null; reO = null; ptPhep = ptDau = ptNem = -9; toc = tocNho; catCanh = null; daCatCanh = new Set(); tenNho = []; chTruoc = {}; baoCH = null;
  NT.moiTran();
  khiaTran(); // 9.2: Cô Ngải chen câu khịa (cứ 4 trận một lần)
}
export const tranDang = () => cur;
// tên trận: Tháp Vô Tận ghi số tầng
const tenTran = (t) => (t.id === "ban" ? chu(t.cuaTa ? "ban.tran-ta" : "ban.tran").replace("{ten}", t.ten || chu("ban.vo-danh")) : t.id === "vo-tan" ? chu("tran.vo-tan").replace("{n}", t.tang) : t.id === "noi-loan" ? chu("nl.tran").replace("{vung}", chu("vat." + t.vung)) : chu("tran." + t.id));

const xO = (cot) => LX + cot * OW;
const chanY = (hang) => LY + hang * OH + OH - 12;
const dauQuan = NT.dinhDau(xO, chanY);

function veO(g, t) {
  const s = cur.s, coChon = chon && (s.pha === "xep" || s.pha === "danh");
  const nhamX = chonX && s.pha === "danh";
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const x = xO(i), y = LY + j * OH;
    let mau = i < 3 ? "rgba(107,63,160,0.20)" : (i + j) % 2 ? "rgba(28,20,38,0.10)" : "rgba(28,20,38,0.02)";
    if (coChon && i < 3 && !TM.quanTai(s, j, i)) mau = `rgba(242,201,76,${0.18 + 0.12 * Math.sin(t / 200)})`;
    if (nhamX) mau = `rgba(${chonX.k === "sk" ? "224,118,58" : "160,110,240"},${0.10 + 0.06 * Math.sin(t / 200)})`;
    g.fillStyle = mau; g.fillRect(x + 3, y + 3, OW - 6, OH - 6);
    g.strokeStyle = "rgba(28,20,38,0.28)"; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, OW - 6, OH - 6);
  }
  // tầm đánh (19/12): lúc xếp quân thì quân đã đặt hiện tầm mờ; vừa đặt thì tầm sáng rõ ~2,5 giây; cầm thẻ + trỏ chuột thì xem trước
  if (s.pha === "xep") for (const q of s.quan) if (!q.chet && !(vuaDat && vuaDat.hang === q.hang && vuaDat.cot === q.cot)) veTam(g, q.loai, q.hang, q.cot, 0.6);
  if (vuaDat) {
    const p = (t - vuaDat.luc) / 2500;
    if (p >= 1 || !s.quan.some((q) => !q.chet && q.loai === vuaDat.loai && q.hang === vuaDat.hang && q.cot === vuaDat.cot)) vuaDat = null;
    else veTam(g, vuaDat.loai, vuaDat.hang, vuaDat.cot, s.pha === "xep" ? 1 : 1 - p * p);
  }
  if (coChon && reO && reO[1] < 3 && !TM.quanTai(s, reO[0], reO[1])) veTam(g, chon, reO[0], reO[1], 0.85);
  g.strokeStyle = "rgba(242,201,76,0.8)"; g.lineWidth = 4; g.setLineDash([14, 12]);
  g.beginPath(); g.moveTo(xO(3), LY); g.lineTo(xO(3), LY + R * OH); g.stroke(); g.setLineDash([]);
}

let vuaDat = null; // quân vừa đặt: { loai, hang, cot, luc } để tô tầm đánh
let reO = null; // ô chuột đang trỏ (máy tính có chuột): [hàng, cột]
function veTam(g, loai, hang, cot, a) {
  const tm = tamDanh(loai);
  if (!tm || a <= 0) return;
  const mau = laHoi(tm) ? "106,208,122" : "224,118,58";
  g.save();
  for (const [h, c] of oTrenSan(loai, hang, cot, R, C)) {
    const x = xO(c), y = LY + h * OH;
    g.fillStyle = `rgba(${mau},${0.30 * a})`; g.fillRect(x + 3, y + 3, OW - 6, OH - 6);
    g.strokeStyle = `rgba(${mau},${0.85 * a})`; g.lineWidth = 4; g.strokeRect(x + 7, y + 7, OW - 14, OH - 14);
  }
  g.restore();
}

function thanhMau(g, x, y, w, p, mau = "#e0503a") {
  g.fillStyle = VIEN; g.fillRect(x - w / 2 - 3, y - 3, w + 6, 14);
  g.fillStyle = "#3a2e44"; g.fillRect(x - w / 2, y, w, 8);
  g.fillStyle = mau; g.fillRect(x - w / 2, y, w * Math.max(0, p), 8);
}
function huy(g, he, x, y, s = 0.15) { if (he) veHinh(g, IC, "he-" + he, x, y, s); }

function chu1(g, s, x, y, co = 30, mau = "#f2e6c8", canh = "left") {
  g.font = font(co); g.textAlign = canh; g.textBaseline = "alphabetic";
  g.lineWidth = 6; g.strokeStyle = VIEN; g.lineJoin = "round"; g.strokeText(s, x, y);
  g.fillStyle = mau; g.fillText(s, x, y);
}

// địch của thành bạn: thuộc hạ (md.quan) hay phù thủy (md.pt) vẽ bằng hình phe ta, lật sang trái
const KHUNG_PT = { danh: "cast", dau: "hurt", nga: "hurt", di1: "idle1", di2: "idle2" };
function veLinh(g, s, u, laQuan) {
  const st = s.t;
  const x = laQuan ? xO(u.cot + 0.5) : xO(u.x), y = chanY(u.hang);
  const loai = u.loai, md = laQuan ? null : DICH[loai];
  if (!laQuan && !md) return; // địch thành bạn mà bảng Thành bạn bè vừa đăng ký lại sang thành khác: khung sau vẽ lại
  const lq = laQuan ? loai : md.quan; // loại thuộc hạ để lấy hình (phe ta, hoặc thuộc hạ thành bạn)
  const lat = !laQuan && !!(md.quan || md.pt);
  const co = md?.pt ? 1 : lq ? coQuan(lq) : coDich(loai), nhom = md?.pt ? "phu-thuy/" + md.pt : lq ? Q : D;
  const ten = lq ? hinhQuan(lq) : hinhDich(loai);
  const loc = lq ? locQuan(lq) : locDich(loai), tam = loc !== "none";
  const khung = (d) => (md?.pt ? KHUNG_PT[d] : lq && !laQuan && (d === "di1" || d === "di2") ? `${ten}-${d === "di1" ? "dung1" : "dung2"}` : `${ten}-${d}`);
  let dang;
  if (u.chet) {
    const p = (st - u.chetLuc) / 1.2;
    if (p >= 1) return;
    g.save(); g.globalAlpha = Math.max(0, 1 - p * 1.6); if (tam) g.filter = loc;
    veHinh(g, nhom, khung("nga"), x, y, co, lat);
    g.restore();
    veKhoi(g, x, y - 40, p, u.id);
    return;
  }
  if (st - u.danh < 0.3) dang = "danh";
  else if (st - u.dau < 0.18) dang = "dau";
  else if (laQuan) dang = Math.floor((st + u.id * 0.37) / 0.55) % 2 ? "dung2" : "dung1";
  else dang = u.di ? (Math.floor((st + u.id * 0.21) / 0.3) % 2 ? "di2" : "di1") : "di1";
  // trùm cuối: quỳ lúc đổi giai đoạn; giai đoạn 2 chỉ có một dáng (rung khi đánh, loé khi đau)
  let lech = 0, loeDau = false;
  if (!laQuan && DICH[loai].giaiDoan) {
    if (st < u.quyDen) dang = "quy";
    else if (u.gd2) {
      if (dang === "danh") lech = -14 * Math.sin(((st - u.danh) / 0.3) * Math.PI);
      loeDau = dang === "dau"; dang = "gd2";
      // vầng tím xoáy dưới chân
      g.save(); g.globalAlpha = 0.45; g.strokeStyle = "#b060ff"; g.lineWidth = 6;
      g.beginPath(); g.ellipse(x, y - 8, 90, 24, 0, st * 4, st * 4 + 4.2); g.stroke(); g.restore();
    }
  }
  const dien = !laQuan && u.dien; // Lính Lò Rèn nổi điên: đỏ rực, quầng lửa dưới chân
  if (dien) {
    g.save(); g.globalAlpha = 0.35 + 0.2 * Math.abs(Math.sin(st * 7)); g.fillStyle = "#ff5a1a";
    g.beginPath(); g.ellipse(x, y - 6, 52, 16, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const hon = laQuan && u.hon; // hồn Bà Đồng gọi về: mờ, tím, lơ lửng
  if (hon) { g.save(); g.globalAlpha = 0.6 + 0.15 * Math.sin(st * 6); g.translate(0, -10 - 6 * Math.sin(st * 3)); g.filter = "grayscale(0.6) brightness(1.3) hue-rotate(230deg)"; }
  if (tam || dien || loeDau) { g.save(); g.filter = loeDau ? "brightness(1.8)" : dien ? "sepia(0.4) saturate(2) hue-rotate(-20deg) brightness(1.1)" : loc; }
  if (lat && md.quan) {
    // thuộc hạ thành bạn: vòng đỏ dưới chân cho dễ nhận là phe địch
    g.save(); g.globalAlpha = 0.5; g.strokeStyle = "#e0503a"; g.lineWidth = 5;
    g.beginPath(); g.ellipse(x, y - 4, 40, 11, 0, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  // trúng đòn: giật lùi vài điểm ảnh (quân ta lùi trái, địch lùi phải) rồi về chỗ
  const sauDau = st - u.dau, giat = sauDau >= 0 && sauDau < 0.16 ? (laQuan ? -1 : 1) * 12 * (1 - sauDau / 0.16) : 0;
  const tenKhung = laQuan ? `${ten}-${dang}` : khung(dang);
  // đầy nộ: viền vàng sáng nhấp nháy quanh dáng (Clair thấy vòng dưới chân kì)
  const sang = laQuan && TM.coTheCC(s, u);
  if (sang) { g.save(); g.shadowColor = "#ffd75a"; g.shadowBlur = 22 + 16 * Math.abs(Math.sin(st * 5)); veHinh(g, nhom, tenKhung, x + lech + giat, y, co, lat); }
  veHinh(g, nhom, tenKhung, x + lech + giat, y, co, lat);
  if (sang) { veHinh(g, nhom, tenKhung, x + lech + giat, y, co, lat); g.restore(); }
  if (tam || dien || loeDau) g.restore();
  if (hon) g.restore();
  // chớp trắng ~80 ms
  if (sauDau >= 0 && sauDau < 0.08) veTrang(g, nhom, tenKhung, x + lech + giat, y, co, lat, 0.85 * (1 - sauDau / 0.08));
  // vừa đặt quân: vòng bụi toả dưới chân
  if (laQuan && st - u.dat < 0.35 && st >= u.dat) {
    const q = (st - u.dat) / 0.35;
    g.save(); g.globalAlpha = 0.7 * (1 - q); g.strokeStyle = "#f2e6c8"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(x, y - 4, 30 + q * 50, 9 + q * 14, 0, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  const cao = laQuan ? QUAN[loai].cao : DICH[loai].cao;
  if (laQuan && s.pha === "danh") veNo(g, s, u, x, y, cao);
  if (u.mau < u.mauMax) thanhMau(g, x, y - cao - 10, laQuan ? 70 : DICH[loai].trum ? 140 : 70, u.mau / u.mauMax, laQuan ? "#5ad06a" : "#e0503a");
  huy(g, u.he, x + (laQuan ? -44 : 40), y - cao + 6, 0.15);
  veTrangThai(g, s, u, laQuan, x, y, cao);
}

function veDan(g, b) {
  if (b.phe === "pt") return veHinh(g, IC, "lap-lanh", xO(b.x), LY + b.y * OH + OH - 70, 0.5);
  if (b.loai === "phep-dich") return veHinh(g, IC, "lap-lanh", xO(b.x), chanY(b.hang) - 35, 0.5);
  // đạn thuộc hạ thành bạn bay sang trái: lật hình quanh chỗ đạn
  if (b.lat) { const x = xO(b.x); g.save(); g.translate(2 * x, 0); g.scale(-1, 1); veDan(g, { ...b, lat: false }); g.restore(); return; }
  const y = chanY(b.hang) - 55;
  if (b.loai === "cau-lua") veHinh(g, IC, "cau-lua", xO(b.x), y + (b.to ? 40 : 20), b.to ? 0.8 : 0.45);
  else if (b.loai === "xu") {
    // Dơi Nợ ném đồng xu vàng xoay
    const x = xO(b.x), w = Math.abs(Math.cos(b.x * 5)) * 14 + 3;
    g.fillStyle = VANG; g.strokeStyle = VIEN; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y + 4, w, 15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#b8862a"; g.fillRect(x - 1.5, y - 4, 3, 16);
  } else if (b.loai === "bang") {
    // Cô Băng: mảnh băng nhọn
    const x = xO(b.x);
    g.fillStyle = "#cfefff"; g.strokeStyle = VIEN; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + 30, y + 4); g.lineTo(x - 6, y - 8); g.lineTo(x - 22, y + 4); g.lineTo(x - 6, y + 16); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(x - 6, y, 18, 3);
  } else if (b.loai === "trang-khuyet") {
    // Bóng Không Tên: trăng khuyết tím đen
    const x = xO(b.x);
    g.fillStyle = "#4a2a6e"; g.strokeStyle = VIEN; g.lineWidth = 4;
    g.beginPath(); g.arc(x, y + 4, 26, -1.25, 1.25); g.arc(x - 14, y + 4, 22, 1.05, -1.05, true); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(190,140,255,0.8)"; g.lineWidth = 2; g.beginPath(); g.arc(x, y + 4, 21, -0.9, 0.9); g.stroke();
  }
  else if (b.loai === "ten-doc") {
    // Cung Thủ Dây Leo: mũi tên gỗ, đầu nhỏ giọt độc xanh
    const x = xO(b.x);
    g.strokeStyle = VIEN; g.lineWidth = 8; g.lineCap = "round";
    g.beginPath(); g.moveTo(x - 4, y + 6); g.lineTo(x + 46, y + 6); g.stroke();
    g.strokeStyle = "#8a6a3a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 4, y + 6); g.lineTo(x + 46, y + 6); g.stroke();
    g.fillStyle = "#7ad04a"; g.strokeStyle = VIEN; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x - 16, y + 6); g.lineTo(x, y - 4); g.lineTo(x, y + 16); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#5a8a2a"; g.beginPath(); g.moveTo(x + 40, y + 6); g.lineTo(x + 54, y - 4); g.lineTo(x + 50, y + 6); g.lineTo(x + 54, y + 16); g.closePath(); g.fill();
  }
  else if (b.loai === "lao") {
    // Lính Lao Móc: mũi lao băng dài, đuôi dây thừng
    const x = xO(b.x);
    g.strokeStyle = "#8a6a3a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 40, y + 6); g.quadraticCurveTo(x + 70, y + 14, x + 100, y + 4); g.stroke();
    g.fillStyle = "#9a7a4a"; g.strokeStyle = VIEN; g.lineWidth = 3; g.fillRect(x - 6, y + 2, 48, 8); g.strokeRect(x - 6, y + 2, 48, 8);
    g.fillStyle = "#cdf2ff"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 30, y + 6); g.lineTo(x - 6, y - 8); g.lineTo(x - 10, y + 6); g.lineTo(x - 6, y + 20); g.closePath(); g.fill(); g.stroke();
  }
  else if (b.loai === "than") {
    // Pháp Sư Than: cục than đỏ rực, đuôi lửa
    const x = xO(b.x), a = b.x * 9;
    g.fillStyle = "rgba(255,150,40,0.75)";
    for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(x + k * 12, y + 6 + Math.sin(a + k) * 3, 10 - k * 2, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#3a2a2a"; g.strokeStyle = VIEN; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 16, y + 4); g.lineTo(x - 6, y - 10); g.lineTo(x + 12, y - 6); g.lineTo(x + 16, y + 10); g.lineTo(x - 4, y + 18); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#ff9a2a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 8, y + 2); g.lineTo(x + 2, y + 6); g.lineTo(x + 8, y - 2); g.stroke();
  }
  else if (b.loai === "suong") {
    // đạn sương: xoáy xanh nhạt
    const x = xO(b.x), a = b.x * 4;
    g.strokeStyle = "rgba(190,235,240,0.85)"; g.lineWidth = 6; g.lineCap = "round";
    for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(x, y + 6, 16 - k * 7, a + k * 2, a + k * 2 + 4.2); g.stroke(); }
  }
  else if (b.loai === "nguyen") {
    // Tín Đồ Bóng Đêm: cầu nguyền tím, đầu lâu nhỏ, đuôi khói
    const x = xO(b.x), a = b.x * 8;
    g.fillStyle = "rgba(150,70,220,0.55)";
    for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(x + k * 13, y + 6 + Math.sin(a + k) * 4, 12 - k * 3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#7a3ac8"; g.strokeStyle = VIEN; g.lineWidth = 4; g.beginPath(); g.arc(x, y + 6, 17, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#f0e6ff"; g.beginPath(); g.arc(x - 2, y + 3, 8, 0, Math.PI * 2); g.fill(); g.fillRect(x - 7, y + 7, 10, 6);
    g.fillStyle = VIEN; g.fillRect(x - 6, y + 1, 3, 3); g.fillRect(x, y + 1, 3, 3);
  }
  else if (b.loai === "cau-vong") {
    // Pháp Sư Lăng Kính: tinh thể màu theo hệ của phát bắn, vệt cầu vồng
    const x = xO(b.x), mau = { lua: "#ff8a4a", moc: "#7ad04a", nuoc: "#5ab8f0" }[b.he] || "#f0e0ff";
    ["#ff6a6a", "#ffd04a", "#7ad04a", "#5ab8f0"].forEach((c, k) => { g.fillStyle = c; g.globalAlpha = 0.6; g.fillRect(x + 14, y - 2 + k * 4, 46 - k * 6, 4); });
    g.globalAlpha = 1; g.fillStyle = mau; g.strokeStyle = VIEN; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 22, y + 6); g.lineTo(x - 2, y - 10); g.lineTo(x + 16, y + 6); g.lineTo(x - 2, y + 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.moveTo(x - 12, y + 4); g.lineTo(x - 2, y - 4); g.lineTo(x + 2, y + 4); g.closePath(); g.fill();
  }
  else if (b.loai === "but-chi") {
    // Sâu Bút Chì: cây bút chì vàng bay ngang, ngòi nhọn phía trước
    const x = xO(b.x);
    g.fillStyle = "#f2c94c"; g.strokeStyle = VIEN; g.lineWidth = 4;
    g.fillRect(x - 40, y - 2, 40, 14); g.strokeRect(x - 40, y - 2, 40, 14);
    g.fillStyle = "#e8b08a"; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 20, y + 5); g.lineTo(x, y + 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = VIEN; g.beginPath(); g.moveTo(x + 13, y + 2); g.lineTo(x + 20, y + 5); g.lineTo(x + 13, y + 8); g.closePath(); g.fill();
    g.fillStyle = "#e07a8a"; g.fillRect(x - 50, y - 2, 10, 14); g.strokeRect(x - 50, y - 2, 10, 14);
  } else if (b.loai === "hat") {
    // Cung Thủ Hướng Dương: hạt hướng dương sọc đen trắng
    const x = xO(b.x);
    g.fillStyle = "rgba(255,220,120,0.6)"; g.fillRect(x - 40, y + 3, 30, 4);
    g.fillStyle = "#3a2e2a"; g.strokeStyle = VIEN; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y + 5, 18, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "#e8dcc8"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 12, y + 5); g.lineTo(x + 12, y + 5); g.stroke();
  } else if (b.loai === "tia-sang") {
    // Gương Tự Luyến: tia sáng vàng trắng
    const x = xO(b.x);
    g.save(); g.shadowColor = "#fff3b8"; g.shadowBlur = 16;
    g.fillStyle = "rgba(255,240,170,0.9)"; g.beginPath(); g.moveTo(x + 26, y + 5); g.lineTo(x - 50, y - 6); g.lineTo(x - 50, y + 16); g.closePath(); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x + 18, y + 5, 8, 0, Math.PI * 2); g.fill(); g.restore();
  }
  else veHinh(g, IC, "sach-bay", xO(b.x), y + 20, 0.4, true);
}

// số nảy: bật to rồi co về, vọt lên rồi rơi xuống, mờ dần cuối đời. nhan = chữ nhỏ phía trên (vd "Khắc!")
function soNay(g, chuSo, x, y, p, het, co, mau, hat = 0, nhan = null) {
  const q = p / het;
  const phong = q < 0.1 ? 0.5 + (q / 0.1) * 0.9 : q < 0.22 ? 1.4 - ((q - 0.1) / 0.12) * 0.4 : 1;
  const lech = (((hat * 997) % 1) - 0.5) * 50; // mỗi số lệch ngang một chút cho đỡ chồng nhau
  const dy = -(220 * q - 200 * q * q) * 1.1; // lên rồi xuống
  g.save(); g.globalAlpha = q > 0.65 ? (1 - q) / 0.35 : 1;
  g.translate(x + lech * q, y + dy); g.scale(phong, phong);
  g.font = font(co); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = Math.max(7, co * 0.2); g.strokeStyle = VIEN; g.strokeText(chuSo, 0, 0);
  g.fillStyle = mau; g.fillText(chuSo, 0, 0);
  if (nhan) {
    g.font = font(co * 0.45); g.lineWidth = 6; g.strokeText(nhan, 0, -co * 0.72);
    g.fillStyle = "#fff3c0"; g.fillText(nhan, 0, -co * 0.72);
  }
  g.restore();
}
// quân ngã: mấy cụm khói xám toả ra rồi tan
function veKhoi(g, x, y, p, id) {
  if (p > 0.7) return;
  const q = p / 0.7;
  g.save(); g.globalAlpha = 0.75 * (1 - q);
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9 + id, r = 18 + q * 70 * (0.7 + (k % 3) * 0.2);
    const cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r * 0.55 - q * 40, rr = 16 + q * 26 * (1 + (k % 2) * 0.4);
    g.fillStyle = k % 2 ? "#cfc6d8" : "#a89eb8"; g.strokeStyle = VIEN; g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();
}

function veHieu(g, s) {
  for (const h of s.hieu) {
    const p = (s.t - h.luc), x = xO(h.x), y = h.x < 0 ? 560 : chanY(h.hang);
    if (h.nhai) { g.save(); g.filter = "brightness(0.55) saturate(1.6) hue-rotate(230deg)"; veHieu1(g, s, h, p, x, y); g.restore(); continue; }
    veHieu1(g, s, h, p, x, y);
  }
}
function veHieu1(g, s, h, p, x, y) {
  {
    if (h.loai === "cc") veCC(g, s, h, p, x, y);
    else if (h.loai === "cc-bao" && p < NO.bao) {
      // thuộc hạ thành bạn sắp tung chiêu cuối: vòng đỏ nhấp nháy + chữ báo
      g.save(); g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(p * 14)); g.strokeStyle = "#ff5a4a"; g.lineWidth = 7;
      g.beginPath(); g.ellipse(x, y - 4, 56, 16, 0, 0, Math.PI * 2); g.stroke();
      chu1(g, chu("tran.cc-bao"), x, y - 170, 24, "#ff9a8a", "center"); g.restore();
    } else if ((h.loai === "cui-chao" || h.loai === "ngap") && p < 1) {
      g.save(); g.globalAlpha = 1 - p; chu1(g, chu(h.loai === "ngap" ? "tran.ngap" : "tran.xin-phep"), x, y - 160 - p * 20, 26, "#f2e6c8", "center"); g.restore();
    } else if (h.loai === "trung") {
      if (p < 0.2) veHinh(g, IC, "trung-don", x, y - 40, 0.42 * (h.khac > 1 ? 1.3 : 1));
      if (p < 0.9) {
        const manh = h.khac > 1, yeu = h.khac < 1;
        soNay(g, "-" + h.so, x + 10, y - 105, p, 0.9, manh ? 60 : yeu ? 32 : 44, manh ? VANG : yeu ? "#a898c0" : "#ff8a78", h.luc, manh ? chu("tran.khac") : null);
      }
    } else if (h.loai === "hoi-dich" && p < 0.8) {
      if (h.so) soNay(g, "+" + h.so, x, y - 150, p, 0.8, 34, "#7fe0a0", h.luc);
      // y sĩ đỉa hồi máu địch: giọt nước xanh bay lên + số
      g.save(); g.globalAlpha = 1 - p / 0.8;
      g.fillStyle = "#7fd8e0"; g.strokeStyle = VIEN; g.lineWidth = 3;
      for (let k = -1; k <= 1; k++) { const yy = y - 60 - p * 50 - Math.abs(k) * 12; g.beginPath(); g.arc(x + k * 20, yy, 8, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.restore();
    } else if (h.loai === "song" && p < 0.8) {
      // sóng trùm đầm: dải nước tràn ngang hàng từ chỗ trúng về phía phù thủy
      const top = LY + h.hang * OH, q = p / 0.8, x0 = x + OW * 0.6, dai = (x0 - LX) * Math.min(1, q * 1.6);
      g.save(); g.globalAlpha = 0.7 * (1 - q);
      g.fillStyle = "#3f8f9a"; g.fillRect(x0 - dai, top + OH * 0.45, dai, OH * 0.5);
      g.strokeStyle = "#cfeff2"; g.lineWidth = 5; g.beginPath();
      for (let k = 0; k <= 12; k++) { const xx = x0 - (dai * k) / 12; g.lineTo(xx, top + OH * 0.45 + Math.sin(k * 1.3 + p * 12) * 8); }
      g.stroke(); g.restore();
    } else if (h.loai === "vung" && p < 0.6) {
      // đánh vùng: vòng loé màu hệ phủ 3 hàng trước mặt
      const q = p / 0.6, mau = { lua: "240,120,60", moc: "120,200,90", nuoc: "90,170,230", sang: "250,220,120", toi: "170,90,220" }[h.he] || "240,230,200";
      g.save(); g.globalAlpha = 0.5 * (1 - q);
      g.fillStyle = `rgb(${mau})`;
      g.beginPath(); g.ellipse(x, y - OH * 0.4, (h.tam / 2) * OW * (0.6 + q * 0.5), OH * 1.3 * (0.6 + q * 0.5), 0, 0, Math.PI * 2); g.fill();
      g.restore();
    } else if (h.loai === "no" && p < 0.9) {
      // Dơi Nợ đòi được nợ: +xu vàng bay lên
      g.save(); g.globalAlpha = 1 - p / 0.9; chu1(g, chu("tran.no-xu").replace("{n}", h.so || CHIEU["doi-no"].xu), x, y - 130 - p * 40, 24, VANG, "center"); g.restore();
    } else if (h.loai === "no-mat" && p < 0.9) {
      // Dơi Nợ thành bạn đòi mất điểm triệu hồi
      g.save(); g.globalAlpha = 1 - p / 0.9; chu1(g, chu("tran.no-mat"), x, y - 130 - p * 40, 24, "#ff9a8a", "center"); g.restore();
    } else if (h.loai === "pt-sk" && p < 1.3) {
      // phù thủy trùm thành bạn hô tên skill
      g.save(); g.globalAlpha = Math.min(1, (1.3 - p) * 2); chu1(g, chu("sk." + h.sk) + "!", x, y - 230 - p * 15, 28, "#e0b0ff", "center"); g.restore();
    } else if (h.loai === "ngu-bu" && p < 1) {
      g.save(); g.globalAlpha = 1 - p; chu1(g, chu("tran.ngu-bu"), x, y - 140 - p * 20, 22, "#bfe8ee", "center"); g.restore();
    } else if (h.loai === "hoi-sinh" && p < 1.2) {
      // Thiên Sứ kéo dậy: cột sáng vàng
      const q = p / 1.2;
      g.save(); g.globalAlpha = 0.7 * (1 - q);
      const gr = g.createLinearGradient(0, y - 260, 0, y);
      gr.addColorStop(0, "rgba(255,240,170,0)"); gr.addColorStop(1, "rgba(255,230,140,1)");
      g.fillStyle = gr; g.fillRect(x - 40, y - 260, 80, 260);
      g.restore();
      g.save(); g.globalAlpha = 1 - q; chu1(g, chu("tran.hoi-sinh"), x, y - 170 - p * 20, 24, VANG, "center"); g.restore();
    } else if (h.loai === "re" && p < 0.6) {
      // Rễ Cổ Thụ: rễ trồi lên ở 3 hàng trước mặt
      g.save(); g.globalAlpha = 1 - p / 0.6; g.strokeStyle = "#6b4a24"; g.lineWidth = 9; g.lineCap = "round";
      if (h.lat) { g.translate(2 * x, 0); g.scale(-1, 1); } // rễ của thành bạn mọc sang trái
      for (let k = -1; k <= 1; k++) {
        if (h.hang + k < 0 || h.hang + k >= R) continue;
        const yy = chanY(h.hang + k) - 4;
        g.beginPath(); g.moveTo(x - 50, yy); g.quadraticCurveTo(x - 10, yy - 50 * (1 - p), x + 30, yy - 10); g.stroke();
        g.beginPath(); g.moveTo(x - 10, yy); g.quadraticCurveTo(x + 20, yy - 40 * (1 - p), x + 50, yy - 4); g.stroke();
      }
      g.restore();
    } else if (h.loai === "phan" && p < 0.5) {
      // Không Đầu phản đòn: tia lửa cam
      g.save(); g.globalAlpha = 1 - p / 0.5; g.strokeStyle = "#f09040"; g.lineWidth = 5;
      for (let k = 0; k < 5; k++) { const a = -0.8 + k * 0.4; g.beginPath(); g.moveTo(x + Math.cos(a) * 12, y - 70 + Math.sin(a) * 12); g.lineTo(x + Math.cos(a) * (30 + p * 60), y - 70 + Math.sin(a) * (30 + p * 60)); g.stroke(); }
      g.restore();
    } else if (h.loai === "ht-ma-choi" && p < 0.5) {
      // Ma Chổi quét: vệt cong vàng quanh 3×3
      g.save(); g.globalAlpha = 1 - p / 0.5; g.strokeStyle = "#ffe9a0"; g.lineWidth = 7;
      g.beginPath(); g.arc(x, y - 60, OW * 0.9, Math.PI * (0.9 + p * 2), Math.PI * (1.6 + p * 2)); g.stroke(); g.restore();
    } else if (h.loai === "ht-chuong-gio" && p < 0.8) {
      // Chuông Gió hát: vòng âm thanh + nốt nhạc
      g.save(); g.globalAlpha = 1 - p / 0.8; g.strokeStyle = "#cfe8ff"; g.lineWidth = 4;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, y - 60, 30 + k * 40 + p * 60, 0, Math.PI * 2); g.stroke(); }
      chu1(g, "♪", x + 40 + p * 30, y - 120 - p * 40, 30, "#cfe8ff", "center"); chu1(g, "♫", x - 50, y - 100 - p * 50, 26, "#cfe8ff", "center");
      g.restore();
    } else if ((h.loai === "ht-thuy-than" || h.loai === "ht-thien-su") && p < 0.9) {
      // hồi cả đội: Thủy Thần mưa giọt nước, Thiên Sứ ánh vàng phủ 3 cột quân ta
      // (phía địch thành bạn: phủ 6 cột bên phải)
      const nuoc = h.loai === "ht-thuy-than", q = p / 0.9, x0 = h.dich ? xO(3) : LX, w = (h.dich ? 6 : 3) * OW;
      g.save(); g.globalAlpha = 0.35 * (1 - q); g.fillStyle = nuoc ? "#7fd8f0" : "#ffe9a0";
      g.fillRect(x0, LY, w, R * OH); g.restore();
      g.save(); g.globalAlpha = 1 - q; g.fillStyle = nuoc ? "#a8ecff" : "#fff2c0"; g.strokeStyle = VIEN; g.lineWidth = 2;
      for (let k = 0; k < 12; k++) { const xx = x0 + ((k * 97) % w), yy = LY + ((k * 61) % (R * OH)) + q * 60; g.beginPath(); g.arc(xx, yy, nuoc ? 6 : 4, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.restore();
    } else if (h.loai === "te" && p < 0.5) {
      // Sứa Đèn Ngủ chích tê: tia điện xanh
      g.save(); g.globalAlpha = 1 - p / 0.5; g.strokeStyle = "#8fe0ff"; g.lineWidth = 4;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 20 + k * 20, y - 120); g.lineTo(x - 10 + k * 20, y - 95); g.lineTo(x - 22 + k * 20, y - 80); g.lineTo(x - 8 + k * 20, y - 55); g.stroke(); }
      g.restore();
    } else if (h.loai === "gach" && p < 1) {
      // Sâu Bút Chì gạch tên: vạch tím chéo + chữ
      g.save(); g.globalAlpha = 1 - p; g.strokeStyle = "#5a2a7a"; g.lineWidth = 10; g.lineCap = "round";
      g.beginPath(); g.moveTo(x - 60, y - 140); g.lineTo(x - 60 + 120 * Math.min(1, p * 5), y - 140 + 100 * Math.min(1, p * 5)); g.stroke();
      chu1(g, chu("tran.gach"), x, y - 170 - p * 20, 28, "#e0b0ff", "center"); g.restore();
    } else if ((h.loai === "chuoc" || h.loai === "goi-hon") && p < 1.2) {
      // Rồng chuộc người / Bà Đồng gọi hồn: chữ bay lên
      g.save(); g.globalAlpha = 1 - p / 1.2; chu1(g, chu("tran." + h.loai), x, y - 170 - p * 20, 24, h.loai === "chuoc" ? VANG : "#d8b0ff", "center"); g.restore();
    } else if (h.loai === "phan-guong" && p < 0.5) {
      g.save(); g.globalAlpha = 1 - p / 0.5; chu1(g, "✦", x + 10, y - 90, 40, "#fff3b8", "center"); g.restore();
    } else if (h.loai === "ht-am-tra" && p < 0.8) {
      // Ấm Trà phun hơi: mấy cụm khói trắng toả ra ô kề
      g.save(); g.globalAlpha = 0.7 * (1 - p / 0.8); g.fillStyle = "#f4ece4";
      for (let k = 0; k < 6; k++) { const a = k * 1.05; g.beginPath(); g.arc(x + Math.cos(a) * (30 + p * 90), y - 60 + Math.sin(a) * (20 + p * 50), 16 - p * 8, 0, Math.PI * 2); g.fill(); }
      g.restore();
    } else if (h.loai === "nhai" && p < 0.6) {
      g.save(); g.globalAlpha = 1 - p / 0.6; chu1(g, chu("tran.nhai"), x, y - 150 - p * 20, 22, "#c8a0ff", "center"); g.restore();
    } else if (h.loai === "hoi" && p < 0.8) {
      if (p < 0.7) { g.save(); g.globalAlpha = 1 - p / 0.7; veHinh(g, IC, "lap-lanh", x, y - 50 - p * 40, 0.55); g.restore(); }
      if (h.so) soNay(g, "+" + h.so, x, y - 130, p, 0.8, 38, "#7fe0a0", h.luc);
    } else if (h.loai === "vo" && p < 0.7) {
      // lọ vỡ: vùng 3×3 loé màu, mảnh chai bắn
      const ta = THUOC_TRAN[h.thuoc].phe === "ta";
      g.fillStyle = ta ? `rgba(120,220,140,${0.3 * (1 - p / 0.7)})` : `rgba(200,110,240,${0.3 * (1 - p / 0.7)})`;
      const c0 = Math.max(0, Math.floor(h.x) - 1), c1 = Math.min(C - 1, Math.floor(h.x) + 1), r0 = Math.max(0, h.hang - 1), r1 = Math.min(R - 1, h.hang + 1);
      g.fillRect(xO(c0), LY + r0 * OH, (c1 - c0 + 1) * OW, (r1 - r0 + 1) * OH);
      veHinh(g, IC, p < 0.2 ? "vo-lo1" : "vo-lo2", x, y - 6, 0.7);
    } else if (h.loai === "set" && p < 0.45) {
      // Sấm Đóng Chai: tia sét vàng gãy khúc từ trên trời xuống đầu địch
      g.save(); g.globalAlpha = 1 - p / 0.45; g.lineJoin = "round";
      const pts = [[x - 20, y - 330], [x + 18, y - 240], [x - 14, y - 200], [x + 16, y - 120], [x - 6, y - 70], [x, y - 30]];
      for (const [w, mau] of [[18, VIEN], [9, "#f2c94c"], [3, "#fff8d0"]]) {
        g.strokeStyle = mau; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
      }
      g.restore();
    } else if (h.loai === "chan" && p < 0.4) {
      veHinh(g, IC, "khien-bong", x, y + 4, 0.6);
    } else if (h.loai === "truot" && p < 0.9) {
      g.save(); g.globalAlpha = 1 - p / 0.9; chu1(g, chu("tran.truot"), x, y - 120 - p * 30, 26, "#f2e6c8", "center"); g.restore();
    } else if (h.loai === "sk-mua-lua" && p < 0.7) {
      for (let k = 0; k < 6; k++) {
        const q = Math.min(1, p / 0.45 + k * 0.08), dx = ((k * 53) % 3 - 1) * OW, dy = ((k * 31) % 3 - 1) * OH;
        g.save(); g.translate(x + dx - (1 - q) * 160, y + dy - 40 - (1 - q) * 300); g.rotate(0.9);
        veHinh(g, IC, "cau-lua", 0, 0, 0.5); g.restore();
      }
    } else if (h.loai === "sk-hut-mau" && p < 0.8) {
      g.strokeStyle = `rgba(200,80,230,${1 - p / 0.8})`; g.lineWidth = 8;
      g.beginPath(); g.arc(x, y - 50, 40 + p * 120, 0, Math.PI * 2); g.stroke();
    } else if (h.loai === "hut" && p < 0.8) {
      // giọt máu tím bay về phù thủy
      const q = p / 0.8; veHinh(g, IC, "lap-lanh", x + (150 - x) * q, y - 50 + (480 - y) * q, 0.4);
    } else if (h.loai === "gai-ta" && p < 0.5) {
      // Thuốc Giáp Gai: gai đâm ra phía địch vừa đánh
      g.save(); g.globalAlpha = 1 - p / 0.5; g.fillStyle = "#7a4a5a"; g.strokeStyle = VIEN; g.lineWidth = 3;
      for (let k = -1; k <= 1; k++) { const yy = y - 50 + k * 22, d = 30 * Math.min(1, p * 8); g.beginPath(); g.moveTo(x - 10, yy - 7); g.lineTo(x + d, yy); g.lineTo(x - 10, yy + 7); g.closePath(); g.fill(); g.stroke(); }
      g.restore();
    } else if (h.loai === "te-tron" && p < 0.9) {
      // Thuốc Bẫy Trơn: vũng nhớt xanh dưới chân + chữ "Té!"
      g.save(); g.globalAlpha = 0.7 * (1 - p / 0.9); g.fillStyle = "#6ab0e0"; g.strokeStyle = VIEN; g.lineWidth = 3;
      g.beginPath(); g.ellipse(x, y + 6, 56, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
      g.save(); g.globalAlpha = 1 - p / 0.9; chu1(g, chu("tran.te"), x, y - 130 - p * 24, 28, "#a8dcff", "center"); g.restore();
    } else if (h.loai === "bat-tu" && p < 0.8) {
      g.save(); g.globalAlpha = 1 - p / 0.8; chu1(g, chu("tran.bat-tu"), x, y - 150 - p * 24, 26, VANG, "center"); g.restore();
    } else if (h.loai === "gai" && p < 0.5) {
      // gai đâm ngược lại quân đánh gần
      g.save(); g.globalAlpha = 1 - p / 0.5; g.fillStyle = "#6a8a2a"; g.strokeStyle = VIEN; g.lineWidth = 3;
      for (let k = -1; k <= 1; k++) { const yy = y - 50 + k * 22, d = 26 * Math.min(1, p * 8); g.beginPath(); g.moveTo(x + 10, yy - 7); g.lineTo(x - d, yy); g.lineTo(x + 10, yy + 7); g.closePath(); g.fill(); g.stroke(); }
      g.restore();
    } else if (h.loai === "gai-dam" && p < 1) {
      // gai trồi lên khắp cột
      const len = p < 0.25 ? p / 0.25 : 1;
      g.save(); g.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
      for (let r = 0; r < R; r++) gaiMoc(g, x, chanY(r), len);
      g.restore();
    } else if (h.loai === "bao-tuyet" && p < 0.8) {
      // Pháp Sư Bão Tuyết: bông tuyết xoáy phủ 3 hàng trong tầm
      const q = p / 0.8, w = (h.tam || 2.5) * OW;
      g.save(); g.globalAlpha = 0.28 * (1 - q); g.fillStyle = "#dff4ff";
      g.fillRect(x - w / 2, y - OH * 2 + 12, w, OH * 3 - 8); g.restore();
      g.save(); g.globalAlpha = 1 - q; g.strokeStyle = "#e8f8ff"; g.lineWidth = 3;
      for (let k = 0; k < 14; k++) {
        const xx = x - w / 2 + ((k * 89) % w) - q * 60, yy = y - OH * 2 + 20 + ((k * 53) % (OH * 3 - 30)) + Math.sin(q * 6 + k) * 10;
        bongTuyet(g, xx, yy, 7 + (k % 3) * 3, q * 4 + k);
      }
      g.restore();
    } else if (h.loai === "dong" && p < 0.5) {
      // vừa bị đóng băng: mảnh băng bắn ra
      g.save(); g.globalAlpha = 1 - p / 0.5; g.fillStyle = "#cdf2ff"; g.strokeStyle = VIEN; g.lineWidth = 2;
      for (let k = 0; k < 6; k++) { const a = k * 1.05, r = 30 + p * 120; g.beginPath(); g.arc(x + Math.cos(a) * r, y - 60 + Math.sin(a) * r * 0.6, 6, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.restore();
    } else if (h.loai === "dong-hang" && p < 1) {
      // trùm Cảng Băng: sóng băng quét ngang hàng, gai băng nhọn trồi
      const len = p < 0.25 ? p / 0.25 : 1;
      g.save(); g.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
      for (let c = 0; c < 3; c++) gaiBang(g, xO(c + 0.5), y, len);
      g.restore();
    } else if (h.loai === "bang-vang" && p < 0.8) {
      // trùm Cảng Băng chém: mảnh băng văng sang ô trên và dưới
      g.save(); g.globalAlpha = 1 - p / 0.8; g.fillStyle = "#cdf2ff"; g.strokeStyle = VIEN; g.lineWidth = 3;
      for (const dy of [-OH, 0, OH]) for (let k = -2; k <= 2; k++) {
        const xx = x + k * 18, yy = y + dy - 20 - Math.sin(p * 4 + k) * 30 * (1 - p);
        g.beginPath(); g.moveTo(xx, yy - 9); g.lineTo(xx + 6, yy); g.lineTo(xx, yy + 9); g.lineTo(xx - 6, yy); g.closePath(); g.fill(); g.stroke();
      }
      g.restore();
    } else if (h.loai === "bom" && p < 0.7) {
      // Thợ Mỏ Bom nổ: quầng cam phủ ô trúng và 8 ô quanh
      const q = p / 0.7;
      g.save(); g.globalAlpha = 0.75 * (1 - q);
      g.fillStyle = "#ffb03a"; g.beginPath(); g.ellipse(x, y - OH * 0.4, OW * (0.6 + q * 1.0), OH * (0.5 + q * 0.9), 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff2b0"; g.beginPath(); g.ellipse(x, y - OH * 0.4, OW * 0.5 * (1 - q), OH * 0.4 * (1 - q), 0, 0, Math.PI * 2); g.fill();
      g.restore();
    } else if (h.loai === "noi-dien" && p < 1.2) {
      g.save(); g.globalAlpha = 1 - p / 1.2; chu1(g, chu("tran.noi-dien"), x, y - 150 - p * 20, 26, "#ff6a3a", "center"); g.restore();
    } else if (h.loai === "lua-vang" && p < 0.8) {
      // trùm Mỏ Than đập cuốc: dung nham bắn sang ô trên và dưới
      g.save(); g.globalAlpha = 1 - p / 0.8; g.fillStyle = "#ff7a1a"; g.strokeStyle = VIEN; g.lineWidth = 3;
      for (const dy of [-OH, 0, OH]) for (let k = -2; k <= 2; k++) {
        const xx = x + k * 18, yy = y + dy - 20 - Math.sin(p * 4 + k) * 30 * (1 - p);
        g.beginPath(); g.arc(xx, yy, 7, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.restore();
    } else if (h.loai === "giai-doan" && p < 1.5) {
      // trùm cuối sang giai đoạn 2: sóng tím loang + chữ to
      const q = p / 1.5;
      g.save(); g.globalAlpha = 0.6 * (1 - q); g.strokeStyle = "#b060ff"; g.lineWidth = 12;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, y - 110, 40 + (q * 3 + k) * 120, 0, Math.PI * 2); g.stroke(); }
      g.restore();
      g.save(); g.globalAlpha = Math.min(1, (1 - q) * 2); chu1(g, chu("tran.giai-doan-2"), 1010, 420, 54, "#d8a0ff", "center"); chu1(g, chu("tran.solenne-noi"), 1010, 470, 26, "#f2e6c8", "center"); g.restore();
    } else if (h.loai === "ngu-hanh" && p < 0.8) {
      // Solenne thi phép: quầng màu hệ quanh trùm
      const mau = { lua: "255,120,40", moc: "110,200,80", nuoc: "120,200,255" }[h.he];
      g.save(); g.globalAlpha = 0.6 * (1 - p / 0.8); g.fillStyle = `rgb(${mau})`;
      g.beginPath(); g.ellipse(x, y - 120, 70 + p * 80, 120 + p * 60, 0, 0, Math.PI * 2); g.fill(); g.restore();
    } else if (h.loai === "khien-ban" && p < 0.7) {
      // Hiệp Sĩ phủ khiên: vòng vàng loang
      g.save(); g.globalAlpha = 0.7 * (1 - p / 0.7); g.strokeStyle = "#ffe27a"; g.lineWidth = 6;
      g.beginPath(); g.ellipse(x, y - 50, (h.tam || 1.6) * OW * (0.4 + p), OH * 1.2 * (0.4 + p), 0, 0, Math.PI * 2); g.stroke(); g.restore();
    } else if (h.loai === "goi-tap-su" && p < 0.9) {
      g.save(); g.globalAlpha = 1 - p / 0.9; chu1(g, chu("tran.goi-tap-su"), x, y - 160 - p * 20, 22, "#f2e6a0", "center"); g.restore();
    } else if (h.loai === "hut-dich" && p < 0.6) {
      // đạn nguyền: giọt tím bay từ quân ta về người bắn
      const q = p / 0.6, x0 = xO(h.tu), y0 = chanY(h.hangTu) - 60;
      g.save(); g.globalAlpha = 1 - q; g.fillStyle = "#b070f0"; g.strokeStyle = VIEN; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const qq = Math.min(1, q + k * 0.1); g.beginPath(); g.arc(x0 + (x - x0) * qq, y0 + (y - 60 - y0) * qq - Math.sin(qq * Math.PI) * 40, 6, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.restore();
    } else if (h.loai === "ngu-sac-vang" && p < 0.8) {
      // Solenne vung gậy: đá ngũ sắc văng sang ô trên và dưới
      g.save(); g.globalAlpha = 1 - p / 0.8; g.strokeStyle = VIEN; g.lineWidth = 3;
      const mau = ["#ff7a3a", "#7ad04a", "#5ab8f0", "#ffe27a", "#9a5ae0"];
      for (const dy of [-OH, 0, OH]) for (let k = -2; k <= 2; k++) {
        const xx = x + k * 18, yy = y + dy - 20 - Math.sin(p * 4 + k) * 30 * (1 - p);
        g.fillStyle = mau[k + 2]; g.beginPath(); g.moveTo(xx, yy - 9); g.lineTo(xx + 6, yy); g.lineTo(xx, yy + 9); g.lineTo(xx - 6, yy); g.closePath(); g.fill(); g.stroke();
      }
      g.restore();
    } else if (h.loai === "pha" && p < 1.3) {
      // Phá!: vòng nổ trắng vàng + chữ to bật ra trên đầu địch
      const q = p / 1.3, to = 1 + 0.5 * Math.max(0, 1 - p / 0.15), cao = h.trum ? 210 : 120;
      g.save(); g.globalAlpha = Math.max(0, 1 - q * 1.6); g.strokeStyle = "#fff3b8"; g.lineWidth = 10;
      g.beginPath(); g.arc(x, y - cao * 0.5, 40 + q * 220, 0, Math.PI * 2); g.stroke(); g.restore();
      g.save(); g.globalAlpha = q > 0.75 ? (1 - q) / 0.25 : 1;
      chu1(g, chu("tran.pha"), x, y - cao - 70 - q * 30, Math.round(64 * to), VANG, "center");
      chu1(g, chu("tran.pha-choang").replace("{n}", PHA.choang), x, y - cao - 32 - q * 30, 24, "#f2e6c8", "center");
      g.restore();
    } else if (h.loai === "combo" && p < 1.2 && !catCanh) {
      // Combo xN: chữ to giữa sân, nảy rồi mờ
      const to = 1 + 0.4 * Math.max(0, 1 - p / 0.2);
      g.save(); g.globalAlpha = p > 0.9 ? (1.2 - p) / 0.3 : 1;
      chu1(g, chu("tran.combo").replace("{n}", h.so), 1010, 360, Math.round(58 * to), "#ffb347", "center");
      chu1(g, "+" + Math.round(COMBO.them * (h.so - 1) * 100) + "%", 1010, 404, 30, "#f2e6c8", "center");
      g.restore();
    } else if (h.loai === "bao-tu" && p < 0.9) {
      g.save(); g.globalAlpha = 1 - p / 0.9;
      veHinh(g, IC, "may-doc", x, y - 10, 0.6 + p * 0.3);
      g.restore();
    }
  }
}

// một bụi gai nhọn trồi lên từ đất (len 0–1)
function gaiMoc(g, x, y, len) {
  g.fillStyle = "#4a6a22"; g.strokeStyle = VIEN; g.lineWidth = 4; g.lineJoin = "round";
  for (const [dx, h] of [[-34, 60], [-12, 92], [12, 78], [34, 56]]) {
    const hh = h * len;
    g.beginPath(); g.moveTo(x + dx - 12, y); g.lineTo(x + dx, y - hh); g.lineTo(x + dx + 12, y); g.closePath(); g.fill(); g.stroke();
  }
}
// báo trước gai trồi: cột nhấp nháy đỏ + mũi gai nhú
function veBaoGai(g, s) {
  for (const k of s.gaiDam) {
    const con = k.den - s.t, a = 0.18 + 0.14 * Math.abs(Math.sin(s.t * 10));
    g.fillStyle = `rgba(200,40,40,${a})`; g.fillRect(xO(k.cot) + 4, LY + 4, OW - 8, OH * R - 8);
    for (let r = 0; r < R; r++) gaiMoc(g, xO(k.cot + 0.5), chanY(r) + 4, 0.18 + 0.1 * (1 - con));
  }
}
// bông tuyết sáu cánh (nét đã đặt strokeStyle sẵn)
function bongTuyet(g, x, y, r, a) {
  g.beginPath();
  for (let k = 0; k < 3; k++) { const c = a + (k * Math.PI) / 3; g.moveTo(x - Math.cos(c) * r, y - Math.sin(c) * r); g.lineTo(x + Math.cos(c) * r, y + Math.sin(c) * r); }
  g.stroke();
}
// một cụm gai băng trồi lên (len 0–1)
function gaiBang(g, x, y, len) {
  g.fillStyle = "#bfeaff"; g.strokeStyle = VIEN; g.lineWidth = 4; g.lineJoin = "round";
  for (const [dx, h] of [[-38, 50], [-14, 86], [10, 70], [34, 54]]) {
    const hh = h * len;
    g.beginPath(); g.moveTo(x + dx - 13, y); g.lineTo(x + dx - 2, y - hh); g.lineTo(x + dx + 13, y); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.7)";
  for (const [dx, h] of [[-14, 86], [10, 70]]) { g.beginPath(); g.moveTo(x + dx - 4, y - 8); g.lineTo(x + dx - 2, y - h * len + 10); g.lineTo(x + dx + 2, y - 8); g.closePath(); g.fill(); }
}
// báo trước băng trùm vùng 5: hàng nhấp nháy xanh băng, mầm gai băng nhú
function veBaoBang(g, s) {
  for (const k of s.dongHang) {
    const top = LY + k.hang * OH, con = k.den - s.t;
    g.fillStyle = `rgba(150,220,255,${0.18 + 0.16 * Math.abs(Math.sin(s.t * 10))})`; g.fillRect(LX + 4, top + 4, OW * 3 - 8, OH - 8);
    for (let c = 0; c < 3; c++) gaiBang(g, xO(c + 0.5), chanY(k.hang) + 4, 0.15 + 0.1 * (1 - con / 1.6));
  }
}
// phù thủy trùm thành bạn sắp giáng skill: ô 3×3 nhấp nháy màu skill + icon skill lơ lửng
function veBaoSkDich(g, s) {
  for (const k of s.skDich) {
    if (s.t < k.den - 2) continue;
    const mau = { "mua-lua": "255,110,40", "xieng-gai": "110,170,60", "hut-mau": "190,80,230" }[k.id];
    const c0 = Math.max(0, k.cot - 1), c1 = Math.min(C - 1, k.cot + 1), r0 = Math.max(0, k.hang - 1), r1 = Math.min(R - 1, k.hang + 1);
    g.fillStyle = `rgba(${mau},${0.16 + 0.16 * Math.abs(Math.sin(s.t * 10))})`;
    g.fillRect(xO(c0) + 4, LY + r0 * OH + 4, (c1 - c0 + 1) * OW - 8, (r1 - r0 + 1) * OH - 8);
    g.save(); g.globalAlpha = 0.85; if (k.nhai) g.filter = "brightness(0.55) saturate(1.6) hue-rotate(230deg)";
    veHinh(g, IC, "sk-" + k.id, xO(k.cot + 0.5), LY + k.hang * OH + OH * 0.5 + Math.sin(s.t * 6) * 6, 0.32); g.restore();
  }
}
// dung nham trùm vùng 4: lúc báo trước thì hàng nhấp nháy cam, đổ xuống thì thành vũng sôi trên 3 cột của ta
function veDungNham(g, s) {
  for (const k of s.dungNham) {
    const top = LY + k.hang * OH, w = OW * 3;
    if (s.t < k.den) {
      g.fillStyle = `rgba(255,120,30,${0.16 + 0.16 * Math.abs(Math.sin(s.t * 10))})`; g.fillRect(LX + 4, top + 4, w - 8, OH - 8);
      continue;
    }
    if (!k.bat || s.t >= k.het) continue;
    const con = k.het - s.t, a = Math.min(1, (s.t - k.den) * 5, con * 2);
    g.save(); g.globalAlpha = 0.75 * a;
    const gr = g.createLinearGradient(0, top + OH * 0.35, 0, top + OH);
    gr.addColorStop(0, "#ffb02a"); gr.addColorStop(1, "#c8321a");
    g.fillStyle = gr; g.strokeStyle = VIEN; g.lineWidth = 4;
    g.beginPath(); g.moveTo(LX + 6, top + OH - 6);
    for (let i = 0; i <= 24; i++) { const xx = LX + 6 + ((w - 12) * i) / 24; g.lineTo(xx, top + OH * 0.45 + Math.sin(i * 1.4 + s.t * 5) * 6); }
    g.lineTo(LX + w - 6, top + OH - 6); g.closePath(); g.fill(); g.stroke();
    // bọt sôi
    g.fillStyle = "#ffe08a";
    for (let i = 0; i < 6; i++) { const ph = (s.t * 1.3 + i * 0.37) % 1; g.globalAlpha = a * (1 - ph); g.beginPath(); g.arc(LX + 30 + i * (w - 60) / 5, top + OH * 0.75 - ph * 30, 5 + ph * 4, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
}
// nền tạm của vùng chưa có cảnh riêng: cảnh khác nhuộm màu (locNen), nhuộm một lần rồi giữ
const NEN_LOC = new Map();
function veNenLoc(g, vt) {
  const k = vt.nen + "|" + vt.locNen;
  if (!NEN_LOC.has(k)) {
    const im = anhNen(vt.nen);
    if (!im.complete || !im.naturalWidth) return;
    const c = document.createElement("canvas");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext("2d"); x.filter = vt.locNen; x.drawImage(im, 0, 0);
    NEN_LOC.set(k, c);
  }
  g.drawImage(NEN_LOC.get(k), 0, 0);
}

// huy hiệu cộng hưởng: icon hệ + số loại / mốc; đủ bậc thì viền vàng sáng, bậc 2 thêm ★
function veCH(g, s, t) {
  const ds = dsCH();
  for (const o of ds) {
    const can = CONG_HUONG.can, moc = o.bac ? can[1] : can[0], mau = MAU_HE[o.he];
    g.save();
    if (o.bac) { g.shadowColor = `rgb(${mau})`; g.shadowBlur = 10 + 6 * Math.abs(Math.sin(t / 300)); }
    g.globalAlpha = o.bac ? 1 : 0.62;
    g.fillStyle = o.bac ? `rgba(${mau},0.38)` : "rgba(28,20,38,0.8)"; g.strokeStyle = o.bac ? VANG : VIEN; g.lineWidth = o.bac ? 4 : 3;
    g.beginPath(); g.roundRect(o.x, o.y, o.w, o.h, 10); g.fill(); g.stroke(); g.restore();
    g.save(); if (!o.bac) g.globalAlpha = 0.6;
    huy(g, o.he, o.x + 24, o.y + o.h - 6, 0.2);
    chu1(g, o.bac === 2 ? "★" + o.n : `${o.n}/${moc}`, o.x + 60, o.y + 35, 22, o.bac ? VANG : "#c8bce0", "center");
    g.restore();
  }
  // vừa bật / lên bậc cộng hưởng: dòng báo giữa sân 2 giây
  for (const he of THU_TU_HE) {
    const b = s.ch?.[he] || 0;
    if (b > (chTruoc[he] || 0)) baoCH = { he, bac: b, bd: t };
  }
  chTruoc = { ...(s.ch || {}) };
  if (baoCH && t - baoCH.bd < 2200) {
    const p = (t - baoCH.bd) / 2200, a = p < 0.1 ? p / 0.1 : p > 0.8 ? (1 - p) / 0.2 : 1;
    g.save(); g.globalAlpha = a;
    const ten = chu("ch.bat").replace("{he}", chu("he." + baoCH.he)).replace("{bac}", baoCH.bac === 2 ? "★★" : "★");
    chu1(g, ten, 1010, 262, 34, `rgb(${MAU_HE[baoCH.he]})`, "center");
    chu1(g, motaCH(baoCH.he, baoCH.bac), 1010, 298, 24, "#f2e6c8", "center");
    g.restore();
  }
}
// báo đòn to trùm vùng 1–2: cả cột / cả hàng nhấp nháy đỏ
function veBaoDonTo(g, s) {
  for (const k of s.donTo) {
    const a = 0.16 + 0.16 * Math.abs(Math.sin(s.t * 10));
    g.fillStyle = `rgba(220,40,40,${a})`;
    if (k.kieu === "cot") g.fillRect(xO(k.so) + 4, LY + 4, OW - 8, OH * R - 8);
    else g.fillRect(LX + 4, LY + k.so * OH + 4, OW * 3 - 8, OH - 8);
    g.save(); g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(s.t * 8));
    if (k.kieu === "cot") chu1(g, "!", xO(k.so + 0.5), LY + OH * 2.6, 64, "#ff6a5a", "center");
    else chu1(g, "!", xO(1.5), LY + k.so * OH + OH * 0.7, 64, "#ff6a5a", "center");
    g.restore();
  }
}
function veTren(g, t) {
  const s = cur.s;
  // thẻ quân
  for (const th of dsThe()) {
    const q = QUAN[th.loai], duoc = TM.coTheDat(s, th.loai), dang = chon === th.loai;
    g.fillStyle = dang ? "#6b3fa0" : TIM; g.strokeStyle = dang ? VANG : VIEN; g.lineWidth = dang ? 6 : 5;
    g.beginPath(); g.roundRect(th.x, th.y, th.w, th.h, 8); g.fill(); g.stroke();
    // khung chân dung (bỏ dải tên tiếng Anh vẽ sẵn bên dưới, tên ghi bằng chữ game cho đủ hai thứ tiếng)
    g.save(); if (!duoc) g.globalAlpha = 0.45;
    g.beginPath(); g.rect(th.x, th.y, th.w, 118); g.clip();
    const loc = locQuan(th.loai); if (loc !== "none") g.filter = loc;
    // chân dung: 3 quân có sẵn có dải tên vẽ dưới khung (đẩy xuống cho khuất), tờ N/O/P khung vuông không dải tên
    const tenThe = hinhQuan(th.loai) + "-the", kh = boHinh(Q).khung?.[tenThe];
    if (kh) { const sc = (th.w - 8) / kh.w; veHinh(g, Q, tenThe, th.x + th.w / 2, th.y + 4 + kh.h * sc * (QUAN[hinhQuan(th.loai)].bac === "san" ? 1.32 : 1), sc); }
    g.restore();
    const ten = chu("quan." + th.loai);
    chu1(g, ten, th.x + th.w / 2, th.y + 146, ten.length > 9 ? 16 : 20, duoc ? "#f2e6c8" : "#8a8098", "center");
    if (q.bac !== "san") chu1(g, q.bac, th.x + 6, th.y + 26, 18, q.bac === "SSR" ? VANG : q.bac === "SR" ? "#d8a0ff" : "#a0c8ff");
    veHinh(g, IC, "diem-goi", th.x + 24, th.y + th.h - 8, 0.18);
    const gia = TM.giaQuan(s, th.loai);
    chu1(g, String(gia), th.x + 44, th.y + th.h - 14, 28, gia < q.gia ? "#7fe08a" : VANG); // xanh = Buôn Rắn giảm giá
    huy(g, q.he, th.x + th.w - 24, th.y + th.h - 8, 0.17);
    // chờ hồi thẻ giữa trận
    const con = (s.the[th.loai] || 0) - s.t;
    if (s.pha === "danh" && con > 0) {
      g.fillStyle = "rgba(10,6,16,0.6)"; g.fillRect(th.x + 4, th.y + 4, th.w - 8, (th.h - 8) * (con / DIEM.choThe));
    }
  }
  // điểm triệu hồi
  veHinh(g, IC, "diem-goi", 828, 120, 0.38);
  chu1(g, `${s.diem}/${DIEM.toiDa}`, 868, 98, 40, VANG);
  if (s.pha === "danh") thanhMau(g, 920, 114, 80, s.hoiDiem / DIEM.hoi, "#b080f0");
  // tên trận + đợt
  chu1(g, tenTran(s.tran), 1010, 60, s.tran.id === "vo-tan" || s.tran.id === "noi-loan" || s.tran.id === "ban" ? 24 : 28, "#f2e6c8");
  const dot = s.pha === "xep" ? chu("tran.xep") : `${chu("tran.dot")} ${Math.max(1, TM.dotHien(s))}/${s.soDot}`;
  chu1(g, dot, 1010, 100, 26, "#b8a8d0");
  // đồng hồ: giờ còn lại, đỏ khi dưới 30 giây
  const con = Math.max(0, Math.ceil(s.gio - s.t));
  chu1(g, `⏱ ${Math.floor(con / 60)}:${String(con % 60).padStart(2, "0")}`, 1196, 100, 26, s.pha === "danh" && con <= 30 ? "#ff7a6a" : "#b8a8d0");
  chu1(g, `${chu("tran.quan")} ${TM.soQuanSong(s)}/${s.quanToiDa}`, 1010, 136, 24, "#b8a8d0");
  if (s.pha === "xep" && cur.vang?.length) chu1(g, chu("tran.di-lam").replace("{ds}", cur.vang.map((l) => chu("quan." + l)).join(", ")), 1010, 170, 22, "#f0b070");
  veCH(g, s, t);
  // nút
  if (s.pha === "xep" || s.pha === "danh") {
    const n = NUT, xep = s.pha === "xep";
    g.fillStyle = xep ? "#6b3fa0" : TIM; g.strokeStyle = VIEN; g.lineWidth = 6;
    g.beginPath(); g.roundRect(n.x, n.y, n.w, n.h, 10); g.fill(); g.stroke();
    chu1(g, xep ? chu("tran.bat-dau") : toc === 1 ? "▶ ×1" : "▶▶ ×2", n.x + n.w / 2, n.y + 62, xep ? 34 : 38, xep ? VANG : "#f2e6c8", "center");
  }
  // máu phù thủy
  thanhMau(g, 128, 652, 200, s.pt.mau / s.pt.mauMax, "#c070e0");
  chu1(g, `${Math.ceil(s.pt.mau)}`, 128, 688, 22, "#f2e6c8", "center");
}

// ô thuốc + ô skill góc dưới trái
function oVuong(g, o, dang, mo) {
  g.fillStyle = dang ? "#6b3fa0" : TIM; g.strokeStyle = dang ? VANG : VIEN; g.lineWidth = dang ? 5 : 4;
  g.beginPath(); g.roundRect(o.x, o.y, o.w, o.h, 8); g.fill(); g.stroke();
  if (mo) { g.fillStyle = "rgba(10,6,16,0.55)"; g.fillRect(o.x + 3, o.y + 3, o.w - 6, (o.h - 6) * mo); }
}
function veDuoi(g, t) {
  const s = cur.s, ds = loaiMang(), danh = s.pha === "danh";
  for (const o of O_THUOC) {
    const id = ds[o.i], so = id ? s.tui[id] || 0 : 0;
    const cho = danh && s.t < s.choNem ? (s.choNem - s.t) / NEM.cho : 0;
    oVuong(g, o, chonX?.id === id && id, 0);
    if (!id) { chu1(g, "+", o.x + o.w / 2, o.y + 50, 34, "#8a8098", "center"); continue; }
    g.save(); if (!so) g.globalAlpha = 0.35;
    veHinh(g, "icon", id, o.x + o.w / 2, o.y + o.h - 8, 0.36);
    g.restore();
    if (cho) { g.fillStyle = "rgba(10,6,16,0.5)"; g.fillRect(o.x + 3, o.y + 3, o.w - 6, (o.h - 6) * cho); }
    chu1(g, "×" + so, o.x + o.w - 6, o.y + o.h - 6, 22, VANG, "right");
  }
  for (const o of O_SK) {
    const con = danh ? Math.max(0, (s.sk[o.id] || 0) - s.t) / (s.skc[o.id]?.cho || 1) : 0;
    g.save(); if (!danh) g.globalAlpha = 0.6;
    veHinh(g, IC, "sk-" + o.id, o.x + o.w / 2, o.y + o.h - 1, 0.38);
    g.restore();
    if (chonX?.id === o.id) { g.strokeStyle = VANG; g.lineWidth = 5; g.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2); }
    if (con > 0) {
      g.fillStyle = "rgba(10,6,16,0.6)"; g.fillRect(o.x + 4, o.y + 4, o.w - 8, (o.h - 8) * con);
      chu1(g, String(Math.ceil((s.sk[o.id] || 0) - s.t)), o.x + o.w / 2, o.y + 48, 24, "#f2e6c8", "center");
    }
  }
}
// lọ thuốc bay từ tay phù thủy theo đường vòng cung
function veLo(g, s) {
  for (const l of s.bayLo) {
    const p = Math.min(1, (s.t - l.tu) / (l.den - l.tu));
    const x0 = 200, y0 = 450, x1 = xO(l.cot + 0.5), y1 = chanY(l.hang) - 40;
    const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 180;
    g.save(); g.translate(x, y); g.rotate(p * 9);
    veHinh(g, "icon", l.loai, 0, 20, 0.34);
    g.restore();
  }
}
// trạng thái trên người: ngủ, độc, quên, tóc, trói, khiên, tăng lực
function veTrangThai(g, s, u, laQuan, x, y, cao) {
  const t = s.t;
  if (laQuan) {
    if (t < (u.chamDen || -9)) {
      // dính sương: vòng sương xanh quanh chân, đánh chậm
      g.save(); g.globalAlpha = 0.6; g.strokeStyle = "#bfe8ee"; g.lineWidth = 5;
      g.beginPath(); g.ellipse(x, y - 6, 44, 13, 0, t * 3, t * 3 + 4.5); g.stroke(); g.restore();
    }
    if (t < (u.docDen || -9)) { g.save(); g.globalAlpha = 0.7; veHinh(g, IC, "may-doc", x, y - cao * 0.3, 0.3); g.restore(); } // dính độc
    if (t < (u.chayDen || -9)) { g.save(); g.globalAlpha = 0.85; veHinh(g, IC, "cau-lua", x + 18 + Math.sin(t * 9) * 3, y - 10, 0.3); g.restore(); } // bị cháy
    if (t < (u.nguDen || -9)) veHinh(g, IC, "ngu-zzz", x + 30, y - cao + 10 - (t % 1) * 10, 0.34); // Ếch Sương ngủ bù
    if (t < (u.dongDen || -9)) {
      // bị đóng băng: khối băng trong suốt bọc người
      const w = 96, hh = Math.min(cao + 16, 190), sap = u.dongDen - t < 0.4 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 30)) : 1;
      g.save(); g.globalAlpha = 0.5 * sap; g.fillStyle = "#bfeaff"; g.strokeStyle = "#e8f8ff"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x - w / 2, y + 4); g.lineTo(x - w / 2 + 6, y - hh + 14); g.lineTo(x - 10, y - hh); g.lineTo(x + w / 2 - 4, y - hh + 20); g.lineTo(x + w / 2, y + 4); g.closePath(); g.fill(); g.stroke();
      g.globalAlpha = 0.7 * sap; g.strokeStyle = "#ffffff"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x - w / 2 + 14, y - hh + 30); g.lineTo(x - w / 2 + 22, y - 30); g.stroke();
      g.restore();
    }
    if (u.khien > 0 && t < u.khienDen) { g.save(); g.globalAlpha = 0.55; veHinh(g, IC, "khien-bong", x, y + 8, cao / 150); g.restore(); }
    if (t < (u.giamDen || -9)) { const k = boHinh(CC).khung?.["bu-hu"]; if (k) { g.save(); g.globalAlpha = 0.4; veHinh(g, CC, "bu-hu", x, y + 10, 200 / k.w); g.restore(); } } // Bù Bì chịu trận: vòm rơm
    if (t < (u.nhanhDen || -9)) chu1(g, "»", x - 40, y - cao + 30 + Math.sin(t * 8) * 3, 26, "#7fe0a0", "center"); // Quạ duyệt chi: nhanh hơn
    if (t < u.lucDen || t < (u.traDen || -9)) chu1(g, "▲", x + 40, y - cao + 30 + Math.sin(t * 6) * 4, 26, "#f2a030", "center"); // Tăng Lực, hơi trà nóng
    if (t < (u.batTuDen || -9) && u.loai === "ky-lan") chu1(g, "⏰", x - 40, y - cao + 10, 26, VANG, "center"); // Tăng Ca Thần Thánh
    if (t < (u.gaiTaDen || -9)) { g.save(); g.globalAlpha = 0.5; g.strokeStyle = "#7a4a5a"; g.lineWidth = 4; g.setLineDash([6, 8]); g.beginPath(); g.ellipse(x, y - cao * 0.45, 50, cao * 0.55, 0, 0, Math.PI * 2); g.stroke(); g.restore(); } // Thuốc Giáp Gai: viền gai
    if (t < (u.batTuDen || -9) && u.loai !== "ky-lan" && u.loai !== "ech-suong" && u.loai !== "khong-dau") { g.save(); g.globalAlpha = 0.6 + 0.3 * Math.sin(t * 8); g.strokeStyle = VANG; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - cao - 6, 26, 8, 0, 0, Math.PI * 2); g.stroke(); g.restore(); } // Thuốc Bất Tử 10 Giây: vòng hào quang
    if (u.loai === "goi-om" && t >= (u.goiCho || 0)) { g.save(); g.globalAlpha = 0.35; g.strokeStyle = "#fff3d8"; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y - cao * 0.45, 52, cao * 0.55, 0, 0, Math.PI * 2); g.stroke(); g.restore(); } // gối còn phồng: đỡ được đòn kế
    if (t < (u.yeuDen || -9)) chu1(g, "▼", x + 40, y - cao + 20 + Math.sin(t * 6) * 3, 24, "#f2e6a0", "center"); // Nến Thánh thành bạn: ăn năn
    if (t < (u.xiengDen || -9)) {
      // Xiềng Gai của phù thủy trùm: dây gai quấn người
      g.strokeStyle = "#3e5a24"; g.lineWidth = 6;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x, y - 14 - k * cao * 0.22, 40, 12, 0, 0, Math.PI * 2); g.stroke(); }
      g.strokeStyle = "#8ab04a"; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x, y - 14 - k * cao * 0.22, 40, 12, 0, 0, Math.PI * 2); g.stroke(); }
    }
    return;
  }
  if (u.khien > 0 && t < u.khienDen) {
    // khiên Hiệp Sĩ Mặt Trời: vòng vàng mảnh dưới chân + vệt sáng cong trước mặt (nhẹ, để vẫn thấy người)
    g.save(); g.globalAlpha = 0.75; g.strokeStyle = "#ffe27a"; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y - 6, DICH[u.loai].trum ? 70 : 42, 12, 0, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 0.45 + 0.15 * Math.sin(t * 6); g.strokeStyle = "#fff3b8"; g.lineWidth = 5;
    g.beginPath(); g.arc(x + 10, y - cao * 0.45, cao * 0.5, Math.PI * 0.72, Math.PI * 1.28); g.stroke(); g.restore();
  }
  if (t < u.nguDen) veHinh(g, IC, "ngu-zzz", x + 20, y - cao + 10 - (t % 1) * 10, 0.34);
  if (t < (u.choangDen || -9)) {
    // bị Phá!: sao vàng xoay quanh đầu
    for (let k = 0; k < 4; k++) { const a = t * 5 + (k * Math.PI) / 2; chu1(g, "✦", x + Math.cos(a) * 46, y - cao - 6 + Math.sin(a) * 12, 26, VANG, "center"); }
  } else if (s.pha === "danh" && TM.dangBao(s, u)) {
    // đang báo đòn: dấu ! đỏ trên đầu; có chiêu cuối sẵn thì nhắc "Phá được!"
    const a = 0.55 + 0.45 * Math.abs(Math.sin(t * 9)), co = TM.dsSanCC(s).length > 0;
    g.save(); g.globalAlpha = a;
    chu1(g, "!", x, y - cao - 22, 54, "#ff5a4a", "center");
    if (co) chu1(g, chu("tran.pha-duoc"), x, y - cao - 72, 24, VANG, "center");
    g.restore();
  }
  if (t < (u.dongDen || -9)) {
    // chiêu cuối: Cô Băng bọc băng, Bóng Đè phủ bóng tím có mắt
    const bong = u.dongLoai === "bong", om = u.dongLoai === "om", choi = u.dongLoai === "choi", w = DICH[u.loai].trum ? 150 : 96, hh = Math.min(cao + 16, 220);
    // Gối Ôm: hai cánh tay bông ôm quanh; Gương: chói mắt, sao trắng quanh đầu
    if (om) { g.save(); g.fillStyle = "#fff3e6"; g.strokeStyle = VIEN; g.lineWidth = 4; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * w * 0.42, y - hh * 0.45, 22, hh * 0.32, k * 0.3, 0, Math.PI * 2); g.fill(); g.stroke(); } chu1(g, "♥", x, y - hh - 6, 30, "#ff8aa8", "center"); g.restore(); }
    if (choi) { for (let k = 0; k < 3; k++) chu1(g, "✧", x - 30 + k * 30, y - cao - 6 + Math.sin(t * 8 + k) * 5, 26, "#ffffff", "center"); }
    if (!om && !choi) {
    g.save(); g.globalAlpha = bong ? 0.55 : 0.45; g.fillStyle = bong ? "#3a1a5a" : "#bfeaff"; g.strokeStyle = bong ? "#9a5ae0" : "#e8f8ff"; g.lineWidth = 4;
    g.beginPath(); g.roundRect(x - w / 2, y - hh, w, hh + 4, bong ? 40 : 6); g.fill(); g.stroke(); g.restore();
    if (bong) { g.fillStyle = "#e0b0ff"; for (const [dx, dy] of [[-16, 0.45], [14, 0.6]]) { g.beginPath(); g.ellipse(x + dx, y - hh * dy, 6, 3, 0, 0, Math.PI * 2); g.fill(); } }
    }
  }
  if (t < (u.soDen || -9)) chu1(g, "✎", x - 34, y - cao + 46, 26, "#f2c94c", "center"); // bị Sâu Bút Chì ghi sổ
  if (t < (u.nguyenDen || -9)) { g.save(); g.globalAlpha = 0.6; g.strokeStyle = "#b070ff"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - 6, 40, 12, 0, t * 4, t * 4 + 3.5); g.stroke(); g.restore(); } // bị Bà Đồng nguyền
  if (t < (u.truotDen || -9)) chu1(g, "♪", x + 30 + Math.sin(t * 7) * 6, y - cao - 6, 30, "#f0b0ff", "center"); // Hát Karaoke: đánh trượt
  if (t < u.chayDen) { g.save(); g.globalAlpha = 0.8; veHinh(g, IC, "cau-lua", x - 18 + Math.sin(t * 9) * 3, y - 10, 0.3); g.restore(); } // cháy
  if (t < u.bangDen) {
    // dính băng: vòng băng xanh nhạt quanh chân
    g.save(); g.globalAlpha = 0.7; g.fillStyle = "rgba(190,235,255,0.35)"; g.strokeStyle = "#dff6ff"; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y - 6, 42, 13, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  }
  if (t < u.yeuDen) chu1(g, "▼", x - 34, y - cao + 20 + Math.sin(t * 6) * 3, 24, "#f2e6a0", "center"); // ăn năn: đánh yếu
  if (t < u.docDen) { g.save(); g.globalAlpha = 0.7; veHinh(g, IC, "may-doc", x, y - cao * 0.3, 0.32); g.restore(); }
  if (t < u.quenDen) chu1(g, "?", x, y - cao - 4 + Math.sin(t * 8) * 5, 40, "#d080d8", "center");
  if (t < u.tocDen) {
    // tóc mọc phủ mặt: mấy lọn nâu lượn sóng
    g.strokeStyle = "#5a3a1a"; g.lineWidth = 7; g.lineCap = "round";
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 12, y - cao + 18); g.quadraticCurveTo(x + k * 12 + 10, y - cao * 0.6, x + k * 12 - 4, y - cao * 0.38); g.stroke(); }
  }
  if (t < u.troiDen) {
    g.strokeStyle = "#3e5a24"; g.lineWidth = 6;
    for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(x, y - 8 - k * 16, 38, 12, 0, 0, Math.PI * 2); g.stroke(); }
    g.strokeStyle = "#8ab04a"; g.lineWidth = 2;
    for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(x, y - 8 - k * 16, 38, 12, 0, 0, Math.PI * 2); g.stroke(); }
  }
}

// ---------- chiêu cuối (Đợt 7 phiên 1) ----------
// thanh nộ mỏng dưới chân quân ta; đầy thì sao trên đầu (viền sáng quanh người vẽ ở veLinh)
function veNo(g, s, u, x, y, cao) {
  if (u.ccHet) return;
  const day = TM.coTheCC(s, u), w = 64;
  if (day) {
    chu1(g, "★", x + 36, y - cao - 2 + Math.sin(s.t * 6) * 4, 30, VANG, "center");
  }
  g.fillStyle = VIEN; g.fillRect(x - w / 2 - 2, y + 6, w + 4, 9);
  g.fillStyle = "#3a2e44"; g.fillRect(x - w / 2, y + 8, w, 5);
  g.fillStyle = day ? "#ffe27a" : "#f2a030"; g.fillRect(x - w / 2, y + 8, w * Math.min(1, u.no || 0), 5);
}
// hình hiệu ứng chiêu cuối (tờ AB–AD) hiện ở chỗ trúng: rộng `w` điểm ảnh, chân hình ở `dy` dưới chân hàng
const CC_VE = {
  bu: { w: 250, dy: 12 }, nhay: { w: 560, dy: -10 }, qua: { w: 440, dy: 40 }, "ma-choi": { w: 380, dy: 20 }, "nam-lun": { w: 420, dy: 60 },
  "ech-suong": { w: 190, dy: 12 }, "doi-no": { w: 230, dy: 10, roi: true }, "khong-dau": { w: 430, dy: -20 }, "buon-ran": { w: 250, dy: 12 },
  "co-bang": { w: 300, dy: 16 }, "chuong-gio": { w: 760, dy: -6 }, "nen-thanh": { w: 420, dy: 90 }, "hoang-hau-tro": { w: 540, dy: 70 },
  "re-co-thu": { w: 900, dy: 90 }, "thuy-than": { w: 560, dy: 30, bay: true }, "thien-su": { w: 480, dy: 40 }, "bong-khong-ten": { w: 1150, dy: 220 },
  // Đợt 7: tờ AH/AI/AJ
  "am-tra": { w: 420, dy: 20 }, "sau-but": { w: 260, dy: -30 }, "sua-den": { w: 400, dy: 40 }, "goi-om": { w: 260, dy: 10 }, "meo-den": { w: 700, dy: 10 },
  "cung-thu": { w: 1000, dy: 180 }, "tien-ca": { w: 420, dy: 60 }, guong: { w: 900, dy: 120 }, "bia-mo": { w: 220, dy: 20 },
  "rong-cam-do": { w: 400, dy: 40, roi: true }, "ba-dong": { w: 520, dy: 40 }, "ky-lan": { w: 520, dy: 60 },
};
function veCC(g, s, h, p, x, y) {
  if (catCanh && !h.dich) return; // đang cắt cảnh: hiệu ứng chờ hình nhân vật lướt qua xong
  const HET = 1.25;
  if (p >= HET) return;
  const v = CC_VE[h.tu] || { w: 300, dy: 10 }, k = boHinh(CC).khung?.[h.tu + "-hu"];
  if (!k) return;
  const w = h.dich ? Math.min(v.w, 320) : v.w, sc = (w / k.w) * (0.9 + 0.15 * Math.min(1, p / 0.3));
  let xx = x, yy = y + (h.x < 0 ? 0 : v.dy);
  if (v.bay && !h.dich) xx = LX - 300 + (p / HET) * 1500; // cá voi bay ngang sân
  if (v.roi) yy -= Math.max(0, 1 - p / 0.25) * 320; // túi tiền rơi xuống
  g.save(); g.globalAlpha = p < 0.12 ? p / 0.12 : p > 0.85 ? Math.max(0, (HET - p) / (HET - 0.85)) : 1;
  veHinh(g, CC, h.tu + "-hu", xx, yy, sc, !!h.dich);
  g.restore();
}
// dải chân dung thuộc hạ đầy nộ ở mép phải
function veDaiCC(g, s) {
  const ds = dsCC();
  if (!ds.length) return;
  chu1(g, chu("tran.cc"), 1491, 214, 18, VANG, "center");
  // vừa tung chiêu: còn trong cửa sổ combo thì thanh cam đếm ngược dưới chữ
  if (s.combo && s.t < s.comboDen) { chu1(g, chu("tran.combo-cho").replace("{n}", s.combo + 1), 1491, 170, 18, "#ffb347", "center"); thanhMau(g, 1491, 180, 80, (s.comboDen - s.t) / COMBO.giay, "#ffb347"); }
  for (const o of ds) {
    const a = 0.6 + 0.4 * Math.abs(Math.sin(s.t * 4 + o.y));
    g.save(); g.shadowColor = "#ffd75a"; g.shadowBlur = 18 * a;
    g.fillStyle = TIM; g.strokeStyle = `rgba(242,201,76,${a})`; g.lineWidth = 6;
    g.beginPath(); g.roundRect(o.x, o.y, o.w, o.h, 10); g.fill(); g.stroke(); g.restore();
    g.save(); g.beginPath(); g.roundRect(o.x + 3, o.y + 3, o.w - 6, o.h - 6, 8); g.clip();
    const loc = locQuan(o.q.loai); if (loc !== "none") g.filter = loc;
    const ten = hinhQuan(o.q.loai) + "-the", kh = boHinh(Q).khung?.[ten];
    if (kh) { const sc = (o.h - 6) / kh.h * (QUAN[hinhQuan(o.q.loai)].bac === "san" ? 1.25 : 1); veHinh(g, Q, ten, o.x + o.w / 2, o.y + 3 + kh.h * sc * (QUAN[hinhQuan(o.q.loai)].bac === "san" ? 1.08 : 1), sc); }
    g.restore();
    chu1(g, "★", o.x + o.w - 14, o.y + 26, 26, VANG, "center");
  }
}
// bấm tung chiêu cuối: máy trận làm ngay, cảnh dừng hình NO.dung giây cho hình nhân vật lướt ngang
function tungCC(q) {
  const s = cur.s;
  if (catCanh || !TM.tungCC(s, q)) return false;
  chon = null; chonX = null;
  if (daCatCanh.has(q.loai)) { // lần sau của con này: chỉ tên chiêu nhỏ trên đầu, không tối màn, không dừng trận
    tenNho.push({ loai: q.loai, hang: q.hang, cot: q.cot, bd: performance.now() });
    phat("skill");
    return true;
  }
  daCatCanh.add(q.loai);
  catCanh = { loai: q.loai, he: q.he, bd: performance.now(), combo: s.combo };
  dungDen = Math.max(dungDen, catCanh.bd + NO.dung * 1000);
  phat("chuyen"); phat("skill");
  return true;
}
// tên chiêu nhỏ nổi lên trên đầu thuộc hạ (lần tung thứ hai trở đi trong trận)
function veTenNho(g, t) {
  tenNho = tenNho.filter((o) => t - o.bd < 1100);
  for (const o of tenNho) {
    const p = (t - o.bd) / 1100;
    g.save(); g.globalAlpha = p < 0.1 ? p / 0.1 : p > 0.7 ? (1 - p) / 0.3 : 1;
    chu1(g, chu("cc." + o.loai), xO(o.cot + 0.5), chanY(o.hang) - 150 - p * 25, 24, VANG, "center");
    g.restore();
  }
}
// cắt cảnh: màn tối, dải chéo màu hệ, hình tung chiêu lướt từ trái sang, tên chiêu + một câu thoại
function veCatCanh(g, t) {
  if (!catCanh) return;
  const p = (t - catCanh.bd) / (NO.dung * 1000);
  if (p >= 1) { catCanh = null; phat("trum"); rungMan(12, 380, 0); return; }
  const mo = p < 0.12 ? p / 0.12 : p > 0.82 ? (1 - p) / 0.18 : 1, mau = MAU_HE[catCanh.he] || "120,80,180";
  g.save(); g.globalAlpha = 0.5 * mo; g.fillStyle = "#0a0610"; g.fillRect(-20, 0, 1576, 864); g.restore();
  // dải chéo
  const lech = (1 - Math.min(1, p / 0.15)) * 1600;
  g.save(); g.globalAlpha = 0.92 * mo;
  const gr = g.createLinearGradient(0, 260, 0, 640);
  gr.addColorStop(0, `rgba(${mau},0.95)`); gr.addColorStop(1, "rgba(28,20,38,0.95)");
  g.fillStyle = gr; g.strokeStyle = VANG; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-60 - lech, 330); g.lineTo(1600 - lech, 230); g.lineTo(1600 - lech, 560); g.lineTo(-60 - lech, 660); g.closePath(); g.fill(); g.stroke();
  // vệt tốc độ
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 3;
  for (let k = 0; k < 9; k++) { const yy = 300 + k * 38, xx = ((t * 2.2 + k * 397) % 1900) - 200; g.beginPath(); g.moveTo(xx, yy + 10); g.lineTo(xx + 160 + (k % 3) * 60, yy); g.stroke(); }
  g.restore();
  // hình nhân vật: vào nhanh, trôi chậm, ra nhanh
  const k = boHinh(CC).khung?.[catCanh.loai + "-cc"];
  if (k) {
    const sc = 360 / k.h, x = p < 0.2 ? -400 + (p / 0.2) * 860 : p < 0.82 ? 460 + ((p - 0.2) / 0.62) * 90 : 550 + ((p - 0.82) / 0.18) * 1200;
    g.save(); g.globalAlpha = mo; veHinh(g, CC, catCanh.loai + "-cc", x, 640, sc); g.restore();
  }
  const xc = p < 0.25 ? 1700 - (p / 0.25) * 860 : 840;
  g.save(); g.globalAlpha = mo;
  const ten = chu("cc." + catCanh.loai);
  chu1(g, ten, xc, 420, ten.length > 16 ? 46 : 60, VANG);
  chu1(g, "“" + chu("cc-noi." + catCanh.loai) + "”", xc, 478, 28, "#f2e6c8");
  if (catCanh.combo > 1) chu1(g, chu("tran.combo").replace("{n}", catCanh.combo) + "  +" + Math.round(COMBO.them * (catCanh.combo - 1) * 100) + "%", xc, 360, 40, "#ffb347");
  g.restore();
}

export default {
  id: "tran",
  get nen() { return cur?.vung === "vo-tan" ? "tran-thu-do" : VUNG_TRAN[cur?.vung]?.nen || "tran"; },
  tai: [
    [Q, HINH_QUAN.flatMap((l) => ["dung1", "dung2", "danh", "dau", "nga", "the"].map((d) => `${l}-${d}`))],
    [D, [...HINH_DICH.flatMap((l) => ["di1", "di2", "danh", "dau", "nga"].map((d) => `${l}-${d}`)), "solenne-quy", "solenne-gd2"]],
    [CC, DS_CC.flatMap((l) => [l + "-cc", l + "-hu"])],
    [IC, ["he-lua", "he-moc", "he-nuoc", "he-sang", "he-toi", "diem-goi", "cau-lua", "sach-bay", "lap-lanh", "trung-don", "may-doc", "vo-lo1", "vo-lo2", "khien-bong", "ngu-zzz", ...THU_TU_SKILL.map((k) => "sk-" + k)]],
    NHOM_ICON,
  ],
  phuThuy: { x: 140, y: 620, kieu: "dung" },
  vao(c) {
    ctx = c;
    if (!cur?.s || cur.s.pha !== "xep") nap(cur?.vung, cur?.i);
    else {
      // thành bạn: bảng Thành bạn bè có thể vừa đăng ký địch theo thành khác, đăng ký lại theo thành đang đánh
      if (cur.vung === "ban" && thanhDanh()) tranBan(thanhDanh());
      // đang xếp quân dở: cập nhật phù thủy (có thể vừa nâng đồ / lên cấp)
      const s = cur.s, p = ptTran();
      // đội hình có thể vừa đổi ở bảng Thuộc hạ: gỡ quân không còn trong đội
      cur.doi = doiHinh().slice(0, DOI_HINH);
      cur.vang = vangDoi();
      for (const q of [...s.quan]) if (!cur.doi.includes(q.loai)) TM.goQuan(s, q.hang, q.cot);
      if (chon && !cur.doi.includes(chon)) chon = null;
      Object.assign(s, { ptc: { ...s.ptc, ...p }, quanToiDa: quanToiDa(), skc: skTran() });
      s.pt.mau = s.pt.mauMax = p.mau;
    }
    lucTruoc = 0;
  },
  ve(g, t) {
    if (!cur?.s) nap();
    const s = cur.s;
    const dt = lucTruoc ? (t - lucTruoc) / 1000 : 0; lucTruoc = t;
    // dừng hình ~60 ms sau đòn to (skill, thuốc nổ, trùm đổi giai đoạn) cho thấy lực
    if (t >= dungDen) TM.chay(s, dt * toc);
    nghe(s, t);
    // dáng phù thủy theo trận
    if (s.pt.phep !== ptPhep) { ptPhep = s.pt.phep; ctx?.kieuPT("phep", 420); }
    if (s.pt.dau !== ptDau && s.pt.dau > 0) { ptDau = s.pt.dau; ctx?.kieuPT("dau", 300); }
    if (s.pt.nem !== ptNem && s.pt.nem > 0) { ptNem = s.pt.nem; ctx?.kieuPT("nem", 450); }
    if (s.pha !== "danh") chonX = null;
    if ((s.pha === "thang" || s.pha === "thua") && !cur.daKet) { cur.daKet = true; ketThuc(); }
    const vt = VUNG_TRAN[cur.vung];
    if (vt?.locNen) veNenLoc(g, vt);
    veO(g, t);
    veBaoGai(g, s);
    veDungNham(g, s);
    veBaoBang(g, s);
    veBaoSkDich(g, s);
    veBaoDonTo(g, s);
    veTren(g, t);
    veDuoi(g, t);
  },
  // quân, địch, đạn vẽ sau phù thủy (đè lên)
  truoc(g) {
    const s = cur.s;
    const ds = [...s.quan.map((u) => [u, true]), ...s.dich.map((u) => [u, false])]
      .sort((a, b) => a[0].hang - b[0].hang || (a[1] ? a[0].cot + 0.5 : a[0].x) - (b[1] ? b[0].cot + 0.5 : b[0].x));
    // tấm bia Bia Mộ để lại: chặn đường tới khi hết giờ
    for (const b of s.bia) { g.save(); g.globalAlpha = Math.min(1, (b.het - s.t) * 2); veHinh(g, Q, "bia-mo-nga", xO(b.cot + 0.5), chanY(b.hang), coQuan("bia-mo")); g.restore(); }
    for (const [u, laQuan] of ds) veLinh(g, s, u, laQuan);
    for (const b of s.dan) veDan(g, b);
    veLo(g, s);
    // Bóng Đè: cả sân tối tím
    if (s.t < s.hutDen) { g.save(); g.globalAlpha = 0.18; g.fillStyle = "#3a1a5a"; g.fillRect(xO(0), LY, C * OW, R * OH); g.restore(); }
    veHieu(g, s);
    if (s.pha === "danh") veDaiCC(g, s);
    veTenNho(g, performance.now());
    if (!catCanh) NT.ve(g, performance.now(), dauQuan);
    veCatCanh(g, performance.now());
  },
  // chuột trỏ vào ô (chỉ máy tính): để xem trước tầm đánh của thẻ đang cầm
  re(x, y) {
    const cot = Math.floor((x - LX) / OW), hang = Math.floor((y - LY) / OH);
    reO = cot >= 0 && cot < C && hang >= 0 && hang < R ? [hang, cot] : null;
  },
  lam(v, c) {
    const s = cur.s;
    if (catCanh) return; // đang cắt cảnh chiêu cuối
    if (v.cc) return void tungCC(v.cc);
    if (v.ch) { // huy hiệu cộng hưởng: nói đang được gì, cần mấy loại
      const o = v.ch, can = CONG_HUONG.can;
      const dong = o.bac ? motaCH(o.he, o.bac) : chu("ch.can").replace("{n}", can[0] - o.n);
      const tiep = o.bac === 1 ? " · " + chu("ch.tiep").replace("{n}", can[1]).replace("{mo}", motaCH(o.he, 2)) : "";
      return c.bong(v, `${chu("he." + o.he)} ${o.n}/${o.bac === 2 ? can[1] : o.bac ? can[1] : can[0]}: ${dong}${tiep}`);
    }
    if (v.thuoc != null) {
      const id = loaiMang()[v.thuoc];
      if (s.pha === "xep") return moChonThuoc(() => { s.tui = tuiMang(); });
      if (!id || !(s.tui[id] > 0)) return c.bong(v, chu("tran.het-lo"));
      if (chonX?.id === id) { chonX = null; return; }
      if (TM.coTheNem(s, id)) { chonX = { k: "thuoc", id }; chon = null; return; }
      return c.bong(v, chu("tran.cho-nem"));
    }
    if (v.sk) {
      if (s.pha !== "danh") return c.bong(v, chu("sk." + v.sk) + " · " + chu("tran.sk-khi-danh"));
      if (chonX?.id === v.sk) { chonX = null; return; }
      if (TM.coTheSkill(s, v.sk)) { chonX = { k: "sk", id: v.sk }; chon = null; return; }
      return c.bong(v, chu("tran.cho-sk"));
    }
    if (v.the) {
      if (s.pha !== "xep" && s.pha !== "danh") return;
      if (chon === v.the) { chon = null; return; }
      if (TM.coTheDat(s, v.the)) { chon = v.the; chonX = null; return void c.bong(v, chu("quan." + v.the) + " · " + dongTam(v.the)); }
      const ly = s.diem < TM.giaQuan(s, v.the) ? "tran.thieu-diem" : TM.soQuanSong(s) >= s.quanToiDa ? "tran.du-quan" : "tran.cho-the";
      return c.bong(v, chu(ly).replace("{n}", s.quanToiDa));
    }
    if (v.nut) {
      if (s.pha === "xep") {
        if (!s.quan.length) return c.bong(v, chu("tran.chua-xep"));
        TM.batDau(s); chon = null; lucTruoc = 0;
      } else if (s.pha === "danh") toc = tocNho = toc === 1 ? 2 : 1;
      return;
    }
    if (v.o) {
      const [hang, cot] = v.o;
      if (chonX && s.pha === "danh") {
        if (chonX.k === "thuoc") { if (TM.nem(s, chonX.id, hang, cot)) truThuoc(chonX.id); }
        else TM.dungSkill(s, chonX.id, hang, cot);
        chonX = null;
        return;
      }
      // bấm thẳng vào thuộc hạ đầy nộ trên sân cũng tung chiêu cuối
      const qo = !chon && s.pha === "danh" && TM.quanTai(s, hang, cot);
      if (qo && TM.coTheCC(s, qo)) return void tungCC(qo);
      if (chon) {
        if (TM.datQuan(s, chon, hang, cot)) { vuaDat = { loai: chon, hang, cot, luc: performance.now() }; if (!TM.coTheDat(s, chon) || s.pha === "danh") chon = null; }
        else if (TM.quanTai(s, hang, cot) && s.pha === "xep" && !TM.goQuan(s, hang, cot)) c.bong(v, chu("tran.go-buon-ran"));
      } else if (s.pha === "xep") {
        if (!TM.goQuan(s, hang, cot)) c.bong(v, chu(TM.quanTai(s, hang, cot) ? "tran.go-buon-ran" : "tran.goi-y"));
      }
    }
  },
  diem: [
    { khoa: "vat.co-rut", x: 0, y: 0, w: 205, h: 330, toi: "ban-do", muiTen: false },
  ],
  diemDong() {
    if (!cur?.s) return [];
    const s = cur.s, ds = [];
    if (s.pha === "xep" || s.pha === "danh") {
      for (const th of dsThe()) ds.push({ khoa: "quan." + th.loai, x: th.x, y: th.y, w: th.w, h: th.h, the: th.loai, lam: true });
      ds.push({ khoa: "tran.nut", ...NUT, nut: true, lam: true });
      for (const o of O_THUOC) ds.push({ khoa: "tran.o-thuoc", x: o.x, y: o.y, w: o.w, h: o.h, thuoc: o.i, lam: true });
      for (const o of O_SK) ds.push({ khoa: "sk." + o.id, x: o.x, y: o.y, w: o.w, h: o.h, sk: o.id, lam: true });
      for (const o of dsCH()) ds.push({ khoa: "ch." + o.he, x: o.x, y: o.y, w: o.w, h: o.h, ch: o, lam: true });
      if (s.pha === "danh") for (const o of dsCC()) ds.push({ khoa: "cc." + o.q.loai, x: o.x, y: o.y, w: o.w, h: o.h, cc: o.q, lam: true });
      const cot = chonX && s.pha === "danh" ? C : 3;
      for (let j = 0; j < R; j++) for (let i = 0; i < cot; i++) ds.push({ khoa: "vat.o-quan", x: xO(i), y: LY + j * OH, w: OW, h: OH, o: [j, i], lam: true });
    }
    return ds;
  },
};


function ketThuc() {
  const s = cur.s, vung = cur.vung, i = cur.i;
  phat(s.pha === "thang" ? "thang" : "thua");
  // tiền thưởng đã cộng vào ván, nhưng ví chờ bảng kết quả diễn xong mới đếm (bang-tran.js thả ra)
  if (s.pha === "thang") giuVi();
  if (s.pha === "thang") {
    const sao = TM.saoTran(s);
    const kq = vung === "ban" ? thangBan(s.tran, s.r, s.no) : vung === "vo-tan" ? thangVoTan(i, s.r, s.no) : i === "noi-loan" ? depLoan(vung, s.r, s.no) : thang(vung, i, sao, s.r, s.no);
    kq.th = knQuan(s, kq.kn);
    bao("tran");
    cur.chiem = kq.chiemVung; // chiếm vùng: sau bảng kết quả là thoại kết chương
    ctx?.capNhat();
    moKetQua({ thang: true, sao, kq, vung, i, ten: tenTran(s.tran), daNem: s.daNem, maKQ: maKQ(s), noi: NT.cauKet(s, true) }, sauKetQua);
  } else {
    const kq = thua(s.no);
    kq.th = knQuan(s, CAP_TH.thua);
    ctx?.capNhat();
    moKetQua({ thang: false, hetGio: s.hetGio, kq, vung, i, ten: tenTran(s.tran), daNem: s.daNem, maKQ: maKQ(s), noMat: s.noMat, noi: NT.cauKet(s, false) }, sauKetQua);
  }
}
// thành bạn (không phải thành mình): mã kết quả gửi lại cho chủ thành
const maKQ = (s) => (cur.vung === "ban" && !s.tran.cuaTa ? maKetQua(s) : null);
// KN cho mọi thuộc hạ đã ra sân trong trận (sống hay ngã đều được). Trả về { so, ds: loại đã ra, len: [{ id, len, cap }] }
function knQuan(s, so) {
  const ds = [...new Set(s.quan.map((q) => q.loai))];
  return { so, ds, len: themKNTH(ds, so) };
}
// chọn ở bảng kết quả: "lai" đánh lại, "tiep" trận kế, "ve" về bản đồ
function sauKetQua(lam) {
  const vung = cur.vung, chiem = cur.chiem, ds = dsTran(vung);
  if (vung === "ban") nap(vung, 0); // thành bạn: đánh lại cùng thành
  else if (vung === "vo-tan") nap(vung, tangVoTan()); // thắng thì đã lên tầng kế, thua thì đánh lại tầng đó
  else if (cur.i === "noi-loan") nap(vung, "noi-loan"); // dẹp xong thì nap tự về trận thường; thua thì đánh lại
  else nap(vung, lam === "tiep" && cur.i + 1 < ds.length ? cur.i + 1 : cur.i);
  if (lam === "ve") ctx?.sang("ban-do");
  // vừa chiếm vùng: thoại kết chương; chiếm Thủ Đô thì tiếp màn kết truyện rồi về bản đồ (Tháp Vô Tận đã mở)
  if (chiem) moThoai("ket-" + vung, () => { if (vung === "vung-6") moKetTruyen(() => ctx?.sang("ban-do")); });
}
// cho máy kiểm: đọc trạng thái trận
window.__tran = { cur: () => cur, TM };
