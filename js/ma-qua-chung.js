// BẢN CHÉP từ repo clair-minicorner, games/chung/ma-qua.js (17/12/2026). Sửa thì sửa cả hai bản.
// Mã quà (code tặng quà) dùng chung cho mọi game trong Corner. Bắt đầu ở Fashionista (07/12/2026).
// Game không có máy chủ và repo công khai, nên danh sách code nằm sẵn trong game. Để không đọc thẳng ra được,
// mỗi code chỉ lưu ở dạng băm SHA-256 của "<game>:<CODE ĐÃ CHUẨN HOÁ>". Giới hạn: mỗi ván dùng mỗi code một lần
// (xoá ván là nhập lại được), không chặn được "cả thế giới chỉ một người".
//
// Một dòng trong danh mục code của game: { h: "<băm 64 ký tự>", gift: {...}, from?: "2026-12-07", until?: "2026-12-31" }
//   gift tuỳ game (Fashionista: xem đầu games/fashionista/song/ma-qua.js).
//   from / until: ngày thật trên máy (giờ máy), tính cả hai đầu. Bỏ trống = không giới hạn.
// Tạo dòng mới: mở games/chung/tao-ma-qua.html, gõ code + quà, chép dòng nó in ra.

// chuẩn hoá: viết hoa, bỏ dấu cách, gạch nối, gạch dưới, dấu chấm ("lina-2026" = "LINA 2026" = "lina2026")
export const normCode = (s) => String(s || "").toUpperCase().replace(/[\s\-_.]/g, "");

// SHA-256 ra chuỗi hex. Có crypto.subtle (trang https, Node) thì dùng; không có thì dùng bản tự tính bên dưới.
export async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const sub = globalThis.crypto && globalThis.crypto.subtle;
  if (sub) { try { return hex(new Uint8Array(await sub.digest("SHA-256", bytes))); } catch (e) {} }
  return hex(sha256Bytes(bytes));
}
export const hashCode = (game, code) => sha256(game + ":" + normCode(code));
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

// ngày thật trên máy dạng "2026-12-07"
export function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// mã đã dùng trong ván: giữ 16 ký tự đầu của băm cho gọn (đủ để không trùng)
export const usedKey = (h) => h.slice(0, 16);
export const cleanUsed = (a) => (Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === "string" && /^[0-9a-f]{16}$/.test(x)))] : []);

// Kiểm một code. Trả { ok: true, entry, key } hoặc { ok: false, why } với why là
//   "empty" (chưa gõ), "bad" (không có code này), "used" (ván này dùng rồi), "early" (chưa tới ngày), "expired" (hết hạn).
export async function checkCode(game, code, list, used = [], date = today()) {
  if (!normCode(code)) return { ok: false, why: "empty" };
  const h = await hashCode(game, code), entry = list.find((e) => e.h === h);
  if (!entry) return { ok: false, why: "bad" };
  const key = usedKey(h);
  if (used.includes(key)) return { ok: false, why: "used" };
  if (entry.from && date < entry.from) return { ok: false, why: "early" };
  if (entry.until && date > entry.until) return { ok: false, why: "expired" };
  return { ok: true, entry, key };
}

// ---------- SHA-256 tự tính (khi trình duyệt không cho dùng crypto.subtle, ví dụ mở file trực tiếp) ----------
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
export function sha256Bytes(msg) {
  const len = msg.length, n = ((len + 9 + 63) >> 6) << 6, buf = new Uint8Array(n);
  buf.set(msg); buf[len] = 0x80;
  const dv = new DataView(buf.buffer); dv.setUint32(n - 4, len * 8 >>> 0); dv.setUint32(n - 8, Math.floor(len / 0x20000000));
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]), w = new Uint32Array(64);
  const rr = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  const out = new Uint8Array(32), ov = new DataView(out.buffer);
  H.forEach((x, i) => ov.setUint32(i * 4, x));
  return out;
}
