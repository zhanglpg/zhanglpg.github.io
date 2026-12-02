window.ATLAS_CHANGELOG = {
  "last_run": "2026-12-02 09:36",
  "entries": [
    {
        "date": "2026-12-02",
        "added": [
            "amazon-ergo",
            "infix-v1-base"
        ],
        "upgraded": [],
        "note": "Added two verified frontier MoEs: Amazon FMR's Ergo (1.1T/55B text coding-agent model — 64 layers at 8,192-d, 48 sliding-window GQA layers (window 512, RoPE) plus 16 global NoPE layers, 256 routed experts top-8 + 1 shared with ReLU² expert MLPs and per-expert output RMSNorm, fused QKV + per-head QK-RMSNorm, sigmoid router with aux-loss-free bias and √8 scaling, learned per-dimension residual gates on both sublayers, 262,144-token vocab, 1M context; BF16/MXFP8/MXFP4 weights, index 2.2157 TB BF16 = 1,107.8B) and InfiX AI's InfiX-V1-base (209.6B/14.4B — 42 layers, 30 SWA + 12 FA in ten 3:1 blocks with deliberately enlarged SWA heads (80Q/8KV×192 vs 64Q/4KV×128) and a learnable per-head attention sink, 288 experts top-13 + 1 shared, first layer dense, 13.36T tokens, 262K ctx, MIT; trained with PACE — InfiGrow grows width and depth in four steps, InfiCoScale co-scales data, InfiEPFlow balances expert-parallel communication). Considered and skipped: baidu/Unlimited-SVG (803 likes, but a DeepSeek-OCR-derived 0.5B-active image-to-SVG converter with no new architecture), RWKV7-G1m dated 1.5B–13.3B checkpoints (no architecture docs, ≤2 likes), caveman-so/caveling-2-mini and the usual Inkling-2-Mini / Ergo abliteration, LoRA, GGUF and merge churn, Ling-3.2-air and SenseNova-Loop-9B (re-confirmed same recipe as their tracked/preview parents), Granite-Docling v2, Qwen-Audio-3.1-Jev, Mistral-Multimodal-Embed and DR-Tulu2-4B (document/audio/embedding/small-research classes), GigaChat4 708B and ERNIE-5.5-Flash-Preview (already tracked or post-trains of tracked bases). WATCH: Muse-Spark, Kimi-K3-Base and Prism-pro configs still 401; reflection org has no Beam 1.1/tech report; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged."
    },
    {
        "date": "2026-12-01",
        "added": [
            "duo-1-2"
        ],
        "upgraded": [],
        "note": "Added Ant Group inclusionAI's Duo 1.2, a full-duplex audio-visual Reciprocal World Model the 2.5 weeks of sweeps had missed: Intent is a Qwen3-VL-32B autoregressive policy (64L/5120d, 64Q/8KV, 151,936 vocab, 256K ctx, r8 LoRA + blank/speak/wait/chunk control tokens) that decides once per 708-ms chunk whether to speak or wait, and Realization is a MiniMax-H3-Ref2VA 50L/5376d joint audio-video DiT (56 x 128, AdaLN x6 per stream, 24-ch video + 32-ch audio latents) driven by the intent's layer-50 states under chunk-causal masks; the two modules are synchronized on one 17-frame chunk clock and trained with dual rollout distillation. Verified from the arXiv report (2611.15131), the GitHub architecture contract and per-component safetensors censuses — 73.2B measured total (33.14B Realization + 33.36B Intent + 0.70B deCFG LoRA + 2.60B video VAE + 0.15B audio VAE + 2.35B Qwen3-ASR + 0.92B aligner), 153.5 GB bundle. Considered and skipped: OpenMOSS-Team ETA0-preview-27B (stated Qwen3.8-27B finetune, stock Qwen3_5ForConditionalGeneration, robotics VLA, no arch docs), FunAudioLLM Qwen-Audio-3.1-Jev + Tiny (JevForAudioDecision feature-extraction/decision class, cc-by-nc-sa), RightNowAI duplex-v0 (79 likes, full-duplex speech-to-speech — audio modality out of atlas scope), inclusionAI ZwZ2-27B-Qwen3.8 (GRPO VQA finetune of tracked Qwen3.8-27B), tencent OmniEVIE-4B (Qwen3.5-4B retrieval encoder), ai-sage GigaChat4-37B-A4B/708B GGUF churn, allenai olmicro-2.7b/1.4b (small dense, no arch novelty), kandinskylab KVAE-Audio-Stereo (audio codec), baidu ERNIE-5.5-Flash-Preview (post-train of tracked base), plus the usual Inkling-2-Mini/MiniMax-H3 quant, LoRA, merge and abliteration churn. WATCH: Muse-Spark, Kimi-K3-Base and Prism-pro configs still 401 (tracked entries stand); reflection org has no Beam 1.1 or tech report; both partials (LLaDA2.2-flash mod Oct 14, DeepSeek-V4-Flash-Vision-Exp mod Sep 1) unchanged."
    },
    {
        "date": "2026-11-30",
        "added": [
            "longcat-2-5",
            "xing4-1-preview"
        ],
        "upgraded": [],
        "note": "Added two frontier releases the sweeps had missed. Meituan LongCat-2.5 (1.6T/48B, verified): the LongCat-2.0 ScMoE backbone tensor-for-tensor (2,334 tensors per layer, identical per-layer layout) plus a 3.12B native visual stack — 32L/1280d ViT → 8-stage residual VQ (8 × 16,384 codes at 3,584-d) → eight 16,384 × 8,192 embedding tables and an 8,192-d bridge transformer, so images become discrete codes aligned with text in the same 163,840-vocab embedding space; 3-layer MTP, 1M context, MIT. China Telecom Xing4.1-Preview (285B/17B, verified): a wide-and-shallow 45L/4096d MLA+DSA design trained from scratch on 8,192 Ascend 910C with MindSpore — 3 dense + 42 MoE layers (256 experts top-8 + 1 shared), a retrained 131K agent/code vocabulary and native 1M context; the Nov-27 run skipped it as a 'stock DeepSeek-V3.2 config', but it is a distinct 285B model with its own tech report (arXiv 2611.22115), so it is added. Considered and skipped: no in-window releases (Nov 28-29 was empty; release boards confirm nothing qualifying landed ahead of re:Invent/GTC), MinimaLabs KLM-1.6-Chat (99M toy), AI45Research AgentDoG-Jev family (decision-router class), WebBrain-RingLoop-16B-A1.4B (looped-depth research derivative of Ring-mini-2.0, 9 likes), UDream-1.0-Base (2B hormone-gated research MoE, 2 likes), Kandinsky-ImageSR-2.0 (image super-resolution utility), internlm Sage-Med-Preview (medical VLM post-train), tencent Hy-Embodied-Apexio-1.0 (empty repo), plus the usual Inkling-2-Mini/GigaChat/Ling derivative churn. WATCH: Muse-Spark's repo listing now resolves (773 likes, 65 shards) but config.json still 401, so the ModelScope-verified tracked entry stands; Kimi-K3-Base and Prism-pro still 401; no Beam report; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged."
    },
    {
        "date": "2026-11-29",
        "added": [
            "swaflow-3b"
        ],
        "upgraded": [],
        "note": "Added Tokyo Tech / AIST's SwaFlow 3B (3.74B dense, verified) — the atlas's first Riemannian-flow language model and a third non-autoregressive paradigm alongside the diffusion LMs. Instead of next-token prediction the stack learns a continuous velocity field on the unit hypersphere from noise to clean token embeddings, conditioned per sequence by α (1 = clean, 0 = noise), and generation integrates that flow for the whole 2,048-token sequence (~64 Euler steps) with a clean prefix held as the condition. 28 bidirectional, non-causal MHA blocks (24 × 128 heads, qk-RMSNorm, RoPE θ 500K, SwiGLU 8,192) with per-block AdaLN driven by a 512-d α/time embedding; exact 3,741,325,312 params measured from the FP32 single-file header. The suite also ships 150M/500M/1B flow models, autoregressive twins and full training states — the authors are explicit that it is for studying the paradigm, not applications (every AR twin, even 150M, beats the 3B flow model on multiple choice). Considered and skipped: MinimaLabs KLM-1.6-Chat (99M GDN/attention hybrid at toy scale), inclusionAI Ling-3.2-air (42L/2560d 512-expert recipe identical to tracked Ling-3.0-flash-VL, only 256K context), Baidu ERNIE-5.5-Flash-Preview (post-train of tracked ERNIE 5.5 Flash Base), SenseNova U1.6-8B-MoT (created Nov 16, out of window; 8B MoT refresh of the adjudicated-skipped family), Pragma-1-4B/-2B and Zual Triolet-1.7B (small dense / ternary hobby models), SwaFlow's own AR twins and 150M/500M/1B siblings, plus the usual finetune/quant/LoRA/merge churn. WATCH unchanged: Kimi-K3-Base, Muse-Spark-Open and Prism-pro still 401, no Beam report; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged."
    },
    {
        "date": "2026-11-28",
        "added": [
            "gigachat3-5-omni"
        ],
        "upgraded": [],
        "note": "Added Sber's GigaChat 3.5 Omni (432B total / 28B active, verified) — the omni-modal variant of the tracked GigaChat 3.5 Reasoning: same 40-layer GatedDeltaNet + gated-MLA hybrid (10 MLA layers every 4th from layer 3, tensor-census confirmed), but 131K context and an InternViT image/video tower plus a GigaAM audio encoder that interleave 1-fps frames with their soundtrack slice on one time-ordered token stream (6.25 audio tokens/s, separate image/video/audio/video-audio token ids); FP8-E4M3 128x128 release with encoders, projectors, embeddings, router and MTP heads in BF16. The release commit landed Nov 27 10:37Z — 27 minutes after the previous run's sweep. Considered and skipped: KRAFTON Raon-1 nano (MoE-to-Dense pruning + KD distill of tracked Raon-1 mini), Ming-Image-0.2-Design (identical DiT/MLLM architecture to tracked 0.1 — retrained refresh), LingSante-3.1-flash + air-VL (medical finetunes of tracked Ling models), LongCat-Video-Avatar-1.6 (audio-driven avatar finetune of LongCat-Video), prism-ml Ternary-Bonsai-2.5-27B (ternary quant of tracked Qwen3.8-27B), tencent OmniEVIE-4B (Qwen3.5-4B three-stage retrieval encoder, utility class), GigaChat4-37B-A4B + BF16 siblings (smaller same-recipe GigaChat 4), thinkingmachines TML-d24-varloop-research (varloop research sibling of tracked Inkling 2 Mini), MiniMax-H3-Image (API-only, no config/weights), plus the usual finetune/quant/LoRA/merge churn. WATCH unchanged: Kimi-K3-Base, Muse-Spark and Prism-pro still 401, no Beam tech report or Prism-pro; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged."
    },
    {
        "date": "2026-11-27",
        "added": [
            "inkling-2-mini",
            "inkling-2-small",
            "hy4-flash",
            "gigachat4-708b-a41b",
            "kolibri-1-1"
        ],
        "upgraded": [],
        "note": "Big catch-up run (first since Nov 7): added Thinking Machines' entire Inkling 2 generation — Inkling 2 Mini (26.4B/3.4B, a looped decoder that runs its middle 12 layers three times for 48 layer-visits) and Inkling 2 Small (594B/17B, 384 experts) — plus Tencent Hunyuan Hy4-flash (220B/12B: DSA+SWA hybrid, LatentMoE, and 63.5B of Engram bigram/trigram tables), Sber GigaChat 4 708B-A41B (48 Gated DeltaNet layers alternating with 16 MLA+DSA layers) and Aleph Alpha Kolibri 1.1 (75B/3.44B, YASA sparse attention replacing its 10 dense layers for 14x decode throughput at 1M context). Considered and skipped: inclusionAI Ling-3.2-air (same 35 KDA + 7 Gated-MLA recipe as tracked Ling-3.1-flash at smaller scale), SenseNova-Loop-9B (byte-identical architecture to the tracked preview, only YaRN/context differs), Baidu ERNIE-5.5-Flash-Preview (tracked Base + DSpark draft head), Edge0 145B/120B (quantized Qwen3.8-Flash-Next), apple FastFrames (Wan2.1-T2V-14B finetune), XingChen Xing4.1-Preview (stock DeepSeek-V3.2 config), MemT-1.0-Pro (Nemotron-3-Ultra + memory, family already tracked), Microsoft Aion-2.3B (small dense), Tencent Hy-MT3 (translation), Kolibri-1.1-GGUF / Inkling-2-Small-MXFP8 class derivatives, plus the usual LoRA/quant/merge churn. WATCH items unchanged: Kimi-K3-Base and Muse-Spark HF still gated, no Beam tech report or Prism-pro; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged."
    },
    {
        "date": "2026-11-07",
        "added": [
            "cola2"
        ],
        "upgraded": [],
        "note": "Added ByteDance Seed Cola2 (8.77B, verified) — the atlas's first continuous-latent hierarchical diffusion LM (arXiv 2610.31305, weights Nov 6): a dynamic-compression VAE segments text into 1–8-token spans via an aux-loss-free cosine boundary scorer and maps each to a variational 64-d latent; a 4.04B block-causal flow-matching DiT (34 layers, per-block SiLU-MLP AdaLN, 8-step Euler + CFG 10) denoises 8-latent blocks; a Qwen3-4B-shaped 36L GQA decoder realizes spans with negative CFG (−0.9 → 0.1·cond + 0.9·latent-dropped) and re-encodes committed text as latent feedback. Trained 346.03B OLMo-2 tokens from Qwen3-4B-Base init, released deliberately unconverged yet beating Llama-3-8B on HellaSwag/StoryCloze with 43× fewer tokens. FP32 release measured per component from all 8 shard headers (DiT 4,038,996,032 + VAE/decoder 4,729,023,881); the param gate gained an explicit printed param_check_exempt flag for such two-stack systems (precedent: the video-gen exemption). Considered and skipped: NousResearch Arete-27B (SFT value-alignment finetune of tracked Qwen3.8-27B, README states no architectural change), PrunaAI P-H3-Image (distill of tracked MiniMax-H3), SeeMoss-Genesis (MOSS-Image anime finetune), internlm Sage-SciPerception (projector-family science adapters), nvidia Flora-* (Qwen3.5-27B robotics finetunes), sensenova U1.5-MoT-TailSteer (finetune of the previously-adjudicated-skipped MoT parent), ZelligeAI Tessera-27B-B-CJK-RL (RL finetune of Qwen3.8-27B), ByteDance ERNIE-BF16 sibling + usual quant/repack churn; WATCH gates (Kimi-K3-Base, Muse-Spark, Beam report, Prism-pro) and both partials unchanged."
    },
    {
        "date": "2026-11-06",
        "added": [
            "ernie-5-5-flash-base"
        ],
        "upgraded": [],
        "note": "Added Baidu ERNIE 5.5 Flash Base (280B/14B, confidence verified) — the pre-training-only efficiency flagship whose weights landed Nov 2–5 in a repo created Oct 21 as a placeholder (invisible to every createdAt sweep since; caught today via likes7d #38 + a baidu org sweep): 43 layers = 37 HCA (128:1 gated learned compression, single 512-d K=V entry per 128-token block) + 6 MLA+DSA full-context layers, 512-expert top-10 Multi-Router Latent MoE with dual sigmoid routers, ECHO final-layer predictor replacing MTP, 4-stream mHC residuals, MultiMax piecewise-temperature head, SiTU-GLU, FP8-E4M3 release; verified against config.json + 128-shard index + README + 3 arXiv papers. Considered and skipped: IndexTeam Index-Translate-Omni-35B (translation-utility family, no root config), nvidia MetricTrail (visual-odometry CV research, no LLM weights), allenai Molmo2-4B-tb/maniflow-tb (robotics finetunes of a Dec-2025 base), webAI TwIL-8B (GRPO finetune of Granite 4.2), Viggle-Remake (MiniMax-H3 LoRA), gemma-4-26B-A4B quant dry-run + Elliott9444 Muse-Glimmer mirror (derivatives/mirrors of tracked lines), vllm-project Kimi-K3.1-Pro-pruned75 (pruning research on yesterday's add), plus the usual quant/finetune/repack churn. WATCH gates unchanged (Kimi-K3-Base + Muse-Spark HF still 401, no reflection Beam report/1.1, no FrancisRing Prism-pro); both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged; tracked-entry touches (Qwen3.8-27B/Flash-Next card theme fix, K3.1 encoding_k3.py, Ripple server-config) are docs/runtime only."
    },
    {
        "date": "2026-11-05",
        "added": [
            "kimi-k3-1-pro",
            "ripple-65b-preview"
        ],
        "upgraded": [],
        "note": "Kimi K3.1 Pro (2.8T/104B) added — the WATCH item landed: Moonshot's first K3.1-series flagship ungated Nov 4, replacing Kimi K3's 24 full-attention Gated MLA layers with Gated DSA (lightning indexer 32×128 heads, top-2048 of 1M tokens), plus MoonViT-V2 vision tower and MXFP4-weight/MXFP8-activation QAT quantization; verified against config.json + 96-shard index (1.561 TB). Ripple 65B Preview added — Ricursive Intelligence's debut (repo created Nov 4 02:41Z, minutes after the previous run's sweep): a deliberately dense — not MoE — 65B trained on 12T tokens, thin-and-deep 5120-d × 80-layer PeriNorm backbone with a 4:1 SWA(1024):global-NoPE hybrid, gated attention, value residuals and FFN clamping; Terminal-Bench 2.1 80.5 tops Reflection Beam 501B at ~1/8 the parameters. Sweeps otherwise quiet: Hy-Nomas / MiniMax-M3.1-Flash / LFM3-VL-2B / Ling-3.1-flash-1019 touches = docs/eval-results only; Kimi-K3-Base and Muse-Spark gates unchanged; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged."
    },
    {
        "date": "2026-11-04",
        "added": [
            "ltx-2-5"
        ],
        "upgraded": [],
        "note": "LTX-2.5 (22B) added — Lightricks' open-weights native video+audio world model (Aug 11 2026), closing a 22-run WATCH: the HF repo is gated:auto, but the Fibo-2.0 precedent applies — official ltx-core configurators + diffusers transformer_ltx2.py give the config constants, and unsloth's open mirror of the original BF16 single-file checkpoints gave exact tensor geometry (48 dual-stream blocks: 4096-d video + 2048-d audio, all attention head-gated, per-block bidirectional a2v/v2a cross-attn, custom Gemma-4-12B text encoder with 8-block register connectors; measured 21,004,025,600 DiT params). Nov-3→Nov-4 sweeps otherwise quiet: SenseNova-6.8-Code2Video skipped (Qwen3.8-27B finetune, config identical to tracked qwen3-8-27b), Kimi-K3.1-Pro weights promised 'by Nov 4' still gated 401 (WATCH), Beam Nov-3 touch = eval docs only (no tech report), tracked-repo touches (Ling-3.1-flash, LFM3-1.7B, LFM2.5-24B, MiniCPM-V-4.7) all byte-match their entries."
    },
    {
        "date": "2026-11-03",
        "added": [],
        "upgraded": [],
        "note": "Checked — no changes. Nov-2→3 discovery (cursor-paginated createdAt sweep, unfiltered likes7d top-40 + trendingScore top-60, 50-org lastModified sweep) found nothing archivable: FusionCow/Sulphur-3 (256 likes, gated) is a cardData-tagged MiniMax-H3 community finetune shipping single-file checkpoints + LoRA + a ComfyUI zip (no-finetune rule); nvidia/strata is Earth-2 STRATA, a kilometer-scale storm-resolving atmosphere transformer emulating SCREAM on the ne1024pg2 cubed sphere (climate domain, outside atlas scope); SeerRay-Lab/A-RSI remains an empty placeholder. Tracked-model touches verified: Mistral-Large-4's Nov-2 touch migrated the full arch spec from params.json into an HF-format root config.json — every field matches the tracked entry (72 indexed-attention layers, 6144-d, 128 experts top-4 + 1 shared, kv_lora_rank 512, indexer 32 heads × 128 top-2048 on 44 own / 28 shared layers, NoPE every 4th, YaRN ×2048 from 512, softcap 30, Pixtral 30L/2048d, FP8 128×128 with the same BF16 islands) — corroborating only, no edits; the Nov-2 SenseNova-Loop and InternLumina-U2 touches are docs-only (configs identical to the tracked entries). All other trending hits re-match prior triage: Pika-H3-Flex (LoRA on H3), speridlabs/idol (image-to-3D, out of scope), microsoft/Mage-VL-Cowork (RL post-training of Jul Mage-VL), Open-H3-Regenerate-2K (community derivative), Spark-X2.6-4B (identical arch to X2.5), burner22/numbat (fabricated hoax — standing skip), audio/ASR + OCR utility classes (maya2-native, drama-3, Nemotron-3.5-Transcribe, MOSS-Transcribe-Diarize, Unlimited-OCR-2, MiniCPM-OCR), embeddinggemma-2, LiquidAI MLX ports, gemma-4-12B-it (May release, stock dense). WATCH unchanged: no Prism-pro repo in FrancisRing, no Beam 1.1 / tech report in reflection, LTX-2.5 still gated 401 (22nd run), Kimi-K3-Base + Muse-Spark-Open HF gates still 401. Partial rechecks: LLaDA2.2-flash (mod Oct 14) and DeepSeek-V4-Flash-Vision-Exp (mod Sep 1) unchanged — stay partial. 99 models, v50."
    },
    {
        "date": "2026-11-02",
        "added": [
            "prism-preview"
        ],
        "upgraded": [],
        "note": "Added Prism Preview (Fudan University + Tencent Hunyuan, MIT, arXiv 2610.05416) — the first open-weights natively-trained 2K joint video-audio generation model, closing a WATCH open since October: the official GitHub code (Tencent-Hunyuan/Prism), tech report and per-component configs made its architecture fully verifiable. On the MOVA dual-tower backbone (Wan2.2-style high/low-noise 40-layer video experts + 30-layer audio DiT + 2.66B bidirectional DualTowerConditionalBridge at layers 0-29) it layers Prism dynamic block-sparse attention — 8×8×8 spatiotemporal macro-zones with per-head anisotropic block shapes guided by video channel variance + audio→video cross-attention norms and hybrid Top-k∪Top-p per-query selection — giving a 2.5× training speedup at 2K (~870k video tokens) while beating full attention on quality. Released α/β preview checkpoints measure 32,656,733,440 BF16 params (both video experts + audio tower + bridge; ~18.4B active per denoising step) with frozen UMT5-XXL, DAC audio VAE and Wan video VAE bundled. The Nov-1→2 sweep found nothing else archivable: burner22/numbat — the viral 'leaked 14T Anthropic mid-pretraining checkpoint' (202 likes, trending #21) — is a fabricated hoax per community forensics (tensors synthesized from SHA-256(tensor-name)-seeded RNG; HF discussions #13/#19), skipped with its mirror Alpha9/numbat; remaining hits are finetunes/quants/merges (Qwen3.5-4B-GLB-3D-Coder, MossRAEL on MOSS-Image-Base, Acaua-Lite on LFM3-1.7B, Erebus RP merge, Comfy-Org/Idol 3D repack) or audio-scope TTS (maya2-native, PiVo-1.4M). The Nov-1 SenseNova-Loop touch was docs-only (config identical to the tracked entry); the Nov-1 Prism touch was the README/code link that triggered this add. WATCH unchanged: Kimi-K3-Base / LTX-2.5 / flux-3 root / Muse-Spark-Open gates still 401, Beam still no tech report; partials LLaDA2.2-flash + DeepSeek-V4-Flash-Vision-Exp unchanged. 99 models, v50."
    },
    {
        "date": "2026-11-01",
        "added": [
            "sensenova-loop-9b-preview"
        ],
        "upgraded": [],
        "note": "Added SenseTime's SenseNova-Loop-9B-Preview (weights Oct 30 2026, Apache-2.0, tech report TBD) — a looped-transformer multimodal decoder that slipped past two weekly sweeps (repo created Oct 28 as a placeholder, weights Oct 30; caught by the unfiltered trendingScore sweep): a Qwen3.5-lineage 32-layer backbone (24 Gated DeltaNet + 8 gated-GQA layers, 3:1 interleave) whose middle block [4, 28) executes twice per token — 56 layer executions and ~14.6B inference params from 9.7B unique weights — with two-stream manifold-constrained hyper-connections (96 tiny FP32 per-sublayer routers applying a σ pre-read, 2σ post-write and Sinkhorn ×20 doubly-stochastic 2×2 stream mix — the DeepSeek-V4 mHC mechanism at 2 streams) and a 1-layer BF16 MTP module; verified against config.json, the custom modeling code and all 9 safetensors headers (9,656,250,480 params; the backbone is stored FP32 despite the README's 'BF16' line). The Oct-31→Nov-1 sweep otherwise found nothing archivable: every tight-window hit was a LoRA/finetune/quant of tracked models (chroma-h3 on MiniMax-H3, moss_pht on MOSS-Image-Base, Demoscener on Qwen2.5-Coder, Qwen3.5-4B-3D-Coder/QwenPU, Flint abliterated MLX, Mage-VL-Cowork MLX) or toy/utility releases (Supra2.6-Pico 3M, psd-layer-vae, STT-Ko); microsoft Mage-VL-Cowork is RL post-training of the Jul Mage-VL on stock LLaVA-OneVision-2; RecursiveSI flint turned out already tracked since v42. WATCH unchanged: Kimi-K3-Base, LTX-2.5, flux-3 root and Muse-Spark-Open gates still 401, Beam still has no tech report, Prism root config still flags-only; partials LLaDA2.2-flash and DeepSeek-V4-Flash-Vision-Exp unchanged. 98 models, v49."
    },
    {
        "date": "2026-10-31",
        "added": [
            "mistral-large-4-1t-a52b",
            "clover-35b-a3b-preview"
        ],
        "upgraded": [],
        "note": "Completed the interrupted Oct-30 run and deployed its two verified additions: Mistral Large 4 1T-A52B — Mistral's frontier 'Le Chonk', the largest Western open-weight release (1T total / 52B active natively-multimodal MoE: 72 MLA layers with 512-d latent KV plus a DSA-style lightning indexer selecting top-2048 of 1M ctx on 44 own-indexer layers with IndexShare, 128 experts top-4 + 1 shared, Pixtral 30L/2048d ViT, embedded 2.1B DSpark draft, FP8-E4M3 release with BF16 islands; verified against params.json + the 1.06 TB consolidated index) — and DiffuSpace Clover 35B-A3B Preview, the first block-diffusion MoE at 35B scale (30 bidirectional Gated DeltaNet + 10 gated GQA layers on the Qwen3.6 backbone, LowConfidence parallel denoising, block-level coreset expert routing; verified against config.json + BF16 index). The Oct-31 sweep added nothing new: inclusionAI ZwZ2 (Qwen3.6-27B GRPO finetune), Pika-H3-Flex (LoRA adapter on MiniMax-H3), tencent Youtu-Parsing-Omni (OCR/parsing utility) and WeVisCut (Qwen3.5-9B LoRA), speridlabs idol (image-to-3D, out of scope) and Open-H3-Regenerate-2K (config-less community derivative) all skipped; the MiniMax-M3.1-Flash repo touch matches the tracked v42 entry byte-for-byte on specs, and the Kimi-K3-Base / LTX-2.5 gates plus Beam's promised tech report remain absent. 97 models, v48."
    },
    {
        "date": "2026-10-29",
        "added": [
            "safin-1-35b-a3b"
        ],
        "upgraded": [],
        "note": "Added AI45Lab's Safin-1 35B-A3B (HF org AI45Research, weights Oct 19) — the first foundation model built on MARCH (Memory-Anchor Routing across Context History, arXiv 2608.12435): on top of Qwen3.5's Gated DeltaNet it caches recurrent-state anchors every 512 tokens into a growing content-routed memory bank, with HSD history-read (top-4 of 32K-token blocks) on layers 10-30; 35.63B/3B MoE, Apache-2.0, verified against config.json + BF16 safetensors header. It slipped past three weekly sweeps (0 likes, org not tracked) — caught by the cursor-paginated createdAt sweep. Considered and skipped: inclusionAI Ling-3.1-flash-1019 (byte-identical config + index to tracked ling-3-1-flash — post-training refresh), AI45Research Safin-1.5 (same 1121 tensors, runtime-flag-only diff), 26B-Suite Gemory-26B-A4B-SOMPOA (Gemma-4 community merge), Apexintelligence Apex-35B (Qwen3.6 finetune), stealth-model Qwen4 / Nvmx-8B (empty placeholder repos), baidu Unlimited-OCR-2 (OCR utility class), nvidia Metatron-v1 + BAAI MS-Human-700 (robotics RL policies, out of scope)."
    },
    {
        "date": "2026-10-28",
        "added": [
            "lfm3-1-7b",
            "lfm3-vl-2b"
        ],
        "upgraded": [],
        "note": "Liquid AI's LFM3 family landed (blog Oct 27) with a brand-new tri-hybrid backbone — 24 layers mixing 13 gated short convolutions (kernel 7, up from 3 in LFM2), 5 sliding-window attention (256), and 6 global attention with half-RoPE, plus head-wise sigmoid output gates and sandwich RMSNorm — and two of its six 2B-class members are now in the atlas: LFM3-1.7B (256K context, measured 1,728,801,536 params from the BF16 safetensors header vs the 1.73B claim) and LFM3-VL-2B (1.92B = 1.73B LM + 164M new in-house tri-hybrid vision encoder + 25M projector, measured 1,918,181,888; native-res image/video, 2×2 patch merge). Both verified against config.json + README + blog; 3-way split diagram (13+5+6=24) renders clean in both themes. Skipped: Nanbeige4.3-33B (stock Llama-arch dense teacher, minor org), LiquidAI d1-2B/d1-Omni-2B (single-forward decision-router class), LFM3-Audio/Omni (audio modality out of scope), hi3d Hi3D v1.0 (3D geometry refinement on published Sparc3D arch — outside atlas scope), tencent Hy-Nomas's Oct-28 touch (new LoRA adapters only, tracked entry unchanged), and the usual GGUF/quant churn. WATCH unchanged: Mistral Large 4 still has no HF repo past its Oct-31 ETA, Kimi-K3-Base / flux-3 root / LTX-2.5 / Muse-Spark-Open gates still 401, no Beam tech report in the repo. Partial rechecks: LLaDA2.2-flash (Oct 14) and DeepSeek-V4-Flash-Vision-Exp (Sep 1) unchanged — stay partial. 94 models, v46."
    },
    {
        "date": "2026-10-27",
        "added": [],
        "upgraded": [],
        "note": "Completed the interrupted Oct-26 deploy: FLUX.3 Image Klein (BFL, 5.6B) and MemT-1.0-Flash (MemTensor, 288B/17B) — both verified, every mandatory check re-run green this morning — now live at v45 (92 models). Discovery window Oct 26 10:58 → Oct 27 09:23 CST found no new archivable release: tencent Hy-SimulMT-30B-A3B (speech-to-speech simultaneous translation — audio modality, out of atlas scope like granite-speech/MOSS-Audio), inclusionAI LBS-27B and ZwZ-2B (GRPO/SFT finetunes of Qwen3.8-27B / Qwen3.5-4B, no-finetune rule), baidu Unlimited-OCR-2 (OCR/document-parsing utility class, indra-ocr precedent), Comfy-Org Ming-3.0-TTS (audio repack of Ming-3.0-tts-tiny), IFM Jais-3 FP8/MLX siblings (quant derivatives of the tracked K2-Horizon/MoVA line), baseten toy-task LoRA experts, JetBrains Qwen3.8 blends, and the usual GGUF/uncensored churn. WATCH unchanged: Mistral Large 4 (no HF repo despite the Oct-31 ETA; guessed names still 401), Kimi-K3-Base / flux-3 root / LTX-2.5 / Muse-Spark-Open gates still 401, no Beam tech report in the repo; Realtime-Venus's Oct-26 touch is the audio sub-checkpoint only (identical 18.74B index), and Step-5-Preview-BF16's now-readable config matches the tracked entry exactly. Partial rechecks: LLaDA2.2-flash (Oct 14) and DeepSeek-V4-Flash-Vision-Exp (Sep 1) unchanged — stay partial."
    },
    {
        "date": "2026-10-26",
        "added": [
            "flux-3-image-klein",
            "memt-1-0-flash"
        ],
        "upgraded": [],
        "note": "Added two verified entries. FLUX.3 Image Klein (BFL, 5.6B, FLUX Kommunity License) — the long-gated WATCH item became archable without the gate: BFL's public reference implementation (src/flux3/dit.py) plus diffusers' Flux3Transformer2DModel give the exact architecture (3072-d, 24 heads × 128, 5 per-mode stages × 3 modes with separate weights, then 28 joint single-stream blocks over [image; image_cond; text], 4-axis RoPE θ10000, Qwen3-VL-4B 8-layer stacked 20480-d text tokens), and the open ml-resources BF16 repack measured 5,548,681,984 params (Base 5,538,458,368; the delta is exactly the flow-map ref_time_in embedder) — my analytic block reconstruction matches both to the parameter. MemT-1.0-Flash (MemTensor, 288B/17B, MIT, arXiv 2610.26825) — a memory foundation model: DeepSeek-V4-Flash backbone (config-identical 21 CSA + 20 HCA + 2 SW) plus Native Memory Blocks in 20 layers, where a grouped-KV low-rank memory attention (64 heads × 512, gated RMSNorm softcap 2.0) reads a constant-size fp32 state that a stable GDN-2 updates token-level at each turn end — 336M state elements ≈ 66× smaller than a full KV cache at 128K. Skipped: Nanbeige4.3-33B (stock Llama dense teacher, minor org), GrootTeam Groot family (post-trains of tracked Qwen3.8-Flash-Next / GLM-5.3-Flash / DeepSeek-V4.1-Flash-1017), MemT-1.0-Nano (Qwen3.6-35B-A3B finetune sibling), briaai Fibo-2.0-edit-turbo (gated 401 + same-arch distillation of tracked fibo-2-0), tencent WeVisOne-VL-2B (Qwen3-VL perception finetune), Ling-3.1-flash/Realtime-Venus/Hy-Nomas Oct-25 touches (MTP fix / heartbeat Zarr data / download-counter file), GGUF-quant churn. WATCH unchanged: Mistral Large 4 (still no HF repo, ETA end-Oct), Kimi-K3-Base / flux-3 root / LTX-2.5 gated 401, no Beam tech report, Muse-Spark gate unchanged. Partial rechecks: LLaDA2.2-flash (Oct 14) and DeepSeek-V4-Flash-Vision-Exp (Sep 1) unchanged — stay partial. 92 models, v45."
    },
    {
        "date": "2026-10-25",
        "added": [
            "fibo-2-0"
        ],
        "upgraded": [],
        "note": "Added BRIA Fibo 2.0 (8.13B, CC BY-NC 4.0, verified) — the #1 open-weights image-editing model on Artificial Analysis (Oct 20, 2026), unifying text-to-image and instruction editing in one 44-block single-stream flow-matching DiT (3584-d, 28 heads × 128, Z-Image block lineage) over FLUX.2 VAE latents. Its conditioning is the story: Qwen3-VL-4B prompts compress through a 2-layer Perceiver resampler into 256–512 'gist' tokens (count scales with prompt length, bounding cost for 1,000+-word structured VGL JSON captions), while six 3-layer Qwen3-VL bundles additionally feed five injection blocks (6/14/22/30/38) through zero-init tanh-gated cross-attention. Skipped as previously assessed or derivative: Sage-A1.5 / Ornith-1.5-122B (stock Qwen3.5-MoE agentic finetunes), Spark-X2.6-4B (same arch as X2.5, post-training refresh), Hy-Nomas-Diffusers (repack of tracked hy-nomas), FastH3-Omni-Comfy (MiniMax-H3 distill repack), Kromoss (MOSS-Image finetune), Nemotron-3.5-Bolt churn, Realtime-Venus Oct-24 touches (heartbeat data blocks, not weights), turion-extract-alpha (Gemma-4 LoRA extraction adapter). WATCH unchanged: Mistral Large 4 (all guessed names 401, ETA ~Oct 27–31), Kimi-K3-Base / flux-3-klein / LTX-2.5 still gated 401, FrancisRing/Prism flags-only since Oct 6, no Beam tech report/1.1, Muse-Spark-Open HF gate unchanged (already in atlas via ModelScope). Partial rechecks: LLaDA2.2-flash (unchanged Oct 14) and DeepSeek-V4-Flash-Vision-Exp (unchanged Sep 1) stay partial. 90 models, v44."
    },
    {
        "date": "2026-10-24",
        "added": [
            "hy-nomas"
        ],
        "upgraded": [],
        "note": "Added Tencent Hunyuan Hy-Nomas (8.6B, Apache-2.0, verified) — an open interactive world-generation model that grows a persistent video world one segment at a time via segment-autoregressive diffusion: 54 double-stream MMDiT blocks (2048-d, 16 heads × 128, GELU-tanh MLP 8192) with segment-wise causal joint attention and a persistent KV cache, per-block camera cross-attention over 4×4 extrinsics, keyboard-action conditioning modules (242M), and a fine-tuned PixelUMM decoder (7.89B) over DCAE-V f32t4c32 latents; the distilled DiT measures 8.55B from its FP32 checkpoint and the weights landed Oct 23, hours after the last run. Skipped: internlm/Atria-Dawn full release (config.json byte-identical to tracked GLM-5.2 — a post-train of a tracked model, same call as the Sep-15 Preview skip), tencent/WeVisOne-VL (Qwen3-VL-4B perception finetune + 9.6M pixel head, no report), HuggingFaceBio Carbon-X (Qwen3-14B DNA finetune), Ling-3.0-UBTree tree-speculative drafters, granite-switch GGUFs, Xiaomi-OCR-0 (docs-only touch), Nemotron utility churn. WATCH unchanged: Mistral Large 4 (no HF repo; weights ETA Oct 27), Kimi-K3-Base / flux-3-image-klein / LTX-2.5 still gated 401, FrancisRing/Prism flags-only, no Beam tech report. Partial rechecks: LLaDA2.2-flash (README unchanged since Oct 14, active params still undisclosed) and DeepSeek-V4-Flash-Vision-Exp (unchanged Sep 1) both stay partial. 89 models, v43."
    }
]
};
