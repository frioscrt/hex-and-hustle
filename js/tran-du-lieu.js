// Dữ liệu trận đánh (Đợt 2). Tên và số là BẢN NHÁP, Clair sửa thoải mái.
// Đơn vị: máu, công = điểm; nhip = giây giữa hai đòn; toc = ô mỗi giây; tam = số ô đánh xa tới.

// 5 hệ: Lửa thắng Mộc, Mộc thắng Nước, Nước thắng Lửa; Sáng và Tối khắc nhau.
export const KHAC = { lua: "moc", moc: "nuoc", nuoc: "lua" };
export function heSo(heDanh, heBi) {
  if (!heDanh || !heBi) return 1;
  if ((heDanh === "sang" && heBi === "toi") || (heDanh === "toi" && heBi === "sang")) return 1.5;
  if (KHAC[heDanh] === heBi) return 1.5;
  if (KHAC[heBi] === heDanh) return 0.7;
  return 1;
}

// Thuộc hạ. gia = điểm triệu hồi để đặt; cao = chiều cao vẽ trên sân (điểm ảnh khung 1536×864).
// bac: "san" (có sẵn) | "R" | "SR" | "SSR" (gọi ở banner, Đợt 3). vai: chan · xa · ho-tro · vung (đánh vùng: trúng mọi địch
// trong `tam` ô trước mặt, ở hàng mình và hai hàng kề).
// hinhTam: loại chưa có tờ hình thì mượn hình loại khác, nhuộm theo hệ bằng LOC_HE. Có tờ rồi thì xoá hinhTam.
// Hình 14 thuộc hạ mới: tờ N/O/P (15/12). Số của 14 thuộc hạ mới là BẢN NHÁP (Đợt 3 phiên 1).
export const QUAN = {
  bu: { bac: "san", he: "moc", vai: "chan", mau: 320, cong: 14, nhip: 1.2, gia: 2, cao: 128 },
  nhay: { bac: "san", he: "lua", vai: "xa", mau: 90, cong: 22, nhip: 1.6, gia: 3, cao: 96 },
  qua: { bac: "san", he: "toi", vai: "ho-tro", mau: 110, hoi: 20, nhip: 2.0, gia: 3, cao: 104 },
  // R
  "ma-choi": { bac: "R", he: "sang", vai: "ho-tro", mau: 100, hoi: 18, nhip: 1.8, gia: 3, cao: 100 },
  "nam-lun": { bac: "R", he: "moc", vai: "vung", mau: 120, cong: 11, nhip: 1.8, tam: 1.6, gia: 3, cao: 96 },
  "ech-suong": { bac: "R", he: "nuoc", vai: "chan", mau: 340, cong: 10, nhip: 1.4, gia: 2, cao: 112 },
  "doi-no": { bac: "R", he: "toi", vai: "xa", mau: 80, cong: 20, nhip: 1.5, gia: 3, cao: 96 },
  // SR
  "khong-dau": { bac: "SR", he: "lua", vai: "chan", mau: 460, cong: 18, nhip: 1.3, gia: 3, cao: 132 },
  "buon-ran": { bac: "SR", he: "moc", vai: "ho-tro", mau: 140, hoi: 26, nhip: 1.8, gia: 3, cao: 116 },
  "co-bang": { bac: "SR", he: "nuoc", vai: "xa", mau: 110, cong: 30, nhip: 1.6, gia: 4, cao: 120 },
  "chuong-gio": { bac: "SR", he: "nuoc", vai: "ho-tro", mau: 120, hoi: 30, nhip: 2.0, gia: 3, cao: 100 },
  "nen-thanh": { bac: "SR", he: "sang", vai: "vung", mau: 150, cong: 17, nhip: 1.8, tam: 1.6, gia: 4, cao: 120 },
  // SSR
  "hoang-hau-tro": { bac: "SSR", he: "lua", vai: "vung", mau: 220, cong: 30, nhip: 1.7, tam: 2.1, gia: 5, cao: 140 },
  "re-co-thu": { bac: "SSR", he: "moc", vai: "chan", mau: 800, cong: 22, nhip: 1.4, gia: 5, cao: 150 },
  "thuy-than": { bac: "SSR", he: "nuoc", vai: "ho-tro", mau: 200, hoi: 40, nhip: 2.0, gia: 5, cao: 130 },
  "thien-su": { bac: "SSR", he: "sang", vai: "ho-tro", mau: 180, hoi: 36, nhip: 1.8, gia: 5, cao: 136 },
  "bong-khong-ten": { bac: "SSR", he: "toi", vai: "xa", mau: 150, cong: 42, nhip: 1.5, gia: 5, cao: 130 },
  // Đợt 7: 12 thuộc hạ mới (tờ AE/AF/AG), số NHÁP. Lấp chỗ trống: Lửa hỗ trợ, Mộc đánh xa, Nước đánh vùng, Sáng chắn + đánh xa, Tối chắn + đánh vùng.
  "am-tra": { bac: "R", he: "lua", vai: "ho-tro", mau: 110, hoi: 14, nhip: 2.0, gia: 3, cao: 92 },
  "sau-but": { bac: "R", he: "moc", vai: "xa", mau: 85, cong: 18, nhip: 1.5, gia: 3, cao: 84 },
  "sua-den": { bac: "R", he: "nuoc", vai: "vung", mau: 115, cong: 10, nhip: 1.7, tam: 1.6, gia: 3, cao: 100 },
  "goi-om": { bac: "R", he: "sang", vai: "chan", mau: 300, cong: 9, nhip: 1.3, gia: 2, cao: 100 },
  "meo-den": { bac: "R", he: "toi", vai: "vung", mau: 110, cong: 12, nhip: 1.6, tam: 1.6, gia: 3, cao: 96 },
  "cung-thu": { bac: "SR", he: "moc", vai: "xa", mau: 110, cong: 25, nhip: 1.5, gia: 4, cao: 116 },
  "tien-ca": { bac: "SR", he: "nuoc", vai: "vung", mau: 160, cong: 16, nhip: 1.8, tam: 1.6, gia: 4, cao: 122 },
  "guong": { bac: "SR", he: "sang", vai: "xa", mau: 120, cong: 24, nhip: 1.6, gia: 4, cao: 118 },
  "bia-mo": { bac: "SR", he: "toi", vai: "chan", mau: 430, cong: 16, nhip: 1.4, gia: 3, cao: 118 },
  "rong-cam-do": { bac: "SSR", he: "lua", vai: "ho-tro", mau: 220, hoi: 32, nhip: 2.0, gia: 5, cao: 128 },
  "ba-dong": { bac: "SSR", he: "toi", vai: "vung", mau: 210, cong: 27, nhip: 1.7, tam: 2.1, gia: 5, cao: 134 },
  "ky-lan": { bac: "SSR", he: "sang", vai: "chan", mau: 760, cong: 21, nhip: 1.3, gia: 5, cao: 150 },
};
// Chiêu riêng của 14 thuộc hạ gọi được (Đợt 3 phiên 2). Số là BẢN NHÁP. Luật ở tran-may.js, mô tả ở chu.js (`chieu.*`, `chieu-mo.*`:
// chỗ {ten} trong mô tả lấy số ở đây, {ten%} đổi ra phần trăm).
//   ma-choi: hồi xong thì quét: gỡ sương chậm cho quân ô kề, quét bay đạn địch trong `quet` ô quanh mình
//   nam-lun: địch trúng bào tử dính độc `doc`/giây trong `giay` giây
//   ech-suong: máu dưới `duoi` thì ngủ bù `ngu` giây (không đánh), hồi `hoi` máu tối đa; `cho` giây mới ngủ lại được
//   doi-no: mỗi đồng xu trúng địch đòi được `xu` xu, tối đa `toiDa` xu mỗi trận (thắng hay thua đều giữ)
//   khong-dau: bị đánh gần thì phản lại `phan` sát thương của đòn đó
//   buon-ran: còn đứng trên sân thì thẻ thuộc hạ khác rẻ `giam` điểm (ít nhất 1 điểm, nhiều Buôn Rắn không cộng dồn)
//   co-bang: đạn băng làm địch đi và đánh chậm còn `cham` tốc độ trong `giay` giây
//   chuong-gio: hồi mọi quân bị thương ở 8 ô quanh (và chính mình), mỗi người `quanh` lượng hồi
//   nen-thanh: địch trúng giảng đạo thì "ăn năn", đánh còn `yeu` sát thương trong `giay` giây
//   hoang-hau-tro: địch trúng bị cháy `chay`/giây (hệ Lửa) trong `giay` giây
//   re-co-thu: đòn đánh lan sang địch ở hai hàng kề trước mặt (nửa sát thương) và trói chân chúng `troi` giây; tự hồi `tuHoi` máu/giây
//   thuy-than: hồi cả đội trên sân, mỗi người `caDoi` lượng hồi; người yếu nhất được đủ
//   thien-su: hồi cả đội `caDoi` lượng hồi, gỡ sương chậm; quân ta đầu tiên ngã được hồi sinh với `hoiSinh` máu (một lần mỗi Thiên Sứ)
//   bong-khong-ten: phù thủy dùng skill thì `tre` giây sau Bóng nhại lại skill đó, sức `nhai`, nhắm địch gần nhất ở hàng của Bóng
export const CHIEU = {
  "ma-choi": { quet: 1.5 },
  "nam-lun": { doc: 4, giay: 3 },
  "ech-suong": { duoi: 0.4, ngu: 3, hoi: 0.3, cho: 20 },
  "doi-no": { xu: 1, toiDa: 30 },
  "khong-dau": { phan: 0.3 },
  "buon-ran": { giam: 1 },
  "co-bang": { cham: 0.6, giay: 2 },
  "chuong-gio": { quanh: 0.6 },
  "nen-thanh": { yeu: 0.75, giay: 3 },
  "hoang-hau-tro": { chay: 6, giay: 3 },
  "re-co-thu": { troi: 1.5, tuHoi: 6 },
  "thuy-than": { caDoi: 0.4 },
  "thien-su": { caDoi: 0.5, hoiSinh: 0.5 },
  "bong-khong-ten": { nhai: 0.5, tre: 0.8 },
  // Đợt 7, 12 thuộc hạ mới (số nháp):
  //   am-tra: hồi xong thì phun hơi nóng: quân ô kề (cả người không mất máu) đánh mạnh thêm `luc` trong `giay` giây
  //   sau-but: địch trúng bút chì bị "ghi sổ" `giay` giây: ăn thêm `them` sát thương từ mọi nguồn
  //   sua-den: mỗi đòn chích điện, mỗi địch trúng có `te` phần bị tê (đứng im) `giay` giây
  //   goi-om: đỡ trọn một đòn (không mất máu); `cho` giây sau phồng lại, đỡ tiếp
  //   meo-den: địch đứng trong `tam` ô quanh Mèo (3 hàng) đánh trượt `truot` phần
  //   cung-thu: phù thủy còn từ `tren` máu trở lên thì bắn mạnh thêm `them`
  //   tien-ca: quẫy đuôi: địch trúng bị đẩy lùi `lui` ô (trùm không lùi)
  //   guong: đạn địch bay trúng Gương có `phan` phần bị phản lại (Gương không mất máu, đạn bay ngược về địch)
  //   bia-mo: ngã xuống thì để lại tấm bia chặn ô đó `giay` giây (địch phải đứng chờ)
  //   rong-cam-do: thắng trận Rồng còn sống thì thêm `xu` xu; quân ta đầu tiên ngã được chuộc lại với `chuoc` máu (một lần mỗi trận)
  //   ba-dong: địch trúng bị nguyền `giay` giây: được hồi máu chỉ còn `hoi` phần
  //   ky-lan: máu càng thấp giáp càng dày: sát thương nhận = 1 − `giam` × (phần máu đã mất)
  "am-tra": { luc: 0.15, giay: 3 },
  "sau-but": { them: 0.1, giay: 4 },
  "sua-den": { te: 0.2, giay: 0.6 },
  "goi-om": { cho: 10 },
  "meo-den": { tam: 2, truot: 0.1 },
  "cung-thu": { tren: 0.7, them: 0.3 },
  "tien-ca": { lui: 0.25 },
  "guong": { phan: 0.3 },
  "bia-mo": { giay: 5 },
  "rong-cam-do": { xu: 15, chuoc: 0.4 },
  "ba-dong": { hoi: 0.5, giay: 4 },
  "ky-lan": { giam: 0.5 },
};
// Đợt 7 phiên 1: NỘ + CHIÊU CUỐI. Số là BẢN NHÁP, Clair sửa thoải mái. Luật ở tran-may.js (tungCC), tên + câu thoại + mô tả ở chu.js
// (`cc.*`, `cc-noi.*`, `cc-mo.*`: chỗ {ten} trong mô tả lấy số ở đây, {ten%} đổi ra phần trăm).
//   NO: day = số giây tự đầy nộ khi đứng yên; danh = nộ thêm mỗi lần ra đòn/hồi máu; bi = nộ thêm mỗi lần trúng đòn (nộ đầy = 1);
//       sao = chiêu cuối mạnh thêm mỗi sao trên 1 sao; dung = giây dừng hình lúc hình nhân vật lướt ngang; bao = giây báo trước
//       khi thuộc hạ phía địch (thành bạn) tự tung chiêu; dichCong / dichHoi = sức chiêu cuối phía địch (gấp mấy lần đòn thường, phần máu hồi).
//   cong = gấp mấy lần sức đánh thường của chính nó; hoi = phần máu tối đa (hoặc gấp mấy lần lượng hồi với Chuông Gió); giay = giây kéo dài
//   bu: `giay` giây chỉ nhận `giam` sát thương; kéo địch ở hai hàng kề, trong `keo` ô trước mặt, về hàng mình
//   nhay: `so` cầu lửa bay dọc hàng, xuyên qua địch, mỗi quả `cong`
//   qua: hồi cả đội `hoi` máu tối đa, đánh/hồi nhanh thêm `nhanh` trong `giay` giây
//   ma-choi: hàng mình và hai hàng kề: đẩy địch lùi `lui` ô, quét hết đạn địch; gỡ hiệu ứng xấu cả đội
//   nam-lun: mây bào tử 3×3 chỗ đông địch nhất: độc `doc`/giây + chậm còn `cham` trong `giay` giây
//   ech-suong: ngủ `ngu` giây không chết được, hồi đầy máu; dậy ngáp đẩy địch trước mặt lùi `lui` ô
//   doi-no: túi tiền rơi vào địch còn nhiều máu nhất: sát thương `phan` máu tối đa của nó + `cong`; rơi thêm `xu` xu
//   khong-dau: cúi chào `cui` giây không chết được, rồi chém mọi địch trong `tam` ô trước mặt ở hàng mình, `cong`
//   buon-ran: +`diem` điểm triệu hồi ngay, mọi thẻ rẻ thêm `giam` điểm trong `giay` giây
//   co-bang: đóng băng mọi địch trong hàng `giay` giây (đứng im, không đánh) + `cong`
//   chuong-gio: mọi địch trên sân đánh trượt `giay` giây; quân ta ở 8 ô quanh hồi `hoi` lần lượng hồi
//   nen-thanh: cột sáng phủ 3 hàng: `cong` + địch ăn năn đi lùi `lui` giây
//   hoang-hau-tro: mưa than 3 hàng × `cot` cột chỗ đông địch nhất: `cong` + cháy `chay`/giây trong `giay` giây
//   re-co-thu: rễ trói mọi địch trên sân `giay` giây; tự có khiên `khien` máu tối đa trong `khienGiay` giây
//   thuy-than: hồi đầy cả đội, xô mọi địch lùi `lui` ô
//   thien-su: hồi sinh mọi quân ta đã ngã với `hoiSinh` máu (một lần mỗi trận); chưa ai ngã thì hồi cả đội `hoi` máu tối đa
//   bong-khong-ten: bóng tối phủ sân `giay` giây: địch đứng im; quân ta đánh trúng thì hút `hut` sát thương thành máu
// Đợt 7 phiên 2 (số nháp):
// CONG_HUONG: trên sân có `can[0]` / `can[1]` loại thuộc hạ khác nhau cùng hệ (còn sống) thì cả đội được bậc 1 / bậc 2:
//   lua: + công; moc: đòn thường trúng làm địch dính độc x/giây trong `docGiay` giây; nuoc: + máu tối đa;
//   sang: mỗi quân được một khiên = x máu tối đa (một lần, giữ tới khi vỡ); toi: đòn thường hút x sát thương, hồi cho quân yếu nhất
export const CONG_HUONG = { can: [2, 3], lua: [0.1, 0.2], moc: [3, 6], nuoc: [0.15, 0.3], sang: [0.15, 0.3], toi: [0.08, 0.16], docGiay: 3 };
// PHA: tung chiêu cuối trúng địch đang báo đòn thì "Phá!": huỷ đòn đang báo + choáng `choang` giây
// COMBO: chiêu cuối tung trong `giay` giây (giờ trận) sau chiêu trước thì Combo: mỗi bậc chiêu mạnh thêm `them`, tối đa x`toiDa`
export const PHA = { choang: 2 };
export const COMBO = { giay: 2, them: 0.2, toiDa: 5 };
export const NO = { day: 12, danh: 0.04, bi: 0.03, sao: 0.15, dung: 1.0, bao: 1, dichCong: 3, dichHoi: 0.3 };
export const CHIEU_CUOI = {
  bu: { giay: 4, giam: 0.4, keo: 3 },
  nhay: { so: 5, cong: 1.6 },
  qua: { hoi: 0.3, nhanh: 0.2, giay: 5 },
  "ma-choi": { lui: 1 },
  "nam-lun": { doc: 10, cham: 0.5, giay: 5 },
  "ech-suong": { ngu: 3, lui: 1 },
  "doi-no": { phan: 0.08, cong: 2, xu: 5 },
  "khong-dau": { cui: 1, tam: 3, cong: 4 },
  "buon-ran": { diem: 3, giam: 2, giay: 6 },
  "co-bang": { giay: 3, cong: 1 },
  "chuong-gio": { giay: 2, hoi: 2 },
  "nen-thanh": { cong: 3, lui: 1.5 },
  "hoang-hau-tro": { cot: 4, cong: 4, chay: 10, giay: 4 },
  "re-co-thu": { giay: 2.5, khien: 0.3, khienGiay: 6 },
  "thuy-than": { lui: 1 },
  "thien-su": { hoiSinh: 0.4, hoi: 0.25 },
  "bong-khong-ten": { giay: 3, hut: 0.3 },
  // Đợt 7, 12 thuộc hạ mới (số nháp):
  //   am-tra "Sôi Máu": quân ta cả hàng mình đánh mạnh thêm `luc` trong `giay` giây
  //   sau-but "Gạch Tên": địch còn ít máu nhất (theo phần) trong hàng: dưới `duoi` máu thì bị gạch luôn (trùm thì ăn `cong`), không thì ăn `cong` + ghi sổ
  //   sua-den "Mất Điện": ô 3×3 đông địch nhất: `cong` + choáng `giay` giây
  //   goi-om "Ôm Chặt": ôm địch còn nhiều máu nhất trên sân, nó đứng im `giay` giây
  //   meo-den "Đi Ngang Qua": mọi địch trong hàng mình vấp (`cong`) và đánh trượt hết `giay` giây
  //   cung-thu "Cắn Hạt": mưa vỏ hạt cả sân, mỗi địch ăn `cong`
  //   tien-ca "Sóng Thần Mini": sóng quét 3 hàng: `cong` + đẩy lùi `lui` ô
  //   guong "Ai Đẹp Nhất": loé sáng, mọi địch trên sân chói mắt đứng im `giay` giây + `cong`
  //   bia-mo "Đặt Trước Chỗ": khắc tên địch còn nhiều máu nhất: mất `phan` máu tối đa (trùm `phanTrum`)
  //   rong-cam-do "Thanh Lý": ném đống đồ xuống ô 3×3 đông địch nhất: `cong` lần lượng hồi của Rồng, rơi thêm `xu` xu
  //   ba-dong "Gọi Hồn": quân ta đã ngã hiện hồn đánh tiếp `giay` giây (không chết được); chưa ai ngã thì hồn ma cào 3 hàng trước mặt `cong`
  //   ky-lan "Tăng Ca Thần Thánh": Kỳ Lân không chết được `giay` giây, cả đội đánh nhanh thêm `nhanh`
  "am-tra": { luc: 0.4, giay: 5 },
  "sau-but": { duoi: 0.15, cong: 4 },
  "sua-den": { cong: 2, giay: 1.5 },
  "goi-om": { giay: 4 },
  "meo-den": { cong: 1.5, giay: 3 },
  "cung-thu": { cong: 2.5 },
  "tien-ca": { cong: 2.5, lui: 2 },
  "guong": { cong: 1.5, giay: 2 },
  "bia-mo": { phan: 0.2, phanTrum: 0.06 },
  "rong-cam-do": { cong: 3, xu: 8 },
  "ba-dong": { giay: 5, cong: 3 },
  "ky-lan": { giay: 4, nhanh: 0.3 },
};
// đạn riêng của quân đánh xa (vẽ ở cảnh Sân trận)
export const DAN_QUAN = { nhay: "cau-lua", "doi-no": "xu", "co-bang": "bang", "bong-khong-ten": "trang-khuyet", "sau-but": "but-chi", "cung-thu": "hat", guong: "tia-sang" };
export const THU_TU_QUAN = Object.keys(QUAN);
export const QUAN_SAN = THU_TU_QUAN.filter((l) => QUAN[l].bac === "san");
export const hinhQuan = (l) => QUAN[l].hinhTam || l;
// nhuộm hình tạm của thuộc hạ theo hệ (bộ lọc canvas / CSS)
export const LOC_HE = {
  lua: "saturate(1.4) hue-rotate(-20deg) brightness(1.05)",
  moc: "hue-rotate(75deg) saturate(1.1)",
  nuoc: "hue-rotate(185deg) saturate(1.1)",
  sang: "sepia(0.7) saturate(1.6) brightness(1.35)",
  toi: "brightness(0.6) saturate(1.5) hue-rotate(240deg)",
};
export const locQuan = (l) => (QUAN[l].hinhTam ? LOC_HE[QUAN[l].he] : "none");

