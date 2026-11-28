"""Regenerate the local application icon. Pillow is a development-only dependency."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root = Path(__file__).resolve().parents[1]
image = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
d = ImageDraw.Draw(image)
d.rounded_rectangle((58, 58, 966, 966), radius=210, fill='#172330', outline='#40505e', width=6)
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia Bold.ttf', 430)
d.text((158, 230), 'mr', font=font, fill='#f0eee7', stroke_width=0)
d.ellipse((780, 590, 850, 660), fill='#e1ac62')
d.line([(200, 790), (380, 735), (530, 795), (748, 724)], fill='#e1ac62', width=10)
for x,y in [(200,790),(380,735),(530,795),(748,724)]:
    d.ellipse((x-17,y-17,x+17,y+17), fill='#172330', outline='#e1ac62', width=6)
image.save(root/'native/AppIcon.icns',format='ICNS')
print(root/'native/AppIcon.icns')
