// Việc hôm nay + Sổ sưu tầm. MỌI SỐ Ở ĐÂY LÀ BẢN NHÁP chờ Clair duyệt.
// Luật ở js/viec-ngay.js, bảng Sổ ở js/bang-so.js. Chữ "vn.*", "so.*" trong js/chu.js.

// Các loại việc nhỏ. n = phải làm bao nhiêu lần trong ngày. Game báo việc qua bao(loai, so) ở viec-ngay.js.
//   thu: thu nguyên liệu (đếm số nguyên liệu) · che: chế đúng mẻ thuốc · ban: bán cho khách · don: giao đơn đặt trước
//   tran: thắng trận (mọi kiểu: vùng, đánh lại, Tháp, dẹp loạn, thành bạn) · goi: lượt quay thuộc hạ · cau: câu được một thứ
//   nau: nấu món (cháy cũng tính) · an: cho thuộc hạ ăn · di: sai một chuyến đi làm · sau: đập xong một đợt sâu
export const VIEC_NGAY = {
  thu: { n: 10 },
  che: { n: 3 },
  ban: { n: 4 },
  don: { n: 1 },
  tran: { n: 2 },
  goi: { n: 1, canDa: 100 }, // chỉ giao khi lúc bốc việc đang có đủ Đá cho 1 lượt
  cau: { n: 3 },
  nau: { n: 2 },
  an: { n: 2 },
  di: { n: 1 },
  sau: { n: 1 },
};
export const THU_TU_VIEC_NGAY = Object.keys(VIEC_NGAY);

export const NGAY = {
  so: 3, // số việc mỗi ngày
  xu: 20, // thưởng mỗi việc
  du: { da: 15, moi: 2 }, // thêm khi nhận đủ cả 3 việc trong ngày
  doi: 1, // số lần đổi việc mỗi ngày
  chuoi: 7, // đủ bấy nhiêu ngày (xong cả 3 việc) thì có quà lớn
  quaChuoi: { da: 100 },
  lienNhau: false, // true = bỏ một ngày thì chuỗi về 0; false = cộng dồn (Clair chốt 18/12: cộng dồn)
};

// Sổ sưu tầm: mốc quà mỗi trang (nhận một lần, chạm nút Nhận). Trang Cá dùng mốc của sổ câu cá (cau-du-lieu.js, tự nhận lúc câu).
export const MOC_SO = {
  // Đợt 10.1 (nháp): mốc đã tìm 10/20/30/40/50 trong 50 thứ ghép được; hat = gói hạt hiếm
  thuoc: [{ so: 10, xu: 100 }, { so: 20, xu: 200, da: 20, hat: { gai: 2 } }, { so: 30, xu: 300, da: 30, hat: { ot: 2 } }, { so: 40, xu: 400, da: 50, hat: { sen: 2 } }, { so: 50, xu: 800, da: 100, hat: { gai: 3, ot: 3, sen: 3 } }],
  mon: [{ so: 4, xu: 40, moi: 2 }, { so: 8, xu: 100, da: 10 }, { so: 12, xu: 200, da: 50 }],
  th: [{ so: 10, xu: 100, da: 20 }, { so: 20, xu: 200, da: 30 }, { so: 29, xu: 300, da: 50 }],
};