// Quân Hội Pháp Sư. he: null = mỗi con bốc ngẫu nhiên Lửa/Mộc/Nước (vùng 1 "trộn").
export const DICH = {
  "tap-su": { he: null, mau: 60, cong: 9, nhip: 1.2, toc: 0.4, cao: 112 },
  "nem-sach": { he: "nuoc", mau: 50, cong: 11, nhip: 2.0, toc: 0.35, tam: 3, cao: 108 },
  "dan-quan": { he: "lua", mau: 170, cong: 12, nhip: 1.4, toc: 0.28, cao: 112 },
  "truong-lang": { he: "moc", mau: 1600, cong: 40, nhip: 2.2, toc: 0.16, cao: 190, trum: true, donTo: { kieu: "cot", nhip: 11, bao: 1.6, cong: 35, ve: "bao-tu" } },
  // Vùng 2, Đầm Sương Mù (hệ Nước), hình ở tờ J. Loại nào chưa có tờ thì thêm hinhTam: "<loại có hình>" để mượn hình, nhuộm bằng LOC_TAM.
  //   cham: đạn sương làm quân ta đánh chậm (nhip x cham trong chamGiay giây) · hoi: hồi máu cho địch gần nhất đang mất máu (tam ô)
  //   song: trùm dâng sóng, đánh cả hàng quân trước mặt (nửa sát thương cho quân đứng sau)
  "khien-sen": { he: "nuoc", mau: 300, cong: 13, nhip: 1.5, toc: 0.24, cao: 116 },
  "phap-su-suong": { he: "nuoc", mau: 70, cong: 12, nhip: 2.2, toc: 0.32, tam: 3, cham: 1.6, chamGiay: 3, cao: 112 },
  "y-si-dia": { he: "nuoc", mau: 110, cong: 6, nhip: 1.4, toc: 0.3, hoi: 28, hoiNhip: 3, hoiTam: 2, cao: 108 },
  "dam-truong": { he: "nuoc", mau: 2000, cong: 40, nhip: 2.4, toc: 0.14, cao: 210, trum: true, song: true, donTo: { kieu: "hang", nhip: 11, bao: 1.6, cong: 38, ve: "song" } },
  // Vùng 3, Rừng Gai Đen (hệ Mộc), Đợt 4 phiên 1, hình ở tờ S. Loại nào chưa có tờ thì thêm hinhTam + locTam (bộ lọc nhuộm riêng).
  //   gai: thuộc hạ đánh gần trúng nó thì bị gai đâm lại (phần sát thương của đòn đó)
  //   docDan/docGiay: tên tẩm độc, quân ta trúng mất docDan máu mỗi giây trong docGiay giây
  //   noChet: chết thì nổ bào tử, quân ta trong `tam` ô dính độc `doc`/giây trong `giay` giây
  //   gaiDam: trùm cứ `nhip` giây cho gai trồi lên ở cột quân ta đông nhất; báo trước `bao` giây; trúng mọi quân ở cột đó `cong` sát thương
  "linh-gai": { he: "moc", mau: 380, cong: 15, nhip: 1.5, toc: 0.24, cao: 118, gai: 0.25 },
  "cung-doc": { he: "moc", mau: 85, cong: 12, nhip: 2.0, toc: 0.32, tam: 3, docDan: 5, docGiay: 4, cao: 112 },
  "thay-bao-tu": { he: "moc", mau: 140, cong: 10, nhip: 1.6, toc: 0.28, cao: 110, noChet: { doc: 8, giay: 4, tam: 1.6 } },
  "lam-chu": { he: "moc", mau: 2600, cong: 45, nhip: 2.4, toc: 0.14, cao: 210, trum: true, gaiDam: { nhip: 10, bao: 1.6, cong: 40 } },
  // Vùng 4, Mỏ Than Đỏ (hệ Lửa), Đợt 4 phiên 2, hình ở tờ U. Số là BẢN NHÁP.
  //   noiDien: máu dưới `duoi` thì nổi điên: công x`cong`, nhịp đánh x`nhip` (nhanh hơn)
  //   bom: chạm quân ta (hay tới phù thủy) là nổ: người trước mặt mất `cong`, quân ở 8 ô quanh mất nửa; nổ xong thì chết.
  //        Bị hạ trước khi chạm thì không nổ trúng ai.
  //   chayDan/chayGiay: than cháy, quân ta trúng bị cháy chayDan máu mỗi giây (hệ Lửa) trong chayGiay giây
  //   dungNham: trùm cứ `nhip` giây đổ dung nham lên hàng quân ta đông nhất (3 cột của ta); báo trước `bao` giây;
  //        dung nham nằm đó `giay` giây, quân đứng trên mất `cong` máu mỗi giây (hệ Lửa)
  //   vang: hiệu ứng khi trùm đập văng sang ô trên dưới (mặc định bụi bào tử)
  "linh-lo-ren": { he: "lua", mau: 420, cong: 16, nhip: 1.5, toc: 0.24, cao: 120, noiDien: { duoi: 0.5, cong: 1.6, nhip: 0.7 } },
  "tho-mo-bom": { he: "lua", mau: 70, cong: 0, nhip: 1, toc: 0.55, cao: 108, bom: { cong: 70 } },
  "phap-su-than": { he: "lua", mau: 90, cong: 13, nhip: 2.1, toc: 0.3, tam: 3, chayDan: 6, chayGiay: 3, cao: 112 },
  "quan-doc": { he: "lua", mau: 3000, cong: 48, nhip: 2.4, toc: 0.14, cao: 215, trum: true, vang: "lua-vang", dungNham: { nhip: 12, bao: 1.6, giay: 4, cong: 14 } },
  // Vùng 5, Cảng Băng Trôi (hệ Nước mạnh), Đợt 4 phiên 3, hình ở tờ W. Số là BẢN NHÁP.
  //   bangPhan: quân ta đánh gần nó (chắn, đánh vùng) thì bị đóng băng `giay` giây (đứng im, không đánh);
  //        tan băng xong được miễn `mien` giây mới bị đóng lại
  //   xuyen: lao bay xuyên, trúng tối đa `xuyen` quân ta trong hàng (người sau mất `sau` phần sát thương)
  //   baoTuyet: mỗi đòn là một cơn bão tuyết: mọi quân ta ở hàng nó và hai hàng kề, cách nó ≤ tam ô, mất `cong`
  //        và đánh chậm x`cham` trong `giay` giây (như sương vùng 2)
  //   dongHang: trùm cứ `nhip` giây đóng băng hàng quân ta đông nhất (3 cột của ta); báo trước `bao` giây;
  //        trúng thì mất `cong` máu và đứng im `giay` giây
  "thuy-binh-bang": { he: "nuoc", mau: 480, cong: 17, nhip: 1.6, toc: 0.22, cao: 120, bangPhan: { giay: 1.5, mien: 2.5 } },
  "linh-lao-moc": { he: "nuoc", mau: 105, cong: 18, nhip: 2.4, toc: 0.3, tam: 3, xuyen: 2, sau: 0.7, cao: 110 },
  "phap-su-bao-tuyet": { he: "nuoc", mau: 120, cong: 8, nhip: 2.8, toc: 0.28, tam: 2.5, baoTuyet: { cham: 1.5, giay: 3 }, cao: 108 },
  "do-doc-floe": { he: "nuoc", mau: 3200, cong: 50, nhip: 2.4, toc: 0.14, cao: 220, trum: true, vang: "bang-vang", dongHang: { nhip: 12, bao: 1.6, giay: 3, cong: 30 } },
  // Vùng 6, Thủ Đô Hội Pháp Sư (cả 5 hệ), Đợt 4 phiên 4, hình ở tờ Y. Số là BẢN NHÁP.
  //   khienBan: cứ `nhip` giây phủ khiên `khien` điểm lên mình và đồng bọn ở hàng mình + hai hàng kề, cách ≤ `tam` ô; khiên tan sau `giay` giây
  //   hutDan: đạn nguyền, trúng quân ta thì người bắn hồi lại `hutDan` phần sát thương đã gây
  //   doiHe: mỗi phát bắn xong thì đổi sang hệ kế trong vòng (hệ đang mang = hệ của phát bắn và hệ khi bị đánh)
  //   goiTapSu: đứng trên sân thì cứ `nhip` giây gọi `so` Tập Sự ra trước mặt (hàng trên và dưới mình), tối đa `toiDa` con
  //   giaiDoan: trùm cuối. Máu xuống dưới `duoi` thì quỳ `quy` giây (không ăn đòn, gỡ hết hiệu ứng xấu), đứng dậy đổi sang hệ `he2`,
  //        đánh và thi phép nhanh hơn (nhịp x`nhip2`). Một đòn to không đánh lọt qua mốc này được.
  //   nguHanh: trùm cuối thi phép theo vòng Lửa → Mộc → Nước, cứ `nhip` giây (giai đoạn 2: `nhip2`), báo trước `bao` giây:
  //        Lửa = dung nham hàng quân ta đông nhất (như vùng 4), Mộc = gai cột đông nhất (vùng 3), Nước = đóng băng hàng đông nhất (vùng 5)
  "hiep-si": { he: "sang", mau: 520, cong: 16, nhip: 1.6, toc: 0.22, cao: 124, khienBan: { nhip: 8, khien: 70, giay: 4, tam: 1.6 } },
  "tin-do-dem": { he: "toi", mau: 115, cong: 17, nhip: 2.2, toc: 0.3, tam: 3, hutDan: 0.6, cao: 112 },
  "lang-kinh": { he: "lua", mau: 120, cong: 21, nhip: 2.2, toc: 0.3, tam: 3, doiHe: ["lua", "moc", "nuoc"], cao: 110 },
  "truong-lao": { he: null, mau: 260, cong: 14, nhip: 2.6, toc: 0.2, tam: 3, goiTapSu: { nhip: 9, so: 2, toiDa: 6 }, cao: 118 },
  "solenne": { he: "sang", mau: 4400, cong: 52, nhip: 2.4, toc: 0.13, cao: 250, trum: true, vang: "ngu-sac-vang",
    giaiDoan: { duoi: 0.5, quy: 2.5, he2: "toi", nhip2: 0.75 },
    nguHanh: { nhip: 11, nhip2: 8, bao: 1.6, lua: { giay: 4, cong: 14 }, moc: { cong: 40 }, nuoc: { giay: 3, cong: 30 } } },
};
// cách nhuộm hình tạm (bộ lọc canvas), chỉ dùng khi còn hinhTam; loại nào có locTam riêng thì dùng cái đó
export const LOC_TAM = "hue-rotate(150deg) saturate(0.8) brightness(0.95)";
export const locDich = (l) => (DICH[l].hinhTam ? DICH[l].locTam || LOC_TAM : "none");

