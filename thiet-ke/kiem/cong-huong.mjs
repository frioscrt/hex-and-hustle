// Máy kiểm Đợt 7 phiên 2: cộng hưởng hệ, Phá!, combo, đòn to trùm vùng 1–2.
// Chạy: node thiet-ke/kiem/cong-huong.mjs   (thêm "sai" để thử ca cố ý sai: phải báo TRƯỢT)
import * as TM from "../../js/tran-may.js";
import { VUNG_TRAN, QUAN, CONG_HUONG, PHA, COMBO } from "../../js/tran-du-lieu.js";

const SAI = process.argv[2] === "sai";
let dat = 0, truot = 0;
const kiem = (ten, dung) => { if (dung) dat++; else { truot++; console.log("TRƯỢT:", ten); } };
const chay = (s, giay) => { for (let i = 0; i < Math.round(giay * 20); i++) TM.chay(s, 0.05); };
const tran1 = { ...VUNG_TRAN["vung-1"].tran[3], id: "kiem" };
// dựng trận, đặt quân theo [loai, hang, cot]
function dung(tran, ds, hat = 7) {
  const s = TM.taoTran(tran, hat, {}, {});
  s.quanToiDa = 9; s.pha = "danh"; // đặt như giữa trận để không bị giới hạn điểm đầu trận; xong trả về pha xếp
  for (const [l, h, c] of ds) { s.diem = 99; s.the = {}; if (!TM.datQuan(s, l, h, c)) throw new Error("không đặt được " + l); }
  s.pha = "xep"; s.the = {};
  return s;
}
// trận chỉ có trùm (ra sớm) để kiểm báo đòn
const chiTrum = (loai) => ({ id: "kiem", trum: true, dot: [{ sau: 0.5, ds: [[loai, 1]], cach: 1 }] });

