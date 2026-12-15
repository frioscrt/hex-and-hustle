// Hoạt cảnh triệu hồi (Đợt 3 phiên 4): vòng phép sáng lên → cột sáng theo bậc cao nhất → thẻ úp bay ra → bấm từng thẻ để lật.
// Hình ở hinh/trieu-hoi/ (tờ Q): vong, vong-sang, cot-R/SR/SSR (cột sáng đã vẽ sẵn vòng dưới chân), lung-the, khung-R/SR/SSR.
// Bấm "Bỏ qua" hoặc chạm nền trước khi thẻ ra thì nhảy thẳng tới thẻ; đang ở thẻ thì "Lật hết"; lật xong thì "Xong" → xong().
import { t as chu } from "./chu.js";
import { el } from "./bang.js";
import { phat } from "./am-thanh.js";
import { matQuan } from "./bang-th.js";

const anh = (ten, cls = "") => Object.assign(new Image(), { src: `hinh/trieu-hoi/${ten}.png`, alt: "", className: cls, draggable: false });
const HANG = { R: 0, SR: 1, SSR: 2 };
// thời điểm (giây) mỗi bước, tính từ lúc mở
const NHIP = { sang: 0.6, cot: 1.3, the: 2.5 };

// tải trước hình tờ Q để hoạt cảnh không giật lần đầu
let daTai = false;
function taiTruoc() {
  if (daTai) return;
  daTai = true;
  for (const t of ["vong", "vong-sang", "cot-R", "cot-SR", "cot-SSR", "lung-the", "khung-R", "khung-SR", "khung-SSR"]) anh(t);
}
taiTruoc();

export function hoatCanhGoi(kq, xong) {
  const cao = kq.reduce((m, x) => (HANG[x.bac] > HANG[m] ? x.bac : m), "R");
  const hop = el("div", `goi-hc bac-${cao}` + (kq.length > 1 ? " nhieu" : " mot"));
  const vong = el("div", "gc-vong", anh("vong", "vong-tat"), anh("vong-sang", "vong-sang"), anh("cot-" + cao, "cot"));
  const loe = el("div", "gc-loe");
  const luoi = el("div", "gc-luoi");
  const nutBo = el("button", "nut nho gc-bo", chu("goi.bo-qua"));
  const nutDuoi = el("button", "nut chinh gc-nut", chu("goi.lat-het"));
  const goiY = el("p", "gc-goi-y", chu("goi.cham-lat"));
  hop.append(vong, loe, luoi, el("div", "gc-day", goiY, nutDuoi), nutBo);
  document.body.append(hop);

  const hen = [];
  const sau = (s, fn) => hen.push(setTimeout(fn, s * 1000));
  let pha = 0; // 0 vòng, 1 sáng, 2 cột, 3 thẻ
  const toi = (p) => { pha = p; hop.dataset.pha = p; };
  toi(0);
  phat("mo");
  sau(NHIP.sang, () => { toi(1); phat("chuyen"); });
  sau(NHIP.cot, () => { toi(2); phat(cao === "SSR" ? "qua" : cao === "SR" ? "quy" : "mua"); });
  sau(NHIP.the, () => raThe());

  const the = kq.map((x, k) => {
    const o = el("button", `gc-the bac-${x.bac}`,
      el("span", "gc-trong",
        el("span", "gc-lung", anh("lung-the")),
        el("span", "gc-mat", el("span", "gc-khung",
          el("span", "gc-anh", matQuan(x.id, "gc-chan-dung")),
          anh("khung-" + x.bac, "gc-vien"),
          x.noiBat ? el("i", "gc-noi-bat", chu("goi.noi-bat")) : null))),
      el("b", "gc-ten", chu("quan." + x.id)),
      el("small", x.moi ? "gc-moi" : "gc-manh", x.moi ? chu("th.moi") : [anh("manh-" + x.bac, "icon manh"), chu("th.manh").replace("{n}", x.manh)]));
    o.style.setProperty("--tre", (k * 0.07).toFixed(2) + "s");
    o.addEventListener("click", (e) => { e.stopPropagation(); lat(o, x); });
    return o;
  });

  function raThe() {
    if (pha >= 3) return;
    hen.forEach(clearTimeout);
    toi(3);
    luoi.append(...the);
    phat("chuyen");
  }
  function lat(o, x, imLang) {
    if (pha < 3 || o.classList.contains("lat")) return;
    o.classList.add("lat");
    if (!imLang) phat(x.bac === "SSR" ? "qua" : x.bac === "SR" ? "quy" : "bam");
    if (the.every((t) => t.classList.contains("lat"))) { nutDuoi.textContent = chu("goi.xong"); goiY.hidden = true; nutBo.hidden = true; }
  }
  const latHet = () => {
    const con = the.map((o, k) => [o, kq[k]]).filter(([o]) => !o.classList.contains("lat"));
    con.forEach(([o, x], k) => setTimeout(() => lat(o, x, true), k * 60));
    const tot = con.reduce((m, [, x]) => (HANG[x.bac] > HANG[m] ? x.bac : m), "R");
    if (con.length) phat(tot === "SSR" ? "qua" : tot === "SR" ? "quy" : "mo");
  };
  const dong = () => { hen.forEach(clearTimeout); hop.remove(); xong?.(); };

  hop.addEventListener("click", () => { if (pha < 3) raThe(); });
  nutBo.addEventListener("click", (e) => { e.stopPropagation(); if (pha < 3) raThe(); else latHet(); });
  nutDuoi.addEventListener("click", (e) => {
    e.stopPropagation();
    if (pha < 3) return raThe();
    if (the.every((t) => t.classList.contains("lat"))) { phat("dong"); dong(); } else latHet();
  });
}