// Phù thủy đứng mép trái sân: hết máu là thua. Tự bắn phép vào địch gần nhất.
export const PT_TRAN = { mau: 300, cong: 18, nhip: 1.8 };

// Điểm triệu hồi: có sẵn lúc xếp quân, hồi dần trong trận. Thẻ quân đặt giữa trận thì chờ hồi.
export const DIEM = { dau: 8, hoi: 2.5, toiDa: 12, choThe: 4, toiDaQuan: 6 };
// Đội hình: số loại thuộc hạ mang vào trận (thẻ trên dải trời).
export const DOI_HINH = 5;
// Giới hạn giờ một trận (giây, tính từ lúc bấm Bắt đầu): hết giờ mà còn địch thì thua. Số nháp.
export const GIO_TRAN = { thuong: 180, trum: 240 };

// Vùng 1, Làng Rêm Mốc: 4 trận nhỏ + 1 trận trùm, mở lần lượt.
// dot = các đợt địch: sau = giây chờ từ khi đợt trước bắt đầu ra; ds = [loại, số con]; cach = giây giữa hai con.
// thuong: xu, da (Đá Linh Hồn, chỉ lần thắng đầu), quy (số nguyên liệu Quý, chỉ lần thắng đầu). Đánh lại: nửa số xu.
export const VUNG_TRAN = {
  "vung-1": {
    nen: "tran",
    tran: [
      { id: "cong-lang", dot: [{ sau: 3, ds: [["tap-su", 3]], cach: 4 }, { sau: 16, ds: [["tap-su", 3]], cach: 3 }], thuong: { xu: 30, da: 10, quy: 1 } },
      { id: "cho-moc", dot: [{ sau: 3, ds: [["tap-su", 3]], cach: 3.5 }, { sau: 14, ds: [["nem-sach", 2], ["tap-su", 3]], cach: 3 }], thuong: { xu: 40, da: 10, quy: 1 } },
      { id: "coi-xay", dot: [{ sau: 3, ds: [["tap-su", 3], ["nem-sach", 1]], cach: 3 }, { sau: 16, ds: [["dan-quan", 2], ["tap-su", 2]], cach: 3 }, { sau: 16, ds: [["nem-sach", 2], ["dan-quan", 1], ["tap-su", 2]], cach: 2.5 }], thuong: { xu: 50, da: 10, quy: 1 } },
      { id: "kho-thoc", dot: [{ sau: 3, ds: [["tap-su", 4], ["nem-sach", 2]], cach: 2.5 }, { sau: 16, ds: [["dan-quan", 2], ["nem-sach", 2]], cach: 2.5 }, { sau: 18, ds: [["tap-su", 4], ["dan-quan", 2], ["nem-sach", 2]], cach: 2 }], thuong: { xu: 70, da: 20, quy: 2 } },
      { id: "toa-thi-chinh", trum: true, dot: [{ sau: 3, ds: [["tap-su", 4], ["nem-sach", 2]], cach: 2.5 }, { sau: 16, ds: [["dan-quan", 2], ["tap-su", 3]], cach: 2.5 }, { sau: 16, ds: [["truong-lang", 1], ["dan-quan", 2], ["tap-su", 3], ["nem-sach", 2]], cach: 3 }], thuong: { xu: 150, da: 50, quy: 3 } },
    ],
  },
  // Vùng 2, Đầm Sương Mù: toàn quân hệ Nước (Bù Bì hệ Mộc khắc, Nháy hệ Lửa bị khắc). quy = nguyên liệu Quý rơi ở vùng này.
  "vung-2": {
    nen: "tran-dam",
    quy: ["rong", "rong", "nam"],
    tran: [
      { id: "ben-say", dot: [{ sau: 3, ds: [["khien-sen", 2], ["nem-sach", 2]], cach: 3.5 }, { sau: 16, ds: [["khien-sen", 2], ["phap-su-suong", 2]], cach: 3 }], thuong: { xu: 80, da: 20, quy: 1 } },
      { id: "cau-van", dot: [{ sau: 3, ds: [["khien-sen", 2], ["phap-su-suong", 2]], cach: 3 }, { sau: 16, ds: [["khien-sen", 2], ["y-si-dia", 1], ["nem-sach", 2]], cach: 3 }], thuong: { xu: 95, da: 20, quy: 1 } },
      { id: "bai-dia", dot: [{ sau: 3, ds: [["khien-sen", 2], ["y-si-dia", 1], ["phap-su-suong", 1]], cach: 3 }, { sau: 16, ds: [["khien-sen", 3], ["y-si-dia", 2]], cach: 3 }, { sau: 16, ds: [["phap-su-suong", 3], ["khien-sen", 2]], cach: 2.5 }], thuong: { xu: 110, da: 25, quy: 1 } },
      { id: "choi-san", dot: [{ sau: 3, ds: [["khien-sen", 3], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 16, ds: [["khien-sen", 2], ["y-si-dia", 2], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 18, ds: [["khien-sen", 4], ["y-si-dia", 1], ["phap-su-suong", 3]], cach: 2 }], thuong: { xu: 140, da: 30, quy: 2 } },
      { id: "don-suong", trum: true, dot: [{ sau: 3, ds: [["khien-sen", 3], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 16, ds: [["khien-sen", 2], ["y-si-dia", 2], ["phap-su-suong", 2]], cach: 2.5 }, { sau: 18, ds: [["dam-truong", 1], ["khien-sen", 3], ["y-si-dia", 2], ["phap-su-suong", 2]], cach: 3 }], thuong: { xu: 300, da: 80, quy: 3 } },
    ],
  },
  // Vùng 3, Rừng Gai Đen: toàn quân hệ Mộc (Lửa khắc). Nền tờ T. (Vùng chưa có cảnh thì mượn cảnh khác + locNen để nhuộm.)
  "vung-3": {
    nen: "tran-rung",
    quy: ["gai", "gai", "nam"],
    tran: [
      { id: "bia-rung", dot: [{ sau: 3, ds: [["linh-gai", 2], ["tap-su", 2]], cach: 3.5 }, { sau: 16, ds: [["linh-gai", 2], ["cung-doc", 2]], cach: 3 }], thuong: { xu: 120, da: 25, quy: 1 } },
      { id: "loi-day-leo", dot: [{ sau: 3, ds: [["linh-gai", 2], ["cung-doc", 2]], cach: 3 }, { sau: 16, ds: [["thay-bao-tu", 2], ["linh-gai", 2], ["cung-doc", 1]], cach: 3 }], thuong: { xu: 140, da: 25, quy: 1 } },
      { id: "hang-nam", dot: [{ sau: 3, ds: [["thay-bao-tu", 3], ["linh-gai", 1]], cach: 3 }, { sau: 16, ds: [["linh-gai", 3], ["cung-doc", 2]], cach: 3 }, { sau: 16, ds: [["thay-bao-tu", 3], ["cung-doc", 2], ["linh-gai", 1]], cach: 2.5 }], thuong: { xu: 160, da: 30, quy: 1 } },
      { id: "choi-kiem-lam", dot: [{ sau: 3, ds: [["linh-gai", 3], ["cung-doc", 2]], cach: 2.5 }, { sau: 16, ds: [["thay-bao-tu", 2], ["linh-gai", 2], ["cung-doc", 2]], cach: 2.5 }, { sau: 18, ds: [["linh-gai", 4], ["thay-bao-tu", 2], ["cung-doc", 3]], cach: 2 }], thuong: { xu: 200, da: 35, quy: 2 } },
      { id: "den-gai", trum: true, dot: [{ sau: 3, ds: [["linh-gai", 3], ["cung-doc", 2]], cach: 2.5 }, { sau: 16, ds: [["thay-bao-tu", 2], ["linh-gai", 2], ["cung-doc", 2]], cach: 2.5 }, { sau: 18, ds: [["lam-chu", 1], ["linh-gai", 3], ["thay-bao-tu", 2], ["cung-doc", 2]], cach: 3 }], thuong: { xu: 420, da: 100, quy: 3 } },
    ],
  },
  // Vùng 4, Mỏ Than Đỏ: toàn quân hệ Lửa (Nước khắc). Nền tờ V.
  "vung-4": {
    nen: "tran-mo",
    quy: ["ot", "ot", "nam"],
    tran: [
      { id: "cua-mo", dot: [{ sau: 3, ds: [["linh-lo-ren", 2], ["dan-quan", 2]], cach: 3.5 }, { sau: 16, ds: [["linh-lo-ren", 2], ["tho-mo-bom", 2]], cach: 3 }], thuong: { xu: 160, da: 30, quy: 1 } },
      { id: "duong-ray", dot: [{ sau: 3, ds: [["linh-lo-ren", 2], ["phap-su-than", 2]], cach: 3 }, { sau: 16, ds: [["tho-mo-bom", 3], ["linh-lo-ren", 2]], cach: 2.5 }], thuong: { xu: 180, da: 30, quy: 1 } },
      { id: "kho-thuoc-no", dot: [{ sau: 3, ds: [["tho-mo-bom", 4], ["linh-lo-ren", 1]], cach: 2.5 }, { sau: 16, ds: [["linh-lo-ren", 3], ["phap-su-than", 2]], cach: 3 }, { sau: 16, ds: [["tho-mo-bom", 3], ["phap-su-than", 2], ["linh-lo-ren", 1]], cach: 2.5 }], thuong: { xu: 200, da: 35, quy: 1 } },
      { id: "lo-luyen", dot: [{ sau: 3, ds: [["linh-lo-ren", 3], ["phap-su-than", 2]], cach: 2.5 }, { sau: 16, ds: [["tho-mo-bom", 3], ["linh-lo-ren", 2], ["phap-su-than", 2]], cach: 2.5 }, { sau: 18, ds: [["linh-lo-ren", 3], ["tho-mo-bom", 2], ["phap-su-than", 3]], cach: 2 }], thuong: { xu: 250, da: 40, quy: 2 } },
      { id: "van-phong", trum: true, dot: [{ sau: 3, ds: [["linh-lo-ren", 3], ["phap-su-than", 2]], cach: 2.5 }, { sau: 16, ds: [["tho-mo-bom", 3], ["linh-lo-ren", 2], ["phap-su-than", 2]], cach: 2.5 }, { sau: 18, ds: [["quan-doc", 1], ["linh-lo-ren", 3], ["tho-mo-bom", 2], ["phap-su-than", 2]], cach: 3 }], thuong: { xu: 520, da: 120, quy: 3 } },
    ],
  },
  // Vùng 5, Cảng Băng Trôi: toàn quân hệ Nước (Mộc khắc). Nền tờ X.
  "vung-5": {
    nen: "tran-cang",
    quy: ["sen", "sen", "rong"],
    tran: [
      { id: "ben-tau", dot: [{ sau: 3, ds: [["thuy-binh-bang", 2], ["nem-sach", 2]], cach: 3.5 }, { sau: 16, ds: [["thuy-binh-bang", 2], ["linh-lao-moc", 2]], cach: 3 }], thuong: { xu: 200, da: 40, quy: 1 } },
      { id: "kho-ca", dot: [{ sau: 3, ds: [["thuy-binh-bang", 2], ["phap-su-bao-tuyet", 2]], cach: 3 }, { sau: 16, ds: [["linh-lao-moc", 3], ["thuy-binh-bang", 2]], cach: 2.5 }], thuong: { xu: 220, da: 40, quy: 1 } },
      { id: "hai-dang", dot: [{ sau: 3, ds: [["linh-lao-moc", 3], ["thuy-binh-bang", 1]], cach: 2.5 }, { sau: 16, ds: [["thuy-binh-bang", 3], ["phap-su-bao-tuyet", 2]], cach: 3 }, { sau: 16, ds: [["linh-lao-moc", 2], ["phap-su-bao-tuyet", 2], ["thuy-binh-bang", 1]], cach: 2.5 }], thuong: { xu: 240, da: 45, quy: 1 } },
      { id: "xuong-tau", dot: [{ sau: 3, ds: [["thuy-binh-bang", 3], ["phap-su-bao-tuyet", 2]], cach: 2.5 }, { sau: 16, ds: [["linh-lao-moc", 3], ["thuy-binh-bang", 2], ["phap-su-bao-tuyet", 2]], cach: 2.5 }, { sau: 18, ds: [["thuy-binh-bang", 2], ["linh-lao-moc", 2], ["phap-su-bao-tuyet", 2]], cach: 2.5 }], thuong: { xu: 300, da: 50, quy: 2 } },
      { id: "soai-ham", trum: true, dot: [{ sau: 3, ds: [["thuy-binh-bang", 3], ["phap-su-bao-tuyet", 2]], cach: 2.5 }, { sau: 16, ds: [["linh-lao-moc", 3], ["thuy-binh-bang", 2], ["phap-su-bao-tuyet", 2]], cach: 2.5 }, { sau: 18, ds: [["do-doc-floe", 1], ["thuy-binh-bang", 3], ["linh-lao-moc", 1], ["phap-su-bao-tuyet", 2]], cach: 3 }], thuong: { xu: 650, da: 150, quy: 3 } },
    ],
  },
  // Vùng 6, Thủ Đô Hội Pháp Sư: đủ 5 hệ (Sáng, Tối, Lăng Kính đổi hệ, Trưởng Lão trộn). Nền tờ Z. Trùm cuối Solenne 2 giai đoạn.
  "vung-6": {
    nen: "tran-thu-do",
    quy: ["sen", "ot", "gai", "rong", "nam", "co"],
    tran: [
      { id: "cong-thanh", dot: [{ sau: 3, ds: [["hiep-si", 2], ["tap-su", 3]], cach: 3 }, { sau: 16, ds: [["hiep-si", 2], ["tin-do-dem", 2]], cach: 3 }], thuong: { xu: 250, da: 50, quy: 1 } },
      { id: "dai-lo", dot: [{ sau: 3, ds: [["hiep-si", 2], ["lang-kinh", 2]], cach: 3 }, { sau: 16, ds: [["tin-do-dem", 2], ["lang-kinh", 1], ["hiep-si", 2]], cach: 2.5 }], thuong: { xu: 270, da: 50, quy: 1 } },
      { id: "thu-vien", dot: [{ sau: 3, ds: [["truong-lao", 1], ["hiep-si", 2]], cach: 3 }, { sau: 16, ds: [["lang-kinh", 2], ["tin-do-dem", 2], ["hiep-si", 1]], cach: 2.5 }, { sau: 16, ds: [["truong-lao", 1], ["hiep-si", 2], ["tin-do-dem", 1]], cach: 2.5 }], thuong: { xu: 300, da: 55, quy: 1 } },
      { id: "hoi-truong", dot: [{ sau: 3, ds: [["hiep-si", 3], ["lang-kinh", 2]], cach: 2.5 }, { sau: 16, ds: [["truong-lao", 1], ["tin-do-dem", 2], ["hiep-si", 2]], cach: 2.5 }, { sau: 18, ds: [["hiep-si", 2], ["lang-kinh", 2], ["tin-do-dem", 2], ["truong-lao", 1]], cach: 2.5 }], thuong: { xu: 360, da: 60, quy: 2 } },
      { id: "thap-solenne", trum: true, dot: [{ sau: 3, ds: [["hiep-si", 3], ["tin-do-dem", 2]], cach: 2.5 }, { sau: 16, ds: [["lang-kinh", 2], ["truong-lao", 1], ["hiep-si", 2]], cach: 2.5 }, { sau: 18, ds: [["solenne", 1], ["hiep-si", 2], ["tin-do-dem", 2], ["lang-kinh", 1]], cach: 3 }], thuong: { xu: 900, da: 200, quy: 4 } },
    ],
  },
};

// Thuốc ném trong trận (Đợt 2 phiên 2). Mang tối đa 3 loại, mỗi loại tối đa `moiLoai` lọ; ném lọ nào thì trừ lọ đó trong túi
// (thua cũng mất lọ đã ném). Lọ vỡ trúng ô bấm và 8 ô quanh nó. ta = hiệu ứng cho quân ta, dich = cho địch.
//   hoi: hồi máu · luc: nhân công trong `giay` · khien: chặn sát thương trong `giay` · doc: mất máu mỗi giây trong `giay`
//   ngu: đứng ngủ, không đánh · quen: quên đường, đi lùi · toc: mọc tóc che mắt, đánh trượt `truot`
export const NEM = { toiDaLoai: 3, moiLoai: 3, cho: 1.5, bay: 0.55 };
export const THUOC_TRAN = {
  "hoi-mau": { phe: "ta", hoi: 80 },
  cam: { phe: "ta", hoi: 30 },
  "tang-luc": { phe: "ta", luc: 1.5, giay: 10 },
  khien: { phe: "ta", khien: 60, giay: 15 },
  doc: { phe: "dich", doc: 8, giay: 6 },
  ngu: { phe: "dich", ngu: 4 },
  quen: { phe: "dich", quen: 2.5 },
  "moc-toc": { phe: "dich", toc: 6, truot: 0.5 },
  // Đợt 4 phiên 5, công thức bí mật (BẢN NHÁP):
  //   hon-loan: mỗi địch trúng bốc thăm một thứ trong `bon` (ngủ / quên đường / độc / mọc tóc), số lấy từ các thuốc trên
  //   sam-set: sét đánh `set` sát thương (không hệ) + choáng `choang` giây (đứng im, không đánh)
  "hon-loan": { phe: "dich", bon: ["ngu", "quen", "doc", "moc-toc"] },
  "sam-set": { phe: "dich", set: 70, choang: 1.5 },
  // Đợt 10 phiên 2, thuốc dị ghép ra (số nháp):
  //   bay-tron: địch trong vùng trượt té, nằm `te` giây (đứng im, không đánh)
  //   giap-gai: quân ta phản `phan` phần sát thương nhận vào về địch đánh mình, trong `giay` giây
  //   bat-tu: quân ta không chết được trong `batTu` giây (máu tụt tới 1 thì dừng)
  "bay-tron": { phe: "dich", te: 2 },
  "giap-gai": { phe: "ta", phan: 0.3, giay: 10 },
  "bat-tu": { phe: "ta", batTu: 3 },
};

// Skill phù thủy nhánh Chiến, dùng trong trận: bấm skill rồi bấm ô, trúng ô đó và 8 ô quanh. cho = giây hồi chiêu.
//   mua-lua: sát thương hệ Lửa · xieng-gai: trói chân (đứng yên, vẫn đánh) · hut-mau: rút máu địch, hồi cho phù thủy
export const SKILL = {
  "mua-lua": { cong: 45, he: "lua", cho: 20 },
  "xieng-gai": { giay: 3.5, cho: 25 },
  "hut-mau": { cong: 25, cho: 30 },
};
export const THU_TU_SKILL = ["mua-lua", "xieng-gai", "hut-mau"];
