// Máy tính trận đánh: chạy theo nhịp cố định (BUOC giây), mọi ngẫu nhiên đi qua hạt giống,
// nên cùng đội hình + cùng thao tác + cùng hạt giống thì ra cùng kết quả (để sau này đánh thành bạn bè).
// Không vẽ gì ở đây; cảnh Sân trận đọc trạng thái để vẽ.
//
// Toạ độ: hàng 0–4 (trên → dưới), cột 0–8 (trái → phải). Quân ta đứng giữa ô (cot + 0.5), chỉ 3 cột trái.
// Địch có x liên tục theo đơn vị cột, ra từ mép phải, đi sang trái. Phù thủy đứng sau cột 0 (x < 0).
import { taoNgauNhien } from "./ngau-nhien.js";
import { QUAN, DICH, PT_TRAN, DIEM, heSo, NEM, THUOC_TRAN, SKILL, CHIEU, DAN_QUAN, GIO_TRAN, NO, CHIEU_CUOI, CONG_HUONG, PHA, COMBO } from "./tran-du-lieu.js";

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

// tui = { "hoi-mau": 3, ... }: thuốc mang vào trận (đã giới hạn ở ngoài)
// nv = phù thủy mang vào trận: { pt: { mau, cong, nhip, giap }, quanToiDa, sk: { "mua-lua": { cong, cho, he } }, hs: { bu: 1.3 } } (thiếu thì lấy số gốc)
//   hs = hệ số nhân máu, công, hồi của từng loại thuộc hạ theo sao + cấp (Đợt 3 phiên 3)
//   sao = số sao từng loại thuộc hạ (chiêu cuối mạnh thêm theo sao, Đợt 7 phiên 1)
export function taoTran(tran, hat, tui = {}, nv = {}) {
  const r = taoNgauNhien(hat);
  const ptc = { ...PT_TRAN, giap: 0, ...nv.pt };
  return {
    ptc, quanToiDa: nv.quanToiDa || DIEM.toiDaQuan, skc: nv.sk || { ...SKILL }, hs: nv.hs || {}, sao: nv.sao || {},
    // Tháp Vô Tận: địch máu x manh, đánh x manhCong (tăng chậm hơn máu)
    manh: tran.manh || 1, manhCong: 1 + ((tran.manh || 1) - 1) * 0.5,
    tran, hat, r, t: 0, pha: "xep", gio: tran.trum ? GIO_TRAN.trum : GIO_TRAN.thuong, hetGio: false, lich: lapLich(tran, r), iLich: 0, soDot: tran.dot.length,
    diem: DIEM.dau, hoiDiem: 0, the: {}, // the[loai] = lúc thẻ dùng lại được
    quan: [], dich: [], dan: [], hieu: [], soId: 0, soChet: 0,
    pt: { mau: ptc.mau, mauMax: ptc.mau, hoi: 1.2, phep: -9, dau: -9, nem: -9 },
    tui: { ...tui }, daNem: {}, choNem: 0, sk: {}, // sk[id] = lúc dùng lại được
    bayLo: [], // lọ đang bay: { loai, hang, cot, den }
    hen: [], ccDich: [], xaKhoDen: -9, hutDen: -9,
    bia: [], daChuoc: false, // Đợt 7 thuộc hạ mới: bia = tấm bia Bia Mộ để lại { hang, cot, het }; daChuoc = Rồng Cầm Đồ đã chuộc người trong trận này
    ch: {}, donTo: [], combo: 0, comboDen: -9, ccTu: null, soPha: 0, // Đợt 7 phiên 2: ch = bậc cộng hưởng từng hệ; donTo = đòn to trùm vùng 1–2 đang báo; combo = bậc combo chiêu cuối; ccTu = đang tung chiêu cuối (để xét Phá!) // chiêu cuối: hen = việc hẹn giờ (Ếch ngáp, Không Đầu chém), ccDich = chiêu cuối phía địch sắp tung
    no: 0, nhai: [], skDich: [], noMat: 0, gaiDam: [], dungNham: [], dongHang: [], // dongHang = băng trùm vùng 5 sắp đóng: { hang, den, giay, cong, he, tu }
    // dungNham = dung nham trùm vùng 4: { hang, den, het, cong, he, tu, sau, bat } // gaiDam = gai trùm vùng 3 sắp trồi: { cot, den, cong, he, tu } // no = xu Dơi Nợ đòi được trong trận; nhai = skill Bóng Không Tên sắp nhại: { id, bong, den, cot }
  };
}

export const quanTai = (s, hang, cot) => s.quan.find((q) => !q.chet && q.hang === hang && q.cot === cot);
export const dotHien = (s) => (s.iLich ? s.lich[s.iLich - 1].dot + 1 : 0);
export const soQuanSong = (s) => s.quan.filter((q) => !q.chet).length;

// Giá thẻ lúc này: Buôn Rắn đứng trên sân thì thuộc hạ khác rẻ hơn (ít nhất 1 điểm).
// Thành bạn: Buôn Rắn phía địch đã vào sân thì mọi thẻ của ta đắt thêm `giam` điểm (hàng bên kia "tăng giá").
const coBuonRan = (s, tru) => s.quan.some((q) => !q.chet && q.loai === "buon-ran" && q !== tru);
export const coBuonRanDich = (s) => s.dich.some((d) => !d.chet && d.x < COT && DICH[d.loai]?.quan === "buon-ran");
export function giaQuan(s, loai, tru = null) {
  const g = QUAN[loai].gia, them = coBuonRanDich(s) ? CHIEU["buon-ran"].giam : 0;
  const xa = s.t < s.xaKhoDen ? CHIEU_CUOI["buon-ran"].giam : 0; // chiêu cuối Buôn Rắn "Xả Kho": mọi thẻ rẻ thêm
  return Math.max(1, (loai !== "buon-ran" && coBuonRan(s, tru) ? Math.max(1, g - CHIEU["buon-ran"].giam) : g) - xa) + them;
}
// chiêu riêng của địch là thuộc hạ thành bạn (null nếu không phải)
const chieuDich = (d) => DICH[d.loai]?.quan || null;
// sức đánh của quân ta lúc này: thuốc Tăng Lực, bị Nến Thánh phía địch giảng đạo thì yếu đi
const congQ = (s, q, m) => m.cong * (s.t < q.lucDen ? q.luc : 1) * (s.t < (q.yeuDen || -9) ? q.yeu : 1) * (s.t < (q.traDen || -9) ? 1 + q.traK : 1) * chLua(s);
// Ấm Trà Cáu: hơi nóng làm quân ta đánh mạnh thêm k trong `giay` giây (đang có thì lấy cái mạnh hơn, kéo dài thêm)
function buffTra(s, b, k, giay) {
  b.traK = s.t < (b.traDen || -9) ? Math.max(b.traK, k) : k;
  b.traDen = Math.max(b.traDen || -9, s.t + giay);
}
// Mèo Đen Xui đứng gần: địch đánh trượt
const meoGan = (s, d) => { const c = CHIEU["meo-den"]; return s.quan.some((q) => !q.chet && q.loai === "meo-den" && Math.abs(q.hang - d.hang) <= 1 && Math.abs(q.cot + 0.5 - d.x) <= c.tam); };
// Bà Đồng nguyền: địch được hồi máu ít đi
const heHoiDich = (s, d) => (s.t < (d.nguyenDen || -9) ? CHIEU["ba-dong"].hoi : 1);
// tấm bia Bia Mộ chắn ngay trước mặt địch
const biaTruoc = (s, d) => s.bia.some((b) => s.t < b.het && b.hang === d.hang && d.x - (b.cot + 0.5) > 0 && d.x - (b.cot + 0.5) <= 1.05);
// ---------- cộng hưởng hệ (Đợt 7 phiên 2) ----------
// Đếm số LOẠI thuộc hạ khác nhau còn sống trên sân theo hệ (3 Bù Bì vẫn chỉ là 1 loại). Bậc 0/1/2 theo CONG_HUONG.can.
export function congHuong(s) {
  const loai = {};
  for (const q of s.quan) if (!q.chet) (loai[q.he] ||= new Set()).add(q.loai);
  const ch = {};
  for (const [he, ds] of Object.entries(loai)) { const n = ds.size; ch[he] = n >= CONG_HUONG.can[1] ? 2 : n >= CONG_HUONG.can[0] ? 1 : 0; }
  return ch;
}
const muc = (s, he) => (s.ch[he] ? CONG_HUONG[he][s.ch[he] - 1] : 0);
const chLua = (s) => 1 + muc(s, "lua");
// mỗi bước: tính lại bậc; Nước nâng máu tối đa (bớt bậc thì hạ lại), Sáng phát khiên một lần cho mỗi quân
function apCongHuong(s) {
  s.ch = congHuong(s);
  const nuoc = 1 + muc(s, "nuoc"), sang = muc(s, "sang");
  for (const q of s.quan) {
    if (q.chet) continue;
    const mm = Math.round(q.mauGoc * nuoc);
    if (mm !== q.mauMax) { if (mm > q.mauMax) q.mau += mm - q.mauMax; q.mauMax = mm; q.mau = Math.min(q.mau, mm); }
    if (sang && !q.khienCH) { q.khienCH = true; const k = Math.round(q.mauMax * sang); if (!(q.khien > 0 && s.t < q.khienDen) || q.khien < k) { q.khien = k; q.khienDen = Math.max(q.khienDen, s.t + 9999); } }
  }
}
// đòn thường của quân ta trúng địch: Mộc làm dính độc nhẹ, Tối hút máu cho quân yếu nhất
function trungTa(s, d, cong, he) {
  const truoc = d.mau;
  trung(s, d, cong, he, false);
  const doc = muc(s, "moc");
  if (doc && !d.chet) {
    const dang = s.t < d.docDen;
    d.doc = dang ? Math.max(d.doc, doc) : doc;
    if (!dang) d.docSau = s.t + 1;
    d.docDen = Math.max(d.docDen, s.t + CONG_HUONG.docGiay);
  }
  const hut = muc(s, "toi"), mat = Math.max(0, truoc - Math.max(0, d.mau));
  if (hut && mat) {
    const y = s.quan.filter((q) => !q.chet && q.mau < q.mauMax).sort((a, b) => a.mau / a.mauMax - b.mau / b.mauMax)[0];
    if (y) y.mau = Math.min(y.mauMax, y.mau + mat * hut);
  }
}
// Lúc xếp quân chưa hồi điểm: điểm còn = điểm đầu trừ giá hiện tại của mọi quân đã đặt (gỡ Buôn Rắn thì giá quân khác quay về giá gốc).
const diemXep = (s, tru = null) => DIEM.dau - s.quan.filter((q) => q !== tru).reduce((a, q) => a + giaQuan(s, q.loai, tru), 0);

// Chỉ số một loại thuộc hạ trong trận này: số gốc trong QUAN nhân hệ số sao + cấp
export function chiSoQuan(s, loai) {
  const q = QUAN[loai], k = s.hs[loai] || 1;
  if (k === 1) return q;
  return { ...q, mau: Math.round(q.mau * k), ...(q.cong ? { cong: q.cong * k } : {}), ...(q.hoi ? { hoi: q.hoi * k } : {}) };
}

