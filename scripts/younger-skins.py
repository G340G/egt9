#!/usr/bin/env python3
"""Younger faces (egt9). The skins share one UV map, so an older skin can borrow a younger one, keep its own
colour and its own hair, and lose the shadows under the eyes. Run on the skins as scripts/build-heads.py leaves them:
    python3 scripts/younger-skins.py <folder of the built skins> assets/heads
The same amounts, for the shapes, are in YOUNGER in js/heads.js."""
import sys, numpy as np
from PIL import Image, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
MIX = {'ines': ('marta', .85), 'ottavio': ('first', .55), 'anna': ('livia', .55), 'sergio': ('dario', .3), 'pino': ('dario', .35), 'walter': ('pino', .7), 'franco': ('sergio', .5), 'the_widow': ('marta', .75)}
EYES = {'dario': .85, 'gabri': .9, 'livia': .8, 'marta': .85, 'ines': .8, 'anna': .8, 'sergio': .75, 'pino': .75, 'walter': .7, 'ottavio': .5, 'franco': .55, 'the_widow': .7, 'tobia': .7}
load = lambda k: np.asarray(Image.open(f'{SRC}/{k}.jpg').convert('RGB')).astype(np.float32)
blur = lambda a, r: np.asarray(Image.fromarray(a.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
Y, X = np.mgrid[0:1024, 0:1024].astype(np.float32)
soft = lambda cx, cy, rx, ry: np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2) ** 2)
tone = lambda a: a[300:345, 560:640].reshape(-1, 3).mean(0)              # the cheek, where nobody has a beard or a shadow
cheek = np.clip(sum(soft(x, 372, 150, 260) for x in (330, 690)) + soft(512, 560, 170, 120) + soft(512, 230, 330, 230), 0, 1)
for k in EYES:
    a = load(k)
    if k in MIX:
        d, q = MIX[k]; b = load(d); b = b * (tone(a) / tone(b)); lum = a.mean(2)
        w = np.full_like(cheek, q) if k == 'ines' else q * cheek        # her hair is not grey any more
        a = a * (1 - w[..., None]) + b * w[..., None]
    # under the eyes (the picture is upside down: the cheek is above the eye, at a smaller y)
    low = blur(a, 14); ref = np.stack([a[300:340, x - 30:x + 30].reshape(-1, 3).mean(0) for x in (380, 644)])
    for i, x in enumerate((398, 630)):
        w = EYES[k] * soft(x, 396, 62, 34)[..., None] * (1 - soft(x, 446, 36, 26)[..., None] * .8)
        a = a + (ref[i] * .985 - low) * w * .85
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{OUT}/{k}.jpg', quality=88)
