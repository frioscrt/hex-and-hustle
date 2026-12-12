"""Tờ xem nhanh kết quả cắt: mỗi ảnh đặt theo điểm neo trên nền tối, vạch đỏ = đáy chân, vạch xanh = neo x.
python3 thiet-ke/cat/xem.py hinh/phu-thuy/nu-tre ra.png"""
import json, sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
meta = json.load(open(os.path.join(d, "khung.json")))
CW = max(int(max(m["w"] for m in meta.values()) * 1.1), 200); CH = max(int(m["h"] for m in meta.values()) + 40, 200) if False else int(max(m["h"] for m in meta.values()) + 50)
cols = min(5, len(meta)); rows = (len(meta) + cols - 1) // cols
S = Image.new("RGBA", (CW * cols, CH * rows), (58, 42, 70, 255)); dr = ImageDraw.Draw(S)
for i, (k, m) in enumerate(meta.items()):
    cx = (i % cols) * CW + CW // 2; by = (i // cols) * CH + CH - 25
    im = Image.open(os.path.join(d, k + ".png"))
    S.alpha_composite(im, (int(round(cx - m["ax"])), int(round(by - m["ay"]))))
    dr.line([(cx - CW // 2 + 4, by), (cx + CW // 2 - 4, by)], fill=(255, 60, 60), width=1)
    dr.line([(cx, by - 8), (cx, by + 8)], fill=(80, 220, 255), width=1)
    dr.text((cx - CW // 2 + 6, by + 6), k, fill=(255, 255, 255))
S.save(out)
