// Hình đồ vật Đợt 1 (cắt từ tờ ChatGPT C/D/E bằng cat.py): cây trong vườn, icon nguyên liệu/thuốc, khách.
//   hinh/cay/<cây>-<giai 0..3>.png (+ <cây>-mau = hình mẫu to)   hinh/icon/<id>.png (nguyên liệu Quý: <id>-quy)   hinh/khach/<kiểu>-<mat|dung|vui|gian>.png
import { THU_TU_CAY, THU_TU_MOI_THUOC } from "./du-lieu.js";

export const anhNL = (id, quy = false) => `hinh/icon/${id}${quy ? "-quy" : ""}.png`;
export const anhThuoc = (id) => `hinh/icon/${id}.png`; // "bun" = Bùn Thất Bại
export const anhXu = () => "hinh/icon/xu.png";

export const NHOM_CAY = ["cay", THU_TU_CAY.flatMap((c) => [0, 1, 2, 3].map((g) => `${c}-${g}`))];
export const NHOM_ICON = ["icon", [...THU_TU_MOI_THUOC, "bun", "noi-loan", "noi-loan-nho"]];
export const NHOM_KHACH = ["khach", ["dan-lang", "linh", "quy-toc"].flatMap((k) => ["dung", "vui", "gian"].map((d) => `${k}-${d}`))];
