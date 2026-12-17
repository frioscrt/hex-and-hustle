// Đợt 6.4: mở đầu có dẫn dắt (10 phút đầu). Quạ Mỹ nói mở đầu khi vừa chọn phù thủy, rồi giao một chuỗi việc nhỏ
// hiện ở thẻ góc trên trái khung cảnh. Mỗi việc xong có thưởng nhỏ; cảnh và nút mở dần theo chuỗi
// (Vườn, Lò, Tiệm mở sẵn; Ruộng, Bản đồ + Sân trận, nút Thuộc hạ mở khi tới việc đó).
// Tiến độ lưu ở nha.danDat = { buoc (việc đang làm, đếm từ 0), het (đã xong chuỗi hoặc bỏ qua) }. Ván cũ nâng lên coi như xong hết.
// Việc xong xét theo trạng thái ván (đã có cây, đã có nguyên liệu, đã thắng trận...), nên làm lệch thứ tự vẫn không kẹt.
// Chữ ở chu.js (khoá "dd.*"), thưởng là SỐ NHÁP chờ Clair duyệt.
import { van, sua } from "./luu.js";
import { t as chu } from "./chu.js";
import { el } from "./bang.js";
import { phat } from "./am-thanh.js";
import { datNguon } from "./hieu-ung.js";
import { THOAI, moThoai, daXem } from "./truyen.js";
import { trangLuong, soNL, soDatDaMua, daMuaDat, laHatHiem, laiBuonHetHang, datLuatKhach, datKhiGiao } from "./the-gioi.js";

// Thoại mở đầu và thoại xong chuỗi (người nói từng dòng; chữ ở "tt.mo-dau.<số>", "tt.dd-het.<số>")
Object.assign(THOAI, {
  "mo-dau": ["qua", "pt", "qua", "pt", "qua"],
  "dd-het": ["qua", "pt", "qua"],
});

const nha = () => van().nha;
const coCay = (cay) => nha().vuon.some((o) => o?.cay === cay);
const daCheCam = () => (nha().congThuc.cam || 0) > 0;
const coNL = () => soNL("nam") > 0 && soNL("co") > 0;
const luongTrong = (d) => d.luong != null && !trangLuong(d.luong);

// Chuỗi việc. noi = cảnh làm việc đó (null = làm bằng nút trên thanh); chi = vật cần chỉ trong cảnh đó;
// xong = điều kiện xong theo trạng thái ván; thuong = xu thưởng (số nháp). Ruộng chỉ luống từ hàng giữa, khỏi nằm dưới thẻ việc.
export const VIEC = [
  { id: "gieo-nam", noi: "vuon", chi: luongTrong, xong: () => coCay("nam") || soNL("nam") > 0 || daCheCam(), thuong: 5 },
  { id: "gieo-co", noi: "vuon", chi: luongTrong, xong: () => coCay("co") || soNL("co") > 0 || daCheCam(), thuong: 5 },
  { id: "tuoi", noi: "vuon", chi: (d) => d.luong != null && trangLuong(d.luong) && !trangLuong(d.luong).uot && !trangLuong(d.luong).chin,
    xong: () => nha().vuon.some((o) => o?.uot) || coNL() || daCheCam(), thuong: 5 },
  { id: "thu", noi: "vuon", chi: (d) => d.luong != null && trangLuong(d.luong)?.chin, xong: () => coNL() || daCheCam(), thuong: 10 },
  { id: "che-cam", noi: "lo", chi: (d) => d.khoa === "vat.noi", xong: daCheCam, thuong: 15 },
  { id: "ban", noi: "tiem", chi: (d) => d.khach != null, xong: () => false, thuong: 20 }, // xong khi giao thuốc (datKhiGiao)
  { id: "mua-dat", noi: "ruong", chi: (d) => d.ruong >= 5 && !daMuaDat(d.ruong), xong: () => soDatDaMua() > 0, thuong: 20 },
  { id: "mua-hat", noi: "vuon", chi: (d) => d.khoa === "vat.lai-buon",
    xong: () => Object.values(nha().kho.hat || {}).some((n) => n > 0) || nha().vuon.some((o) => o && laHatHiem(o.cay)) || laiBuonHetHang(), thuong: 15 },
  { id: "tran", noi: "ban-do", chi: (d) => d.khoa === "vat.vung-1", xong: () => !!nha().chiem?.["vung-1"]?.sao?.["cong-lang"], thuong: 30 },
  { id: "trieu-hoi", noi: null, nut: "#nut-th", xong: () => (nha().goi?.luot || 0) > 0, thuong: 50 },
];
const SO = VIEC.length;
const viTri = (id) => VIEC.findIndex((v) => v.id === id);
// cảnh/nút mở khi tới việc nào
const MO = { ruong: viTri("mua-dat"), "ban-do": viTri("tran"), tran: viTri("tran"), th: viTri("trieu-hoi"), "can-tin": viTri("trieu-hoi") };

