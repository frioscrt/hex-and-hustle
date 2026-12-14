// Máy tính trận đánh: chạy theo nhịp cố định (BUOC giây), mọi ngẫu nhiên đi qua hạt giống,
// nên cùng đội hình + cùng thao tác + cùng hạt giống thì ra cùng kết quả (để sau này đánh thành bạn bè).
// Không vẽ gì ở đây; cảnh Sân trận đọc trạng thái để vẽ.
//
// Toạ độ: hàng 0–4 (trên → dưới), cột 0–8 (trái → phải). Quân ta đứng giữa ô (cot + 0.5), chỉ 3 cột trái.
// Địch có x liên tục theo đơn vị cột, ra từ mép phải, đi sang trái. Phù thủy đứng sau cột 0 (x < 0).
import { taoNgauNhien } from "./ngau-nhien.js";
import { QUAN, DICH, PT_TRAN, DIEM, heSo } from "./tran-du-lieu.js";

export const BUOC = 0.05;
export const HANG = 5, COT = 9, COT_TA = 3;
const X_RA = COT + 0.4, X_PT = -0.35;

// Lịch ra quân từ các đợt: [{ t, loai, hang, he, dot }]
function lapLich(tran, r) {
  const lich = [];
  let bd = 0;
  tran.dot.forEach((d, i) => {
    bd += d.sau;
    const ds = [];
    for (const [loai, so] of d.ds) for (let k = 0; k < so; k++) ds.push(loai);
    // trộn thứ tự trong đợt, trùm luôn ra sau cùng
    for (let k = ds.length - 1; k > 0; k--) { const j = r.so(0, k); [ds[k], ds[j]] = [ds[j], ds[k]]; }
    ds.sort((a, b) => (DICH[a].trum ? 1 : 0) - (DICH[b].trum ? 1 : 0));
    ds.forEach((loai, k) => {
      const he = DICH[loai].he || r.chon(["lua", "moc", "nuoc"]);
      lich.push({ t: bd + k * d.cach, loai, hang: DICH[loai].trum ? 2 : r.so(0, HANG - 1), he, dot: i });
    });
  });
  return lich.sort((a, b) => a.t - b.t);
}

export function taoTran(tran, hat) {
  const r = taoNgauNhien(hat);
  return {
    tran, hat, r, t: 0, pha: "xep", lich: lapLich(tran, r), iLich: 0, soDot: tran.dot.length,
    diem: DIEM.dau, hoiDiem: 0, the: {}, // the[loai] = lúc thẻ dùng lại được
    quan: [], dich: [], dan: [], hieu: [], soId: 0, soChet: 0,
    pt: { mau: PT_TRAN.mau, mauMax: PT_TRAN.mau, hoi: 1.2, phep: -9, dau: -9 },
  };
}

export const quanTai = (s, hang, cot) => s.quan.find((q) => !q.chet && q.hang === hang && q.cot === cot);
export const dotHien = (s) => (s.iLich ? s.lich[s.iLich - 1].dot + 1 : 0);
export const soQuanSong = (s) => s.quan.filter((q) => !q.chet).length;

// Đặt / gỡ quân. Trả về true nếu được.
export function coTheDat(s, loai) {
  if (s.pha !== "xep" && s.pha !== "danh") return false;
  return s.diem >= QUAN[loai].gia && soQuanSong(s) < DIEM.toiDaQuan && !(s.pha === "danh" && s.t < (s.the[loai] || 0));
}
export function datQuan(s, loai, hang, cot) {
  if (cot < 0 || cot >= COT_TA || hang < 0 || hang >= HANG || quanTai(s, hang, cot) || !coTheDat(s, loai)) return false;
  const q = QUAN[loai];
  s.diem -= q.gia;
  if (s.pha === "danh") s.the[loai] = s.t + DIEM.choThe;
  s.quan.push({ id: ++s.soId, loai, hang, cot, he: q.he, mau: q.mau, mauMax: q.mau, hoi: 0.6, danh: -9, dau: -9, chet: false, luc: s.t });
  return true;
}
export function goQuan(s, hang, cot) {
  if (s.pha !== "xep") return false;
  const q = quanTai(s, hang, cot);
  if (!q) return false;
  s.quan.splice(s.quan.indexOf(q), 1);
  s.diem += QUAN[q.loai].gia;
  return true;
}
export function batDau(s) { if (s.pha === "xep") s.pha = "danh"; }

