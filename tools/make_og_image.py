"""產生 1200 × 630 的社群分享封面 og-image.png。

用法：python tools/make_og_image.py
需要 Pillow（pip install pillow）與 Noto Serif TC / Noto Sans TC 字型；
找不到時會改用微軟正黑體。
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT_DIRS = [Path("C:/Windows/Fonts"), Path.home() / "AppData/Local/Microsoft/Windows/Fonts",
             Path("/usr/share/fonts"), Path("/Library/Fonts")]


def find_font(names):
    for d in FONT_DIRS:
        for n in names:
            p = d / n
            if p.exists():
                return p
    raise SystemExit("找不到中文字型：" + ", ".join(names))


def font(names, size, weight=None):
    f = ImageFont.truetype(str(find_font(names)), size)
    if weight is not None:
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
    return f


W, H = 1200, 630
img = Image.new("RGB", (W, H), "#F7F4ED")
d = ImageDraw.Draw(img)

serif_b = font(["NotoSerifTC-VF.ttf", "NotoSerifTC-Bold.otf", "msjhbd.ttc"], 66, 700)
serif_s = font(["NotoSerifTC-VF.ttf", "NotoSerifTC-Regular.otf", "msjh.ttc"], 28, 500)
sans = font(["NotoSansTC-VF.ttf", "NotoSansTC-Regular.otf", "msjh.ttc"], 24, 400)

# 左側文字
d.text((80, 92), "Work, Income & Well-being", font=sans, fill="#66675E")
d.text((80, 150), "喜歡的工作、", font=serif_b, fill="#303830")
d.text((80, 240), "足夠的收入，", font=serif_b, fill="#303830")
d.text((80, 330), "就能讓人滿足嗎？", font=serif_b, fill="#303830")
d.rectangle((80, 446, 144, 450), fill="#91A98B")
d.text((80, 478), "重新思考工作、收入、公平與幸福感", font=serif_s, fill="#4d544d")
d.text((80, 530), "互動式四象限｜個人思考地圖", font=sans, fill="#66675E")

# 右側四象限
x0, y0, s = 760, 135, 360
h = s // 2
d.rectangle((x0, y0, x0 + h - 3, y0 + h - 3), fill="#E8DDBF")
d.rectangle((x0 + h + 3, y0, x0 + s, y0 + h - 3), fill="#D9E5D4")
d.rectangle((x0, y0 + h + 3, x0 + h - 3, y0 + s), fill="#EAD6D0")
d.rectangle((x0 + h + 3, y0 + h + 3, x0 + s, y0 + s), fill="#D8E2E8")
# 虛線路徑與定位點
pts = [(x0 + 60, y0 + 290), (x0 + 150, y0 + 230), (x0 + 220, y0 + 150), (x0 + 280, y0 + 90)]
for (ax, ay), (bx, by) in zip(pts, pts[1:]):
    steps = 8
    for i in range(0, steps, 2):
        t1, t2 = i / steps, (i + 1) / steps
        d.line((ax + (bx - ax) * t1, ay + (by - ay) * t1, ax + (bx - ax) * t2, ay + (by - ay) * t2), fill="#303830", width=3)
d.ellipse((x0 + 268, y0 + 78, x0 + 292, y0 + 102), fill="#303830")
d.ellipse((x0 + 228, y0 + 258, x0 + 252, y0 + 282), outline="#303830", width=3)
d.ellipse((x0 + h - 110, y0 + h - 110, x0 + h + 110, y0 + h + 110), outline="#9BAFBE", width=2)

out = ROOT / "og-image.png"
img.save(out, optimize=True)
print("saved", out)
