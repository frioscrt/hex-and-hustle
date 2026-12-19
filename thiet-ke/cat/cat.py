"""Công cụ cắt tờ ChatGPT thành ảnh trong game (Hex & Hustle).

Chạy (cần Pillow, numpy, scipy):  python3 thiet-ke/cat/cat.py            # cắt hết
                                   python3 thiet-ke/cat/cat.py nu-tre qua  # chỉ vài tờ
Mỗi tờ khai trong BANG_TO ở dưới: file nguồn, thư mục ra, tên từng ô theo thứ tự đọc (trái→phải, trên→dưới).

Các bước cho mỗi tờ:
 1. Tìm chữ nhãn dưới mỗi ô (nét chữ tối, nhỏ, xếp thành hàng) rồi bỏ khỏi hình.
 2. Gom các mảng hình gần nhau thành một ô, gắn ô với nhãn ngay dưới nó.
 3. Xoá nền xám (cách Clair duyệt 13/12: hết viền trắng, thủng quai nồi, bóng tối mờ): loang từ mép, xoá lỗ nền kín (quai nồi),
    bóng xám dưới chân thành bóng tối mờ, ăn viền sáng, tô màu viền vào chỗ trong suốt.
 4. Canh chân: các khung cùng một cử động (idle 1/idle 2/blink...) dò độ lệch nhỏ nhất ở phần chân
    so với khung đầu nhóm, để đổi khung không bị giật.
 5. Lưu PNG cắt sát vào hinh/<thư mục>/ và khung.json: mỗi ảnh có rộng, cao, điểm neo (ax, ay) = giữa
    hai bàn chân / đáy vật. Game đặt điểm neo đúng chỗ đứng trong cảnh.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VIEN = (28, 20, 38)  # #1c1426

PHU_THUY = ["portrait", "front", "back", "idle1", "idle2", "blink", "stir1", "stir2", "water1", "water2",
            "hand", "exploded", "cast", "throw", "hurt"]
# ô chỉ giữ mảng lớn nhất (bỏ dấu "(( ))", "!" vẽ quanh nhân vật)
CHI_THAN = {"idle1", "idle2", "blink", "stir1", "stir2", "front", "back", "portrait"}
# nhóm cử động cần canh chân theo khung đầu
NHOM_PT = [["idle1", "idle2", "blink"], ["stir1", "stir2"], ["water1", "water2"]]

BANG_TO = {
    **{ten: dict(nguon=f"phu-thuy/{so}-{ten}.png", ra=f"phu-thuy/{ten}", o=PHU_THUY, chi_than=CHI_THAN, nhom=NHOM_PT)
       for so, ten in enumerate(["nam-tre", "nam-trung-nien", "nam-gia", "nu-tre", "nu-trung-nien", "nu-gia"], 1)},
    "noi-lua": dict(nguon="canh/to-a-noi-lua.png", ra="do/noi-lua",
                    o=["noi-dat", "noi-dat-soi1", "noi-dat-soi2", "noi-dat-vo", "noi-sat", "vac-dong", "noi-da-den", "chao-hon",
                       "lua1", "lua2", "lua3", "hoi1", "hoi2", "hoi3", "no1", "no2", "no3", "khoi"],
                    nhe={"hoi1", "hoi2", "hoi3"}, mem={"khoi"}, chi_lua={"lua1", "lua2", "lua3"},
                    nhom=[["noi-dat", "noi-dat-soi1", "noi-dat-soi2"], ["lua1", "lua2", "lua3"], ["no1", "no2", "no3"]]),
    "qua-bu-nhin": dict(nguon="canh/to-b-qua-bu-nhin.png", ra="do/qua-bu-nhin",
                        o=["qua", "qua-chop", "qua-keu", "qua-vo1", "qua-vo2", "qua-bay",
                           "bu-nhin", "bu-nhin-trai", "bu-nhin-phai", "bu-nhin-cuoi", "bu-nhin-danh"],
                        chi_than={"qua", "qua-chop", "bu-nhin", "bu-nhin-trai", "bu-nhin-phai", "bu-nhin-cuoi"},
                        nhom=[["qua", "qua-chop", "qua-keu"], ["bu-nhin", "bu-nhin-trai", "bu-nhin-phai", "bu-nhin-cuoi"]]),
    # Đợt 1 (13/12): tờ C cây 6 × (mẫu + 4 giai đoạn), tờ D icon nguyên liệu/thuốc, tờ E khách 3 × (mặt + 3 dáng)
    # giu_lo: không xoá lỗ nền kín; lo_nho: chỉ xoá lỗ kín từ chừng này điểm ảnh trở lên (đốm sáng trên mũ nấm, lá sen gần màu nền xám)
    # xoa_quang: bỏ quầng sáng ấm nhạt sau cành (vệt xám trong game) ở cây chín; không dùng cho nấm/sen vì ăn mất đốm trắng, cánh sen
    "cay": dict(nguon="dot-1/to-c-cay.png", ra="cay", giu_lo=True, lo_nho=150, xoa_quang={"co-3", "gai-3"},
                o=[f"{c}-{g}" for c in ["nam", "co", "rong", "gai", "ot", "sen"] for g in ["mau", "0", "1", "2", "3"]]),
    "icon": dict(nguon="dot-1/to-d-icon.png", ra="icon", gop_dong=True, giu_lo=True,
                 o=["nam", "co", "rong", "gai", "ot", "sen", "nuoc",
                    "nam-quy", "co-quy", "rong-quy", "gai-quy", "ot-quy", "sen-quy",
                    "cam", "moc-toc", "ngu", "hoi-mau", "tang-luc", "doc", "khien", "quen",
                    "bun", "xu", "sao"]),
    "khach": dict(nguon="dot-1/to-e-khach.png", ra="khach", giu_lo=True,
                  o=[f"{k}-{d}" for k in ["dan-lang", "linh", "quy-toc"] for d in ["mat", "dung", "vui", "gian"]],
                  chi_than={f"{k}-{d}" for k in ["dan-lang", "linh", "quy-toc"] for d in ["mat", "dung", "vui", "gian"]}),
    # tờ F lái buôn hạt (14/12): 3 dáng đứng + dáng đi đẩy xe, xe đẩy, túi hạt
    "lai-buon": dict(nguon="dot-1/to-f-lai-buon.png", ra="lai-buon", giu_lo=True, lo_nho=150,
                     o=["dung", "noi", "vui", "di", "xe", "tui-hat"], chi_than={"dung", "noi", "vui", "di"},
                     nhom=[["dung", "noi", "vui"]]),
    # Ruộng sau chòi (14/12): tờ G bản 2, luống phủ cỏ dại (chưa mua) + bụi dọn luống
    "co-dai": dict(nguon="ruong/to-g-co-dai-2.png", ra="do/ruong", giu_lo=True, lo_nho=40, khe_chu=60,  # chữ tờ này to, khe giữa chữ rộng
                   o=["co-dai", "bui"]),
    # Đợt 2 (14/12): tờ H 3 quân ta, tờ I địch vùng 1, tờ L icon trận. Mỗi hàng H/I có một khung chân dung bên trái
    # (không có nhãn dưới): khai ở "the" = hộp thô quanh khung, lấy mảng liền lớn nhất trong hộp ("tat_ca": lấy hết mảng trong hộp).
    # Tờ I vẽ địch nhìn sang phải: "lat" lật ngang để địch nhìn sang trái.
    "quan": dict(nguon="dot-2/to-h-quan-ta.png", ra="quan", giu_lo=True, lo_nho=150,
                 the={"qua-the": (8, 50, 254, 306), "bu-the": (4, 366, 264, 624), "nhay-the": (8, 690, 254, 956)},
                 o=[f"{q}-{d}" for q in ["qua", "bu", "nhay"] for d in ["dung1", "dung2", "danh", "dau", "nga"]],
                 chi_than={f"{q}-{d}" for q in ["qua", "bu"] for d in ["dung1", "dung2"]},
                 nhom=[[f"{q}-dung1", f"{q}-dung2"] for q in ["qua", "bu", "nhay"]]),
    # tờ I bản 2 (Clair vẽ lại 15/12, chốt thay bản cũ `dot-2/to-i-dich-vung-1.png`): nhìn sang trái nên không lật; nhãn tên dưới chân dung xoá bằng tach
    "dich-1": dict(nguon="dot-4/to-i-ban-2.png", ra="dich", giu_lo=True, lo_nho=150, sat_chu=55,
                   tach=[(0, 223, 240, 253), (0, 460, 240, 486), (0, 679, 240, 706), (0, 959, 240, 991)],
                   the={"tap-su-the": (8, 8, 236, 222), "nem-sach-the": (8, 262, 236, 458), "dan-quan-the": (8, 495, 236, 677), "truong-lang-the": (8, 720, 236, 957)},
                   o=[f"{q}-{d}" for q in ["tap-su", "nem-sach", "dan-quan", "truong-lang"] for d in ["di1", "di2", "danh", "dau", "nga"]],
                   nhom=[[f"{q}-di1", f"{q}-di2"] for q in ["tap-su", "nem-sach", "dan-quan", "truong-lang"]]),
    # tờ J (15/12): địch hệ Nước vùng 2, cũng vẽ nhìn sang phải nên lật; cắt chung thư mục với tờ I
    "dich-2": dict(nguon="dot-2/to-j-dich-vung-2.png", ra="dich", giu_lo=True, lo_nho=150, lat=True,
                   the={"khien-sen-the": (0, 0, 225, 222), "phap-su-suong-the": (0, 226, 225, 445), "y-si-dia-the": (0, 448, 225, 668), "dam-truong-the": (0, 672, 225, 1010)},
                   o=[f"{q}-{d}" for q in ["khien-sen", "phap-su-suong", "y-si-dia", "dam-truong"] for d in ["di1", "di2", "danh", "dau", "nga"]],
                   nhom=[[f"{q}-di1", f"{q}-di2"] for q in ["khien-sen", "phap-su-suong", "y-si-dia", "dam-truong"]]),
    # tờ S (Đợt 4 phiên 1): địch hệ Mộc vùng 3, vẽ đúng nhìn sang trái nên không lật
    # chân dung có nhãn tên bên dưới: xoá hẳn 4 nhãn đó (tach); chữ tờ này tím đậm hơn nên nới sat_chu
    "dich-3": dict(nguon="dot-4/to-s-dich-vung-3.png", ra="dich", giu_lo=True, lo_nho=150, sat_chu=55,
                   tach=[(0, 203, 236, 232), (0, 418, 236, 447), (0, 626, 236, 660), (0, 932, 236, 966)],
                   the={"linh-gai-the": (8, 8, 232, 202), "cung-doc-the": (8, 240, 232, 417), "thay-bao-tu-the": (8, 455, 232, 625), "lam-chu-the": (8, 668, 232, 931)},
                   o=[f"{q}-{d}" for q in ["linh-gai", "cung-doc", "thay-bao-tu", "lam-chu"] for d in ["di1", "di2", "danh", "dau", "nga"]],
                   nhom=[[f"{q}-di1", f"{q}-di2"] for q in ["linh-gai", "cung-doc", "thay-bao-tu", "lam-chu"]]),
    # tờ U (Đợt 4 phiên 2): địch hệ Lửa vùng 4, nhìn sang trái nên không lật; xoá nhãn tên dưới chân dung như tờ S
    "dich-4": dict(nguon="dot-4/to-u-dich-vung-4.png", ra="dich", giu_lo=True, lo_nho=150, sat_chu=55, no=3,
                   tach=[(0, 209, 240, 244), (0, 443, 240, 473), (0, 673, 240, 704), (0, 957, 240, 988)],
                   the={"linh-lo-ren-the": (8, 8, 236, 209), "tho-mo-bom-the": (8, 250, 236, 444), "phap-su-than-the": (8, 484, 236, 674), "quan-doc-the": (8, 716, 236, 956)},
                   o=[f"{q}-{d}" for q in ["linh-lo-ren", "tho-mo-bom", "phap-su-than", "quan-doc"] for d in ["di1", "di2", "danh", "dau", "nga"]],
                   nhom=[[f"{q}-di1", f"{q}-di2"] for q in ["linh-lo-ren", "tho-mo-bom", "phap-su-than", "quan-doc"]]),
    # tờ W (Đợt 4 phiên 3): địch hệ Nước vùng 5, nhìn sang trái nên không lật; xoá nhãn tên dưới chân dung như tờ S, U
    "dich-5": dict(nguon="dot-4/to-w-dich-vung-5.png", ra="dich", giu_lo=True, lo_nho=150, lo_xam=30, sat_chu=55, no=3,
                   tach=[(0, 205, 240, 240), (0, 441, 240, 476), (0, 668, 240, 704), (0, 948, 240, 990), (670, 785, 677, 950)],  # dải cuối: tách dáng đi 2 khỏi đòn đánh của trùm (dính bóng chân)
                   the={"thuy-binh-bang-the": (12, 12, 224, 204), "linh-lao-moc-the": (12, 250, 224, 440), "phap-su-bao-tuyet-the": (12, 486, 224, 667), "do-doc-floe-the": (10, 712, 224, 947)},
                   o=[f"{q}-{d}" for q in ["thuy-binh-bang", "linh-lao-moc", "phap-su-bao-tuyet", "do-doc-floe"] for d in ["di1", "di2", "danh", "dau", "nga"]],
                   nhom=[[f"{q}-di1", f"{q}-di2"] for q in ["thuy-binh-bang", "linh-lao-moc", "phap-su-bao-tuyet", "do-doc-floe"]]),
    # tờ Y (Đợt 4 phiên 4): địch vùng 6 (cả 5 hệ) + trùm cuối Solenne. Vẽ nhìn sang PHẢI nên lật; xoá nhãn tên dưới chân dung.
    # Hàng trùm có 7 dáng: thêm "quy" (dáng "down": quỳ, lúc đổi giai đoạn), "gd2" (giai đoạn 2), "nga" (dáng "defeated": ngồi dỗi).
    "dich-6": dict(nguon="dot-4/to-y-dich-vung-6.png", ra="dich", giu_lo=True, lo_nho=150, sat_chu=55, no=3, lat=True,
                   tach=[(0, 164, 205, 192), (0, 345, 205, 375), (0, 516, 205, 547), (0, 695, 205, 722), (0, 949, 205, 1004), (927, 378, 939, 515), (752, 726, 760, 950)],  # dải cuối: tách tia cầu vồng của Pháp Sư Lăng Kính khỏi dáng đau (chạm nhau)
                   the={"hiep-si-the": (6, 6, 200, 164), "tin-do-dem-the": (6, 192, 200, 345), "lang-kinh-the": (6, 374, 200, 516), "truong-lao-the": (6, 546, 200, 695), "solenne-the": (6, 732, 200, 949)},
                   o=[f"{q}-{d}" for q in ["hiep-si", "tin-do-dem", "lang-kinh", "truong-lao"] for d in ["di1", "di2", "danh", "dau", "nga"]]
                     + [f"solenne-{d}" for d in ["di1", "di2", "danh", "dau", "quy", "gd2", "nga"]],
                   nhom=[[f"{q}-di1", f"{q}-di2"] for q in ["hiep-si", "tin-do-dem", "lang-kinh", "truong-lao", "solenne"]]),
    "tran-icon": dict(nguon="dot-2/to-l-icon.png", ra="tran-icon", gop_dong=True, giu_lo=True, lo_nho=150,
                      the={"vo-lo1": (612, 790, 754, 914, True), "vo-lo2": (783, 795, 926, 914, True), "bo-mui-ten": (755, 835, 782, 890, True)},
                      bo={"bo-vo-lo", "bo-mui-ten"}, chi_than={"trung-don"}, bo_nhan=[(201, 876)],  # vệt bay của sách
                      o=["he-lua", "he-moc", "he-nuoc", "he-sang", "he-toi", "diem-goi", "da-hon",
                         "mu", "ao", "gay", "bua", "giay",
                         "sk-mua-lua", "sk-xieng-gai", "sk-hut-mau", "sk-tay-vang", "sk-mui-thinh", "sk-mieng-ngot",
                         "cau-lua", "sach-bay", "lap-lanh", "trung-don", "bo-vo-lo", "may-doc", "khien-bong", "ngu-zzz"]),
    # tờ R (Đợt 3 phiên 3): lọ Thuốc Kinh Nghiệm, vẽ to gấp ~4.7 lọ tờ D nên thu cho cùng cỡ
    "thuoc-kn": dict(nguon="dot-3/to-r-thuoc-kn.png", ra="icon", thu=0.215, giu_lo=True, lo_nho=150, o=["kinh-nghiem"]),
    # tờ AA (Đợt 4 phiên 5): 4 lọ công thức bí mật (vẽ to gấp ~1.8 lọ tờ D nên thu), icon nổi loạn to/nhỏ, dấu "Tình cờ phát minh"
    "bi-mat": dict(nguon="dot-4/to-aa-bi-mat.png", ra="icon", thu=0.55, giu_lo=True, lo_nho=150,
                   giu_xam={"hoi-han"}, khong_bong={"hoi-han"},  # thuỷ tinh xám nứt gần màu nền: không xoá lỗ kín, đáy lọ không coi là bóng
                   o=["hon-loan", "sam-set", "vang-long", "hoi-han", "noi-loan", "noi-loan-nho", "dau-phat-minh"]),
    # Đợt 10 (19/12): tờ AQ, AR, AS 36 lọ thuốc dị (ghép giả kim). Tên theo id trong js/gia-kim-du-lieu.js
    # thu trước khi cắt thì chữ nhãn dính vào lá/cánh, không tách được: cắt ở cỡ gốc rồi mới thu (thu_sau)
    "thuoc-di-aq": dict(nguon="dot-10/to-aq-thuoc-di.png", ra="icon", thu_sau=0.62, chi_than={"ca-sau"}, giu_lo=True, lo_nho=150,
                        o=["ot-cay", "nong-tinh", "ngap-lay", "ca-sau", "mang-ca", "ngua", "chill", "hat-xi", "xu-long", "nhot", "mo-dep", "rau-lua"]),
    "thuoc-di-ar": dict(nguon="dot-10/to-ar-thuoc-di.png", ra="icon", thu_sau=0.62, chi_than={"giap-gai"}, giu_lo=True, lo_nho=150,
                        o=["mo-hoi", "giai-doc", "hoi", "hoa-ca", "ngu-dong", "hai-mat", "an-va", "nuoc-cong", "giap-gai", "dich-vp", "mong-du", "bat-tu"]),
    "thuoc-di-as": dict(nguon="dot-10/to-as-thuoc-di.png", ra="icon", thu_sau=0.62, giu_lo=True, lo_nho=150,
                        o=["li-don", "ha-hoa", "ca-map", "thien-su", "doi-no", "giau-1p", "toc-bo-di", "bay-tron", "ac-mong", "kiep-sau", "nuoc-lau", "nghi-phep"]),
    # tờ M: 3 icon skill còn thiếu, vẽ to gấp ~3 tờ L nên thu 0.35 cho cùng cỡ
    "sk-them": dict(nguon="dot-2/to-m-skill.png", ra="sk-them", thu=0.35, giu_lo=True, lo_nho=150,
                    o=["sk-che-doi", "sk-phan-bon", "sk-giam-gia"]),
    # Đợt 3 (15/12): tờ N/O/P thuộc hạ R/SR/SSR, nhìn sang phải như tờ H. Chân dung đầu hàng có nhãn tên ngay dưới nên khai như một ô thường.
    **{k: dict(nguon=f"dot-3/{f}.png", ra="quan", giu_lo=True, lo_nho=150,
               o=[f"{q}-{d}" for q in ds for d in ["the", "dung1", "dung2", "danh", "dau", "nga"]],
               chi_than={f"{q}-{d}" for q in ds for d in ["dung1", "dung2"]}, khung_vuong=True,
               giu_xam={f"thuy-than-{d}" for d in ["the", "dung1", "dung2", "danh", "dau", "nga"]},  # cá voi mây xám nhạt như nền: không xoá lỗ kín
               nhom=[[f"{q}-dung1", f"{q}-dung2"] for q in ds], bo_nhan=bn, tach=tc, no=2 if k == "thuoc-ha-ssr" else 6)
       for k, f, ds, bn, tc in [("thuoc-ha-r", "to-n-thuoc-ha-r", ["ma-choi", "nam-lun", "ech-suong", "doi-no"], [(937, 581)], []),  # vệt lưỡi ếch bị nhận nhầm là chữ
                        ("thuoc-ha-sr", "to-o-thuoc-ha-sr", ["khong-dau", "buon-ran", "co-bang", "chuong-gio", "nen-thanh"], [], [(430, 686, 540, 690)]),
                        ("thuoc-ha-ssr", "to-p-thuoc-ha-ssr", ["hoang-hau-tro", "re-co-thu", "thuy-than", "thien-su", "bong-khong-ten"], [], [(201, 750, 206, 960)])]},  # cánh Thiên Sứ sát khung chân dung
    # Đợt 7 thuộc hạ mới (17/12): tờ AE/AF/AG như N/O/P nhưng nhãn tên nằm bên TRÁI chân dung (không có nhãn dưới).
    # Chân dung khai hộp cố định (`the`), cột nhãn trái bỏ bằng `tach`; 5 dáng còn lại có nhãn dưới như thường.
    **{k: dict(nguon=f"dot-7/{f}.png", ra="quan", giu_lo=True, lo_nho=150,
               the={f"{q}-the": h for q, h in zip(ds, hop)},
               o=[f"{q}-{d}" for q in ds for d in ["dung1", "dung2", "danh", "dau", "nga"]],
               chi_than={f"{q}-{d}" for q in ds for d in ["dung1", "dung2"]},
               giu_xam={f"{q}-{d}" for q in ("guong", "bia-mo") for d in ["dung1", "dung2", "danh", "dau", "nga"]},  # mặt gương, mặt bia xám nhạt như nền
               nhom=[[f"{q}-dung1", f"{q}-dung2"] for q in ds], tach=tc, no=4, sat_chu=65)  # chữ nhãn tờ này hơi tím
       for k, f, ds, hop, tc in [
           ("thuoc-ha-moi-r", "to-ae-thuoc-ha-r", ["am-tra", "sau-but", "sua-den", "goi-om", "meo-den"],
            [(152, 14, 330, 196), (152, 219, 330, 400), (152, 419, 330, 596), (152, 613, 330, 794), (152, 812, 330, 998)],
            [(0, 0, 150, 1024)]),
           ("thuoc-ha-moi-sr", "to-af-thuoc-ha-sr", ["cung-thu", "tien-ca", "guong", "bia-mo"],
            [(164, 14, 352, 227), (164, 257, 352, 483), (164, 514, 352, 728), (163, 759, 352, 974)],
            [(0, 0, 162, 1024)]),
           ("thuoc-ha-moi-ssr", "to-ag-thuoc-ha-ssr", ["rong-cam-do", "ba-dong", "ky-lan"],
            [(140, 38, 342, 296), (140, 346, 343, 608), (129, 665, 338, 952)],
            [(0, 0, 140, 640), (0, 640, 129, 1024)])]},
    # Đợt 8.1 (17/12): tờ AL việc làm: 6 icon việc (huy hiệu tròn), ba lô, túi đồ, cuộn báo cáo, biển vắng, đồng hồ cát, rương, mồi câu
    "viec-lam": dict(nguon="dot-8/to-al-viec-lam.png", ra="viec-lam", giu_lo=True, lo_nho=150, sat_chu=65, no=2,
                     tach=[(899, 288, 901, 334), (147, 626, 149, 666)],  # nhãn "Delivery", "Backpack" chữ dính liền dài quá: chẻ đôi cho máy nhận ra là chữ
                     o=["trong-vuon", "ban-dao", "luc-loi", "dua-thu", "ca-mo", "don-dep",
                        "ba-lo", "tui-do", "cuon", "cuon-mo", "bien-vang", "dong-ho",
                        "ruong-nho", "ruong-hiem", "moi-cau"]),
    # Đợt 8.2 (17/12): tờ AM bếp + 12 món + icon cho ăn. Món đặt tên theo id món trong js/bep-du-lieu.js
    "bep": dict(nguon="dot-8/to-am-bep-mon-an.png", ra="bep", giu_lo=True, lo_nho=150, sat_chu=65, gop_dong=True,
                mem={"khoi", "o"}, chi_lua={"lua1", "lua2"}, chi_than={"canh-nam"},  # chữ "Mushroom" sót dính vào bát
                o=["chao", "chao-xeo", "lua1", "lua2", "khoi", "chay",
                   "ca-nuong", "canh-nam", "goi-rong", "lau-gai", "banh-sen", "ot-xao-ot",
                   "com-nam-moc", "sup-ung", "ca-kho", "che-suong", "xien-cua", "lau-hon-loan",
                   "no-day", "no-het", "tim", "khoai", "o", "bat-sach"],
                nhom=[["lua1", "lua2"], ["chao", "chao-xeo"]]),
    # tờ Q: vòng triệu hồi, thẻ, mảnh, sao
    # Đập sâu ở vườn (17/12): tờ AP sâu 4 dáng, sâu vàng 4, sâu xanh 3, Sâu Mẹ 2 (quay trái), quạ trộm 3, muôi, bốp, lỗ đất, hũ mồi
    "sau-vuon": dict(nguon="sau-vuon/to-ap-sau-vuon.png", ra="sau-vuon", giu_lo=True, lo_nho=150, sat_chu=65,
                     bo_nhan=[(989, 34), (992, 230), (814, 419), (664, 746)],  # nét bụi, vệt chạy, khói xanh tưởng là chữ
                     o=[f"{s}-{d}" for s in ["sau", "vang"] for d in ["ngoi", "gam", "bep", "thut"]]
                       + ["xanh-ngoi", "xanh-gam", "xanh-bep", "me-bo", "me-chay", "qua-sa", "qua-mo", "qua-bay",
                          "muoi", "bop", "lo-dat", "hu-moi"]),
    # Đợt 8.3 (18/12): tờ AO đồ câu + 16 thứ câu được (cá vẽ nhìn sang trái). Tên thứ câu được theo id trong js/cau-du-lieu.js
    "cau-ca": dict(nguon="dot-8/to-ao-cau-ca.png", ra="cau-ca", giu_lo=True, lo_nho=150, sat_chu=65, gop_dong=True,
                   mem={"gon-nho", "gon-to"},
                   o=["can", "phao", "phao-chim", "toe", "gon-nho", "gon-to", "chop",
                      "ca-bun", "ca-ro-tim", "ca-thoi-loi", "ca-chep-ech", "luon-nen",
                      "cua-ma", "koi-trang", "doi-ray", "tre-phu-thuy", "vua-ao",
                      "ung", "lon", "thu-chai", "tat", "vit-nguyen", "tui-vang"]),
    # Đợt 9.2 (19/12): tờ AT dàn nhân vật phụ, 4 người × 3 nét mặt + 6 đồ; cột trái là thẻ tên (chữ nằm trong khung) → "the"
    "nhan-vat-phu": dict(nguon="dot-9/to-at-nhan-vat-phu.png", ra="nhan-vat-phu", giu_lo=True, lo_nho=150, sat_chu=65,
                         giu_xam={"me-hien", "me-cang", "me-khoc", "me-the"},  # tóc bạc gần màu nền: không đục lỗ
                         tach=[(1030, 512, 1032, 547), (450, 1031, 452, 1064)],  # chữ "Sweating", "Demanding" dính liền quá rộng: chẻ đôi
                         the={"ngai-the": (0, 20, 285, 260), "thue-the": (0, 285, 285, 545),
                              "me-the": (0, 560, 285, 790), "cd-the": (0, 820, 285, 1080)},
                         o=["ngai-dac-y", "ngai-cay", "ngai-cuoi", "thue-nghiem", "thue-dau", "thue-so",
                            "me-hien", "me-cang", "me-khoc", "cd-het", "cd-hai-long", "cd-doi",
                            "cau", "cau-reo", "giay-thue", "dau", "qua", "loa"]),
    "trieu-hoi": dict(nguon="dot-3/to-q-trieu-hoi.png", ra="trieu-hoi", giu_lo=True, lo_nho=150,
                      o=["vong", "vong-sang", "cot-R", "cot-SR", "cot-SSR", "lung-the", "khung-R", "khung-SR", "khung-SSR",
                         "manh-R", "manh-SR", "manh-SSR", "sao", "sao-rong", "ve"]),
}


def nen_cua(a):
    return np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)


def tim_nhan(a, m, gop_dong=False, khe=28, sat_chu=45):
    """Trả về danh sách hộp nhãn (x0,y0,x1,y1) và mặt nạ nét chữ."""
    lab, n = nd.label(m)
    sls = nd.find_objects(lab)
    lum = a.mean(2); sat = a.max(2) - a.min(2)
    chu = []
    for i, sl in enumerate(sls):
        h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
        if h > 40 or w > 110: continue
        px = lab[sl] == i + 1
        if px.sum() > 1500 or px.sum() < 4: continue
        if lum[sl][px].mean() > 120 or sat[sl][px].mean() > sat_chu: continue
        chu.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, i + 1))
    # gom chữ thành dòng: cùng đáy (±8), cách nhau < 28
    chu.sort(key=lambda c: (c[3], c[0]))
    dong = []
    for c in sorted(chu, key=lambda c: c[0]):
        for d in dong:
            if abs(d["day"] - c[3]) <= 10 and c[0] - d["x1"] < khe and d["x0"] - c[2] < khe:
                d["x0"] = min(d["x0"], c[0]); d["x1"] = max(d["x1"], c[2]); d["y0"] = min(d["y0"], c[1]); d["y1"] = max(d["y1"], c[3])
                d["day"] = max(d["day"], c[3]); d["ids"].append(c[4]); d["n"] += 1
                break
        else:
            dong.append(dict(x0=c[0], y0=c[1], x1=c[2], y1=c[3], day=c[3], ids=[c[4]], n=1))
    # nhãn có chữ dính liền thành một mảng ("seed"): nhận nếu cùng hàng với một nhãn khác (đáy lệch ≤ 12)
    nhieu = [d for d in dong if d["n"] >= 2 and d["x1"] - d["x0"] > 40]
    dong = nhieu + [d for d in dong if d["n"] == 1 and d["x1"] - d["x0"] >= 40 and d["y1"] - d["y0"] < 36
                    and any(abs(d["day"] - e["day"]) <= 12 for e in nhieu)]
    if gop_dong:
        # nhãn hai dòng ("Frost Lotus" / "(Rare)"): dòng dưới sát ngay dưới và chồng theo chiều ngang thì gộp vào dòng trên
        # cùng dòng, cách nhau một dấu gạch ("Forget-Me"): nối ngang trước
        dong.sort(key=lambda d: d["x0"])
        ngang = []
        for d in dong:
            t = next((t for t in ngang if abs(t["day"] - d["day"]) <= 16 and -4 <= d["x0"] - t["x1"] <= 4), None)
            if t: t["x1"] = d["x1"]; t["y0"] = min(t["y0"], d["y0"]); t["ids"] += d["ids"]
            else: ngang.append(d)
        dong = sorted(ngang, key=lambda d: d["y0"])
        gop = []
        for d in dong:
            for t in gop:
                if -12 <= d["y0"] - t["y1"] < 14 and d["y0"] > t["y0"] + 8 and min(d["x1"], t["x1"]) - max(d["x0"], t["x0"]) > 10:
                    t["x0"] = min(t["x0"], d["x0"]); t["x1"] = max(t["x1"], d["x1"]); t["y1"] = d["y1"]; t["day"] = d["day"]; t["ids"] += d["ids"]
                    break
            else:
                gop.append(d)
        dong = gop
    bo = np.isin(lab, [i for d in dong for i in d["ids"]])
    # dấu chấm chữ i, j nằm trong dải dòng
    for d in dong:
        sl = (slice(d["y0"] - 8, d["y1"] + 2), slice(d["x0"] - 2, d["x1"] + 2))
        bo[sl] |= m[sl] & (lum[sl] < 120)
    # xếp theo hàng (đáy lệch nhau < 30 là cùng hàng), trong hàng trái → phải
    hang, cuoi = [], None
    for d in sorted(dong, key=lambda d: d["y1"]):
        if cuoi is None or d["y1"] - cuoi >= 30: hang.append([])
        hang[-1].append(d); cuoi = d["y1"]
    return [d for h in hang for d in sorted(h, key=lambda d: d["x0"])], bo


def xoa_nen(a, bg, giu, thr=40, eat=2, lo_kin=True, nhe=False, bong=True, lo_nho=0, lo_xam=70):
    """a: ô ảnh RGB (int), giu: mặt nạ phần được phép giữ. Trả về RGBA uint8."""
    h, w = a.shape[:2]
    gan = np.abs(a - bg).sum(2) <= thr
    # loang từ mép trong vùng "gần màu nền"
    lab, _ = nd.label(gan)
    mep = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    seen = np.isin(lab, mep[mep > 0])
    if lo_kin: seen |= gan
    elif lo_nho:
        # chỉ xoá lỗ nền kín đủ to (khoảng trống giữa cành lá); đốm sáng nhỏ trên hình giữ lại
        # lỗ kín hay ngả ấm, sáng hơn nền chút: nới ngưỡng, nhưng phải xám (ít màu)
        # lo_xam: độ lệch nền tối đa của lỗ; tờ có lông thú trắng ngà gần màu nền (tờ W) thì hạ xuống cho khỏi thủng lông
        xam = (np.abs(a - bg).sum(2) <= lo_xam) & (a.max(2) - a.min(2) < 30)
        lb2, n2 = nd.label(xam)
        if n2:
            to = nd.sum(np.ones_like(lb2), lb2, range(1, n2 + 1)) >= lo_nho
            seen |= np.isin(lb2, np.where(to)[0] + 1)
    seen |= ~giu
    sat = a.max(2) - a.min(2); l = a.mean(2)
    ys = np.arange(h)[:, None] * np.ones((1, w))
    shad = (~seen) & (sat < 40) & (l > 110) & (l < bg.mean() - 3) & (ys > h * 0.7) & (not nhe) & bong
    for _ in range(eat):
        k = nd.binary_dilation(seen) & ~seen & (l > 90) & ~shad
        seen |= k
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = a.clip(0, 255)
    out[..., 3] = 255
    if nhe:
        # hơi nước: mờ dần theo độ khác nền thay vì cắt cứng
        d = np.abs(a - bg).sum(2)
        out[..., 3] = np.clip((d - 8) * 255 / 60, 0, 255).astype(np.uint8)
        out[~giu, 3] = 0
    out[seen, 3] = 0
    out[shad, :3] = VIEN; out[shad, 3] = 90
    out[out[..., 3] == 0, :3] = VIEN
    return out


def xoa_quang(img):
    """Bỏ mảng sáng nhạt, ngả ấm, ít màu (quầng sáng vẽ sau cành cây chín) từ 25 điểm ảnh trở lên."""
    rgb = img[..., :3].astype(int); op = img[..., 3] > 0
    sat = rgb.max(2) - rgb.min(2); l = rgb.mean(2)
    c = op & (sat < 55) & (l > 150) & (l < 240) & (rgb[..., 0] - rgb[..., 2] > 8)
    lb, n = nd.label(c)
    if n:
        to = nd.sum(np.ones_like(lb), lb, range(1, n + 1)) >= 25
        bo = np.isin(lb, np.where(to)[0] + 1)
        img = img.copy(); img[bo, 3] = 0; img[bo, :3] = VIEN
    return img


def ngon_lua(a):
    """Chỉ ngọn lửa (bỏ vòng đá, củi, quầng sáng nhạt): điểm cam/vàng rực + viền tối sát nó, phía trên mép đá."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sat = a.max(2) - a.min(2)
    lua = (r > 190) & (r - b > 90) & (sat > 100)
    lua = nd.binary_opening(lua, iterations=1)
    # mép đá: hàng đầu tiên từ trên xuống mà đá xám chiếm nhiều
    da = (sat < 30) & (a.mean(2) < 150) & (a.mean(2) > 50)
    hang = np.where(da.sum(1) > a.shape[1] * 0.25)[0]
    if len(hang): lua[hang[0] + 6:] = False
    vien = nd.binary_dilation(lua, iterations=3) & (a.mean(2) < 90)
    return nd.binary_fill_holes(lua | vien)


