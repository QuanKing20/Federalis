import subprocess, sys, time, json, re, threading, psutil, os
res, steps = sys.argv[1], 20
variant = sys.argv[2] if len(sys.argv)>2 else 'base'
extra = {'base':[], 'lowram':['--lowram'], 'fullbf16':['--full_bf16'], 'lowram_fullbf16':['--lowram','--full_bf16']}.get(variant, [])
MODEL = r'D:/Documents/Republic/ComfyUI_windows_portable_nvidia/ComfyUI_windows_portable/ComfyUI/models/checkpoints/sd_xl_base_1.0.safetensors'
if variant=='fp16copy': MODEL = r'D:/Documents/Republic/Portrait-Rescue-E0/trainer/sdxl_base_fp16_copy.safetensors'
w, h = res.split('x')
out = f'out_{res}_{variant}'; os.makedirs(out, exist_ok=True)
cmd = [r'D:/Documents/Republic/Portrait-Rescue-E0/trainer/venv/Scripts/python.exe', r'sd-scripts/sdxl_train_network.py',
 '--pretrained_model_name_or_path', MODEL,
 '--train_data_dir', 'data', '--output_dir', out, '--output_name', 'probe', '--resolution', f'{w},{h}',
 '--network_module', 'networks.lora', '--network_dim', '16', '--network_alpha', '8', '--network_train_unet_only',
 '--train_batch_size', '1', '--max_train_steps', str(steps), '--gradient_checkpointing',
 '--cache_latents', '--cache_text_encoder_outputs', '--optimizer_type', 'AdamW8bit', '--learning_rate', '1e-4',
 '--mixed_precision', 'bf16', '--save_precision', 'bf16', '--fp8_base', '--sdpa', '--caption_extension', '.txt',
 '--no_half_vae', '--seed', '1', '--max_data_loader_n_workers', '0', '--save_model_as', 'safetensors'] + extra
import ctypes
class PI(ctypes.Structure):
    _fields_=[('cb',ctypes.c_ulong)]+[(n,ctypes.c_size_t) for n in ['CommitTotal','CommitLimit','CommitPeak','PhysicalTotal','PhysicalAvailable','SystemCache','KernelTotal','KernelPaged','KernelNonpaged','PageSize']]+[('HandleCount',ctypes.c_ulong),('ProcessCount',ctypes.c_ulong),('ThreadCount',ctypes.c_ulong)]
def commit_headroom_gb():
    pi=PI(); pi.cb=ctypes.sizeof(pi); ctypes.windll.psapi.GetPerformanceInfo(ctypes.byref(pi),pi.cb)
    return (pi.CommitLimit-pi.CommitTotal)*pi.PageSize/2**30
lowsince=[0]; shared=[0]; steps_ts=[]; loading=[True]; mincommit=[1e9]
peak=[0]; minram=[1e18]; breach=[False]; stop=[False]
def mon():
    while not stop[0]:
        try: peak[0]=max(peak[0],int(subprocess.check_output(['nvidia-smi','--query-gpu=memory.used','--format=csv,noheader,nounits'],text=True).strip()))
        except Exception: pass
        a=psutil.virtual_memory().available; minram[0]=min(minram[0],a)
        ch=commit_headroom_gb(); mincommit[0]=min(mincommit[0],ch)
        if loading[0]:
            if a<0.1*2**30 and ch<3:
                lowsince[0]=lowsince[0] or time.time()
                if time.time()-lowsince[0]>20: breach[0]=True
            else: lowsince[0]=0
            if time.time()-t0>1200: breach[0]=True
        elif a<1.5*2**30: breach[0]=True
        if breach[0] and 'p' in globals() and p.poll() is None: p.kill()
        time.sleep(0.5)
def sh():
    while not stop[0]:
        try:
            o=subprocess.check_output(['powershell','-NoProfile','-c',"(Get-Counter '\\GPU Adapter Memory(*)\\Shared Usage').CounterSamples | Measure-Object CookedValue -Maximum | % Maximum"],text=True,timeout=20).strip()
            shared[0]=max(shared[0],float(o)/2**20)
        except Exception: pass
        time.sleep(4)
t0=time.time()
threading.Thread(target=sh,daemon=True).start()
threading.Thread(target=mon,daemon=True).start()
p=subprocess.Popen(cmd,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding='utf-8',errors='replace',env={**os.environ,'PYTHONUNBUFFERED':'1','PYTHONUTF8':'1','PYTHONIOENCODING':'utf-8'})
log=open(f'log_{res}_{variant}.txt','w',encoding='utf-8')
for line in p.stdout:
    log.write(line); log.flush()
    if re.search(r'\|\s*\d+/20 \[',line): steps_ts.append((round(time.time()-t0,1),line.strip()[-60:]))
    if loading[0] and ('create LoRA' in line or 'running training' in line or 'prepare optimizer' in line): loading[0]=False
    if breach[0]: p.kill(); log.write('\nABORT RAM FLOOR\n'); break
p.wait(); stop[0]=True
print(json.dumps(dict(res=res,rc=p.returncode,wall_s=round(time.time()-t0),peak_vram_mib=peak[0],min_free_ram_gb=round(minram[0]/2**30,2),min_commit_headroom_gb=round(mincommit[0],1),variant=variant,ram_abort=breach[0],shared_gpu_mem_peak_mib=round(shared[0]),step_lines=steps_ts[-25:])))
