// Tầm đánh của thuộc hạ (19/12, Clair chọn "chiêu B"): ô nào nó đánh tới / hồi máu tới, để vẽ sơ đồ ô nhỏ trên thẻ
// và tô sáng trên sân lúc xếp quân. Lấy đúng theo luật trong tran-may.js (vai + tam + vài chiêu riêng), sửa luật thì sửa cả đây.
//   kieu: "chan" (ô ngay trước mặt), "lan" (ô trước mặt + lan 2 hàng kề: Rễ Cổ Thụ), "xa" (bắn thẳng cả hàng),
//         "vung" (3 hàng × n ô trước mặt), "ho-1" (hồi người yếu nhất ở 8 ô quanh), "ho-quanh" (hồi mọi người ở 8 ô quanh),
//         "ho-doi" (hồi cả đội trên sân)
//   o: danh sách [lệch hàng, lệch cột] so với chỗ đứng (cột dương = về phía địch). "ho-doi" và "xa" tính cả sân.
import { QUAN, CHIEU } from "./tran-du-lieu.js";
import { t as chu } from "./chu.js";

const COT_SAN = 9; // số cột của sân (tran-may.js COT)

export function tamDanh(id) {
  const q = QUAN[id];
  if (!q) return null;
  if (q.vai === "chan") return id === "re-co-thu" ? { kieu: "lan", o: [[-1, 1], [0, 1], [1, 1]] } : { kieu: "chan", o: [[0, 1]] };
  if (q.vai === "xa") return { kieu: "xa", o: Array.from({ length: COT_SAN }, (_, k) => [0, k + 1]) };
  if (q.vai === "vung") {
    const n = Math.max(1, Math.round(q.tam));
    const o = [];
    for (const h of [-1, 0, 1]) for (let c = 1; c <= n; c++) o.push([h, c]);
    return { kieu: "vung", n, o };
  }
  // hỗ trợ
  const c = CHIEU[id] || {};
  const quanh = [];
  for (const h of [-1, 0, 1]) for (const k of [-1, 0, 1]) if (h || k) quanh.push([h, k]);
  if (c.caDoi) return { kieu: "ho-doi", o: [] };
  if (c.quanh) return { kieu: "ho-quanh", o: [[0, 0], ...quanh] };
  return { kieu: "ho-1", o: quanh };
}
export const laHoi = (t) => t.kieu.startsWith("ho-");

// một dòng ngắn: "Bắn thẳng cả hàng", "Đánh 3 hàng × 2 ô trước mặt"…
export const dongTam = (id) => { const t = tamDanh(id); return t ? chu("tam." + t.kieu).replace("{n}", t.n ?? "") : ""; };

// sơ đồ ô nhỏ (HTML): 3 hàng × 7 cột, thuộc hạ ở cột thứ 2. Ô đánh tới đỏ cam, ô hồi tới xanh, chỗ đứng vàng.
// "xa" thì ô cuối có mũi tên (bay tiếp hết hàng); "ho-doi" thì cả khung xanh + chữ "cả đội".
export function soDo(id, cls = "") {
  const t = tamDanh(id), hoi = laHoi(t);
  const khung = document.createElement("span");
  khung.className = "so-do " + cls + (hoi ? " hoi" : " danh") + " k-" + t.kieu;
  khung.setAttribute("aria-hidden", "true");
  const coO = new Set(t.o.map(([h, c]) => h + ":" + c));
  for (let h = -1; h <= 1; h++) for (let c = -1; c <= 5; c++) {
    const o = document.createElement("i");
    if (h === 0 && c === 0) o.className = "minh";
    else if (t.kieu === "ho-doi" || coO.has(h + ":" + c)) o.className = "trung";
    if (t.kieu === "xa" && h === 0 && c === 5) o.className += " tiep";
    khung.append(o);
  }
  return khung;
}

// ô trên sân (hàng, cột) bị đánh / được hồi khi thuộc hạ đứng ở (hang, cot). Sân 5 hàng × 9 cột; quân ta chỉ đứng ở 3 cột đầu.
export function oTrenSan(id, hang, cot, HANG = 5, COT = COT_SAN) {
  const t = tamDanh(id);
  if (!t) return [];
  let ds;
  if (t.kieu === "ho-doi") { ds = []; for (let h = 0; h < HANG; h++) for (let c = 0; c < 3; c++) ds.push([h, c]); }
  else ds = t.o.map(([dh, dc]) => [hang + dh, cot + dc]);
  return ds.filter(([h, c]) => h >= 0 && h < HANG && c >= 0 && c < COT);
}
