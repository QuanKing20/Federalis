"""E0 inference matrix. Client only; talks to an already-running ComfyUI on 8189."""
import json, time, threading, subprocess, urllib.request, urllib.parse, uuid, hashlib, sys, io
from pathlib import Path
import psutil
from PIL import Image, ImageDraw

OUT = Path(r'D:/Documents/Republic/Portrait-Rescue-E0')
PORT = 8189
LORA = 'RepublicV3_512_steps_v3train-9073-19454.safetensors'
STRENGTH = 0.76
SEEDS = [11001, 22002, 33003]
STYLE = 'rplcbrush, realistic oil on canvas, American civic portrait, nuanced brushwork, natural skin texture'
TRAIN_PROMPT = STYLE + ', woman, age 45, head and shoulders, formal clothing'
RICH_PROMPT = (STYLE + ', woman, age 45, South Asian, long face, dark brown eyes, black hair with a center part pulled into a low bun, '
               'faint expression lines, teal tailored blazer with cream blouse, head and shoulders, subdued slate background, soft window light')
NEG = 'photograph, 3D render, cartoon, text, signature, cropped head, hands, extra face, duplicate person, malformed eyes, blurred'
STYLE_REF = Path(r'D:/Documents/Republic/Republic-worktrees/career-upgrade-984/desktop-preview/assets/portraits/studio2036e.webp')
STYLE_REF_SHA = '88fc0bda5d595725a8fb1511927e7919245cf4cfc3ec34c29f8dda9d12b8ac73'
CK = 'sd_xl_base_1.0.safetensors'
CLIP = 'CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors'
IPA = 'ip-adapter_sdxl_vit-h.safetensors'
RAM_FLOOR = 1.5 * 2**30

def call(path, data=None, raw=False, ctype='application/json'):
    if isinstance(data, dict): data = json.dumps(data).encode()
    req = urllib.request.Request(f'http://127.0.0.1:{PORT}/' + path, data, {'Content-Type': ctype})
    with urllib.request.urlopen(req, timeout=60) as f:
        b = f.read()
    return b if raw else (json.loads(b) if b.strip() else {})

def graph(arm, seed, w, h, prompt, ref_name=None):
    g = {
     '1': dict(class_type='CheckpointLoaderSimple', inputs=dict(ckpt_name=CK)),
     '2': dict(class_type='LoraLoaderModelOnly', inputs=dict(model=['1', 0], lora_name=LORA, strength_model=STRENGTH)),
     '3': dict(class_type='CLIPTextEncode', inputs=dict(clip=['1', 1], text=prompt)),
     '4': dict(class_type='CLIPTextEncode', inputs=dict(clip=['1', 1], text=NEG)),
     '9': dict(class_type='EmptyLatentImage', inputs=dict(width=w, height=h, batch_size=1)),
    }
    model = ['2', 0]
    if ref_name:
        g['5'] = dict(class_type='LoadImage', inputs=dict(image=ref_name))
        g['6'] = dict(class_type='CLIPVisionLoader', inputs=dict(clip_name=CLIP))
        g['7'] = dict(class_type='IPAdapterModelLoader', inputs=dict(ipadapter_file=IPA))
        g['8'] = dict(class_type='IPAdapterAdvanced', inputs=dict(model=model, ipadapter=['7', 0], image=['5', 0], clip_vision=['6', 0],
              weight=1.0, weight_type='style transfer', combine_embeds='concat', start_at=0.0, end_at=1.0, embeds_scaling='V only'))
        model = ['8', 0]
    g['10'] = dict(class_type='KSampler', inputs=dict(model=model, positive=['3', 0], negative=['4', 0], latent_image=['9', 0],
              seed=seed, steps=28, cfg=6.5, sampler_name='dpmpp_2m', scheduler='karras', denoise=1.0))
    g['11'] = dict(class_type='VAEDecode', inputs=dict(samples=['10', 0], vae=['1', 2]))
    g['12'] = dict(class_type='PreviewImage', inputs=dict(images=['11', 0]))
    return g

def upload_ref():
    b = STYLE_REF.read_bytes()
    assert hashlib.sha256(b).hexdigest() == STYLE_REF_SHA
    png = io.BytesIO(); Image.open(io.BytesIO(b)).convert('RGB').save(png, 'PNG')
    name = 'e0_styleref_' + STYLE_REF_SHA[:12] + '.png'
    bd = uuid.uuid4().hex
    body = (f'--{bd}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n'.encode()
            + png.getvalue() + f'\r\n--{bd}--\r\n'.encode())
    return call('upload/image', body, ctype='multipart/form-data; boundary=' + bd)['name']