def sat_hop(img):
    ys, xs = np.where(img[..., 3] > 0)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def neo(img):
    """Điểm neo: đáy phần đặc (không tính bóng mờ), giữa các điểm ảnh đặc ở 6% hàng cuối."""
    dac = img[..., 3] == 255
    ys = np.where(dac.any(1))[0]
    y1 = ys.max()
    day = dac[max(0, y1 - max(3, int(img.shape[0] * 0.06))):y1 + 1]
    xs = np.where(day.any(0))[0]
    return float((xs.min() + xs.max()) / 2), float(y1 + 1)


def lech(goc, khac, phan=0.5, tam=6):
    """Dò (dx,dy) để phần dưới (chân) của 'khac' trùng 'goc' nhất, hai ảnh đã đặt theo điểm neo."""
    def phan_duoi(im):
        h = im.shape[0]; return im[int(h * (1 - phan)):]
    A = phan_duoi(goc).astype(float); B = phan_duoi(khac).astype(float)
    best = (1e18, 0, 0)
    H = max(A.shape[0], B.shape[0]) + 2 * tam; W = max(A.shape[1], B.shape[1]) + 2 * tam
    ca = np.zeros((H, W, 4)); ca[tam:tam + A.shape[0], tam:tam + A.shape[1]] = A
    for dy in range(-tam, tam + 1, 1):
        for dx in range(-tam, tam + 1, 1):
            cb = np.zeros((H, W, 4))
            y0 = tam + dy + (A.shape[0] - B.shape[0]); x0 = tam + dx
            if y0 < 0 or x0 < 0 or y0 + B.shape[0] > H or x0 + B.shape[1] > W: continue
            cb[y0:y0 + B.shape[0], x0:x0 + B.shape[1]] = B
            wa = (ca[..., 3] > 200) & (cb[..., 3] > 200)
            dif = (np.abs(ca[..., :3] - cb[..., :3]).sum(2) * wa).sum() + 300 * ((ca[..., 3] > 200) ^ (cb[..., 3] > 200)).sum()
            if dif < best[0]: best = (dif, dx, dy)
    return best[1], best[2]


