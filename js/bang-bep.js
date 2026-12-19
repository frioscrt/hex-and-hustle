// Đợt 8.2: bảng Bếp (mở bằng bếp sắt trong Căng tin). Bấm nguyên liệu vào chảo (hoặc chọn món trong sổ cho tự bỏ),
// Nấu! → lật chảo một lần (kim chạy qua lại, bấm Lật! khi kim ở giữa) → món Ngon / thường / Cháy, ra 2 phần.
import { t as chu } from "./chu.js";
import { el, moBang, dongBang } from "./bang.js";
import { THU_TU_CAY } from "./du-lieu.js";
import { anhNL } from "./hinh-vat.js";
import { phat } from "./am-thanh.js";
import * as B from "./bep.js";
import { MON, THU_TU_MON, CHAO, PHAN, LAT, NGON, NL_CAU, CO_CAU } from "./bep-du-lieu.js";

const img = (src, cls = "icon") => Object.assign(new Image(), { src, alt: "", className: cls });
const lenDau = () => { for (const s of ["#bang-than", "#bang .bang"]) { const b = document.querySelector(s); if (b) b.scrollTop = 0; } };
const nut = (s, fn, cls = "") => { const b = el("button", "nut " + cls, s); b.addEventListener("click", fn); return b; };
export const anhMon = (m) => `hinh/bep/${m}.png`;
// nguyên liệu câu cá (8.3): hình đại diện từ tờ AO
const ANH_CAU = { ca: "hinh/cau-ca/ca-ro-tim.png", cua: "hinh/cau-ca/cua-ma.png", ung: "hinh/cau-ca/ung.png" };
const anhCong = (id) => (B.laNLCau(id) ? ANH_CAU[id] : anhNL(id));
const tenNL = (id) => chu(B.laNLCau(id) ? "bep.nl." + id : "cay." + id);
// công thức một món: icon × số
const congThuc = (m) => el("span", "bep-cong", ...Object.entries(MON[m].cong).map(([id, n]) => {
  const a = anhCong(id);
  return el("span", "xu", a ? img(a) : el("i", "bep-cau", tenNL(id)), "×" + n);
}));

let chao = []; // nguyên liệu trong chảo (giữ khi đóng bảng, như nồi thuốc)
let lat = null; // minigame đang chạy { tu, raf }
export const chaoDangCo = () => chao.length > 0;

