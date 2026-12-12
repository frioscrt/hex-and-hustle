# Hex & Hustle (Phù Thủy Tăng Ca)

Game trình duyệt của Clair: phù thủy độc ác muốn chiếm cả lục địa nhưng chưa có tiền, phải trồng cây lạ, chế thuốc đem bán để nuôi quân.

- Tài liệu thiết kế (Claude Doc): https://claude.ai/artifact/8fPT5WPvWUdhd8kespowK6
- Việc treo và bàn giao giữa các phiên: `VIEC-TREO.md`
- Prompt ChatGPT vẽ tờ tham khảo: `thiet-ke/`

## Chạy thử

Không cần cài gì. Mở bằng một máy chủ tĩnh bất kỳ (file dùng ES module nên không mở thẳng bằng `file://` được), ví dụ `python3 -m http.server` trong thư mục này rồi vào `http://localhost:8000`. Bản đăng: GitHub Pages của repo.

## Cấu trúc

- `index.html`, `css/game.css` — khung trang, thanh chuyển nhanh, nút Việt/Anh.
- `js/main.js` — vẽ cảnh mỗi khung hình, bấm đồ vật, chuyển cảnh. Khung cảnh 1536×864 (đúng cỡ ảnh nền), thu theo màn hình.
- `js/canh/` — mỗi cảnh một file (`vuon`, `lo`, `tiem`, `ban-do`, `tran`): `nen` (ảnh nền), `tai` (hình cần tải), `ve()` (lớp giữa nền và phù thủy), `truoc()` (lớp đè lên phù thủy), `diem` (vùng bấm: `toi` = sang cảnh khác, `bao` = báo chưa mở, `noi` = nhân vật nói), `phuThuy` (chỗ chân đứng + kiểu cử động). Toạ độ = điểm ảnh trên ảnh nền.
- `js/hinh.js` — tải ảnh, vẽ hình theo điểm neo (`veHinh`), mũi tên, ổ khoá.
- `js/phu-thuy.js` — phù thủy người chơi: thở/chớp mắt/khuấy/đưa thuốc/nổ lò = đổi khung ảnh. Xem thử người khác: thêm `?pt=nam-gia` (hoặc `nam-tre`, `nam-trung-nien`, `nu-tre`, `nu-trung-nien`, `nu-gia`) vào địa chỉ.
- `hinh/` — ảnh đã cắt: `canh/*.webp` (5 cảnh), `phu-thuy/<người>/`, `do/noi-lua/`, `do/qua-bu-nhin/`; mỗi thư mục có `khung.json` (cỡ + điểm neo chân).
- `thiet-ke/cat/cat.py` — công cụ cắt tờ ChatGPT (cần Pillow, numpy, scipy): tìm nhãn, gom ô, xoá nền, canh chân. `xem.py` làm tờ xem nhanh; `xem-hinh.html` xem mọi hình trong trình duyệt.
- `js/ve.js` — cỡ khung và đồ nghề pixel (chỉ còn dùng cho icon nhỏ trên thanh dưới).
- `js/chu.js` — mọi chữ trong game, hai thứ tiếng.
- `js/luu.js` — **cửa duy nhất** đọc/ghi dữ liệu. Ván có số phiên bản, chia `nha` (vườn, lò, kho…) và `thanh` (đội hình thủ, lực chiến). Bản online sau này chỉ thay ngăn chứa trong file này.
- `js/ngau-nhien.js` — số ngẫu nhiên theo hạt giống, để trận đánh tính trên hai máy ra cùng kết quả.
