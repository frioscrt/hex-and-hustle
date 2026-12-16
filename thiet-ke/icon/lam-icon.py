"""Làm icon game (màn hình chính iPhone, tab trình duyệt) từ hình đã cắt.
Chạy: python3 thiet-ke/icon/lam-icon.py [nguon]   (nguon: pt | noi | lo; mặc định pt)
Ra: icon/icon-512.png, icon-192.png, apple-touch-icon.png (180), favicon-32.png
và thiet-ke/icon/xem-thu.png (so 3 bản cạnh nhau)."""
import sys, os
from PIL import Image, ImageDraw, ImageFilter

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NGUON = {
    "pt": ("hinh/phu-thuy/nu-tre/portrait.png", 0.98, 0.58),   # file, độ rộng so với khung, tâm dọc
    "noi": ("hinh/do/noi-lua/noi-dat-soi1.png", 0.80, 0.55),
    "lo": ("hinh/icon/hon-loan.png", 0.62, 0.52),
}
VIEN = (0x1c, 0x14, 0x26)

def nen(c):
    """Nền tím tối, sáng dần vào giữa, có quầng xanh độc."""
    im = Image.new("RGB", (c, c), VIEN)
    q = Image.new("L", (c, c), 0)
    ImageDraw.Draw(q).ellipse([c*0.12, c*0.14, c*0.88, c*0.90], fill=255)
    q = q.filter(ImageFilter.GaussianBlur(c*0.14))
    im.paste(Image.new("RGB", (c, c), (0x4a, 0x2a, 0x66)), (0, 0), q)
    q2 = Image.new("L", (c, c), 0)
    ImageDraw.Draw(q2).ellipse([c*0.25, c*0.55, c*0.75, c*0.95], fill=150)
    q2 = q2.filter(ImageFilter.GaussianBlur(c*0.12))
    im.paste(Image.new("RGB", (c, c), (0x5f, 0xb0, 0x3a)), (0, 0), q2)
    return im

def lam(ten, c=512):
    f, rong, tam = NGUON[ten]
    h = Image.open(os.path.join(GOC, f)).convert("RGBA")
    h = h.crop(h.getbbox())
    tl = c * rong / max(h.width, h.height * 0.9)
    h = h.resize((round(h.width*tl), round(h.height*tl)), Image.LANCZOS)
    im = nen(c).convert("RGBA")
    x = (c - h.width)//2
    y = round(c*tam - h.height/2)
    if ten == "pt":
        y = c - h.height  # chân dung chạm đáy
    bong = Image.new("RGBA", im.size, (0, 0, 0, 0))
    a = h.split()[3].point(lambda v: v*0.6)
    bong.paste((0, 0, 0, 255), (x, y + c//60), a)
    im = Image.alpha_composite(im, bong.filter(ImageFilter.GaussianBlur(c/80)))
    im.alpha_composite(h, (x, y))
    return im.convert("RGB")

if __name__ == "__main__":
    chon = sys.argv[1] if len(sys.argv) > 1 else "pt"
    ra = os.path.join(GOC, "icon"); os.makedirs(ra, exist_ok=True)
    to = lam(chon, 1024)
    for ten, c in (("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180), ("favicon-32.png", 32)):
        to.resize((c, c), Image.LANCZOS).save(os.path.join(ra, ten), optimize=True)
    ba = [lam(k, 360) for k in NGUON]
    xem = Image.new("RGB", (360*3 + 80, 400), (240, 236, 244))
    for i, b in enumerate(ba):
        m = Image.new("L", (360, 360), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, 359, 359], 80, fill=255)  # bo góc như iPhone
        xem.paste(b, (20 + i*380, 20), m)
    xem.save(os.path.join(GOC, "thiet-ke/icon/xem-thu.png"))
    print("xong:", chon)
