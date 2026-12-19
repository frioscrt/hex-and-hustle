// Đợt 10 phiên 1: ghép thuốc dị kiểu giả kim (thay cách trộn % cũ). Cây ghép Clair duyệt 19/12 ("Ổn rồi"), bản đầy đủ ở thiet-ke/gia-kim.md.
// Thứ gốc: nuoc (Nước giếng, miễn phí) + 6 cây vườn. Bùn Thất Bại (bun) vừa là kết quả vừa là thứ để ghép.
// Thuốc cũ giữ id (cam, ngu, ...), nên tiệm, đơn đặt, trận, nấu ăn, Sổ, mã thành bạn vẫn chạy.
// Thuốc mới: id ở đây, tên + câu tả trong chu-gia-kim.js ("thuoc.<id>", "gk.ta.<id>"), hình hinh/icon/<id>.png (tờ AQ, AR, AS).

export const GOC = ["nuoc", "nam", "co", "rong", "gai", "ot", "sen"];

// [thứ 1, thứ 2, ra]. Thứ tự trong cặp không quan trọng. Thứ tự dòng = thứ tự trong Sổ.
export const GHEP = [
  // tầng 1: ghép 2 thứ gốc
  ["nam", "nuoc", "cam"], ["co", "nuoc", "ngu"], ["rong", "nam", "moc-toc"], ["ot", "nam", "tang-luc"],
  ["gai", "nam", "doc"], ["rong", "sen", "hoi-mau"], ["gai", "sen", "khien"], ["nam", "nam", "bun"],
  ["ot", "nuoc", "ot-cay"], ["ot", "ot", "nong-tinh"], ["co", "co", "ngap-lay"], ["sen", "nuoc", "ca-sau"],
  ["rong", "nuoc", "mang-ca"], ["gai", "nuoc", "ngua"], ["sen", "sen", "chill"], ["co", "ot", "hat-xi"],
  ["gai", "gai", "xu-long"], ["rong", "rong", "nhot"], ["co", "sen", "mo-dep"],
  // tầng 2 trở lên: có ít nhất một thuốc
  ["ngu", "rong", "quen"], ["ngu", "sen", "kinh-nghiem"], ["moc-toc", "ot", "rau-lua"], ["cam", "ot", "mo-hoi"],
  ["doc", "sen", "giai-doc"], ["ngua", "moc-toc", "hoi"], ["nhot", "mang-ca", "hoa-ca"], ["mo-dep", "ngu", "ngu-dong"],
  ["chill", "nong-tinh", "hai-mat"], ["ca-sau", "hoi-mau", "an-va"], ["bun", "nuoc", "nuoc-cong"], ["bun", "quen", "hoi-han"],
  ["xu-long", "khien", "giap-gai"], ["hat-xi", "ngap-lay", "dich-vp"], ["tang-luc", "ngu", "mong-du"], ["tang-luc", "hoi-mau", "bat-tu"],
  ["hat-xi", "tang-luc", "sam-set"], ["hai-mat", "doc", "hon-loan"], ["mong-du", "mo-dep", "vang-long"], ["giai-doc", "doc", "li-don"],
  ["nong-tinh", "sen", "ha-hoa"], ["hoa-ca", "nong-tinh", "ca-map"], ["chill", "ngu-dong", "thien-su"], ["an-va", "tang-luc", "doi-no"],
  ["doi-no", "mong-du", "giau-1p"], ["hoi", "moc-toc", "toc-bo-di"], ["nhot", "bun", "bay-tron"], ["ngua", "ngu", "ac-mong"],
  ["bat-tu", "hoi-han", "kiep-sau"], ["ot-cay", "nhot", "nuoc-lau"], ["dich-vp", "kinh-nghiem", "nghi-phep"],
];

// Cặp nguy hiểm: nổ lò như cũ (mất đồ bỏ vào, lò mất độ bền, ra 1 Bùn)
export const NGUY_HIEM = [["nong-tinh", "ot-cay"], ["sam-set", "nuoc"], ["hon-loan", "hon-loan"], ["giau-1p", "bun"], ["doc", "doc"]];