// Đặt / gỡ quân. Trả về true nếu được.
export function coTheDat(s, loai) {
  if (s.pha !== "xep" && s.pha !== "danh") return false;
  return s.diem >= giaQuan(s, loai) && soQuanSong(s) < s.quanToiDa && !(s.pha === "danh" && s.t < (s.the[loai] || 0));
}
export function datQuan(s, loai, hang, cot) {
  if (cot < 0 || cot >= COT_TA || hang < 0 || hang >= HANG || quanTai(s, hang, cot) || !coTheDat(s, loai)) return false;
  const q = chiSoQuan(s, loai);
  s.diem -= giaQuan(s, loai);
  if (s.pha === "danh") s.the[loai] = s.t + DIEM.choThe;
  s.quan.push({ id: ++s.soId, loai, hang, cot, he: q.he, m: q, mau: q.mau, mauMax: q.mau, hoi: 0.6, danh: -9, dau: -9, chet: false, dat: s.t, luc: 1, lucDen: -9, khien: 0, khienDen: -9, nguDen: -9, nguCho: 0, doc: 0, docDen: -9, docSau: 0, chay: 0, chayDen: -9, chaySau: 0, dongDen: -9, dongMien: -9, no: 0, sao: s.sao[loai] || 1, mauGoc: q.mau });
  if (s.pha === "xep") s.diem = diemXep(s);
  apCongHuong(s);
  return true;
}
export function goQuan(s, hang, cot) {
  if (s.pha !== "xep") return false;
  const q = quanTai(s, hang, cot);
  if (!q) return false;
  const con = diemXep(s, q);
  if (con < 0) return false; // gỡ Buôn Rắn mà quân khác hết được giảm giá thì thiếu điểm
  s.quan.splice(s.quan.indexOf(q), 1);
  s.diem = con;
  apCongHuong(s);
  return true;
}
export function batDau(s) { if (s.pha === "xep") s.pha = "danh"; }

