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

## Round 2 results (2026-12-27): trainer speed, free fixes, new base models
Evidence: branch `claude/portrait-e0-evidence`, folders e0c, e0d, e3, e4, e5, stage3.

**Trainer (stage3).** kohya sd-scripts 88ff6b53 (torch 2.11.0+cu128, sm_120 works) trained SDXL LoRA at 768x960 rank 16 for 20 steps: about 1.0 s/step after a 17 s first step (343 s total, mostly model load). ComfyUI TrainLoraNode ran 71-117 s/step on the same card. Needed `--lowram --full_bf16 --fp8_base`, and the 6.9 GB checkpoint load drove free RAM to 0.17 GB (commit headroom 2.4 GB). VRAM peak 7,827 of 8,151 MiB, with about 7.1 GB of Windows shared GPU memory used, so true speed is uncertain. Caveats: 20 steps, 6 images, one run; 1024x1280 not tried.

**Free fixes (e0c, e0d).** Negative prompt does not remove the corner signature on c1 (it stays in all 5 arms) and only reduces it on c3. Matte wording and lower strength reduce forehead shine slightly; pink cheek patches stay. With no LoRA, V1 and V2 the same corner mark appears, so it comes from the SDXL base. The no-LoRA render has the most extreme blush. Long negative prompt changed one dress colour.

**New base models (e3-e5).** Downloaded (sizes checked against the official files): Z-Image Turbo nvfp4 4.51 GB, Z-Image base int8 6.20 GB, Qwen3-4B fp8 text encoder 5.63 GB, VAE 0.34 GB, SDXL-Lightning 4-step LoRA 0.39 GB. Model cards read: Z-Image and Turbo are Apache-2.0, base rated high identity diversity and fine-tunable, Turbo low diversity. FLUX.2 klein 4B is Apache-2.0, 7.75 GB transformer, not tested. Timings at 832x1040: Lightning 4 s, Turbo 8-13 s, V3 20 steps 12-21 s, Z-Image base 37-40 s.
- Z-Image (both) gives natural, varied faces, matte skin, no corner signatures, believable ages. Weaknesses: frontal flat lighting by default, the 28-year-old reads about 15, one sitter drawn as a framed picture (fixed in base by a negative prompt, not in Turbo).
- Lightning: glossy airbrushed skin, similar faces: rejected.
- Hybrid (Z-Image then V3 low-denoise pass, e4): identity kept, look barely changes, faint signatures return: rejected.
- Direct comparison with 6 held-out original paintings (e5, captions as prompts): all three models read older, rougher and less glamorous than the originals, which are idealized and smooth (a "50" original looks about 40). None matches the originals' dramatic lighting and mottled backdrops. V3 is closest in polish on some rows but ignored hair colour (grey for brown) on one. Prompt alone does not close the gap.

## Recommendation (interim)
1. Stop using IP-Adapter for style or identity; generate identity and age from structured prompts with fixed seed per person (E0b/E0c).
2. Do not use ComfyUI's trainer. If retraining, use kohya SDXL with the attribute captions (`e2/captions.json`): about 1 s/step on this laptop makes a 400-step run roughly 12 minutes after a 5-minute load (E2 brief in project files). It is the cheapest test of whether the originals' idealized look can be learned.
3. Z-Image base is the best free base found for natural variety and no signatures; a Z-Image LoRA on the originals is the likely best-quality path but 8 GB training is unverified. Test only after E2.
4. Remove the signature artefact by cropping or an inpaint patch if staying on SDXL.
5. 730 stays blocked until a held-out comparison (as in e5) is at least on par with the originals.

## Correction (2026-12-27): the E5 "held-out" paintings were not unseen by V3
The six paintings in E5 (cast093a, cast203b, cast115d, cast028a, studio0018d, cast220e) were held out only from the proposed E2 retrain. All six are in the V1 pilot training set (`selection.json` train, 80 images) and V2/V3 were continued from V1, so V3 had trained on them. The E5 comparison therefore favoured the V3 column, and V3 still did not match the originals. Truly unseen images are the 21 reference identities (pilot3001-3020, civic4401), absent from both the V1 set and the V3 112-image cabinet per the #63 reports. `e2/captions.json` now carries 6 `unseen_reference` captions for a fair re-run (E5b).

## Z-Image LoRA training on 8 GB: what is verified
- OneTrainer's repository ships Z-Image presets named "z-image LoRA 8GB" and "z-image DeTurbo LoRA 8GB" (https://github.com/Nerogar/OneTrainer/tree/master/training_presets/Z-Image, listing read 2026-12-27). That proves an 8 GB preset exists, not that it works on this laptop with 16 GB RAM.
- RunComfy's AI Toolkit page calls 8 GB training "configuration-dependent" with a conservative diagnostic starting point at 512 px and no tested timing, and notes SimpleTuner lists a 10 GB minimum. Musubi-tuner recommends 12 GB or more for images (secondary sources). Plausible but unproven: needs a 20-step probe like the SDXL one, at 512 px first.

