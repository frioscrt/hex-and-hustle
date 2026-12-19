// Đợt 8.1: bảng Đi làm (mở từ bảng việc trong Căng tin) và cuộn báo cáo khi nhận chuyến đã về.
// Bảng việc: danh sách 6 việc + chuyến đang đi / đã về. Chọn việc → chọn thời gian → chọn 1–3 thuộc hạ → Gửi đi.
import { t as chu } from "./chu.js";
import { el, moBang, fmtPhut } from "./bang.js";
import { van } from "./luu.js";
import { QUAN, THU_TU_QUAN } from "./tran-du-lieu.js";
import { daCo, doiHinh } from "./trieu-hoi.js";
import { matQuan } from "./bang-th.js";
import { anhNL, anhXu } from "./hinh-vat.js";
import { phat } from "./am-thanh.js";
import * as DL from "./di-lam.js";
import * as NVP from "./nhan-vat-phu.js";
import { dangKhoai } from "./bep.js";
import { VIEC, THU_TU_VIEC, THOI_GIAN, MOI_CHUYEN, SO_CHUYEN, NO, MANH_DA } from "./viec-du-lieu.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
const ICON_DA = "hinh/tran-icon/da-hon.png", ICON_MOI = "hinh/viec-lam/moi-cau.png";
const iconViec = (v) => img(`hinh/viec-lam/${v}.png`, "icon viec-icon");
const soDong = (icon, so) => el("span", "xu", img(icon), String(so));

let chonViec = null, chonK = 1, chon = [];

// thưởng dự kiến (trung bình) của một nhóm thuộc hạ cho việc + thời gian
function duKien(viec, ds, k) {
  const v = VIEC[viec], he = THOI_GIAN[k].he, kq = { xu: 0, da: 0, moi: 0, nl: 0, manh: 0 };
  for (const id of ds) {
    const m = he * DL.heSoTH(viec, id);
    for (const x of ["xu", "da", "moi", "nl", "manh"]) kq[x] += (v[x] || 0) * m;
  }
  return kq;
}
// dòng chữ "ra gì" của một việc (icon các thứ có thể mang về)
function raGi(viec) {
  const v = VIEC[viec], ds = [];
  if (v.xu) ds.push(img(anhXu()));
  if (v.nl) ds.push(...v.tu.slice(0, 3).map((c) => img(anhNL(c))));
  if (v.da) ds.push(img(ICON_DA));
  if (v.manh) ds.push(img("hinh/trieu-hoi/manh-SR.png"));
  if (v.moi) ds.push(img(ICON_MOI));
  return el("span", "ra-gi", ...ds);
}

