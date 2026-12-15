window.ATLAS_CHANGELOG = {
  "last_run": "2026-12-14 09:34",
  "entries": [
    {
        "date": "2026-12-14",
        "added": [
            "bienenelfe-mini"
        ],
        "upgraded": [],
        "note": "Added Bienenelfe-Mini (Aleph Alpha, 11.9B total / 0.65B active, Apache-2.0) — the research proxy Aleph Alpha released on its own on 12 December and the narrowest deep MoE in the atlas: it keeps Bienenelfe 1.0's 50 blocks, 4:1 sliding/full pattern (40 SWA layers with win 513 and RoPE θ 2,000 + 10 full-attention layers with no positional encoding), 384 routed experts top-6 + 1 shared, 128K vocab and 256K trained context, and shrinks only the width (2,560 → 1,024, 48/4 → 20/2 heads, expert FFN 512 → 192), so 0.65B active parameters ride on 192-wide experts — 5.4% activation, the lowest here. The five-shard FP8 release reproduces both official counts to the parameter (11,924,513,024 total, 645,767,424 active) and ships BF16 RL branches; yesterday's run had dismissed the Bienenelfe-Mini-GGUF/SFT repos as 'quants of tracked bienenelfe-1-1', but they are the GGUF and SFT stages of this separate 11.9B model (bienenelfe-1-1 is the 75.1B YASA model), so that skip was reversed. The Dec 13 → 14 window itself was empty — 4,164 newly created HF repos (42-page cursor sweep), the unfiltered likes7d top-40 and trendingScore top-60, 79-org lastModified and both release boards — with only RWKV7-G1n 7.2B/13.3B dated checkpoints (no arch docs, ≤3 likes; standing skip), Cloudflare Clef 2 and FataLabs Rho1 (decision models), Aeonthic Lumen-4 (Gemma-4-26B-A4B re-quants), CVLTAI Eleutheria (Qwen4-35B value-alignment finetune), IceXVII Loom-1 (toy recurrent research checkpoint), Aleph Alpha's GGUF/SFT/RL branches and the usual Qwen4/Swift-Qwen4 quant, merge and abliteration churn considered; WATCH unchanged (Kimi-K3-Base, Prism-pro, MiniMax-M4 and GLM-5.4 still gated, Muse-Spark-Open 200 unchanged) and both partials untouched since Oct 14 / Sep 1."
    },
    {
        "date": "2026-12-13",
        "added": [
            "zaya1-5-8b-diffusion"
        ],
        "upgraded": [],
        "note": "Added ZAYA1.5-8B-Diffusion (Zyphra, 8.8B total / 1.3B active, Apache-2.0) — the atlas's first Compressed Convolutional Attention model: all 40 layers keep Q/K/V in a shared 128-d-per-head latent (8 Q heads, 2 KV heads; no up-projections) with a depthwise and a 10-group causal conv over the QK latents plus a one-step v-shift, and the release is a self-speculative diffusion LM — one set of weights drafts 7 tokens per forward pass and verifies them causally in the same pass (TiDAR-style training, 16-mask shared canvas, rank-256 DSpark-inspired Markov head), 0.67B of extra output/Markov heads taking the checkpoint to 9,511,905,784 BF16 params. It was missed by the Dec 10-12 runs because it was created Dec 9 as a weightless 0-like placeholder, its weights landed Dec 10 21:47Z (outside every createdAt window that followed) and Zyphra was not in the org sweep — Zyphra now is. The rest of the Dec 10 → 13 window was derivative or out of scope: slm4all/SLM4ALL-v1 (643 likes but a stock 135M Llama with 30L/576d), SupraLabs Supra2.6-Pro-Base (85M gated-DeltaNet architecture preview, below the ~1B floor), OpenMOSS ETA0-27B (stock Qwen3.5-27B robotics continued training, the same recipe as its skipped preview), SteelmanLabs Dexter-1-0.8B (Holo-3.1-0.8B VLA finetune), ACE-Music V1-Flash (audio generation), facebook/surround (Meta 360-degree novel-view-synthesis research release, fair-noncommercial gate, config 401), BAAI VerdiWM (repo scaffolding only, no weights), TheDrummer DeepSeek-Quickie-552B-A16B (re-encoded DeepSeek-V4.1), Betelgeuse sagittarius-a + Cohere North-Mini-Code-dspark (spec-decode drafts), and the usual Swift-Qwen4 / Qwen4-35B-A3B quant, merge and abliteration churn. baidu/Unlimited-SVG keeps climbing (805 → 3,191 likes) but remains a DeepSeek-VL2-based image-to-SVG converter with no new architecture; WATCH gates unchanged (Kimi-K3-Base, Prism-pro, MiniMax-M4 and GLM-5.4 still 401 / no open weights, Muse-Spark-Open gate stands) and both partials untouched."
    },
    {
        "date": "2026-12-12",
        "added": [],
        "upgraded": [],
        "note": "Checked — no changes. The Dec 11 09:23 → Dec 12 09:23 CST window was the quietest in weeks: 4,120 newly created HF repos (cursor-paginated createdAt sweep), the unfiltered likes7d top-40 and trendingScore top-60, per-org lastModified across 78 tracked and frontier orgs, and both release boards held zero archivable releases — not one new text-to-image or image-to-video repo appeared at all. The day's only open-weight launches were derivative or out of scope: ACE-Music V1-Flash (181 likes, 30-language music generation on a looped transformer over a Qwen3.5-2B base — audio-gen is not an atlas modality), SenseNova MT-Forcing (multi-turn image-editing post-train of the already-skipped U1.5-8B-MoT family), Thinking Machines Inkling-2-Mini-Base (base checkpoint of the tracked 26.4B/3.4B entry), zenteiq-ai Dhir 5B-A1.7B (a genuinely from-scratch Indian 28L/2560d/12-expert-top-2 MoE, but stock GQA architecture at 5 likes — same class as Nanbeige4.3), Microsoft MoGe-3 (monocular geometry), Tencent's WeMM-Embedding-Omni family (feature-extraction encoders), Kakao kanana-2-o-1.3b, Direct3D-V3.1 (3D) and the usual Qwen4-35B-A3B quant/merge churn. Two novel-but-sub-floor research releases noted and skipped: Negix Foveated-HyperPixel-300M (329M pixel-U-Net Japanese LM) sits below the atlas's ~1B scale floor, and tablinum Moon-Beam-2-8B-A1B (looped middle layers, 3.1M ctx) is a finetune of Moon-Beam-8B-A1B on the Bailing/Ling backbone. WATCH unchanged: Kimi-K3-Base and Prism-pro still 401, Muse-Spark-Open gate stands, MiniMax-M4's 2.74T/66B tech report (arXiv 2612.11484) is public but no HF or ModelScope repo exists yet, and GLM-5.4 remains API-only despite its Loop Transformer (28 GLM-5 layers run twice) claims; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) untouched since Oct 14 / Sep 1."
    },
    {
        "date": "2026-12-11",
        "added": [],
        "upgraded": [],
        "note": "Checked — no changes. The Dec 10 09:32 → Dec 11 09:23 CST window (800 new HF repos, plus likes7d/trendingScore top-40/60 and 80+ org lastModified sweeps) held nothing archivable. Tencent touched Hy4-base and Hy4-flash-base, but those are the pretrained checkpoints behind the tracked hy4-preview/hy4-flash — the same backbones (78L/6144d/256-expert top-8 DSA; 42L/3072d/512-expert top-16 DSA+SWA, 120,832 vocab, 1M ctx) — so base variants, not new architectures (the official tencent/Hy4 of Oct 29 is likewise the tracked 770B/49B preview backbone plus a 40L/1536d vision tower). Everything else in the nets was out of scope or derivative: inclusionAI SingVL_S1_27B (typed-decision model), NVIDIA Alpamayo-1.5/R1 (autonomous-driving robotics finetunes of Cosmos-Reason2-8B), Cohere Transcribe 2 and LFM3-Audio-2B (audio), Comfy-Org SenseNova-Realita (a MiniMax-H3 realtime audio+video avatar post-train), Qwen-SVG (a GitHub format/research release with no weights), Molmo3-4B (smaller sibling of tracked Molmo3-8B), and the usual Qwen4-35B-A3B quant/merge/abliteration churn. WATCH unchanged: Kimi-K3-Base, Muse-Spark-Open and Prism-pro still gated, MiniMax-M4 and GLM-5.4 still have no open weights; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) untouched since Oct 14 / Sep 1."
    },
    {
        "date": "2026-12-10",
        "added": [
            "ideogram-4-6-dev"
        ],
        "upgraded": [],
        "note": "Added Ideogram 4.6 Dev, Ideogram's open-weight precise-editing model whose weights went public Dec 9 (the repo had sat gated since Dec 1, which is why earlier sweeps passed over it): 9.3B fully single-stream DiT — 34 blocks of 18x256 attention with QK-RMSNorm and 3-axis MRoPE, SwiGLU 12,288, 512-d adaLN — that packs text features (Qwen3-VL-8B hidden states from 13 layers, 53,248-d), reference-image latents (512-d, 4x4 patch) and output latents (128-d) into one sequence, so a single checkpoint does text-to-image and multi-turn instruction editing with no classifier-free guidance in 12 Euler steps up to 4096x4096. Considered and skipped: weightspacelabs Theta-3B (a weight-space autoencoder over model checkpoints, not a language/multimodal generative model), facebook universal-brain (EEG/MEG/iEEG/fMRI/fNIRS neuroscience foundation model), Nanbeige4.3-3B (stock dense Nanbeige backbone), Looped-Qwen4-35B-A3B (adapter on tracked Qwen4), higurashi Haru-122B (speech-to-speech), the Ideogram fp8/nf4/Comfy siblings, plus the usual Qwen4-35B-A3B quant/merge/abliteration churn. WATCH unchanged: Kimi-K3-Base, Muse-Spark-Open and Prism-pro still gated, MiniMax-M4 and GLM-5.4 still have no open weights; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) untouched since their last modifications."
    },
    {
        "date": "2026-12-09",
        "added": [
            "ling-3-2-flash",
            "vidu-s3",
            "basil-1b"
        ],
        "upgraded": [],
        "note": "Recovered and deployed the Dec-8 build, which had finished but never committed: Ling-3.2-flash (560B/25B native-multimodal MoE — 63 KDA + 9 gated-MLA layers, 512 experts top-8 + 1 shared, 0.45B Qwen3-MoE-ViT tower, MIT) and Vidu S3 (133B-A24B streaming joint video+audio DiT, 29 block-causal blocks, 256-expert top-8 video FFN, arXiv 2612.05429) — every mandatory check was re-run on the artifacts first. Added Basil-1B, Rhine AI Lab's (University of Basel) from-scratch uniform-state block-diffusion LM: 14 physical DuoDiT blocks laid out as 2 prelude + 5 looped core + 7 coda, so each forward runs 29 block passes; 32-token blocks are denoised in parallel over a doubled clean/noisy stream, the loop state is re-initialised from noise each forward and the prelude output is re-injected at every visit; 1.0003B BF16 params measured, no license file at release. Today's Dec 7→9 sweep found nothing else archivable: Syzygy Majorana-1 is a quant of tracked Inkling-2-Mini, hongyyyyy dragon-1.0 a Wan2.2-TI2V adapter, CloudGoat Samothrace-1.0-4B an explicit 3M-token research checkpoint, inclusionAI Qwen3.8-27B-UBTree a speculative-decoding artifact, and the rest was Qwen4-35B-A3B derivative churn plus out-of-scope ASR/TTS/OCR/3D/atomistic releases (Cohere transcribe 2.0, Irodori-TTS v5, magenta-realtime-3, specter3, facebook loopmap/UMA/memor). WATCH unchanged: Kimi-K3-Base, Muse-Spark and Prism-pro still gated; MiniMax-M4 and GLM-5.4 still have no open weights; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unchanged."
    },
    {
        "date": "2026-12-07",
        "added": [],
        "upgraded": [],
        "note": "Checked — no changes. The Dec 6 09:23 → Dec 7 09:23 CST window (3,589 new HF repos) was almost pure Qwen4-35B-A3B churn — quantizations, abliterations, merges and finetunes, including the day's most-liked repos (alesha-pro GSQ-RCO-Uncensored, SC117 abliterated, Cyber-Frost 35B, Kvark-Sparkle 2.0, AitherZeal-35B v2, NOVA-Spark-6) — plus derivatives of tracked models elsewhere (CTRL-26B-A3B and HighAgency-26B-A3B on Inkling-2-Mini, Millie 2 on Qwen3.8-Flash-Next, Triq-27B-A3B ternary on Qwen3.6-35B-A3B). The only vendor-side touches were Tencent's gated WeMM-Decision image-chat family (decision class, adjudicated on Dec 6) and NVIDIA's Nemotron-Labs-Sigma nfe/spec distill re-uploads (continuous-diffusion LM, base checkpoints created Oct 5 — out of window); everything else notable in the sweep (Suzume-1B custom architecture, Emergent-Knowledge Kestrel 98.6M, d3xvn Pawn 0.94M chess, DWD-UltraFrame MiniMax-H3 adapter, FunAudioLLM Search-ASR) is below atlas scope or a finetune. WATCH unchanged: Kimi-K3-Base, Muse-Spark-Open and Prism-pro still 401, MiniMax-M4 and GLM-5.4 weights still unpublished; both partials (LLaDA2.2-flash, DeepSeek-V4-Flash-Vision-Exp) unmodified since Oct 14 / Sep 1 — no upgrade."
    },
    {
        "date": "2026-12-06",
        "added": [],
        "upgraded": [],
        "note": "Deployed the Dec-5 run's finished-but-uncommitted artifacts — Qwen4-35B-A3B and FLUNG 8B — after re-running every mandatory check and shortening one split-diagram sub-label that overflowed its box (16Q/2KV × 256); the atlas is live at 121 models, v62. Today's sweep (Dec 5 09:31 → Dec 6 09:23 CST, plus a 15,000-repo createdAt backfill to Dec 2, unfiltered likes7d/trending, a 58-org lastModified pass and both release boards) found no new archivable release: Qwen4-35B-A3B-FP8, the Qwen4 finetunes/Looped/NGram-memory checkpoints, Molmo3-4B (sibling of the tracked 8B), Microsoft Sico-GUI (Qwen3.5 GUI-agent finetunes), medgemma-2, WeMM-Decision, LemonDecider, ETA0-preview-1204, SenseNova-RoboRSI, amazon Chronos-3, allenai vernier, NVIDIA Nemotron-Labs-Sigma distills (Oct/Nov continuous-diffusion LM family, out of window) and Kandinsky-ImageSR derivatives were all skipped. WATCH unchanged: Kimi-K3-Base, Muse-Spark-Open and Prism-pro still 401; both partial entries unchanged."
    },
    {
        "date": "2026-12-05",
        "added": [
            "qwen4-35b-a3b",
            "flung-8b"
        ],
        "upgraded": [],
        "note": "Added Qwen4-35B-A3B, the first open Qwen4 model: 35B total / 3B active (plus a 20B n-gram table and 2B MTP, so the BF16 index measures 56.82B) on 40 layers of 10x[3 Gated DeltaNet + 1 QSA sparse], 256 experts top-8 + 1 shared with 512-wide expert FFNs, rank-256 gated residuals, native 1M context, Apache-2.0. Added FLUNG 8B, Black Forest Labs' first language model: a FLUX-style flow-matching text transformer that denoises 128-token blocks in parallel over 64 steps with self-conditioning and flow-map jumps (7.9B excluding embeddings, 9.03B measured BF16, CC BY-NC, arXiv 2612.06003). This run also recovered and deployed the Dec-3/Dec-4 artifacts that had been built but never committed (EKA-1, MiniCPM5 15B-A2.5B, Molmo3 8B and the Bienenelfe renames). Considered and skipped: Qwen4-35B-A3B-FP8 (quantized sibling) and the Qwen4 community finetunes/abliterations, Qwen4-Max (API-only, no repo), OpenMOSS-Team ETA0-preview-27B-1204 (Qwen3.5-27B robotics continued-training), inclusionAI SingVL-S1 27B (single-forward decision model), internlm Sage-Interaction (interaction utility), baidu Unlimited-SVG (DeepSeek-OCR-derived image-to-SVG converter; repacks churning), medgemma-2, Lumine2, Ternary-Bonsai-2.5, Kandinsky-ImageSR-2.0 and the usual GGUF/merge/uncensored churn."
    },
    {
        "date": "2026-12-04",
        "added": [
            "minicpm5-15b-a2-5b",
            "molmo3-8b"
        ],
        "upgraded": [
            "kolibri-1-1",
            "kolibri-1"
        ],
        "note": "Added MiniCPM5 15B-A2.5B (OpenBMB's on-device flagship, uploaded Nov 18 but missed during the Nov 8-27 cron outage: 160 fine-grained experts top-16 with 512-wide expert FFNs, gated GQA with only 2 KV heads, one dense layer, 512K context, 15.00B measured) and Molmo3-8B (Ai2's fully open spatial/3D VLM: a stock Qwen3-8B decoder on a retrained SigLIP 2 so400m tower through a 9-position pooling adapter, plus pointing/subpatch heads and a 2-step mask-diffusion segmentation decoder; 8.70B all-FP32). Upgraded the two Aleph Alpha entries to their public names, Bienenelfe 1 and Bienenelfe 1.1, after the vendor renamed the HF repos - Aleph-Alpha/Kolibri-1 and -1.1 now 307-redirect to Bienenelfe-1/-1.1 at the same commit. Considered and skipped: MiniMax-M4 (2.74T/66B with MSA2 sparse attention and MFlashKV SSD offload, but weights are only promised - no HF repo yet, so it becomes a WATCH item), Lumine2 and MolmoWeb2 (agent post-trains of tracked VLMs), the community recurrent-depth loop adapters on frozen Qwen3.8-Flash-Next and DeepSeek-V4.1-Flash (268 MB add-ons, base weights unchanged), medgemma-2 (medical finetunes), microsoft Aion-1.0 2.3B (Windows OS SLM, previously adjudicated), LiquidAI LFM3-Audio, tencent Hy-Embodied-Apexio and the MiniCPM5 Base/Midtrain/SFT/GGUF/DSpark derivatives."
    },
    {
        "date": "2026-12-03",
        "added": [
            "eka-1"
        ],
        "upgraded": [],
        "note": "Added Soket AI's EKA-1 (26.3B total / 3.6B active, Apache-2.0, IndiaAI Mission-funded): RASLNet alternates single-purpose blocks instead of fusing mixer+FFN, so 52 layers hold 23 Mamba-2 mixers, 23 MoE-only FFN layers and just 6 MLA layers; LatentMoE runs 128 routed experts top-6 inside a 1,344-d latent plus one 3,712-d shared expert, with a 256K Indic-tuned Unigram vocab and one MTP layer. Measured 26,300,483,392 params from the BF16 safetensors header. Considered and skipped: Lumine2 (Qwen3.5-9B game-agent post-train, stock arch), Flint 1.1 (same base as tracked Flint, post-train only), ByteDance GenFirst (training-method paper on stock SiT/MMDiT backbones), GLM-5.4 (API-only; weights promised after safety hardening, no HF repo), Kandinsky-ImageSR-2.0 (super-resolution class), Nemotron-3.5-Transcribe (ASR), Embla 1.1 (README's layer-pass count conflicts with its config; 4-bit-only MLX)."
    },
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
    }
]
};
