# Portrait LoRA rescue: independent review (2026-12-27, interim)

Status: **hypotheses from reading the pipeline and issue #63 evidence; no new GPU experiment has been run yet.** Items marked [TEST] are untested until an experiment below confirms them. Nothing here touches checkpoints, accepted portraits or production assets.

## What was read
- `tools/portrait-lora/pilot.py`, `README.md`, `selection.json` (branch `chatgpt/portrait-lora-pilot-1226`, commit 63006d2f).
- Issue #63 comments from 2026-12-27 (V1 pilot, Rounds 1-3, V2, V3, maskstyle, age-specific).
- 6 training paintings viewed directly (men/women, ages ~35-80, varied ethnicity, hair, clothing, backdrops).

## Measured facts (from the repo and #63, not guessed)
| Fact | Value | Source |
|---|---|---|
| Training caption (V1) | `<style>, woman|man, age N, head and shoulders, formal clothing` and nothing else | pilot.py:68 |
| Training resolution | 512x640 (0.33 MP). SDXL's native bucket size is about 1 MP | pilot.py:66 |
| Generation size | 640x800 (0.51 MP) | pilot.py:101 |
| LoRA rank / steps / batch | rank 4, 320 steps, batch 1, LR 8e-5 (about 4 passes over 80 images) | pilot.py:78 |
| V1 training time | 6 h 21 min for 320 steps = about 71 s/step | #63 buff1 comment |
| V3 training time | 112 updates in 13,066 s = 117 s/update; host RAM 95% used, commit 51.8 GB | #63 14:26 comment |
| Source image sizes (80 train images) | 44 at 640x800, 9 at 780x975, 9 at 752x940, 6 at about 1120x1400, rest 640-760 wide | selection.json + files |
| Training age balance | age 22: 6 of 80 images (2 men) | #63 05:05 comment |
| Reference leakage | each IP-Adapter pass carries age, hair, clothing and backdrop cues, not just style; masking the head also drops age cues | #63 Rounds 1-3, maskstyle |

## Why the corrections keep failing (diagnosis)
1. **The caption teaches the LoRA to ignore identity.** Every image varies in ethnicity, hair, face shape, clothing colour and backdrop, but the caption names only sex and age. The trainer must explain all that variation without a caption token, so it folds it into the style, and the style then behaves like an average face. This matches "generic, repetitive identities" and "repeated face/wardrobe prototypes" (V3 review). [TEST: retrain with attribute-rich captions]
2. **Style, identity and age are all injected through one channel.** The LoRA carries style plus the average face, and IP-Adapter ViT-H carries identity plus age plus clothing plus backdrop. Every round changed a single timing or strength knob of that one entangled channel (end_at 0.89 to 0.60, anchor 0.68 to 0.38, LoRA 0.76 to 0.44, mask, start_at 0.10 to 0.35). Each knob moved one symptom and worsened another (younger faces vs de-aged elders). That is what an entangled channel looks like; it cannot be tuned out. #63 itself concludes "stop uniform IPAdapter timing tweaks".
3. **The pixel budget is too low for painterly texture.** Training at 0.33 MP and generating at 0.51 MP leaves SDXL under its trained scale, which commonly gives plastic skin and weak fabric/hair detail. The detail diagnostics in #63 (face high-frequency ratio 0.59 of originals, textile 0.66, backdrop about 0.4) agree. [TEST: generate at 832x1040 or 896x1152 with the same adapter, no retraining]
4. **Capacity and data are small for the job.** Rank 4 and 80-112 images with a single style prompt, and age 22 only 6 of 80. Age and style are both asked of the same tiny adapter.
5. **The trainer is the wrong tool for 8 GB.** ComfyUI's native TrainLoraNode at 512x640 took 71-117 s per step with the host at 95% RAM. Dedicated SDXL trainers (kohya sd-scripts, OneTrainer) support cached latents, cached text-encoder outputs, gradient checkpointing, 8-bit/Adafactor optimizers and fused backward, which the kohya SDXL docs list as the low-memory levers. I found no verified step time for a 5070 Laptop in a source I opened, so speed is [TEST], not a claim.
6. **Iteration loop is too slow and too subjective.** Each trial is hours or a 2-16 image visual review. Nothing automatic measures identity consistency across ages, identity uniqueness across characters, or apparent age. Without that, six rounds could not tell a gain from noise.