## E2 result: attribute-caption SDXL retrain (2026-12-27)
Evidence: branch `claude/portrait-e0-evidence`, folder e2 (commit f68c412), training log in e2/training.
- **Training:** kohya SDXL LoRA, 34 captioned paintings, 768x960, rank 16, 400 steps, 1.02 s/step (6 min 49 s). Wall time 23.4 min because latent caching took about 15 min under memory pressure. Peak VRAM 7.82 GB (4.7 GB shared), minimum free RAM 0.43 GB during the model load. Avg loss 0.08-0.16, no trend; loss does not indicate quality.
- **Fair test on 6 reference paintings no adapter was trained on (sheet 1):** E2 and V3 come out very similar. Both reproduce the originals' warm brown backdrop and glow, hair and clothing colours from the captions. Both draw faces broader, older and with bigger smiles than the originals (a nominal "40" caption gave a middle-aged man where the original looks late 20s). Z-Image Turbo: rougher, three-quarter turn, but a canvas edge or border in all six.
- **E2 vs V3 on the six E5 paintings (V3 had trained on these, E2 had not):** similar look; V3 was not visibly closer even though it had seen them.
- **Signatures:** with a negative prompt naming signatures, none in the E2 renders (tiny dots at most); with the old negative and 28 steps, clear marks in several. V3 shows marks too at the old settings. Turbo shows none.
- **Skin:** E2 still has warm highlights on forehead and cheeks, shiny on two sitters.
- **Ageing:** c1_f28 at 28 and 62 stays the same person with E2.
**Interpretation:** captions and retraining did not produce a clear gain over V3. Palette, lighting and identity variety are controlled well; the remaining gap is facial finish (younger, smoother, idealized in the originals). The nominal age stages are probably 10+ years above the originals' apparent age; calibrating age words down is an untested free fix.

## E6: age test and 20-portrait pilot (V3 at 0.76, 832x1040, 20 steps, no IP-Adapter, signature negative)
Evidence: branch `claude/portrait-e0-evidence` e6/ (commit c5fc7a3); prompts in `e6/prompts.json` on `claude/project-thread-azwu8q`. 10-17 s per image, one RAM-floor retry (p17).
- **Age test (6 unseen references):** lower apparent ages and softer wording removed the big smiles and handlebar moustache and made faces younger and slimmer, but over-corrected: expressions became stern and cold, faces angular, a "man, 27" came out as a woman (pilot3010c), a thin moustache disappeared, and skin read darker than the original on one.
- **Pilot (20 people across ages, sexes, ethnicities):** all 20 are distinct, believable and painted, with no repeated face and no IP-Adapter involved; skin tones follow the descriptions (p10 reads pale, p01/p06/p13/p19 slightly dark). Weaknesses: all frontal with a flat serious stare, backdrops cooler and plainer than the originals' warm brown glow, faces more angular than the originals, requested faint smiles not visible, a signature scrawl in p03 and specks in p13/p14.
- Next wording round to try: "relaxed warm expression with a faint smile in the eyes", "slight three-quarter turn", "warm directional light", keep slim-face wording milder, keep the backdrop phrase "warm brown backdrop with a soft gold glow" for most of the set.

## E7 wording round and final recommendation (2026-12-27)
Evidence: `claude/portrait-e0-evidence` e7/ (commit 7bf9af5), prompts `e6/prompts_v2.json`. Same V3 settings, same seeds as E6.
- Sex now matches in all 26 renders (sex stated first). Skin tone matches description in all 20 pilot portraits by eye. No repeated faces. One clear signature scrawl (p03); the other 25 clean.
- Warm brown backdrops: 7 of 20 (up from a mix of green/purple/grey/blue); the rest grey, blue-grey, beige. Expressions: no visible smiles even when "faint warm smile" was requested (the negative prompt words "exaggerated smile, teeth" probably suppress it). Apparent age: young and middle ages close; ages 58-76 read 5-15 years younger than the prompt.
- Limits of this evidence: one seed per person, judged by eye from downscaled sheets, no automated metric.

### Recommendation
1. **Keep SDXL base + V3 adapter (0.76) for generation; drop IP-Adapter for identity or style, and drop ComfyUI's trainer.** Identity, ethnicity, hair, clothing and age come from a structured attribute sheet per person and a fixed seed per person. This gave 20 distinct, believable people at 10-17 s each (about 3 hours for 730 single portraits; more if each person needs several age stages).
2. **Always use the signature negative prompt and crop or inpaint the last 3% bottom-right** (marks come from the SDXL base; 1 of 20 still slipped through).
3. **Calibrate age words per stage** (young stages use lower numbers, 58+ add 8-15 years) and check apparent age automatically.
4. **Expression and warm lighting are the open gap.** Prompt-only fixes did not bring back smiles. Remove "teeth/exaggerated smile" from the negative prompt and test; if still flat, retrain with kohya (about 1 s/step, 400 steps in 7 min plus a 15-min caching step that can be cached) with captions that vary expression, since the E2 captions did not.
5. **Z-Image** is the best free base for natural faces and no signatures, but has flat light, framing problems and an untested 8 GB LoRA path (OneTrainer ships 8 GB presets). Keep as the second option.
6. **730 stay blocked until the owner judges a pilot sheet.** Add automated checks (sex, skin, apparent age, corner crop) before any bulk run.

