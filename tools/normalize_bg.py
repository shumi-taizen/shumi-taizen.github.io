#!/usr/bin/env python3
"""挿絵の背景色を #e3eaff（サイトの --sky）にそろえる。

使い方: python3 tools/normalize_bg.py img/H041.webp [img/H042.webp ...] [--out DIR]
- 周り8pxの明るい画素の中央値を「今の背景色」とみなし、
  それに近い色の画素だけを目標色の方へずらす（紙の質感や輪郭はそのまま残る）。
- 何度かけても結果は変わらない（すでにそろっていれば何もしない）。
"""
import sys, os, argparse
import numpy as np
from PIL import Image

TARGET = np.array([0xe3, 0xea, 0xff], dtype=np.float32)
T1, T2 = 22.0, 48.0   # この距離までは全部ずらし、T2で0になる

def estimate_bg(a):
    h, w, _ = a.shape
    r = 8
    ring = np.concatenate([a[:r].reshape(-1, 3), a[-r:].reshape(-1, 3),
                           a[:, :r].reshape(-1, 3), a[:, -r:].reshape(-1, 3)])
    light = ring[ring.sum(1) > 480]          # 主題が端にかかっている部分を除く
    if len(light) < len(ring) * 0.2:
        light = ring
    bg = np.median(light, 0)
    # 中央値のまわりにまとまる画素だけでもう一度
    near = light[np.linalg.norm(light - bg, axis=1) < 25]
    return np.median(near, 0) if len(near) else bg

def normalize(path, out=None):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    bg = estimate_bg(a)
    shift = TARGET - bg
    if np.linalg.norm(shift) < 3:
        print(f'{path}: そろっています'); 
        if out: im.save(out, 'WEBP', quality=82)
        return
    d = np.linalg.norm(a - bg, axis=2)
    w = np.clip((T2 - d) / (T2 - T1), 0, 1)[..., None]
    b = np.clip(a + w * shift, 0, 255).round().astype(np.uint8)
    Image.fromarray(b).save(out or path, 'WEBP', quality=82)
    print(f'{path}: #%02x%02x%02x → #e3eaff' % tuple(int(x) for x in bg))

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('files', nargs='+')
    p.add_argument('--out')
    o = p.parse_args()
    for f in o.files:
        normalize(f, os.path.join(o.out, os.path.basename(f)) if o.out else None)
