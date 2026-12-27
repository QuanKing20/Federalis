import subprocess, sys, time, json, re, threading, psutil, os
res, steps = sys.argv[1], 20
w, h = res.split('x')
out = f'out_{res}'; os.makedirs(out, exist_ok=True)
cmd = [r'D:/Documents/Republic/Portrait-Rescue-E0/trainer/venv/Scripts/python.exe', r'sd-scripts/sdxl_train_network.py',
 '--pretrained_model_name_or_path', r'D:/Documents/Republic/ComfyUI_windows_portable_nvidia/ComfyUI_windows_portable/ComfyUI/models/checkpoints/sd_xl_base_1.0.safetensors',
 '--train_data_dir', 'data', '--output_dir', out, '--output_name', 'probe', '--resolution', f'{w},{h}',
 '--network_module', 'networks.lora', '--network_dim', '16', '--network_alpha', '8', '--network_train_unet_only',
 '--train_batch_size', '1', '--max_train_steps', str(steps), '--gradient_checkpointing',
 '--cache_latents', '--cache_text_encoder_outputs', '--optimizer_type', 'AdamW8bit', '--learning_rate', '1e-4',
 '--mixed_precision', 'bf16', '--save_precision', 'bf16', '--fp8_base', '--sdpa', '--caption_extension', '.txt',
 '--no_half_vae', '--seed', '1', '--max_data_loader_n_workers', '0', '--save_model_as', 'safetensors']
peak=[0]; minram=[1e18]; breach=[False]; stop=[False]
def mon():
    while not stop[0]:
        try: peak[0]=max(peak[0],int(subprocess.check_output(['nvidia-smi','--query-gpu=memory.used','--format=csv,noheader,nounits'],text=True).strip()))
        except Exception: pass
        a=psutil.virtual_memory().available; minram[0]=min(minram[0],a)
        if a<1.5*2**30: breach[0]=True
        time.sleep(0.5)
threading.Thread(target=mon,daemon=True).start()
t0=time.time()
p=subprocess.Popen(cmd,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,env={**os.environ,'PYTHONUNBUFFERED':'1'})
log=open(f'log_{res}.txt','w')
for line in p.stdout:
    log.write(line); log.flush()
    if breach[0]: p.kill(); log.write('\nABORT RAM FLOOR\n'); break
p.wait(); stop[0]=True
print(json.dumps(dict(res=res,rc=p.returncode,wall_s=round(time.time()-t0),peak_vram_mib=peak[0],min_free_ram_gb=round(minram[0]/2**30,2),ram_abort=breach[0])))
