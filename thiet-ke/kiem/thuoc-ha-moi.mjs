// Máy kiểm chiêu riêng (tự chạy) của 12 thuộc hạ mới (Đợt 7). Chiêu cuối của chúng kiểm ở chieu-cuoi.mjs.
// Chạy: node thiet-ke/kiem/thuoc-ha-moi.mjs   (thêm "sai" để thử ca cố ý sai: phải báo TRƯỢT)
import * as TM from "../../js/tran-may.js";
import { VUNG_TRAN, QUAN, CHIEU, CHIEU_CUOI } from "../../js/tran-du-lieu.js";

const SAI = process.argv[2] === "sai";
let dat = 0, truot = 0;
const kiem = (ten, dung) => { if (dung) dat++; else { truot++; console.log("TRƯỢT:", ten); } };
const tran1 = { ...VUNG_TRAN["vung-1"].tran[3], id: "kiem" };
const MOI = ["am-tra", "sau-but", "sua-den", "goi-om", "meo-den", "cung-thu", "tien-ca", "guong", "bia-mo", "rong-cam-do", "ba-dong", "ky-lan"];
function dung(tran, ds, hat = 7) {
  const s = TM.taoTran(tran, hat, {}, {});
  s.quanToiDa = 9; s.pha = "danh";
  for (const [l, h, c] of ds) { s.diem = 99; s.the = {}; if (!TM.datQuan(s, l, h, c)) throw new Error("không đặt được " + l); }
  s.pha = "xep"; s.the = {};
  TM.batDau(s);
  return s;
}
// chạy tới `giay` giây, mỗi bước gọi f(s); f trả về true thì dừng sớm. Trả về true nếu f từng đúng.
function cho(s, giay, f) { for (let i = 0; i < giay * 20 && s.pha === "danh"; i++) { TM.chay(s, 0.05); if (f(s)) return true; } return false; }
// đạn địch bay thẳng vào quân q
const banVao = (s, q, cong = 20) => s.dan.push({ loai: "sach-bay", phe: "dich", hang: q.hang, x: q.cot + 0.7, toc: -6, cong, he: null });