const dd = () => nha().danDat || { buoc: SO, het: true };
export const dangDanDat = () => !dd().het;
const buoc = () => (dd().het ? SO : dd().buoc);
const viecDang = () => (dd().het ? null : VIEC[dd().buoc] || null);

// Cảnh (hoặc "th" = nút Thuộc hạ) đã mở chưa
export const moCanh = (id) => !(id in MO) || buoc() >= MO[id];

// Vật cần chỉ trong cảnh đang đứng: vật làm việc nếu đang ở đúng cảnh, không thì lối ra dẫn tới cảnh đó (qua Vườn nếu không có lối thẳng)
export function chiDiem(canh, ds) {
  const v = viecDang();
  if (!v || !v.noi || dangMung) return null;
  if (canh === v.noi) return ds.find((d) => v.chi(d)) || null;
  return ds.find((d) => d.toi === v.noi) || ds.find((d) => d.toi === "vuon") || null;
}
// Cảnh mà việc đang làm cần tới (để làm sáng nút trên thanh chuyển nhanh)
export const canhCan = () => (dangMung ? null : viecDang()?.noi || null);

// ---------- luật khách trong lúc dẫn dắt ----------
// Trước việc "Bán": tiệm chưa có khách (đỡ mất sao vì khách đòi thuốc chưa làm được).
// Tới việc "Bán": khách kế tiếp là dân làng muốn Thuốc Cảm, tới ngay.
datLuatKhach(() => {
  if (dd().het) return null;
  const b = dd().buoc, ban = viTri("ban");
  if (b < ban) return { chan: true };
  if (b === ban && !nha().khach.some((k) => k.muon === "cam")) return { muon: "cam", kieu: "dan-lang" };
  return null;
});
datKhiGiao((kq) => { if (!kq.lua && viecDang()?.id === "ban") xongViec(); });

// ---------- thẻ việc ----------
let ctx = null; // { bao(chu), capNhat() } từ main
let the = null, dangMung = false, thuGon = false, hoiBo = false, henGon = 0;
// việc mới: thẻ mở đủ (có lời Quạ) vài giây rồi tự thu gọn còn một dòng, để khỏi che lối ra góc trên trái. Chạm thẻ để mở/thu.
function moDu() {
  thuGon = false; hoiBo = false;
  clearTimeout(henGon);
  henGon = setTimeout(() => { thuGon = true; ve(); }, 6000);
}
const san = () => document.querySelector("#san");

