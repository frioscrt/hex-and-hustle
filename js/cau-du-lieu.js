// Đợt 8.3: câu cá ở Bờ ao. MỌI SỐ Ở ĐÂY LÀ BẢN NHÁP chờ Clair duyệt.
// Luật ở js/cau.js, cảnh + trò câu ở js/canh/bo-ao.js, sổ câu cá ở js/bang-cau.js. Chữ "cau.*" trong js/chu.js.
// Hình: tờ AO cắt ra hinh/cau-ca/<id>.png (+ can, phao, phao-chim, toe, gon-nho, gon-to, chop).

// 16 thứ câu được. nhom: thuong (cá thường) · la (cá lạ) · vua (Vua Ao) · rac (đồ linh tinh)
//   w   = độ dễ gặp trong nhóm · cm = cỡ [nhỏ nhất, to nhất] (bốc lệch về nhỏ) · gia = bán ở Túi (xu)
//   suc = cá khoẻ cỡ nào lúc kéo (1 = thường) · dem = chỉ cắn ban đêm · giu = cất vào túi
//   nau = dùng nấu ăn như nguyên liệu nào (ca / cua / ung) · xu = mở ra được xu · thu = đọc ra một câu thư tình
export const CA = {
  "ca-bun": { nhom: "thuong", w: 30, cm: [6, 14], gia: 3, suc: 1, giu: true, nau: "ca" },
  "ca-ro-tim": { nhom: "thuong", w: 25, cm: [10, 22], gia: 4, suc: 1, giu: true, nau: "ca" },
  "ca-thoi-loi": { nhom: "thuong", w: 25, cm: [8, 18], gia: 4, suc: 1, giu: true, nau: "ca" },
  "ca-chep-ech": { nhom: "thuong", w: 12, cm: [20, 45], gia: 6, suc: 1.15, giu: true, nau: "ca" },
  "luon-nen": { nhom: "thuong", w: 8, cm: [30, 70], gia: 8, suc: 1.15, giu: true, nau: "ca" },
  "cua-ma": { nhom: "la", w: 35, cm: [8, 20], gia: 12, suc: 1.25, giu: true, nau: "cua" },
  "koi-trang": { nhom: "la", w: 20, cm: [25, 60], gia: 25, suc: 1.35, giu: true, nau: "ca", dem: true },
  "doi-ray": { nhom: "la", w: 20, cm: [30, 80], gia: 25, suc: 1.4, giu: true, nau: "ca", dem: true },
  "tre-phu-thuy": { nhom: "la", w: 25, cm: [35, 90], gia: 30, suc: 1.45, giu: true, nau: "ca" },
  "vua-ao": { nhom: "vua", w: 1, cm: [80, 160], gia: 100, suc: 1.8, giu: true, nau: "ca" },
  ung: { nhom: "rac", w: 25, gia: 1, suc: 0.7, giu: true, nau: "ung" },
  lon: { nhom: "rac", w: 25, gia: 1, suc: 0.7, giu: true },
  "thu-chai": { nhom: "rac", w: 15, suc: 0.7, thu: true },
  tat: { nhom: "rac", w: 20, gia: 1, suc: 0.7, giu: true },
  "vit-nguyen": { nhom: "rac", w: 8, gia: 15, suc: 0.9, giu: true },
  "tui-vang": { nhom: "rac", w: 7, suc: 0.8, xu: [20, 60] },
};
export const THU_TU_CA = Object.keys(CA);

// Độ dễ gặp từng nhóm: không mồi / có mồi. Quăng xa (lực ≥ CAU.xaTu) thì cá lạ + Vua Ao x CAU.xa.
export const NHOM_W = {
  tron: { thuong: 55, la: 6, vua: 0, rac: 39 },
  moi: { thuong: 47, la: 35, vua: 3, rac: 15 },
};

export const CAU = {
  cho: { tron: [3000, 12000], moi: [2500, 8000] }, // chờ phao chìm (ms)
  nhu: [0, 2], // số lần phao nhúc nhích giả trước khi cắn thật
  can: 900, // phao chìm bao lâu thì cá nhả (bấm kịp trong khoảng này)
  xaTu: 0.75, xa: 1.5,
  daMs: 700, // thanh lực chạy từ 0 lên đầy mất bấy nhiêu ms (rồi xuống lại)
  // kéo: tiến độ 0→1 là lên; dây căng 0→1 là đứt. Giữ: tiến độ +len/√suc mỗi giây, căng +cangLen x suc.
  // Thả: căng −cangXuong, tiến độ −tuot. Cá (không phải rác) giật mỗi 0,7–1,5 giây: căng +giat x suc.
  keo: { dau: 0.2, len: 0.32, cangLen: 0.45, cangXuong: 0.9, tuot: 0.05, giat: 0.12, giatMs: [700, 1500], do: 0.8 },
  dem: [18, 6], // giờ máy: từ 18h tới trước 6h là đêm
  soThu: 8, // số câu thư tình (cau.thu.1..8)
  giaMoi: 10, // lái buôn bán mồi câu (xu một mồi)
};

// Sổ câu cá: câu đủ số loại thì có quà (một lần)
export const MOC = [
  { loai: 4, xu: 50, da: 0, moi: 3 },
  { loai: 8, xu: 120, da: 10, moi: 0 },
  { loai: 12, xu: 250, da: 20, moi: 0 },
  { loai: 16, xu: 500, da: 50, moi: 0 },
];