kiem("đủ 12 thuộc hạ mới trong QUAN, CHIEU, CHIEU_CUOI", MOI.every((l) => QUAN[l] && CHIEU[l] && CHIEU_CUOI[l]));
// Ấm Trà: quân đánh ở ô kề được hơi nóng
{
  const s = dung(tran1, [["am-tra", 2, 0], ["bu", 2, 1]]), b = s.quan[1];
  b.mau = 100; // có người mất máu thì Ấm Trà ra tay
  kiem("Ấm Trà: ô kề đánh mạnh hơn", cho(s, 10, () => b.traDen > s.t && b.traK === CHIEU["am-tra"].luc));
}
// Sâu Bút Chì: địch trúng bị ghi sổ
{
  const s = dung(tran1, [["sau-but", 2, 0], ["sau-but", 1, 0], ["sau-but", 3, 0], ["bu", 2, 2]]);
  kiem("Sâu Bút Chì: địch bị ghi sổ", cho(s, 40, () => s.dich.some((d) => d.soDen > s.t)));
}
// Sứa Đèn Ngủ: có lúc địch bị tê
{
  const s = dung(tran1, [["sua-den", 2, 1], ["sua-den", 1, 1], ["sua-den", 3, 1], ["bu", 2, 2], ["bu", 1, 2], ["bu", 3, 2]]);
  kiem("Sứa Đèn Ngủ: địch bị tê", cho(s, 60, () => s.hieu.some((h) => h.loai === "te")));
}
// Gối Ôm: đòn đầu không mất máu, sau đó mất
{
  const s = dung(tran1, [["goi-om", 2, 0]]), q = s.quan[0];
  banVao(s, q); cho(s, 0.3, () => false);
  const lan1 = q.mau === q.mauMax && q.goiCho > s.t;
  banVao(s, q); cho(s, 0.3, () => false);
  kiem("Gối Ôm: đỡ trọn đòn đầu, đòn sau mất máu", lan1 && q.mau < q.mauMax);
}
// Mèo Đen: địch quanh đánh trượt (không Mèo thì không trượt)
{
  const dem = (ds) => { const s = dung(tran1, ds, 11); let n = 0; const da = new Set(); cho(s, 60, () => { for (const h of s.hieu) if (h.loai === "truot" && !da.has(h)) { da.add(h); n++; } return false; }); return n; };
  const co = dem([["meo-den", 2, 1], ["bu", 2, 2], ["bu", 1, 2], ["bu", 3, 2], ["meo-den", 1, 1], ["meo-den", 3, 1]]);
  const khong = dem([["nam-lun", 2, 1], ["bu", 2, 2], ["bu", 1, 2], ["bu", 3, 2], ["nam-lun", 1, 1], ["nam-lun", 3, 1]]);
  kiem(`Mèo Đen: địch đánh trượt (có Mèo ${co}, không Mèo ${khong})`, co > 0 && khong === 0);
}
// Cung Thủ: phù thủy khoẻ thì bắn mạnh hơn
{
  const s = dung(tran1, [["cung-thu", 2, 0]]);
  cho(s, 30, () => s.dan.some((b) => b.tu === "cung-thu"));
  const manh = s.dan.find((b) => b.tu === "cung-thu").cong;
  s.dan = []; s.pt.mau = 1; s.quan[0].hoi = 0;
  cho(s, 5, () => s.dan.some((b) => b.tu === "cung-thu"));
  const yeu = s.dan.find((b) => b.tu === "cung-thu")?.cong;
  kiem("Cung Thủ: chủ nhân khoẻ bắn mạnh hơn", Math.abs(manh / yeu - (1 + CHIEU["cung-thu"].them)) < 1e-9);
}
// Tiên Cá: đẩy lùi địch trúng
{
  const s = dung(tran1, [["tien-ca", 2, 1], ["bu", 2, 2]]);
  let lui = false;
  cho(s, 40, () => { for (const d of s.dich) { if (d.xCu !== undefined && d.x > d.xCu + 0.1) lui = true; d.xCu = d.x; } return lui; });
  kiem("Tiên Cá: địch bị đẩy lùi", lui);
}
// Gương: có đạn bị phản lại, Gương không mất máu những lần đó
{
  const s = dung(tran1, [["guong", 2, 0]]), q = s.quan[0];
  q.mauMax = q.mau = q.mauGoc = 99999;
  let phan = 0;
  for (let k = 0; k < 40; k++) { banVao(s, q, 1); cho(s, 0.15, () => false); phan = s.dan.filter((b) => b.tu === "guong" && b.loai === "tia-sang").length || phan; }
  const mat = 99999 - q.mau, soPhan = s.hieu.filter((h) => h.loai === "phan-guong").length;
  kiem(`Gương: phản đạn (mất ${mat} máu sau 40 phát)`, mat > 0 && mat < 40 && soPhan >= 0);
}
// Bia Mộ: ngã thì để bia, địch đứng chờ trước bia
{
  const s = dung({ id: "kiem", dot: [{ sau: 0.5, ds: [["tap-su", 1]], cach: 1 }] }, [["bia-mo", 2, 1]]);
  const q = s.quan[0];
  cho(s, 5, () => s.dich.length > 0);
  const d = s.dich[0]; d.hang = 2; d.x = 3.2; d.mau = d.mauMax = 99999;
  q.mau = 1; banVao(s, q, 50); cho(s, 0.3, () => false);
  const coBia = q.chet && s.bia.length === 1;
  cho(s, 4, () => false);
  kiem(`Bia Mộ: ngã để lại bia, địch đứng chờ (x ${d.x.toFixed(2)})`, coBia && d.x > 2.5 && !d.chet);
  cho(s, 3, () => false);
  kiem("Bia Mộ: hết giờ bia mất, địch đi tiếp", s.bia.length === 0 && d.x < 2.5);
}
// Rồng Cầm Đồ: chuộc người đầu tiên ngã, một lần; thắng thì thêm xu
{
  const s = dung(tran1, [["rong-cam-do", 2, 0], ["bu", 2, 2], ["nhay", 1, 1]]), b = s.quan[2];
  b.mau = 1; banVao(s, b, 50); cho(s, 0.3, () => false);
  const lan1 = !b.chet && s.daChuoc;
  b.mau = 1; banVao(s, b, 50); cho(s, 0.3, () => false);
  kiem("Rồng: chuộc một lần", lan1 && b.chet);
  const s2 = dung({ id: "kiem", dot: [{ sau: 0.5, ds: [["tap-su", 1]], cach: 1 }] }, [["rong-cam-do", 2, 0], ["bu", 2, 2]]);
  cho(s2, 60, () => false);
  kiem("Rồng: thắng trận thêm xu", s2.pha === "thang" && s2.no === CHIEU["rong-cam-do"].xu);
}
// Bà Đồng: địch trúng bị nguyền
{
  const s = dung(tran1, [["ba-dong", 2, 1], ["bu", 2, 2]]);
  kiem("Bà Đồng: địch bị nguyền", cho(s, 40, () => s.dich.some((d) => d.nguyenDen > s.t)));
}
// Kỳ Lân: máu thấp mất ít hơn
{
  const s = dung(tran1, [["ky-lan", 2, 0]]), q = s.quan[0];
  banVao(s, q, 100); cho(s, 0.3, () => false);
  const day = q.mauMax - q.mau;
  q.mau = Math.round(q.mauMax * 0.1); const m0 = q.mau;
  banVao(s, q, 100); cho(s, 0.3, () => false);
  const it = m0 - q.mau;
  kiem(`Kỳ Lân: máu thấp giáp dày (đầy máu mất ${day}, 10% máu mất ${it})`, day === 100 && it < 60);
}
// cùng hạt giống cùng kết quả, đội toàn thuộc hạ mới, có tung chiêu cuối
{
  const chot = () => {
    const s = dung(VUNG_TRAN["vung-2"].tran[4], [["ky-lan", 2, 2], ["goi-om", 1, 2], ["bia-mo", 3, 2], ["ba-dong", 2, 1], ["sua-den", 1, 1], ["am-tra", 2, 0], ["cung-thu", 3, 0], ["guong", 1, 0], ["rong-cam-do", 3, 1]], 42);
    cho(s, 120, () => { for (const q of TM.dsSanCC(s)) TM.tungCC(s, q); return false; });
    return JSON.stringify([s.pha, s.t.toFixed(2), s.no, s.dich.map((d) => Math.round(d.mau)), s.quan.map((q) => Math.round(q.mau))]);
  };
  const a = chot();
  kiem("cùng hạt giống cùng kết quả", a === chot());
}
if (SAI) kiem("ca cố ý sai", false);
console.log(`Đạt ${dat}, trượt ${truot}`);
process.exit(truot ? 1 : 0);