def cat_to(ten, cfg):
    nguon = os.path.join(GOC, "thiet-ke/tham-khao", cfg["nguon"])
    im = Image.open(nguon).convert("RGB")
    if cfg.get("thu"):  # tờ vẽ to hơn tờ cùng bộ: thu nhỏ trước khi cắt
        im = im.resize((round(im.width * cfg["thu"]), round(im.height * cfg["thu"])), Image.LANCZOS)
    a = np.array(im).astype(int)
    bg = nen_cua(a)
    m = np.abs(a - bg).sum(2) > 40
    # tach: (x0, y0, x1, y1) dải mỏng giữa bóng chân và nhãn bị dính nhau (nét mờ nối liền), cắt rời ra
    for x0, y0, x1, y1 in cfg.get("tach", ()): m[y0:y1, x0:x1] = False
    the = {}
    for k, hop in cfg.get("the", {}).items():
        x0, y0, x1, y1 = hop[:4]
        o_m = np.zeros_like(m); o_m[y0:y1, x0:x1] = m[y0:y1, x0:x1]
        if len(hop) > 4 and hop[4]:
            giu = nd.binary_dilation(o_m, iterations=3)
        else:
            ll, nn = nd.label(nd.binary_dilation(o_m, iterations=2))
            giu = ll == (np.argmax(nd.sum(np.ones_like(ll), ll, range(1, nn + 1))) + 1)
            giu = nd.binary_fill_holes(giu)
        img = xoa_nen(a[y0:y1, x0:x1], bg, giu[y0:y1, x0:x1], lo_kin=False, lo_nho=cfg.get("lo_nho", 0), lo_xam=cfg.get("lo_xam", 70))
        bx0, by0, bx1, by1 = sat_hop(img)
        the[k] = img[by0:by1, bx0:bx1]
        a[giu] = bg; m[giu] = False
    dong, bo = tim_nhan(a, m, cfg.get("gop_dong", False), cfg.get("khe_chu", 28), cfg.get("sat_chu", 45))
    # bo_nhan: (x, y) góc trái trên của "nhãn" nhận nhầm (nét vẽ tối quanh hình), bỏ đi và trả nét về hình
    for x, y in cfg.get("bo_nhan", ()):
        sai = [d for d in dong if abs(d["x0"] - x) < 6 and abs(d["y0"] - y) < 6]
        for d in sai: dong.remove(d); bo[d["y0"] - 8:d["y1"] + 2, d["x0"] - 2:d["x1"] + 2] = False
    names = cfg["o"]
    if len(dong) != len(names):
        raise SystemExit(f"{ten}: thấy {len(dong)} nhãn, cần {len(names)}: " + str([(d["x0"], d["y0"], d["y1"]) for d in dong]))
    hinh = m & ~bo
    lab, n = nd.label(nd.binary_dilation(hinh, iterations=cfg.get("no", 6)))  # no: nới mảng; tờ vẽ sát nhau thì nới ít
    sls = nd.find_objects(lab)
    o = {k: [] for k in names}
    for i, sl in enumerate(sls):
        dt = (hinh[sl] & (lab[sl] == i + 1)).sum()
        if dt < 60: continue
        cy = (sl[0].start + sl[0].stop) / 2; cx = (sl[1].start + sl[1].stop) / 2
        # nhãn ngay dưới: đỉnh nhãn dưới tâm mảng, gần nhất theo khoảng cách
        duoi = [d["y0"] for d in dong if d["y0"] > cy - 10 and d["y0"] - sl[0].stop < 220]
        if not duoi: continue
        hang = min(duoi)  # dòng nhãn gần nhất phía dưới, rồi nhãn gần nhất theo chiều ngang trong dòng đó
        day = next(d["day"] for d in dong if d["y0"] == hang)  # so theo đáy chữ (nhãn to/nhỏ khác nhau ở đỉnh)
        k = min((abs((d["x0"] + d["x1"]) / 2 - cx), k) for k, d in enumerate(dong) if abs(d["y0"] - hang) < 30 or abs(d["day"] - day) < 30)[1]
        o[names[k]].append((i + 1, dt, sl))
    ra = os.path.join(GOC, "hinh", cfg["ra"]); os.makedirs(ra, exist_ok=True)
    anh = {}
    for k in names:
        mang = o[k]
        if not mang and k in cfg.get("bo", ()): continue
        if not mang: raise SystemExit(f"{ten}: ô {k} trống")
        if k in cfg.get("chi_than", ()): mang = [max(mang, key=lambda t: t[1])]
        ids = [t[0] for t in mang]
        y0 = min(t[2][0].start for t in mang); y1 = max(t[2][0].stop for t in mang)
        x0 = min(t[2][1].start for t in mang); x1 = max(t[2][1].stop for t in mang)
        y0, x0 = max(0, y0 - 4), max(0, x0 - 4); y1, x1 = min(a.shape[0], y1 + 4), min(a.shape[1], x1 + 4)
        giu = np.isin(lab[y0:y1, x0:x1], ids) & ~bo[y0:y1, x0:x1]
        vuong = k.endswith("-the") and cfg.get("khung_vuong")  # chân dung khung kín: không có lỗ nền nào
        if k in cfg.get("giu_xam", ()) or vuong: giu = nd.binary_fill_holes(giu)
        if k in cfg.get("chi_than", ()):
            # chỉ giữ mảng liền lớn nhất (nới 2 điểm ảnh), bỏ dấu vẽ rời quanh nhân vật
            ll, nn = nd.label(nd.binary_dilation(giu & hinh[y0:y1, x0:x1], iterations=2))
            if nn > 1:
                to = np.argmax(nd.sum(np.ones_like(ll), ll, range(1, nn + 1))) + 1
                giu &= nd.binary_fill_holes(ll == to)
        nhe = k in cfg.get("nhe", ())
        if k in cfg.get("chi_lua", ()): giu &= ngon_lua(a[y0:y1, x0:x1])
        mem = k in cfg.get("mem", ())
        img = xoa_nen(a[y0:y1, x0:x1], bg, giu, eat=0 if (nhe or mem) else 2, lo_kin=not (nhe or mem or cfg.get("giu_lo")), lo_nho=0 if k in cfg.get("giu_xam", ()) or vuong else cfg.get("lo_nho", 0), nhe=nhe, bong=not (mem or k in cfg.get("khong_bong", ())), lo_xam=cfg.get("lo_xam", 70))
        if k in cfg.get("xoa_quang", ()): img = xoa_quang(img)
        if k.endswith("-the") and cfg.get("khung_vuong"):
            # chân dung khung vuông: chỉ giữ các hàng/cột phủ kín phần lớn bề ngang (bỏ mẩu chữ nhãn sót dưới khung)
            op = img[..., 3] > 0
            hang = np.where(op.mean(1) > 0.6)[0]; cot = np.where(op.mean(0) > 0.6)[0]
            if len(hang) and len(cot): img = img[hang[0]:hang[-1] + 1, cot[0]:cot[-1] + 1]
        bx0, by0, bx1, by1 = sat_hop(img)
        anh[k] = img[by0:by1, bx0:bx1]
    anh.update(the)
    for k in cfg.get("bo", ()): anh.pop(k, None)
    if cfg.get("thu_sau"):  # cắt ở cỡ gốc (nhãn tách dễ hơn) rồi mới thu cho cùng cỡ bộ
        f = cfg["thu_sau"]
        anh = {k: np.array(Image.fromarray(v, "RGBA").resize((max(1, round(v.shape[1] * f)), max(1, round(v.shape[0] * f))), Image.LANCZOS)) for k, v in anh.items()}
    if cfg.get("lat"): anh = {k: (v if k in the else np.ascontiguousarray(v[:, ::-1])) for k, v in anh.items()}  # chân dung giữ chữ đọc được
    meta = {}
    for k, img in anh.items():
        ax, ay = neo(img)
        meta[k] = dict(w=img.shape[1], h=img.shape[0], ax=round(ax, 1), ay=round(ay, 1))
    # canh chân theo khung đầu nhóm
    for nhom in cfg.get("nhom", []):
        g = nhom[0]
        for k in nhom[1:]:
            A = anh[g]; B = anh[k]
            # đặt B sao cho neo trùng neo A rồi dò lệch nhỏ
            dx, dy = lech(_dat_theo_neo(A, meta[g]), _dat_theo_neo(B, meta[k]))
            meta[k]["ax"] = round(meta[k]["ax"] - dx, 1); meta[k]["ay"] = round(meta[k]["ay"] - dy, 1)
    for k, img in anh.items():
        Image.fromarray(img, "RGBA").save(os.path.join(ra, k + ".png"), optimize=True)
    # nhiều tờ cắt chung một thư mục (tờ I + tờ J → dich): gộp vào khung.json sẵn có, không ghi đè
    kf = os.path.join(ra, "khung.json")
    if os.path.exists(kf):
        with open(kf) as f: meta = {**json.load(f), **meta}
    with open(kf, "w") as f:
        json.dump(meta, f, ensure_ascii=False, indent=0)
    print(ten, "→ hinh/" + cfg["ra"], len(anh), "ảnh")


