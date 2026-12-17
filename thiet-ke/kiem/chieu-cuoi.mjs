// Máy kiểm chiêu cuối (Đợt 7 phiên 1). Chạy: node thiet-ke/kiem/chieu-cuoi.mjs   (thêm "sai" để thử ca cố ý sai: phải báo TRƯỢT)
// Mỗi chiêu: dựng trận vùng 1 có sẵn địch trên sân, cho nộ đầy, tung, chạy thêm vài giây rồi kiểm đúng việc chiêu đó phải làm.
// Kèm: cùng hạt giống + cùng thao tác thì cùng kết quả; nộ tự đầy sau NO.day giây; Thiên Sứ chỉ tung một lần.
import * as TM from "../../js/tran-may.js";
import { VUNG_TRAN, NO, QUAN, DICH } from "../../js/tran-du-lieu.js";

const SAI = process.argv[2] === "sai";
const tran = { ...VUNG_TRAN["vung-1"].tran[3], id: "kiem" };
let dat = 0, truot = 0;
const kiem = (ten, dung) => { if (dung) dat++; else { truot++; console.log("TRƯỢT:", ten); } };

// trận có `loai` ở (2,1) + Bù ở (2,0) chắn trước; chạy tới khi có địch trên sân
function dung(loai, hat = 7) {
  const s = TM.taoTran(tran, hat, {}, { sao: { [loai]: 1 } });
  s.diem = 99;
  TM.datQuan(s, loai, 2, 1);
  if (loai !== "bu") TM.datQuan(s, "bu", 1, 0);
  TM.batDau(s);
  let n = 0;
  while (s.dich.filter((d) => !d.chet && d.x < 8).length < 2 && n++ < 2000) TM.chay(s, 0.05);
  const q = s.quan.find((q) => q.loai === loai);
  q.no = 1;
  return { s, q };
}
const chay = (s, giay) => { for (let i = 0; i < giay * 20; i++) TM.chay(s, 0.05); };
const dichSan = (s) => s.dich.filter((d) => !d.chet && d.x < 9);
// tổng máu các địch đang có mặt lúc gọi (địch ra sau không tính)
const tong = (s, ds = s.dich.slice()) => ({ ds, so: () => ds.reduce((a, d) => a + Math.max(0, d.mau), 0) });

const CA = {
  bu: ({ s, q }) => { TM.tungCC(s, q); return q.giamDen > s.t; },
  nhay: ({ s, q }) => { const m = tong(s), m0 = m.so(); TM.tungCC(s, q); const n = s.dan.filter((b) => b.xuyenTa).length; chay(s, 1.5); return n === 5 && m.so() < m0; },
  qua: ({ s, q }) => { s.quan.forEach((b) => (b.mau = 10)); TM.tungCC(s, q); return s.quan.every((b) => b.mau > 10 && b.nhanhDen > s.t); },
  "ma-choi": ({ s, q }) => { const d = dichSan(s).find((d) => Math.abs(d.hang - 2) <= 1); const x = d.x; s.quan[0].docDen = s.t + 9; TM.tungCC(s, q); return d.x > x && s.quan[0].docDen < s.t; },
  "nam-lun": ({ s, q }) => { TM.tungCC(s, q); return dichSan(s).some((d) => d.docDen > s.t && d.chamDen > s.t); },
  "ech-suong": ({ s, q }) => { q.mau = 5; TM.tungCC(s, q); const full = q.mau === q.mauMax; q.mau = 1; chay(s, 1); return full && !q.chet && q.nguDen > s.t; },
  "doi-no": ({ s, q }) => { const no = s.no, m = tong(s), m0 = m.so(); TM.tungCC(s, q); return s.no === no + 5 && m.so() < m0; },
  "khong-dau": ({ s, q }) => { TM.tungCC(s, q); const m = tong(s), m0 = m.so(); const cui = q.batTuDen > s.t; chay(s, 1.2); return cui && m.so() < m0; },
  "buon-ran": ({ s, q }) => { s.diem = 2; const g = TM.giaQuan(s, "nhay"); TM.tungCC(s, q); return s.diem === 5 && TM.giaQuan(s, "nhay") < g; },
  "co-bang": ({ s, q }) => { const d = dichSan(s).find((d) => d.hang === 2) || dichSan(s)[0]; d.hang = 2; TM.tungCC(s, q); return d.chet || d.dongDen > s.t; },
  "chuong-gio": ({ s, q }) => { TM.tungCC(s, q); return dichSan(s).every((d) => d.truotDen > s.t); },
  "nen-thanh": ({ s, q }) => { const m = tong(s), m0 = m.so(); TM.tungCC(s, q); return m.so() < m0; },
  "hoang-hau-tro": ({ s, q }) => { const m = tong(s), m0 = m.so(); TM.tungCC(s, q); return m.so() < m0 && m.ds.some((d) => d.chet || d.chayDen > s.t); },
  "re-co-thu": ({ s, q }) => { TM.tungCC(s, q); return q.khien > 0 && dichSan(s).every((d) => d.troiDen > s.t); },
  "thuy-than": ({ s, q }) => { s.quan.forEach((b) => (b.mau = 10)); TM.tungCC(s, q); return s.quan.every((b) => b.mau === b.mauMax); },
  "thien-su": ({ s, q }) => { const b = s.quan.find((b) => b !== q); b.mau = 0; b.chet = true; s.soChet = 1; TM.tungCC(s, q); q.no = 1; return !b.chet && s.soChet === 0 && !TM.coTheCC(s, q); },
  "bong-khong-ten": ({ s, q }) => { TM.tungCC(s, q); return dichSan(s).every((d) => d.dongDen > s.t) && s.hutDen > s.t; },
  // Đợt 7: 12 thuộc hạ mới
  "am-tra": ({ s, q }) => { const b = s.quan.find((b) => b.loai === "bu"); b.hang = 2; TM.tungCC(s, q); return b.traDen > s.t && b.traK > 0.3; },
  "sau-but": ({ s, q }) => { const d = dichSan(s)[0]; d.hang = 2; d.mau = Math.floor(d.mauMax * 0.1); TM.tungCC(s, q); return d.chet && s.hieu.some((h) => h.loai === "gach"); },
  "sua-den": ({ s, q }) => { const m = tong(s), m0 = m.so(); TM.tungCC(s, q); return m.so() < m0 && dichSan(s).some((d) => d.choangDen > s.t); },
  "goi-om": ({ s, q }) => { TM.tungCC(s, q); const d = dichSan(s).sort((a, b) => b.mau - a.mau)[0]; return d.dongDen > s.t && d.dongLoai === "om"; },
  "meo-den": ({ s, q }) => { const d = dichSan(s)[0]; d.hang = 2; TM.tungCC(s, q); return d.chet || d.truotDen > s.t; },
  "cung-thu": ({ s, q }) => { const m = tong(s, dichSan(s)), m0 = m.so(); TM.tungCC(s, q); return m.ds.every((d) => d.chet || d.mau < d.mauMax) && m.so() < m0; },
  "tien-ca": ({ s, q }) => { const d = dichSan(s)[0]; d.hang = 2; d.mau = d.mauMax = 9999; const x = d.x; TM.tungCC(s, q); return d.x > x + 1 && d.mau < 9999; },
  guong: ({ s, q }) => { TM.tungCC(s, q); return dichSan(s).every((d) => d.dongDen > s.t && d.dongLoai === "choi"); },
  "bia-mo": ({ s, q }) => { const d = dichSan(s)[0]; d.mau = d.mauMax = 1000; TM.tungCC(s, q); return d.mau <= 800; },
  "rong-cam-do": ({ s, q }) => { const no = s.no, m = tong(s), m0 = m.so(); TM.tungCC(s, q); return s.no === no + 8 && m.so() < m0; },
  "ba-dong": ({ s, q }) => { const b = s.quan.find((b) => b !== q); b.mau = 0; b.chet = true; s.soChet = 1; TM.tungCC(s, q); const hon = !b.chet && b.hon; b.mau = 1; chay(s, 6); return hon && b.chet && s.soChet === 1; },
  "ky-lan": ({ s, q }) => { TM.tungCC(s, q); q.mau = 1; const b = s.quan.find((b) => b !== q); return q.batTuDen > s.t && b.nhanhDen > s.t && b.nhanhK > 0; },
};
for (const [loai, f] of Object.entries(CA)) kiem("chiêu cuối " + loai, f(dung(loai)));
kiem("đủ mọi thuộc hạ có phép kiểm", Object.keys(QUAN).every((l) => CA[l]));

