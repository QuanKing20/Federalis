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

MATTE = ', matte skin, no oil sheen, unretouched, soft diffuse studio light'
NEG1 = NEG + ', signature, watermark, text, artist name, logo, handwriting'
CH['c1_f28_at62'] = (CH['c1_f28'][0].replace('28 years old','62 years old').replace('black shoulder-length hair with bangs','grey shoulder-length hair with bangs').replace('smooth youthful skin','wrinkles and age spots'), CH['c1_f28'][1])
KEYS = ['c1_f28','c2_m34','c3_f41','c4_m52','c5_f58','c6_m45','c1_f28_at62']
OUT3 = OUT / 'E3'; SEED = 44004; W, H = 832, 1040
ZP = 'A realistic oil painting on canvas, American civic portrait, visible nuanced brushwork, matte natural skin, soft diffuse light. '
TE = 'qwen_3_4b_fp8_mixed.safetensors'; ZVAE = 'ae_zimage.safetensors'
def zgraph(unet, prompt, steps, cfg, neg=None):
    g = {'1': dict(class_type='UNETLoader', inputs=dict(unet_name=unet, weight_dtype='default')),
         '2': dict(class_type='CLIPLoader', inputs=dict(clip_name=TE, type='lumina2', device='default')),
         '3': dict(class_type='VAELoader', inputs=dict(vae_name=ZVAE)),
         '4': dict(class_type='CLIPTextEncode', inputs=dict(clip=['2', 0], text=prompt)),
         '5': dict(class_type='ModelSamplingAuraFlow', inputs=dict(model=['1', 0], shift=3)),
         '9': dict(class_type='EmptySD3LatentImage', inputs=dict(width=W, height=H, batch_size=1))}
    if neg: g['6'] = dict(class_type='CLIPTextEncode', inputs=dict(clip=['2', 0], text=neg))
    else: g['6'] = dict(class_type='ConditioningZeroOut', inputs=dict(conditioning=['4', 0]))
    g['10'] = dict(class_type='KSampler', inputs=dict(model=['5', 0], positive=['4', 0], negative=['6', 0], latent_image=['9', 0], seed=SEED, steps=steps, cfg=cfg, sampler_name='res_multistep', scheduler='simple', denoise=1.0))
    g['11'] = dict(class_type='VAEDecode', inputs=dict(samples=['10', 0], vae=['3', 0]))
    g['12'] = dict(class_type='PreviewImage', inputs=dict(images=['11', 0]))
    return g
def lgraph(prompt):
    g = graph('L', SEED, W, H, prompt)
    g['4']['inputs']['text'] = NEG1
    g['20'] = dict(class_type='LoraLoaderModelOnly', inputs=dict(model=['2', 0], lora_name='sdxl_lightning_4step_lora.safetensors', strength_model=1.0))
    k = g['10']['inputs']; k.update(model=['20', 0], steps=4, cfg=1.5, sampler_name='euler', scheduler='sgm_uniform')
    return g
def arm_graph(arm, key):
    desc, bg = CH[key]
    if arm == 'lightning': return lgraph(f"{STYLE}, {desc}, head and shoulders, {bg}, soft window light{MATTE}")
    zp = f"{ZP}{desc[0].upper()+desc[1:]}, head and shoulders, {bg}."
    if arm == 'zturbo': return zgraph('z_image_turbo_nvfp4.safetensors', zp, 8, 1.0)
    if arm == 'zbase': return zgraph('z_image_int8_convrot.safetensors', zp, 28, 4.0, neg='signature, watermark, text, plastic skin, glossy skin')

import glob, os, shutil
OUT5 = OUT / 'E5'
cap = json.load(open(OUT / 'captions.json')); H6 = cap['holdout']
PRE = cap['style'] + ', '
ZP5 = 'A realistic oil painting on canvas, American civic portrait, nuanced visible brushwork, warm directional studio light with soft shadows, three-quarter view, tight head-and-shoulders crop filling the frame. '
ZNEG5 = 'signature, watermark, text, plastic skin, glossy skin, frame, border, wall'
SNEG5 = 'signature, watermark, text, artist name, logo, handwriting'
wts = sorted(glob.glob('D:/Documents/Republic/Republic-worktrees/*/desktop-preview/assets/portraits'), key=os.path.getmtime, reverse=True)
log = []
for h in H6:
    stem = h['file'].split('.')[0]
    src = next(os.path.join(w, h['file']) for w in wts if os.path.exists(os.path.join(w, h['file'])))
    assert hashlib.sha256(open(src, 'rb').read()).hexdigest() == h['sha256']
    Image.open(src).convert('RGB').save(OUT5 / 'orig' / (stem + '.png'))
    assert h['caption'].startswith(PRE); rest = h['caption'][len(PRE):]
    first, _, others = rest.partition(', ')
    zp = ZP5 + f'The sitter is a {first}, ' + others + '.'
    sp = h['caption'] + ', matte skin, soft diffuse light'
    arms = {'zturbo': (zgraph('z_image_turbo_nvfp4.safetensors', zp, 8, 1.0), zp),
            'zbase': (zgraph('z_image_int8_convrot.safetensors', zp, 28, 4.0, neg=ZNEG5), zp)}
    g = graph('V3', SEED, W, H, sp); g['4']['inputs']['text'] = SNEG5; arms['sdxlv3'] = (g, sp)
    for an in ['zturbo', 'zbase', 'sdxlv3']:
        g, p = arms[an]
        (OUT5 / f'{stem}_{an}.graph.json').write_text(json.dumps(g, indent=1))
        info, img = run_one(an, SEED, g)
        r = dict(file=h['file'], arm=an, prompt=p, **info)
        if img: (OUT5 / f'{stem}_{an}.png').write_bytes(img)
        print({k: v for k, v in r.items() if k != 'prompt'}, flush=True)
        log.append(r); (OUT5 / 'results.json').write_text(json.dumps(log, indent=1))
        if info['status'] != 'success': print('STOP'); sys.exit(1)
