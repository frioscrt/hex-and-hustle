# Việc treo — Hex & Hustle

Việc đã bàn mà chưa làm, và phần bàn giao giữa các phiên. Clair nói "ghi lại" hay "để sau" thì Claude thêm một dòng `- [ ]` vào mục Đang treo (ngày, việc, ai đưa ra). Làm xong thì đổi thành `- [x]` và chuyển xuống Đã xong; Đã xong chỉ giữ 5 việc mới nhất, việc cũ hơn chuyển lên đầu file lịch sử `VIEC-TREO-LICH-SU.md`. Phương án Clair đã gạt thì ghi một dòng ở Đã bác (kèm vì sao), để phiên sau không gợi ý lại; trước khi đề xuất phương án, đọc mục này. Đầu mỗi phiên, Claude đọc file này trước.

## Đang treo

- [ ] 12/12 · Vẽ lại 6 phù thủy bằng code từ 6 tờ đã nhận (`thiet-ke/tham-khao/phu-thuy/`, cả 6 tờ đạt, đúng khuôn 16 ô), mỗi phiên một nhân vật; thêm màn chọn phù thủy đầu game. Ghi chú khi vẽ: tờ 1 (nam trẻ) và tờ 5 (nữ trung niên) da sáng hơn mô tả, theo tờ hay theo mô tả thì hỏi Clair; ô "exploded" chưa đen xì mặt như ý, khi vẽ lại thì tô mồ hóng đậm hơn.
- [ ] 12/12 · Đợt 1: vườn + lò + khách (6 cây, 8 công thức, nổ lò, sửa lò, tiệm 3 kiểu khách, Xu Vàng). Cần tờ tham khảo Vườn/Lò/Khách trước khi vẽ lại cảnh; luật có sẵn trong tài liệu thiết kế.
- [ ] 12/12 · Clair xem bản Đợt 0: có giữ thanh chuyển nhanh 5 nút dưới màn hình không, hay chỉ bấm đồ vật trong cảnh.

## Bàn giao gần nhất

- 12/12 khuya · Vẽ thử phù thủy nữ trẻ (tờ 4) bằng lưới điểm ảnh 46×48: `js/phu-thuy/nu-tre.js` (mỗi ký tự một điểm, bảng màu trong `js/phu-thuy.js`). Các dáng sinh từ lưới gốc: thở, chớp mắt, khuấy nồi, đưa thuốc, nổ lò (mặt mồ hóng, tóc tua, mũ bẹp, khói). Bấm nồi ở Lò = nổ thử 3 giây (cho xem cử động, Đợt 1 làm thật). Trang `xem-phu-thuy.html` xem mọi dáng. Đang chờ Clair duyệt kiểu vẽ trước khi làm 5 người còn lại; chưa làm: tưới cây, phép, ném, trúng đòn, quay lưng, chân dung, màn chọn phù thủy. Clair chốt: da theo tờ, mặt nổ lò tô đen hơn.
- 12/12 · Xong Đợt 0: khung dự án, 5 cảnh hình tạm (Vườn, Lò, Tiệm, Bản đồ, Sân trận) vẽ bằng code, bấm đồ vật để chuyển cảnh (mũi tên vàng nhấp nhô chỉ lối ra), vật chưa dùng được thì báo "Đợt 1/Đợt 2 mới mở", bấm phù thủy/quạ/bù nhìn thì nói câu đùa. Phù thủy tạm có thở, chớp mắt, khuấy nồi. Nút Việt/Anh, lần đầu vào hỏi chọn ngôn ngữ. Lưu cảnh đang đứng + ngôn ngữ. Kiểm bằng Playwright trên máy tính, điện thoại ngang, dọc; chưa kiểm trên iPhone thật.
- Bố cục lối đi: Vườn (cửa chòi → Lò; biển trên → Tiệm; biển dưới → Bản đồ) · Lò (cửa trái → Vườn; rèm phải → Tiệm) · Tiệm (cửa → Vườn; rèm → Lò; bản đồ trên tường → Bản đồ) · Bản đồ (chòi → Vườn; Làng Rêm Mốc → Sân trận; vùng 2–6 khoá) · Sân trận (cờ → Bản đồ).

## Đã bác

- 12/12 · Đi lại 4 hướng kiểu top-down · Clair chọn cảnh tĩnh, bấm đồ vật.

## Đã xong

- [x] 12/12 · Đợt 0: nền dự án, 5 cảnh tạm, chuyển cảnh, Việt/Anh, lưu ván.
