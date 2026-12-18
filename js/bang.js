// Các bảng bật lên (HTML đè lên cảnh): chọn hạt, nồi chế thuốc, túi đồ + chợ, khách ở quầy, chọn phù thủy.
import { van } from "./luu.js";
import { t as chu, layNgonNgu } from "./chu.js";
import { CAY, THU_TU_CAY, THUOC, THU_TU_THUOC, THU_TU_BI_MAT, THU_TU_MOI_THUOC, NOI, KHACH, NUOC, BUN, LUAT } from "./du-lieu.js";
import { anhNL, anhThuoc, anhXu } from "./hinh-vat.js";
import * as TG from "./the-gioi.js";
import { PHU_THUY } from "./phu-thuy.js";
import { phat } from "./am-thanh.js";
import { soSk } from "./phu-thuy-cap.js";
import * as CAUL from "./cau.js";
import { CA, THU_TU_CA, CAU } from "./cau-du-lieu.js";
import { moSoCau } from "./bang-cau.js";

const $ = (s) => document.querySelector(s);
const nha = () => van().nha;
const bang = $("#bang"), than = $("#bang-than"), tieuDe = $("#bang-tieu-de");
let khiDong = null;

export function el(tag, cls, ...con) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const c of con.flat()) if (c != null) e.append(c);
  return e;
}
const img = (src) => { const i = new Image(); i.src = src; i.alt = ""; i.className = "icon"; return i; };
const nut = (chuNut, fn, cls = "") => { const b = el("button", "nut " + cls, chuNut); b.addEventListener("click", fn); return b; };
const xu = (n) => el("span", "xu", img(anhXu()), String(n));
export const fmtPhut = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s}s`;
};

export function moBang(tieu, noiDung, dong) {
  tieuDe.textContent = tieu;
  than.replaceChildren(...[].concat(noiDung).filter((x) => x != null));
  if (bang.hidden) phat("mo");
  bang.hidden = false;
  khiDong = dong || null;
}
export function dongBang() {
  if (bang.hidden) return;
  bang.hidden = true;
  const f = khiDong; khiDong = null; f?.();
}
export const dangMo = () => !bang.hidden;
$("#bang-dong").addEventListener("click", () => { phat("dong"); dongBang(); });
bang.addEventListener("pointerdown", (e) => { if (e.target === bang) { phat("dong"); dongBang(); } });

// ---------- chọn hạt để gieo ----------
export function chonHat(i, xong) {
  const ds = el("div", "luoi-chon");
  for (const id of THU_TU_CAY) {
    // hạt hiếm: gieo bằng gói mua ở lái buôn (hiện số gói), hạt thường: trả xu ngay ở luống
    const c = CAY[id], hiem = TG.laHatHiem(id), du = hiem ? TG.soHat(id) > 0 : nha().xu >= c.gia;
    const b = el("button", "o-chon" + (du ? "" : " het"), img(anhNL(id)), el("b", "", chu("cay." + id)), el("small", "", `${c.phut.toLocaleString(layNgonNgu())} ${chu("don.phut")}`),
      hiem ? el("span", "xu", (du ? chu("hat.goi") : chu("hat.lai-buon")) + (du ? " ×" + TG.soHat(id) : "")) : xu(c.gia));
    b.disabled = !du;
    b.addEventListener("click", () => { if (TG.gieo(i, id)) { dongBang(); xong?.(id); } });
    ds.append(b);
  }
  moBang(chu("bang.gieo"), [el("p", "goi-y", chu("goi.gieo")), ds]);
}

// ---------- mua luống cỏ dại ở Ruộng ----------
export function muaDat(j, xong) {
  const gia = TG.giaDat(), du = nha().xu >= gia;
  moBang(chu("bang.dat"), [
    el("div", "mua-noi", el("div", "dong", Object.assign(new Image(), { src: "hinh/do/ruong/co-dai.png", alt: "", className: "anh-noi" }),
      el("span", "ten", chu("dat.mo-ta"), el("br"), el("small", "", chu("dat.da-mua").replace("{so}", TG.soDatDaMua()).replace("{tong}", LUAT.dat.so))),
      nut([chu("nut.don") + " ", xu(gia)], () => { if (TG.muaDat(j)) { dongBang(); xong?.(); } }, du ? "" : "tat"))),
    el("p", "goi-y", chu(du ? "goi.dat" : "goi.het-tien")),
  ]);
}

// ---------- lái buôn hạt ----------
export function moLaiBuon(capNhat, khiMua) {
  const ve = () => {
    const con = TG.hangLaiBuon(), n = nha(), ds = el("div", "danh-sach");
    for (const id of LUAT.laiBuon.hiem) {
      const gia = CAY[id].gia, so = con[id] || 0;
      ds.append(el("div", "dong", img(anhNL(id)),
        el("span", "ten", chu("cay." + id), el("br"), el("small", "", chu("lb.con").replace("{so}", so) + " · " + chu("hat.goi") + " ×" + TG.soHat(id))),
        nut([chu("nut.mua") + " ", xu(gia)], () => { if (TG.muaHat(id)) { ve(); capNhat(); khiMua?.(); } }, "nho" + (so > 0 && n.xu >= gia ? "" : " tat"))));
    }
    // Đợt 8.3: mồi câu, bán không giới hạn
    ds.append(el("div", "dong", img("hinh/viec-lam/moi-cau.png"),
      el("span", "ten", chu("lb.moi"), el("br"), el("small", "", chu("lb.moi-mo") + " · " + chu("cau.moi") + " ×" + CAUL.soMoi())),
      nut([chu("nut.mua") + " ", xu(CAU.giaMoi)], () => { if (CAUL.muaMoi()) { phat("mua"); ve(); capNhat(); } }, "nho" + (n.xu >= CAU.giaMoi ? "" : " tat"))));
    than.replaceChildren(el("p", "goi-y", chu("lb.goi")), ds, el("p", "goi-y nho", chu("lb.mai")));
  };
  moBang(chu("bang.lai-buon"), []);
  ve();
}

// ---------- túi đồ + chợ ----------
export function moTui(capNhat) {
  const ve = () => {
    const k = nha().kho, khoi = [];
    // nguyên liệu: bấm "Bán" để bán cho chợ
    const nl = el("div", "danh-sach");
    let coNL = false;
    for (const id of THU_TU_CAY) {
      const x = k.nl[id];
      for (const quy of [false, true]) {
        const so = x ? (quy ? x.q : x.t) : 0;
        if (!so) continue;
        coNL = true;
        const gia = CAY[id].ban * (quy ? 3 : 1);
        nl.append(el("div", "dong", img(anhNL(id, quy)), el("span", "ten", chu("cay." + id) + (quy ? " ★" + chu("quy") : "")), el("b", "", "×" + so),
          nut([chu("nut.ban") + " ", xu(gia)], () => { TG.banNL(id, quy); ve(); capNhat(); }, "nho")));
      }
    }
    khoi.push(el("h3", "", chu("tui.nl")), coNL ? nl : el("p", "goi-y", chu("tui.nl-trong")));
    const th = el("div", "danh-sach");
    let coTh = false;
    for (const id of THU_TU_MOI_THUOC) {
      const so = k.thuoc[id] || 0;
      if (!so) continue;
      coTh = true;
      // Vàng Lỏng (công thức bí mật): bán thẳng cho chợ
      th.append(el("div", "dong", img(anhThuoc(id)), el("span", "ten", chu("thuoc." + id)), el("b", "", "×" + so),
        THUOC[id].ban ? nut([chu("nut.ban") + " ", xu(THUOC[id].gia)], () => { TG.banThuoc(id); ve(); capNhat(); }, "nho") : null));
    }
    if (k.bun) {
      coTh = true;
      th.append(el("div", "dong", img(anhThuoc("bun")), el("span", "ten", chu("thuoc.bun")), el("b", "", "×" + k.bun),
        nut([chu("nut.ban") + " ", xu(BUN.gia)], () => { TG.banBun(); ve(); capNhat(); }, "nho")));
    }
    khoi.push(el("h3", "", chu("tui.thuoc")), coTh ? th : el("p", "goi-y", chu("tui.thuoc-trong")));
    // Đợt 8.1: mồi câu mang về từ đi làm (dùng ở câu cá, 8.3)
    // Đợt 8.2: món đã nấu (cho ăn ở Căng tin)
    const mon = Object.entries(k.mon || {}).flatMap(([m, o]) => [[m, true, o.n], [m, false, o.t]]).filter((x) => x[2]);
    if (mon.length) khoi.push(el("h3", "", chu("tui.mon")), el("div", "danh-sach", ...mon.map(([m, ngon, so]) =>
      el("div", "dong", img(`hinh/bep/${m}.png`), el("span", "ten", chu("mon." + m) + (ngon ? " ★" : ""), el("br"), el("small", "", chu("tui.mon-mo"))), el("b", "", "×" + so)))));
    // Đợt 8.3: đồ câu được (cá nấu ăn ở Căng tin hoặc bán; đồ linh tinh bán ve chai)
    const cau = THU_TU_CA.filter((id) => k.cau?.[id]);
    if (cau.length || van().nha.cau?.lan) khoi.push(el("h3", "", chu("tui.cau")), el("div", "danh-sach", ...cau.map((id) =>
      el("div", "dong", img(`hinh/cau-ca/${id}.png`), el("span", "ten", chu("cau.ten." + id), el("br"), el("small", "", chu(CA[id].nau ? "tui.cau-nau" : "tui.cau-mo"))), el("b", "", "×" + k.cau[id]),
        nut([chu("nut.ban") + " ", xu(CA[id].gia)], () => { CAUL.ban(id); ve(); capNhat(); }, "nho")))),
      nut(chu("tui.so-cau"), () => moSoCau(), "nho"));
    if (k.moi) khoi.push(el("h3", "", chu("tui.khac")), el("div", "danh-sach", el("div", "dong", img("hinh/viec-lam/moi-cau.png"), el("span", "ten", chu("tui.moi"), el("br"), el("small", "", chu("tui.moi-mo"))), el("b", "", "×" + k.moi))));
    khoi.push(el("p", "goi-y", chu("goi.cho")));
    than.replaceChildren(...khoi);
  };
  moBang(chu("bang.tui"), []);
  ve();
}

// ---------- sổ công thức + độ bền + mua nồi đời mới ----------
// Đợt 6.2: thả nguyên liệu, nấu, khuấy đã chuyển ra cảnh Lò (js/lo-noi.js). Bảng này chỉ còn sổ và nồi.
export function moSoCongThuc(capNhat) {
  let xemCT = null;
  const ve = () => {
    const n = nha(), noi = TG.noiDang(), khoi = [];
    const so = el("div", "so-ct");
    for (const id of THU_TU_THUOC) {
      const m = TG.moTaCongThuc(id);
      const b = el("button", "ct" + (xemCT === id ? " dang" : ""), img(anhThuoc(id)), el("span", "", chu("thuoc." + id)), m.muc === 2 ? el("i", "dau", chu("ct.thanh-thao")) : null);
      b.addEventListener("click", () => { xemCT = xemCT === id ? null : id; ve(); });
      so.append(b);
    }
    khoi.push(el("p", "goi-y", chu("goi.so")), so);
    if (xemCT && !THUOC[xemCT].biMat) khoi.push(el("p", "the-ct", moCT(xemCT)));
    // công thức bí mật: chưa phát minh thì "???" + lời đồn; đã phát minh thì có dấu "Tình cờ phát minh"
    const soBM = THU_TU_BI_MAT.filter(TG.daPhatMinh).length;
    const bm = el("div", "so-ct bi-mat");
    for (const id of THU_TU_BI_MAT) {
      const co = TG.daPhatMinh(id);
      const b = el("button", "ct" + (co ? "" : " chua") + (xemCT === id ? " dang" : ""), co ? img(anhThuoc(id)) : el("i", "hoi", "?"), el("span", "", co ? chu("thuoc." + id) : "???"),
        co ? Object.assign(img(anhThuoc("dau-phat-minh")), { className: "icon dau-pm" }) : null);
      b.addEventListener("click", () => { xemCT = xemCT === id ? null : id; ve(); });
      bm.append(b);
    }
    khoi.push(el("h3", "", chu("lo.bi-mat").replace("{n}", soBM).replace("{tong}", THU_TU_BI_MAT.length)), bm);
    if (xemCT && THUOC[xemCT].biMat) khoi.push(el("p", "the-ct", TG.daPhatMinh(xemCT) ? [chu("ct.phat-minh") + " · ", moCT(xemCT), " " + chu("dung." + xemCT)] : chu("ct.don") + " “" + chu("don-bm." + xemCT) + "”"));
    khoi.push(el("p", "goi-y nho", chu("lo.ben") + `: ${n.lo.ben}/${noi.ben} · ` + chu("loai-noi." + n.lo.loai)));
    khoi.push(muaNoiKhoi(() => { ve(); capNhat?.(); }));
    than.replaceChildren(...khoi);
  };
  moBang(chu("lo.so"), []);
  ve();
}
// nồi vỡ: bấm nồi trong cảnh mở bảng sửa (và mua nồi đời mới)
export function moLoVo(capNhat) {
  const ve = () => {
    const n = nha(), noi = TG.noiDang();
    if (!n.lo.vo) { dongBang(); capNhat?.(); return; }
    than.replaceChildren(el("p", "canh-bao", chu("lo.vo")),
      el("div", "hang", nut([chu("nut.sua") + " ", xu(noi.sua)], () => { if (TG.suaLo()) { ve(); capNhat?.(); } }, n.xu < noi.sua ? "tat" : "")),
      el("p", "goi-y", chu(n.xu < noi.sua ? "goi.het-tien" : "goi.sua")),
      muaNoiKhoi(() => { ve(); capNhat?.(); }));
  };
  moBang(chu("bang.lo"), []);
  ve();
}
// mua nồi đời kế tiếp (thay nồi đang dùng)
function muaNoiKhoi(xong) {
  const n = nha(), ke = TG.noiKe();
  if (!ke) return el("span");
  const noi = NOI[ke];
  return el("div", "mua-noi",
    el("b", "", chu("lo.noi-ke")),
    el("div", "dong", Object.assign(new Image(), { src: `hinh/do/noi-lua/${noi.hinh}.png`, alt: "", className: "anh-noi" }),
      el("span", "ten", chu("loai-noi." + ke), el("br"), el("small", "", chu("mo-noi." + ke))),
      nut([chu("nut.mua") + " ", xu(noi.gia)], () => { if (TG.muaNoi(ke)) xong(); }, n.xu < noi.gia ? "tat" : "")));
}
// ---------- Tình cờ phát minh: công thức bí mật chế trúng lần đầu ----------
export function moPhatMinh(id, xong) {
  phat("quy");
  moBang(chu("pm.tieu"), [
    el("div", "phat-minh", Object.assign(img(anhThuoc(id)), { className: "pm-lo" }), Object.assign(img(anhThuoc("dau-phat-minh")), { className: "pm-dau" })),
    el("p", "pm-ten", chu("thuoc." + id)),
    el("p", "pm-chu", chu("pm.noi").replace("{thuoc}", chu("thuoc." + id))),
    el("p", "goi-y pm-chu", chu("dung." + id)),
    el("div", "hang", nut(chu("pm.ok"), () => dongBang(), "chinh")),
  ], xong);
}

// ---------- bảng đơn đặt trước ----------
export function moDonDat(capNhat) {
  const ve = () => {
    const ds = TG.donHomNay(), kho = nha().kho;
    const danh = el("div", "danh-sach");
    ds.forEach((d, i) => {
      const co = kho.thuoc[d.thuoc] || 0;
      danh.append(el("div", "dong don-dat" + (d.xong ? " xong" : ""), img(anhThuoc(d.thuoc)),
        el("span", "ten", chu("thuoc." + d.thuoc) + " ×" + d.so, el("br"), el("small", "", chu("don.co") + " " + co + "/" + d.so)),
        d.xong ? el("i", "dau", chu("don.da-giao"))
          : nut([chu("nut.giao") + " ", xu(d.thuong)], () => { if (TG.giaoDon(i)) { ve(); capNhat(); } }, "nho" + (co >= d.so ? " chinh" : " tat"))));
    });
    const gio = Math.floor(TG.conTrongNgay() / 3600000), phut = Math.floor((TG.conTrongNgay() % 3600000) / 60000);
    than.replaceChildren(el("p", "goi-y", chu("don.goi").replace("{sao}", LUAT.don.sao)), danh,
      el("p", "goi-y nho", chu("don.moi").replace("{h}", gio).replace("{m}", String(phut).padStart(2, "0"))));
  };
  moBang(chu("bang.don"), []);
  ve();
}

// Tờ công thức hiện dần theo số lần chế đúng
function moCT(id) {
  const { muc, lan, cong } = TG.moTaCongThuc(id);
  const ds = Object.entries(cong).sort((a, b) => b[1] - a[1]);
  const ten = tenNL;
  let s;
  if (muc === 0) {
    s = ds.map(([k, p]) => chu(p >= 45 ? "ct.nhieu" : p >= 25 ? "ct.vua" : "ct.chut") + " " + ten(k)).join(", ");
  } else if (muc === 1) {
    s = ds.map(([k, p]) => `${ten(k)} ${Math.max(0, p - 10)}–${p + 10}%`).join(", ");
  } else s = ds.map(([k, p]) => `${ten(k)} ${p}%`).join(", ");
  return `${chu("thuoc." + id)}: ${s}. (${chu("ct.lan")} ${lan})`;
}
const tenNL = (id) => chu(id === "nuoc" ? "nl.nuoc" : id === "bun" ? "thuoc.bun" : "cay." + id);

// ---------- khách ở quầy ----------
export function moKhach(k, xong, capNhat) {
  const n = nha(), gia = TG.giaBan(k), co = n.kho.thuoc[k.muon] || 0;
  const conPhut = KHACH[k.kieu].cho * 60000 - (Date.now() - k.toi);
  const khoi = [
    el("div", "don", Object.assign(img(`hinh/khach/${k.kieu}-mat.png`), { className: "mat" }), img(anhThuoc(k.muon)), el("div", "", el("b", "", chu("thuoc." + k.muon)), el("br"), el("span", "", chu("khach.tra") + " "), xu(gia),
      el("br"), el("small", "", chu("khach.cho") + " " + fmtPhut(conPhut)))),
    el("p", "loi-khach", "“" + chu(`khach.${k.kieu}.noi`)[k.id % chu(`khach.${k.kieu}.noi`).length].replace("{thuoc}", chu("thuoc." + k.muon)) + "”"),
  ];
  const hang = el("div", "hang");
  hang.append(nut(chu("nut.dua") + ` (×${co})`, () => { const kq = TG.giao(k.id); dongBang(); xong?.(kq); }, "chinh" + (co ? "" : " tat")));
  if (n.kho.bun) hang.append(nut(chu("nut.lua") + ` (×${n.kho.bun})`, () => { const kq = TG.giao(k.id, true); dongBang(); xong?.(kq); }, "lua"));
  hang.append(nut(chu("nut.het-hang"), () => { TG.duoi(k.id); dongBang(); xong?.({ duoi: true }); }));
  khoi.push(hang);
  if (!co) khoi.push(el("p", "goi-y", chu("goi.chua-co-thuoc")));
  if (n.kho.bun) khoi.push(el("p", "goi-y nho", chu("goi.lua").replace("{p}", Math.round(LUAT.bitLua * 100))));
  moBang(chu("khach." + k.kieu), khoi);
  phat("khach", { "dan-lang": 1, linh: 0.8, "quy-toc": 1.3 }[k.kieu] || 1);
}

// ---------- chọn phù thủy + đặt tên (đầu game) ----------
export function chonPhuThuy(xong) {
  const hop = $("#chon-pt");
  hop.hidden = false;
  $("#chon-pt-tieu-de").textContent = chu("pt.chon");
  const ds = $("#chon-pt-ds"), ten = $("#chon-pt-ten"), ok = $("#chon-pt-ok");
  ten.placeholder = chu("pt.ten-goi-y");
  ok.textContent = chu("pt.bat-dau");
  $("#chon-pt-nhan").textContent = chu("pt.ten");
  let dang = null;
  ds.replaceChildren();
  for (const id of PHU_THUY) {
    const b = el("button", "o-pt");
    const i = new Image(); i.src = `hinh/phu-thuy/${id}/front.png`; i.alt = "";
    b.append(i, el("span", "", chu("pt." + id)));
    b.addEventListener("click", () => {
      dang = id;
      ds.querySelectorAll(".o-pt").forEach((x) => x.classList.toggle("dang", x === b));
      ok.disabled = false;
    });
    ds.append(b);
  }
  ok.disabled = true;
  ok.onclick = () => {
    if (!dang) return;
    hop.hidden = true;
    xong(dang, ten.value.trim().slice(0, 16) || chu("pt.ten-goi-y"));
  };
}
