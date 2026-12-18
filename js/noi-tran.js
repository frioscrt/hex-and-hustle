// Thuộc hạ nói trong trận (Đợt 9 phiên 1): bóng chữ nhỏ trên đầu, tự tắt, trận không dừng.
// Clair chê popup nhiều (PR #46), nên: mỗi lúc chỉ MỘT bóng trên sân, giữa hai bóng cách ít nhất NOI.cach giây,
// đang cắt cảnh chiêu cuối thì im. Chọn câu bằng bộ đếm riêng, không đụng hạt giống ngẫu nhiên của trận.
// Số dưới đây là NHÁP.
import { t as chu } from "./chu.js";
import { font } from "./phong-chu.js";
import { QUAN } from "./tran-du-lieu.js";
import { CAP } from "./chu-thoai.js";

export const NOI = {
  giay: 2.4, // bóng hiện bao lâu (giây thật)
  cach: 6, // ít nhất bao nhiêu giây thật giữa hai lần nói
  thaMoi: 2, // cứ mỗi 2 lần thả quân (lúc rảnh) thì 1 lần nói
  capSau: 4, // trận đánh được bao nhiêu giây thì cặp đôi mới cãi (để khỏi đè lên lúc thả quân)
  rong: 330, // bề ngang tối đa của bóng
};

let bong = null; // { u, cau, bd, x, y } bóng đang hiện
let ranhLuc = 0; // performance.now: từ lúc này mới được nói tiếp
let cho = null; // câu đáp của cặp đôi đang chờ { u, cau, luc }
let daCap = false, demTha = 0, demCau = 0;

export function moiTran() { bong = null; cho = null; ranhLuc = 0; daCap = false; demTha = 0; }

// câu thứ n trong danh sách, xoay vòng (khỏi lặp một câu liên tục)
function lay(khoa) {
  const ds = chu(khoa);
  if (!Array.isArray(ds) || !ds.length) return null;
  return ds[demCau++ % ds.length];
}
function noi(u, cau, bay, nhaChan = false) {
  if (!cau) return false;
  bong = { u, cau, bd: bay, nhaChan };
  ranhLuc = bay + NOI.cach * 1000;
  return true;
}
const ranh = (bay) => !bong && !cho && bay >= ranhLuc;

// thuộc hạ phe ta vừa ra sân
export function tha(u, bay, im) {
  if (im || !ranh(bay)) return;
  if (demTha++ % NOI.thaMoi) return;
  noi(u, lay("tn.tha." + u.loai), bay);
}
// thuộc hạ phe ta vừa ngã: được nói đè lên lúc chờ (không đè bóng đang hiện)
export function nga(u, bay, im) {
  if (im || bong || cho) return;
  if (bay < ranhLuc - (NOI.cach - 2) * 1000) return; // vừa nói xong chưa tới 2 giây thì thôi
  noi(u, lay("tn.nga." + u.loai), bay, true);
}
// cặp đôi: mỗi trận một cặp, lúc cả hai còn sống trên sân
export function xemCap(s, bay, im) {
  if (cho) { // câu đáp đang chờ: tới giờ thì nói (đang cắt cảnh thì chờ tiếp)
    if (bay >= cho.luc && !im) {
      bong = null;
      if (!cho.u.chet) noi(cho.u, cho.cau, bay);
      cho = null;
    }
    return;
  }
  if (daCap || im || s.pha !== "danh" || s.t < NOI.capSau) return;
  if (!ranh(bay)) return;
  const song = {};
  for (const q of s.quan) if (!q.chet && !song[q.loai]) song[q.loai] = q;
  for (const [a, b] of CAP) {
    if (!song[a] || !song[b]) continue;
    const ds = chu(`cap.${a}.${b}`);
    if (!Array.isArray(ds)) continue;
    daCap = true;
    noi(song[a], ds[0], bay);
    cho = { u: song[b], cau: ds[1], luc: bay + NOI.giay * 1000 + 150 };
    return;
  }
}

// câu cho bảng kết quả: một thuộc hạ đã ra sân (thắng thì ưu tiên con còn đứng)
export function cauKet(s, thang) {
  const ds = [...new Set(s.quan.filter((q) => !thang || !q.chet).map((q) => q.loai))];
  const all = ds.length ? ds : [...new Set(s.quan.map((q) => q.loai))];
  if (!all.length) return null;
  const loai = all[demCau++ % all.length];
  const cau = lay((thang ? "tn.thang." : "tn.thua.") + loai);
  return cau ? { loai, cau } : null;
}

// vẽ bóng: viTri(u) trả về [x, y] đỉnh đầu thuộc hạ
export function ve(g, bay, viTri) {
  if (!bong) return;
  const p = (bay - bong.bd) / (NOI.giay * 1000);
  if (p >= 1) { bong = null; return; }
  const u = bong.u;
  if (!bong.nhaChan && u.chet) { bong = null; return; }
  let [x, y] = viTri(u);
  if (bong.x == null || !u.chet) { bong.x = x; bong.y = y; } else { x = bong.x; y = bong.y; }
  const co = 22, cao = 28;
  g.save();
  g.font = font(co);
  const dong = tach(g, bong.cau, NOI.rong - 28);
  const w = Math.min(NOI.rong, Math.max(...dong.map((d) => g.measureText(d).width)) + 28), h = dong.length * cao + 16;
  const nay = p < 0.08 ? (p / 0.08) : 1, alpha = p > 0.85 ? (1 - p) / 0.15 : 1;
  const bx = Math.max(8, Math.min(1528 - w, x - w / 2)), by = Math.max(4, y - h - 18 - (1 - nay) * 8);
  g.globalAlpha = alpha;
  g.fillStyle = "#f2e6c8"; g.strokeStyle = "#1c1426"; g.lineWidth = 4; g.lineJoin = "round";
  g.beginPath(); g.roundRect(bx, by, w, h, 12);
  // đuôi bóng chỉ xuống đầu thuộc hạ
  const dx = Math.max(bx + 18, Math.min(bx + w - 18, x));
  g.moveTo(dx - 10, by + h); g.lineTo(dx, by + h + 14); g.lineTo(dx + 10, by + h);
  g.fill(); g.stroke();
  g.fillStyle = "#f2e6c8"; g.fillRect(dx - 8, by + h - 3, 16, 5); // xoá nét viền chỗ đuôi nối thân
  g.fillStyle = "#1c1426"; g.textAlign = "center"; g.textBaseline = "middle";
  dong.forEach((d, i) => g.fillText(d, bx + w / 2, by + 8 + cao * (i + 0.5)));
  g.restore();
}
// tách câu thành dòng vừa bề ngang (tối đa 3 dòng)
function tach(g, s, rong) {
  const tu = s.split(" "), dong = [];
  let cur = "";
  for (const w of tu) {
    const thu = cur ? cur + " " + w : w;
    if (g.measureText(thu).width > rong && cur) { dong.push(cur); cur = w; } else cur = thu;
  }
  if (cur) dong.push(cur);
  return dong.slice(0, 3);
}
// đầu thuộc hạ phe ta (dùng chung cho cảnh trận)
export const dinhDau = (xO, chanY) => (u) => [xO(u.cot + 0.5), chanY(u.hang) - (QUAN[u.loai]?.cao || 110) - 22];
// cho máy kiểm
export const dangNoi = () => bong && { loai: bong.u.loai, cau: bong.cau };
