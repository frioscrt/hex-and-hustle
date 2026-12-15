// Cốt truyện (Đợt 4 phiên 4): thoại mở chương khi bấm vào vùng lần đầu, thoại kết chương khi chiếm xong vùng,
// màn kết truyện sau khi hạ Solenne. Chữ thoại ở chu.js (khoá "tt.<đoạn>.<số>", đếm từ 1). Đoạn nào đã xem ghi vào
// ván (nha.truyen.xem) để không hiện lại. Thoại là BẢN NHÁP, Clair sửa thoải mái (chỉ cần giữ số dòng khớp danh sách người nói).
import { van, sua } from "./luu.js";
import { t as chu } from "./chu.js";
import { el } from "./bang.js";
import { phat } from "./am-thanh.js";
import { THU_TU_QUAN } from "./tran-du-lieu.js";

// người nói từng dòng, theo thứ tự. pt = phù thủy của người chơi, ke = lời kể (không chân dung)
export const THOAI = {
  "mo-vung-1": ["qua", "pt", "truong-lang", "pt", "qua"],
  "ket-vung-1": ["truong-lang", "pt", "qua", "pt"],
  "mo-vung-2": ["qua", "dam-truong", "pt", "bu"],
  "ket-vung-2": ["dam-truong", "pt", "qua", "pt"],
  "mo-vung-3": ["lam-chu", "pt", "qua"],
  "ket-vung-3": ["lam-chu", "pt", "qua"],
  "mo-vung-4": ["quan-doc", "pt", "qua", "pt"],
  "ket-vung-4": ["quan-doc", "pt", "qua"],
  "mo-vung-5": ["qua", "do-doc-floe", "pt"],
  "ket-vung-5": ["do-doc-floe", "pt", "qua", "pt"],
  "mo-vung-6": ["solenne", "pt", "solenne", "qua", "pt"],
  "ket-vung-6": ["solenne", "pt", "solenne", "pt", "qua"],
  "ket-truyen": ["ke", "ke", "ke", "ke", "qua", "pt"],
};
// phe ta đứng trái, địch đứng phải
const TA = new Set(["pt", "qua", "bu"]);

const nha = () => van().nha;
export const daXem = (doan) => !!nha().truyen?.xem?.[doan];
const ghiXem = (doan) => sua((v) => { (v.nha.truyen ||= { xem: {}, het: false }).xem[doan] = true; });

function chanDung(ai) {
  if (ai === "pt") return `hinh/phu-thuy/${nha().phuThuy || "nu-tre"}/portrait.png`;
  if (ai === "qua") return "hinh/do/qua-bu-nhin/qua.png";
  if (ai === "bu") return "hinh/do/qua-bu-nhin/bu-nhin.png";
  return `hinh/dich/${ai}-the.png`;
}
const tenNguoi = (ai) => (ai === "pt" ? nha().tenPT || chu("tt.ten.pt") : chu("tt.ten." + ai));

// Mở một đoạn thoại. Đã xem rồi thì gọi xong() luôn (trừ khi ep). Chạm để sang dòng kế, "Bỏ qua" để tắt.
export function moThoai(doan, xong, ep = false) {
  const ds = THOAI[doan];
  if (!ds || (daXem(doan) && !ep)) { xong?.(); return; }
  ghiXem(doan);
  const hop = el("div", "thoai");
  const anh = Object.assign(new Image(), { alt: "", draggable: false, className: "thoai-anh" });
  const ten = el("b", "thoai-ten"), cau = el("p", "thoai-cau");
  const hopChu = el("div", "thoai-hop", ten, cau, el("small", "thoai-tiep", chu("tt.cham")));
  const nutBo = el("button", "nut nho thoai-bo", chu("tt.bo-qua"));
  hop.append(anh, hopChu, nutBo);
  document.body.append(hop);
  phat("mo");
  let i = -1;
  const xongHet = () => { hop.remove(); xong?.(); };
  const toi = () => {
    i++;
    if (i >= ds.length) return xongHet();
    const ai = ds[i];
    hop.dataset.phe = ai === "ke" ? "ke" : TA.has(ai) ? "ta" : "dich";
    anh.hidden = ai === "ke";
    if (ai !== "ke") anh.src = chanDung(ai);
    ten.textContent = ai === "ke" ? "" : tenNguoi(ai);
    cau.textContent = chu(`tt.${doan}.${i + 1}`);
  };
  hop.addEventListener("click", (e) => { if (e.target !== nutBo) toi(); });
  nutBo.addEventListener("click", () => { phat("dong"); xongHet(); });
  toi();
}

// Màn kết truyện: nền Thủ Đô, Solenne ngồi dỗi, lời kể, rồi thẻ "Hết" có vài con số và nút chơi tiếp (mở Tháp Vô Tận).
export function moKetTruyen(xong) {
  const n = nha();
  const hop = el("div", "ket-truyen");
  const canh = el("div", "kt-canh",
    Object.assign(new Image(), { src: `hinh/phu-thuy/${n.phuThuy || "nu-tre"}/front.png`, alt: "", className: "kt-pt", draggable: false }),
    Object.assign(new Image(), { src: "hinh/dich/solenne-nga.png", alt: "", className: "kt-solenne", draggable: false }));
  hop.append(canh);
  document.body.append(hop);
  const ket = () => {
    sua((v) => { v.nha.truyen.het = true; });
    const soTH = Object.keys(n.th || {}).length;
    const the = el("div", "the to kt-the",
      el("h2", "", chu("kt.het")),
      el("p", "", chu("kt.cam-on")),
      el("ul", "kt-so",
        el("li", "", chu("kt.so-tran").replace("{n}", n.soTran || 0)),
        el("li", "", chu("kt.so-th").replace("{n}", soTH).replace("{tong}", THU_TU_QUAN.length)),
        el("li", "", chu("kt.cap").replace("{n}", n.pt?.cap || 1))),
      el("p", "goi-y", chu("kt.vo-tan")));
    const nut = el("button", "nut chinh", chu("kt.choi-tiep"));
    nut.addEventListener("click", () => { phat("dong"); hop.remove(); xong?.(); });
    the.append(el("div", "hang", nut));
    hop.append(the);
  };
  moThoai("ket-truyen", ket, true);
}