def _dat_theo_neo(img, mt, R=200):
    """Đặt ảnh lên khung vuông cố định, neo ở giữa đáy, để so hai khung cùng hệ toạ độ."""
    c = np.zeros((2 * R, 2 * R, 4), np.uint8)
    ox = int(round(R - mt["ax"])); oy = int(round(2 * R - 20 - mt["ay"]))
    h, w = img.shape[:2]
    sy0, sx0 = max(0, -oy), max(0, -ox)
    dy0, dx0 = max(0, oy), max(0, ox)
    hh = min(h - sy0, 2 * R - dy0); ww = min(w - sx0, 2 * R - dx0)
    c[dy0:dy0 + hh, dx0:dx0 + ww] = img[sy0:sy0 + hh, sx0:sx0 + ww]
    return c


# Cảnh nền: cắt về 16:9 (1536×864, đúng khung game). y0 = số hàng bỏ ở trên.
# Vườn giữ trọn trăng (y0=0), Sân trận bỏ 100 để mất hẳn mép trăng; Bản đồ giữ nguyên tấm, thu cho vừa cao, hai bên viền tối.
CANH = {"vuon": ("1-vuon.png", 0), "lo": ("2-lo.png", 82), "tiem": ("3-tiem.png", 82),
        "ban-do": ("4-ban-do.png", None), "tran": ("5-san-tran.png", 100),
        "ruong": ("6-ruong.png", 70), "tran-dam": ("7-san-tran-dam.png", "vua"),
        "tran-rung": ("8-san-tran-rung.png", "vua"), "tran-mo": ("9-san-tran-mo.png", "vua"),
        "tran-cang": ("10-san-tran-cang.png", "vua"), "tran-thu-do": ("11-san-tran-thu-do.png", "vua"),
        "can-tin": ("12-cang-tin.png", "vua"),  # Đợt 8.1: tờ AK
        "bo-ao": ("13-bo-ao.png", "vua")}  # Đợt 8.3: tờ AN