export function moBangViec(capNhat) {
  const ve = () => moBang(chu("bang.viec"), chonViec ? theChon(ve) : theDs(ve), () => { chonViec = null; chon = []; });

  // danh sách việc + chuyến
  const theDs = (lai) => {
    const ds = DL.dsChuyen(), khoi = [];
    if (ds.length) {
      const dsc = el("div", "danh-sach chuyen");
      for (const c of ds) {
        const ve = DL.daVe(c);
        dsc.append(el("div", "dong", iconViec(c.viec),
          el("span", "ten", chu("vl.viec." + c.viec), el("br"), el("small", "", c.ds.map((l) => chu("quan." + l)).join(", "))),
          ve ? nut(chu("vl.nhan"), () => moBaoCao(c.id, capNhat, lai), "nho chinh")
            : el("small", "con", img("hinh/viec-lam/dong-ho.png"), " " + fmtPhut(DL.conLai(c)))));
      }
      khoi.push(el("h3", "", chu("vl.chuyen").replace("{n}", ds.length).replace("{tong}", SO_CHUYEN)), dsc);
    }
    const dv = el("div", "danh-sach viec");
    for (const v of THU_TU_VIEC) {
      const mo = DL.moViec(v);
      dv.append(el("div", "dong" + (mo ? "" : " khoa"), iconViec(v),
        el("span", "ten", chu("vl.viec." + v), el("br"), el("small", "", mo ? chu("vl.mo." + v) : chu("vl.khoa").replace("{vung}", chu("vat." + VIEC[v].mo)))),
        mo ? raGi(v) : null,
        mo ? nut(chu("vl.chon"), () => { chonViec = v; chon = []; lai(); }, "nho" + (ds.length >= SO_CHUYEN ? " tat" : "")) : null));
    }
    khoi.push(el("h3", "", chu("vl.bang-viec")), dv,
      el("p", "goi-y nho", ds.length >= SO_CHUYEN ? chu("vl.day") : chu("vl.goi").replace("{h}", NO.hoiGio)));
    return khoi;
  };

  // chọn thời gian + thuộc hạ cho một việc
  const theChon = (lai) => {
    const v = chonViec, tg = THOI_GIAN[chonK], doi = doiHinh();
    chon = chon.filter((id) => !DL.lyDoKhongDi(id, chonK));
    const bao = el("p", "canh-bao"); bao.hidden = true;
    const gio = el("div", "hang chon-gio", ...THOI_GIAN.map((x, k) => nut([el("b", "", x.phut >= 60 ? `${x.phut / 60} ${chu("vl.gio")}` : `${x.phut} ${chu("don.phut")}`), el("small", "", "−" + x.no + " " + chu("vl.no-ngan"))],
      () => { chonK = k; lai(); }, "nho" + (k === chonK ? " chinh" : ""))));
    const luoi = el("div", "th-luoi vl-luoi");
    const ds = [...doi, ...THU_TU_QUAN.filter((l) => !doi.includes(l))].filter(daCo);
    for (const id of ds) {
      const ly = DL.lyDoKhongDi(id, chonK), dang = chon.includes(id), n = Math.floor(DL.noBung(id));
      const thanh = el("div", "thanh-no", Object.assign(el("i"), { style: `width:${Math.round((n / NO.toiDa) * 100)}%` }));
      thanh.classList.toggle("thap", n < 30);
      const b = el("button", `th-o bac-${QUAN[id].bac}` + (dang ? " dang" : "") + (ly ? " chua" : ""),
        matQuan(id), el("b", "", chu("quan." + id)), thanh,
        el("small", "", chu("vl.no").replace("{n}", n)),
        DL.hopViec(v, id) ? el("small", "vl-hop", "★ " + chu("vl.hop")) : null,
        dangKhoai(id) ? el("small", "vl-hop", "♥ +20%") : null,
        doi.includes(id) ? el("small", "", chu("vl.trong-doi")) : null,
        ly ? el("small", "ly", ly === "ban" ? chu(DL.dangDi(id) ? "vl.ly-di" : "vl.ly-ve") : chu("vl.ly-doi").replace("{t}", fmtPhut(DL.choNo(id, tg.no)))) : dang ? el("small", "vl-hop", "✓") : null);
      b.addEventListener("click", () => {
        if (ly) { bao.textContent = b.querySelector(".ly").textContent; bao.hidden = false; return; }
        if (dang) chon = chon.filter((x) => x !== id);
        else if (chon.length < MOI_CHUYEN) chon = [...chon, id];
        else { bao.textContent = chu("vl.toi-da").replace("{n}", MOI_CHUYEN); bao.hidden = false; return; }
        lai();
      });
      luoi.append(b);
    }
    const dk = duKien(v, chon, chonK), tron = (x) => Math.round(x * 10) / 10;
    const duKienChu = chon.length ? el("p", "goi-y du-kien", chu("vl.du-kien") + " ",
      dk.xu ? soDong(anhXu(), "~" + Math.round(dk.xu)) : null, " ",
      dk.nl ? soDong(anhNL(VIEC[v].tu[0]), "~" + tron(dk.nl)) : null, " ",
      dk.da ? soDong(ICON_DA, "~" + tron(dk.da)) : null, " ",
      dk.manh ? soDong("hinh/trieu-hoi/manh-SR.png", "~" + tron(dk.manh)) : null, " ",
      dk.moi ? soDong(ICON_MOI, "~" + tron(dk.moi)) : null) : null;
    const diTrongDoi = chon.filter((id) => doi.includes(id)).length;
    return [
      nut("‹ " + chu("vl.ve-ds"), () => { chonViec = null; chon = []; lai(); }, "nho"),
      el("div", "vl-dau", iconViec(v), el("div", "", el("b", "ten-to", chu("vl.viec." + v)), el("p", "goi-y nho", chu("vl.mo." + v)))),
      el("h3", "", chu("vl.thoi-gian")), gio,
      el("h3", "", chu("vl.ai-di").replace("{n}", chon.length).replace("{tong}", MOI_CHUYEN)),
      luoi, bao, duKienChu,
      diTrongDoi ? el("p", "goi-y nho", chu("vl.bao-doi")) : null,
      NVP.dangVui() ? el("p", "goi-y nho", chu("cd.dang-vui").replace("{t}", fmtPhut(NVP.conVui()))) : null,
      el("div", "hang", nut(chu("vl.gui"), () => {
        const ly = DL.guiDi(v, chon, chonK);
        if (ly) { bao.textContent = chu("vl.loi-" + ly).replace("{t}", fmtPhut(NVP.conNghi())); bao.hidden = false; return; }
        phat("chuyen");
        chonViec = null; chon = [];
        capNhat?.(); lai();
      }, "to-nut" + (chon.length ? " chinh" : " tat"))),
    ];
  };
  ve();
}