// nộ chưa đầy thì không tung được; tự đầy sau NO.day giây
{
  const { s, q } = dung("nhay"); q.no = 0.5;
  kiem("nộ chưa đầy không tung", !TM.tungCC(s, q));
  q.no = 0; const t0 = s.t; while (q.no < 1 && s.t - t0 < 60) TM.chay(s, 0.05);
  kiem(`nộ tự đầy trong ≤ ${NO.day} giây (thực ${(s.t - t0).toFixed(1)})`, s.t - t0 <= NO.day + (SAI ? -NO.day : 0.1));
}
// cùng hạt giống, cùng thao tác: cùng kết quả
{
  const chot = () => { const { s, q } = dung("hoang-hau-tro", 42); TM.tungCC(s, q); chay(s, 40); return JSON.stringify([s.pha, s.t.toFixed(2), s.dich.map((d) => Math.round(d.mau)), s.quan.map((q) => Math.round(q.mau))]); };
  kiem("cùng hạt giống cùng kết quả", chot() === chot());
}
// thành bạn: thuộc hạ phía địch đầy nộ thì báo trước NO.bao giây rồi tự tung (đánh: quân ta mất máu; hỗ trợ: địch hồi máu)
{
  DICH["kiem-nhay"] = { he: "lua", mau: 5000, cong: 20, nhip: 99, toc: 0, tam: 3, cao: 96, quan: "nhay" };
  DICH["kiem-qua"] = { he: "toi", mau: 5000, cong: 5, hoi: 20, hoiNhip: 99, hoiTam: 2, nhip: 99, toc: 0, cao: 96, quan: "qua" };
  const s = TM.taoTran({ id: "kiem", dot: [{ sau: 0.05, ds: [["kiem-nhay", 1], ["kiem-qua", 1]], cach: 0.05 }] }, 3, {}, {});
  TM.datQuan(s, "bu", 2, 2); TM.batDau(s); TM.chay(s, 0.2);
  for (const d of s.dich) { d.x = 6; d.hang = 2; d.mau = 4000; d.no = 0.999; }
  const bu = s.quan[0], m0 = bu.mau;
  chay(s, 0.2);
  const bao = s.ccDich.length === 2;
  chay(s, NO.bao + 0.1);
  kiem("thành bạn: báo trước rồi tự tung chiêu cuối", bao && bu.mau < m0 - 40 && s.dich.some((d) => d.mau > 4000));
}
if (SAI) kiem("ca cố ý sai", false);
console.log(`Đạt ${dat}, trượt ${truot}`);
process.exit(truot ? 1 : 0);
