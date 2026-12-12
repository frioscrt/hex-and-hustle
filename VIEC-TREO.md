# Việc treo — Hex & Hustle

Việc đã bàn mà chưa làm, và phần bàn giao giữa các phiên. Clair nói "ghi lại" hay "để sau" thì Claude thêm một dòng `- [ ]` vào mục Đang treo (ngày, việc, ai đưa ra). Làm xong thì đổi thành `- [x]` và chuyển xuống Đã xong; Đã xong chỉ giữ 5 việc mới nhất, việc cũ hơn chuyển lên đầu file lịch sử `VIEC-TREO-LICH-SU.md`. Phương án Clair đã gạt thì ghi một dòng ở Đã bác (kèm vì sao), để phiên sau không gợi ý lại; trước khi đề xuất phương án, đọc mục này. Đầu mỗi phiên, Claude đọc file này trước.

## Đang treo

- [ ] 13/12 · **ĐỔI KIỂU HÌNH (Clair chốt 13/12 0h43): dùng thẳng hình ChatGPT**, bỏ luật "ảnh AI chỉ làm mẫu" cho riêng game này. Lý do: bản vẽ lại pixel bằng code (thử nữ trẻ, PR #1) Clair thấy "xấu tàn canh"; bản cắt từ tờ mẫu đặt vào cảnh thì đẹp nhưng lệch tông với cảnh pixel code. Phương án cho phiên sau:
  1. ✅ 13/12 đã viết: `thiet-ke/prompt-canh.md` (5 cảnh nền trống + tờ A nồi/lửa/khói/nổ + tờ B quạ/bù nhìn). 13/12 1h Clair gửi đủ 7 ảnh, cả 7 đạt, lưu ở `thiet-ke/tham-khao/canh/`. ~~Viết prompt ChatGPT cho 5 cảnh (Vườn, Lò, Tiệm, Bản đồ, Sân trận): nền 16:9 KHÔNG có nhân vật, cùng nét với 6 tờ phù thủy (đọc khối STYLE trong `thiet-ke/prompt-phu-thuy.md`), đồ bấm được và đồ cử động (khói, lửa, nồi, nước đầm, bù nhìn, quạ) xin thêm tờ rời để tách lớp.~~
  2. Công cụ cắt (`thiet-ke/cat/`): cắt từng ô, xoá nền xám bằng loang từ mép, cắt sát, canh chân cho mọi khung cùng đáy, cùng tỉ lệ; lưu PNG vào `hinh/` theo tên nhân vật/dáng. Đã thử tay trong phiên 12/12 (loang ngưỡng 40 từ 4 góc là sạch nền).
  3. Đổi cách vẽ: khung logic lớn hơn (đề xuất 960×540, phóng to không nhoè ảnh), cảnh = ảnh nền + lớp đồ, cử động thở/chớp mắt = đổi khung ảnh idle 1/idle 2/blink, khói lửa có thể giữ vẽ bằng code nếu hợp nét.
  4. Cảnh pixel code Đợt 0 và lưới `js/phu-thuy/nu-tre.js` giữ làm hình tạm tới khi có ảnh mới, rồi xoá.
  5. Sửa `CLAUDE.md` của repo + mục Đồ họa trong tài liệu thiết kế theo luật mới.
- [ ] 12/12 · (thay bằng việc cắt ảnh ở trên) ~~Vẽ lại 6 phù thủy bằng code~~ từ 6 tờ đã nhận (`thiet-ke/tham-khao/phu-thuy/`, cả 6 tờ đạt, đúng khuôn 16 ô), mỗi phiên một nhân vật; thêm màn chọn phù thủy đầu game. Ghi chú khi vẽ: tờ 1 (nam trẻ) và tờ 5 (nữ trung niên) da sáng hơn mô tả, theo tờ hay theo mô tả thì hỏi Clair; ô "exploded" chưa đen xì mặt như ý, khi vẽ lại thì tô mồ hóng đậm hơn.
- [ ] 12/12 · Đợt 1: vườn + lò + khách (6 cây, 8 công thức, nổ lò, sửa lò, tiệm 3 kiểu khách, Xu Vàng). Cần tờ tham khảo Vườn/Lò/Khách trước khi vẽ lại cảnh; luật có sẵn trong tài liệu thiết kế.
- [ ] 12/12 · Clair xem bản Đợt 0: có giữ thanh chuyển nhanh 5 nút dưới màn hình không, hay chỉ bấm đồ vật trong cảnh.

## Bàn giao gần nhất

- 13/12 1h · Nhận đủ 5 cảnh + tờ A + tờ B (`thiet-ke/tham-khao/canh/`), soát đạt hết. Ghép thử phù thủy + nồi đất + quạ + bù nhìn lên Lò và Vườn (ảnh `thu-ghep-canh-moi.png` ở thư mục dự án): tỉ lệ khớp, nét khớp. Toạ độ ước trên ảnh 1536×1024: vòng đá Lò tâm (755,~830), cọc quạ (355,415); cọc bù nhìn Vườn chân ở (1165,515); phù thủy cao ~270. Ghi chú khi làm bước 2–3: (a) Bản đồ đừng cắt mép trên/dưới (đỉnh lâu đài sát mép), thu cho vừa khung, hai bên viền tối; 6 vòng tròn trên bản đồ là chỗ cắm cờ/khoá; (b) lửa trên tờ A có sẵn vòng đá, cắt riêng phần ngọn lửa hoặc đặt lửa thấp sau nồi; (c) cắt 8% mép trên Vườn làm mất nửa mặt trăng, có thể dời khung cắt xuống ít hơn; (d) sân trận: cỏ từ y≈300 tới đáy, chia 5 hàng × 9 cột trong vùng đó. (e) Clair thấy viền trắng ở bản ghép đầu → đã sửa trong `thiet-ke/cat/xoa_nen.py` (lỗ nền kín, bóng xám, ăn viền sáng, thu nhỏ theo alpha nhân trước); dùng file này làm gốc cho công cụ cắt. Bước tiếp = bước 2 + 3 (công cụ cắt, đổi game sang ảnh), việc lớn nên mở phiên mới.

- 13/12 · Viết xong prompt cảnh (`thiet-ke/prompt-canh.md`, bản sao ở thư mục dự án `hex-and-hustle/`). Ý chính: gửi cả bộ trong một cuộc chat ChatGPT, tin đầu đính kèm tờ `4-nu-tre.png` làm mẫu nét; ảnh 1536×1024, mép trên/dưới 8% sẽ bị cắt thành 16:9; cảnh để trống chỗ đặt nồi, lửa, quạ, bù nhìn (cọc trống), luống đất trống; sân trận là bãi cỏ trơn, lưới 5×9 do game vẽ đè. Chưa xin: cây theo giai đoạn (chờ tên 6 cây), khách, quân. Bước tiếp: công cụ cắt (bước 2) làm được ngay với 6 tờ phù thủy, không cần chờ ảnh cảnh.

- 12/12 khuya · Vẽ thử phù thủy nữ trẻ (tờ 4) bằng lưới điểm ảnh 46×48: `js/phu-thuy/nu-tre.js` (mỗi ký tự một điểm, bảng màu trong `js/phu-thuy.js`). Các dáng sinh từ lưới gốc: thở, chớp mắt, khuấy nồi, đưa thuốc, nổ lò (mặt mồ hóng, tóc tua, mũ bẹp, khói). Bấm nồi ở Lò = nổ thử 3 giây (cho xem cử động, Đợt 1 làm thật). Trang `xem-phu-thuy.html` xem mọi dáng. Đang chờ Clair duyệt kiểu vẽ trước khi làm 5 người còn lại; chưa làm: tưới cây, phép, ném, trúng đòn, quay lưng, chân dung, màn chọn phù thủy. Clair chốt: da theo tờ, mặt nổ lò tô đen hơn.
- 12/12 · Xong Đợt 0: khung dự án, 5 cảnh hình tạm (Vườn, Lò, Tiệm, Bản đồ, Sân trận) vẽ bằng code, bấm đồ vật để chuyển cảnh (mũi tên vàng nhấp nhô chỉ lối ra), vật chưa dùng được thì báo "Đợt 1/Đợt 2 mới mở", bấm phù thủy/quạ/bù nhìn thì nói câu đùa. Phù thủy tạm có thở, chớp mắt, khuấy nồi. Nút Việt/Anh, lần đầu vào hỏi chọn ngôn ngữ. Lưu cảnh đang đứng + ngôn ngữ. Kiểm bằng Playwright trên máy tính, điện thoại ngang, dọc; chưa kiểm trên iPhone thật.
- Bố cục lối đi: Vườn (cửa chòi → Lò; biển trên → Tiệm; biển dưới → Bản đồ) · Lò (cửa trái → Vườn; rèm phải → Tiệm) · Tiệm (cửa → Vườn; rèm → Lò; bản đồ trên tường → Bản đồ) · Bản đồ (chòi → Vườn; Làng Rêm Mốc → Sân trận; vùng 2–6 khoá) · Sân trận (cờ → Bản đồ).

## Đã bác

- 13/12 · Vẽ lại nhân vật bằng pixel code (khung 320×180, nhân vật 48 điểm ảnh) · Clair thấy xấu, chuyển sang dùng thẳng hình ChatGPT.
- 12/12 · Đi lại 4 hướng kiểu top-down · Clair chọn cảnh tĩnh, bấm đồ vật.

## Đã xong

- [x] 12/12 · Đợt 0: nền dự án, 5 cảnh tạm, chuyển cảnh, Việt/Anh, lưu ván.
