# Hex & Hustle — luật riêng của dự án

Bộ chung của Clair (giọng, cách làm việc) ở repo `tools` (`CLAUDE.md` của repo đó). Chỗ nào dưới đây nói khác thì theo file này.

- Đầu phiên đọc `VIEC-TREO.md`, rồi tài liệu thiết kế: https://claude.ai/artifact/8fPT5WPvWUdhd8kespowK6 (mục "Đã chốt" và "Các đợt làm"). Phiên trên claude.ai/code không mở được tài liệu đó: đọc bản chép `thiet-ke/tai-lieu-thiet-ke.md`.
- Không có bước build: HTML + ES module thuần, đăng bằng GitHub Pages.
- Chữ trong game luôn thêm cả hai thứ tiếng trong `js/chu.js`.
- Đọc/ghi dữ liệu chỉ đi qua `js/luu.js`. Đổi cấu trúc ván thì tăng `PHIEN_BAN` và thêm bước nâng cấp, không xoá bước cũ.
- Ngẫu nhiên trong trận đánh dùng `js/ngau-nhien.js` (theo hạt giống), không dùng `Math.random()`.
- Đồ hoạ (Clair đổi 13/12): khác Fashionista, màu tối, đậm, một màu viền `#1c1426`. **Game dùng thẳng hình ChatGPT** (tờ ở `thiet-ke/tham-khao/`), cắt bằng `thiet-ke/cat/cat.py` ra `hinh/`; khung cảnh 1536×864. Thêm tờ mới thì khai vào `BANG_TO` trong `cat.py` rồi chạy lại, xem kết quả ở `xem-hinh.html`. Mọi nhân vật, vùng, phe tự thiết kế.