function trung(s, bi, cong, he, laQuan) {
  if (bi.chet) return;
  if (!laQuan && s.t < bi.quyDen) return; // trùm cuối đang quỳ đổi giai đoạn: không ăn đòn
  if (!laQuan && s.ccTu) phaDon(s, bi); // chiêu cuối trúng địch đang báo đòn: Phá!
  // Gối Ôm Lính: đỡ trọn một đòn, `cho` giây sau phồng lại
  if (laQuan && bi.loai === "goi-om" && s.t >= (bi.goiCho || 0)) { bi.goiCho = s.t + CHIEU["goi-om"].cho; bi.dau = s.t; s.hieu.push({ loai: "chan", hang: bi.hang, x: bi.cot + 0.5, luc: s.t }); return; }
  let sat = Math.round(cong * heSo(he, bi.he));
  if (!laQuan && s.t < (bi.soDen || -9)) sat = Math.round(sat * (1 + CHIEU["sau-but"].them)); // bị Sâu Bút Chì ghi sổ
  if (laQuan && bi.loai === "ky-lan") sat = Math.max(1, Math.round(sat * (1 - CHIEU["ky-lan"].giam * (1 - Math.max(0, bi.mau) / bi.mauMax)))); // Kỳ Lân: máu càng thấp giáp càng dày
  // khiên chặn trước (khiên thuốc của quân ta, khiên Hiệp Sĩ Mặt Trời phủ cho địch)
  if (bi.khien > 0 && s.t < bi.khienDen) { const c = Math.min(bi.khien, sat); bi.khien -= c; sat -= c; if (!sat) { s.hieu.push({ loai: "chan", hang: bi.hang, x: laQuan ? bi.cot + 0.5 : bi.x, luc: s.t }); return; } }
  if (laQuan && s.t < (bi.giamDen || -9)) sat = Math.max(1, Math.round(sat * bi.giam)); // Bù Bì "Đứng Im Chịu Trận"
  bi.mau -= sat; bi.dau = s.t;
  if (laQuan && s.t < (bi.batTuDen || -9) && bi.mau < 1) bi.mau = 1; // Ếch ngủ đông, Không Đầu cúi chào: không chết được
  if (laQuan || chieuDich(bi)) bi.no = Math.min(1, (bi.no || 0) + NO.bi); // trúng đòn thì nộ lên
  if (!laQuan && s.t < s.hutDen) hutMau(s, sat);
  // trùm cuối: máu tụt qua mốc thì quỳ rồi sang giai đoạn 2 (đòn to cũng không đánh lọt qua mốc)
  if (!laQuan && !bi.gd2) { const gd = DICH[bi.loai].giaiDoan; if (gd && bi.mau < bi.mauMax * gd.duoi) { bi.mau = Math.max(bi.mau, Math.round(bi.mauMax * gd.duoi) - 1); doiGiaiDoan(s, bi, gd); } }
  // Lính Lò Rèn: máu xuống thấp thì nổi điên
  if (!laQuan && !bi.dien && bi.mau > 0) { const nd = DICH[bi.loai].noiDien; if (nd && bi.mau < bi.mauMax * nd.duoi) { bi.dien = true; s.hieu.push({ loai: "noi-dien", hang: bi.hang, x: bi.x, luc: s.t }); } }
  s.hieu.push({ loai: "trung", hang: bi.hang, x: laQuan ? bi.cot + 0.5 : bi.x, luc: s.t, so: sat, khac: heSo(he, bi.he) });
  if (bi.mau <= 0) {
    if (laQuan && hoiSinh(s, bi)) return;
    if (!laQuan && hoiSinhDich(s, bi)) return;
    bi.mau = 0; bi.chet = true; bi.chetLuc = s.t;
    if (laQuan && bi.loai === "bia-mo") { s.bia.push({ hang: bi.hang, cot: bi.cot, het: s.t + CHIEU["bia-mo"].giay }); s.hieu.push({ loai: "bia", hang: bi.hang, x: bi.cot + 0.5, luc: s.t }); }
    if (laQuan) s.soChet++;
    else if (DICH[bi.loai].noChet) noBaoTu(s, bi, DICH[bi.loai].noChet);
    return;
  }
  // Ếch Sương (cả Ếch Sương của thành bạn): máu thấp thì ngủ bù, hồi máu
  if (laQuan ? bi.loai === "ech-suong" : chieuDich(bi) === "ech-suong") {
    const c = CHIEU["ech-suong"];
    if (bi.mau < bi.mauMax * c.duoi && s.t >= (bi.nguCho || 0)) {
      bi.nguDen = s.t + c.ngu; bi.nguCho = s.t + c.cho;
      bi.mau = Math.min(bi.mauMax, bi.mau + bi.mauMax * c.hoi);
      s.hieu.push({ loai: "ngu-bu", hang: bi.hang, x: laQuan ? bi.cot + 0.5 : bi.x, luc: s.t });
    }
  }
}
// Thiên Sứ của thành bạn còn sống và chưa dùng: kéo đồng bọn vừa ngã đứng day
function hoiSinhDich(s, bi) {
  const ts = s.dich.find((d) => !d.chet && d !== bi && chieuDich(d) === "thien-su" && !d.daHS);
  if (!ts) return false;
  ts.daHS = true; ts.danh = s.t;
  bi.mau = Math.round(bi.mauMax * CHIEU["thien-su"].hoiSinh);
  s.hieu.push({ loai: "hoi-sinh", hang: bi.hang, x: bi.x, luc: s.t });
  return true;
}
// Thuốc Giáp Gai (Đợt 10): quân ta đang khoác giáp gai thì phản một phần sát thương vừa mất về địch đánh mình
function gaiTa(s, q, d, truoc) {
  if (!d || d.chet || !(s.t < (q.gaiTaDen || -9))) return;
  const mat = Math.max(0, truoc - Math.max(0, q.mau));
  if (!mat) return;
  trung(s, d, mat * q.gaiTa, null, false);
  s.hieu.push({ loai: "gai-ta", hang: q.hang, x: q.cot + 0.85, luc: s.t });
}
// quân ta đánh gần trúng địch: gai đâm lại (Lính Giáp Gai), Không Đầu của thành bạn phản đòn, Thủy Binh Băng đóng băng
function danhGanTrung(s, q, d, cong, coGai = true) {
  const gai = coGai && DICH[d.loai].gai;
  if (gai) { trung(s, q, cong * gai, d.he, true); s.hieu.push({ loai: "gai", hang: q.hang, x: q.cot + 0.85, luc: s.t }); }
  if (chieuDich(d) === "khong-dau" && !q.chet) { trung(s, q, cong * CHIEU["khong-dau"].phan, d.he, true); s.hieu.push({ loai: "phan", hang: d.hang, x: d.x - 0.4, luc: s.t }); }
  bangPhan(s, q, d);
}
// quân ta dính chiêu của thuộc hạ thành bạn đánh trúng (Nấm Lùn độc, Nến Thánh ăn năn, Hoàng Hậu Tro cháy)
function dinhChieuQuan(s, q, loai) {
  const c = CHIEU[loai];
  if (!c || q.chet) return;
  if (loai === "nam-lun") docQuan(s, q, c.doc, c.giay);
  else if (loai === "nen-thanh") { q.yeu = c.yeu; q.yeuDen = s.t + c.giay; }
  else if (loai === "hoang-hau-tro") chayQuan(s, q, c.chay, c.giay);
}
// Thiên Sứ còn sống và chưa dùng: kéo quân vừa ngã đứng day
function hoiSinh(s, bi) {
  const ts = s.quan.find((q) => !q.chet && q !== bi && q.loai === "thien-su" && !q.daHS);
  if (!ts) {
    // Rồng Cầm Đồ chuộc lại người đầu tiên ngã (một lần mỗi trận)
    const rong = !s.daChuoc && s.quan.find((q) => !q.chet && q !== bi && q.loai === "rong-cam-do");
    if (!rong) return false;
    s.daChuoc = true; rong.danh = s.t;
    bi.mau = Math.round(bi.mauMax * CHIEU["rong-cam-do"].chuoc);
    s.hieu.push({ loai: "chuoc", hang: bi.hang, x: bi.cot + 0.5, luc: s.t });
    return true;
  }
  ts.daHS = true; ts.danh = s.t;
  bi.mau = Math.round(bi.mauMax * CHIEU["thien-su"].hoiSinh);
  s.hieu.push({ loai: "hoi-sinh", hang: bi.hang, x: bi.cot + 0.5, luc: s.t });
  return true;
}
// trùm cuối sang giai đoạn 2: quỳ `quy` giây, gỡ hiệu ứng xấu, đổi hệ
function doiGiaiDoan(s, d, gd) {
  d.gd2 = true; d.quyDen = s.t + gd.quy; d.he = gd.he2; d.di = false;
  d.nguDen = d.quenDen = d.tocDen = d.troiDen = d.docDen = d.chayDen = d.bangDen = d.yeuDen = -9;
  d.hoi = Math.max(d.hoi, gd.quy); d.nhCho = Math.max(d.nhCho, gd.quy + 1);
  s.hieu.push({ loai: "giai-doan", hang: d.hang, x: d.x, luc: s.t });
}
// địch mới ra sân (theo lịch, hay do Trưởng Lão gọi)
function themDich(s, loai, hang, x, he) {
  const m = DICH[loai], mau = Math.round(m.mau * s.manh);
  const d = { id: ++s.soId, loai, hang, x, he, mau, mauMax: mau, hoi: m.nhip * 0.5, danh: -9, dau: -9, chet: false, di: true, nguDen: -9, quenDen: -9, tocDen: -9, troiDen: -9, docDen: -9, docSau: 0, doc: 0, hoiCho: 1, chay: 0, chayDen: -9, chaySau: 0, bangDen: -9, yeu: 1, yeuDen: -9, gaiCho: m.gaiDam ? m.gaiDam.nhip * 0.6 : 0, nhamCho: m.dungNham ? m.dungNham.nhip * 0.6 : 0, dongCho: m.dongHang ? m.dongHang.nhip * 0.6 : 0, dien: false,
    khien: 0, khienDen: -9, khienCho: m.khienBan ? m.khienBan.nhip * 0.3 : 0, goiCho: m.goiTapSu ? m.goiTapSu.nhip * 0.5 : 0, goiSo: 0, heI: 0, nhCho: m.nguHanh ? m.nguHanh.nhip * 0.6 : 0, nhI: 0, gd2: false, quyDen: -9 };
  s.dich.push(d);
  return d;
}
// địch dính chiêu thuộc hạ (Nấm Lùn độc, Nến Thánh ăn năn, Hoàng Hậu Tro cháy)
function dinhChieu(s, d, loai) {
  const c = CHIEU[loai];
  if (!c || d.chet) return;
  if (loai === "nam-lun") {
    const dang = s.t < d.docDen;
    d.doc = dang ? Math.max(d.doc, c.doc) : c.doc;
    if (!dang) d.docSau = s.t + 1;
    d.docDen = Math.max(d.docDen, s.t + c.giay);
  } else if (loai === "nen-thanh") { d.yeu = c.yeu; d.yeuDen = s.t + c.giay; }
  else if (loai === "hoang-hau-tro") {
    if (!(s.t < d.chayDen)) d.chaySau = s.t + 1;
    d.chay = c.chay; d.chayDen = s.t + c.giay;
  } else if (loai === "sua-den") { if (s.r() < c.te) { d.choangDen = Math.max(d.choangDen || -9, s.t + c.giay); s.hieu.push({ loai: "te", hang: d.hang, x: d.x, luc: s.t }); } }
  else if (loai === "tien-ca") lui(d, c.lui);
  else if (loai === "ba-dong") d.nguyenDen = s.t + c.giay;
}
// quân ta dính độc (tên tẩm độc, bào tử): mất `doc` máu mỗi giây tới docDen; dính tiếp thì lấy độc mạnh hơn, kéo dài thêm
function docQuan(s, q, doc, giay) {
  if (q.chet) return;
  const dang = s.t < q.docDen;
  q.doc = dang ? Math.max(q.doc, doc) : doc;
  if (!dang) q.docSau = s.t + 1;
  q.docDen = Math.max(q.docDen, s.t + giay);
}
// Thầy Bào Tử chết thì nổ: quân ta quanh chỗ nó ngã dính độc
function noBaoTu(s, d, nc) {
  for (const q of s.quan) if (!q.chet && Math.abs(q.hang - d.hang) <= 1 && Math.abs(q.cot + 0.5 - d.x) <= nc.tam) docQuan(s, q, nc.doc, nc.giay);
  s.hieu.push({ loai: "bao-tu", hang: d.hang, x: d.x, luc: s.t });
}
// cột quân ta đông nhất (bằng nhau thì cột trước); không còn quân thì -1
function cotDong(s) {
  let best = -1, n = 0;
  for (let c = COT_TA - 1; c >= 0; c--) {
    const k = s.quan.filter((q) => !q.chet && q.cot === c).length;
    if (k > n) { n = k; best = c; }
  }
  return best;
}
// hàng có nhiều quân ta nhất (bằng nhau thì hàng giữa trước); không còn quân thì -1
function hangDong(s) {
  let best = -1, n = 0;
  for (const h of [2, 1, 3, 0, 4]) {
    const k = s.quan.filter((q) => !q.chet && q.hang === h).length;
    if (k > n) { n = k; best = h; }
  }
  return best;
}
// quân ta bị cháy (than Pháp Sư Than): mất `chay` máu mỗi giây (hệ Lửa); dính tiếp thì lấy cái mạnh hơn, kéo dài thêm
function chayQuan(s, q, chay, giay) {
  if (q.chet) return;
  const dang = s.t < q.chayDen;
  q.chay = dang ? Math.max(q.chay, chay) : chay;
  if (!dang) q.chaySau = s.t + 1;
  q.chayDen = Math.max(q.chayDen, s.t + giay);
}
// quân ta bị đóng băng: đứng im, không đánh tới dongDen; tan xong được miễn `mien` giây (Thủy Binh Băng)
function dongQuan(s, q, giay, mien = 0) {
  if (q.chet || s.t < q.dongMien) return;
  q.dongDen = Math.max(q.dongDen, s.t + giay); q.dongMien = q.dongDen + mien; q.hoi = Math.max(q.hoi, 0.3);
  s.hieu.push({ loai: "dong", hang: q.hang, x: q.cot + 0.5, luc: s.t });
}
// Thủy Binh Băng: quân ta đánh gần trúng nó thì bị đóng băng
function bangPhan(s, q, d) {
  const bp = DICH[d.loai].bangPhan;
  if (bp && !q.chet) dongQuan(s, q, bp.giay, bp.mien);
}
// Thợ Mỏ Bom chạm là nổ: người trước mặt mất trọn, quân ở 8 ô quanh mất nửa; không có quân thì nổ vào phù thủy
function noBom(s, d, q, b) {
  if (q) {
    trung(s, q, b.cong, d.he, true);
    for (const o of s.quan) if (!o.chet && o !== q && Math.abs(o.hang - q.hang) <= 1 && Math.abs(o.cot - q.cot) <= 1) trung(s, o, b.cong / 2, d.he, true);
  } else trungPT(s, b.cong);
  d.mau = 0; d.chet = true; d.chetLuc = s.t; d.daNo = true;
  s.hieu.push({ loai: "bom", hang: d.hang, x: q ? q.cot + 0.5 : -0.4, luc: s.t });
}
function trungPT(s, cong) {
  cong = Math.max(1, Math.round(cong * 100 / (100 + s.ptc.giap))); // giáp phù thủy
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

// Thuộc hạ hỗ trợ: mặc định hồi một người yếu nhất ở 8 ô quanh; chiêu riêng đổi cách hồi.
function hoTro(s, q, m) {
  const c = CHIEU[q.loai] || {};
  const ke = (b) => Math.abs(b.hang - q.hang) <= 1 && Math.abs(b.cot - q.cot) <= 1;
  const thuong = s.quan.filter((b) => !b.chet && b.mau < b.mauMax);
  const yeuNhat = (ds) => ds.reduce((a, b) => (!a || b.mau / b.mauMax < a.mau / a.mauMax ? b : a), null);
  let ds = [];
  if (c.caDoi) {
    const y = yeuNhat(thuong);
    ds = thuong.map((b) => [b, q.loai === "thuy-than" && b === y ? m.hoi : m.hoi * c.caDoi]);
  } else if (c.quanh) ds = thuong.filter(ke).map((b) => [b, m.hoi * c.quanh]);
  else { const y = yeuNhat(thuong.filter(ke)); if (y) ds = [[y, m.hoi]]; }
  let lam = ds.length > 0;
  // gỡ sương chậm, độc, cháy và băng: Ma Chổi cho quân ô kề, Thiên Sứ cho cả đội
  if (q.loai === "ma-choi" || q.loai === "thien-su") {
    for (const b of s.quan) {
      if (b.chet || !(q.loai === "thien-su" || ke(b))) continue;
      if (s.t < (b.chamDen || -9)) { b.chamDen = -9; lam = true; }
      if (s.t < b.docDen) { b.docDen = -9; lam = true; }
      if (s.t < b.chayDen) { b.chayDen = -9; lam = true; }
      if (s.t < b.dongDen) { b.dongDen = -9; lam = true; }
    }
  }
  // Ma Chổi quét bay đạn địch quanh mình
  if (q.loai === "ma-choi") {
    for (const b of s.dan) if (b.phe === "dich" && !b.het && Math.abs(b.hang - q.hang) <= 1 && Math.abs(b.x - (q.cot + 0.5)) <= c.quet) { b.het = true; lam = true; }
  }
  // Ấm Trà Cáu: phun hơi nóng, quân ô kề đánh mạnh hơn (không cần ai mất máu)
  if (q.loai === "am-tra") for (const b of s.quan) if (!b.chet && b !== q && ke(b) && b.m?.vai !== "ho-tro") { buffTra(s, b, c.luc, c.giay); lam = true; }
  if (!lam) return;
  for (const [b, n] of ds) { const c0 = b.mau; b.mau = Math.min(b.mauMax, b.mau + n); s.hieu.push({ loai: "hoi", hang: b.hang, x: b.cot + 0.5, luc: s.t, so: Math.round(b.mau - c0) }); }
  if (q.loai !== "qua" && q.loai !== "buon-ran") s.hieu.push({ loai: "ht-" + q.loai, hang: q.hang, x: q.cot + 0.5, luc: s.t });
  q.hoi = m.nhip; q.danh = s.t;
}
// đạn quân ta trúng địch: chiêu riêng theo người bắn
function trungDan(s, b, d) {
  if (b.tu === "co-bang" && !d.chet) d.bangDen = s.t + CHIEU["co-bang"].giay;
  else if (b.tu === "sau-but" && !d.chet) d.soDen = s.t + CHIEU["sau-but"].giay;
  else if (b.tu === "doi-no") {
    const c = CHIEU["doi-no"];
    if (s.no < c.toiDa) { s.no = Math.min(c.toiDa, s.no + c.xu); s.hieu.push({ loai: "no", hang: d.hang, x: d.x, luc: s.t }); }
  }
}

function buoc(s) {
  const dt = BUOC;
  s.t += dt;
  apCongHuong(s);
  // điểm triệu hồi
  s.hoiDiem += dt;
  if (s.hoiDiem >= DIEM.hoi) { s.hoiDiem -= DIEM.hoi; s.diem = Math.min(DIEM.toiDa, s.diem + 1); }
  // lọ thuốc rơi xuống
  for (const l of s.bayLo) if (!l.xong && s.t >= l.den) { l.xong = true; voLo(s, l); }
  s.bayLo = s.bayLo.filter((l) => !l.xong);
  // gai trùm vùng 3 trồi lên (trùm phải còn sống)
  for (const k of s.gaiDam) {
    if (k.xong || s.t < k.den) continue;
    k.xong = true;
    if (!s.dich.some((d) => d.id === k.tu && !d.chet)) continue;
    for (const q of s.quan) if (!q.chet && q.cot === k.cot) trung(s, q, k.cong, k.he, true);
    s.hieu.push({ loai: "gai-dam", hang: 2, x: k.cot + 0.5, luc: s.t });
  }
  s.gaiDam = s.gaiDam.filter((k) => !k.xong);
  // dung nham trùm vùng 4: báo trước xong thì đổ xuống (trùm phải còn sống), nằm đó `giay` giây, đốt quân đứng trên mỗi giây
  for (const k of s.dungNham) {
    if (s.t < k.den) continue;
    if (!k.bat) {
      k.bat = true; k.sau = k.den;
      if (!s.dich.some((d) => d.id === k.tu && !d.chet)) { k.het = s.t; continue; }
      s.hieu.push({ loai: "dung-nham", hang: k.hang, x: 1.5, luc: s.t });
    }
    while (k.sau <= s.t && k.sau < k.het) {
      k.sau += 1;
      for (const q of s.quan) if (!q.chet && q.hang === k.hang) trung(s, q, k.cong, k.he, true);
    }
  }
  s.dungNham = s.dungNham.filter((k) => !(k.bat && s.t >= k.het));
  // băng trùm vùng 5: báo trước xong thì đóng băng cả hàng (trùm phải còn sống)
  for (const k of s.dongHang) {
    if (k.xong || s.t < k.den) continue;
    k.xong = true;
    if (!s.dich.some((d) => d.id === k.tu && !d.chet)) continue;
    for (const q of s.quan) if (!q.chet && q.hang === k.hang) { trung(s, q, k.cong, k.he, true); dongQuan(s, q, k.giay); }
    s.hieu.push({ loai: "dong-hang", hang: k.hang, x: 1.5, luc: s.t });
  }
  s.dongHang = s.dongHang.filter((k) => !k.xong);
  // đòn to trùm vùng 1–2 (Đợt 7 phiên 2): báo xong thì giáng cả cột / cả hàng (trùm phải còn sống)
  for (const k of s.donTo) {
    if (k.xong || s.t < k.den) continue;
    k.xong = true;
    if (!s.dich.some((d) => d.id === k.tu && !d.chet)) continue;
    for (const q of s.quan) if (!q.chet && (k.kieu === "cot" ? q.cot === k.so : q.hang === k.so)) { trung(s, q, k.cong, k.he, true); if (k.ve === "bao-tu") s.hieu.push({ loai: "bao-tu", hang: q.hang, x: q.cot + 0.5, luc: s.t }); }
    if (k.ve === "song") s.hieu.push({ loai: "song", hang: k.so, x: COT_TA - 0.5, luc: s.t });
    s.hieu.push({ loai: "don-to", kieu: k.kieu, so: k.so, hang: k.kieu === "hang" ? k.so : 2, x: k.kieu === "cot" ? k.so + 0.5 : 1.5, luc: s.t });
  }
  s.donTo = s.donTo.filter((k) => !k.xong);
  // Bóng Không Tên nhại skill phù thủy
  for (const n of s.nhai) if (!n.xong && s.t >= n.den) { n.xong = true; nhaiSkill(s, n); }
  s.nhai = s.nhai.filter((n) => !n.xong);
  // phù thủy trùm thành bạn: skill báo trước xong thì giáng xuống (người thi phải còn sống)
  for (const k of s.skDich) if (!k.xong && s.t >= k.den) { k.xong = true; apSkillDich(s, k); }
  s.skDich = s.skDich.filter((k) => !k.xong);
  // việc hẹn của chiêu cuối (Ếch day ngáp, Không Đầu chém xong cúi chào), chiêu cuối phía địch báo xong thì tung
  for (const h of s.hen) if (!h.xong && s.t >= h.den) { h.xong = true; lamHen(s, h); }
  s.hen = s.hen.filter((h) => !h.xong);
  for (const k of s.ccDich) if (!k.xong && s.t >= k.den) { k.xong = true; tungCCDich(s, k); }
  s.ccDich = s.ccDich.filter((k) => !k.xong);
  // địch ra sân
  while (s.iLich < s.lich.length && s.lich[s.iLich].t <= s.t) {
    const l = s.lich[s.iLich++];
    themDich(s, l.loai, l.hang, X_RA, l.he);
  }
  // quân ta
  for (const q of s.quan) {
    if (q.chet) continue;
    if (q.hon && s.t >= q.honDen) { q.hon = false; q.mau = 0; q.chet = true; q.chetLuc = s.t; continue; } // hồn Bà Đồng gọi về hết giờ: tan
    const m = q.m || QUAN[q.loai];
    if (s.t < q.docDen && s.t >= q.docSau) { q.docSau += 1; trung(s, q, q.doc, null, true); if (q.chet) continue; } // dính độc
    if (s.t < q.chayDen && s.t >= q.chaySau) { q.chaySau += 1; trung(s, q, q.chay, "lua", true); if (q.chet) continue; } // bị cháy
    if (q.loai === "re-co-thu") q.mau = Math.min(q.mauMax, q.mau + CHIEU["re-co-thu"].tuHoi * dt); // rễ hút nước, tự hồi
    if (!q.ccHet) q.no = Math.min(1, q.no + dt / NO.day); // nộ tự đầy dần
    if (s.t < q.nguDen) continue; // Ếch Sương đang ngủ bù
    if (s.t < q.dongDen) continue; // bị đóng băng
    if (s.t < (q.xiengDen || -9)) continue; // bị phù thủy trùm thành bạn xiềng gai: không đánh được
    q.hoi -= (s.t < (q.chamDen || -9) ? dt / q.cham : dt) * (s.t < (q.nhanhDen || -9) ? 1 + (q.nhanhK ?? CHIEU_CUOI.qua.nhanh) : 1); // dính sương: đánh chậm; Quạ "Duyệt Chi": nhanh hơn
    if (q.hoi > 0) continue;
    if (m.vai === "chan") {
      const x0 = q.cot + 0.5, truoc = (d) => d.x - x0 > 0 && d.x - x0 <= 1.05;
      const d = s.dich.find((d) => !d.chet && d.hang === q.hang && truoc(d));
      if (d) {
        const cong = congQ(s, q, m);
        trungTa(s, d, cong, q.he); q.hoi = m.nhip; q.danh = s.t;
        danhGanTrung(s, q, d, cong);
        if (q.chet) continue;
        if (q.loai === "re-co-thu") {
          // rễ lan sang hai hàng kề: nửa sát thương + trói chân
          const c = CHIEU["re-co-thu"];
          for (const b of s.dich) if (!b.chet && Math.abs(b.hang - q.hang) === 1 && truoc(b)) { trungTa(s, b, cong / 2, q.he); b.troiDen = Math.max(b.troiDen, s.t + c.troi); }
          d.troiDen = Math.max(d.troiDen, s.t + c.troi);
          s.hieu.push({ loai: "re", hang: q.hang, x: x0 + 0.8, luc: s.t });
        }
      }
    } else if (m.vai === "xa") {
      if (s.dich.some((d) => !d.chet && d.hang === q.hang && d.x > q.cot + 0.5 && d.x < COT + 0.1)) {
        const ct = CHIEU["cung-thu"], fan = q.loai === "cung-thu" && s.pt.mau >= s.pt.mauMax * ct.tren ? 1 + ct.them : 1; // Hướng Dương: chủ nhân khoẻ thì bắn hăng
        s.dan.push({ loai: DAN_QUAN[q.loai] || "cau-lua", tu: q.loai, phe: "ta", hang: q.hang, x: q.cot + 0.9, toc: 7, cong: congQ(s, q, m) * fan, he: q.he });
        q.hoi = m.nhip; q.danh = s.t;
      }
    } else if (m.vai === "vung") {
      // đánh vùng: trúng mọi địch trước mặt trong `tam` ô, ở hàng mình và hai hàng kề
      const x0 = q.cot + 0.5;
      const ds = s.dich.filter((d) => !d.chet && Math.abs(d.hang - q.hang) <= 1 && d.x > x0 && d.x - x0 <= m.tam && d.x < COT + 0.1);
      if (ds.length) {
        const cong = congQ(s, q, m);
        for (const d of ds) { trungTa(s, d, cong, q.he); dinhChieu(s, d, q.loai); if (d.x - x0 <= 1.05) danhGanTrung(s, q, d, cong, false); if (q.chet) break; }
        s.hieu.push({ loai: "vung", tu: q.loai, hang: q.hang, x: x0 + m.tam / 2, tam: m.tam, he: q.he, luc: s.t });
        q.hoi = m.nhip; q.danh = s.t;
      }
    } else if (m.vai === "ho-tro") hoTro(s, q, m);
  }
  // ra đòn / hồi máu ngay bước này thì nộ lên
  for (const q of s.quan) if (!q.chet && !q.ccHet && q.danh === s.t) q.no = Math.min(1, q.no + NO.danh);
  // phù thủy bắn phép vào địch gần nhất trên sân
  s.pt.hoi -= dt;
  if (s.pt.hoi <= 0) {
    const d = s.dich.filter((d) => !d.chet && d.x < COT).sort((a, b) => a.x - b.x)[0];
    if (d) { s.dan.push({ loai: "phep", phe: "pt", hang: 2, y: 2, x: -0.6, toc: 8, cong: s.ptc.cong, he: null, dich: d.id }); s.pt.hoi = s.ptc.nhip; s.pt.phep = s.t; }
  }
  // địch
  for (const d of s.dich) {
    if (d.chet) continue;
    const m = DICH[d.loai];
    if (s.t < d.quyDen) { d.di = false; continue; } // trùm cuối đang quỳ đổi giai đoạn
    // độc: mất máu mỗi giây
    if (s.t < d.docDen && s.t >= d.docSau) { d.docSau += 1; trung(s, d, d.doc, null, false); if (d.chet) continue; }
    // cháy (Hoàng Hậu Tro): mất máu mỗi giây, hệ Lửa
    if (s.t < d.chayDen && s.t >= d.chaySau) { d.chaySau += 1; trung(s, d, d.chay, "lua", false); if (d.chet) continue; }
    if (s.t < d.nguDen) { d.di = false; continue; } // ngủ: đứng im, không đánh
    if (s.t < (d.choangDen || -9)) { d.di = false; continue; } // bị Phá!: choáng, đứng im, đồng hồ đòn to cũng dừng
    if (s.t < (d.dongDen || -9)) { d.di = false; continue; } // chiêu cuối Cô Băng / Bóng Đè: đứng im, không đánh
    // thuộc hạ thành bạn: nộ đầy (đã vào sân) thì báo trước rồi tự tung chiêu cuối
    if (m.quan && d.x < COT) {
      d.no = Math.min(1, (d.no || 0) + dt / NO.day);
      if (d.no >= 1) { d.no = 0; s.ccDich.push({ tu: d.id, den: s.t + NO.bao }); s.hieu.push({ loai: "cc-bao", tu: m.quan, hang: d.hang, x: d.x, luc: s.t }); }
    }
    if (s.t < d.quenDen) { d.di = true; d.lui = true; d.x = Math.min(X_RA, d.x + m.toc * dt); continue; } // quên đường: đi lùi
    d.lui = false;
    const bang = Math.min(s.t < d.bangDen ? CHIEU["co-bang"].cham : 1, s.t < (d.chamDen || -9) ? d.chamK : 1); // dính băng Cô Băng / bào tử Nấm Lùn: đi và đánh chậm
    d.hoi -= dt * bang;
    // trùm vùng 1–2: hẹn đòn to vào cột / hàng quân ta đông nhất (Đợt 7 phiên 2, để có đòn mà Phá!)
    if (m.donTo && d.x < COT) {
      d.donCho = (d.donCho ?? m.donTo.nhip * 0.6) - dt * bang;
      if (d.donCho <= 0) {
        const dt2 = m.donTo, so = dt2.kieu === "cot" ? cotDong(s) : hangDong(s);
        d.donCho = dt2.nhip;
        if (so >= 0) { s.donTo.push({ kieu: dt2.kieu, so, den: s.t + dt2.bao, cong: dt2.cong * s.manhCong, he: d.he, tu: d.id, ve: dt2.ve }); d.danh = s.t; }
      }
    }
    // trùm Rừng Gai: hẹn gai trồi ở cột quân ta đông nhất (ngủ, quên đường thì hoãn)
    if (m.gaiDam) {
      d.gaiCho -= dt * bang;
      if (d.gaiCho <= 0) {
        d.gaiCho = m.gaiDam.nhip;
        const cot = cotDong(s);
        if (cot >= 0) { s.gaiDam.push({ cot, den: s.t + m.gaiDam.bao, cong: m.gaiDam.cong * s.manhCong, he: d.he, tu: d.id }); d.danh = s.t; }
      }
    }
    // trùm Mỏ Than: hẹn dung nham đổ lên hàng quân ta đông nhất
    if (m.dungNham) {
      d.nhamCho -= dt * bang;
      if (d.nhamCho <= 0) {
        const dn = m.dungNham, hang = hangDong(s);
        d.nhamCho = dn.nhip;
        if (hang >= 0) { s.dungNham.push({ hang, den: s.t + dn.bao, het: s.t + dn.bao + dn.giay, cong: dn.cong * s.manhCong, he: d.he, tu: d.id }); d.danh = s.t; }
      }
    }
    // trùm Cảng Băng: hẹn đóng băng hàng quân ta đông nhất
    if (m.dongHang) {
      d.dongCho -= dt * bang;
      if (d.dongCho <= 0) {
        const dh = m.dongHang, hang = hangDong(s);
        d.dongCho = dh.nhip;
        if (hang >= 0) { s.dongHang.push({ hang, den: s.t + dh.bao, giay: dh.giay, cong: dh.cong * s.manhCong, he: d.he, tu: d.id }); d.danh = s.t; }
      }
    }
    // trùm cuối Solenne: thi phép ngũ hành theo vòng Lửa → Mộc → Nước
    if (m.nguHanh) {
      const nh = m.nguHanh;
      d.nhCho -= dt * bang;
      if (d.nhCho <= 0) {
        d.nhCho = d.gd2 ? nh.nhip2 : nh.nhip;
        const he = ["lua", "moc", "nuoc"][d.nhI % 3];
        let co = false;
        if (he === "lua") { const hang = hangDong(s); if (hang >= 0) { s.dungNham.push({ hang, den: s.t + nh.bao, het: s.t + nh.bao + nh.lua.giay, cong: nh.lua.cong * s.manhCong, he, tu: d.id }); co = true; } }
        else if (he === "moc") { const cot = cotDong(s); if (cot >= 0) { s.gaiDam.push({ cot, den: s.t + nh.bao, cong: nh.moc.cong * s.manhCong, he, tu: d.id }); co = true; } }
        else { const hang = hangDong(s); if (hang >= 0) { s.dongHang.push({ hang, den: s.t + nh.bao, giay: nh.nuoc.giay, cong: nh.nuoc.cong * s.manhCong, he, tu: d.id }); co = true; } }
        if (co) { d.nhI++; d.danh = s.t; s.hieu.push({ loai: "ngu-hanh", he, hang: d.hang, x: d.x, luc: s.t }); }
      }
    }
    // Hiệp Sĩ Mặt Trời: phủ khiên lên mình và đồng bọn quanh
    if (m.khienBan) {
      const kb = m.khienBan;
      d.khienCho -= dt;
      if (d.khienCho <= 0) {
        d.khienCho = kb.nhip;
        for (const b of s.dich) if (!b.chet && Math.abs(b.hang - d.hang) <= 1 && Math.abs(b.x - d.x) <= kb.tam) { b.khien = Math.round(kb.khien * s.manh); b.khienDen = s.t + kb.giay; }
        s.hieu.push({ loai: "khien-ban", hang: d.hang, x: d.x, tam: kb.tam, luc: s.t });
      }
    }
    // Trưởng Lão: gọi Tập Sự ra trước mặt (chỉ khi đã vào sân)
    if (m.goiTapSu && d.x < COT && d.goiSo < m.goiTapSu.toiDa) {
      const gt = m.goiTapSu;
      d.goiCho -= dt * bang;
      if (d.goiCho <= 0) {
        d.goiCho = gt.nhip;
        const hangs = [d.hang - 1, d.hang + 1, d.hang].filter((h) => h >= 0 && h < HANG).slice(0, gt.so);
        for (const h of hangs) if (d.goiSo < gt.toiDa) { themDich(s, "tap-su", h, d.x - 0.4, s.r.chon(["lua", "moc", "nuoc"])); d.goiSo++; }
        d.danh = s.t;
        s.hieu.push({ loai: "goi-tap-su", hang: d.hang, x: d.x, luc: s.t });
      }
    }
    // Rễ Cổ Thụ của thành bạn: tự hồi
    if (m.quan === "re-co-thu") d.mau = Math.min(d.mauMax, d.mau + CHIEU["re-co-thu"].tuHoi * dt * heHoiDich(s, d));
    // phù thủy trùm thành bạn: dùng skill nhánh Chiến của chủ thành (đã vào sân mới dùng)
    if (m.skPT && d.x < COT) thiSkillDich(s, d, m);
    // thuộc hạ hỗ trợ của thành bạn: chiêu riêng (Ma Chổi, Chuông Gió, Thủy Thần, Thiên Sứ); loại khác hồi như y sĩ
    if (m.hoi && m.quan && CHIEU[m.quan] && m.quan !== "buon-ran") {
      d.hoiCho -= dt;
      if (d.hoiCho <= 0) hoTroDich(s, d, m);
    } else if (m.hoi) {
    // y sĩ: tự hồi máu cho đồng đội gần nhất đang mất máu, không cần đứng lại
      d.hoiCho -= dt;
      if (d.hoiCho <= 0) {
        const b = s.dich.filter((b) => !b.chet && b.mau < b.mauMax && Math.abs(b.hang - d.hang) <= 1 && Math.abs(b.x - d.x) <= m.hoiTam)
          .sort((a, c) => a.mau / a.mauMax - c.mau / c.mauMax)[0];
        if (b) {
          const c0 = b.mau; b.mau = Math.min(b.mauMax, b.mau + m.hoi * heHoiDich(s, b)); d.hoiCho = m.hoiNhip; d.danh = s.t;
          s.hieu.push({ loai: "hoi-dich", hang: b.hang, x: b.x, luc: s.t, so: Math.round(b.mau - c0) });
        }
      }
    }
    const tam = m.tam || 0.9;
    const q = quanTruoc(s, d, tam);
    const toiPT = d.x <= X_PT + (m.tam ? 1.2 : 0);
    const troi = s.t < d.troiDen; // trói chân: không đi được, vẫn đánh
    const chanBia = !q && !toiPT && biaTruoc(s, d); // tấm bia Bia Mộ chắn đường: đứng chờ
    d.di = !q && !toiPT && !troi && !chanBia;
    if (d.di) { d.x -= m.toc * dt * bang; continue; }
    if (chanBia) continue;
    if (troi && !q && !toiPT) continue;
    if (m.bom) { noBom(s, d, q, { ...m.bom, cong: m.bom.cong * s.manhCong }); continue; } // Thợ Mỏ Bom: chạm là nổ
    if (d.hoi > 0) continue;
    const dien = d.dien && m.noiDien; // Lính Lò Rèn nổi điên: đánh mạnh và nhanh hơn
    d.hoi = m.nhip * (dien ? dien.nhip : 1) * (d.gd2 ? m.giaiDoan.nhip2 : 1); d.danh = s.t;
    const cong = m.cong * s.manhCong * (s.t < d.yeuDen ? d.yeu : 1) * (dien ? dien.cong : 1); // ăn năn (Nến Thánh): đánh yếu đi
    // mọc tóc che mắt: có thể đánh trượt
    if (s.t < (d.truotDen || -9) || (s.t < d.tocDen && s.r() < THUOC_TRAN["moc-toc"].truot) || (meoGan(s, d) && s.r() < CHIEU["meo-den"].truot)) { s.hieu.push({ loai: "truot", hang: d.hang, x: d.x, luc: s.t }); continue; }
    if (m.baoTuyet) {
      // Pháp Sư Bão Tuyết: bão tuyết quanh nó, trúng mọi quân ta ở 3 hàng trong tầm, làm chậm
      const bt = m.baoTuyet;
      for (const b of s.quan) if (!b.chet && Math.abs(b.hang - d.hang) <= 1 && d.x - (b.cot + 0.5) <= m.tam) {
        const truocB = b.mau;
        trung(s, b, cong, d.he, true);
        gaiTa(s, b, d, truocB);
        if (!b.chet) { b.cham = bt.cham; b.chamDen = s.t + bt.giay; }
      }
      if (toiPT) trungPT(s, cong);
      s.hieu.push({ loai: "bao-tuyet", hang: d.hang, x: d.x - m.tam / 2, tam: m.tam, luc: s.t });
    } else if (m.vungQ) {
      // thuộc hạ đánh vùng của thành bạn: trúng mọi quân ta trước mặt trong `tam` ô, ở hàng mình và hai hàng kề
      for (const b of s.quan) if (!b.chet && Math.abs(b.hang - d.hang) <= 1 && d.x - (b.cot + 0.5) <= m.tam && d.x > b.cot + 0.5) { const truocB = b.mau; trung(s, b, cong, d.he, true); gaiTa(s, b, d, truocB); dinhChieuQuan(s, b, m.quan); }
      if (toiPT) trungPT(s, cong);
      s.hieu.push({ loai: "vung", hang: d.hang, x: d.x - m.tam / 2, tam: m.tam, he: d.he, luc: s.t });
    } else if (m.tam) {
      s.dan.push({ loai: m.dan || (m.cham ? "suong" : m.docDan ? "ten-doc" : m.chayDan ? "than" : m.hutDan ? "nguyen" : m.doiHe ? "cau-vong" : "sach-bay"), phe: "dich", hang: d.hang, x: d.x - 0.3, toc: m.cham ? -5 : -6, cong, he: d.he, cham: m.cham, chamGiay: m.chamGiay, doc: m.docDan, docGiay: m.docGiay, chay: m.chayDan, chayGiay: m.chayGiay, ...(m.xuyen ? { loai: "lao", xuyen: m.xuyen, sau: m.sau, trungId: [] } : {}), nguon: d.id, ...(m.hutDan ? { hut: m.hutDan, tu: d.id } : {}), ...(m.quan || m.pt ? { lat: true } : {}), ...(m.quan === "doi-no" ? { doiNo: true } : {}) });
      // Pháp Sư Lăng Kính: bắn xong đổi hệ
      if (m.doiHe) { d.heI = (d.heI + 1) % m.doiHe.length; d.he = m.doiHe[d.heI]; }
    } else if (q) {
      const truocQ = q.mau;
      trung(s, q, cong, d.he, true);
      gaiTa(s, q, d, truocQ);
      // Rễ Cổ Thụ của thành bạn: rễ lan sang quân ta cùng cột ở hai hàng kề, nửa sát thương
      if (m.quan === "re-co-thu") {
        for (const b of s.quan) if (!b.chet && b.cot === q.cot && Math.abs(b.hang - q.hang) === 1) trung(s, b, cong / 2, d.he, true);
        s.hieu.push({ loai: "re", hang: d.hang, x: d.x - 0.6, luc: s.t, lat: true });
      }
      // Không Đầu phản đòn lịch sự
      if (q.loai === "khong-dau" && !d.chet) { trung(s, d, cong * CHIEU["khong-dau"].phan, q.he, false); s.hieu.push({ loai: "phan", hang: q.hang, x: q.cot + 0.9, luc: s.t }); }
      if (m.song) {
        // trùm đầm dâng sóng: quân đứng sau cùng hàng dính nửa sát thương, phù thủy cũng ướt nếu hàng giữa trống
        for (const b of s.quan) if (!b.chet && b !== q && b.hang === q.hang && b.cot < q.cot) trung(s, b, cong / 2, d.he, true);
        s.hieu.push({ loai: "song", hang: q.hang, x: q.cot + 0.5, luc: s.t });
      } else if (m.trum) {
        // trùm đập sổ: bụi bào tử văng sang ô trên và dưới, nửa sát thương
        for (const b of s.quan) if (!b.chet && b.cot === q.cot && Math.abs(b.hang - q.hang) === 1) trung(s, b, cong / 2, d.he, true);
        s.hieu.push({ loai: m.vang || "bao-tu", hang: q.hang, x: q.cot + 0.5, luc: s.t });
      }
    } else trungPT(s, cong);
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
      const d = s.dich.filter((d) => !d.chet && d.hang === b.hang && d.x <= b.x + 0.2 && d.x > b.x - 0.6 && !(b.trungId && b.trungId.includes(d.id))).sort((a, c) => a.x - c.x)[0];
      if (d && b.xuyenTa) { s.ccTu = b.tu; trung(s, d, b.cong, b.he, false); s.ccTu = null; b.trungId.push(d.id); } // cầu lửa chiêu cuối Nháy: xuyên qua (vẫn tính là chiêu cuối, Phá! được)
      else if (d) { trungTa(s, d, b.cong, b.he); b.het = true; trungDan(s, b, d); }
      else if (b.x > COT + 0.5) b.het = true;
    } else {
      const q = s.quan.filter((q) => !q.chet && q.hang === b.hang && q.cot + 0.5 >= b.x - 0.2 && q.cot + 0.5 < b.x + 0.6 && !(b.trungId && b.trungId.includes(q.id))).sort((a, c) => c.cot - a.cot)[0];
      if (q && q.loai === "guong" && s.r() < CHIEU.guong.phan) {
        // Gương Tự Luyến soi ngược: đạn bay về phía địch, Gương không mất máu
        b.het = true; q.danh = s.t;
        s.dan.push({ loai: "tia-sang", tu: "guong", phe: "ta", hang: q.hang, x: q.cot + 0.9, toc: 8, cong: b.cong, he: "sang" });
        s.hieu.push({ loai: "phan-guong", hang: q.hang, x: q.cot + 0.6, luc: s.t });
      } else if (q) {
        const truoc = q.mau;
        trung(s, q, b.cong, b.he, true);
        if (b.nguon) gaiTa(s, q, s.dich.find((d) => d.id === b.nguon), truoc);
        // đạn nguyền (Tín Đồ Bóng Đêm): người bắn hồi lại một phần sát thương
        if (b.hut) { const d = s.dich.find((d) => d.id === b.tu && !d.chet), mat = Math.max(0, truoc - q.mau); if (d && mat) { d.mau = Math.min(d.mauMax, d.mau + mat * b.hut * heHoiDich(s, d)); s.hieu.push({ loai: "hut-dich", hang: d.hang, x: d.x, tu: q.cot + 0.5, hangTu: q.hang, luc: s.t }); } }
        // lao xuyên (Lính Lao Móc): bay tiếp, trúng người sau yếu hơn
        if (b.xuyen > 1) { b.xuyen--; b.trungId.push(q.id); b.cong *= b.sau; } else b.het = true;
        if (b.cham && !q.chet) { q.cham = b.cham; q.chamDen = s.t + b.chamGiay; }
        if (b.doc) docQuan(s, q, b.doc, b.docGiay);
        if (b.chay) chayQuan(s, q, b.chay, b.chayGiay);
        if (b.doiNo) doiNoDich(s, q.hang, q.cot + 0.5);
      }
      else if (b.trungId?.length && b.x <= 0) b.het = true; // lao đã xuyên qua quân ta thì cắm xuống ván, không tới phù thủy
      else if (b.x <= X_PT) { trungPT(s, b.cong); b.het = true; if (b.doiNo) doiNoDich(s, 2, -0.6); }
    }
  }
  s.dan = s.dan.filter((b) => !b.het);
  s.bia = s.bia.filter((b) => s.t < b.het);
  s.hieu = s.hieu.filter((h) => s.t - h.luc < 1.5);
  // thắng thua
  if (s.pt.mau <= 0) s.pha = "thua";
  else if (s.iLich >= s.lich.length && s.dich.every((d) => d.chet)) {
    s.pha = "thang";
    if (s.quan.some((q) => !q.chet && q.loai === "rong-cam-do")) s.no += CHIEU["rong-cam-do"].xu; // Rồng Cầm Đồ thu lãi
  }
  else if (s.t >= s.gio) { s.pha = "thua"; s.hetGio = true; }
}