## E8: smiles, older ages, backdrop wording (8 renders, V3 0.76, no IP-Adapter)
Evidence: `portrait-lora-rescue-evidence/e8/` (sheet_e8.jpg, prompts_e8.json, results.json). 11-16 s per image, peak VRAM 7.4 GB, min free RAM 1.7 GB. Judged by eye by me and the PC session; one seed per person.
- **Ages:** adding explicit aging cues (deep lines, loose neck skin, age spots) and raising the number by about 10 for people over 55 fixes the "too young" problem. The 72, 80, 68 and 84 year olds now read about 70, 72, 67 and 79.
- **Backdrop:** the same warm brown glow phrase placed right after the style tag gives a warm brown mottled backdrop in 7 of 8 (p12 partly). Still more grey/tan than the originals' deeper warm brown.
- **Smiles:** still 0 of 8 visible, even with the smile words allowed (teeth and exaggerated smile removed from the negative prompt). Prompt words do not move expression with this LoRA; fixing it needs training captions with expressions or a different method.
- **Marks:** one clear scrawl (p03); the rest clean.
- **New flaw:** the 42 year old woman (p05) has blotchy red cheeks and gloss; the originals are smoother and more idealized. Faces still look older and rougher than the originals at every age.
- Recommendation unchanged: pilot recipe is usable for realistic civic portraits; matching the originals' idealized warmth and smiling expressions would need a captioned retrain (kohya, about 7 minutes of training) with expression and age-accurate captions. Still no go-ahead for 730 images.

## E9: smile wording grid (6 renders: 2 sitters x 3 variants)
Evidence: `portrait-lora-rescue-evidence/e9/` on branch claude/portrait-e0-evidence (sheet_e9.jpg, prompts_e9.json). Sitters are pilot3001b and pilot3013a descriptions. Variants: 1 old wording verbatim, 2 new structure plus "slight closed-mouth smile", 3 weight 0.8 + "smooth soft skin, soft diffuse light" + adapter 0.6. Same negative prompt as E8 (no smile bans).
- Sitter b (pilot3013a): old wording gives a slight smile, new structure with the old phrase gives a wide smile with teeth, softer variant gives a slight smile. So the smile words do work; E8's "faint warm smile" / "relaxed expression" wording was weaker than "slight closed-mouth smile".
- Sitter a (pilot3001b): no smile in any variant, so smiling also depends on seed/identity; one seed per sitter cannot settle it.
- Lower adapter strength (0.6) made skin shinier on sitter a, not softer. It does not help.
- Backdrop for sitter b stays beige-tan in all three, even with the old wording; warm brown glow depends on the sitter. Prompted clothing (denim jacket) is replaced by a sweater in all three.
- Conclusion: keep adapter 0.76, use the phrase "slight closed-mouth smile" (the originals' wording), try the (text:0.8) weight when it comes out too wide; no retrain justified yet. Next small test: 3 seeds per sitter to see how often the smile appears.

## E10: production-style run (8 people x 3 seeds, 24 renders)
Evidence: `portrait-lora-rescue-evidence/e10/` (24 JPEGs, sheet_e10_all24.jpg, corners_e10.jpg, results.json). Settings as E8/E9; the "slight closed-mouth smile" phrase on p03, p05, p10, p12; others relaxed/serious. 330 s wall time (10.6-19.2 s per image), peak VRAM 7.45 GB, min free RAM 1.25 GB. Judged by eye; corner marks are the least certain call.
- Usable (correct sex and skin tone, plausible age, no mark, no obvious artifact): 20 of 24 (83%); every person had at least one usable image in 3 tries. The 4 failures were signature-like marks (p03 s1/s2, p08 s1/s2).
- Sex 24/24, no face repeated across people, the 3 seeds of a person are the same sitter type but different faces.
- Smiles: the smile phrase gave no real smile on any of the 4 smile-prompt people (12 images), so E9's sitter-b result does not generalize. Smiles are not reliable by wording; serious expressions are.
- Ages now fit; backdrop warm brown in most (p08 partly, p12 grey-gold). Faces still read rougher and more serious than the idealized originals.
- Cost: 13.75 s/image => 730 people x 3 tries = 2,190 images ~ 8.4 hours of PC time (plus model load), or ~2.8 hours for one try each (about 83% usable). Needs a mark detector or manual review of the bottom-right corner.
- Still no go-ahead for bulk generation; DQuann must judge the best-of-3 sheet first.
