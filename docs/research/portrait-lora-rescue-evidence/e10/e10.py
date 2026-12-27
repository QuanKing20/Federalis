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

OUT6 = OUT / 'E10'
class Mon(threading.Thread):
    # owner-approved for this round: abort only if free RAM < 0.6 GB for 20 s in a row
    def __init__(self):
        super().__init__(daemon=True); self.stop = False; self.peak = 0; self.minram = 1e18; self.breach = False; self.since = 0
    def run(self):
        while not self.stop:
            try:
                v = int(subprocess.check_output(['nvidia-smi', '--query-gpu=memory.used', '--format=csv,noheader,nounits'], text=True).strip())
                self.peak = max(self.peak, v)
            except Exception: pass
            a = psutil.virtual_memory().available; self.minram = min(self.minram, a)
            if a < 0.6 * 2**30:
                self.since = self.since or time.time()
                if time.time() - self.since > 20: self.breach = True
            else: self.since = 0
            time.sleep(0.5)
P = json.load(open(OUT / 'prompts_e10.json')); NEG6 = P['negative']
items = [('img', a['id'], a['seed'], a['prompt']) for a in P['items']]
LORA_BY = {a['id']: a['lora'] for a in P['items']}
T0 = time.time()
rp = OUT6 / 'results.json'
log = [x for x in json.load(open(rp)) if x['status'] == 'success'] if rp.exists() else []
done = {(x['group'], x['id']) for x in log}
for grp, id_, seed, prompt in items:
    if (grp, id_) in done: continue
    if psutil.virtual_memory().available < 0.8 * 2**30 and not call('queue')['queue_running'] and not call('queue')['queue_pending']:
        call('free', dict(unload_models=True, free_memory=True)); time.sleep(5)
    g = graph('V3', seed, W, H, prompt); g['4']['inputs']['text'] = NEG6; g['2']['inputs']['strength_model'] = LORA_BY[id_]   # V3 0.76, dpmpp_2m karras, 20 steps? set below
    g['10']['inputs']['steps'] = 20; g['10']['inputs']['cfg'] = 6.5
    (OUT6 / f'{grp}_{id_}.graph.json').write_text(json.dumps(g, indent=1))
    info, img = run_one(grp, seed, g)
    r = dict(group=grp, id=id_, seed=seed, prompt=prompt, **info)
    if img: (OUT6 / f'{grp}_{id_}.png').write_bytes(img)
    print({k: v for k, v in r.items() if k != 'prompt'}, flush=True)
    log.append(r); (OUT6 / 'results.json').write_text(json.dumps(log, indent=1))
    if info['status'] != 'success': print('STOP'); sys.exit(1)

print('TOTAL_WALL_S', round(time.time() - T0))