// ---------- thành bạn: chiêu riêng thuộc hạ phía địch, skill phù thủy trùm ----------
// Dơi Nợ của thành bạn: xu trúng ta thì đòi mất 1 điểm triệu hồi (tối đa toiDa lần mỗi trận)
function doiNoDich(s, hang, x) {
  const c = CHIEU["doi-no"];
  if (s.noMat >= c.toiDa || s.diem <= 0) return;
  s.noMat++; s.diem = Math.max(0, s.diem - 1);
  s.hieu.push({ loai: "no-mat", hang, x, luc: s.t });
}
// hỗ trợ phía địch: hồi + chiêu riêng. Không ai cần thì chờ, khỏi tốn lượt.
function hoTroDich(s, d, m) {
  const c = CHIEU[m.quan], ke = (b) => Math.abs(b.hang - d.hang) <= 1 && Math.abs(b.x - d.x) <= 1.5;
  const song = s.dich.filter((b) => !b.chet && b.x < COT + 0.5), thuong = song.filter((b) => b.mau < b.mauMax);
  const yeuNhat = (ds) => ds.reduce((a, b) => (!a || b.mau / b.mauMax < a.mau / a.mauMax ? b : a), null);
  let ds = [];
  if (c.caDoi) { const y = yeuNhat(thuong); ds = thuong.map((b) => [b, m.quan === "thuy-than" && b === y ? m.hoi : m.hoi * c.caDoi]); }
  else if (c.quanh) ds = thuong.filter(ke).map((b) => [b, m.hoi * c.quanh]);
  else { const y = yeuNhat(thuong.filter((b) => ke(b))); if (y) ds = [[y, m.hoi]]; }
  let lam = ds.length > 0;
  // Ma Chổi gỡ hiệu ứng xấu cho đồng bọn ô kề, Thiên Sứ cho cả đội; Ma Chổi quét bay đạn của ta quanh mình
  if (m.quan === "ma-choi" || m.quan === "thien-su") {
    for (const b of song) {
      if (!(m.quan === "thien-su" || ke(b))) continue;
      for (const k of ["docDen", "chayDen", "bangDen", "yeuDen", "troiDen", "tocDen", "quenDen"]) if (s.t < b[k]) { b[k] = -9; lam = true; }
    }
  }
  if (m.quan === "ma-choi") {
    for (const b of s.dan) if ((b.phe === "ta" || b.phe === "pt") && !b.het && Math.abs((b.y ?? b.hang) - d.hang) <= 1 && Math.abs(b.x - d.x) <= c.quet) { b.het = true; lam = true; }
  }
  if (!lam) return;
  for (const [b, n] of ds) { const c0 = b.mau; b.mau = Math.min(b.mauMax, b.mau + n * heHoiDich(s, b)); s.hieu.push({ loai: "hoi-dich", hang: b.hang, x: b.x, luc: s.t, so: Math.round(b.mau - c0) }); }
  if (m.quan !== "qua") s.hieu.push({ loai: "ht-" + m.quan, hang: d.hang, x: d.x, luc: s.t, dich: true });
  d.hoiCho = m.hoiNhip; d.danh = s.t;
}
// tâm 3×3 trúng nhiều quân ta nhất (bằng nhau thì gần phù thủy ta hơn); không còn quân thì null
function oDongQuan(s) {
  let best = null, n = 0;
  for (let c = 0; c < COT_TA + 1; c++) for (const h of [2, 1, 3, 0, 4]) {
    const k = s.quan.filter((q) => !q.chet && Math.abs(q.hang - h) <= 1 && Math.abs(q.cot - c) <= 1).length;
    if (k > n) { n = k; best = { hang: h, cot: c }; }
  }
  return best;
}
// phù thủy trùm: skill nào hồi xong thì hẹn giáng vào ô đông quân ta nhất, báo trước `bao` giây
function thiSkillDich(s, d, m) {
  d.skCho ||= Object.fromEntries(Object.entries(m.skPT).map(([id, k], i) => [id, k.dau + i * 2]));
  for (const [id, k] of Object.entries(m.skPT)) {
    d.skCho[id] -= dt0(s, d);
    if (d.skCho[id] > 0) continue;
    const o = oDongQuan(s);
    if (!o) { d.skCho[id] = 1; continue; }
    d.skCho[id] = k.cho;
    s.skDich.push({ id, ...o, den: s.t + k.bao, tu: d.id, k: 1 });
    s.hieu.push({ loai: "pt-sk", sk: id, hang: d.hang, x: d.x, luc: s.t });
    d.danh = s.t;
    // Bóng Không Tên của thành bạn nhại lại, nhắm quân ta đầu hàng của Bóng
    const c = CHIEU["bong-khong-ten"];
    for (const b of s.dich) if (!b.chet && b.x < COT && DICH[b.loai].quan === "bong-khong-ten") {
      const q = s.quan.filter((q) => !q.chet && q.hang === b.hang).sort((a, e) => e.cot - a.cot)[0];
      s.skDich.push({ id, hang: b.hang, cot: q ? q.cot : o.cot, den: s.t + k.bao + c.tre, tu: b.id, k: c.nhai, nhai: true });
    }
  }
}
// nhịp đếm skill của trùm: dính băng Cô Băng thì chậm theo
const dt0 = (s, d) => BUOC * (s.t < d.bangDen ? CHIEU["co-bang"].cham : 1);
function apSkillDich(s, k) {
  const d = s.dich.find((d) => d.id === k.tu && !d.chet);
  if (!d) return;
  const sk = DICH["ban-pt"]?.skPT?.[k.id];
  if (!sk) return;
  if (k.nhai) s.hieu.push({ loai: "nhai", hang: d.hang, x: d.x, luc: s.t });
  s.hieu.push({ loai: "sk-" + k.id, hang: k.hang, x: k.cot + 0.5, luc: s.t, nhai: k.nhai, dich: true });
  for (const q of s.quan) {
    if (q.chet || !trongVung(q, k.hang, k.cot, true)) continue;
    if (k.id === "mua-lua") trung(s, q, sk.cong * k.k * s.manhCong, sk.he, true);
    else if (k.id === "xieng-gai") { q.xiengDen = Math.max(q.xiengDen || -9, s.t + sk.giay * k.k); q.hoi = Math.max(q.hoi, 0.3); }
    else if (k.id === "hut-mau") {
      const truoc = q.mau; trung(s, q, sk.cong * k.k * s.manhCong, null, true);
      const mat = Math.max(0, truoc - q.mau);
      if (mat) { const pt = s.dich.find((x) => x.loai === "ban-pt" && !x.chet) || d; pt.mau = Math.min(pt.mauMax, pt.mau + mat); s.hieu.push({ loai: "hut-dich", hang: pt.hang, x: pt.x, tu: q.cot + 0.5, hangTu: q.hang, luc: s.t }); }
    }
  }
}

