"""Cắt tờ AU (khung giao diện, Clair gửi 19/12/2026) ra hinh/khung/.
Chạy: python3 thiet-ke/cat/cat-khung.py   (cần Pillow, numpy, scipy)
Tờ này không cắt bằng cat.py vì nhiều mảnh dính nhãn / nét đứt: khai hộp tay ở O (x, y, rộng, cao trên tờ gốc 1199×1312).
Xoá nền xám bằng cách loang từ mép hộp; vùng chữ nhãn lọt trong hộp (dải lụa tiêu đề) xoá theo XOA_CHU.
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NGUON = os.path.join(GOC, "thiet-ke/tham-khao/khung/to-au-khung.png")
RA = os.path.join(GOC, "hinh/khung")
NEN = np.array([207, 205, 208])

O = {
    "bang": (17, 7, 466, 277),
    "dai-tieu-de": (32, 323, 607, 162),
    "nut-dong": (752, 336, 107, 107),
    "nut-i": (987, 343, 93, 96),
    "nut": (16, 513, 277, 92),
    "nut-an": (316, 513, 277, 92),
    "nut-chinh": (609, 512, 277, 93),
    "nut-tat": (904, 513, 276, 92),
    "tab": (42, 680, 242, 91),
    "tab-chon": (305, 676, 231, 95),
    "o-ben": (599, 669, 103, 101),
    "o-ben-chon": (750, 668, 106, 102),
    "thanh-ben": (902, 643, 68, 158),
    "dau-do": (1033, 667, 116, 113),
    "the-san": (36, 847, 202, 241),
    "the-r": (270, 841, 202, 244),
    "the-sr": (498, 838, 210, 249),
    "the-ssr": (726, 838, 228, 250),
    "gach": (95, 1175, 464, 52),
    "o-do": (672, 1144, 116, 107),
}
# chữ nhãn lọt trong hộp (toạ độ trong hộp): xoá trắng cả ô chữ nhật này
XOA_CHU = {"dai-tieu-de": [(200, 118, 215, 44)], "bang": [(190, 262, 120, 15)]}


def cat(ten, hop):
    x, y, w, h = hop
    a = np.array(Image.open(NGUON).convert("RGB"))[y:y + h, x:x + w].astype(int)
    xam = np.abs(a - NEN).sum(2) < 48
    # loang nền từ mép: chỉ xoá vùng xám nối ra mép hộp
    lab, _ = nd.label(xam)
    mep = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    nen = np.isin(lab, list(mep))
    for (cx, cy, cw, ch) in XOA_CHU.get(ten, []):
        vung = np.zeros_like(nen); vung[cy:cy + ch, cx:cx + cw] = True
        nen |= vung
    # ăn 1 điểm ảnh viền sáng sát nền (khử quầng xám)
    vien = nd.binary_dilation(nen) & ~nen & (a.sum(2) > 450)
    nen |= vien
    anpha = np.where(nen, 0, 255).astype(np.uint8)
    out = np.dstack([a.astype(np.uint8), anpha])
    im = Image.fromarray(out, "RGBA")
    bb = im.getbbox()
    im.crop(bb).save(os.path.join(RA, ten + ".png"))
    return im.crop(bb).size


if __name__ == "__main__":
    os.makedirs(RA, exist_ok=True)
    for ten, hop in O.items():
        print(ten, cat(ten, hop))