function trung(s, bi, cong, he, laQuan) {
  if (bi.chet) return;
  const sat = Math.round(cong * heSo(he, bi.he));
  bi.mau -= sat; bi.dau = s.t;
  s.hieu.push({ loai: "trung", hang: bi.hang, x: laQuan ? bi.cot + 0.5 : bi.x, luc: s.t, so: sat, khac: heSo(he, bi.he) });
  if (bi.mau <= 0) {
    bi.mau = 0; bi.chet = true; bi.chetLuc = s.t;
    if (laQuan) s.soChet++;
  }
}
function trungPT(s, cong) {
  s.pt.mau = Math.max(0, s.pt.mau - cong); s.pt.dau = s.t;
  s.hieu.push({ loai: "trung", hang: 2, x: -0.8, luc: s.t, so: cong, khac: 1 });
}

// Quân ta chắn trước mặt địch: quân cùng hàng, ở trái địch, cách ≤ tam ô (lấy con gần nhất)
function quanTruoc(s, d, tam) {
  let best = null;
  for (const q of s.quan) {
    if (q.chet || q.hang !== d.hang) continue;
    const kc = d.x - (q.cot + 0.5);
    if (kc > 0 && kc <= tam && (!best || q.cot > best.cot)) best = q;
  }
  return best;
}