// 36 thuốc dị mới (mau = màu nước trong nồi + màu tạm)
export const THUOC_DI = {
  "ot-cay": "#e0402a", "nong-tinh": "#f07a20", "ngap-lay": "#b08ad8", "ca-sau": "#4a8ae0", "mang-ca": "#3ac0a0", ngua: "#c060c0",
  chill: "#a0d0f0", "hat-xi": "#c8d84a", "xu-long": "#5a7a3a", nhot: "#4a4ad0", "mo-dep": "#b090e0", "rau-lua": "#f08a30",
  "mo-hoi": "#e04a30", "giai-doc": "#7ac04a", hoi: "#f0c0a0", "hoa-ca": "#5a9ad8", "ngu-dong": "#8a80c8", "hai-mat": "#c05080",
  "an-va": "#c070d0", "nuoc-cong": "#7a6a3a", "giap-gai": "#7a4a5a", "dich-vp": "#7ac050", "mong-du": "#5a40a0", "bat-tu": "#f0c840",
  "li-don": "#8a8a8a", "ha-hoa": "#d04040", "ca-map": "#4a7ac0", "thien-su": "#d0b0e0", "doi-no": "#a08a6a", "giau-1p": "#f0c030",
  "toc-bo-di": "#9a60c0", "bay-tron": "#6ab0e0", "ac-mong": "#4a2a6a", "kiep-sau": "#c0c8e0", "nuoc-lau": "#c04020", "nghi-phep": "#60c0d0",
};

export const GIA_KIM = {
  // 10.2 (số nháp): giá thuốc mới = (giaGoc + nhanBan × tổng giá bán nguyên liệu gốc) × (1 + themTang × (số tầng − 1)), làm tròn.
  // Cách 10.1 (tổng × (2 + tầng)) ra rẻ quá (Ngáp Lây 6 xu, rẻ hơn Thuốc Cảm 3 lần); cách này bám giá 8 thuốc cũ (Cảm ≈ 18, Khiên ≈ 100).
  giaGoc: 10, nhanBan: 6, themTang: 0.25,
  giaToiThieu: 6,
  khachDi: 0.45, // 10.2: khách có thuốc dị (đã tìm ra) trong danh sách thì chừng này phần khách đòi thuốc dị
  donDi: 1, // 10.2: mỗi ngày tối đa chừng này đơn đặt trước là thuốc dị (khi đã tìm ra thuốc dị khách hay đòi)
  canNoiSat: 5, // thuốc cần từ chừng này nguyên liệu gốc (không tính Nước) phải có Nồi Sắt trở lên
  goiYPhut: 10, // gợi ý của Quạ miễn phí mỗi 10 phút thật
  goiYGia: 15, // hết lượt miễn phí thì 15 xu một lần
  khuayDep: 6, // chế lại: điểm khuấy từ chừng này (trúng giữa 4, trúng vùng 2) thì thêm 1 lọ
  soCauKhia: 20, // số câu Quạ khịa khi ghép bậy (gk.khia.1..n)
};

// 10.2: thuốc dị mỗi kiểu khách hay đòi (chỉ đòi khi đã tìm ra). Đơn đặt trước cũng bốc trong các thuốc này.
export const KHACH_DI = {
  "dan-lang": ["ngua", "hat-xi", "mang-ca", "ngap-lay", "ca-sau", "hoi", "toc-bo-di", "nuoc-lau"],
  linh: ["giap-gai", "bat-tu", "li-don", "mo-hoi", "xu-long", "bay-tron"],
  "quy-toc": ["hai-mat", "an-va", "doi-no", "giau-1p", "kiep-sau", "ac-mong", "nghi-phep", "thien-su"],
};

export const khoaCap = (a, b) => [a, b].sort().join("+");
export const KET_QUA = new Map(GHEP.map(([a, b, ra]) => [khoaCap(a, b), ra]));
export const LAM_TU = Object.fromEntries(GHEP.map(([a, b, ra]) => [ra, [a, b]]));
export const NO = new Set(NGUY_HIEM.map(([a, b]) => khoaCap(a, b)));
export const THU_TU_TIM = GHEP.map((g) => g[2]); // 50 thứ tìm được, theo thứ tự trong Sổ
export const THU_TU_DI = Object.keys(THUOC_DI);

// Nguyên liệu gốc của một thứ (lần theo cây xuống tới cây vườn; Nước và Bùn coi là gốc): { nam: 2, nuoc: 1 }
export function goc(id, dem = {}) {
  if (GOC.includes(id) || id === "bun" || !LAM_TU[id]) { dem[id] = (dem[id] || 0) + 1; return dem; }
  for (const x of LAM_TU[id]) goc(x, dem);
  return dem;
}
// Bùn là kết quả của Nấm + Nấm nhưng khi chế lại thì lấy Bùn có sẵn trong kho
export const gocCheLai = (id) => (id === "bun" ? { nam: 2 } : LAM_TU[id].reduce((d, x) => goc(x, d), {}));
// số tầng: ghép 2 thứ gốc = 1
export function tang(id) {
  if (GOC.includes(id) || !LAM_TU[id]) return 0;
  return 1 + Math.max(...LAM_TU[id].map(tang));
}
