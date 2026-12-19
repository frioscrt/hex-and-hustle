// Máy kiểm 3 thuốc dị ném trong trận (Đợt 10 phiên 2). Chạy: node thiet-ke/kiem/thuoc-di-tran.mjs   (thêm "sai" thì phải báo TRƯỢT)
import * as TM from "../../js/tran-may.js";
import { VUNG_TRAN, THUOC_TRAN } from "../../js/tran-du-lieu.js";

const SAI = process.argv[2] === "sai";
const tran = { ...VUNG_TRAN["vung-1"].tran[3], id: "kiem" };
let dat = 0, truot = 0;
const kiem = (ten, dung) => { if (dung) { dat++; console.log("ĐẠT:", ten); } else { truot++; console.log("TRƯỢT:", ten); } };
const chay = (s, giay) => { for (let i = 0; i < giay * 20; i++) TM.chay(s, 0.05); };
function dung(tui, hat = 7) {
  const s = TM.taoTran(tran, hat, tui);
  s.diem = 99; s.pt.mau = s.pt.mauMax = 99999;
  TM.datQuan(s, "bu", 0, 0);
  const bu = s.quan[0]; bu.mau = bu.mauMax = bu.mauGoc = 99999;
  TM.batDau(s);
  let n = 0;
  while (bu.dau < 0 && n++ < 20000) TM.chay(s, 0.05); // chạy tới khi có địch đánh trúng Bù
  return s;
}
// Bẫy Trơn: địch gần nhất trong vùng té (choáng) 2 giây
{
  const s = dung({ "bay-tron": 1 });
  const d = s.dich.filter((d) => !d.chet && d.hang === 0).sort((a, b) => a.x - b.x)[0];
  const cot = Math.max(0, Math.floor(d.x)), x0 = d.x;
  TM.nem(s, "bay-tron", d.hang, cot); chay(s, 0.6);
  const x1 = d.x; chay(s, 1);
  const te = d.choangDen > s.t;
  kiem("Bẫy Trơn: địch té, đứng im", te && Math.abs(d.x - x1) < 0.01 && s.tui["bay-tron"] === 0 && s.hieu.some((h) => h.loai === "te-tron"));
  chay(s, 2);
  kiem("Bẫy Trơn: 2 giây sau đứng dậy", !(d.choangDen > s.t));
}
// Giáp Gai: địch đánh Bù thì chính nó mất máu thêm (so với cùng hạt giống, cùng lúc, không ném)
{
  const mau = (nem) => {
    const s = dung({ "giap-gai": 1 }, 7);
    if (nem) TM.nem(s, "giap-gai", 0, 0);
    chay(s, SAI ? 0.3 : 1.6);
    return { con: s.dich.reduce((a, d) => a + Math.max(0, d.mau), 0), hieu: s.hieu.some((h) => h.loai === "gai-ta"), gai: s.quan[0].gaiTaDen > s.t };
  };
  const co = mau(true), khong = mau(false);
  kiem(`Giáp Gai: địch còn ít máu hơn khi Bù có giáp (${co.con} < ${khong.con})`, co.gai && co.hieu && co.con < khong.con);
}
// Bất Tử 10 Giây: máu tụt về 1 không chết trong 3 giây, hết giờ thì chết được
{
  const s = dung({ "bat-tu": 1 });
  const bu = s.quan[0];
  TM.nem(s, "bat-tu", 0, 0); chay(s, 0.6);
  bu.mau = 1; const dau0 = bu.dau; chay(s, 2);
  kiem("Bất Tử: bị đánh lúc 1 máu vẫn sống", bu.dau > dau0 && !bu.chet && bu.mau >= 1 && bu.batTuDen > s.t);
  chay(s, SAI ? 0 : 6);
  kiem("Bất Tử: hết 3 giây thì không còn bất tử", !(bu.batTuDen > s.t));
}
kiem("có đủ 3 thuốc trong THUOC_TRAN", ["bay-tron", "giap-gai", "bat-tu"].every((id) => THUOC_TRAN[id]));
// cùng hạt giống cùng kết quả
{
  const lam = () => { const s = dung({ "bay-tron": 1, "giap-gai": 1 }, 5); TM.nem(s, "giap-gai", 0, 0); chay(s, 2); TM.nem(s, "bay-tron", 0, 2); chay(s, 5); return JSON.stringify(s.dich.map((d) => Math.round(d.mau))); };
  kiem("cùng hạt giống cùng kết quả", lam() === lam());
}
console.log(`${dat} đạt, ${truot} trượt`);