// ---------- ném thuốc, skill ----------
const trongVung = (u, hang, cot, laQuan) => Math.abs(u.hang - hang) <= 1 && Math.abs((laQuan ? u.cot + 0.5 : u.x) - (cot + 0.5)) <= 1.5;

export const coTheNem = (s, loai) => s.pha === "danh" && (s.tui[loai] || 0) > 0 && s.t >= s.choNem;
export function nem(s, loai, hang, cot) {
  if (!coTheNem(s, loai)) return false;
  s.tui[loai]--; s.daNem[loai] = (s.daNem[loai] || 0) + 1;
  s.choNem = s.t + NEM.cho; s.pt.nem = s.t;
  s.bayLo.push({ loai, hang, cot, tu: s.t, den: s.t + NEM.bay });
  return true;
}
function voLo(s, l) {
  const m = THUOC_TRAN[l.loai];
  s.hieu.push({ loai: "vo", hang: l.hang, x: l.cot + 0.5, luc: s.t, thuoc: l.loai });
  if (m.phe === "ta") {
    for (const q of s.quan) {
      if (q.chet || !trongVung(q, l.hang, l.cot, true)) continue;
      if (m.hoi) { const c0 = q.mau; q.mau = Math.min(q.mauMax, q.mau + m.hoi); s.hieu.push({ loai: "hoi", hang: q.hang, x: q.cot + 0.5, luc: s.t, so: Math.round(q.mau - c0) }); }
      if (m.luc) { q.luc = m.luc; q.lucDen = s.t + m.giay; }
      if (m.khien) { q.khien = m.khien; q.khienDen = s.t + m.giay; }
      if (m.phan) { q.gaiTa = m.phan; q.gaiTaDen = s.t + m.giay; }
      if (m.batTu) { q.batTuDen = Math.max(q.batTuDen || -9, s.t + m.batTu); s.hieu.push({ loai: "bat-tu", hang: q.hang, x: q.cot + 0.5, luc: s.t }); }
    }
  } else {
    for (const d of s.dich) {
      if (d.chet || !trongVung(d, l.hang, l.cot, false)) continue;
      if (m.doc) { d.doc = m.doc; d.docDen = s.t + m.giay; d.docSau = s.t + 1; }
      if (m.ngu) d.nguDen = s.t + m.ngu;
      if (m.quen) d.quenDen = s.t + m.quen;
      if (m.toc) d.tocDen = s.t + m.toc;
      // Thuốc Bẫy Trơn: té nằm im (dùng chung trạng thái choáng)
      if (m.te) { d.choangDen = Math.max(d.choangDen || -9, s.t + m.te); s.hieu.push({ loai: "te-tron", hang: d.hang, x: d.x, luc: s.t }); }
      // Thuốc Hỗn Loạn: mỗi địch bốc thăm một hiệu ứng (theo hạt giống trận)
      if (m.bon) {
        const k = THUOC_TRAN[s.r.chon(m.bon)];
        if (k.doc) { d.doc = k.doc; d.docDen = s.t + k.giay; d.docSau = s.t + 1; }
        if (k.ngu) d.nguDen = s.t + k.ngu;
        if (k.quen) d.quenDen = s.t + k.quen;
        if (k.toc) d.tocDen = s.t + k.toc;
      }
      // Sấm Đóng Chai: sét + choáng
      if (m.set) {
        trung(s, d, m.set, null, false);
        if (!d.chet) d.nguDen = Math.max(d.nguDen, s.t + m.choang);
        s.hieu.push({ loai: "set", hang: d.hang, x: d.x, luc: s.t });
      }
    }
  }
}

