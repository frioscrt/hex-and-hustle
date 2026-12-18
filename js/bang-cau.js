// Đợt 8.3: sổ câu cá (mở bằng cái xô ở Bờ ao, hoặc từ Túi). 16 ô: chưa câu thì bóng đen + "???".
import { t as chu } from "./chu.js";
import { el, moBang } from "./bang.js";
import { CA, THU_TU_CA, MOC } from "./cau-du-lieu.js";
import * as C from "./cau.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });

export function moSoCau() {
  moBang(chu("bang.so-cau"), noiDungSoCau());
}
// nội dung sổ câu cá (dùng cả ở trang Cá của Sổ sưu tầm)
export function noiDungSoCau() {
  const n = C.soLoai(), moc = MOC.map((m, i) => {
    const qua = [m.xu && m.xu + " " + chu("sv.xu"), m.da && m.da + " " + chu("cau.da"), m.moi && m.moi + " " + chu("sv.moi")].filter(Boolean).join(" + ");
    return el("span", "so-cau-moc" + (n >= m.loai ? " xong" : ""), (n >= m.loai ? "✓ " : "") + m.loai + ": " + qua);
  });
  const luoi = el("div", "so-cau", ...THU_TU_CA.map((id) => {
    const d = C.daCau(id), c = CA[id];
    return el("div", "so-cau-o" + (d ? "" : " chua") + (c.nhom === "vua" ? " vua" : c.nhom === "la" ? " la" : ""),
      img(`hinh/cau-ca/${id}.png`, "so-cau-anh"),
      el("b", "", d ? chu("cau.ten." + id) : "???"),
      d ? el("small", "", chu("cau.da-cau").replace("{n}", d.n) + (d.cm ? " · " + chu("cau.cm").replace("{n}", d.cm) : "")) : null,
      c.dem ? el("small", "dem", "☾ " + chu("cau.chi-dem")) : null);
  }));
  return [
    el("p", "goi-y", chu("cau.so-goi").replace("{n}", n).replace("{tong}", THU_TU_CA.length)),
    el("div", "so-cau-mocs", ...moc),
    luoi,
    el("p", "goi-y nho", chu("cau.luat")),
  ];
}
