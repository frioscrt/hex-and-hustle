// Các bảng bật lên (HTML đè lên cảnh): chọn hạt, nồi chế thuốc, túi đồ + chợ, khách ở quầy, chọn phù thủy.
import { van } from "./luu.js";
import { t as chu } from "./chu.js";
import { CAY, THU_TU_CAY, THUOC, THU_TU_THUOC, THU_TU_BI_MAT, THU_TU_MOI_THUOC, NOI, KHACH, NUOC, BUN, LUAT } from "./du-lieu.js";
import { anhNL, anhThuoc, anhXu } from "./hinh-vat.js";
import * as TG from "./the-gioi.js";
import { PHU_THUY } from "./phu-thuy.js";
import { phat } from "./am-thanh.js";
import { soSk } from "./phu-thuy-cap.js";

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
    const b = el("button", "o-chon" + (du ? "" : " het"), img(anhNL(id)), el("b", "", chu("cay." + id)), el("small", "", `${c.phut} ${chu("don.phut")}`),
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
    khoi.push(el("p", "goi-y", chu("goi.cho")));
    than.replaceChildren(...khoi);
  };
  moBang(chu("bang.tui"), []);
  ve();
}

// ---------- nồi chế thuốc ----------
// xong(kq) được gọi sau khi nấu (để cảnh chạy cử động nổ / ra thuốc)
export function moLo(xong, capNhat) {
  let chon = []; // [{ id, quy }]
  let xemCT = null;
  const ve = () => {
    const n = nha(), noi = TG.noiDang(), khoi = [];
    if (n.lo.vo) {
      khoi.push(el("p", "canh-bao", chu("lo.vo")),
        el("div", "hang", nut([chu("nut.sua") + " ", xu(noi.sua)], () => { if (TG.suaLo()) { ve(); capNhat(); } }, n.xu < noi.sua ? "tat" : "")),
        el("p", "goi-y", chu(n.xu < noi.sua ? "goi.het-tien" : "goi.sua")));
      khoi.push(muaNoiKhoi());
      than.replaceChildren(...khoi);
      return;
    }
    // các ô trong nồi
    const dem = {};
    for (const c of chon) dem[c.id] = (dem[c.id] || 0) + 1;
    const mau = tronMau(chon);
    const oNoi = el("div", "noi-o");
    for (let k = 0; k < noi.o; k++) {
      const c = chon[k];
      const b = el("button", "o-nl" + (c ? "" : " trong"), c ? img(anhNL(c.id, c.quy)) : null, c?.quy ? el("i", "", "★") : null);
      if (c) b.addEventListener("click", () => { chon.splice(k, 1); ve(); });
      oNoi.append(b);
    }
    const nuocNoi = el("div", "nuoc-noi");
    nuocNoi.style.background = mau;
    khoi.push(el("div", "noi-khung", nuocNoi, oNoi));
    if (noi.hienSo && chon.length) {
      // Vạc Đồng trở lên: hiện số ô đã bỏ của từng loại
      const dem2 = {};
      for (const c of chon) { const k = c.id + (c.quy ? "*" : ""); dem2[k] = (dem2[k] || 0) + 1; }
      khoi.push(el("div", "dem-o", ...Object.entries(dem2).map(([k, so]) => el("span", "", img(anhNL(k.replace("*", ""), k.endsWith("*"))), "×" + so))));
    }
    khoi.push(el("p", "goi-y", chu(chon.length ? "goi.bo-ra" : "goi.bo-vao") + ` (${chon.length}/${noi.o})`));
    // skill Mũi Thính: nồi báo khi lệch quá ngưỡng
    const mt = soSk("mui-thinh");
    if (mt && chon.length && TG.ganNhat(dem).lech > mt.nguong) khoi.push(el("p", "canh-bao mui-thinh", chu("lo.mui-thinh").replace("{p}", mt.nguong)));
    // nguyên liệu đang có
    const ke = el("div", "ke-nl");
    const them = (id, quy) => { if (chon.length < noi.o) { chon.push({ id, quy }); ve(); } };
    const conLai = (id, quy) => {
      if (id === "nuoc") return Infinity;
      if (id === "bun") return n.kho.bun - chon.filter((c) => c.id === "bun").length;
      const x = n.kho.nl[id]; const co = x ? (quy ? x.q : x.t) : 0;
      return co - chon.filter((c) => c.id === id && !!c.quy === quy).length;
    };
    const nutNL = (id, quy) => {
      const so = conLai(id, quy);
      const b = el("button", "o-chon nho" + (so > 0 ? "" : " het"), img(anhNL(id, quy)), el("b", "", tenNL(id) + (quy ? " ★" : "")), el("small", "", so === Infinity ? "∞" : "×" + so));
      b.disabled = so <= 0;
      b.addEventListener("click", () => them(id, quy));
      return b;
    };
    ke.append(nutNL("nuoc", false));
    for (const id of THU_TU_CAY) {
      const x = n.kho.nl[id];
      if (x?.t) ke.append(nutNL(id, false));
      if (x?.q) ke.append(nutNL(id, true));
    }
    // Bùn Thất Bại bỏ vào nồi được (vài công thức bí mật cần)
    if (n.kho.bun) ke.append(nutNL("bun", false));
    khoi.push(ke);
    if (ke.children.length === 1) khoi.push(el("p", "goi-y", chu("goi.chua-co-nl")));
    khoi.push(el("div", "hang",
      nut(chu("nut.do-het"), () => { chon = []; ve(); }, chon.length ? "" : "tat"),
      nut(chu("nut.nau"), () => {
        if (!chon.length) return;
        const da = chon;
        chon = [];
        // minigame khuấy nồi (tuỳ chọn): xong hoặc bỏ qua thì mới nấu thật
        moKhuay(tronMau(da), (keo) => {
          const kq = TG.nau(da, keo);
          dongBang();
          xong?.(kq);
        });
      }, "chinh" + (chon.length ? "" : " tat"))));
    // sổ công thức
    const so = el("div", "so-ct");
    for (const id of THU_TU_THUOC) {
      const m = TG.moTaCongThuc(id);
      const b = el("button", "ct" + (xemCT === id ? " dang" : ""), img(anhThuoc(id)), el("span", "", chu("thuoc." + id)), m.muc === 2 ? el("i", "dau", chu("ct.thanh-thao")) : null);
      b.addEventListener("click", () => { xemCT = xemCT === id ? null : id; ve(); });
      so.append(b);
    }
    khoi.push(el("h3", "", chu("lo.so")), so);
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
    khoi.push(muaNoiKhoi());
    than.replaceChildren(...khoi);
  };
  // mua nồi đời kế tiếp (thay nồi đang dùng)
  const muaNoiKhoi = () => {
    const n = nha(), ke = TG.noiKe();
    if (!ke) return el("span");
    const noi = NOI[ke];
    return el("div", "mua-noi",
      el("b", "", chu("lo.noi-ke")),
      el("div", "dong", Object.assign(new Image(), { src: `hinh/do/noi-lua/${noi.hinh}.png`, alt: "", className: "anh-noi" }),
        el("span", "ten", chu("loai-noi." + ke), el("br"), el("small", "", chu("mo-noi." + ke))),
        nut([chu("nut.mua") + " ", xu(noi.gia)], () => { if (TG.muaNoi(ke)) { ve(); capNhat(); } }, n.xu < noi.gia ? "tat" : "")));
  };
  moBang(chu("bang.lo"), []);
  ve();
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

// ---------- minigame khuấy nồi ----------
// Kim chạy qua lại trên thanh, bấm "Khuấy!" khi kim nằm trong vùng vàng. 3 lượt, vùng hẹp dần.
// Trúng giữa +4, trúng vùng +2, trượt 0 (không phạt). Bỏ qua = nấu bình thường.
function moKhuay(mau, xong) {
  const L = LUAT.khuay;
  let luot = 0, keo = 0, chay = true, xongRoi = false;
  const vung = [0.3, 0.22, 0.15]; // bề rộng vùng mỗi lượt (phần của thanh)
  const tam = [0.5, 0.35, 0.65];
  const toc = [1.1, 1.35, 1.6]; // vòng qua lại mỗi giây
  const thanh = el("div", "khuay-thanh"), vg = el("div", "khuay-vung"), giua = el("div", "khuay-giua"), kim = el("div", "khuay-kim");
  vg.append(giua); thanh.append(vg, kim);
  const noi = el("div", "khuay-noi"); noi.style.background = mau;
  const bao = el("p", "khuay-bao", chu("khuay.goi"));
  const diem = el("p", "goi-y", "");
  const nutKhuay = nut(chu("nut.khuay"), () => bam(), "chinh to-nut");
  const nutBo = nut(chu("nut.bo-qua"), () => ket(0));
  const datVung = () => { const w = vung[luot], c = tam[luot]; vg.style.left = (c - w / 2) * 100 + "%"; vg.style.width = w * 100 + "%"; };
  const ghi = () => { diem.textContent = `${chu("khuay.luot")} ${Math.min(luot + 1, L.luot)}/${L.luot} · ${chu("khuay.keo")} +${Math.min(keo, L.toiDa)}%`; };
  let t0 = performance.now(), vi = 0;
  const chayKim = (t) => {
    if (!chay || xongRoi) return;
    const p = ((t - t0) / 1000) * toc[Math.min(luot, 2)];
    vi = 1 - Math.abs(((p % 2) + 2) % 2 - 1); // 0 → 1 → 0
    kim.style.left = vi * 100 + "%";
    requestAnimationFrame(chayKim);
  };
  function bam() {
    if (!chay || xongRoi) return;
    const w = vung[luot], c = tam[luot], d = Math.abs(vi - c);
    const kq = d <= w * 0.18 ? "giua" : d <= w / 2 ? "vung" : "truot";
    keo += kq === "giua" ? L.giua : kq === "vung" ? L.vung : 0;
    bao.textContent = chu("khuay." + kq);
    bao.className = "khuay-bao " + kq;
    phat("khuay-" + kq);
    noi.classList.remove("xoay"); void noi.offsetWidth; noi.classList.add("xoay");
    luot++;
    if (luot >= L.luot) {
      chay = false; ghi();
      diem.textContent = chu("khuay.xong").replace("{p}", Math.min(keo, L.toiDa));
      setTimeout(() => ket(Math.min(keo, L.toiDa)), 900);
      return;
    }
    chay = false;
    setTimeout(() => { chay = true; datVung(); ghi(); t0 = performance.now(); requestAnimationFrame(chayKim); }, 500);
  }
  function ket(k) { if (xongRoi) return; xongRoi = true; xong(k); }
  datVung(); ghi();
  moBang(chu("bang.khuay"), [el("p", "goi-y", chu("khuay.mo")), noi, thanh, bao, diem, el("div", "hang", nutBo, nutKhuay)], () => { xongRoi = true; });
  requestAnimationFrame(chayKim);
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
function tronMau(chon) {
  if (!chon.length) return "#2a2236";
  let r = 0, g = 0, b = 0;
  for (const c of chon) {
    const h = (c.id === "nuoc" ? NUOC : c.id === "bun" ? BUN : CAY[c.id]).mau;
    r += parseInt(h.slice(1, 3), 16); g += parseInt(h.slice(3, 5), 16); b += parseInt(h.slice(5, 7), 16);
  }
  const n = chon.length;
  return `rgb(${(r / n) | 0},${(g / n) | 0},${(b / n) | 0})`;
}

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
