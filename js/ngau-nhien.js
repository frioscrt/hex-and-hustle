// Số ngẫu nhiên theo hạt giống (mulberry32). Cùng hạt giống thì ra cùng dãy số,
// nên trận đánh tính trên hai máy sẽ ra cùng kết quả (chuẩn bị cho chế độ đánh thành bạn bè).
export function taoNgauNhien(hat) {
  let a = hat >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.so = (a, b) => a + Math.floor(r() * (b - a + 1)); // số nguyên trong [a, b]
  r.chon = (ds) => ds[Math.floor(r() * ds.length)];
  return r;
}