export const coTheSkill = (s, id) => s.pha === "danh" && !!s.skc[id] && s.t >= (s.sk[id] || 0);
export function dungSkill(s, id, hang, cot) {
  if (!coTheSkill(s, id)) return false;
  s.sk[id] = s.t + s.skc[id].cho; s.pt.phep = s.t;
  apSkill(s, id, hang, cot, 1);
  // Bóng Không Tên trên sân: hẹn nhại lại
  const c = CHIEU["bong-khong-ten"];
  for (const q of s.quan) if (!q.chet && q.loai === "bong-khong-ten") s.nhai.push({ id, bong: q.id, den: s.t + c.tre, cot });
  return true;
}
// k = sức (1 = phù thủy dùng, nhỏ hơn = Bóng Không Tên nhại)
function apSkill(s, id, hang, cot, k, nhai = false) {
  const m = s.skc[id];
  s.hieu.push({ loai: "sk-" + id, hang, x: cot + 0.5, luc: s.t, nhai });
  for (const d of s.dich) {
    if (d.chet || !trongVung(d, hang, cot, false)) continue;
    if (id === "mua-lua") trung(s, d, m.cong * k, m.he, false);
    else if (id === "xieng-gai") d.troiDen = Math.max(d.troiDen, s.t + m.giay * k);
    else if (id === "hut-mau") {
      const truoc = d.mau; trung(s, d, m.cong * k, null, false);
      s.pt.mau = Math.min(s.pt.mauMax, s.pt.mau + (truoc - d.mau));
      s.hieu.push({ loai: "hut", hang: d.hang, x: d.x, luc: s.t });
    }
  }
}
function nhaiSkill(s, n) {
  const q = s.quan.find((q) => q.id === n.bong && !q.chet);
  if (!q) return;
  // nhắm địch gần nhất ở hàng của Bóng; không có thì đúng cột phù thủy đã chọn, hàng của Bóng
  const d = s.dich.filter((d) => !d.chet && d.hang === q.hang && d.x < COT).sort((a, b) => a.x - b.x)[0];
  const cot = d ? Math.max(0, Math.min(COT - 1, Math.floor(d.x))) : n.cot;
  q.danh = s.t;
  s.hieu.push({ loai: "nhai", hang: q.hang, x: q.cot + 0.5, luc: s.t });
  apSkill(s, n.id, q.hang, cot, CHIEU["bong-khong-ten"].nhai, true);
}

