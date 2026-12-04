"""Gera a logo e os ícones do VANTYX a partir do V vetorial (o mesmo do componente Logo).

Uso (dentro de mobile/):  python scripts/make-brand.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / 'assets' / 'images'
BRAND = ROOT.parent / 'brand'
FONT = ROOT / 'node_modules/@expo-google-fonts/barlow-condensed/900Black_Italic/BarlowCondensed_900Black_Italic.ttf'

SCORE = (242, 194, 48, 255)   # amarelo placar  #F2C230
INK = (18, 20, 25, 255)       # grafite         #121419
CHALK = (244, 244, 242, 255)  # giz             #F4F4F2
CLEAR = (0, 0, 0, 0)

# O V em viewBox 120x89 (src/broadcast.tsx > Logo)
V = [[(0, 0), (36, 0), (76, 64), (60, 89)], [(86, 0), (120, 0), (104, 25), (120, 50), (86, 50), (70, 25)]]
SS = 4  # supersampling para bordas lisas


def mark(draw, cx, cy, width, color):
    s = width / 120
    ox, oy = cx - 60 * s, cy - 44.5 * s
    for poly in V:
        draw.polygon([(ox + x * s, oy + y * s) for x, y in poly], fill=color)


def canvas(size, bg, radius=0):
    big = Image.new('RGBA', (size * SS, size * SS), CLEAR)
    d = ImageDraw.Draw(big)
    if radius:
        d.rounded_rectangle([0, 0, size * SS - 1, size * SS - 1], radius=radius * SS, fill=bg)
    elif bg != CLEAR:
        d.rectangle([0, 0, size * SS, size * SS], fill=bg)
    return big, d


def save(big, size, path):
    big.resize((size, size), Image.LANCZOS).save(path)


def square(size, bg, fg, mark_ratio, radius=0, path=None):
    big, d = canvas(size, bg, radius)
    mark(d, size * SS / 2, size * SS / 2, size * SS * mark_ratio, fg)
    save(big, size, path)


IMG.mkdir(parents=True, exist_ok=True)
BRAND.mkdir(exist_ok=True)

# Ícone do app: placa amarela com o V grafite (o sistema arredonda os cantos).
square(1024, SCORE, INK, 0.56, path=IMG / 'icon.png')
# Android adaptativo: fundo amarelo e V dentro da área segura (66%).
square(1024, SCORE, CLEAR, 0, path=IMG / 'android-icon-background.png')
square(1024, CLEAR, INK, 0.40, path=IMG / 'android-icon-foreground.png')
square(1024, CLEAR, CHALK, 0.40, path=IMG / 'android-icon-monochrome.png')
# Splash: V amarelo sobre o fundo grafite do app.
square(400, CLEAR, SCORE, 0.8, path=IMG / 'splash-icon.png')
# Favicon: placa amarela arredondada, V grande para ler a 16px.
square(196, SCORE, INK, 0.66, radius=44, path=IMG / 'favicon.png')

# Logo completa (marca + palavra), em grafite e em claro.
def lockup(bg, v_color, word_color, path, w=1600, h=600):
    big = Image.new('RGBA', (w * SS, h * SS), bg)
    d = ImageDraw.Draw(big)
    font = ImageFont.truetype(str(FONT), 300 * SS)
    word = 'VANTYX'
    tw = d.textlength(word, font=font)
    mw = 300 * SS
    gap = 70 * SS
    x0 = (w * SS - (mw + gap + tw)) / 2
    mark(d, x0 + mw / 2, h * SS / 2, mw, v_color)
    asc, desc = font.getmetrics()
    d.text((x0 + mw + gap, h * SS / 2 - (asc - desc * 0.2) / 2 - 52 * SS), word, font=font, fill=word_color)
    big.resize((w, h), Image.LANCZOS).save(path)


lockup(INK, SCORE, CHALK, BRAND / 'vantyx-logo.png')
lockup(CHALK, INK, INK, BRAND / 'vantyx-logo-claro.png')
square(1024, SCORE, INK, 0.56, radius=230, path=BRAND / 'vantyx-icone.png')

svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 89">' + ''.join(
    f'<polygon points="{" ".join(f"{x},{y}" for x, y in p)}" fill="#F2C230"/>' for p in V) + '</svg>\n'
(BRAND / 'vantyx-marca.svg').write_text(svg, encoding='utf-8')
print('ok')

# favicon.ico da web (Expo serve a pasta public/ como está).
(ROOT / 'public').mkdir(exist_ok=True)
Image.open(IMG / 'favicon.png').save(ROOT / 'public' / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