class Mon(threading.Thread):
    def __init__(self):
        super().__init__(daemon=True); self.stop = False; self.peak = 0; self.minram = 1e18; self.breach = False
    def run(self):
        while not self.stop:
            try:
                v = int(subprocess.check_output(['nvidia-smi', '--query-gpu=memory.used', '--format=csv,noheader,nounits'], text=True).strip())
                self.peak = max(self.peak, v)
            except Exception: pass
            a = psutil.virtual_memory().available
            self.minram = min(self.minram, a)
            if a < RAM_FLOOR: self.breach = True
            time.sleep(0.5)

def run_one(arm, seed, g):
    m = Mon(); m.start()
    t0 = time.time()
    res = call('prompt', dict(prompt=g, client_id='e0'))
    pid = res['prompt_id']; status = None
    while True:
        if m.breach:
            call('interrupt', {}); status = 'ABORT_RAM_FLOOR'; break
        h = call('history/' + pid)
        if pid in h:
            st = h[pid]['status']
            status = st['status_str']
            if status != 'success':
                status = 'ERROR: ' + json.dumps(st)[:1500]
            break
        time.sleep(1)
    dt = time.time() - t0; m.stop = True; time.sleep(0.6)
    img = None
    if status == 'success':
        o = h[pid]['outputs']['12']['images'][0]
        q = urllib.parse.urlencode(dict(filename=o['filename'], subfolder=o['subfolder'], type=o['type']))
        img = call('view?' + q, raw=True)
    return dict(sec=round(dt, 1), peak_vram_mib=m.peak, min_free_ram_gb=round(m.minram / 2**30, 2), status=status), img

def main():
    free0 = psutil.virtual_memory().available
    print('free RAM GB at start', round(free0 / 2**30, 2))
    if free0 < RAM_FLOOR: print('RAM below floor, abort'); return
    ref = upload_ref()
    arms = [('A', 640, 800, TRAIN_PROMPT, None), ('B', 832, 1040, TRAIN_PROMPT, None),
            ('C', 832, 1040, RICH_PROMPT, None), ('D', 832, 1040, RICH_PROMPT, ref)]
    rp = OUT / 'results.json'
    results = [r for r in json.loads(rp.read_text()) if r['status'] == 'success'] if rp.exists() else []
    done = {(r['arm'], r['seed']) for r in results}; retried = False
    for arm, w, h, p, r in arms:
        for seed in SEEDS:
            if (arm, seed) in done: continue
            g = graph(arm, seed, w, h, p, r)
            (OUT / 'graphs' / f'{arm}_{seed}.json').write_text(json.dumps(g, indent=1))
            info, img = run_one(arm, seed, g)
            if info['status'] != 'success' and not retried and 'ABORT' not in info['status']:
                retried = True; print('failure, one retry', info['status'][:200])
                info, img = run_one(arm, seed, g); info['retry'] = True
            rec = dict(arm=arm, seed=seed, w=w, h=h, **info)
            if img:
                fn = f'images/{arm}_{seed}_{w}x{h}.png'; (OUT / fn).write_bytes(img); rec['file'] = fn
            results.append(rec); print(rec, flush=True)
            (OUT / 'results.json').write_text(json.dumps(results, indent=1))
            if info['status'] != 'success':
                print('STOP'); return write_sheet(results)
    write_sheet(results)

def write_sheet(results):
    cell_w, cell_h = 312, 390
    sheet = Image.new('RGB', (cell_w * 3, (cell_h + 22) * 4), 'white'); d = ImageDraw.Draw(sheet)
    for rec in results:
        if 'file' not in rec: continue
        col = SEEDS.index(rec['seed']); row = 'ABCD'.index(rec['arm'])
        im = Image.open(OUT / rec['file']).convert('RGB'); im.thumbnail((cell_w, cell_h))
        sheet.paste(im, (col * cell_w, row * (cell_h + 22) + 22))
        d.text((col * cell_w + 4, row * (cell_h + 22) + 4), f"{rec['arm']} seed {rec['seed']} {rec['w']}x{rec['h']} {rec['sec']}s", fill='black')
    sheet.save(OUT / 'contact_sheet.png')

main()