function dungThe() {
  the = el("div", "dd-the");
  the.addEventListener("click", (e) => {
    if (e.target.closest(".dd-bo")) {
      if (!hoiBo) { hoiBo = true; ve(); return; }
      phat("dong"); boQua(); return;
    }
    clearTimeout(henGon);
    thuGon = !thuGon; hoiBo = false; phat("bam"); ve();
  });
  san().append(the);
  addEventListener("resize", datCho);
}
// đặt thẻ sát góc trên trái của khung cảnh (khung có thể co giữa màn)
function datCho() {
  if (!the) return;
  const r = document.querySelector("#man").getBoundingClientRect(), rs = san().getBoundingClientRect();
  the.style.left = Math.max(4, r.left - rs.left + 6) + "px";
  the.style.top = Math.max(4, r.top - rs.top + 6) + "px";
}
function ve(mung = null) {
  if (!the) dungThe();
  const v = viecDang();
  // chưa chọn phù thủy / chưa xem thoại mở đầu / đang ở Sân trận: giấu thẻ
  the.hidden = !v || !nha().phuThuy || !daXem("mo-dau") || document.querySelector("#man").dataset.canh === "tran";
  if (the.hidden) { for (const x of VIEC) if (x.nut) document.querySelector(x.nut)?.classList.remove("chi-dd"); return; }
  const so = `${dd().buoc + 1}/${SO}`;
  const anh = Object.assign(new Image(), { src: "hinh/do/qua-bu-nhin/qua.png", alt: "", className: "dd-qua", draggable: false });
  the.classList.toggle("gon", thuGon && !mung);
  the.classList.toggle("mung", !!mung);
  if (mung) {
    the.replaceChildren(anh, el("div", "dd-chu", el("b", "dd-viec", chu("dd.xong")), el("span", "dd-thuong", "+" + mung + " " + chu("hud.xu"))));
  } else if (thuGon) {
    the.replaceChildren(anh, el("span", "dd-gon", el("b", "dd-so", so), " ", el("b", "dd-viec", chu(`dd.${v.id}.viec`))));
  } else {
    the.replaceChildren(anh, el("div", "dd-chu",
      el("small", "dd-dau", chu("dd.dau").replace("{so}", so)),
      el("b", "dd-viec", chu(`dd.${v.id}.viec`)),
      el("span", "dd-thuong", chu("dd.thuong").replace("{n}", v.thuong)),
      el("p", "dd-loi", chu(`dd.${v.id}.qua`)),
      el("button", "dd-bo", chu(hoiBo ? "dd.bo-chac" : "dd.bo"))));
  }
  datCho();
  // làm sáng nút cần bấm (việc làm bằng nút trên thanh, như Thuộc hạ)
  for (const x of VIEC) if (x.nut) document.querySelector(x.nut)?.classList.toggle("chi-dd", !mung && x === v);
}

function xongViec() {
  const v = viecDang();
  if (!v || dangMung) return;
  dangMung = true;
  ve(v.thuong);
  datNguon(the.querySelector(".dd-qua"));
  sua((x) => { x.nha.xu += v.thuong; x.nha.danDat.buoc++; });
  phat("don-xong");
  ctx?.capNhat();
  const moi = Object.entries(MO).filter(([k, b]) => b === dd().buoc && k !== "tran").map(([k]) => k);
  setTimeout(() => {
    dangMung = false;
    hoiBo = false;
    if (dd().buoc >= SO) return ketThuc();
    if (moi.length) { ctx?.bao(chu("dd.mo").replace("{ten}", moi.map((k) => chu(k === "th" ? "nut.th" : "canh." + k)).join(", "))); phat("mo"); }
    moDu();
    ve();
    ctx?.capNhat();
    batDauViec();
  }, 1600);
}
function ketThuc() {
  sua((x) => { x.nha.danDat.het = true; });
  ve();
  ctx?.capNhat();
  moThoai("dd-het");
}
function boQua() {
  sua((x) => { x.nha.danDat = { buoc: SO, het: true }; });
  ve();
  ctx?.capNhat();
}
// tới việc Bán: khách muốn Thuốc Cảm tới ngay (vài giây)
function batDauViec() {
  if (viecDang()?.id === "ban" && !nha().khach.some((k) => k.muon === "cam")) sua((x) => { x.nha.khachSau = Math.min(x.nha.khachSau, Date.now() + 3000); });
}

// Gọi mỗi giây từ main: xét việc đang làm đã xong chưa, cập nhật thẻ.
export function nhipDanDat() {
  if (!dangDanDat() || !nha().phuThuy) { if (the) ve(); return; }
  if (!daXem("mo-dau")) return; // chờ thoại mở đầu
  if (document.querySelector("#man").dataset.canh === "tran") return ve(); // thắng trận thì về bản đồ mới mừng, khỏi đè bảng kết quả
  const v = viecDang();
  if (v && !dangMung && v.xong()) xongViec();
  else if (!dangMung) ve();
}

// main gọi một lần khi mở game. bao = dải chữ giữa màn, capNhat = vẽ lại thanh trên + nút.
export function khoiDanDat(c) { ctx = c; moDu(); batDauViec(); }
// Thoại mở đầu (lần đầu, ngay sau khi chọn phù thủy); xem rồi thì thôi.
export function moDau() {
  if (!dangDanDat() || daXem("mo-dau")) return nhipDanDat();
  moThoai("mo-dau", () => { moDu(); ve(); ctx?.capNhat(); });
}