// 1. đếm bậc: theo số LOẠI khác nhau cùng hệ
{
  kiem("2 loại Mộc = bậc 1", TM.congHuong(dung(tran1, [["bu", 0, 0], ["nam-lun", 1, 0]])).moc === 1);
  kiem("3 Bù Bì (1 loại) = bậc 0", !TM.congHuong(dung(tran1, [["bu", 0, 0], ["bu", 1, 0], ["bu", 2, 0]])).moc);
  kiem("3 loại Mộc = bậc 2", TM.congHuong(dung(tran1, [["bu", 0, 0], ["nam-lun", 1, 0], ["buon-ran", 2, 0]])).moc === 2);
}
// 2. Nước: máu tối đa tăng, gỡ quân thì về lại
{
  const s = dung(tran1, [["ech-suong", 0, 0], ["co-bang", 1, 0]]), e = s.quan[0], goc = QUAN["ech-suong"].mau;
  const len = e.mauMax === Math.round(goc * (1 + CONG_HUONG.nuoc[0])) && e.mau === e.mauMax;
  TM.goQuan(s, 1, 0);
  kiem("Nước: +máu tối đa, gỡ thì về lại", len && e.mauMax === goc && e.mau === goc);
}
// 3. Sáng: mỗi quân một khiên
{
  const s = dung(tran1, [["ma-choi", 0, 0], ["nen-thanh", 1, 0], ["bu", 2, 0]]);
  kiem("Sáng: cả đội có khiên", s.quan.every((q) => q.khien > 0 && q.khienDen > 999));
}
// 4. Lửa: cùng hạt giống, bật cộng hưởng thì địch mất máu nhiều hơn
{
  const thu = () => { const s = dung(tran1, [["nhay", 2, 1], ["khong-dau", 2, 2], ["bu", 1, 2], ["bu", 3, 2]], 11); TM.batDau(s); chay(s, 25); return s.dich.reduce((a, d) => a + (d.mauMax - Math.max(0, d.mau)), 0); };
  const co = thu(), luu = CONG_HUONG.lua; CONG_HUONG.lua = [0, 0]; const khong = thu(); CONG_HUONG.lua = luu;
  kiem(`Lửa: đánh đau hơn (${Math.round(khong)} → ${Math.round(co)})`, co > khong);
}
// 5. Mộc: đòn thường làm địch dính độc
{
  const s = dung(tran1, [["bu", 2, 2], ["buon-ran", 1, 0]]); TM.batDau(s);
  let n = 0; while (!s.dich.some((d) => d.docDen > s.t) && n++ < 1200) TM.chay(s, 0.05);
  kiem("Mộc: địch dính độc", s.dich.some((d) => d.docDen > s.t));
}
// 6. Tối: đòn thường hút máu cho quân yếu nhất
{
  const s = dung(tran1, [["doi-no", 2, 0], ["bong-khong-ten", 1, 0], ["bu", 2, 2], ["bu", 1, 2]]); TM.batDau(s);
  const y = s.quan[0]; y.mau = 10; chay(s, 15);
  kiem("Tối: quân yếu được hồi", y.mau > 10);
}
// 7. Đòn to trùm vùng 1 (cột) và vùng 2 (hàng): có báo, rồi giáng
for (const [loai, kieu] of [["truong-lang", "cot"], ["dam-truong", "hang"]]) {
  const s = dung(chiTrum(loai), [["bu", 2, 0], ["bu", 2, 1], ["ech-suong", 0, 1]]); TM.batDau(s);
  let n = 0; while (!s.donTo.length && n++ < 1200) TM.chay(s, 0.05);
  const k = s.donTo[0], m0 = s.quan.map((q) => q.mau);
  chay(s, 1.7);
  kiem(`đòn to trùm ${loai}: báo theo ${kieu} rồi giáng`, k && k.kieu === kieu && s.quan.some((q, i) => q.mau < m0[i]) && !s.donTo.includes(k));
}
// 8. Phá!: chiêu cuối trúng trùm lúc đang báo đòn thì huỷ đòn + choáng; lúc không báo thì không
{
  const s = dung(chiTrum("lam-chu"), [["co-bang", 2, 0], ["bu", 0, 2], ["bu", 4, 2]]); TM.batDau(s);
  const trum = () => s.dich.find((d) => d.loai === "lam-chu");
  let n = 0; while (!(trum() && trum().x < 8.8) && n++ < 1200) TM.chay(s, 0.05);
  const q = s.quan[0]; q.no = 1; TM.tungCC(s, q);
  kiem("không báo đòn thì không Phá", s.soPha === 0);
  n = 0; while (!s.gaiDam.length && n++ < 1200) TM.chay(s, 0.05);
  const cot = s.gaiDam[0]?.cot, m0 = s.quan.filter((b) => b.cot === cot).map((b) => b.mau);
  q.no = 1; s.comboDen = -9; TM.tungCC(s, q);
  const choang = trum().choangDen > s.t + PHA.choang - 0.1;
  chay(s, 1.8);
  kiem("Phá!: huỷ gai + choáng trùm", s.soPha === (SAI ? 0 : 1) && choang && !s.gaiDam.length && s.quan.filter((b) => b.cot === cot).every((b, i) => b.mau >= m0[i] - 25));
}
// 8b. Phá! bằng chiêu không gây sát thương (Rễ Cổ Thụ trói), trùm vùng 2
{
  const s = dung(chiTrum("dam-truong"), [["re-co-thu", 2, 0], ["bu", 2, 2]]); TM.batDau(s);
  let n = 0; while (!s.donTo.length && n++ < 1600) TM.chay(s, 0.05);
  const q = s.quan[0]; q.no = 1; TM.tungCC(s, q);
  kiem("Phá! bằng chiêu trói", s.soPha === 1 && !s.donTo.length);
}
// 9. Combo: hai chiêu cuối cách nhau < COMBO.giay thì x2 (mạnh thêm), cách xa thì về 1
{
  const s = dung(tran1, [["co-bang", 2, 0], ["co-bang", 1, 0], ["nhay", 3, 0], ["bu", 2, 2]]); TM.batDau(s);
  let n = 0; while (!s.dich.some((d) => d.x < 8) && n++ < 1200) TM.chay(s, 0.05);
  const [a, b, c] = s.quan; a.no = b.no = c.no = 1;
  TM.tungCC(s, a); chay(s, 0.5); TM.tungCC(s, b);
  const x2 = s.combo === 2 && Math.abs(b.ccK / a.ccK - (1 + COMBO.them)) < 1e-9 && s.hieu.some((h) => h.loai === "combo" && h.so === 2);
  chay(s, COMBO.giay + 0.2); TM.tungCC(s, c);
  kiem("Combo x2 rồi đứt", x2 && s.combo === 1);
}
// 10. cùng hạt giống cùng kết quả (có cộng hưởng + đòn to)
{
  const chot = () => { const s = dung(VUNG_TRAN["vung-1"].tran[4], [["bu", 2, 1], ["nam-lun", 1, 0], ["nhay", 3, 0], ["khong-dau", 2, 2]], 42); TM.batDau(s); chay(s, 60); return JSON.stringify([s.pha, s.t.toFixed(2), s.dich.map((d) => Math.round(d.mau)), s.quan.map((q) => Math.round(q.mau))]); };
  kiem("cùng hạt giống cùng kết quả", chot() === chot());
}
if (SAI) kiem("ca cố ý sai", false);
console.log(`Đạt ${dat}, trượt ${truot}`);
process.exit(truot ? 1 : 0);
