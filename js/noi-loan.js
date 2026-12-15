// Giữ đất (Đợt 4 phiên 5): vùng đã chiếm thỉnh thoảng nổi loạn, về đánh một trận ngắn để giữ.
// Mỗi lúc chỉ một vùng nổi loạn. Dẹp xong thì hẹn lần sau sau vài giờ thật. Để lâu không dẹp thì không mất gì
// (game không phạt cho đỡ nản), chỉ là chưa lấy được thưởng. Số là BẢN NHÁP.
// Đây là chỗ sẵn khung cho chế độ bạn bè đánh thành nhau sau này: trận nổi loạn dựng như trận thường (TM.taoTran).
import { van, sua } from "./luu.js";
import { VUNG_TRAN, DICH } from "./tran-du-lieu.js";
import { THU_TU_VUNG, daChiem } from "./chiem.js";
import { themKN } from "./phu-thuy-cap.js";
import { taoNgauNhien } from "./ngau-nhien.js";

const GIO = 3600000;
export const NOI_LOAN = {
  dau: 1, // giờ từ lúc chiếm vùng đầu tiên (hay từ lúc cập nhật bản này) tới lần nổi loạn đầu
  cach: [4, 8], // giờ chờ giữa hai lần (tính từ lúc dẹp xong), bốc ngẫu nhiên trong khoảng
  xu: 0.4, // thưởng xu = 40% xu trận trùm của vùng
  da: 0.2, // thưởng Đá = 20% Đá trận trùm của vùng
  quy: 1,
};

const nha = () => van().nha;
const nl = () => nha().noiLoan || { dang: null, sau: 0, lan: 0, dep: 0 };
export const vungNoiLoan = () => nl().dang?.vung || null;
export const dangNoiLoan = (vung) => vungNoiLoan() === vung;

// Gọi đều đặn (main.js, mỗi giây). Tới giờ thì một vùng đã chiếm nổi loạn. Trả về vùng vừa nổi loạn (để báo), không thì null.
export function nhipNoiLoan(bay = Date.now()) {
  const g = nl();
  if (g.dang) return null;
  const da = THU_TU_VUNG.filter(daChiem);
  if (!da.length) return null;
  if (!g.sau) { sua((v) => { (v.nha.noiLoan ||= { dang: null, sau: 0, lan: 0, dep: 0 }).sau = bay + NOI_LOAN.dau * GIO; }); return null; }
  if (bay < g.sau) return null;
  const r = taoNgauNhien((g.lan * 2654435761 + 1313) >>> 0);
  const vung = r.chon(da);
  sua((v) => { const n = v.nha.noiLoan; n.dang = { vung, tu: bay }; n.lan++; });
  return vung;
}

// Trận dẹp loạn: 2 đợt ngắn, lính thường của chính vùng đó (không trùm), dựng theo hạt giống số lần nổi loạn.
export function tranNoiLoan(vung) {
  const vt = VUNG_TRAN[vung], g = nl();
  const r = taoNgauNhien(((g.lan || 1) * 40503 + THU_TU_VUNG.indexOf(vung) * 977) >>> 0);
  const linh = [...new Set(vt.tran.flatMap((t) => t.dot.flatMap((d) => d.ds.map(([l]) => l))))].filter((l) => !DICH[l].trum);
  const bon = (so) => Array.from({ length: so }, () => [r.chon(linh), 2]);
  const trum = vt.tran.find((t) => t.trum) || vt.tran[vt.tran.length - 1];
  return {
    id: "noi-loan", vung,
    dot: [{ sau: 3, ds: bon(2), cach: 3 }, { sau: 15, ds: bon(3), cach: 2.5 }],
    thuong: { xu: Math.round(trum.thuong.xu * NOI_LOAN.xu), da: Math.max(5, Math.round(trum.thuong.da * NOI_LOAN.da)), quy: NOI_LOAN.quy },
  };
}

// Thắng trận dẹp loạn: thưởng, hết nổi loạn, hẹn lần sau. Trả về như thang() của chiem.js.
export function depLoan(vung, r, no = 0, bay = Date.now()) {
  const t = tranNoiLoan(vung);
  const kq = { xu: t.thuong.xu, da: t.thuong.da, quy: [], dau: true, chiemVung: false, kn: t.thuong.xu, no, depLoan: true };
  const kho = VUNG_TRAN[vung].quy || ["nam", "co", "rong"];
  for (let k = 0; k < t.thuong.quy; k++) kq.quy.push(r.chon(kho));
  const hen = taoNgauNhien((nl().lan * 7919 + 17) >>> 0);
  const cho = NOI_LOAN.cach[0] + hen() * (NOI_LOAN.cach[1] - NOI_LOAN.cach[0]);
  sua((v) => {
    const n = v.nha;
    n.noiLoan.dang = null; n.noiLoan.dep++; n.noiLoan.sau = bay + cho * GIO;
    n.xu += kq.xu + no; n.da = (n.da || 0) + kq.da;
    for (const id of kq.quy) { const x = (n.kho.nl[id] ||= { t: 0, q: 0 }); x.q++; }
  });
  kq.lenCap = themKN(kq.kn);
  return kq;
}
