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
VAR = {
 'c2_m34_at70': (CH['c2_m34'][0].replace('34 years old','70 years old').replace('short tight curly black hair, trimmed beard, smooth skin','short tight curly grey-white hair, trimmed white beard, wrinkled weathered skin'), CH['c2_m34'][1]),
 'c1_f28_at65': (CH['c1_f28'][0].replace('28 years old','65 years old').replace('black shoulder-length hair with bangs','grey-streaked shoulder-length hair with bangs').replace('smooth youthful skin','deep wrinkles and age spots'), CH['c1_f28'][1]),
}

VAR2 = {
 'c1_f28_at62': (CH['c1_f28'][0].replace('28 years old','62 years old').replace('black shoulder-length hair with bangs','grey shoulder-length hair with bangs').replace('smooth youthful skin','wrinkles and age spots'), CH['c1_f28'][1]),
 'c2_m34_at70': VAR['c2_m34_at70'],
 'c3_f41_at28': (CH['c3_f41'][0].replace('41 years old','28 years old').replace('faint smile lines','smooth youthful skin'), CH['c3_f41'][1]),
}
jobs = {k: CH[k] for k in ['c4_m52','c5_f58','c6_m45']}; jobs.update(VAR2)
seed = 44004
res = []
LORA_ = LORA
for k, (desc, bg) in jobs.items():
    p = f"{S}{desc}, head and shoulders, {bg}, soft window light"
    g = graph('E', seed, 832, 1040, p)
    (OUTB / f'{k}.graph.json').write_text(json.dumps(g, indent=1))
    info, img = run_one('E', seed, g)
    rec = dict(key=k, seed=seed, prompt=p, **info)
    if img: (OUTB / f'{k}.png').write_bytes(img); rec['file'] = f'{k}.png'
    print({a: b for a, b in rec.items() if a != 'prompt'}, flush=True)
    res.append(rec); (OUTB / 'results2.json').write_text(json.dumps(res, indent=1))
    if info['status'] != 'success': print('STOP'); break
# sheet 4 cols x 3 rows
cw, ch = 312, 390
sheet = Image.new('RGB', (cw*3, (ch+18)*2), 'white'); d = ImageDraw.Draw(sheet)
for i, r in enumerate(res):
    if 'file' not in r: continue
    im = Image.open(OUTB / r['file']).convert('RGB'); im.thumbnail((cw, ch))
    x, y = (i % 3) * cw, (i // 3) * (ch + 18)
    sheet.paste(im, (x, y + 18)); d.text((x + 4, y + 3), f"{r['key']} {r['sec']}s", fill='black')
sheet.save(OUTB / 'contact_sheet_e0b2.png')