// sau = gọi khi nấu xong (cảnh vẽ lại dải món)
export function moBep(sau) {
  const ve = () => moBang(chu("bang.bep"), theBep(ve), () => dungLat());

  const theBep = (lai) => {
    const m = B.timMon(chao);
    // chảo + nguyên liệu trong chảo (bấm để lấy ra)
    const trongChao = el("div", "bep-chao-trong", ...chao.map((id, k) => {
      const b = el("button", "bep-nl-chao", img(anhCong(id) || anhMon("bat-sach")));
      b.title = tenNL(id);
      b.addEventListener("click", () => { chao.splice(k, 1); phat("bam"); lai(); });
      return b;
    }));
    const khungChao = el("div", "bep-chao", img(anhMon(chao.length ? "chao-xeo" : "chao"), "bep-chao-anh"), trongChao,
      el("small", "bep-dem", `${chao.length}/${CHAO}`));
    const ra = !chao.length ? el("p", "goi-y", chu("bep.chao-trong"))
      : m ? el("p", "bep-ra", img(anhMon(m)), chu("bep.sap-ra").replace("{mon}", chu("mon." + m)).replace("{n}", PHAN))
        : el("p", "bep-ra chay", img(anhMon("chay")), chu("bep.khong-ra"));
    // nguyên liệu trong kho
    const nl = el("div", "bep-nl", ...[...THU_TU_CAY, ...(CO_CAU ? NL_CAU : [])].map((id) => {
      const con = B.soNL(id) - chao.filter((x) => x === id).length;
      const b = el("button", "o-nl" + (con > 0 && chao.length < CHAO ? "" : " het"), img(anhCong(id)), el("i", "", String(con)));
      b.title = tenNL(id);
      b.addEventListener("click", () => {
        if (chao.length >= CHAO) { phat("khong"); return; }
        if (!B.conNL(chao, id)) { phat("khong"); return; }
        chao.push(id); phat("tom"); lai();
      });
      return b;
    }));
    // sổ món
    const so = el("div", "danh-sach bep-so");
    for (const mon of THU_TU_MON) {
      const khoa = B.monKhoa(mon), du = B.duNau(mon);
      so.append(el("div", "dong" + (khoa ? " khoa" : ""), img(anhMon(mon), "icon bep-mon-anh"),
        el("span", "ten", chu("mon." + mon), el("br"), congThuc(mon), el("small", "", " · +" + MON[mon].no + " " + chu("vl.no-ngan"))),
        khoa ? el("small", "", "🔒 " + chu("bep.can-cau"))
          : nut(chu("bep.bo-vao"), () => {
            if (!du) { phat("khong"); bao.textContent = chu("bep.thieu"); bao.hidden = false; return; }
            chao = Object.entries(MON[mon].cong).flatMap(([id, n]) => Array(n).fill(id));
            phat("tom"); lai(); lenDau();
          }, "nho" + (du ? "" : " tat"))));
    }
    const bao = el("p", "canh-bao"); bao.hidden = true;
    return [
      khungChao, ra,
      el("div", "hang",
        nut(chu("bep.nau"), () => batDau(lai), "to-nut" + (chao.length ? " chinh" : " tat")),
        chao.length ? nut(chu("bep.do-ra"), () => { chao = []; phat("up-noi"); lai(); }, "nho") : null),
      bao,
      el("h3", "", chu("bep.nguyen-lieu")), nl,
      el("p", "goi-y nho", chu("bep.goi")),
      el("h3", "", chu("bep.so")), so,
    ];
  };

  // ---------- lật chảo ----------
  const batDau = (lai) => {
    if (!chao.length) return;
    if (!B.timMon(chao)) return ketThuc("chay", lai); // sai công thức: khỏi lật, cháy luôn
    const kim = el("div", "khuay-kim"), bao = el("p", "khuay-bao", chu("bep.lat-goi"));
    const vua = el("div", "khuay-vung"), ngon = el("div", "khuay-giua");
    Object.assign(vua.style, { left: (50 - LAT.vua * 50) + "%", width: LAT.vua * 100 + "%" });
    Object.assign(ngon.style, { left: (50 - LAT.ngon * 50) + "%", width: LAT.ngon * 100 + "%" });
    const anh = img(anhMon("chao-xeo"), "bep-chao-anh lac");
    const vi = () => { const p = ((performance.now() - lat.tu) / LAT.chu) % 2; return p < 1 ? p : 2 - p; };
    const bam = () => {
      if (!lat) return;
      const x = Math.abs(vi() - 0.5) * 2; // 0 = giữa, 1 = mép
      dungLat();
      ketThuc(x <= LAT.ngon ? "ngon" : x <= LAT.vua ? "thuong" : "chay", lai);
    };
    lat = { tu: performance.now() };
    const chay = () => {
      if (!lat) return;
      kim.style.left = vi() * 100 + "%";
      if (performance.now() - lat.tu > LAT.het) { dungLat(); return ketThuc("chay", lai); }
      lat.raf = requestAnimationFrame(chay);
    };
    phat("soi");
    moBang(chu("bang.bep"), [
      el("div", "bep-chao lat", anh, el("div", "bep-lua", img(anhMon("lua2"))), el("p", "bep-ra", img(anhMon(B.timMon(chao))), chu("mon." + B.timMon(chao)))),
      bao,
      el("div", "khuay-thanh bep-thanh", vua, ngon, kim),
      el("div", "hang", nut(chu("bep.lat"), bam, "to-nut chinh"), nut(chu("bep.bo-qua"), () => { dungLat(); ketThuc("thuong", lai); }, "nho")),
      el("p", "goi-y nho", chu("bep.lat-luat").replace("{x}", NGON)),
    ], () => dungLat());
    lenDau();
    chay();
  };

  const ketThuc = (kieu, lai) => {
    const kq = B.nau(chao, kieu);
    if (!kq) { chao = []; lai(); return; }
    chao = [];
    phat(kq.kieu === "chay" ? "nau-hong" : kq.kieu === "ngon" ? "sao" : "nau-dung");
    sau?.();
    moBang(chu("bang.bep"), [
      el("div", "bep-kq " + kq.kieu, img(anhMon(kq.mon), "bep-kq-anh"), kq.kieu === "chay" ? img(anhMon("khoi"), "bep-khoi") : null),
      el("p", "bep-kq-ten", el("b", "", chu("mon." + kq.mon)), " ×" + kq.so),
      el("p", "bep-kq-chu " + kq.kieu, chu("bep.kq-" + kq.kieu)),
      el("p", "goi-y nho", chu("bep.kq-goi")),
      el("div", "hang", nut(chu("bep.nau-tiep"), () => { ve(); lenDau(); }, "nho"), nut(chu("bep.mang-ra"), () => dongBang(), "to-nut chinh")),
    ]);
    lenDau();
  };
  ve();
}
function dungLat() { if (lat?.raf) cancelAnimationFrame(lat.raf); lat = null; }