function buoc(s) {
  const dt = BUOC;
  s.t += dt;
  // điểm triệu hồi
  s.hoiDiem += dt;
  if (s.hoiDiem >= DIEM.hoi) { s.hoiDiem -= DIEM.hoi; s.diem = Math.min(DIEM.toiDa, s.diem + 1); }
  // địch ra sân
  while (s.iLich < s.lich.length && s.lich[s.iLich].t <= s.t) {
    const l = s.lich[s.iLich++], m = DICH[l.loai];
    s.dich.push({ id: ++s.soId, loai: l.loai, hang: l.hang, x: X_RA, he: l.he, mau: m.mau, mauMax: m.mau, hoi: m.nhip * 0.5, danh: -9, dau: -9, chet: false, di: true });
  }
  // quân ta
  for (const q of s.quan) {
    if (q.chet) continue;
    const m = QUAN[q.loai];
    q.hoi -= dt;
    if (q.hoi > 0) continue;
    if (m.vai === "chan") {
      const d = s.dich.find((d) => !d.chet && d.hang === q.hang && d.x - (q.cot + 0.5) > 0 && d.x - (q.cot + 0.5) <= 1.05);
      if (d) { trung(s, d, m.cong, q.he, false); q.hoi = m.nhip; q.danh = s.t; }
    } else if (m.vai === "xa") {
      if (s.dich.some((d) => !d.chet && d.hang === q.hang && d.x > q.cot + 0.5 && d.x < COT + 0.1)) {
        s.dan.push({ loai: "cau-lua", phe: "ta", hang: q.hang, x: q.cot + 0.9, toc: 7, cong: m.cong, he: q.he });
        q.hoi = m.nhip; q.danh = s.t;
      }
    } else if (m.vai === "ho-tro") {
      let best = null;
      for (const b of s.quan) {
        if (b.chet || Math.abs(b.hang - q.hang) > 1 || Math.abs(b.cot - q.cot) > 1 || b.mau >= b.mauMax) continue;
        if (!best || b.mau / b.mauMax < best.mau / best.mauMax) best = b;
      }
      if (best) {
        best.mau = Math.min(best.mauMax, best.mau + m.hoi);
        s.hieu.push({ loai: "hoi", hang: best.hang, x: best.cot + 0.5, luc: s.t });
        q.hoi = m.nhip; q.danh = s.t;
      }
    }
  }
  // phù thủy bắn phép vào địch gần nhất trên sân
  s.pt.hoi -= dt;
  if (s.pt.hoi <= 0) {
    const d = s.dich.filter((d) => !d.chet && d.x < COT).sort((a, b) => a.x - b.x)[0];
    if (d) { s.dan.push({ loai: "phep", phe: "pt", hang: 2, y: 2, x: -0.6, toc: 8, cong: PT_TRAN.cong, he: null, dich: d.id }); s.pt.hoi = PT_TRAN.nhip; s.pt.phep = s.t; }
  }
  // địch
  for (const d of s.dich) {
    if (d.chet) continue;
    const m = DICH[d.loai];
    d.hoi -= dt;
    const tam = m.tam || 0.9;
    const q = quanTruoc(s, d, tam);
    const toiPT = d.x <= X_PT + (m.tam ? 1.2 : 0);
    d.di = !q && !toiPT;
    if (d.di) { d.x -= m.toc * dt; continue; }
    if (d.hoi > 0) continue;
    d.hoi = m.nhip; d.danh = s.t;
    if (m.tam) {
      s.dan.push({ loai: "sach-bay", phe: "dich", hang: d.hang, x: d.x - 0.3, toc: -6, cong: m.cong, he: d.he });
    } else if (q) {
      trung(s, q, m.cong, d.he, true);
      if (m.trum) {
        // trùm đập sổ: bụi bào tử văng sang ô trên và dưới, nửa sát thương
        for (const b of s.quan) if (!b.chet && b.cot === q.cot && Math.abs(b.hang - q.hang) === 1) trung(s, b, m.cong / 2, d.he, true);
        s.hieu.push({ loai: "bao-tu", hang: q.hang, x: q.cot + 0.5, luc: s.t });
      }
    } else trungPT(s, m.cong);
  }
  // đạn bay
  for (const b of s.dan) {
    if (b.het) continue;
    if (b.phe === "pt") {
      const d = s.dich.find((d) => d.id === b.dich);
      if (!d || d.chet) { b.het = true; continue; }
      const dx = d.x - b.x, dy = d.hang - b.y, kc = Math.hypot(dx, dy), di = b.toc * dt;
      if (kc <= di) { trung(s, d, b.cong, b.he, false); b.het = true; }
      else { b.x += (dx / kc) * di; b.y += (dy / kc) * di; }
      continue;
    }
    b.x += b.toc * dt;
    if (b.phe === "ta") {
      const d = s.dich.filter((d) => !d.chet && d.hang === b.hang && d.x <= b.x + 0.2 && d.x > b.x - 0.6).sort((a, c) => a.x - c.x)[0];
      if (d) { trung(s, d, b.cong, b.he, false); b.het = true; }
      else if (b.x > COT + 0.5) b.het = true;
    } else {
      const q = s.quan.filter((q) => !q.chet && q.hang === b.hang && q.cot + 0.5 >= b.x - 0.2 && q.cot + 0.5 < b.x + 0.6).sort((a, c) => c.cot - a.cot)[0];
      if (q) { trung(s, q, b.cong, b.he, true); b.het = true; }
      else if (b.x <= X_PT) { trungPT(s, b.cong); b.het = true; }
    }
  }
  s.dan = s.dan.filter((b) => !b.het);
  s.hieu = s.hieu.filter((h) => s.t - h.luc < 1.2);
  // thắng thua
  if (s.pt.mau <= 0) s.pha = "thua";
  else if (s.iLich >= s.lich.length && s.dich.every((d) => d.chet)) s.pha = "thang";
}

// Chạy trận thêm `giay` giây (cảnh gọi mỗi khung hình). Trả về số bước đã chạy.
export function chay(s, giay) {
  if (s.pha !== "danh") return 0;
  s.du = (s.du || 0) + Math.min(giay, 0.25);
  let n = 0;
  while (s.du >= BUOC && s.pha === "danh") { s.du -= BUOC; buoc(s); n++; }
  return n;
}

// 3 sao: không mất quân nào; 2 sao: mất ≤ 2; còn lại 1 sao.
export const saoTran = (s) => (s.soChet === 0 ? 3 : s.soChet <= 2 ? 2 : 1);
