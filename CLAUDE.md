# Hex & Hustle — luật riêng của dự án

Bộ chung của Clair (giọng, cách làm việc) ở repo `tools` (`CLAUDE.md` của repo đó). Chỗ nào dưới đây nói khác thì theo file này.

- Đầu phiên đọc `VIEC-TREO.md`, rồi tài liệu thiết kế: https://claude.ai/artifact/8fPT5WPvWUdhd8kespowK6 (mục "Đã chốt" và "Các đợt làm").
- Không có bước build: HTML + ES module thuần, đăng bằng GitHub Pages.
- Chữ trong game luôn thêm cả hai thứ tiếng trong `js/chu.js`.
- Đọc/ghi dữ liệu chỉ đi qua `js/luu.js`. Đổi cấu trúc ván thì tăng `PHIEN_BAN` và thêm bước nâng cấp, không xoá bước cũ.
- Ngẫu nhiên trong trận đánh dùng `js/ngau-nhien.js` (theo hạt giống), không dùng `Math.random()`.
- Đồ hoạ: khác Fashionista. Màu tối, đậm (bảng màu ở `js/ve.js`), một màu viền `#1c1426`, khung 320×180. Ảnh AI không đưa thẳng vào game: ChatGPT vẽ tờ tham khảo, Claude vẽ lại bằng code. Mọi nhân vật, vùng, phe tự thiết kế.
