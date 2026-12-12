# Hex & Hustle (Phù Thủy Tăng Ca)

Game trình duyệt của Clair: phù thủy độc ác muốn chiếm cả lục địa nhưng chưa có tiền, phải trồng cây lạ, chế thuốc đem bán để nuôi quân.

- Tài liệu thiết kế (Claude Doc): https://claude.ai/artifact/8fPT5WPvWUdhd8kespowK6
- Việc treo và bàn giao giữa các phiên: `VIEC-TREO.md`
- Prompt ChatGPT vẽ tờ tham khảo: `thiet-ke/`

## Chạy thử

Không cần cài gì. Mở bằng một máy chủ tĩnh bất kỳ (file dùng ES module nên không mở thẳng bằng `file://` được), ví dụ `python3 -m http.server` trong thư mục này rồi vào `http://localhost:8000`. Bản đăng: GitHub Pages của repo.

## Cấu trúc

- `index.html`, `css/game.css` — khung trang, thanh chuyển nhanh, nút Việt/Anh.
- `js/main.js` — vẽ cảnh mỗi khung hình, bấm đồ vật, chuyển cảnh.
- `js/canh/` — mỗi cảnh một file (`vuon`, `lo`, `tiem`, `ban-do`, `tran`). Mỗi cảnh có `ve()` (nền + cử động), `truoc()` (lớp vẽ đè lên phù thủy, nếu cần), `diem` (vùng bấm: `toi` = sang cảnh khác, `bao` = báo chưa mở, `noi` = nhân vật nói), `phuThuy` (chỗ đứng + kiểu cử động).
- `js/ve.js` — đồ nghề vẽ pixel. Khung cảnh 320×180, phóng to số nguyên. Một màu viền chung `#1c1426` cho mọi vật (hàm `vat()` tự viền).
- `js/phu-thuy.js`, `js/hinh.js` — phù thủy và hình tạm dùng chung (thuộc hạ, chai thuốc, mũi tên).
- `js/chu.js` — mọi chữ trong game, hai thứ tiếng.
- `js/luu.js` — **cửa duy nhất** đọc/ghi dữ liệu. Ván có số phiên bản, chia `nha` (vườn, lò, kho…) và `thanh` (đội hình thủ, lực chiến). Bản online sau này chỉ thay ngăn chứa trong file này.
- `js/ngau-nhien.js` — số ngẫu nhiên theo hạt giống, để trận đánh tính trên hai máy ra cùng kết quả.