// Nhận một chuyến: cộng đồ, mở cuộn báo cáo. sau = vẽ lại bảng việc khi đóng (nếu mở từ đó)
export function moBaoCao(idChuyen, capNhat, sau) {
  const kq = DL.nhan(idChuyen);
  if (!kq) return;
  phat(Object.values(kq.nl).some((x) => x.q) ? "quy" : "thu");
  capNhat?.();
  const cau = el("div", "bao-cao", ...kq.cau.map(([id, k]) => el("p", "", el("b", "", chu("quan." + id) + ": "), chu(k).replaceAll("{ten}", chu("quan." + id)))));
  const thuong = el("div", "hang thuong",
    kq.xu ? soDong(anhXu(), "+" + kq.xu) : null,
    kq.da + kq.daManh ? soDong(ICON_DA, "+" + (kq.da + kq.daManh)) : null,
    ...Object.entries(kq.nl).flatMap(([c, x]) => [x.t ? soDong(anhNL(c), "+" + x.t) : null, x.q ? soDong(anhNL(c, true), "+" + x.q) : null]),
    ...Object.entries(kq.manh).map(([id, n]) => el("span", "xu", img(`hinh/trieu-hoi/manh-${QUAN[id].bac}.png`), `+${n} ${chu("quan." + id)}`)),
    kq.moi ? soDong(ICON_MOI, "+" + kq.moi) : null);
  const trong = !thuong.childElementCount;
  moBang(chu("vl.bao-cao"), [
    el("div", "vl-dau", img("hinh/viec-lam/cuon-mo.png", "icon cuon-icon"),
      el("div", "", el("b", "ten-to", chu("vl.viec." + kq.viec)), el("p", "goi-y nho", `${kq.phut} ${chu("don.phut")} · ${kq.ds.length} ${chu("vl.nguoi")}`))),
    cau,
    kq.khoai.length ? el("p", "goi-y nho", chu("vl.khoai-bc").replace("{ds}", kq.khoai.map((l) => chu("quan." + l)).join(", "))) : null,
    el("h3", "", chu("vl.mang-ve")),
    trong ? el("p", "goi-y", chu("vl.tay-trang")) : thuong,
    kq.daManh ? el("p", "goi-y nho", chu("vl.manh-da").replace("{n}", MANH_DA)) : null,
    kq.viec === "trong-vuon" ? el("p", "goi-y nho", chu("vl.vuon-xong")) : null,
    sau ? el("div", "hang", nut(chu("vl.ve-ds"), () => sau(), "nho")) : null,
  ]);
}

// số chuyến đã về chưa nhận (chấm đỏ trên nút Căng tin)
export const soChoNhan = () => (van().nha.diLam ? DL.soVe() : 0);