// ---------- chiêu cuối (Đợt 7 phiên 1) ----------
// Nộ đầy (q.no = 1) thì người chơi bấm tung. Thiên Sứ chỉ tung được một lần mỗi trận (ccHet).
export const coTheCC = (s, q) => s.pha === "danh" && !!q && !q.chet && q.no >= 1 && !q.ccHet && !!CHIEU_CUOI[q.loai];
export const dsSanCC = (s) => s.quan.filter((q) => coTheCC(s, q));
// Bóng Đè: quân ta đánh trúng thì hút máu, dồn cho người yếu nhất
function hutMau(s, sat) {
  const y = s.quan.filter((q) => !q.chet && q.mau < q.mauMax).sort((a, b) => a.mau / a.mauMax - b.mau / b.mauMax)[0];
  if (y) y.mau = Math.min(y.mauMax, y.mau + sat * CHIEU_CUOI["bong-khong-ten"].hut);
}
const dichSan = (s) => s.dich.filter((d) => !d.chet && d.x < COT + 0.1);
const lui = (d, o) => { if (!DICH[d.loai].trum) d.x = Math.min(X_RA, d.x + o); else d.x = Math.min(COT - 0.3, d.x + o * 0.5); }; // trùm nặng, lùi nửa
function hoiQuan(s, b, n) {
  const c0 = b.mau; b.mau = Math.min(b.mauMax, b.mau + n);
  if (b.mau > c0) s.hieu.push({ loai: "hoi", hang: b.hang, x: b.cot + 0.5, luc: s.t, so: Math.round(b.mau - c0) });
}
// ô 3×3 đông địch nhất (tâm hàng h, cột c); không có địch thì trước mặt người tung
function oDongDich(s, q) {
  let best = { hang: q.hang, cot: Math.min(COT - 1, q.cot + 2) }, n = 0;
  for (let c = 0; c < COT; c++) for (const h of [2, 1, 3, 0, 4]) {
    const k = dichSan(s).filter((d) => Math.abs(d.hang - h) <= 1 && Math.abs(d.x - (c + 0.5)) <= 1.5).length;
    if (k > n) { n = k; best = { hang: h, cot: c }; }
  }
  return best;
}
// ---------- Phá! (Đợt 7 phiên 2) ----------
// địch đang báo đòn: trùm có gai / dung nham / băng / đòn to đang báo, phù thủy trùm thành bạn sắp giáng skill (≤ 2 giây nữa), thuộc hạ thành bạn sắp tung chiêu cuối
export function dangBao(s, d) {
  const cua = (k) => k.tu === d.id && !k.xong;
  return s.gaiDam.some(cua) || s.dongHang.some(cua) || s.donTo.some(cua) || s.ccDich.some(cua)
    || s.dungNham.some((k) => cua(k) && !k.bat) || s.skDich.some((k) => cua(k) && k.den - s.t <= 2);
}
// chiêu cuối trúng địch đang báo đòn: huỷ mọi đòn nó đang báo + choáng
function phaDon(s, d) {
  if (d.chet || !dangBao(s, d)) return;
  const bo = (k) => !(k.tu === d.id && !k.xong);
  s.gaiDam = s.gaiDam.filter(bo); s.dongHang = s.dongHang.filter(bo); s.donTo = s.donTo.filter(bo); s.ccDich = s.ccDich.filter(bo); s.skDich = s.skDich.filter(bo);
  s.dungNham = s.dungNham.filter((k) => k.bat || bo(k));
  d.choangDen = Math.max(d.choangDen || -9, s.t + PHA.choang);
  s.soPha++;
  s.hieu.push({ loai: "pha", hang: d.hang, x: d.x, luc: s.t, trum: !!DICH[d.loai].trum });
}
// chiêu cuối không gây sát thương mà vẫn chạm địch (kéo, đẩy, trói, đóng băng…): xét Phá! như trúng đòn
const cham = (s, d) => phaDon(s, d);
export function tungCC(s, q) {
  if (!coTheCC(s, q)) return false;
  const t = s.t;
  // combo: tung trong COMBO.giay giây sau chiêu trước thì lên bậc, mỗi bậc mạnh thêm COMBO.them
  s.combo = t <= s.comboDen ? Math.min(COMBO.toiDa, s.combo + 1) : 1; s.comboDen = t + COMBO.giay;
  if (s.combo > 1) s.hieu.push({ loai: "combo", so: s.combo, hang: 2, x: 4.5, luc: t });
  s.ccTu = q.loai;
  try { return tungCC0(s, q, 1 + COMBO.them * (s.combo - 1)); } finally { s.ccTu = null; }
}
function tungCC0(s, q, kc) {
  const c = CHIEU_CUOI[q.loai], m = q.m || QUAN[q.loai], k = (1 + NO.sao * ((q.sao || 1) - 1)) * kc, x0 = q.cot + 0.5, t = s.t;
  q.ccK = k;
  const cong = (n) => (m.cong || 0) * n * k * chLua(s);
  const he3 = (d) => Math.abs(d.hang - q.hang) <= 1;
  q.no = 0; q.danh = t; q.ccLuc = t;
  const ve = (o) => s.hieu.push({ loai: "cc", tu: q.loai, luc: t, hang: q.hang, x: x0, ...o });
  switch (q.loai) {
    case "bu":
      q.giam = c.giam; q.giamDen = t + c.giay;
      for (const d of dichSan(s)) if (d.x > x0 && Math.abs(d.hang - q.hang) <= 1 && d.x - x0 <= c.keo) { cham(s, d); if (!DICH[d.loai].trum && d.hang !== q.hang) d.hang = q.hang; }
      ve({}); break;
    case "nhay":
      for (let i = 0; i < c.so; i++) s.dan.push({ loai: "cau-lua", to: true, tu: "nhay", phe: "ta", hang: q.hang, x: x0 + 0.4 - i * 0.7, toc: 9, cong: cong(c.cong), he: q.he, xuyenTa: true, trungId: [] });
      ve({ x: x0 + 2.5 }); break;
    case "qua":
      for (const b of s.quan) if (!b.chet) { hoiQuan(s, b, b.mauMax * c.hoi * k); b.nhanhDen = t + c.giay; b.nhanhK = c.nhanh; }
      ve({ x: 1.5, hang: 2 }); break;
    case "ma-choi":
      for (const d of dichSan(s)) if (he3(d)) { cham(s, d); lui(d, c.lui); }
      for (const b of s.dan) if (b.phe === "dich" && Math.abs(b.hang - q.hang) <= 1) b.het = true;
      for (const b of s.quan) if (!b.chet) b.chamDen = b.docDen = b.chayDen = b.dongDen = b.xiengDen = b.yeuDen = -9;
      ve({ x: x0 + 1.5 }); break;
    case "nam-lun": {
      const o = oDongDich(s, q);
      for (const d of dichSan(s)) if (Math.abs(d.hang - o.hang) <= 1 && Math.abs(d.x - (o.cot + 0.5)) <= 1.5) {
        cham(s, d);
        if (!(t < d.docDen)) d.docSau = t + 1;
        d.doc = Math.max(t < d.docDen ? d.doc : 0, c.doc * k); d.docDen = Math.max(d.docDen, t + c.giay);
        d.chamK = c.cham; d.chamDen = t + c.giay;
      }
      ve({ hang: o.hang, x: o.cot + 0.5 }); break;
    }
    case "ech-suong":
      q.nguDen = q.batTuDen = t + c.ngu; q.mau = q.mauMax;
      s.hen.push({ loai: "ngap", id: q.id, den: t + c.ngu });
      ve({}); break;
    case "doi-no": {
      const d = dichSan(s).sort((a, b) => b.mau - a.mau)[0];
      s.no += c.xu;
      if (d) { trung(s, d, (d.mauMax * c.phan + (m.cong || 0) * c.cong) * k, q.he, false); ve({ hang: d.hang, x: d.x }); s.hieu.push({ loai: "no", hang: d.hang, x: d.x, luc: t, so: c.xu }); }
      else ve({ x: x0 + 2 });
      break;
    }
    case "khong-dau":
      q.batTuDen = t + c.cui; q.hoi = Math.max(q.hoi, c.cui);
      s.hen.push({ loai: "chem", id: q.id, den: t + c.cui });
      s.hieu.push({ loai: "cui-chao", hang: q.hang, x: x0, luc: t }); break;
    case "buon-ran":
      s.diem = Math.min(DIEM.toiDa, s.diem + c.diem); s.xaKhoDen = t + c.giay;
      ve({}); break;
    case "co-bang":
      for (const d of dichSan(s)) if (d.hang === q.hang) { trung(s, d, cong(c.cong), q.he, false); if (!d.chet) { d.dongDen = t + c.giay; d.dongLoai = "bang"; } }
      ve({ x: 5 }); break;
    case "chuong-gio":
      for (const d of dichSan(s)) { cham(s, d); d.truotDen = t + c.giay; }
      for (const b of s.quan) if (!b.chet && Math.abs(b.hang - q.hang) <= 1 && Math.abs(b.cot - q.cot) <= 1) hoiQuan(s, b, (m.hoi || 0) * c.hoi * k);
      ve({ x: 4.5 }); break;
    case "nen-thanh":
      for (const d of dichSan(s)) if (he3(d)) { trung(s, d, cong(c.cong), q.he, false); if (!d.chet && !DICH[d.loai].trum) d.quenDen = Math.max(d.quenDen, t + c.lui); }
      ve({ x: 5.5 }); break;
    case "hoang-hau-tro": {
      let c0 = 3, n = -1;
      for (let a = 0; a + c.cot <= COT; a++) { const k2 = dichSan(s).filter((d) => he3(d) && d.x >= a && d.x < a + c.cot).length; if (k2 > n) { n = k2; c0 = a; } }
      for (const d of dichSan(s)) if (he3(d) && d.x >= c0 && d.x < c0 + c.cot) {
        trung(s, d, cong(c.cong), q.he, false);
        if (!d.chet) { if (!(t < d.chayDen)) d.chaySau = t + 1; d.chay = Math.max(t < d.chayDen ? d.chay : 0, c.chay * k); d.chayDen = Math.max(d.chayDen, t + c.giay); }
      }
      ve({ x: c0 + c.cot / 2 }); break;
    }
    case "re-co-thu":
      for (const d of dichSan(s)) { cham(s, d); d.troiDen = Math.max(d.troiDen, t + c.giay); }
      q.khien = Math.round(q.mauMax * c.khien * k); q.khienDen = t + c.khienGiay;
      ve({ x: 5, hang: 2 }); break;
    case "thuy-than":
      for (const b of s.quan) if (!b.chet) hoiQuan(s, b, b.mauMax);
      for (const d of dichSan(s)) { cham(s, d); lui(d, c.lui); }
      ve({ x: 4.5, hang: 2 }); break;
    case "thien-su": {
      q.ccHet = true;
      let day = 0;
      for (const b of s.quan) if (b.chet && !quanTai(s, b.hang, b.cot)) {
        b.chet = false; b.mau = Math.round(b.mauMax * Math.min(1, c.hoiSinh * k)); b.dau = t; b.no = 0;
        s.soChet = Math.max(0, s.soChet - 1); day++;
        s.hieu.push({ loai: "hoi-sinh", hang: b.hang, x: b.cot + 0.5, luc: t });
      }
      if (!day) for (const b of s.quan) if (!b.chet) hoiQuan(s, b, b.mauMax * c.hoi * k);
      ve({ x: 1.5, hang: 2 }); break;
    }
    case "bong-khong-ten":
      for (const d of dichSan(s)) { cham(s, d); d.dongDen = t + c.giay; d.dongLoai = "bong"; }
      s.hutDen = t + c.giay;
      ve({ x: 5, hang: 2 }); break;
    // ---- Đợt 7: 12 thuộc hạ mới ----
    case "am-tra":
      for (const b of s.quan) if (!b.chet && b.hang === q.hang) buffTra(s, b, c.luc * k, c.giay);
      ve({ x: 1.5 }); break;
    case "sau-but": {
      const ds = dichSan(s), hang = ds.filter((d) => d.hang === q.hang);
      const d = (hang.length ? hang : ds).sort((a, b) => a.mau / a.mauMax - b.mau / b.mauMax)[0];
      if (!d) { ve({ x: x0 + 2 }); break; }
      if (!DICH[d.loai].trum && d.mau < d.mauMax * c.duoi) {
        d.khien = 0; trung(s, d, Math.ceil(d.mau / heSo(q.he, d.he)) + 1, q.he, false); // gạch tên: hết máu luôn
        s.hieu.push({ loai: "gach", hang: d.hang, x: d.x, luc: t });
      } else { trung(s, d, cong(c.cong), q.he, false); if (!d.chet) d.soDen = t + CHIEU["sau-but"].giay; }
      ve({ hang: d.hang, x: d.x }); break;
    }
    case "sua-den": {
      const o = oDongDich(s, q);
      for (const d of dichSan(s)) if (Math.abs(d.hang - o.hang) <= 1 && Math.abs(d.x - (o.cot + 0.5)) <= 1.5) { trung(s, d, cong(c.cong), q.he, false); if (!d.chet) d.choangDen = Math.max(d.choangDen || -9, t + c.giay); }
      ve({ hang: o.hang, x: o.cot + 0.5 }); break;
    }
    case "goi-om": {
      const d = dichSan(s).sort((a, b) => b.mau - a.mau)[0];
      if (d) { cham(s, d); d.dongDen = Math.max(d.dongDen || -9, t + c.giay); d.dongLoai = "om"; ve({ hang: d.hang, x: d.x }); }
      else ve({ x: x0 + 1.5 });
      break;
    }
    case "meo-den":
      for (const d of dichSan(s)) if (d.hang === q.hang) { trung(s, d, cong(c.cong), q.he, false); if (!d.chet) d.truotDen = t + c.giay; }
      ve({ x: 5 }); break;
    case "cung-thu":
      for (const d of dichSan(s)) trung(s, d, cong(c.cong), q.he, false);
      ve({ x: 5, hang: 2 }); break;
    case "tien-ca":
      for (const d of dichSan(s)) if (he3(d)) { trung(s, d, cong(c.cong), q.he, false); if (!d.chet) lui(d, c.lui); }
      ve({ x: x0 + 2.5 }); break;
    case "guong":
      for (const d of dichSan(s)) { trung(s, d, cong(c.cong), q.he, false); if (!d.chet) { d.dongDen = Math.max(d.dongDen || -9, t + c.giay); d.dongLoai = "choi"; } }
      ve({ x: 4.5, hang: 2 }); break;
    case "bia-mo": {
      const d = dichSan(s).sort((a, b) => b.mau - a.mau)[0];
      if (d) { trung(s, d, d.mauMax * (DICH[d.loai].trum ? c.phanTrum : c.phan) * k, q.he, false); ve({ hang: d.hang, x: d.x }); }
      else ve({ x: x0 + 1.5 });
      break;
    }
    case "rong-cam-do": {
      const o = oDongDich(s, q);
      for (const d of dichSan(s)) if (Math.abs(d.hang - o.hang) <= 1 && Math.abs(d.x - (o.cot + 0.5)) <= 1.5) trung(s, d, (m.hoi || 0) * c.cong * k * chLua(s), q.he, false);
      s.no += c.xu; s.hieu.push({ loai: "no", hang: o.hang, x: o.cot + 0.5, luc: t, so: c.xu });
      ve({ hang: o.hang, x: o.cot + 0.5 }); break;
    }
    case "ba-dong": {
      let hon = 0;
      for (const b of s.quan) if (b.chet && !b.hon && !quanTai(s, b.hang, b.cot)) {
        b.chet = false; b.hon = true; b.honDen = b.batTuDen = t + c.giay; b.mau = b.mauMax; b.no = 0; b.dau = t; b.hoi = 0.2; hon++;
        s.hieu.push({ loai: "goi-hon", hang: b.hang, x: b.cot + 0.5, luc: t });
      }
      if (!hon) for (const d of dichSan(s)) if (he3(d) && d.x > x0) trung(s, d, cong(c.cong), q.he, false);
      ve({ x: hon ? 1.5 : x0 + 2.5, hang: hon ? 2 : q.hang }); break;
    }
    case "ky-lan":
      q.batTuDen = t + c.giay;
      for (const b of s.quan) if (!b.chet) { b.nhanhDen = t + c.giay; b.nhanhK = c.nhanh * k; }
      ve({ x: 1.5, hang: 2 }); break;
  }
  return true;
}
function lamHen(s, h) {
  const q = s.quan.find((q) => q.id === h.id && !q.chet);
  if (!q) return;
  const c = CHIEU_CUOI[q.loai], x0 = q.cot + 0.5;
  s.ccTu = q.loai;
  try { lamHen0(s, h, q, c, x0); } finally { s.ccTu = null; }
}
function lamHen0(s, h, q, c, x0) {
  if (h.loai === "ngap") {
    for (const d of dichSan(s)) if (d.hang === q.hang && d.x > x0 && d.x - x0 <= 1.6) { cham(s, d); lui(d, c.lui); }
    s.hieu.push({ loai: "ngap", hang: q.hang, x: x0, luc: s.t });
  } else if (h.loai === "chem") {
    const k = q.ccK || 1 + NO.sao * ((q.sao || 1) - 1), m = q.m || QUAN[q.loai];
    for (const d of dichSan(s)) if (d.hang === q.hang && d.x > x0 - 0.3 && d.x - x0 <= c.tam) trung(s, d, m.cong * c.cong * k * chLua(s), q.he, false);
    q.danh = s.t;
    s.hieu.push({ loai: "cc", tu: q.loai, hang: q.hang, x: x0 + c.tam / 2, luc: s.t });
  }
}
// thuộc hạ phía địch (thành bạn) tung chiêu cuối, bản gọn: hỗ trợ thì hồi cả phe địch, còn lại đập mạnh ô 3×3 quanh quân ta gần nhất trong hàng
function tungCCDich(s, k) {
  const d = s.dich.find((d) => d.id === k.tu && !d.chet);
  if (!d) return;
  const m = DICH[d.loai];
  if (!m?.quan) return;
  d.danh = s.t;
  if (m.hoi) {
    for (const b of s.dich) if (!b.chet && b.x < COT + 0.5) { const c0 = b.mau; b.mau = Math.min(b.mauMax, b.mau + b.mauMax * NO.dichHoi * heHoiDich(s, b)); if (b.mau > c0) s.hieu.push({ loai: "hoi-dich", hang: b.hang, x: b.x, luc: s.t, so: Math.round(b.mau - c0) }); }
    s.hieu.push({ loai: "cc", tu: m.quan, hang: 2, x: 6, luc: s.t, dich: true });
    return;
  }
  const q = s.quan.filter((q) => !q.chet && q.hang === d.hang && q.cot + 0.5 < d.x).sort((a, b) => b.cot - a.cot)[0] || s.quan.filter((q) => !q.chet).sort((a, b) => b.cot - a.cot)[0];
  const cong = m.cong * NO.dichCong * s.manhCong;
  if (!q) { trungPT(s, cong); s.hieu.push({ loai: "cc", tu: m.quan, hang: 2, x: -0.3, luc: s.t, dich: true }); return; }
  for (const b of s.quan) if (!b.chet && Math.abs(b.hang - q.hang) <= 1 && Math.abs(b.cot - q.cot) <= 1) trung(s, b, b === q ? cong : cong / 2, d.he, true);
  s.hieu.push({ loai: "cc", tu: m.quan, hang: q.hang, x: q.cot + 0.5, luc: s.t, dich: true });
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