def cat_canh(ten):
    f, y0 = CANH[ten]
    im = Image.open(os.path.join(GOC, "thiet-ke/tham-khao/canh", f)).convert("RGB")
    if y0 == "vua":  # ảnh đã 16:9, chỉ thu về 1536×864
        out = im.resize((1536, 864), Image.LANCZOS)
    elif y0 is None:
        k = 864 / im.height; w = round(im.width * k)
        out = Image.new("RGB", (1536, 864), VIEN)
        out.paste(im.resize((w, 864), Image.LANCZOS), ((1536 - w) // 2, 0))
    else:
        out = im.crop((0, y0, 1536, y0 + 864))
    ra = os.path.join(GOC, "hinh/canh"); os.makedirs(ra, exist_ok=True)
    out.save(os.path.join(ra, ten + ".webp"), quality=88, method=6)
    print("cảnh", ten, "→ hinh/canh/" + ten + ".webp")


# Đợt 7 phiên 1 (17/12): tờ chiêu cuối AB, AC, AD. Mỗi hàng một thuộc hạ: nhãn tên bên TRÁI, rồi dáng tung chiêu, rồi hình hiệu ứng.
# Không có nhãn dưới ô nên cắt kiểu khác (cat_hang): bỏ chữ nhãn ở cột trái, chia hàng đều theo chiều cao tờ,
# trong hàng mảng nào có tâm bên trái `chia` (phần của bề ngang) là dáng, bên phải là hiệu ứng. Ra hinh/chieu-cuoi/<loại>-cc.png, <loại>-hu.png.
CHIEU_CUOI = {
    "cc-ab": dict(nguon="dot-7/to-ab-chieu-cuoi-san-r.png", chia=0.53, ds=["bu", "nhay", "qua", "ma-choi", "nam-lun", "ech-suong", "doi-no"]),
    "cc-ac": dict(nguon="dot-7/to-ac-chieu-cuoi-sr.png", chia=0.53, ds=["khong-dau", "buon-ran", "co-bang", "chuong-gio", "nen-thanh"]),
    "cc-ad": dict(nguon="dot-7/to-ad-chieu-cuoi-ssr.png", chia=0.53, ds=["hoang-hau-tro", "re-co-thu", "thuy-than", "thien-su", "bong-khong-ten"]),
    # 12 thuộc hạ mới: tờ AH, AI, AJ cùng kiểu
    "cc-ah": dict(nguon="dot-7/to-ah-chieu-cuoi-r.png", chia=0.5, tach=[(512, 0, 516, 250)], ds=["am-tra", "sau-but", "sua-den", "goi-om", "meo-den"]),
    "cc-ai": dict(nguon="dot-7/to-ai-chieu-cuoi-sr.png", chia=0.5, ds=["cung-thu", "tien-ca", "guong", "bia-mo"]),
    "cc-aj": dict(nguon="dot-7/to-aj-chieu-cuoi-ssr.png", chia=0.5, ds=["rong-cam-do", "ba-dong", "ky-lan"]),
}


def cat_hang(ten, cfg):
    a = np.array(Image.open(os.path.join(GOC, "thiet-ke/tham-khao", cfg["nguon"])).convert("RGB")).astype(int)
    H, W = a.shape[:2]
    bg = nen_cua(a)
    m = np.abs(a - bg).sum(2) > 40
    # chữ nhãn: mảng nhỏ, tối, ít màu, nằm ở cột trái
    lab, n = nd.label(m)
    lum = a.mean(2); sat = a.max(2) - a.min(2)
    for i, sl in enumerate(nd.find_objects(lab)):
        if sl[1].stop > W * 0.3 or sl[0].stop - sl[0].start > 44 or sl[1].stop - sl[1].start > 110: continue
        px = lab[sl] == i + 1
        if lum[sl][px].mean() < 120 and sat[sl][px].mean() < 50: m[sl] &= ~px
    # mẩu chữ sót ở cột nhãn (dấu chấm, nét rời)
    lab, n = nd.label(m)
    for i, sl in enumerate(nd.find_objects(lab)):
        if sl[1].stop < W * 0.22 and (lab[sl] == i + 1).sum() < 400: m[sl] &= lab[sl] != i + 1
    ds = cfg["ds"]; cao = H / len(ds)
    # ranh giữa hai hàng: chỗ thưa hình nhất quanh vạch chia đều (hàng vẽ không đều nhau)
    p = np.convolve(m[:, int(W * 0.2):].sum(1), np.ones(9) / 9, "same")
    ranh = [int(cao * (k - 0.55)) + int(np.argmin(p[int(cao * (k - 0.55)):int(cao * (k + 0.55))])) for k in range(1, len(ds))]
    dl = nd.binary_dilation(m, iterations=3)
    for r in ranh: dl[r - 1:r + 2] = False  # hai hàng sát nhau (chuông gió chạm vầng nến): cắt rời ở ranh
    for x0, y0, x1, y1 in cfg.get("tach", ()): dl[y0:y1, x0:x1] = False  # dáng chạm hiệu ứng (hơi ấm trà nối vào mây): cắt rời
    lab, n = nd.label(dl)
    o = {}
    for i, sl in enumerate(nd.find_objects(lab)):
        if ((lab[sl] == i + 1) & m[sl]).sum() < 30 or sl[1].stop < W * 0.2: continue  # mảng nhỏ / mẩu chữ nhãn
        cy = (sl[0].start + sl[0].stop) / 2; cx = (sl[1].start + sl[1].stop) / 2
        k = ds[sum(cy > r for r in ranh)] + ("-cc" if cx < W * cfg["chia"] else "-hu")
        o.setdefault(k, []).append((i + 1, sl))
    ra = os.path.join(GOC, "hinh/chieu-cuoi"); os.makedirs(ra, exist_ok=True)
    kf = os.path.join(ra, "khung.json")
    meta = json.load(open(kf)) if os.path.exists(kf) else {}
    for q in ds:
        for k in (q + "-cc", q + "-hu"):
            mang = o.get(k)
            if not mang: raise SystemExit(f"{ten}: ô {k} trống")
            y0 = max(0, min(t[1][0].start for t in mang) - 4); y1 = min(H, max(t[1][0].stop for t in mang) + 4)
            x0 = max(0, min(t[1][1].start for t in mang) - 4); x1 = min(W, max(t[1][1].stop for t in mang) + 4)
            giu = np.isin(lab[y0:y1, x0:x1], [t[0] for t in mang])
            if k.endswith("-hu"):
                # hiệu ứng (vòm sáng, cột sáng, vòng lông vũ): mờ dần theo độ khác nền, không cắt cứng ra lỗ loang lổ
                img = xoa_nen(a[y0:y1, x0:x1], bg, nd.binary_fill_holes(nd.binary_dilation(giu, iterations=4)), nhe=True, lo_kin=False, bong=False)
            else:
                img = xoa_nen(a[y0:y1, x0:x1], bg, giu, lo_kin=False, lo_nho=150, bong=False)
            bx0, by0, bx1, by1 = sat_hop(img); img = img[by0:by1, bx0:bx1]
            Image.fromarray(img, "RGBA").save(os.path.join(ra, k + ".png"), optimize=True)
            meta[k] = dict(w=img.shape[1], h=img.shape[0], ax=round(img.shape[1] / 2, 1), ay=float(img.shape[0]))
    with open(kf, "w") as f: json.dump(meta, f, ensure_ascii=False, indent=0)
    print(ten, "→ hinh/chieu-cuoi", 2 * len(ds), "ảnh")


if __name__ == "__main__":
    ds = sys.argv[1:] or list(BANG_TO) + list(CANH) + list(CHIEU_CUOI)
    for t in ds:
        if t in CANH: cat_canh(t)
        elif t in CHIEU_CUOI: cat_hang(t, CHIEU_CUOI[t])
        else: cat_to(t, BANG_TO[t])
