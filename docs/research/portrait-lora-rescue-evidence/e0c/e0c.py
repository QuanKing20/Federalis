import json, sys
from pathlib import Path
src = Path(r'D:/Documents/Republic/Portrait-Rescue-E0/e0.py').read_text().rsplit('\nmain()', 1)[0]
exec(src)
OUTB = OUT / 'E0b'
S = STYLE + ', '
CH = {
 'c1_f28': ('woman, age 28 years old, East Asian, oval face, black shoulder-length hair with bangs, round glasses, smooth youthful skin, mustard yellow cardigan over white shirt', 'pale sage green background'),
 'c2_m34': ('man, age 34 years old, Black, square jaw, short tight curly black hair, trimmed beard, smooth skin, burgundy sweater over collared shirt', 'warm grey background'),
 'c3_f41': ('woman, age 41 years old, Latina, heart-shaped face, wavy auburn hair worn loose, light freckles, faint smile lines, forest green wrap dress', 'dusty rose background'),
 'c4_m52': ('man, age 52 years old, white, round face, receding salt-and-pepper hair, clean shaven, rimless glasses, charcoal suit with pale blue tie', 'deep navy background'),
 'c5_f58': ('woman, age 58 years old, Black, long face, short natural grey afro, visible laugh lines, bold red blouse', 'warm ochre background'),
 'c6_m45': ('man, age 45 years old, South Asian, long face, thick black hair swept back, dark stubble, tan corduroy jacket over cream shirt', 'cool teal background'),
 'c7_f67': ('woman, age 67 years old, white, broad face, white hair in a short bob, deep wrinkles, thin wire glasses, lavender cardigan', 'soft cream background'),
 'c8_m63': ('man, age 63 years old, Native American, strong cheekbones, long grey-streaked black hair tied back, weathered skin, brown leather vest over denim shirt', 'rust orange background'),
 'c9_m78': ('man, age 78 years old, white, narrow face, bald with white side hair, white mustache, heavy wrinkles and age spots, navy blazer with yellow tie', 'olive green background'),
 'c10_f31': ('woman, age 31 years old, Middle Eastern, diamond face, long dark curly hair, olive skin, bright blue headscarf-free, orange blouse', 'charcoal background'),
}
# age variants: same description, only age (and age cues) changed
def swap(desc, old, new, cues_old, cues_new):
    return desc.replace(old, new).replace(cues_old, cues_new)

NEG1 = NEG + ', signature, watermark, text, artist name, logo, handwriting'
MATTE = ', matte skin, no oil sheen, unretouched, soft diffuse studio light'
ARMS = {  # name: (neg, positive suffix, lora strength, cfg)
 'a0_control': (NEG, '', 0.76, 6.5),
 'a1_neg': (NEG1, '', 0.76, 6.5),
 'a2_neg_matte': (NEG1, MATTE, 0.76, 6.5),
 'a3_lora060': (NEG1, MATTE, 0.60, 6.5),
 'a4_lora060_cfg5': (NEG1, MATTE, 0.60, 5.0),
}
OUTC = OUT / 'E0c'
res = []; seed = 44004
for ck in ['c1_f28', 'c3_f41']:
    desc, bg = CH[ck]
    base = f"{S}{desc}, head and shoulders, {bg}, soft window light"
    for an, (neg, suf, st, cfg) in ARMS.items():
        p = base + suf
        g = graph('E', seed, 832, 1040, p)
        g['4']['inputs']['text'] = neg; g['2']['inputs']['strength_model'] = st; g['10']['inputs']['cfg'] = cfg
        k = f'{ck}__{an}'
        (OUTC / f'{k}.graph.json').write_text(json.dumps(g, indent=1))
        info, img = run_one('E', seed, g)
        rec = dict(key=k, seed=seed, prompt=p, neg=neg, lora=st, cfg=cfg, **info)
        if img: (OUTC / f'{k}.png').write_bytes(img); rec['file'] = f'{k}.png'
        print({a: b for a, b in rec.items() if a not in ('prompt','neg')}, flush=True)
        res.append(rec); (OUTC / 'results.json').write_text(json.dumps(res, indent=1))
        if info['status'] != 'success': print('STOP'); sys.exit(1)
cw, chh = 312, 390
sheet = Image.new('RGB', (cw*5, (chh+18)*2), 'white'); d = ImageDraw.Draw(sheet)
crops = Image.new('RGB', (5*125, 2*156+0), 'white')
for i, r in enumerate(res):
    im = Image.open(OUTC / r['file']).convert('RGB')
    c, rr = i % 5, i // 5
    t = im.copy(); t.thumbnail((cw, chh)); sheet.paste(t, (c*cw, rr*(chh+18)+18)); d.text((c*cw+4, rr*(chh+18)+3), r['key'].split('__')[1], fill='black')
    W, H = im.size; cr = im.crop((int(W*.85), int(H*.85), W, H)); cr.save(OUTC / (r['key'] + '__brcorner.png'))
sheet.save(OUTC / 'contact_sheet_e0c.png')