## Alternatives considered
- **Same SDXL base, better method (recommended first).** Attribute-rich captions + 1 MP training + rank 16-32 + proper trainer. Identity then comes from the prompt and seed, not from copying a reference face.
- **Style via InstantStyle-style block targeting instead of whole-image IP-Adapter.** Applying the reference only to the style blocks is designed to avoid content leakage. Untried so far per #63. [TEST, zero training]
- **Age across a character's life:** generate one identity anchor, then change age with a low-denoise img2img pass or an identity adapter (InstantID/PuLID-type), instead of fighting IP-Adapter. [TEST]
- **Newer base models (Flux GGUF, Z-Image Turbo, Chroma):** the results I found say 8 GB is borderline for training and give no verified quality or speed figures for painterly portraits. Not recommended until SDXL-side fixes are exhausted.

## Experiment ladder (short, each with a stop rule)
- **E0 (no training, about 15 min GPU).** Existing V1 and V3 adapters, same seeds, 12 images: (a) 640x800 vs 832x1040, (b) IP-Adapter vs prompt-only identity, (c) block-targeted style reference. Answers hypotheses 2 and 3. Stop after 12 images.
- **E1 (probe, about 10 min).** Install a dedicated trainer in an isolated folder; run a 20-step SDXL LoRA probe at 768 and 1024 and record seconds/step and peak VRAM/RAM. Stop on OOM. Decides whether hypothesis 5 holds.
- **E2 (only if E1 shows under about 5 s/step).** 300-step LoRA on re-captioned 112 paintings; then the same E0 comparison. Hard cap: one run, owner approval before anything longer.
- **Metrics (CPU, no GPU):** face-embedding similarity across ages of one character, between different characters, and an age estimator on outputs, so rounds can be scored automatically.

## Not done
No weights overwritten, nothing generated, no bulk run. 730-portrait generation stays blocked.

## Experiment results (2026-12-27, PC: RTX 5070 Laptop 8 GB, ComfyUI 0.47.0, V3 adapter fe497bc5 at 0.76, SDXL base, dpmpp_2m karras, 28 steps, CFG 6.5)
Evidence (images, graphs, scripts, results.json) is on branch `claude/portrait-e0-evidence` under `docs/research/portrait-lora-rescue-evidence/`. No training, no weights changed.

**E0 (12 renders, 4 arms x 3 seeds):** A 640x800 training-style prompt; B 832x1040 same prompt; C 832x1040 detailed prompt; D = C + IP-Adapter ("style transfer", weight 1.0, unmasked, one age-60 reference).
- Short training-style prompt: seeds give related middle-aged women (same type), with modest hair variety. Detailed prompt (C) follows the written attributes.
- D confirms reference leakage: both seeds became the same grey-haired sitter in a dark suit and red tie, copying age, clothing and lighting and dropping the prompt's hair and blazer. Lower weights untested.
- 832x1040 vs 640x800: no clear gain seen in this sample (looser framing only). Texture not scored at full size.
- Timing 9-18 s per image, VRAM peak 6.5-7.4 GB incl. ~1.5 GB desktop baseline. Free physical RAM was the binding limit (two runs stopped on a 1.5 GB floor).

**E0b (9 renders = 6 different sitters, 3 of them re-rendered at another age; seed 44004, 832x1040, no IP-Adapter):**
- 6 sitters from written attributes alone look clearly different (ethnicity, hair, glasses/beard, clothing, backdrop).
- Age drift with same seed and same description, only the age words changed: woman 28 -> 62 reads as the same sitter aged; woman 41 -> 28 close; man 34 -> 70 related but looser.
- Remaining flaws: backdrop colour not always as written; subjects can read older than the stated age (41 reads mid-50s); rosy glossy cheeks.

**Pseudo-signatures / watermark-like marks:** visible in the lower-right corner of renders B, C and D (e.g. a scrawled "RKK" and a faint handle-like line). A pixel-crop of the lower corners of 8 training paintings showed none, so this is most likely SDXL base-model prior, not the training data (not proven for all 112). Free fixes to test first: negative prompt "signature, watermark, text, artist name", or a 3% bottom/right crop at export.

**Caveats:** single seed per cell, small samples, quality judged by eye by Claude from downscaled JPEGs, no automated identity/age metric yet.

## Free fixes to try before any retraining
1. Negative prompt for signature/watermark/text.
2. Matte-skin wording ("matte skin, no oil sheen, unretouched, soft diffuse light") plus lower LoRA strength (0.76 -> 0.55-0.65), lower CFG (6.5 -> 5), a different sampler.
3. Structured prompt generator for the 730: one attribute sheet per person (age-independent features, fixed seed), age words per stage.
