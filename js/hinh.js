// Ảnh trong game: cảnh nền (hinh/canh/*.webp) và bộ hình đã cắt (hinh/<nhóm>/*.png + khung.json).
// Mỗi hình có điểm neo (ax, ay) = giữa hai bàn chân / đáy vật; vẽ thì đặt điểm neo vào chỗ đứng.
const anh = new Map();
const loi = new Map(); // ảnh tải hỏng (mạng chập chờn) -> lúc hỏng: quá 5 giây thì lần gọi sau tạo ảnh mới để tải lại
export function taiAnh(url) {
  if (loi.has(url) && performance.now() - loi.get(url) > 5000) { loi.delete(url); anh.delete(url); }
  if (!anh.has(url)) {
    const im = new Image();
    im.decoding = "async";
    im.addEventListener("error", () => loi.set(url, performance.now()), { once: true });
    im.src = url;
    anh.set(url, im);
  }
  return anh.get(url);
}
const xong = (im) => im.complete && im.naturalWidth > 0;
// ảnh đã xong (kể cả hỏng: complete = true) thì không chờ nữa. Trước đây ảnh hỏng làm mỗi lần chuyển cảnh đứng màn tối 4 giây
// (chờ sự kiện load/error đã qua từ lâu), Clair gặp 19/12.
const choAnh = (im) => (im.complete ? Promise.resolve() : new Promise((ok) => { im.addEventListener("load", ok, { once: true }); im.addEventListener("error", ok, { once: true }); }));

export const nen = (ten) => taiAnh(`hinh/canh/${ten}.webp`);

// bộ hình: nhom = "phu-thuy/nu-tre", "do/noi-lua"...
const bo = new Map();
export function boHinh(nhom) {
  if (!bo.has(nhom)) {
    // tải hỏng (mạng chập chờn) thì quên đi để lần sau tải lại, không làm kẹt cả cảnh
    const b = { khung: null, san: fetch(`hinh/${nhom}/khung.json`).then((r) => r.json()).then((k) => (b.khung = k)).catch(() => { bo.delete(nhom); }) };
    bo.set(nhom, b);
  }
  return bo.get(nhom);
}
// Tải trước: danh sách nền + [nhom, [tên...]]
export async function taiTruoc(nens = [], hinhs = []) {
  const viec = nens.map((n) => choAnh(nen(n)));
  for (const [nhom, ds] of hinhs) for (const t of ds) viec.push(choAnh(taiAnh(`hinh/${nhom}/${t}.png`)));
  viec.push(...hinhs.map(([nhom]) => boHinh(nhom).san));
  await Promise.all(viec);
}

// Vẽ một hình, neo ở (x, y), phóng s. lat = lật ngang. Trả về hộp đã vẽ (để bấm) hoặc null nếu chưa tải xong.
export function veHinh(g, nhom, ten, x, y, s = 1, lat = false) {
  const b = boHinh(nhom), k = b.khung?.[ten];
  const im = taiAnh(`hinh/${nhom}/${ten}.png`);
  if (!k || !xong(im)) return null;
  const w = k.w * s, h = k.h * s;
  const x0 = lat ? x - (k.w - k.ax) * s : x - k.ax * s, y0 = y - k.ay * s;
  if (lat) { g.save(); g.translate(x0 + w, y0); g.scale(-1, 1); g.drawImage(im, 0, 0, w, h); g.restore(); }
  else g.drawImage(im, x0, y0, w, h);
  return { x: x0, y: y0, w, h };
}
export const veNen = (g, ten) => { const im = nen(ten); if (xong(im)) g.drawImage(im, 0, 0); };

// Mũi tên vàng chỉ lối ra (vẽ bằng nét, viền tím than)
export function muiTen(g, cx, y) {
  g.beginPath(); g.moveTo(cx - 18, y); g.lineTo(cx + 18, y); g.lineTo(cx, y + 20); g.closePath();
  g.fillStyle = "#f2c94c"; g.strokeStyle = "#1c1426"; g.lineWidth = 5; g.lineJoin = "round";
  g.stroke(); g.fill();
}
// Ổ khoá nhỏ (vùng chưa mở)
export function oKhoa(g, cx, cy) {
  g.lineJoin = "round"; g.strokeStyle = "#1c1426";
  g.lineWidth = 11; g.beginPath(); g.arc(cx, cy - 8, 10, Math.PI, 0); g.stroke();
  g.lineWidth = 5; g.strokeStyle = "#8a8098"; g.beginPath(); g.arc(cx, cy - 8, 10, Math.PI, 0); g.stroke();
  g.fillStyle = "#f2c94c"; g.strokeStyle = "#1c1426"; g.lineWidth = 4;
  g.beginPath(); g.rect(cx - 15, cy - 8, 30, 24); g.fill(); g.stroke();
  g.fillStyle = "#1c1426"; g.fillRect(cx - 2, cy, 4, 9);
}

// Bóng trắng của một hình (chớp trắng khi trúng đòn). Làm một lần cho mỗi hình rồi giữ lại,
// không dùng g.filter vì Safari đời cũ trên iPhone không có.
const trang = new Map();
function hinhTrang(url, im) {
  let c = trang.get(url);
  if (!c) {
    c = document.createElement("canvas");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    trang.set(url, c);
  }
  return c;
}
// Vẽ bóng trắng đè đúng chỗ veHinh vẽ, độ đậm a (0..1)
export function veTrang(g, nhom, ten, x, y, s = 1, lat = false, a = 1) {
  const k = boHinh(nhom).khung?.[ten], url = `hinh/${nhom}/${ten}.png`, im = taiAnh(url);
  if (!k || !xong(im)) return;
  const w = k.w * s, h = k.h * s;
  const x0 = lat ? x - (k.w - k.ax) * s : x - k.ax * s, y0 = y - k.ay * s;
  g.save(); g.globalAlpha *= a;
  if (lat) { g.translate(x0 + w, y0); g.scale(-1, 1); g.drawImage(hinhTrang(url, im), 0, 0, w, h); }
  else g.drawImage(hinhTrang(url, im), x0, y0, w, h);
  g.restore();
}
