# Hex & Hustle — luật riêng của dự án

Bộ chung của Clair (giọng, cách làm việc) ở repo `tools` (`CLAUDE.md` của repo đó). Chỗ nào dưới đây nói khác thì theo file này.

- Đầu phiên đọc `VIEC-TREO.md`, rồi tài liệu thiết kế: https://claude.ai/artifact/8fPT5WPvWUdhd8kespowK6 (mục "Đã chốt" và "Các đợt làm").
- Không có bước build: HTML + ES module thuần, đăng bằng GitHub Pages.
- Chữ trong game luôn thêm cả hai thứ tiếng trong `js/chu.js`.
- Đọc/ghi dữ liệu chỉ đi qua `js/luu.js`. Đổi cấu trúc ván thì tăng `PHIEN_BAN` và thêm bước nâng cấp, không xoá bước cũ.
- Ngẫu nhiên trong trận đánh dùng `js/ngau-nhien.js` (theo hạt giống), không dùng `Math.random()`.
- Đồ hoạ (Clair chốt 13/12, khác các game Mini Corner): **dùng thẳng hình ChatGPT**. Claude cắt ô, xoá nền, canh chân, đưa vào game; không vẽ lại bằng code. Màu tối, đậm, khác Fashionista. Mọi nhân vật, vùng, phe tự thiết kế. Kế hoạch chuyển đổi ở `VIEC-TREO.md`.
