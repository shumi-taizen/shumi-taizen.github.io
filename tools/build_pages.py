#!/usr/bin/env python3
"""趣味ごとの共有用ページ（h/H001/index.html）と共有画像（og/H001.jpg）を作る。

使い方: python3 tools/build_pages.py   （リポジトリの一番上で実行）
- data/index.json の batches から趣味を読み、全件のページと sitemap.xml を作り直す。
- 共有画像は、名前・分類・説明・挿絵が変わったものだけ作り直す（og/manifest.json で見分ける）。
- 趣味が増えると GitHub Actions（.github/workflows/pages.yml）がこれを動かしてコミットする。
"""
import hashlib, html, json, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://shumi-taizen.github.io/"
FONTS = os.path.join(ROOT, "tools", "fonts")
BLUE = (35, 71, 200); SKY = (227, 234, 255); TOM = (255, 90, 54); W = (255, 255, 255)


def load():
    idx = json.load(open(os.path.join(ROOT, "data", "index.json"), encoding="utf-8"))
    hs = {}
    for b in idx["batches"]:
        for h in json.load(open(os.path.join(ROOT, b), encoding="utf-8")):
            hs[h["id"]] = h
    cats = {c["id"]: c["name"] for c in idx["cats"]}
    return [hs[k] for k in sorted(hs, key=lambda x: int(x[1:]))], cats


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, "ZenMaruGothic-%s.ttf" % name), size)


def wrap(d, text, f, width, lines):
    """日本語を1文字ずつ詰めて折り返す。入りきらなければ最後の行を…で切る。"""
    out, cur = [], ""
    for ch in text:
        if d.textlength(cur + ch, font=f) > width:
            out.append(cur); cur = ch
            if len(out) == lines:
                break
        else:
            cur += ch
    else:
        out.append(cur)
    if len(out) > lines or (len(out) == lines and "".join(out) != text):
        out = out[:lines]
        last = out[-1]
        while last and d.textlength(last + "…", font=f) > width:
            last = last[:-1]
        out[-1] = last + "…"
    return out


def og_image(h, catname, path):
    im = Image.new("RGB", (1200, 630), BLUE)
    d = ImageDraw.Draw(im)
    # 右：挿絵
    s = 470; x0 = 1200 - 64 - s; y0 = (630 - s) // 2
    src = os.path.join(ROOT, "img", h["id"] + ".webp")
    if os.path.exists(src):
        t = Image.open(src).convert("RGB").resize((s, s), Image.LANCZOS)
        m = Image.new("L", (s * 4, s * 4), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, s * 4 - 1, s * 4 - 1], radius=160, fill=255)
        im.paste(t, (x0, y0), m.resize((s, s), Image.LANCZOS))
    else:
        d.rounded_rectangle([x0, y0, x0 + s, y0 + s], radius=40, fill=SKY)
    # 左：文字
    L = 64; maxw = x0 - L - 48
    f_tag = font("Bold", 26)
    tag = catname + "・" + h["sub"]
    tw = d.textlength(tag, font=f_tag)
    d.rounded_rectangle([L, 72, L + tw + 40, 72 + 48], radius=24, fill=SKY)
    d.text((L + 20, 72 + 24), tag, font=f_tag, fill=BLUE, anchor="lm")
    size = 84
    while size > 44 and d.textlength(h["name"], font=font("Black", size)) > maxw:
        size -= 4
    f_name = font("Black", size)
    name_lines = wrap(d, h["name"], f_name, maxw, 2)
    y = 150
    for ln in name_lines:
        d.text((L, y), ln, font=f_name, fill=W); y += int(size * 1.2)
    f_orig = font("Medium", 24)
    orig = wrap(d, h.get("orig", ""), f_orig, maxw, 1)[0]
    d.text((L, y + 10), orig, font=f_orig, fill=(200, 212, 255)); y += 62
    f_sum = font("Medium", 27)
    for ln in wrap(d, h["summary"], f_sum, maxw, 4 if len(name_lines) == 1 else 3):
        d.text((L, y), ln, font=f_sum, fill=W); y += 44
    # 下：サイト名
    f_logo = font("Black", 34)
    d.text((L, 630 - 64), "趣味大全", font=f_logo, fill=W, anchor="ls")
    lw = d.textlength("趣味大全", font=f_logo)
    d.text((L + lw + 16, 630 - 66), "世界中の趣味を集めた図鑑", font=font("Bold", 20), fill=(200, 212, 255), anchor="ls")
    im.save(path, "JPEG", quality=86, optimize=True, progressive=True)


def page(h, catname):
    e = lambda s: html.escape(str(s or ""), quote=True)
    url = SITE + "h/" + h["id"] + "/"
    title = h["name"] + "｜趣味大全"
    desc = h["summary"]
    return f"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="趣味大全">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{e(url)}">
<meta property="og:image" content="{SITE}og/{h['id']}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(h['name'])}（{e(catname)}・{e(h['sub'])}）">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta name="theme-color" content="#2347c8">
<script>location.replace('/#{h['id']}')</script>
<style>body{{margin:0;font:16px/1.8 system-ui,sans-serif;color:#141a33;max-width:40em;padding:32px 20px;margin:auto}}a{{color:#2347c8}}</style>
</head>
<body>
<p><a href="/">趣味大全</a> ／ {e(catname)}・{e(h['sub'])}</p>
<h1>{e(h['name'])}</h1>
<p>{e(desc)}</p>
<p><a href="/#{h['id']}">{e(h['name'])}のページを開く</a></p>
</body>
</html>
"""


def main():
    hs, cats = load()
    os.makedirs(os.path.join(ROOT, "og"), exist_ok=True)
    mpath = os.path.join(ROOT, "og", "manifest.json")
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    made = 0
    for h in hs:
        cn = cats.get(h["cat"], "")
        imgp = os.path.join(ROOT, "img", h["id"] + ".webp")
        key = json.dumps([h["name"], h.get("orig"), cn, h["sub"], h["summary"], 3], ensure_ascii=False)
        if os.path.exists(imgp):
            key += hashlib.sha1(open(imgp, "rb").read()).hexdigest()
        sig = hashlib.sha1(key.encode()).hexdigest()
        out = os.path.join(ROOT, "og", h["id"] + ".jpg")
        if man.get(h["id"]) != sig or not os.path.exists(out):
            og_image(h, cn, out); man[h["id"]] = sig; made += 1
        d = os.path.join(ROOT, "h", h["id"]); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page(h, cn))
    json.dump(man, open(mpath, "w"), indent=1, sort_keys=True)
    urls = [SITE] + [SITE + "h/" + h["id"] + "/" for h in hs]
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join("<url><loc>%s</loc></url>\n" % u for u in urls) + "</urlset>\n")
    print("趣味 %d 件のページを作成、共有画像を %d 件作り直しました" % (len(hs), made))


if __name__ == "__main__":
    sys.exit(main())
