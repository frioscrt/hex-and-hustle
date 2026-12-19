// Đợt 10 phiên 1: Kệ thuốc (thuốc đã tìm ra, chế lại 1 chạm) + cắt cảnh "Phát minh mới!".
// Kệ mở từ nút Kệ đầu dải ở cảnh Lò hoặc mấy tờ dán trên tường. Trang Sổ dạng cây phát minh là việc của 10.2.
import { van } from "./luu.js";
import { t as chu } from "./chu.js";
import { THUOC } from "./du-lieu.js";
import { THU_TU_TIM, LAM_TU, gocCheLai, tang } from "./gia-kim-du-lieu.js";
import * as TG from "./the-gioi.js";
import { phat } from "./am-thanh.js";
import { el, moBang, dongBang, muaNoiKhoi } from "./bang.js";
import { tenNL, anhThu } from "./lo-noi.js";

const nha = () => van().nha;
const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (noiDung, fn, cls = "") => { const b = el("button", "nut " + cls, noiDung); b.addEventListener("click", fn); return b; };

// một thứ kèm số: icon + ×n (thiếu thì đỏ)
function mon(id, n, du = true) {
  const s = el("span", "gk-mon" + (du ? "" : " thieu"), img(anhThu(id)), n > 1 ? "×" + n : "");
  s.title = tenNL(id);
  return s;
}

export function moKeThuoc(capNhat, cheLai) {
  let loc = "tat-ca"; // tat-ca | co (đang có trong kho) | che (chế được ngay)
  const ve = () => {
    const n = nha(), noi = TG.noiDang(), khoi = [];
    const da = THU_TU_TIM.filter(TG.daTim);
    khoi.push(el("p", "gk-ke-dem", chu("gk.dem").replace("{n}", da.length).replace("{tong}", TG.TONG_TIM)),
      el("p", "goi-y", chu(da.length ? "gk.ke-goi" : "gk.ke-trong")));
    const bo = el("div", "hang gk-loc", ...["tat-ca", "co", "che"].map((k) => nut(chu("gk.loc." + k), () => { loc = k; ve(); }, "nho" + (loc === k ? " chinh" : ""))));
    if (da.length) khoi.push(bo);
    const ds = el("div", "gk-ke");
    for (const id of da) {
      const co = id === "bun" ? n.kho.bun : n.kho.thuoc[id] || 0;
      const du = TG.duCheLai(id), nho = TG.canNoiSat(id);
      if ((loc === "co" && !co) || (loc === "che" && !du)) continue;
      const [a, b] = LAM_TU[id];
      const goc = Object.entries(gocCheLai(id)).filter(([k]) => k !== "nuoc");
      ds.append(el("div", "gk-o" + (THUOC[id]?.biMat ? " bi-mat" : ""),
        img(anhThu(id), "gk-lo"),
        el("div", "gk-than",
          el("b", "", tenNL(id)), el("small", "gk-co", " ×" + co),
          el("div", "gk-cong", mon(a, 1), "+", mon(b, 1)),
          // thuốc tầng 2 trở lên: thêm dòng nguyên liệu gốc mà nút Chế sẽ trừ
          tang(id) > 1 ? el("div", "gk-goc", chu("gk.can"), ...goc.map(([k, m]) => mon(k, m, TG.coTrongKho(k) + TG.coTrongKho(k, true) >= m))) : null),
        nho ? el("small", "gk-nho", chu("gk.can-noi-sat"))
          : nut(chu("gk.nut-che"), () => { if (cheLai(id)) { dongBang(); capNhat?.(); } }, "nho" + (du ? " chinh" : " tat"))));
    }
    if (da.length) khoi.push(ds);
    if (da.length < TG.TONG_TIM) khoi.push(el("p", "goi-y nho", chu("gk.con-chua").replace("{n}", TG.TONG_TIM - da.length)));
    khoi.push(el("p", "goi-y nho", chu("lo.ben") + `: ${n.lo.ben}/${noi.ben} · ` + chu("loai-noi." + n.lo.loai)));
    khoi.push(muaNoiKhoi(() => { ve(); capNhat?.(); }));
    moBang(chu("gk.ke"), khoi);
  };
  ve();
}

// Phát minh mới: lọ phóng to + tia sáng xoay, tên, câu tả hài, đếm đã tìm
export function moPhatMinhMoi(id, xong) {
  phat("quy");
  const ta = chu("gk.ta." + id);
  moBang(chu("gk.pm-tieu"), [
    el("div", "phat-minh gk-pm", el("div", "gk-tia"), img(anhThu(id), "pm-lo")),
    el("p", "pm-ten", tenNL(id)),
    ta.startsWith("gk.ta.") ? null : el("p", "pm-chu", ta),
    THUOC[id] && chu("dung." + id) !== "dung." + id ? el("p", "goi-y pm-chu", chu("dung." + id)) : null,
    el("p", "goi-y pm-chu", chu("gk.pm-dem").replace("{n}", TG.soDaTim()).replace("{tong}", TG.TONG_TIM)),
    el("div", "hang", nut(chu("pm.ok"), () => dongBang(), "chinh")),
  ], xong);
}
