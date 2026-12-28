window.MODELS = [
{
"id": "inkling",
"name": "Inkling",
"org": "Thinking Machines",
"family": "Inkling",
"released": "2026-07",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 975,
"params_active_B": 41,
"n_layers": 66,
"d_model": 6144,
"d_ff": 24576,
"d_ff_moe": 3072,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "55 local sliding-window layers (window 512) + 11 global, 5:1 pattern; GQA 64 heads, 8 KV global, 16 KV local; no RoPE — learned relative-position logits (d_rel 16, extent 1024 global / 512 local) with log-length attention scaling (floor 128K); short conv (kernel 4); 8 multi-token-prediction layers.",
"n_experts": 256,
"active_experts": 6,
"shared_experts": 2,
"vocab_size": 201024,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "relative",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": {
"encoder": "hierarchical patch (hmlp)",
"encoder_params_B": null,
"fusion": "early-fusion",
"notes": "4-layer hierarchical patch encoder (patch 40, temporal patch 2) projects pixels directly into the decoder's hidden space; no separate ViT. Audio enters as discrete dMel tokens (80 mel bins, 16-level quantization)."
},
"notes": "Thinking Machines Lab's first open-weight frontier model: natively trimodal (text, image/video, audio) 975B/41B MoE — 256 experts top-6 + 2 shared, one dense FFN block (d_ff 24576) at layer index 2, all other layers MoE. No RoPE: learned relative-position logits carry position. Tied embeddings; 8 MTP layers; main BF16 checkpoint stores 952B (975B is the card's official total). Apache-2.0, 1M context.",
"sources": [
"https://huggingface.co/thinkingmachines/Inkling",
"https://huggingface.co/thinkingmachines/Inkling/resolve/main/config.json",
"https://raw.githubusercontent.com/huggingface/transformers/main/src/transformers/models/inkling/modeling_inkling.py"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Local SWA",
"n": 55,
"type": "sliding",
"sub": "win 512"
},
{
"name": "Global",
"n": 11,
"type": "global",
"sub": "8 KV · rel-pos"
}
],
"pattern": "lllllglllllglllllglllllglllllglllllglllllglllllglllllglllllglllllg",
"pattern_map": {
"l": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "5:1 sliding / global with relative-position logits (no RoPE)",
"p": {
"variants": [
{
"n": 55,
"name": "local sliding 512",
"type": "sliding",
"span": "win",
"frac": 0.25,
"spanLabel": "window 512",
"sub1": "64Q/16KV ×128 — more KV on local",
"sub2": "rel-bias extent 512"
},
{
"n": 11,
"name": "global",
"type": "global",
"span": "full",
"spanLabel": "full 1M",
"sub1": "64Q/8KV ×128 · rel-extent 1024",
"sub2": "log-len temp ×(1+0.1·ln(pos/128K))"
}
],
"common": [
"NoPE: query-conditioned rel-pos bias (r_proj → 16 dims/head)",
"K and V (not Q) pass a depthwise causal conv (k=4)",
"per-head RMS-normed Q,K → softmax scale 1/128 (1/d)"
],
"cache": "global: 2,048 el/token unbounded · local capped at 512 × 16 KV heads"
}
}
]
},
{
"id": "solar-open2-250b",
"name": "Solar Open 2 (250B-A15B)",
"org": "Upstage",
"family": "Solar",
"released": "2026-07",
"license": "Upstage Solar License",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 250,
"params_active_B": 15,
"n_layers": 48,
"d_model": 4096,
"d_ff": null,
"d_ff_moe": 1280,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "[Softmax x1, Linear x3] x12: 12 softmax GQA layers (64Q/8KV, elementwise sigmoid output gate) interleaved with 36 KDA (Kimi Delta Attention) linear-attention layers (64 heads, short-conv kernel 4, negative-eigenvalue extension beta=2*sigmoid in (0,2)); NoPE — no positional encoding anywhere.",
"n_experts": 320,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 196608,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Upstage's Korean-sovereign 250B/15B MoE, scaled from Solar Open 1 (102B) by selective weight transfer (5.69B params, ~2.3%). All 48 layers are MoE — no dense FFN (config's intermediate_size 10240 is vestigial); 320 experts top-8 + 1 shared, expert d_ff 1280. Hybrid softmax+KDA linear attention with NoPE enables the 1M context. Tech report lists the activation as SiLU; its per-module counts (241.7B routed experts = 3 matrices x 320 x 48 x 4096x1280) confirm the gated SwiGLU form. ~12T training tokens on B200s.",
"sources": [
"https://huggingface.co/upstage/Solar-Open2-250B",
"https://arxiv.org/abs/2607.20062",
"https://huggingface.co/upstage/Solar-Open2-250B/resolve/main/config.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Softmax GQA",
"n": 12,
"type": "GQA",
"sub": "64/8 · gated"
},
{
"name": "KDA",
"n": 36,
"type": "linear",
"sub": "delta · conv k4"
}
],
"pattern": "slllslllslllslllslllslllslllslllslllslllslllslll",
"pattern_map": {
"s": "GQA",
"l": "linear"
}
},
"attn_modules": [
{
"kind": "gqa",
"title": "Softmax GQA + output gate (12 layers — first of each block of 4)",
"p": {
"d": 4096,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "NoPE (no pos. encoding)",
"gate": "σ(g_proj h) elementwise",
"cache": "2,048 el/token/layer × 12 GQA layers — the only sequence-growing memory"
},
"notes": [
"softmax-FIRST S-L-L-L — unlike Kimi Linear / Qwen3.5’s L-L-L-S",
"ablation: softmax-first ≈ +1.5% token efficiency",
"sigmoid output gate suppresses the attention-sink pathology"
]
},
{
"kind": "deltanet",
"title": "KDA linear attention (36 layers)",
"p": {
"d": 4096,
"kh": 64,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "q / k / v_proj 4096 → 8192",
"projSub": "MHA-style 64 heads — no KV grouping",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← (I − β·kkᵀ)(Diag(a)·S) + β·kvᵀ",
"decayName": "per-channel decay Diag(a)",
"decaySub": "f_a(128) → f_b(8192) low-rank",
"beta": "β = 2σ(b) ∈ (0,2) — negative-eigenvalue extension",
"out": "o = Sᵀq → RMSNorm(128) ⊗ σ(g_b(g_a h))",
"outSub": "low-rank output gate → o_proj 8192 → 4096",
"cacheline": "no KV cache — state 64 × 128 × 128 ≈ 1.05 M el + conv states per layer; position carried by the recurrence"
},
"notes": [
"same KDA operator as Kimi (fla kernels; A_log, dt_bias, f_a/f_b, b_proj weights)"
]
}
]
},
{
"id": "laguna-s-2-1",
"name": "Laguna S 2.1",
"org": "poolside",
"family": "Laguna",
"released": "2026-07",
"license": "OpenMDW-1.1",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 118,
"params_active_B": 8,
"n_layers": 48,
"d_model": 3072,
"d_ff": 12288,
"d_ff_moe": 1024,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "12 full-attention layers (48 heads, partial-rotary 0.5 YaRN theta 500K factor 128: 8K->1M) interleaved 1:3 with 36 sliding-window layers (window 512, 72 heads, full-rotary RoPE theta 10K); 8 KV heads throughout; QK-norm (RMSNorm per head, pre-RoPE) on every layer; per-head softplus output gate on every attention layer.",
"n_experts": 256,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 100352,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "poolside's open agentic-coding MoE: 118B/8B, 256 experts top-10 + 1 shared (expert d_ff 1024); first layer uses a dense FFN (d_ff 12288). Sliding-window layers widen attention to 72 heads (9216 > d_model). Interleaved thinking between tool calls; ships a DFlash speculative-decoding draft model. OpenMDW-1.1 license.",
"sources": [
"https://huggingface.co/poolside/Laguna-S-2.1",
"https://huggingface.co/poolside/Laguna-S-2.1/resolve/main/config.json",
"https://huggingface.co/poolside/Laguna-S-2.1/resolve/main/configuration_laguna.py"
],
"confidence": "verified",
"dense_first_layers": 1,
"attention_split": {
"parts": [
{
"name": "Full",
"n": 12,
"type": "global",
"sub": "48h · YaRN"
},
{
"name": "Sliding",
"n": 36,
"type": "sliding",
"sub": "72h · win 512"
}
],
"pattern": "fsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsss",
"pattern_map": {
"f": "global",
"s": "sliding"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "1:3 full / sliding with head widening + softplus gates",
"p": {
"variants": [
{
"n": 12,
"name": "full attention",
"type": "global",
"span": "full",
"spanLabel": "full 1M",
"sub1": "48 heads × 128 · partial RoPE 0.5",
"sub2": "YaRN θ 500K ×128 (8K → 1M)"
},
{
"n": 36,
"name": "sliding window 512",
"type": "sliding",
"span": "win",
"frac": 0.25,
"spanLabel": "window 512",
"sub1": "72 heads ×128 — 9216 > d_model",
"sub2": "full-rotary RoPE θ 10K"
}
],
"common": [
"per-head softplus output gate on every layer (unbounded ≥ 0)",
"QK-norm (RMSNorm/head) pre-RoPE on every layer",
"8 KV heads throughout — KV cache identical for both head widths"
],
"cache": "full layers: 2,048 el/token unbounded · sliding capped at 512"
}
}
]
},
{
"id": "kimi-k3",
"name": "Kimi K3",
"org": "Moonshot",
"family": "Kimi",
"released": "2026-07",
"license": "Kimi K3 License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 2800,
"params_active_B": 104,
"n_layers": 93,
"d_model": 7168,
"d_ff": 33792,
"d_ff_moe": 3072,
"n_heads": 96,
"n_kv_heads": 96,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "69 KDA (Kimi Delta Attention) linear-attention layers interleaved with 24 gated-MLA full-attention layers (full_attn_layers every 4th, 4/8/.../92 plus final layer 93). KDA: 96 heads, head_dim 128, short-conv kernel 4, per-channel safe decay gate bounded in (-5,0), full-rank sigmoid output gate. Gated MLA: q_lora 1536, kv_lora 512, qk_nope 128 + qk_rope 64, v 128, NoPE (rotary never applied; the 64-dim rope slot is unrotated) + sigmoid output gate; attn_res_block_size 12 (Attention Residuals).",
"n_experts": 896,
"active_experts": 16,
"shared_experts": 2,
"vocab_size": 163840,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "NoPE",
"activation": "SiTU-GLU",
"tie_embeddings": false,
"vision": {
"encoder": "MoonViT (27L/1024d)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "27-layer, 1024-dim (12-head) vision tower, patch 14, divided-fixed positional embeddings, sd2_tpool patch merger (2x2) projecting into the 7168-dim decoder; native text/image/video input."
},
"notes": "World's first open 3T-class model: 2.8T/104B Stable LatentMoE on a Kimi Delta Attention backbone — 896 experts top-16 + 2 shared (latent dim 3584, expert d_ff 3072), first layer dense (d_ff 33792). 93 layers split 69 KDA linear + 24 gated-MLA full attention with Attention Residuals (AttnRes); SiTU-GLU activation (situ beta 4.0); noaux_tc routing. ~2.5x scaling-efficiency gain over Kimi K2. Native multimodal, 1M context. HF release is MXFP4-quantized (compressed-tensors; attention, shared experts, and vision tower kept at full precision).",
"sources": [
"https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf",
"https://www.kimi.com/blog/kimi-k3",
"https://huggingface.co/moonshotai/Kimi-K3",
"https://huggingface.co/moonshotai/Kimi-K3/raw/main/config.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"moe_latent_dim": 3584,
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 69,
"type": "linear",
"sub": "delta rule · conv k4 · gated"
},
{
"name": "Gated MLA",
"n": 24,
"type": "MLA",
"sub": "latent KV · NoPE"
}
],
"pattern": "kkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmm",
"pattern_map": {
"k": "linear",
"m": "MLA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — Kimi Delta Attention (69 layers)",
"p": {
"d": 7168,
"kh": 96,
"vh": 96,
"dh": 128,
"conv": 4,
"proj": "q / k / v / g projections 7168 → 12288",
"projSub": "β: b_proj → 96 · decay: f_a(128) → f_b(12288)",
"qsub": "L2 norm",
"vsub": "96 × 128",
"update": "S ← Diag(e^g)·S + β·k⊗(v − (Diag(e^g)S)ᵀk)",
"decayName": "per-channel decay Diag(e^g)",
"decaySub": "g = −5·σ(·) ∈ (−5, 0)",
"beta": "β = σ(b) per head ∈ (0,1)",
"out": "o = Sᵀq → RMSNorm(128) ⊗ σ(g_proj h)",
"outSub": "full-rank output gate → o_proj 12288 → 7168",
"cacheline": "no KV cache — recurrent state 96 × 128 × 128 ≈ 1.57 M el + 3 conv states (12288 × 4) per layer"
},
"notes": [
"per-channel (diagonal) decay — vs Gated DeltaNet’s per-head scalar",
"safe decay gate: g = −5·σ(e^A(f + dt_bias))",
"RMSNorm weight (128) shared across all 96 heads (one FusedRMSNormGated)",
"position comes from the recurrence — the whole decoder is NoPE"
]
},
{
"kind": "mla",
"title": "Gated MLA, NoPE (24 layers — every 4th + final)",
"p": {
"d": 7168,
"nh": 96,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": true,
"gate": "σ(g_proj h)",
"cache": "architecturally 576 el/token × 24 MLA layers ≈ 27 KB/token (HF reference caches expanded per-head K/V — kernel-dependent)"
},
"notes": [
"NoPE: rotary never applied — the 64-dim slot stays unrotated",
"softmax scale 192⁻⁰·⁵ — no YaRN temperature",
"full-rank sigmoid output gate (7168 → 12288) before o_proj"
]
},
{
"kind": "attnres",
"title": "AttnRes — Attention Residuals",
"p": {
"d": 7168,
"block": 12,
"snapshots": 8,
"mixes": 187
}
}
],
"residual": {
"kind": "attnres",
"note": "AttnRes: stream snapshots every 12 layers; every sublayer input is a softmax mix over {bank ∪ stream} — see panel"
},
"attn_bullets": [
"KDA layers carry constant-size state (no per-token growth); only the 24 MLA layers cache latents",
"93-layer NoPE decoder: position is implicit in KDA recurrence + short conv"
]
},
{
"id": "longcat-2-0",
"name": "LongCat-2.0",
"org": "Meituan",
"family": "LongCat",
"released": "2026-07",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 1600,
"params_active_B": 48,
"n_layers": 38,
"d_model": 8192,
"d_ff": 12288,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "sparse",
"attention_detail": "MLA + LongCat Sparse Attention (LSA): indexer (index_n_heads=32, index_head_dim=128, RMS key-norm) selects top-2048 tokens via streaming-aware + hierarchical (coarse block recall, then fine token selection) indexing; cross-layer indexing shares one index pass across 2 consecutive attention blocks. MLA q_lora 1536 / kv_lora 512, qk_nope 128 + qk_rope 64, v 128; each of the 38 layers holds two MLA blocks (ScMoE dual-path).",
"n_experts": 768,
"active_experts": 12,
"shared_experts": 0,
"vocab_size": 163840,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Meituan's 1.6T/48B MoE flagship, scaled up from LongCat-Flash's shortcut-connected MoE (ScMoE): each of the 38 layers = 2 MLA blocks + 2 dense FFN (d_ff 12288) + 1 MoE block with 768 parameterized experts top-12 plus 128 zero-computation identity experts in the routing pool (safetensors index confirms 38x768 expert tensors, untied embeddings). 135B of N-gram (over-tokenizer) embedding parameters — 16 tables, ~16.5M n-gram entries (config oe_vocab_size_ratio 100.567 x 163840 vocab) — supplement the token embeddings. LSA replaces DSA's lightning indexer to fix its output discontinuity and quadratic scoring cost. 3-step MTP module (single replicated layer) for speculative decoding. Trained entirely on Chinese AI ASIC superpods, 35T+ tokens incl. hundreds of billions of 1M-context tokens. Context 1M (config max_position_embeddings 262144 is the max-output window; deepseek_yarn factor 120 from 8192 base).",
"sources": [
"https://huggingface.co/meituan-longcat/LongCat-2.0",
"https://huggingface.co/meituan-longcat/LongCat-2.0/raw/main/config.json",
"https://huggingface.co/meituan-longcat/LongCat-2.0/raw/main/model.safetensors.index.json",
"https://longcat.chat/blog/longcat-2.0/"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "dsaidx",
"title": "LSA — sparse indexer (top-k token selection)",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"keynorm": "RMS",
"note": "streaming-aware budget · hierarchical: coarse block recall → fine token select",
"cache": "cross-layer indexing (CLI): one index pass serves 2 consecutive attention blocks; all 3 MTP draft steps share a single pass"
},
"notes": [
"replaces DSA's lightning indexer — fixes output discontinuity + quadratic scoring",
"CLI trained by cross-layer distillation of attention saliency",
"streaming-aware: hardware-aligned contiguous reads + dynamic random selection"
]
},
{
"kind": "mla",
"title": "MLA base (2 blocks per layer, ScMoE dual-path)",
"p": {
"d": 8192,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "deepseek_yarn ×120",
"cache": "576 el/token per attn block × 76 blocks — LSA masks to the top-2048 selected tokens"
},
"notes": [
"each of the 38 layers: 2 MLA + 2 dense FFN (12288) + 1 MoE (shortcut-connected)",
"routing pool adds 128 zero-computation identity experts (no parameters)",
"135B N-gram embedding: 16 tables, ~16.5M n-gram entries beside the 163,840 vocab"
]
}
],
"attn_bullets": [
"attention cost ≈ O(L·k), k = 2048 — the indexer recalls candidates hierarchically, MLA attends to the winners"
]
},
{
"id": "minimax-h3",
"name": "MiniMax H3 (Hailuo 3.0)",
"org": "MiniMax",
"family": "Hailuo",
"released": "2026-08",
"license": "MiniMax H3 Community License (excludes local deployment in US/EU/UK/KR)",
"modality": "video-gen",
"decoder_type": "DiT (video diffusion transformer)",
"params_total_B": 33,
"params_active_B": 33,
"n_layers": 50,
"d_model": 5376,
"d_ff": 14336,
"d_ff_moe": null,
"n_heads": 56,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "Single-stream Omni-Transformer: video, text and audio tokens packed into one sequence (one attention document) with full bidirectional 3D self-attention; per-head QK-RMSNorm; attention inner dim 7168 (56×128) exceeds d_model 5376; per-modality AdaLN (6 mod params × 3 modalities: video/text/audio); 2 text-token refiner blocks before packing.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "3D MM-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "33B dense single-stream latent video diffusion transformer (custom MiniMaxH3Scheduler, shift 12); generates 4-15 s clips up to 2K/24 fps with native stereo audio in one pass. Text conditioning enters in-stream from Qwen3-VL-32B layer-50 hidden states (text_dim 5120, no cross-attention); temporally causal video VAE f16t4d24 (16x spatial, 4x temporal, 24 latent ch) + 1x2x2 patchify gives 32x effective spatial downsampling; audio VAE compresses 32 kHz audio to 40 Hz latents (audio_in_channels 32); ~13B of AdaLN modulation weights are precomputable at inference. Undisclosed: training data, exact param breakdown; vocab/context are N/A (latent-token model).",
"sources": [
"https://huggingface.co/MiniMaxAI/MiniMax-H3",
"https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/transformer/config.json",
"https://github.com/huggingface/diffusers/blob/main/src/diffusers/models/transformers/transformer_minimax_h3.py"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Single-stream 3D full attention (×50)",
"p": {
"d": 5376,
"nq": 56,
"nkv": 56,
"dh": 128,
"nocache": true,
"rope": "3D MM-RoPE (t,h,w) · θ 10K",
"qknorm": "per-head QK-RMSNorm",
"cache": "none — full bidirectional attention over the packed video+text+audio document, recomputed every denoising step"
},
"notes": [
"attention inner dim 7168 = 56 × 128 > d_model 5376",
"per-modality AdaLN: 6 mods × 3 modalities — ~13B precomputable",
"2 text token-refiner blocks before packing into the stream",
"text cond. = Qwen3-VL-32B layer-50 hidden states (5120)"
]
}
]
},
{
"id": "qwen3-8-max",
"name": "Qwen3.8-Max (2.4T-A95B)",
"org": "Alibaba",
"family": "Qwen3.8",
"released": "2026-08",
"license": "Qwen3.8-Max License (custom)",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 2400,
"params_active_B": 95,
"n_layers": 92,
"d_model": 8192,
"d_ff": null,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid — 69 Gated DeltaNet linear-attention layers (16 QK / 128 V heads, head_dim 128) + 23 gated full-attention layers (GQA 64 Q / 4 KV, head_dim 256, partial RoPE 0.25); full_attention_interval=4.",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Largest open-weight model to date: 2.4T total / 95B active. Same Qwen3_5MoeForCausalLM class as Qwen3.5-397B scaled ~6x — every one of the 92 layers is MoE (no dense layers), 512 experts with 10 routed + 1 shared active, hybrid Gated-DeltaNet + gated full attention 3:1. Text-only, thinking-mode-only; MTP-trained; native 262K context extensible to ~1.01M (card: 1,010,000). Custom (non-Apache) Qwen3.8-Max license.",
"sources": [
"https://huggingface.co/Qwen/Qwen3.8-2.4T-A95B",
"https://huggingface.co/Qwen/Qwen3.8-2.4T-A95B/raw/main/config.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 69,
"type": "linear",
"sub": "gated linear"
},
{
"name": "Full GQA",
"n": 23,
"type": "GQA",
"sub": "64/4 · pRoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (69 layers)",
"p": {
"d": 8192,
"kh": 16,
"vh": 128,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 8192 → 20480 · in_proj_z → 16384",
"projSub": "split projections (Qwen3.5 class) · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "128 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 16384 → 8192",
"cacheline": "no KV cache on linear layers — state 128 × 128 × 128 ≈ 2.1 M el (fp32) + conv state 20480 × 4 per layer"
},
"notes": [
"128 v-heads / 16 qk-heads — 2× value width vs Qwen3.5-397B"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (23 layers — every 4th)",
"p": {
"d": 8192,
"nq": 64,
"nkv": 4,
"dh": 256,
"rope": "partial RoPE 64/256",
"qknorm": "zero-centered QK-norm / head",
"gate": "σ(gate) per head",
"cache": "2,048 el/token/layer × 23 full-attention layers"
},
"notes": [
"text-only — plain partial RoPE (no MRoPE)",
"every layer MoE: 512 experts, 10 routed + 1 shared"
]
}
]
},
{
"id": "qwen3-8-27b",
"name": "Qwen3.8-27B",
"org": "Alibaba",
"family": "Qwen3.8",
"released": "2026-08",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 27,
"params_active_B": 27,
"n_layers": 64,
"d_model": 5120,
"d_ff": 17408,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid — 48 Gated DeltaNet linear-attention layers (16 QK / 48 V heads, head_dim 128) + 16 gated full-attention layers (GQA 24 Q / 4 KV, head_dim 256, partial RoPE 0.25, interleaved MRoPE); full_attention_interval=4.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "Interleaved-MRoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "SigLIP2-so400m-class ViT (depth 27, hidden 1152)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "Native image+video (patch 16, temporal_patch 2, GELU ViT, d_ff 4304); 2x2 spatial merge projects to out_hidden 5120."
},
"notes": "Dense-backbone companion to Qwen3.8-Max (Qwen3_5ForConditionalGeneration): native vision-language with the same 3:1 Gated-DeltaNet + gated full-attention hybrid stack, 16 x (3 linear + 1 full) = 64 layers. MTP-trained; native 262K context extensible to 1M. Hit #1 on Hacker News at release (2026-08-15).",
"sources": [
"https://huggingface.co/Qwen/Qwen3.8-27B",
"https://huggingface.co/Qwen/Qwen3.8-27B/raw/main/config.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 48,
"type": "linear",
"sub": "gated linear"
},
{
"name": "Full GQA",
"n": 16,
"type": "GQA",
"sub": "24/4 · iMRoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (48 layers)",
"p": {
"d": 5120,
"kh": 16,
"vh": 48,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 5120 → 10240 · in_proj_z → 6144",
"projSub": "split projections (Qwen3.5 class) · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "48 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 6144 → 5120",
"cacheline": "no KV cache on linear layers — state 48 × 128 × 128 ≈ 786 K el (fp32) + conv state 10240 × 4 per layer"
},
"notes": [
"dense FFN every layer (d_ff 17408) — no MoE"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (16 layers — every 4th)",
"p": {
"d": 5120,
"nq": 24,
"nkv": 4,
"dh": 256,
"rope": "iMRoPE 64/256",
"qknorm": "zero-centered QK-norm / head",
"gate": "σ(gate) per head",
"cache": "2,048 el/token/layer × 16 full-attention layers"
},
"notes": [
"attention module shared with Qwen3.8-Max (same class)",
"text-only input degenerates to partial RoPE"
]
}
]
},
{
"id": "muse-glimmer-30b",
"name": "Muse Glimmer 30B",
"org": "Meta",
"family": "Muse",
"released": "2026-08",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 30,
"params_active_B": 30,
"n_layers": 52,
"d_model": 6656,
"d_ff": 19968,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 2,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "3:1 local/global — 39 sliding-window layers (window 2048, RoPE theta 500K) + 13 full-attention NoPE layers (layer_rope_theta 0); gated GQA 32 Q / 2 KV heads x 128 with QK-norm and extra query scaling (qk_scale_factor 3.87).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 202048,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Meta Perception Encoder ViT-G/14 (depth 50, hidden 1536)",
"encoder_params_B": 1.9,
"fusion": "adapter",
"notes": "Window/full 3:1 attention inside the ViT too (patch 14, temporal_patch 2, d_ff 8960); MLP projector (GELU, hidden 4096) with 2x2 merge."
},
"notes": "Meta's return to open weights (first since Llama 4, Apache 2.0): a 30B dense VLM (28B text decoder + ~2B Perception Encoder) distilled from Muse Spark 1.2 for on-device agentic use. (SWA,SWA,SWA,Full) x 13 pattern — RoPE on sliding layers, NoPE on full layers; final logit softcapping 20.0; speculative-decoding drafter model released alongside. Day-0 GGUF/ExecuTorch support.",
"sources": [
"https://huggingface.co/meta-models/Muse-Glimmer-30B",
"https://huggingface.co/meta-models/Muse-Glimmer-30B/raw/main/config.json",
"https://huggingface.co/blog/muse-glimmer"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Local SWA",
"n": 39,
"type": "sliding",
"sub": "win 2048"
},
{
"name": "Global",
"n": 13,
"type": "global",
"sub": "NoPE"
}
],
"pattern": "lllglllglllglllglllglllglllglllglllglllglllglllglllg",
"pattern_map": {
"l": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "3:1 local / global attention — RoPE local, NoPE global",
"p": {
"variants": [
{
"n": 39,
"name": "local sliding 2048",
"type": "sliding",
"span": "win",
"frac": 0.3,
"spanLabel": "window 2048",
"sub1": "gated GQA 32Q / 2KV × 128",
"sub2": "RoPE θ 500K (sliding layers only)"
},
{
"n": 13,
"name": "global NoPE",
"type": "global",
"span": "full",
"spanLabel": "full 128K",
"sub1": "no positional encoding (layer_rope_theta 0)",
"sub2": "1 global after every 3 local"
}
],
"common": [
"QK-norm + extra query scaling (qk_scale_factor 3.87)",
"per-layer attention output gate (6656 × 4096)",
"final logit softcap 20.0"
],
"cache": "global layers: 512 el/token unbounded × 13 · local capped at 2048 tokens"
}
}
]
},
{
"id": "k-exaone-2-0",
"name": "K-EXAONE 2.0 (750B-A37B)",
"org": "LG AI Research",
"family": "EXAONE",
"released": "2026-07",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 750,
"params_active_B": 37,
"n_layers": 78,
"d_model": 6144,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "LLLG hybrid — 2 dense head layers (1 global + 1 sliding-window 4096) followed by 19 × (3×128-token sliding-window + 1 global) blocks: 20 global NoPE layers + 58 sliding layers with RoPE theta 1M (SWA-only RoPE); GQA 64 Q / 8 KV heads × 128 with per-head QK-norm.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 153600,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "LG AI Research's frontier open-weight MoE, upcycled from K-EXAONE (236B): depth 48→78 layers (block-level duplication, 12→19 LLLG blocks) and width 128→256 experts (expert + router-row duplication), followed by continual pretraining. 750B total / ~37B active: top-8 of 256 experts + 1 shared expert with sigmoid scoring, sequence-level load balancing, dropless routing (noaux_tc). Two dense head layers (d_ff 18,432) then 76 MoE layers (expert d_ff 2,048); the last 16 layers use Clamped SwiGLU (limit 7.0) to bound exploding activations. Ships MTP (1 sliding-window layer, 4 speculative steps) and DSpark drafters for ~3–5× decoding speedup. 256K context, 10 languages, BF16 weights (749.4B params in the safetensors index). Published on HF 2026-07-29.",
"sources": [
"https://arxiv.org/abs/2608.04505",
"https://www.lgresearch.ai/news/view?seq=678",
"https://huggingface.co/LGAI-EXAONE/K-EXAONE-2.0-750B-A37B",
"https://huggingface.co/LGAI-EXAONE/K-EXAONE-2.0-750B-A37B/raw/main/config.json"
],
"confidence": "verified",
"dense_first_layers": 2,
"attention_split": {
"parts": [
{
"name": "Sliding",
"n": 58,
"type": "sliding",
"sub": "win 128 · 1×4096"
},
{
"name": "Global",
"n": 20,
"type": "global",
"sub": "NoPE"
}
],
"pattern": "gssssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "LLLG hybrid — sliding-window + global NoPE blocks",
"p": {
"variants": [
{
"n": 58,
"name": "sliding window",
"type": "sliding",
"span": "win",
"frac": 0.15,
"spanLabel": "window 128 (layer 1: 4096)",
"sub1": "GQA 64Q / 8KV × 128 · per-head QK-norm",
"sub2": "RoPE θ 1M — applied on SWA layers only"
},
{
"n": 20,
"name": "global NoPE",
"type": "global",
"span": "full",
"spanLabel": "full context 256K",
"sub1": "no positional encoding",
"sub2": "1 global per LLLG block · layer 0 + final layer"
}
],
"common": [
"2 dense head layers (global + 4096-SWA, d_ff 18,432) before the MoE stack",
"last 16 layers: Clamped SwiGLU (limit 7.0) bounds exploding activations"
],
"cache": "global layers: 2,048 el/token unbounded × 20 · sliding layers capped at 128 tokens (4,096 at layer 1)"
},
"notes": []
}
],
"attn_bullets": [
"upcycled from K-EXAONE (236B/23B): depth 48→78 by duplicating middle LLLG blocks, width 128→256 experts by duplicating experts + router rows — then continual pretraining",
"sigmoid-routing dropless MoE (top-8 + 1 shared of 256, routed_scaling_factor 2.5); BF16 weights total 749.4B params in the safetensors index",
"ships MTP (1 SWA layer, 4 speculative steps) + DSpark drafters → ~3–5× decoding speedup"
]
},
{
"id": "glm-5-3-flash",
"name": "GLM-5.3-Flash",
"org": "Zhipu",
"family": "GLM",
"released": "2026-08",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 320,
"params_active_B": 18,
"n_layers": 45,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid — 34 KDA linear-attention layers (gated DeltaNet-style: 64 heads × 128, short conv 4, per-head decay + gate) + 11 DSA sparse layers every 4th (MLA with full NoPE: q_lora 1536, kv_lora 512, qk_nope 256, v 256; indexer 32 × 128 heads, top-2048, 4-key block pooling); interleaved indexer RoPE only.",
"n_experts": 288,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 154880,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "ViT (24 layers, hidden 1024, 16 heads, patch 14, image 448)",
"encoder_params_B": 0.3,
"fusion": "adapter",
"notes": "Native image+video (temporal patch 2, spatial merge 2); 1024 → 10240 → 4096 projection into the LM."
},
"notes": "Z.ai's first natively multimodal GLM-5: 320B total / 18B active with a novel sparse + linear attention hybrid — 34 KDA gated-linear-attention layers (DeltaNet-style, 64 heads × 128, short conv 4) interleaved 3:1 with 11 DeepSeek-style DSA layers (full-NoPE MLA: q_lora 1536, kv_lora 512, v 256; indexer 32 × 128, top-2048, 4-key block pooling). 288 experts top-8 + 1 shared with sigmoid dropless routing (noaux_tc); first 3 layers dense (d_ff 12,288). mHC manifold-constrained hyper-connections (Sinkhorn 20); Clamped SwiGLU (limit 10); MTP 1 layer. 1M context; FP8 release (BF16 sibling repo). Approaches Claude Opus 4.8 on coding/agentic benchmarks at ~1/10 the serving cost.",
"sources": [
"https://huggingface.co/zai-org/GLM-5.3-Flash",
"https://huggingface.co/zai-org/GLM-5.3-Flash/raw/main/config.json",
"https://z.ai/blog/glm-5.3-flash",
"https://arxiv.org/abs/2602.15763"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "KDA linear",
"n": 34,
"type": "linear",
"sub": "gated δ · conv 4"
},
{
"name": "DSA sparse",
"n": 11,
"type": "sparse",
"sub": "MLA NoPE · top-2048"
}
],
"pattern": "lllslllslllslllslllslllslllslllslllslllslllsl",
"pattern_map": {
"l": "linear",
"s": "sparse"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — gated linear attention (34 layers)",
"p": {
"d": 4096,
"kh": 64,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "fused qkvbfg → q | k | v | β | f | g",
"projSub": "single fused projection (KDA)",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "input-dependent decay",
"decaySub": "A_log · dt_bias · b_proj",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNorm ⊗ SiLU(z)",
"outSub": "→ out_proj",
"cacheline": "no KV cache on linear layers — state 64×128×128 ≈ 1.05M el (fp32) + conv 4×4096"
},
"notes": [
"gate lower bound −5 keeps decay stable",
"34 of 45 layers: every layer except the 4th, 8th, … (DSA)"
]
},
{
"kind": "dsaidx",
"title": "DSA indexer — top-2048 token selection",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"keynorm": "LN",
"note": "kpool 4 — 4-key block pooling · interleaved indexer RoPE",
"cache": "indexer keys cached on the 11 sparse layers — no IndexShare (Flash runs its own indexer per sparse layer)"
},
"notes": [
"MLA on the sparse layers is fully NoPE (q_lora 1536, kv_lora 512, qk_nope 256, v 256)",
"the MTP layer also carries its own indexer"
]
},
{
"kind": "mhc",
"title": "mHC — manifold-constrained hyper-connections",
"p": {
"sinkhorn": 20,
"cap": "x_{l+1} = H_res·x_l + H_postᵀ·F(H_pre·x_l) — each mapping = static + input-dynamic part"
}
}
],
"residual": {
"kind": "mhc",
"note": "Residuals: 4-stream manifold-constrained Hyper-Connections (mHC)"
},
"attn_bullets": [
"MTP module: 1 extra layer (indexer-equipped) for multi-token prediction",
"Clamped SwiGLU (limit 10) bounds activation spikes on every layer",
"vision: 24-layer ViT (1024) + 10240-dim projector feeds the LM (image + video)"
]
},
{
"id": "qwen3-8-flash-next",
"name": "Qwen3.8-Flash-Next",
"org": "Alibaba",
"family": "Qwen3.8",
"released": "2026-08",
"license": "Qwen Community License 1.0 (custom)",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 125,
"params_active_B": 6,
"n_layers": 48,
"d_model": 2560,
"d_ff": null,
"d_ff_moe": 640,
"n_heads": 24,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid — 36 Gated DeltaNet linear-attention layers (16 QK / 48 V heads, head_dim 128, conv 4) + 12 QSA sparse layers every 4th (GQA 24 Q / 2 KV, head_dim 256, partial RoPE 0.25, interleaved MRoPE; indexer MQA 4 Q / 1 shared K head × 128, budget 512 blocks = 2048 tokens, 4-token micro-blocks).",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "SigLIP2-so400m-class ViT (27 layers, hidden 1152, 16 heads, patch 16)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "Native image+video (temporal patch 2, GELU ViT, d_ff 4304); 2×2 spatial merge projects to d_model 2560."
},
"notes": "Experimental preview of the Qwen4 architecture (Qwen4ExpForConditionalGeneration): 125B total / 6B active MoE (512 experts top-10 + 1 shared, expert d_ff 640) PLUS 51B N-gram embedding parameters (20M bigram/trigram entries indexed at layer 2 — cheap, offload-friendly parameter scaling) and a 4B MTP layer. 3:1 hybrid of Gated DeltaNet and QSA (Qwen Sparse Attention) — QSA selects 4-token micro-blocks via an MQA indexer (512 blocks = 2048-token budget) instead of per-token top-k. Gated Residual: 4 branches with a rank-320 bottleneck, element-wise data-dependent read gate + per-branch scalar write gate. Muon+AdamW split-optimizer recipe, no batch-size warmup. Native 262K context, extensible to 1M.",
"sources": [
"https://huggingface.co/Qwen/Qwen3.8-Flash-Next",
"https://huggingface.co/Qwen/Qwen3.8-Flash-Next/raw/main/config.json",
"https://github.com/QwenLM/Qwen3.8-Flash-Next/blob/main/tech_report.pdf"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Gated DeltaNet",
"n": 36,
"type": "linear",
"sub": "16QK/48V × 128 · conv 4"
},
{
"name": "QSA sparse",
"n": 12,
"type": "sparse",
"sub": "24Q/2KV × 256 · 512 blocks"
}
],
"pattern": "lllslllslllslllslllslllslllslllslllslllslllsllls",
"pattern_map": {
"l": "linear",
"s": "sparse"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (36 layers)",
"p": {
"d": 2560,
"kh": 16,
"vh": 48,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 2560 → 10240 · in_proj_z → gate",
"projSub": "split projections (Qwen4Exp class) · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "48 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNorm ⊗ SiLU(z)",
"outSub": "→ out_proj",
"cacheline": "no KV cache on linear layers — state 48×128×128 ≈ 0.79M el (fp32) + conv 4×10240"
}
},
{
"kind": "msa",
"title": "QSA — Qwen Sparse Attention (12 layers)",
"p": {
"nq": 24,
"nkv": 2,
"dh": 256,
"iheads": 4,
"idim": 128,
"topk": 512,
"block": 4,
"budget": 2048,
"group": 12,
"blockSub": "block-level scoring",
"qsub": "per-head QK-norm · partial RoPE 64/256",
"cache": "indexer MQA: 4 Q heads / 1 shared K head × 128 — 4-token micro-blocks, 512 blocks"
},
"notes": [
"replaces gated full attention: block-level selection instead of per-token top-k",
"full_attention_interval 4 — every 4th layer"
]
}
],
"attn_bullets": [
"N-gram embeddings: 20M bigram/trigram entries (51B params) indexed at layer 2 — parameter scaling with near-zero compute",
"Gated Residual: 4 branches, rank-320 bottleneck — element-wise read gate + per-branch write gate",
"MTP: 1 layer · Muon + AdamW split recipe · no batch-size warmup"
]
},
{
"id": "hy4-preview",
"name": "Hunyuan Hy4 (preview)",
"org": "Tencent Hunyuan",
"family": "Hunyuan",
"released": "2026-08",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 770,
"params_active_B": 49,
"n_layers": 78,
"d_model": 6144,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 256,
"attention": "sparse",
"attention_detail": "Gated MLA + Gated DeepSeek Sparse Attention on all 78 layers — MLA (q_lora 2048, kv_lora 512, qk_nope 192 + qk_rope 64, v 256) with an element-wise output gate; DSA indexer 32 × 128 heads, top-2048, with IndexCache cross-layer reuse (21 full indexer layers, 57 shared); learnable sink tokens.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 120832,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Tencent's 770B total / 49B active flagship preview (Apache-2.0): Gated MLA + Gated DSA sparse attention on every one of the 78 layers — DeepSeek-style indexer (top-2048, 32 × 128 heads) with element-wise attention gating and IndexCache cross-layer index reuse (21 of 78 layers run the indexer, 57 reuse the nearest top-k). Residuals: iHC identity Hyper-Connections (4 streams, hc_mult 4, magnitude 2.0). Layer 0 is a dense FFN (d_ff 18,432), layers 1–77 are MoE (256 experts top-8 + 1 shared, dropless e_score_correction_bias routing). Native MTP speculative-decoding layer (10B total / 0.7B active). Learnable sink tokens; Clamped SwiGLU (limit 10); RoPE θ 10M; 1M context.",
"sources": [
"https://huggingface.co/tencent/Hy4-preview",
"https://huggingface.co/tencent/Hy4-preview/raw/main/config.json",
"https://github.com/Tencent-Hunyuan/Hy4-preview"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "dsaidx",
"title": "Gated DSA — IndexCache cross-layer reuse",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"keynorm": "LN",
"note": "element-wise gate on attention output (gated MLA)",
"shareLabel": "IndexCache",
"share": {
"full": 21,
"shared": 57,
"total": 78,
"layers": [
0,
1,
5,
9,
13,
17,
21,
25,
29,
33,
37,
41,
45,
49,
53,
57,
61,
65,
69,
73,
77
]
},
"cache": "k^I cached on the 21 indexer layers — 57 shared layers reuse the nearest top-k"
},
"notes": [
"Gated DSA: inspired by DeepSeek's sparse attention + GLM's gating",
"IndexCache: cross-layer sparse-index reuse (arXiv 2603.12201)"
]
},
{
"kind": "mla",
"title": "Gated MLA — element-wise gating",
"p": {
"d": 6144,
"nh": 64,
"qlora": 2048,
"kvlora": 512,
"nope": 192,
"rope": 64,
"v": 256,
"gate": "element-wise gate",
"cache": "KV cache: c_KV 512 + k_R 64 = 576 el/token/layer"
},
"notes": [
"gated_mla: learned element-wise gate scales the attention output per channel"
]
}
],
"attn_bullets": [
"iHC (identity Hyper-Connections): 4 residual streams, hc_mult 4 — expands inter-layer information flow",
"layer 0: dense FFN (d_ff 18,432) · layers 1–77: MoE 256 experts top-8 + 1 shared",
"native MTP layer (10B total / 0.7B active) built in for speculative decoding",
"learnable sink tokens · Clamped SwiGLU (limit 10) · RoPE θ 10M"
]
},
{
"id": "deepseek-v4-flash-vision-exp",
"name": "DeepSeek-V4-Flash-Vision-Exp",
"org": "DeepSeek",
"family": "DeepSeek-V4",
"released": "2026-08",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 297,
"params_active_B": 13,
"n_layers": 43,
"d_model": 4096,
"d_ff": 2048,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 1,
"head_dim": 512,
"attention": "sparse",
"attention_detail": "CSA+HCA hybrid sparse stack over a shared K=V MQA backbone (n_kv=1), sliding-window 128, Lightning Indexer top-512; partial-RoPE on 64 of 512 head dims. First two layers are pure sliding-window.",
"n_experts": 256,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "ViT (32 layers, hidden 1024, 16 heads, patch 14)",
"encoder_params_B": 0.3,
"fusion": "adapter",
"notes": "Patch 14 with 3× downsample (≤384 visual tokens, min 147,456 px input); vision RoPE θ 10K; MLP aligner (w1 4096 → 9216, w2 → 4096) into the LM."
},
"notes": "DeepSeek's first multimodal model in the V4 family: the verified V4-Flash LM stack (CSA+HCA compressed sparse attention over a shared K=V MQA backbone, mHC hyper-connections, hash-routed first 3 MoE layers, 256 experts top-6 + 1 shared) with a 32-layer ViT vision tower (dim 1024, 16 heads, patch 14, 3× downsample) + MLP aligner, and continued training for visual understanding. Ships 3 MTP drafters (vs 1 in the base) and DSpark noise-token speculative decoding (block 5, Markov rank 256, targets layers 40–42). Total params not officially disclosed: ~297B estimated — 284B verified V4-Flash base + ~0.35B vision tower/aligner + 2 extra MTP layers (each with a 256-expert MoE FFN, ~6.4B). FP4 experts + FP8 weights (167.8 GB).",
"sources": [
"https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-Vision-Exp",
"https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-Vision-Exp/raw/main/config.json"
],
"confidence": "partial",
"attention_split": {
"parts": [
{
"name": "CSA",
"n": 21,
"type": "CSA",
"sub": "top-512"
},
{
"name": "HCA",
"n": 20,
"type": "HCA",
"sub": "ratio 128"
},
{
"name": "SW",
"n": 2,
"type": "SW",
"sub": "win 128"
}
],
"pattern": "??CHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHC",
"pattern_map": {
"C": "CSA",
"H": "HCA",
"?": "SW"
}
},
"attn_modules": [
{
"kind": "csa",
"title": "CSA — Compressed Sparse Attention (21 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"m": 4,
"topk": 512,
"win": 128,
"og": 8,
"olora": 1024,
"cache": "CSA cache/token: C_comp ~128 el + indexer ~32 el amortized + 128 × 512 ring — FP8 (RoPE dims BF16)"
},
"notes": [
"indexer scores 4:1-compressed blocks, not raw tokens (V3.2-DSA lineage)",
"shared K=V: each 512-dim entry serves as both key and value (n_kv = 1)",
"query latent shared by main attention and indexer",
"output RoPE(−i): outputs carry relative, not absolute, position"
]
},
{
"kind": "hca",
"title": "HCA — Heavily Compressed Attention (20 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"m": 128,
"win": 128,
"og": 8,
"olora": 1024,
"cache": "HCA cache/token: ~4 el amortized + ring"
},
"notes": [
"alternates with CSA — near-free global context on half the stack",
"same query path, sinks, grouped W_O as CSA; only KV compression differs",
"first 2 layers: pure 128-token sliding window (compress_ratio 0)"
]
},
{
"kind": "mhc",
"title": "mHC — Manifold-Constrained Hyper-Connections",
"p": {
"sinkhorn": 20,
"cap": "x_{l+1} = H_res·x_l + H_postᵀ·F(H_pre·x_l) — each mapping = static + input-dynamic part · ~6.7% train overhead"
}
}
],
"residual": {
"kind": "mhc",
"note": "Residuals: 4-stream Manifold-Constrained Hyper-Connections (mHC), doubly-stochastic mixing — see panel"
},
"attn_bullets": [
"vision tower: 32-layer ViT (dim 1024, 16 heads, patch 14) with 3× downsample → ≤384 tokens + MLP aligner",
"3 MTP drafters (vs 1 in the base) · DSpark noise-token speculative decoding (block 5, Markov rank 256)",
"first 3 MoE layers Hash-routed · FP4 experts + FP8 weights (167.8 GB)"
]
},
{
"id": "k2-horizon-375b-a23b",
"name": "K2-Horizon-375B-A23B",
"org": "IFM",
"family": "K2-Horizon",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 375,
"params_active_B": 23,
"n_layers": 61,
"d_model": 6144,
"d_ff": 16384,
"d_ff_moe": 1792,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA on all 61 layers: 48 Q heads / 8 KV heads, head_dim 128; partial RoPE — only 64 of the 128 head dims are rotary (interleaved split), θ 1e7; no QK-norm, no attention output gate, no sliding window.",
"n_experts": 192,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 250624,
"context_length": 524288,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "IFM's open-training flagship (LLM360 lineage — xllm training code, Eval360-V2): 375B stored / 23B active sparse MoE, 61 layers with the first 3 dense (d_ff 16,384) and 58 MoE layers (192 routed experts top-8 + 1 shared, expert d_ff 1,792; sigmoid router with gate bias, top-k normalized, scale 2.5). 512K native context. GQA with partial RoPE on 64 of 128 head dims. Apache-2.0 with pretraining + midtraining data, intermediate checkpoints and training code released/planned. ModelScope release is FP8: only routed experts quantized (weights static 128×128 blocks, activations dynamic); attention, shared experts, routers, first-3 dense layers and lm_head stay BF16. On-disk logical param count 379.2B (safetensors index metadata).",
"sources": [
"https://ifm.ai/blog/k2/",
"https://huggingface.co/IFM/K2-Horizon-375B-A23B",
"https://www.modelscope.cn/models/IFM/K2-Horizon-375B-A23B-FP8",
"https://www.modelscope.cn/models/IFM/K2-Horizon-375B-A23B-FP8/resolve/master/config.json"
],
"confidence": "verified",
"dense_first_layers": 3
},
{
"id": "k2-horizon-mova-36b-a4b",
"name": "K2-Horizon-MoVA-36B-A4B",
"org": "IFM",
"family": "K2-Horizon",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 36,
"params_active_B": 4,
"n_layers": 48,
"d_model": 2560,
"d_ff": 6144,
"d_ff_moe": 768,
"n_heads": 32,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "45 MoVA layers (3–47): q/k/o projections plus a sigmoid value-router (2560→64, top-4, scale 2.5) feeding 64 value experts (each 2560→1024) whose outputs mix the V states, then a per-head softplus output gate (gate_proj, β=ln 2) applied to the attention output; full RoPE (θ 1e7), grouped RMSNorm (2 groups). Layers 0–2 use plain GQA with a single v_proj and no value routing.",
"n_experts": 100,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 250624,
"context_length": 524288,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "The architecturally novel member of the K2-Horizon family: Mixture-of-Values attention (MoVA) replaces the V projection on the 45 MoE layers with 64 routed value experts (top-4, sigmoid scoring, scale 2.5) plus a per-head softplus output gate — attention-level sparse routing stacked on a 100-expert FFN MoE (top-8 + 1 shared, expert d_ff 768). 36B stored / 4B active, 48 layers, first 3 dense (d_ff 6,144), 512K native context, grouped RMSNorm (2 groups). Apache-2.0; the FP8 release quantizes only the routed FFN experts of layers 3–47 — MoVA value experts, attention and shared experts stay BF16. Frontier-class results at 4B active, beating dense ~30B models.",
"sources": [
"https://ifm.ai/blog/k2/",
"https://huggingface.co/IFM/K2-Horizon-MoVA-36B-A4B",
"https://www.modelscope.cn/models/IFM/K2-Horizon-MoVA-36B-A4B-FP8",
"https://www.modelscope.cn/models/IFM/K2-Horizon-MoVA-36B-A4B-FP8/resolve/master/config.json"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "GQA dense",
"n": 3,
"type": "GQA",
"sub": "v_proj · softplus gate"
},
{
"name": "MoVA sparse",
"n": 45,
"type": "sparse",
"sub": "64 v-experts · top-4"
}
],
"pattern": "gggmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
"pattern_map": {
"g": "GQA",
"m": "sparse"
}
}
},
{
"id": "llada2-2-flash",
"name": "LLaDA2.2-flash",
"org": "InclusionAI",
"family": "LLaDA",
"released": "2026-07",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 100,
"params_active_B": null,
"n_layers": 32,
"d_model": 4096,
"d_ff": 9216,
"d_ff_moe": 1024,
"n_heads": 32,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Bidirectional (non-causal, is_causal=False) GQA on all 32 layers — a masked diffusion LM, not autoregressive: 32 Q heads / 4 KV heads, head_dim 128, fused QKV projection, per-head RMSNorm QK-norm, partial RoPE (64 of 128 head dims, θ 3e6). Block-diffusion decoding with block_length 32.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 157184,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "World's first large-scale agentic diffusion language model (Ant Group InclusionAI): a 100B MoE masked-diffusion LM that generates text in parallel blocks with bidirectional attention instead of autoregressive decoding. Levenshtein Editing adds DELETE/INSERT control tokens (ids 156930/156931) so the model can revise its own output structure during generation; trained with L-EBPO (ELBO-based block-level policy optimization) for multi-turn tool use. Block Routing bounds MoE expert activation per 32-token diffusion block (sigmoid group scoring, 8 groups / top-4 groups, expert capacity 48, scale 2.5). First layer dense (d_ff 9216); 31 MoE layers with 256 routed experts top-8 + 1 shared (expert d_ff 1024). Reported 1.64x BF16 decode throughput vs autoregressive Ling-2.6-flash (+18.6% more under FP8). Active params are NOT officially disclosed — the derived top-8+1 routing estimate is ~4.9B; confidence is partial for that reason only (all other fields are config-verified). On-disk 102.9B params (bf16 safetensors index).",
"sources": [
"https://github.com/inclusionAI/LLaDA2.X/blob/main/LLaDA2_2_tech_report.pdf",
"https://huggingface.co/inclusionAI/LLaDA2.2-flash",
"https://huggingface.co/inclusionAI/LLaDA2.2-flash/raw/main/README.md",
"https://huggingface.co/inclusionAI/LLaDA2.2-flash/raw/main/config.json"
],
"confidence": "partial",
"dense_first_layers": 1
},
{
"id": "llada2-2-mini",
"name": "LLaDA2.2-mini",
"org": "InclusionAI",
"family": "LLaDA",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 16,
"params_active_B": 1.4,
"n_layers": 20,
"d_model": 2048,
"d_ff": 5120,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Bidirectional (non-causal, is_causal=False) GQA on all 20 layers — a masked diffusion LM, not autoregressive: 16 Q heads / 4 KV heads, head_dim 128, fused QKV projection, per-head RMSNorm QK-norm, partial RoPE (64 of 128 head dims, θ 3e6). Block-diffusion decoding with block_length 32.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 157184,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Lightweight variant of LLaDA2.2 (released 2026-09-05): a 16B-total / 1.4B-active MoE masked-diffusion language model with bidirectional attention, Levenshtein Editing (DELETE/INSERT control tokens, ids 156930/156931) and L-EBPO agentic RL — long-context tool calling and self-correction at on-device scale. Block Routing restricts MoE expert activation per 32-token diffusion block (sigmoid group scoring, 8 groups / top-4 groups, expert capacity 48, scale 2.5). First layer dense (d_ff 5120); 19 MoE layers with 256 routed experts top-8 + 1 shared (expert d_ff 512). 128K context. LongBench v2 34.99 vs 12.13 for LLaDA2.1-mini. Computed total 16.26B matches the official 16B claim (ratio 0.98).",
"sources": [
"https://github.com/inclusionAI/LLaDA2.X/blob/main/LLaDA2_2_tech_report.pdf",
"https://huggingface.co/inclusionAI/LLaDA2.2-mini",
"https://huggingface.co/inclusionAI/LLaDA2.2-mini/raw/main/README.md",
"https://huggingface.co/inclusionAI/LLaDA2.2-mini/raw/main/config.json"
],
"confidence": "verified",
"dense_first_layers": 1
},
{
"id": "ling-3-0-flash-vl",
"name": "Ling-3.0-flash-VL",
"org": "InclusionAI",
"family": "Ling",
"released": "2026-09",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 124,
"params_active_B": 5.5,
"n_layers": 42,
"d_model": 2560,
"d_ff": 6144,
"d_ff_moe": 768,
"n_heads": 32,
"n_kv_heads": 32,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "5:1 hybrid — 35 KDA (Kimi-style Delta Attention) linear-attention layers + 7 gated-MLA full-attention layers, one MLA every 6th layer (pattern kkkkkm ×7, verified from the safetensors weight map). KDA: 32 heads × 128, depthwise causal conv k=4 on q/k/v, per-channel decay via f_proj with per-head A_log, safe gate bounded by kda_lower_bound −5, full-rank sigmoid output gate (g_proj 2560→4096), o_norm RMSNorm(128); no RoPE — position comes from the recurrence. Gated MLA: full-rank W_Q (no q compression, q_lora_rank null) 2560→32×192 (128 nope + 64 rope), kv_a_proj_with_mqa → 512-d latent + 64-d shared rope key, kv_b_proj 512→32×256, per-head sigmoid output gate (head_wise granularity); M-RoPE sections [8,12,12] encode spatial + temporal positions for video.",
"n_experts": 512,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 157184,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial M-RoPE (MLA layers only)",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen3-MoE-ViT (27L × 1152d, patch 16)",
"encoder_params_B": 0.43,
"fusion": "MLP projector",
"notes": "Native image + video input. ViT (16 heads, GELU-tanh, 2304 learned position embeddings, temporal patch 2) → 2×2 patch merger (LayerNorm 1152 → 4608) → 2-layer MLP (4608 → 2560 → 2560) into the decoder stream; mrope_section [8,12,12] splits the 64 rope dims across time/height/width (VideoRoPE)."
},
"notes": "Ant Group InclusionAI's native multimodal flagship of the Ling-3.0 line (published on HF 2026-09-04): 124B total / 5.5B active per token, 1M-token context claimed (native max_position_embeddings 131072; the official SGLang recipe runs 256K via YaRN factor 2.0). Ultra-sparse 512-expert MoE (top-8 + 1 shared, expert d_ff 768, sigmoid scoring with expert bias, 8 groups / top-4 group-limited, routed_scaling 2.5, normalized top-k); first 2 layers dense (d_ff 6144). Clamped SwiGLU on the last 7 layers (expert limit 4.0, shared-expert limit 5.0–7.0, linear_silu). Brings vision into the full agentic loop (understand / reason / act / verify); Artificial Analysis Intelligence Index v4.1.1 score 42 (+4 over the text-only Ling-3.0-flash). Total params verified against the safetensors index (249.7 GB BF16 ≈ 124.9B params incl. the 0.43B vision tower); computed decoder total 123.8B = 1.00 ratio.",
"sources": [
"https://huggingface.co/inclusionAI/Ling-3.0-flash-VL",
"https://huggingface.co/inclusionAI/Ling-3.0-flash-VL/raw/main/config.json",
"https://huggingface.co/inclusionAI/Ling-3.0-flash-VL/raw/main/README.md",
"https://huggingface.co/inclusionAI/Ling-3.0-flash-VL/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 2,
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 35,
"type": "linear",
"sub": "delta rule · conv k4 · gated"
},
{
"name": "Gated MLA",
"n": 7,
"type": "MLA",
"sub": "latent KV 512 · M-RoPE"
}
],
"pattern": "kkkkkmkkkkkmkkkkkmkkkkkmkkkkkmkkkkkmkkkkkm",
"pattern_map": {
"k": "linear",
"m": "MLA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — Kimi Delta Attention (35 layers)",
"p": {
"d": 2560,
"kh": 32,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "q / k / v projections 2560 → 4096",
"projSub": "β: b_proj → 32 · decay: f_proj → 4096 (no LoRA)",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← Diag(e^g)·S + β·k⊗(v − (Diag(e^g)S)ᵀk)",
"decayName": "per-channel decay Diag(e^g)",
"decaySub": "g = −5·σ(·) ∈ (−5, 0)",
"beta": "β = σ(b) per head ∈ (0,1)",
"out": "o = Sᵀq → RMSNorm(128) ⊗ σ(g_proj h)",
"outSub": "full-rank gate → o_proj 4096 → 2560",
"cacheline": "no KV cache — recurrent state 32 × 128 × 128 ≈ 524 K el + 3 conv states (4096 × 4) per layer"
},
"notes": [
"same KDA kernel family as Kimi K3 (chunk_kda, per-channel diagonal decay)",
"no_kda_lora: f_proj / g_proj run directly from the 2560-d hidden state",
"q,k L2-normalized in kernel · position comes from the recurrence — no RoPE on KDA layers"
]
},
{
"kind": "mla",
"title": "Gated MLA + M-RoPE (7 layers — every 6th)",
"p": {
"d": 2560,
"nh": 32,
"qlora": null,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": false,
"gate": "σ(g_proj h) per head",
"cache": "576 el/token × 7 MLA layers ≈ 8 KB/token — only these layers cache anything"
},
"notes": [
"full-rank W_Q (q_lora_rank null, V2-Lite style): 2560 → 32 × (128 nope + 64 rope)",
"kv_a_proj_with_mqa → one 512-d MQA latent + 64-d shared rope key; kv_b_proj expands per head",
"M-RoPE sections [8,12,12] over time/height/width — video positions ride the shared k_R",
"head-wise sigmoid output gate before dense 4096 → 2560"
]
}
],
"attn_bullets": [
"native multimodal: ViT features join the text stream — vision feeds understand / reason / act / verify agentic loops",
"1M-token context claimed; native max_position_embeddings 131072, official SGLang recipe runs 256K via YaRN ×2.0",
"512 experts top-8 + 1 shared (sigmoid + expert bias, 8 groups / top-4, routed_scaling 2.5); 2 dense head layers"
]
},
{
"id": "llada-image",
"name": "LLaDA-Image",
"org": "InclusionAI",
"family": "LLaDA",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 6,
"params_active_B": 6,
"n_layers": 30,
"d_model": 3840,
"d_ff": 10240,
"d_ff_moe": null,
"n_heads": 30,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "Pure single-stream DiT: 30 layers of full bidirectional self-attention (30 heads × 128) over one concatenated document of [ VLM condition tokens ; noised image latent tokens ] (+ SigLIP-VQ semantic tokens and clean reference VAE latents when editing); per-head QK-RMSNorm; 3-axis RoPE (dims 32/48/48 = t/h/w, θ 256); no separate text stream — conditioning enters in-stream. Plus 2 context-refiner layers over the condition tokens before the main stack. Flow-matching velocity prediction (FlowMatchEuler scheduler, 1000 train timesteps); AdaLN-Single ×4 mods per layer from a 256-d timestep embedding.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "3-axis RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "The gallery's first image generator conditioned by a diffusion LLM instead of T5/CLIP: a 6B single-stream flow-matching DiT trained from scratch, paired with a FROZEN LLaDA2.0-Mini masked-diffusion MoE VLM (20L/2048d, 256 experts top-8 + 1 shared) as its text/condition encoder, bridged by a Residual Query Adapter (256 learnable queries, 1-layer cross-attention) prepended to the VLM prefill and a 6-layer Transformer connector (2048 → 2560 projection). One checkpoint unifies text-to-image generation and instruction-guided reference editing — the reference image bypasses the VLM entirely and enters the DiT as SigLIP-VQ semantic features (40L/1536d ViT, codebook 16384, semantic dim 4096) + clean FLUX.2-VAE latents (32-ch, 2×2 patchify → 128 in-channels). Trained image-only-first (220M samples, >90% image-only stages) with parameter-free RMSNorm + Muon; Qwen-Image-Bench open-source SOTA 53.53 EN / 53.38 ZH. TwinFlow-distilled LLaDA-Image-Turbo runs 2–4 steps. On-disk DiT: 6.54B params (13.08 GB bf16) vs the report's 6B claim. Weights + inference code released 2026-09-04; training code promised.",
"sources": [
"https://arxiv.org/abs/2609.03796",
"https://huggingface.co/inclusionAI/LLaDA-Image",
"https://huggingface.co/inclusionAI/LLaDA-Image/raw/main/transformer/config.json",
"https://huggingface.co/inclusionAI/LLaDA-Image/raw/main/README.md",
"https://github.com/inclusionAI/LLaDA-Image"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Single-stream full attention (×30)",
"p": {
"d": 3840,
"nq": 30,
"nkv": 30,
"dh": 128,
"nocache": true,
"rope": "3-axis RoPE 32/48/48 · θ 256",
"qknorm": "QK-RMSNorm (parameter-free)",
"cache": "none — bidirectional attention over the packed document, recomputed every denoising step"
},
"notes": [
"one packed stream: [ VLM condition tokens ; noised latent tokens ] (+ SigLIP-VQ semantics & clean reference latents when editing)",
"sequential pre-RMSNorm blocks — parameter-free RMSNorm throughout the DiT (trained with Muon)",
"AdaLN-Single: Linear(256 → 4×3840) per layer — shift · scale · gate for both attention and MLP from the timestep embedding",
"SwiGLU FFN (w1/w2/w3), d_ff 10,240; 2 context-refiner layers of the same shape polish the condition tokens first"
]
}
]
},
{
"id": "deepseek-v4-1-flash",
"name": "DeepSeek-V4.1-Flash",
"org": "DeepSeek",
"family": "DeepSeek-V4.1",
"released": "2026-09",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 552,
"params_active_B": 16,
"n_layers": 40,
"d_model": 5120,
"d_ff": null,
"d_ff_moe": 2304,
"n_heads": 64,
"n_kv_heads": 1,
"head_dim": 512,
"attention": "sparse",
"attention_detail": "CED (Causal Encoder-Decoder): 20-layer causal encoder + 20-layer decoder whose global KV is projected from the final encoder hidden state; CSA2 pure compressed-sparse attention in three static modes — Full (own main KV + indexer, Top-512), Reindex (shared KV, fresh indices), Reuse (shared KV + indices) — with a hierarchical sparse indexer bounding decoder indexing to a 2048-block candidate pool; 128-token SWA in every layer (first 2 SWA-only); MQA backbone n_kv=1, partial-RoPE (64 of 512 dims), FP4 (E2M1) main KV cache.",
"n_experts": 384,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "DeepSeek-ViT (32L/1024d, patch 14)",
"encoder_params_B": 0.4,
"fusion": "MLP projector",
"notes": "Trained from scratch: 2D-RoPE for arbitrary resolutions, linear patch projection, RMSNorm + SwiGLU; 3×3 pixel-unshuffle downsample (≤1024 visual tokens, ~1344×1344 px max input) then a two-layer MLP projector into the 5120-dim backbone; native image+text from the start of LM pre-training."
},
"notes": "DeepSeek's KV-cache-compression flagship (Sep 2026): CED nearly halves prefill compute (8B active prefill / 16B decode) and CSA2's cross-layer KV+index reuse plus FP4 main KV caching shrink the global KV cache to 890 B/token — ¼ of V4-Flash — while SWA Bounded Replay cuts persistent KV to ⅛. 552B backbone + 196B Engram conditional memory (sparse n-gram lookup at layers 1 & 14) = 763B total on disk incl. vision + 3 DSpark drafters; 384 experts top-6 + 1 shared, clamped SwiGLU, Single-Pass mHC residuals, DSpark speculative decoding (5 draft positions, Markov rank 256). Trained from scratch on 45T multimodal tokens with sparse attention at 64K; 1M context from 34T tokens onward. MIT.",
"sources": [
"https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/DeepSeek_V41_Tech_Report.pdf",
"https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash",
"https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/config.json",
"https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/README.md"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Reuse",
"n": 30,
"type": "csa2reuse",
"sub": "shared KV+idx"
},
{
"name": "Full",
"n": 4,
"type": "csa2full",
"sub": "own KV+idx"
},
{
"name": "Reindex",
"n": 4,
"type": "csa2reindex",
"sub": "re-score idx"
},
{
"name": "SWA",
"n": 2,
"type": "SW",
"sub": "win 128"
}
],
"pattern": "SSFUUUUUFUUUUUFUUUUUFUUURUUURUUURUUURUUU",
"pattern_map": {
"S": "SW",
"F": "csa2full",
"R": "csa2reindex",
"U": "csa2reuse"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "SWA 128 in every layer — SWA Bounded Replay",
"p": {
"variants": [
{
"n": 40,
"name": "sliding window 128",
"type": "sliding",
"span": "win",
"frac": 0.3,
"spanLabel": "window 128",
"sub1": "every layer keeps its own SWA KV",
"sub2": "Bounded Replay: replay only the last 128 tokens"
}
],
"common": [
"first 2 layers SWA-only (no global branch); the rest run SWA alongside CSA2",
"SWA KV never persisted to SSD → persistent cache ≈ ⅛ of V4-Flash"
],
"cache": "global KV: FP4 (E2M1) main KV + indexer K shared across layers — 890 B/token (¼ of V4-Flash)"
}
},
{
"kind": "mhc",
"title": "Single-Pass mHC — Manifold-Constrained Hyper-Connections",
"p": {
"sinkhorn": 20,
"cap": "Single-Pass mHC: x_{l+1} = H_res·x_l + H_postᵀ·F(H_pre·x_l) — one fused Mega-mHC kernel (≈½ activation traffic vs 4-kernel mHC)"
},
"notes": [
"revised residual-stream mixing of V4's mHC, fused for the inference stack",
"doubly-stochastic 4×4 H_res mixing, Sinkhorn ×20"
]
}
],
"residual": {
"kind": "mhc",
"note": "Residuals: Single-Pass mHC — 4-stream doubly-stochastic mixing fused into one Mega-mHC kernel (see panel)"
},
"attn_bullets": [
"CED: decoder global KV projected from the final encoder hidden state — 8B active prefill / 16B decode",
"CSA2: Full/Reindex/Reuse statically share main KV + indexer K; decoder Reindex scores only a 2048-block candidate pool",
"Engram: 196B sparsely accessed conditional memory (n-gram 2–4, 8 hash heads, modules at layers 1 & 14)",
"DSpark: 3 draft blocks × 5 draft positions, Markov rank 256, confidence-scheduled verification"
]
},
{
"id": "agnes-3-0-flash",
"name": "Agnes-3.0-Flash Preview",
"org": "Agnes AI",
"family": "Agnes",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 33,
"params_active_B": 33,
"n_layers": 72,
"d_model": 5120,
"d_ff": 17408,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "72 layers alternate 3:1 — 54 gated delta-rule recurrent layers (agnes_delta_attention: 16 key heads / 48 value heads, head_dim 128, causal conv kernel 4 in front, gated RMS-norm, fp32 recurrent state, swish output gate) plus 18 global-attention layers (24 query / 4 KV heads, head_dim 256, 6:1 GQA, RMS-norm on q and k, sigmoid-gated output). Only the 18 global layers hold a sequence-length KV cache. Partial rotary (first 25% of head dim = 64 dims), 3-axis interleaved mrope sections 11:11:10, base 1e7. Every layer also runs a parallel SwiGLU 2048 branch alongside the main 17408 FFN; 1 MTP (multi-token-prediction) draft layer ships with the checkpoint.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "Interleaved-MRoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Agnes ViT (27L/1152d, patch 16)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "27-layer, 1152-dim (16-head) vision tower, patch 16, temporal patch 2, 2x2 spatial merge projecting into the 5120-dim decoder; image + video input via bundled processor (deepstack disabled)."
},
"notes": "Agnes AI's open-weight preview of its 3.0 Flash flagship (Sep 11): a 33B dense hybrid-attention multimodal decoder in the Qwen3-Next / gated-delta-net lineage — 3 of every 4 layers are length-independent recurrent delta-rule layers, so only 18 of 72 layers carry a growing KV cache, targeting flagship-class reasoning on a single H200/H100 (~66 GB bf16). Adjustable reasoning effort (high/medium/low + off), tool calling, 262K context. The model card warns this Preview checkpoint differs from the 1M-context production/API model on Artificial Analysis — its benchmarks (IFBench 74.2, GPQA Diamond 85.05) belong to these weights only. Remote code required (custom AgnesForConditionalGeneration).",
"sources": [
"https://huggingface.co/Agnes-AI/Agnes-3.0-Flash",
"https://huggingface.co/Agnes-AI/Agnes-3.0-Flash/raw/main/config.json",
"https://huggingface.co/Agnes-AI/Agnes-3.0-Flash/raw/main/README.md",
"https://agnes-ai.com/"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Delta Rule",
"n": 54,
"type": "linear",
"sub": "conv k4 · gated"
},
{
"name": "Global Attn",
"n": 18,
"type": "global",
"sub": "GQA 24/4 · d_h 256"
}
],
"pattern": "kkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkm",
"pattern_map": {
"k": "linear",
"m": "global"
}
}
},
{
"id": "aliceai-t5-35b-a0-6b",
"name": "AliceAI-T5-35B-A0.6B",
"org": "Yandex",
"family": "AliceAI",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 34.35,
"params_active_B": 0.6,
"n_layers": 28,
"d_model": 1536,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 12,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Encoder-decoder (UL2-style T5): 16-layer encoder with full 12-head self-attention (12 q / 12 kv), 12-layer decoder with 12 query / 4 KV-head GQA self-attention plus cross-attention; head_dim 128, query_pre_attn_scalar 128, RoPE with YaRN extension (factor 20 from 9984 original positions) to 128K context, fp32 residual accumulators.",
"n_experts": 512,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 135040,
"context_length": 131073,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": null,
"notes": "Yandex's sparse-MoE encoder-decoder base model (Sep 10): 34.35B unique params but only ~0.6B active per token — every one of the 28 layers (encoder FFNs, decoder FFNs) is a dMoE block with 512 tiny SwiGLU experts (expert d_ff 512), top-8 routing via a learned sigmoid router with L1-normalized weights and aux-loss-free top-k bias updates. Embeddings are shared between encoder and decoder and tied to the LM head. 128K context via YaRN. Base-model benchmarks beat Gemma 4 E4B and Qwen3.5 2B/4B bases on Russian factuality (CultCat 68.0, WikiWebFacts 81.3) while trailing Qwen3.5-35B-A3B on math/code — an extreme-sparsity efficiency play, not a frontier release. Second encoder-decoder text model in the gallery after DeepSeek-V4.1-Flash's CED.",
"sources": [
"https://huggingface.co/yandex/AliceAI-T5-35B-A0.6B",
"https://huggingface.co/yandex/AliceAI-T5-35B-A0.6B/raw/main/config.json",
"https://huggingface.co/yandex/AliceAI-T5-35B-A0.6B/raw/main/README.md",
"https://habr.com/ru/companies/yandex/articles/1080654/"
],
"confidence": "verified"
},
{
"id": "gigachat3-5-reasoning",
"name": "GigaChat 3.5 Reasoning",
"org": "Sber",
"family": "GigaChat",
"released": "2026-09",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 432,
"params_active_B": 28,
"n_layers": 40,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "hybrid",
"attention_detail": "40 layers split 3:1 — 30 GigaChat35GatedDeltaNet linear-attention layers (32 key / 64 value heads, head_dim 128, causal depthwise conv kernel 4 over the 16384-d qkv stream, per-head decay from A_log + dt_bias, zero-centered gated RMSNorm sigmoid output gate ×2.0) interleaved with 10 gated-MLA full-attention layers (full_attention_layers [3, 7, …, 39]; q_lora 1536, kv_lora 512, qk_nope 128 + qk_rope 64, v 128, 64 heads, per-head sigmoid output gate via gate_proj, interleaved RoPE + YaRN ×8 from 32768 positions, α = √(d/rank) latent-MLA scaling). ZeroCenteredGatedNorm (RMSNorm followed by a learned ×2σ multiplicative gate) on every sublayer, pre AND post (layernorm_type pre_post). 3 MTP heads (layers 40–42, dense FFN, shared_head + eh_proj) ship in the checkpoint for EAGLE/MTP speculative decoding.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 128256,
"context_length": 262144,
"norm": "ZeroCenteredGatedNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Sber's first full-reasoning flagship (announced Sep 10, MIT-licensed open weights as ai-sage): 432B MoE / 28B active — 256 routed experts top-8 + 1 shared (expert d_ff 2048, routed_scaling_factor 2.5, noaux_tc-style sigmoid router with e_score_correction_bias), first 3 layers dense (d_ff 18432). Post-training trains six domain experts independently with online RL (CISPO, difficulty-filtered task pool, domain-specific rewards) and merges them into one release model via on-policy distillation; 37% fewer reasoning tokens than DeepSeek V4 Flash Preview on AIME/HMMT/IMOAnswerBench. Trained natively in FP8 at all stages; the release is FP8 (dynamic e4m3, 128×128 blocks, ~446 GB index ≈ 432B params) with linear-attention parts, embeddings, router and norms kept full precision. 262K context, ru/en bilingual, remote code required (custom GigaChat35ForCausalLM).",
"sources": [
"https://huggingface.co/ai-sage/GigaChat3.5-432B-A28B-Reasoning",
"https://huggingface.co/ai-sage/GigaChat3.5-432B-A28B-Reasoning/raw/main/config.json",
"https://huggingface.co/ai-sage/GigaChat3.5-432B-A28B-Reasoning/raw/main/README.md",
"https://www.techcircle.in/2026-09-17/sber-releases-432-billion-parameter-gigachat-3-5-reasoning-model/"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "GatedDeltaNet",
"n": 30,
"type": "linear",
"sub": "conv k4 · gated"
},
{
"name": "Gated MLA",
"n": 10,
"type": "MLA",
"sub": "latent KV · gate"
}
],
"pattern": "lllmlllmlllmlllmlllmlllmlllmlllmlllmlllm",
"pattern_map": {
"l": "linear",
"m": "MLA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "GigaChat35GatedDeltaNet (30 layers)",
"p": {
"d": 7168,
"kh": 32,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkvz 7168 → 24576 (fused)",
"projSub": "in_proj_ba → β, α (64 v-heads) · conv over qkv 16384",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A_log · softplus(a + dt_bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → gated RMSNorm(128) ⊗ σ(z)×2",
"outSub": "zero-centered sigmoid gate → out_proj 8192 → 7168",
"cacheline": "no KV cache — recurrent state 32 k-heads × 128 × 256 ≈ 1.05 M el + conv state 16384 × 4 per layer"
},
"notes": [
"GQA-style delta rule: 32 key heads × 128, 64 value heads × 128 (2 v-heads per k-head)",
"q,k L2-normalized in kernel · chunked/fused recurrent via flash-linear-attention",
"linear_gating_type gated_rmsnorm_sigmoid_zero_centered, gate scale 2.0"
]
},
{
"kind": "mla",
"title": "Gated MLA (10 layers — every 4th from layer 3)",
"p": {
"d": 7168,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": false,
"yarn": "mscale² ×8 from 32768",
"gate": "σ(gate_proj h) per head",
"cache": "576 el/token × 10 MLA layers ≈ 11.5 KB/token bf16 — only these layers cache anything"
},
"notes": [
"α scaling (use_mla_scaling_factor): α_q = √(7168/1536), α_kv = √(7168/512)",
"interleaved RoPE (rope_interleave) · shared 64-d rope key via kv_a_proj_with_mqa",
"per-head sigmoid output gate (gate_proj 7168 → 8192) before o_proj"
]
}
]
},
{
"id": "xing4-0-29b-a4b",
"name": "Xing4.0-29B-A4B",
"org": "China Telecom",
"family": "Xing",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 29,
"params_active_B": 4,
"n_layers": 40,
"d_model": 3584,
"d_ff": 9216,
"d_ff_moe": 1024,
"n_heads": 32,
"n_kv_heads": 32,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "All 40 layers use Multi-head Latent Attention: q compressed to a 768-rank latent (RMSNorm) then expanded to 32 heads × 192 (128 nope + 64 rope); kv fused MQA projection to a 512-d latent + one shared 64-d rope key, kv_b_proj expands per head to k_nope 128 / v 128; scaling 192^−0.5 × mscale². YaRN ×64 (4096 original → 262144 positions). Per-layer residual stream is a 4-stream manifold-constrained hyper-connection (attn_hc + ffn_hc per layer, Sinkhorn-20 doubly-stochastic mixing, res clamp ±30); 1 MTP draft layer (num_nextn_predict_layers: 1) with shared_head/eh_proj/enorm/hnorm ships in the checkpoint.",
"n_experts": 64,
"active_experts": 4,
"shared_experts": 1,
"vocab_size": 131072,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "China Telecom AI's Xing series debut (Sep 16; formerly TeleChat, TeleChat3-MoE lineage arXiv 2512.24157): 29B total / 4B active MoE — 64 routed experts top-4 + 1 shared (expert d_ff 1024), first 2 layers dense (d_ff 9216), noaux_tc sigmoid routing with routed_scaling_factor 2.0. MLA everywhere with 262K native context (extensible to 512K) and 1 MTP draft layer. Residual stream uses 4-stream manifold-constrained hyper-connections (Sinkhorn-20) — the DeepSeek-V4 mHC design family. First model of this scale trained end-to-end on Ascend 910C NPUs with MindSpore/MindFormers (Ascend-C fused mHC operators; ~96% throughput gain from multi-level co-optimization). Apache-2.0, BF16 release (41 safetensors shards, ~62.4 GB index); agent-oriented benchmarks (SWE-bench Verified 75.0, Terminal-Bench 2.1 57.5) vs Gemma4-26B-A4B / Qwen3.6-35B-A3B.",
"sources": [
"https://huggingface.co/XingChen-AGI/Xing4.0-29B-A4B",
"https://huggingface.co/XingChen-AGI/Xing4.0-29B-A4B/raw/main/config.json",
"https://huggingface.co/XingChen-AGI/Xing4.0-29B-A4B/raw/main/README.md",
"https://arxiv.org/abs/2512.24157"
],
"confidence": "verified",
"dense_first_layers": 2,
"residual": {
"kind": "mhc",
"note": "Residuals: 4-stream manifold-constrained hyper-connections (attn_hc + ffn_hc per layer), Sinkhorn-20 doubly-stochastic mixing, res clamp ±30"
},
"attn_modules": [
{
"kind": "mla",
"title": "Multi-head Latent Attention (all 40 layers)",
"p": {
"d": 3584,
"nh": 32,
"qlora": 768,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": false,
"yarn": "mscale² ×64 from 4096",
"cache": "KV cache: 576 el/token/layer × 40 ≈ 46 KB/token bf16"
},
"notes": [
"q_a_proj 3584 → 768 latent (RMSNorm) → q_b_proj → 32 heads × 192 (128 nope + 64 rope)",
"kv fused MQA → 512-d latent + one shared 64-d rope key; kv_b_proj expands per head",
"1 MTP draft layer (shared_head + eh_proj + enorm/hnorm) in the checkpoint"
]
},
{
"kind": "mhc",
"title": "mHC — manifold-constrained hyper-connections",
"p": {
"sinkhorn": 20,
"cap": "4 residual streams (hc_mult 4) · H_res clamp ±30 · static hc_base + input-dynamic hc_fn parts"
}
}
]
},
{
"id": "realtime-venus-omni",
"name": "Realtime-Venus-Omni",
"org": "InclusionAI",
"family": "Venus",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 9,
"params_active_B": 9,
"n_layers": 36,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Full attention on all 36 layers, GQA 32 query / 8 KV heads, head_dim 128, RoPE theta 1e6, 40,960-token context. Streaming full-duplex operation: each 1-second input chunk goes through streaming_prefill + streaming_generate on a shared causal timeline that interleaves user audio/video/text, model text/speech output, and <delegate> events; a per-chunk listen/speak decision lets the model perceive continuously while speaking and distinguish backchannels, interruptions, and redirections.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 151752,
"context_length": 40960,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "SigLIP2 (27L/1152d, patch 14)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "SigLIP2 vision tower (27 layers, 1152-dim, 16 heads, patch 14, image 980) with a perceiver-style resampler (query_num 64) projecting into the 4096-dim decoder; audio enters via a Whisper-Medium encoder (24 layers, 1024-dim, 16 heads, 80 mel bins) with pool step 5 and an audio projection layer. Speech output uses discrete S3 tokens (6,562 audio tokens) decoded by a bundled 20-layer Token2wav streaming flow-matching model (768-dim, 12 heads, 100 mel bins)."
},
"notes": "Ant Group's (Venus Team + Tsinghua) full-duplex realtime interaction system, arXiv 2609.13814: two separately trained 9B checkpoints on a MiniCPM-o 4.5 / Omni-Flow backbone with a Qwen3-8B language model (36L/4096d, verified against config.json). The Omni checkpoint takes streaming video+audio+text and emits text plus native speech; an audio-only sibling shares the backbone. In-stream <delegate> requests run asynchronously in the external Realtime-Venus-Harness (dual-loop runtime) so tool execution never blocks the conversation, and a training-free long-video memory archives and retrieves audio-visual evidence. Full-Duplex-Bench v1.5: responds to 75% of interruptions, continuation 97/88/86% under backchannel/other-directed/background speech, exceeding Gemini 3.1 Live and GPT-4o; StreamingBench 70.2, OVO-Bench 64.7, MMAU 78.0 (Audio). BF16 release, safetensors index 18.74 GB ≈ 9.37B params (README official 9B). Apache-2.0.",
"sources": [
"https://arxiv.org/abs/2609.13814",
"https://huggingface.co/inclusionAI/Realtime-Venus",
"https://huggingface.co/inclusionAI/Realtime-Venus/raw/main/README.md",
"https://huggingface.co/inclusionAI/Realtime-Venus/raw/main/Realtime-Venus-Omni/config.json"
],
"confidence": "verified"
},
{
"id": "qwen-image-2-1",
"name": "Qwen-Image-2.1",
"org": "Alibaba",
"family": "Qwen-Image",
"released": "2026-09",
"license": "Qwen Research License",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 7,
"params_active_B": 7,
"n_layers": 32,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "32 single-stream DiT blocks (32 heads x 128, d 4096) over one packed joint sequence of [text tokens ; condition-image latents ; target-image latents]. Mixed-granularity block-causal mask: token-level causal across the sequence, bidirectional within each image block ((q>=kv) OR same_image_block), so each of up to 10 reference images and the target image attend internally but never leak forward. Per-head QK-RMSNorm; 3-axis RoPE (axes 16/56/56, theta 10K) — text advances all three axes, image blocks freeze the frame axis and center an h/w grid on zero. Prefix KV cache: text + condition tokens modulate from the t=0 row, making their activations timestep-independent — computed once at the first denoising step and reused. One shared modulation tensor (SiLU + Linear 4096->4x4096, no bias) sliced by every block into scale+gate pairs; residual updates gated by tanh(gate).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "LayerNorm",
"norm_placement": "pre",
"pos_encoding": "3-axis RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Qwen's compact unified text-to-image + image-editing model: the visual generation component is a 7B, 32-layer single-stream flow-matching DiT (transformer index 14.23 GB bf16 = 7.12B params; FlowMatchEuler scheduler). Conditioning comes from a Qwen3-VL encoder (36L/4096d text decoder + 27L/1152d ViT with deepstack indexes 8/16/24, index 17.53 GB = 8.77B) projected through txt_in; a 64-channel residual VAE (AutoencoderKLQwenImage21, 16x spatial compression) supplies in/out latents (patch 1, 64 in/out channels). Native RGBA transparency generation and editing folds December 2025's Qwen-Image-Layered into the base model; editing takes up to 10 reference images plus circles/painted annotations/separate masks for local edits; 2K-native aspect ratios up to 2752x1536. Weights + blog live 2026-09-20 with day-0 diffusers (QwenImage21Pipeline, PR #14804), ComfyUI, vLLM-Omni and SGLang support; the mixed-granularity causal mask + prefix KV reuse are what make multi-reference editing cheap.",
"sources": [
"https://qwen.ai/blog?id=qwen-image-2.1",
"https://github.com/QwenLM/Qwen-Image-2.1",
"https://huggingface.co/Qwen/Qwen-Image-2.1",
"https://huggingface.co/Qwen/Qwen-Image-2.1/raw/main/transformer/config.json",
"https://huggingface.co/Qwen/Qwen-Image-2.1/raw/main/text_encoder/config.json",
"https://raw.githubusercontent.com/huggingface/diffusers/main/src/diffusers/models/transformers/transformer_qwenimage21.py"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Single-stream DiT block attention (×32)",
"p": {
"d": 4096,
"nq": 32,
"nkv": 32,
"dh": 128,
"rope": "3-axis RoPE 16/56/56 · θ 10K",
"qknorm": "per-head QK-RMSNorm",
"gate": "× tanh(gate) residual",
"cache": "prefix — text + reference-image tokens modulate from t=0, cached across denoising steps"
},
"notes": [
"one packed joint stream: [ text ; up to 10 reference-image latents ; target-image latents ] — single-stream blocks, no separate text weights",
"mixed-granularity block-causal mask: token-level causal across the sequence, bidirectional inside each image block",
"shared modulation for ALL blocks: SiLU + Linear(4096 → 4×4096) sliced into scale/gate pairs; LayerNorm (parameter-free) × (1 + scale)",
"SwiGLU MLP (gate/proj/out), d_ff 12,288 (mlp_ratio 3) — sequential attn→MLP, both tanh-gated residuals"
]
}
]
},
{
"id": "mimo-v2-6-pro-rl",
"name": "MiMo-V2.6-Pro-RL",
"org": "Xiaomi",
"family": "MiMo",
"released": "2026-09",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 1020,
"params_active_B": 42,
"n_layers": 70,
"d_model": 6144,
"d_ff": 16384,
"d_ff_moe": 2048,
"n_heads": 128,
"n_kv_heads": 8,
"head_dim": 192,
"attention": "hybrid",
"attention_detail": "70 layers follow hybrid_layer_pattern: 60 sliding-window attention layers (window 128, learned per-head attention-sink bias, 128 q / 8 kv heads, d_h 192, v_head 128) plus 10 full-attention layers (same head geometry) at indices 0, 7, 15, 23, 31, 39, 47, 55, 62, 69. Fused QKV projection layout; partial rotary (factor 0.334 = 64 of 192 dims), RoPE theta 1e7 (full) / 1e4 (SWA); softmax scale fix attention_value_scale 0.612. Layer 0 is a dense SwiGLU FFN (d_ff 16384); layers 1-69 are MoE (384 routed experts, top-8, sigmoid noaux_tc router with normalized top-k, no shared experts). A 5-layer non-causal DFlash speculative draft decoder (Qwen3-style, sliding window 1024, mask token, block size 8, anchored to layers 0/15/31/47/69) ships in dflash/.",
"n_experts": 384,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 152576,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MiMo ViT (28L/1280d, 24 SWA + 4 full)",
"encoder_params_B": 0.68,
"fusion": "adapter",
"notes": "681M-param vision tower: 28 layers of 1280-dim (32-head, 8 kv-head) ViT with its own windowed attention (24 SWA + 4 full layers at 0/9/18/27, window 128, sink bias), patch 16, temporal patch 2, 2x2 spatial merge into the 6144-dim decoder. Audio enters via a 308M AudioTokenizer plus 127M audio patch encoder (6-layer 1024-dim local-attention front end, group size 4, 2-layer projection to 6144). Native text + image + video + audio input."
},
"notes": "Xiaomi's Sep-21-2026 open-sourced omnimodal agent flagship: 1.02T total / 42B activated sparse MoE taking text, image, video and audio at 1M-token context. Trained with one mixed-domain fully-asynchronous GRPO run ('You Only RL Once', 1,568 prompts x 16 rollouts per step) plus Groupwise Agentic Grading — Groupwise Reward Synthesis builds task rubrics from contrasting rollouts and Groupwise Advantage Redistribution re-ranks passing trajectories — and MOPD2 multi-prefix multi-teacher on-policy distillation, forming a recursive self-improvement loop. Weights ship MXFP4-stored (566 GB index; fp8/e4m3 dynamic-activation scheme with every attention o_proj layer excluded from quantization). DeepSWE v1.1 71.9, OSWorld-Verified 82.0, CyberGym 94.0 — pitched as the top open-weights model; MIT license.",
"sources": [
"https://mimo.xiaomi.com/mimo-v2-6",
"https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL/blob/main/MiMo_V2_6_technical_report.pdf",
"https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL",
"https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL/raw/main/config.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"attention_split": {
"parts": [
{
"name": "Full GQA",
"n": 10,
"type": "global",
"sub": "128q/8kv · d_h 192"
},
{
"name": "SWA",
"n": 60,
"type": "sliding",
"sub": "win 128 · sink bias"
}
],
"pattern": "fssssssfsssssssfsssssssfsssssssfsssssssfsssssssfsssssssfssssssfssssssf",
"pattern_map": {
"f": "global",
"s": "sliding"
}
}
},
{
"id": "mimo-v2-6-flash-rl",
"name": "MiMo-V2.6-Flash-RL",
"org": "Xiaomi",
"family": "MiMo",
"released": "2026-09",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 309,
"params_active_B": 15,
"n_layers": 48,
"d_model": 4096,
"d_ff": 16384,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 192,
"attention": "hybrid",
"attention_detail": "48 layers follow hybrid_layer_pattern: 39 sliding-window attention layers (window 128, learned attention-sink bias, 64 q / 8 kv heads, d_h 192, v_head 128) plus 9 full-attention layers (64 q / 4 kv heads — SWA layers double the KV heads) at indices 0, 5, 11, 17, 23, 29, 35, 41, 47. Fused QKV projection; partial rotary (factor 0.334), RoPE theta 1e7 (full) / 1e4 (SWA); attention_value_scale 0.707. Layer 0 dense SwiGLU FFN (d_ff 16384); layers 1-47 MoE (256 routed experts, top-8, sigmoid noaux_tc router, no shared experts). Ships 3 MTP next-n prediction layers plus a 5-layer non-causal DFlash speculative draft decoder (sliding window 1024, mask token, block size 8, anchored to layers 0/11/23/35/47).",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 152576,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MiMo ViT (28L/1280d, 24 SWA + 4 full)",
"encoder_params_B": 0.68,
"fusion": "adapter",
"notes": "Same 681M vision tower as Pro (28 layers, 1280-dim, windowed attention 24 SWA + 4 full at 0/9/18/27, patch 16, temporal patch 2, 2x2 spatial merge) projecting into the 4096-dim decoder; audio via the 308M AudioTokenizer + 127M patch encoder (6-layer 1024-dim local-attention front end). Native text + image + video + audio input."
},
"notes": "The efficiency-balanced checkpoint of Xiaomi's MiMo-V2.6 RL series (Sep 21, 2026): 309B total / 15B activated omnimodal MoE with the same text+image+video+audio, 1M-context recipe as Pro at roughly a third of the total and active budget. Same 'You Only RL Once' mixed-domain asynchronous GRPO training with Groupwise Agentic Grading (GRS rubrics + GAR advantage redistribution) and MOPD2 distillation; adds 3 MTP layers and the DFlash 5-layer speculative draft for serving throughput. MXFP4-stored release: 172.9 GB across 65 shards (fp8/e4m3 dynamic-activation scheme, o_proj layers unquantized). DeepSWE v1.1 67.9, Toolathlon-Verified 73.6, CyberGym 95.1. MIT license.",
"sources": [
"https://mimo.xiaomi.com/mimo-v2-6",
"https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL/blob/main/MiMo_V2_6_technical_report.pdf",
"https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL",
"https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL/raw/main/config.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"attention_split": {
"parts": [
{
"name": "Full GQA",
"n": 9,
"type": "global",
"sub": "64q/4kv · d_h 192"
},
{
"name": "SWA",
"n": 39,
"type": "sliding",
"sub": "win 128 · sink bias"
}
],
"pattern": "fssssfsssssfsssssfsssssfsssssfsssssfsssssfsssssf",
"pattern_map": {
"f": "global",
"s": "sliding"
}
}
},
{
"id": "aliceai-foundation-80b-a3b",
"name": "AliceAI-Foundation-80B-A3B",
"org": "Yandex",
"family": "AliceAI",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 80,
"params_active_B": 3,
"n_layers": 48,
"d_model": 2048,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "48 layers laid out as 12 x (3 x (KDA -> MoE) -> 1 x (Gated Attention -> MoE)) per layer_types: 36 Kimi-style KDA linear-attention layers (32 key / 32 value heads of 128 dims, causal conv kernel 4, delta-rule state update, negative eigenvalues disallowed, 3 conv states) plus 12 gated full-attention layers (16 q / 2 kv heads, d_h 256, Attention Residuals with block_attn_res_block_size 4). Partial rotary factor 0.25, RoPE theta 1e6. Every layer's FFN is MoE: 512 experts, top-10 routed + 1 shared (expert d_ff 512), sigmoid router with bias correction. 1 MTP layer.",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 129024,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Yandex's from-scratch 80B-total / 3B-active base model (Sep 2026, Russian+English), released with two new Russian-language factual benchmarks (WikiWebFacts, HardMultiQA) and their protocols. The hybrid KDA + gated-attention layout keeps only 12 of 48 layers on a growing KV cache, and the MoE is extremely sparse — 512 tiny SwiGLU experts (d_ff 512), top-10 + 1 shared. BF16 index 162.6 GB = 81.3B params vs official 80B; 262K context. On reasoning tasks it reports parity with larger open bases (Nemotron-3-Super-120B-A12B, DeepSeek-V4-Flash-Base) and leads on Russian factuality; sibling of the tracked AliceAI-T5-35B-A0.6B encoder-decoder. Apache-2.0.",
"sources": [
"https://huggingface.co/yandex/AliceAI-Foundation-80B-A3B-Base",
"https://huggingface.co/yandex/AliceAI-Foundation-80B-A3B-Base/raw/main/config.json",
"https://huggingface.co/yandex/AliceAI-Foundation-80B-A3B-Base/raw/main/README_en.md"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 36,
"type": "linear",
"sub": "delta rule · conv k4"
},
{
"name": "Gated Attn",
"n": 12,
"type": "global",
"sub": "GQA 16/2 · d_h 256"
}
],
"pattern": "kkkfkkkfkkkfkkkfkkkfkkkfkkkfkkkfkkkfkkkfkkkfkkkf",
"pattern_map": {
"k": "linear",
"f": "global"
}
}
},
{
"id": "ming-image-0-1-design",
"name": "Ming-Image-0.1-Design",
"org": "InclusionAI",
"family": "Ming",
"released": "2026-09",
"license": "MIT",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 6,
"params_active_B": 6,
"n_layers": 30,
"d_model": 3840,
"d_ff": 10240,
"d_ff_moe": null,
"n_heads": 30,
"n_kv_heads": 30,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "30 single-stream DiT blocks over one joint sequence of [MLLM caption features ; noise latents]. Per-head QK-RMSNorm; 3-axis RoPE (axes 32 text / 48 / 48 spatial, theta 256) — caption tokens advance the text axis (length 20480), image tokens are indexed by their h/w coordinates on the two 48-dim spatial axes. adaLN-Zero-style modulation: one shared 256-dim embed (timestep + conditioning) sliced per block into scale+gate pairs (scale = 1+Δ, tanh gates); residual updates gated. Two extra refiner blocks appended at the end (a modulated noise-refiner + an unmodulated context-refiner).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "RMSNorm + AdaLN",
"norm_placement": "pre",
"pos_encoding": "3-axis RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Ant Group InclusionAI's graphic-design specialist: a 6B text-to-image model for UI, infographics, posters and other text-rich visuals, with native RGBA output (transparent backgrounds) and strong in-image text rendering. The generation core is a 6.15B-BF16 single-stream flow-matching DiT (30 blocks, 30 heads × 128, d 3840, SwiGLU FFN 10240; FlowMatchEuler scheduler, 1000 timesteps, shift 6.0, 12 steps at CFG 1.0, native 2048×2048). Conditioning comes from a 17B BailingMM2 multimodal LLM (BailingMoeV2ForCausalLM: 20L/2048d, 256 experts top-8 + 1 shared, first layer dense, sliding window 4096, 32768 ctx; Qwen2.5-ViT 1280d window-112 tower with full attention at blocks 7/15/23/31; Qwen2-arch 28L/1536d text-encoder connector), whose hidden states at layers 5/12/20 are projected to 2560-d caption features for the DiT. 16-channel AutoencoderKLQwenImage VAE (8.0064 scaling) supplies latents. Companion Ming-Image-0.1-Design-Layer (same DiT, multi_frame_output + learned padding) decomposes a flat design into a requested number of RGBA layers.",
"sources": [
"https://huggingface.co/inclusionAI/Ming-Image-0.1-Design",
"https://huggingface.co/inclusionAI/Ming-Image-0.1-Design/raw/main/README.md",
"https://huggingface.co/inclusionAI/Ming-Image-0.1-Design/raw/main/transformer/config.json",
"https://huggingface.co/inclusionAI/Ming-Image-0.1-Design/raw/main/mllm/config.json",
"https://github.com/inclusionAI/Ming-Image"
],
"confidence": "verified"
},
{
"id": "internlumina-u2",
"name": "InternLumina-U2",
"org": "Shanghai AI Lab",
"family": "InternLumina",
"released": "2026-09",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 16,
"params_active_B": 1,
"n_layers": 20,
"d_model": 2048,
"d_ff": 5120,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Bidirectional (non-causal) GQA on all 20 layers — a masked-diffusion LM, not autoregressive: 16 Q heads / 4 KV heads, head_dim 128, fused query_key_value projection, per-head RMSNorm QK-norm, partial RoPE (64 of 128 head dims, θ 600k). Block-diffusion decoding inherited from the LLaDA-2.0 MoE backbone; sliding_window 4096 present in config but disabled (use_sliding_window: false).",
"attention_split": null,
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 157184,
"context_length": 16384,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Shanghai AI Lab's fully-discrete multi-codebook unified model: one 16B-A1B LLaDA-2.0 MoE diffusion backbone does text QA, text-to-image generation, image editing, image/video/3D understanding through a single discrete-token interface. Visual positions are described by Apple's AToken tokenizer with 8 complementary codebooks — on input, 8 per-codebook embeddings are concatenated and projected into one backbone token; on output, the dLLM denoises masked spatial positions in parallel while a multi-codebook AR head (6 adaLN+attn+MLP channel blocks) predicts each position's 8 codes in codebook order, alongside separate text lm_head and 8 lm_img_heads. First layer dense (d_ff 5120); 19 MoE layers with 256 routed experts top-8 + 1 shared (expert d_ff 512, sigmoid group routing: 8 groups / top-4, scale 2.5). On-disk 16.9B BF16 (33.8 GB weight index, heads included) vs the official 16B claim. Two architecturally identical checkpoints trained on Huawei Ascend NPUs and NVIDIA GPUs ship in one repo. ChartQA 86.52, DPG-Bench 87.10, TIIF 84.60/85.95; tech report promised. Weights landed Sep 24 after a Sep 1 README-only placeholder.",
"sources": [
"https://github.com/InternLM/InternLumina-U2",
"https://internlm.github.io/InternLumina-U2/",
"https://huggingface.co/internlm/InternLumina-U2",
"https://huggingface.co/internlm/InternLumina-U2/raw/main/nvidia/config.json",
"https://huggingface.co/internlm/InternLumina-U2/raw/main/nvidia/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 1
},
{
"id": "naive-n0-5-flash",
"name": "Naive-N0.5-Flash",
"org": "NaiveAI",
"family": "Naive",
"released": "2026-09",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 309,
"params_active_B": 15.5,
"n_layers": 48,
"d_model": 4096,
"d_ff": 16384,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 192,
"attention": "hybrid",
"attention_detail": "No full-attention layers anywhere: 39 SWA layers (128-token window, 64 Q heads / 8 KV heads, head_dim 192, v_dim 128, learned attention-sink bias, rope_theta 10k) interleaved with 9 lightweight-DSA layers (DeepSeek Sparse Attention re-implemented with GQA4 instead of MLA: 64 Q / 4 KV heads, rope_theta 10M, no sink bias) in eight 6-layer modules — each module is 5 SWA + 1 DSA, and layer 0 is also DSA (DSA at 0, 5, 11, 17, 23, 29, 35, 41, 47). Each DSA layer carries a lightweight indexer (16 query heads x 128-dim, 1 KV head, ReLU-scored, fp8-e4m3 activations, per-head learned weight projection) that scans the full history and selects the top 2,048 tokens for backbone attention; the full KV cache is retained. Both attention types use partial RoPE (0.334 of head dims) and attention_value_scale 0.707.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 152576,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "First open-weight release from NaiveAI (the AI-centered-R&D lab previously watched as 'naiveailab'): a 309B/15.5B coding + AI-R&D MoE trained on top of Xiaomi's open MiMo-V2.5 base with 3.25T tokens of continued multi-stage training (50B indexer warmup, 3T sparse-attention training, 200B LR decay) to adapt the backbone from global attention to DeepSeek Sparse Attention. DeepSeek-V3-style routed experts (256 experts, sigmoid scoring, noaux_tc, top-8 normalized, no shared expert); only layer 0 is dense (d_ff 16384). Native 1M context with zero full-attention layers — per-token decode cost stays flat because everything is local (SWA w128) or sparse (DSA top-2048). MIT license; also shipped as FP8 (weights ~315 GB) plus an FP8 draft model for the NaiveRT speculative-decoding stack (up to 2,000 tok/s ultrafast).",
"sources": [
"https://naive.ai/en/research/",
"https://huggingface.co/NaiveAI/Naive-N0.5-Flash",
"https://huggingface.co/NaiveAI/Naive-N0.5-Flash/raw/main/config.json",
"https://huggingface.co/NaiveAI/Naive-N0.5-Flash/raw/main/modeling_naive_n05_flash.py"
],
"confidence": "verified",
"dense_first_layers": 1,
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 39,
"type": "sliding",
"sub": "window 128"
},
{
"name": "DSA",
"n": 9,
"type": "sparse",
"sub": "indexer top-2048"
}
],
"pattern": "dssssdsssssdsssssdsssssdsssssdsssssdsssssdsssssd",
"pattern_map": {
"s": "sliding",
"d": "sparse"
}
}
},
{
"id": "kolibri-1",
"name": "Bienenelfe 1",
"org": "Aleph Alpha",
"family": "Bienenelfe",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 78.1,
"params_active_B": 3.46,
"n_layers": 50,
"d_model": 2560,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 48,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "50 GQA layers (48 query heads / 4 KV heads, head_dim 128 — attention width 6144 > d_model 2560) in a strict 4:1 sliding-to-full interleave: every fifth layer (5, 10, … 50) is full-context attention and the other 40 are sliding-window over the 512 preceding tokens plus the query token. Unusually, RoPE is applied ONLY in the sliding-window layers; the 10 full-attention layers use NO positional encoding at all — positional information enters the stream locally, and because no layer ever rescales positions the context extends past the 262,144 training length to 1,048,576 with no RoPE-scaling trick. Queries and keys are RMS-normalised per head before RoPE. Sandwich normalisation (RMSNorm before AND after both the attention and the MoE sublayer, 4 RMSNorms per block).",
"n_experts": 384,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 128000,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Aleph Alpha's sovereign open-weight reasoning model — the first frontier-scale, from-scratch German/English release trained entirely in the EU (Germany + Finland, 768 B200s, 24T tokens), published under Apache 2.0 with a public tech report. Architecturally the most aggressive sparse-MoE shape in the atlas: 384 very narrow routed experts (d_ff just 512) of which only 6 fire per token, plus 1 always-on shared expert, giving 3.46B active of 78.1B total — 4.4% activation, the lowest ratio among comparable models. Zero leading dense layers (unlike most MoE releases). Router uses sigmoid scores without top-k renormalisation, with Exact Quantile Balancing + Load-Error Injection for load balance; trained with Muon. Hybrid 4:1 sliding/full attention with positional encoding only in the sliding layers, so 262K native context extends to 1M with no position scaling. Custom UniBPE 128K tokenizer (BPE merges selected by Unigram loss) reaches 4.90 bytes/token on German — best German compression of the twelve tokenizers benchmarked — and 4.58 on English, beating GPT-5's 4.67. HF release Aleph-Alpha/Kolibri-1 is FP8 (float8_e4m3fn in 128×128 blocks, dynamically quantised activations, FP8 KV cache; embeddings, LM head, norms and the 50 MoE routers kept in bfloat16); Aleph-Alpha/Kolibri-1-BF16 carries the identical config in full precision. Successor to the unreleased 30.6B-A3.27B Kolibri Origin (50 full-attention layers, 128 experts top-8, 2 leading dense layers). Publicly relaunched as Bienenelfe 1 (German for bee hummingbird) in Nov 2026: the HF repo was renamed, so Aleph-Alpha/Kolibri-1 now 307-redirects to Aleph-Alpha/Bienenelfe-1 (same repo, same commit SHA) and the blog/newsroom use the Bienenelfe name.",
"sources": [
"https://aleph-alpha.com/downloads/tech-report.pdf",
"https://aleph-alpha.com/en/blog/kolibri-has-landed-a-sovereign-open-weight-model/",
"https://huggingface.co/Aleph-Alpha/Kolibri-1",
"https://huggingface.co/Aleph-Alpha/Bienenelfe-1",
"https://aleph-alpha.com/en/news/bienenelfe-sovereign-ai-made-in-germany/",
"https://huggingface.co/Aleph-Alpha/Kolibri-1-BF16/raw/main/config.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 40,
"type": "sliding",
"sub": "win 512 · RoPE"
},
{
"name": "Full NoPE",
"n": 10,
"type": "global",
"sub": "no pos enc"
}
],
"pattern": "ssssgssssgssssgssssgssssgssssgssssgssssgssssgssssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
}
},
{
"id": "iquest-q1",
"name": "IQuest-Q1",
"org": "IQuest",
"family": "IQuest",
"released": "2026-09",
"license": "iquest-q1 (Modified MIT)",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 320.3,
"params_active_B": 15,
"n_layers": 88,
"d_model": 3072,
"d_ff": 12288,
"d_ff_moe": 1536,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "88 GQA layers (48 query heads / 8 KV heads, head_dim 128) in a repeating 1 full-attention + 3 sliding-window block: layer 0 full, then 21 blocks of [full, SWA, SWA, SWA], then 3 trailing full layers — 25 full + 63 sliding total (derived from config first_layers_types + hybrid_layers_types_block×21 + last_layers_types). Sliding window 4096. Partial RoPE on only 32 of 128 head dims, with separate thetas: rope_theta 1,000,000 for full-attention layers and swa_rope_theta 10,000 for sliding layers. Sink attention enabled and fused (per-layer learned sink_k token). Q and K are RMS-normalised per head (q_norm/k_norm). Layer 0 has full attention with a dense FFN (mlp_only_layers); all 88 layers carry attention. Sandwich normalisation: 4 RMSNorms per block (attention_norm, attn_out_norm, feed_forward_norm, ffn_out_norm), plus scaled attention/FFN sublayer outputs (ffn_out_scale 0.539). A separate MTP module (mtp/, IQuestQ1MTP) ships for speculative decoding: 2 independent MTP layers in training, 1 recursive ×8 at inference with a 512-token sliding window and 7 draft slots.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 160000,
"context_length": 524288,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "IQuest Lab's agentic-coding flagship — a 320.3B/15B sparse MoE built for CLI agent harnesses (Claude Code / Codex CLI integration with custom tool-call and reasoning parsers), benchmarked against DeepSeek-V4-Flash/Pro on agentic coding, Terminal-Bench 2.1, CyberGym and Humanity's Last Exam. Post-training uses multi-harness RL (one policy trained across several agent harnesses, failures attributed before optimisation) consolidated via multi-teacher on-policy distillation (MOPD) plus stabilised model merging of four RL expert branches. Experts are stored fused (single experts.fc / experts.proj tensors per layer) and routed 8-of-256 with an fp32 router; layer 0 is a dense SwiGLU layer (d_ff 12288). 512K native context from partial 32-dim RoPE with the 3:1 SWA(4096)/full interleave and fused sink attention. Lineage: same lab as IQuest-Coder-V1 (7B/14B/40B/40B-Loop). License is Modified MIT — free use with a UI attribution clause requiring products to display 'IQuest-Q1'. No tech report PDF as of this release; specs from the official model card, GitHub page and raw config.json (HF safetensors metadata reports 320,318,615,552 BF16 params, matching the claimed 320B).",
"sources": [
"https://iquestlab.github.io/",
"https://github.com/IQuestLab/IQuest-Q1",
"https://huggingface.co/IQuestLab/IQuest-Q1",
"https://huggingface.co/IQuestLab/IQuest-Q1/raw/main/config.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 63,
"type": "sliding",
"sub": "win 4096"
},
{
"name": "Full",
"n": 25,
"type": "global",
"sub": "partial RoPE"
}
],
"pattern": "ggsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssggg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
}
},
{
"id": "minicpm-v-4-7-35b-a3b",
"name": "MiniCPM-V 4.7 (35B-A3B)",
"org": "OpenBMB",
"family": "MiniCPM-V",
"released": "2026-10",
"license": "Undeclared (no model card or LICENSE at release)",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 35.2,
"params_active_B": 3,
"n_layers": 40,
"d_model": 2048,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid — 30 Gated DeltaNet linear-attention layers (16 K / 32 V heads, head_dim 128, short conv k4, fused in_proj_qkv 2048→8192 + z-gate) interleaved with 10 gated full-attention GQA layers (16 Q / 2 KV, head_dim 256, attn_output_gate doubles q_proj, q/k-norm, partial RoPE 0.25 of 256 dims, interleaved MRoPE sections [11,11,10], θ 10M); full_attention_interval 4.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 248144,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MiniCPM-V ViT (27L × 1152d, patch 14, img 980)",
"encoder_params_B": 0.55,
"fusion": "adapter",
"notes": "27-layer GELU-tanh ViT (16 heads, learned position embeddings for 980px) with two-stage 2×2 merging: an intra-ViT attention merger (4608 → 17216 → 1152, insert_layer_id 6 — MiniCPM-V 4.6's LLaVA-UHD-v4 early-compression lineage) then a projector MLP (4608 → 4608 → 2048) into the 2048-dim decoder. 16x visual-token downsample (downsample_mode '16x'), max_slice_nums 9 high-res slicing; native image + video input (video_token_id 248057)."
},
"notes": "First MiniCPM-V on a Qwen-MoE text backbone (model_type qwen3_5_moe_text): 40 layers × 256 experts top-8 + 1 shared (sigmoid shared_expert_gate), expert d_ff 512, every layer MoE (no dense first layer). Uploaded Oct 6 2026 with no README, no model card, no LICENSE and no benchmarks — license is undeclared (all-rights-reserved by default) as of the Oct 7 check; treat accordingly until a card lands. Config declares 1 MTP layer but the released index contains no MTP tensors. Computed params reproduce the 35.21B safetensors index within 2%; active ≈3.1B incl. embeddings (A3B). 256K context, 248K vocab, untied embeddings.",
"sources": [
"https://huggingface.co/openbmb/MiniCPM-V-4.7-35B-A3B",
"https://huggingface.co/openbmb/MiniCPM-V-4.7-35B-A3B/raw/main/config.json",
"https://huggingface.co/openbmb/MiniCPM-V-4.7-35B-A3B/raw/main/model.safetensors.index.json",
"https://www.orcarouter.ai/blog/minicpm-v-4-7-shipped-quietly"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 30,
"type": "linear",
"sub": "gated linear"
},
{
"name": "Full GQA",
"n": 10,
"type": "GQA",
"sub": "16/2 · RoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (30 layers)",
"p": {
"d": 2048,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 2048 → 8192 · in_proj_z → 4096",
"projSub": "split projections · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 4096 → 2048",
"cacheline": "no KV cache on linear layers — state 32 × 128 × 128 ≈ 0.52 M el (fp32) + conv state 8192 × 4 per layer"
},
"notes": [
"same Qwen3.5 Gated DeltaNet module as qwen3-5-397b-a17b (32 V / 16 K heads, dh 128)"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (10 layers — every 4th)",
"p": {
"d": 2048,
"nq": 16,
"nkv": 2,
"dh": 256,
"rope": "iMRoPE 64/256",
"qknorm": "QK-norm / head",
"gate": "σ(gate) per head",
"cache": "1,024 el/token/layer × 10 full-attention layers"
},
"notes": [
"attn_output_gate doubles q_proj (2048 → 8192)",
"partial_rotary_factor 0.25 — only 64 of 256 head dims rotated"
]
}
]
},
{
"id": "kandinsky-6-0-pro",
"name": "Kandinsky 6.0 Video Pro",
"org": "Kandinsky Lab",
"family": "Kandinsky",
"released": "2026-09",
"license": "MIT",
"modality": "video-gen",
"decoder_type": "DiT (video diffusion transformer)",
"params_total_B": 29,
"params_active_B": 29,
"n_layers": 60,
"d_model": 4096,
"d_ff": 16384,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "Dual-stream CrossDiT: 60 paired blocks, each holding a video-stream sub-block (4096-d, 32 heads × 128, FFN 16384) and an audio-stream sub-block (2048-d, 16 heads × 128, FFN 7168), joined by blockwise bidirectional cross-attention (va: video queries attend audio keys/values; av: audio queries attend video) with gated cross-attention residuals (cross_gates). Self-attention is full bidirectional (FlashAttention; sparse NABLA in the SR stage). Q/K are RMS-normalised per head; adaLN-Zero modulation (time_dim 1024) drives scale/shift/gate on every sub-layer. Video tokens carry 3D RoPE with head-dim split (32,48,48) over (t,h,w) and frame index normalised by fps/24; audio tokens carry 1D RoPE (ca_rope). Patchify (1,2,2) over Hunyuan-Video VAE latents. 2 text-refiner blocks per stream condition on Qwen2.5-VL-7B-Instruct hidden states (3584) plus pooled CLIP ViT-L/14 (768).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "3D RoPE (video) + 1D RoPE (audio)",
"activation": "GELU",
"tie_embeddings": false,
"vision": null,
"notes": "Kandinsky Lab's flagship synchronized text/image-to-audio-video model: generates 5-second clips with lip-synced 44 kHz audio in one diffusion pass (T2AV + I2AV), upscaled to Full-HD 1920×1080 by a separate text-free 1.41B SR-DiT (32 blocks, 1792-d, K-VAE 64-ch latent space, NABLA sparse attention). Tech report (arXiv 2610.05608, Oct 4 2026) splits the 29B as 19B video stream + 5B audio stream + 5B cross-attention; the ungated Pro-pretrain transformer safetensors header measures 30.14B tensors incl. fp32 modulation/norm params (claimed/computed 0.96). Training: audio stream pretrained from scratch, then continuous joint pretraining preserving unimodal fidelity, SFT (model-soup merged), OmniNFT-adapted RL, and two-stage π-Flow + Sim-LADD distillation (few-step distill checkpoints). Sister model Lite (3B: 32 blocks, video 1792-d 28 heads × 64, audio 896-d, measured 3.18B) shares the architecture. Final Pro checkpoint is gated on HF; pretrain/distill checkpoints and all configs are open. MIT, with diffusers/vLLM-omni/SGLang/ComfyUI integrations.",
"sources": [
"https://arxiv.org/abs/2610.05608",
"https://huggingface.co/kandinskylab/Kandinsky-6.0-Pro-5s-Diffusers",
"https://huggingface.co/kandinskylab/Kandinsky-6.0-Pro-pretrain-5s-Diffusers/raw/main/transformer/config.json",
"https://kandinskylab.ai/models/video/"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Video-stream self-attention (×60 blocks)",
"p": {
"d": 4096,
"nq": 32,
"nkv": 32,
"dh": 128,
"nocache": true,
"rope": "3D RoPE (32,48,48) t,h,w · fps/24 frame index",
"qknorm": "per-head QK-RMSNorm",
"cache": "none — full bidirectional attention over video tokens, recomputed every denoising step"
},
"notes": [
"video_dec_block: self-attn + text cross-attn + FFN 16384 (GELU) per block",
"adaLN-Zero: timestep 1024 → 6×4096 mod vectors per stream",
"text cond. = Qwen2.5-VL-7B (3584) + pooled CLIP ViT-L/14 (768) via 2 refiner blocks",
"patchify (1,2,2) over Hunyuan-Video VAE latents (16 ch, 8× spatial / 4× temporal)"
]
},
{
"kind": "gqa",
"title": "Audio-stream self-attention (×60 blocks)",
"p": {
"d": 2048,
"nq": 16,
"nkv": 16,
"dh": 128,
"nocache": true,
"rope": "1D RoPE (ca_rope) · temporal position",
"qknorm": "per-head QK-RMSNorm",
"cache": "none — bidirectional attention over MMAudio-VAE latents (44 kHz, 40 ch)"
},
"notes": [
"audio_dec_block mirrors the video block at half width (FFN 7168)",
"blockwise bidirectional cross-attn: va (video→audio QK) + av (audio→video QK), gated",
"cross-attn layers are 5B of the 29B total — the audio–video sync mechanism",
"output: vocoder renders 40-dim audio latents to 44 kHz waveform (MMAudioVocoder)"
]
}
]
},
{
"id": "youtu-parsing-omni",
"name": "Youtu-Parsing-Omni",
"org": "Tencent",
"family": "Youtu",
"released": "2026-10",
"license": "Youtu-Parsing License (custom; not for use within the EU)",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 5,
"params_active_B": 5,
"n_layers": 40,
"d_model": 2560,
"d_ff": 9728,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 8,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "40-layer decoder uses Multi-head Latent Attention (MLA): q_lora_rank 1536 up-projects to 32 heads × (qk_nope 128 + qk_rope 64 = 192); K/V are compressed to a single 512-d latent (kv_lora_rank 512) plus a 64-d shared k_R (MQA-style, so the KV cache is head-count independent), v_head_dim 128. RoPE θ 1.6M with rope_interleave over the 64 rotary dims. Dense SwiGLU FFN (intermediate 9728), pre-norm RMSNorm, 1M-token context, tied embeddings. The separate 28-layer omni encoder runs full bidirectional GQA attention (16 q / 8 kv heads, head_dim 128, SwiGLU 3072) with video group-attention and 4 audio-visual fusion layers (indices 12,13,26,27).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 133632,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": {
"encoder": "Youtu-Omni-Encoder (28L/1024d, unified image+audio+video)",
"encoder_params_B": 0.48,
"fusion": "adapter",
"notes": "A single 28-layer bidirectional Transformer (1024-d, 16 heads × 128, GQA 8 KV, SwiGLU FFN 3072) initialized from a pre-trained text LM, replacing the usual two separately-pretrained vision + audio towers. Thin modality-specific stems map inputs to tokens (vision: 16×16 patch-embed over RGB; audio: 3-layer conv2d stem over 128-bin log-mel + linear proj), a shared (t,h,w) positional encoding packs an arbitrary mix of images / audio chunks / video frames, and 4 fusion layers open a new attention window at each audio-to-frame boundary so a frame attends to co-temporal sound. Modality-specific mergers (2×2 spatial merge → 2560-d) and projectors feed tokens to the LLM decoder. audio_config is null — audio is handled inside the omni encoder."
},
"notes": "Tencent Youtu Lab's compact 5B omni-modal parser: one model that reads documents, natural images, charts/flowcharts, geometry figures, audio and audio-visual video into a single structured OmniSchema JSON envelope (layout elements, text/LaTeX/OTSL tables/Mermaid flowcharts, bounding boxes, timestamps, ASR, acoustic events, captions). The architecture pairs a novel unified Youtu-Omni-Encoder (one 28-layer bidirectional Transformer initialized from a text LM, so almost all perception parameters are shared across modalities, with audio-visual alignment computed inside perception via fusion layers) with a 40-layer MLA text decoder (2560-d, DeepSeek-style latent KV compression, 1M context). Post-training uses OmniSchema-Aware On-Policy Distillation (OSAD): the student samples its own parses, a frozen reference-seeing copy scores each token as content (Jensen-Shannon) or structure (forward-KL at higher temperature), and LoRA adapters are merged each round so the student becomes the next teacher. SOTA on OmniDocBench v1.6 (96.96 Overall) and best open-weight model on OmniParsingBench (75.08 Avg., second only to Gemini-3-Pro). Measured 5.33B params on disk (BF16: 4.51B decoder + 0.48B omni encoder + 0.34B lm_head) vs the official 5B claim. Custom Youtu-Parsing license (not intended for use within the EU); technical report, vLLM plugin and inference examples released Oct 2026.",
"sources": [
"https://github.com/TencentCloudADP/youtu-parsing/tree/main/youtu_parsing_omni",
"https://huggingface.co/tencent/Youtu-Parsing-Omni",
"https://huggingface.co/tencent/Youtu-Parsing-Omni/raw/main/config.json",
"https://huggingface.co/tencent/Youtu-Parsing-Omni/raw/main/README.md"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "mla",
"title": "Multi-head Latent Attention (MLA) decoder module (×40)",
"p": {
"d": 2560,
"nh": 32,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"cache": "c_KV 512 + k_R 64 = 576 el/token/layer — head-count independent; × 40 layers ≈ 45 KB/token bf16 → ~14× smaller than full-head MHA"
},
"notes": [
"RMSNorm on both latents (c_Q 1536, c_KV 512) — k_R not normed",
"k_R shared by all 32 heads (MQA-style)",
"rope_interleave: rotary dims interleaved; θ 1.6M, 1M context",
"tied embeddings (lm_head shares embed_tokens)"
]
},
{
"kind": "gqa",
"title": "Omni encoder bidirectional GQA (×28)",
"p": {
"d": 1024,
"nq": 16,
"nkv": 8,
"dh": 128,
"nocache": true,
"rope": "(t,h,w) pos enc θ 10K",
"qknorm": "per-head QK-RMSNorm"
},
"notes": [
"one shared trunk for image patches + log-mel audio + video — initialized from a text LM",
"frames and audio chunks share one temporal coordinate (t,h,w); audio takes h = w = 0",
"4 fusion layers (12, 13, 26, 27) open a window at each audio-to-frame boundary",
"video group attention; 2×2 spatial merger → 2560-d into the decoder"
]
}
]
},
{
"id": "iris-3b",
"name": "Iris-3B",
"org": "SperidLabs",
"family": "Iris",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 3,
"params_active_B": 3,
"n_layers": 24,
"d_model": 2560,
"d_ff": 6826,
"d_ff_moe": null,
"n_heads": 20,
"n_kv_heads": 5,
"head_dim": 128,
"attention": "MMDiT",
"attention_detail": "Dual-level pixel-space DiT with NO VAE. Patch stage = 24 blocks over 16×16 RGB pixel patches (in_channels 3): the first 8 are dual-stream MMDiT blocks (separate image/text weights fused by joint attention) and the remaining 16 are single-stream blocks (text+image concatenated, shared weights). All blocks use grouped-query attention (20 query heads / 5 KV heads, head_dim 128) with a sigmoid content gate (gated_attention), sandwich RMSNorm (pre- and post-norm on each branch), per-head QK-RMSNorm, and SwiGLU FFN (intermediate 6826). 2D RoPE on image tokens (θ 10000, scale 16) + 1D RoPE/absolute position on text. A shared adaLN-Zero modulation core (rank 64) drives scale/shift/gate per stream. Pixel stage = a 4-block PiTBlock refinement head (16-d pixel tokens, 1280-d attention, 10 heads) that turns each patch back into pixels. Text conditioning: frozen Qwen3-VL-4B-Instruct via a 12-layer layerwise adapter (lap_blocks2) + 2-block refiner → 2560-d, 300 tokens. Rectified-flow velocity prediction, 1000 train timesteps.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "RMSNorm (sandwich)",
"norm_placement": "pre",
"pos_encoding": "2D RoPE (image) + 1D RoPE (text)",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "SperidLabs' Iris-3B is the gallery's first pixel-space image generator: it skips the lossy VAE/latent entirely — the diffusion transformer operates directly on 16×16 RGB pixel patches (in_channels 3) and predicts pixel-space velocities via rectified flow, so nothing is lost to a texture-biased latent. Dual-level design: a 24-block patch-stage transformer (8 dual-stream MMDiT + 16 single-stream blocks, 2560-d, GQA 20/5, sigmoid-gated attention, sandwich RMSNorm) followed by a shallow 4-block pixel-refinement head (PiTBlock, 16-d pixel tokens) that paints every output pixel. Text conditioning comes from a frozen Qwen3-VL-4B-Instruct through a 12-layer layerwise adapter + refiner. Trained from scratch on a 256→512→1024 px curriculum (665K steps total). The same backbone, fine-tuned with no architectural change, also does monocular depth estimation and image restoration/super-resolution (both ship in the repo, run in a single forward pass with an empty prompt). The accompanying paper (arXiv 2610.09450) also converts a pretrained latent model (FLUX.2 Klein 4B) to pixel space and reports no significant downstream advantage for the pixel-space prior, but releases the full training/conversion/fine-tuning recipe. Measured 2.99B params (FP32 EMA checkpoint, 11.95 GB) vs the claimed 3B. Apache-2.0.",
"sources": [
"https://arxiv.org/abs/2610.09450",
"https://huggingface.co/speridlabs/iris-3b",
"https://huggingface.co/speridlabs/iris-3b/raw/main/config.yaml",
"https://github.com/speridlabs/iris-3b"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Dual-stream MMDiT joint attention (×8)",
"p": {
"d": 2560,
"nq": 20,
"nkv": 5,
"dh": 128,
"nocache": true,
"rope": "2D RoPE (img, θ 10K, scale 16) · 1D RoPE + abs pos (txt)",
"qknorm": "per-head QK-RMSNorm",
"gate": "sigmoid content gate per stream"
},
"notes": [
"separate img/text weights (q 2560→2560, k/v 2560→640 GQA) fused only in the joint attention op",
"6 adaLN mods per stream — shared weight core + per-block bias (shared_bias)",
"sandwich RMSNorm: pre- and post-norm on attention and MLP branches",
"pixel space: tokens are 16×16×3 RGB patches — no VAE latent anywhere"
]
},
{
"kind": "gqa",
"title": "Single-stream block attention (×16)",
"p": {
"d": 2560,
"nq": 20,
"nkv": 5,
"dh": 128,
"nocache": true,
"rope": "2D RoPE (img) · 1D RoPE (txt)",
"qknorm": "per-head QK-RMSNorm",
"gate": "sigmoid content gate"
},
"notes": [
"text+image tokens concatenated — one shared weight set: attention, SwiGLU 6826, norms, adaLN",
"follows the 8 dual-stream blocks; text stream kept through the final block (final_block_text: keep)"
]
}
]
},
{
"id": "lfm2-5-24b-a2b",
"name": "LFM2.5-24B-A2B",
"org": "Liquid AI",
"family": "LFM",
"released": "2026-10",
"license": "LFM Open License v1.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 24.0,
"params_active_B": 2.45,
"n_layers": 40,
"d_model": 2048,
"d_ff": 11776,
"d_ff_moe": 1536,
"n_heads": 32,
"n_kv_heads": 8,
"head_dim": 64,
"attention": "hybrid",
"attention_detail": "Liquid AI's LFM2 hybrid backbone — 30 double-gated short-convolution blocks (depthwise causal conv1d, kernel 3 = conv_L_cache, in_proj 2048→6144 split into B/C/x with h=B⊙x gating, out_proj 2048→2048, operator_norm RMSNorm; no KV cache — fixed conv state) interleaved every 4th layer with 10 full-attention GQA layers (32 Q / 8 KV heads, head_dim 64, per-head q_layernorm + k_layernorm RMSNorm, RoPE θ 1e7). Full-attention at layer indices 2,6,10,…,38.",
"n_experts": 64,
"active_experts": 4,
"shared_experts": 0,
"vocab_size": 128000,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": null,
"notes": "Largest and final model in Liquid AI's LFM2.5 family (230M→24B-A2B), a 24B-total / 2.45B-active reasoning MoE built for fast on-device agents (184 tok/s on Apple M5 Max). Keeps the LFM2-24B-A2B architecture but grows context 32K→131K and doubles vocab 65K→128K via in-place tokenizer expansion for better non-Latin tokenization. Hybrid token mixing: 30 short-conv blocks (no attention) + 10 GQA layers every 4th; every layer except the first 2 (dense SwiGLU, d_ff 11776) is a 64-expert top-4 MoE (expert d_ff 1536) with aux-loss-free expert_bias routing and norm_topk_prob. Tied embeddings (no separate lm_head). Trained on ~36T tokens (33T pre + 2T mid @32K + 300B long-ctx @131K), always-thinks reasoning (<think> tag), agentic RL inside OpenClaw / Hermes Agent / Pi / OpenCode harnesses. safetensors index total_size 47.94 GB / 2 = 23.97B, reproducing the 24B claim to 1.00.",
"sources": [
"https://www.liquid.ai/blog/lfm2-5-24b-a2b",
"https://huggingface.co/LiquidAI/LFM2.5-24B-A2B",
"https://huggingface.co/LiquidAI/LFM2.5-24B-A2B/raw/main/config.json",
"https://huggingface.co/LiquidAI/LFM2.5-24B-A2B/raw/main/model.safetensors.index.json",
"https://github.com/huggingface/transformers/blob/main/src/transformers/models/lfm2_moe/modeling_lfm2_moe.py"
],
"confidence": "verified",
"dense_first_layers": 2,
"attention_split": {
"parts": [
{
"name": "Short Conv",
"n": 30,
"type": "linear",
"sub": "gated · conv k3"
},
{
"name": "GQA",
"n": 10,
"type": "GQA",
"sub": "32/8 · RoPE"
}
],
"pattern": "ccfcccfcccfcccfcccfcccfcccfcccfcccfcccfc",
"pattern_map": {
"c": "linear",
"f": "GQA"
}
}
},
{
"id": "ling-3-1-flash",
"name": "Ling-3.1-flash",
"org": "InclusionAI",
"family": "Ling",
"released": "2026-10",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 560,
"params_active_B": 25,
"n_layers": 72,
"d_model": 4096,
"d_ff": 10240,
"d_ff_moe": 1280,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "7:1 hybrid-linear — 63 KDA (Kimi-style Delta Attention) linear layers interleaved with 9 gated-MLA full-attention layers, one MLA every 8th layer (indices 7/15/.../71, verified from the FP8 modules_to_not_convert g_proj list + safetensors weight map). KDA: 64 heads × 128, depthwise causal conv k=4 on q/k/v, per-channel decay f_proj 4096→8192 with per-head A_log + dt_bias, safe gate bounded by kda_lower_bound −5, full-rank sigmoid output gate g_proj 4096→8192, o_norm RMSNorm(128); no RoPE — position comes from the recurrence. Gated MLA: q_a_proj 4096→1536 latent + q_a_layernorm, q_b_proj → 64×192 (128 nope + 64 rope), kv_a_proj_with_mqa → 512-d latent + 64-d shared rope key, kv_b_proj → 64×256 (128 nope-k + 128 v), head-wise sigmoid output gate (gated_attention_proj_granularity_type: head_wise); partial RoPE factor 0.5 on the 64-d slot, rope_theta 6e6, rope_interleave.",
"n_experts": 512,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 157184,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial RoPE (MLA layers only)",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Ant Group InclusionAI's upgraded native hybrid reasoning flagship of the Ling-3.0-flash line (HF weights landed Oct 14, repo created Oct 13): 560B total / 25B active per token, 1M-token context window claimed (native max_position_embeddings 262144, like Ling-3.0-flash-VL's 1M claim over a 131K native window — extended context runs via the official SGLang/vLLM recipes). Ultra-sparse 512-expert MoE (top-8 + 1 shared, expert d_ff 1280; sigmoid scoring with aux-loss-free expert_bias, 8 groups / top-4 group-limited, routed_scaling 2.5, normalized top-k, fp32 router); first 4 layers dense (d_ff 10240). SwiGLU clamped to limit 10 on the last 7 expert layers / last 8 shared-expert layers (expert_swiglu_limit_list, linear_silu). Shipped in FP8 (e4m3, 128×128 block-wise, dynamic activation quant; index total_size 573.75 GB ≈ 560B params × 1 byte — embeddings, lm_head, router gate, KDA b_proj and MLA g_proj kept BF16/F32). Carries one MTP (NEXTN) speculative-decoding layer (num_nextn_predict_layers 1; index layer 72 with enorm/hnorm/eh_proj). Day-0 SGLang + vLLM support, MIT license. Param self-consistency: computed 560.1B vs claimed 560B (ratio 1.00).",
"sources": [
"https://huggingface.co/inclusionAI/Ling-3.1-flash",
"https://huggingface.co/inclusionAI/Ling-3.1-flash/raw/main/README.md",
"https://huggingface.co/inclusionAI/Ling-3.1-flash/raw/main/config.json",
"https://huggingface.co/inclusionAI/Ling-3.1-flash/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 4,
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 63,
"type": "linear",
"sub": "delta rule · conv k4 · gated"
},
{
"name": "Gated MLA",
"n": 9,
"type": "MLA",
"sub": "latent KV 512 · RoPE"
}
],
"pattern": "kkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkm",
"pattern_map": {
"k": "linear",
"m": "MLA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — Kimi Delta Attention (63 layers)",
"p": {
"d": 4096,
"kh": 64,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "q / k / v projections 4096 → 8192",
"projSub": "β: b_proj → 64 · decay: f_proj → 8192 (no LoRA)",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← Diag(e^g)·S + β·k⊗(v − (Diag(e^g)S)ᵀk)",
"decayName": "per-channel decay Diag(e^g)",
"decaySub": "g = −5·σ(·) ∈ (−5, 0)",
"beta": "β = σ(b) per head ∈ (0,1)",
"out": "o = Sᵀq → RMSNorm(128) ⊗ σ(g_proj h)",
"outSub": "full-rank gate → o_proj 8192 → 4096",
"cacheline": "no KV cache — recurrent state 64 × 128 × 128 ≈ 1.05 M el + 3 conv states (8192 × 4) per layer"
},
"notes": [
"same KDA kernel family as Kimi K3 / Ling-3.0-flash-VL (per-channel diagonal decay, kda_safe_gate)",
"no_kda_lora: f_proj / g_proj run directly from the 4096-d hidden state (8192 = 64×128)",
"q,k L2-normalized in kernel · position comes from the recurrence — no RoPE on KDA layers"
]
},
{
"kind": "mla",
"title": "Gated MLA + partial RoPE (9 layers — every 8th)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": false,
"gate": "σ(g_proj h) per head",
"cache": "576 el/token × 9 MLA layers ≈ 10 KB/token — only these layers cache anything"
},
"notes": [
"q_a_proj 4096 → 1536 latent + q_a_layernorm; q_b_proj expands to 64 × 192 (128 nope + 64 rope)",
"kv_a_proj_with_mqa → one 512-d MQA latent + 64-d shared rope key; kv_b_proj → 64 × 256",
"partial RoPE factor 0.5 (64 of 128 q/k dims), rope_theta 6e6, rope_interleave",
"head-wise sigmoid output gate before dense 8192 → 4096"
]
}
],
"attn_bullets": [
"native hybrid reasoning model — 1M-token context claimed over a 262K native window (official SGLang/vLLM recipes)",
"512 experts top-8 + 1 shared (sigmoid + aux-loss-free expert_bias, 8 groups / top-4, routed_scaling 2.5); 4 dense head layers (d_ff 10240)",
"ships 1 MTP (NEXTN) speculative layer — a full gated-MLA + MoE block (layer 72 in the index, enorm/hnorm/eh_proj fusion); SGLang --speculative-algorithm NEXTN, vLLM mtp ×3",
"SwiGLU clamped (limit 10) on the last 7 expert layers / last 8 shared-expert layers",
"FP8 e4m3 block-quantized release (128×128 weights, dynamic activations); router, embeddings, gates stay BF16/F32"
]
},
{
"id": "step-5-preview",
"name": "Step 5 Preview",
"org": "StepFun",
"family": "Step",
"released": "2026-10",
"license": "StepFun Model License 1.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 600,
"params_active_B": 27,
"n_layers": 92,
"d_model": 4096,
"d_ff": 13824,
"d_ff_moe": 1536,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 192,
"attention": "hybrid",
"attention_detail": "3:1 sliding/full hybrid — 69 sliding-window GQA layers (window 512, 64 Q heads / 4 KV groups = 4 KV heads, head_dim 192, RoPE θ 10K, full rotary factor 1.0) interleaved with 23 sparse full-attention layers (one every 4th layer, indices 3/7/11/…/91, RoPE θ 10M, partial rotary factor 1/3, YaRN scaling applied to full-attention layers only). The 23 full layers each carry a lightweight DSA-style sparse indexer (sparse_config: proxy_dim 256, 16 indexer Q heads / 1 K head with RMSNorm-Q + LayerNorm-K, indexer RoPE dim 32, ssmax softmax variant with per-head learned scale, csa_block_compress with region_block_size 8, top-k 512 tokens) that selects the attended span while the full KV cache is retained. All 92 layers use head-wise sigmoid output gating (use_head_wise_attn_gate, g_proj 4096→64) plus per-head QK RMSNorm (q_norm/k_norm) and fp32 residual connections.",
"n_experts": 352,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 128896,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Step perception encoder (47L/1536d)",
"encoder_params_B": 1.96,
"fusion": "adapter",
"notes": "47-layer CLIP-style perception encoder (width 1536, 16 heads, quick_gelu MLP 8960, LayerScale γ on both sublayers, no CLS token, no LN-post), patch 14 over 728×728 with a 2704-slot learned positional embedding; a single vit_large_projector (6144→4096) merges the 2×2 patch neighbourhood selected by understand_projector_stride 2 into decoder space. Measured 1.956B params from the dedicated model-vit-00001 shard. Text + image input, text output."
},
"notes": "StepFun's flagship agentic model: 600B total / 27B active sparse MoE with a 1M-token context window, announced Sep 20 2026 behind an API and opened as weights on Oct 15 (this BF16 repo, plus an FP8 sibling; both were gated 401 for weeks — the BF16 config went readable Oct 15). 92 transformer layers = 88 MoE layers (indices 3–90: 352 routed experts top-8 + 1 shared expert, expert d_ff 1536, SwiGLU clamped to limit 7 on every layer, fp32 router gate with learned per-expert router_bias, routed expert-weight normalization) plus 4 dense layers (0, 1, 2 and the final layer 91, d_ff 13824). Attention is a 3:1 sliding/full hybrid where only the 23 full-attention layers carry the top-512 sparse indexer — a DSA-style token-selection scheme (Step's own 'sparse_gqa' implementation) rather than DeepSeek's MLA-based DSA. Three MTP (multi-token-prediction) speculative-decoding heads (num_nextn_predict_layers 3, layers 92–94, each with enorm/hnorm/eh_proj and a shared output head) ship in the same checkpoint. Serving: vLLM/SGLang with --spec-method mtp --spec-tokens 3, reasoning + tool-call parsers; day-0 MegaMoE expert-parallel backend on B300. Apache-2.0-style StepFun Model License 1.0. Param self-consistency: computed 604.4B vs claimed 600B (ratio 0.99); the BF16 safetensors index total_size of 1208.7 GB independently measures 604.3B params.",
"sources": [
"https://www.stepfun.com/step-5-preview",
"https://huggingface.co/stepfun-ai/Step-5-Preview-BF16",
"https://huggingface.co/stepfun-ai/Step-5-Preview-BF16/raw/main/README.md",
"https://huggingface.co/stepfun-ai/Step-5-Preview-BF16/raw/main/config.json",
"https://huggingface.co/stepfun-ai/Step-5-Preview-BF16/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 69,
"type": "sliding",
"sub": "window 512"
},
{
"name": "Sparse Full",
"n": 23,
"type": "global",
"sub": "indexer top-512"
}
],
"pattern": "sssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssfsssf",
"pattern_map": {
"s": "sliding",
"f": "global"
}
}
},
{
"id": "dory-1-0-4b",
"name": "Nemotron Labs Dory 1.0 4B",
"org": "NVIDIA",
"family": "Nemotron",
"released": "2026-10",
"license": "OpenMDW-1.1",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 4,
"params_active_B": 4,
"n_layers": 36,
"d_model": 2560,
"d_ff": 7168,
"d_ff_moe": null,
"n_heads": 16,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 sliding/full hybrid over 36 blocks — 27 sliding-window GQA blocks (window 1024, RoPE θ 10K, full rotary) interleaved with 9 full-attention blocks (every 4th block, indices 3/7/11/…/35, RoPE θ 10M). GQA 16 Q heads / 4 KV heads, head_dim 256. Every attention block carries a gated output projection (mixer.g_proj 2560→4096 with per-head s_gate) and nGPT-style learned scale vectors (sqk on QK, s_gate on the output gate). No layer-norm weights exist anywhere in the checkpoint: Dory is a normalized-GPT (nGPT) — residuals are L2-normalized and each sub-layer update is scaled by a learned eigen learning-rate vector (attn_alpha / mlp_alpha, ngpt_alpha_init 0.05).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 131072,
"context_length": 262144,
"norm": "nGPT L2 (no LayerNorm)",
"norm_placement": "pre",
"pos_encoding": "RoPE (dual θ)",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "NVIDIA's first looped (latent-recurrent) open LLM, released Oct 16 2026. The 36 unique blocks split into 8 Input + 20 Recurrent + 8 Output blocks (config n_input_layers/n_recurrent_layers/n_output_layers count 16/40/16 alternating attention+MLP sub-layers — num_hidden_layers 72 enumerates sub-layers, not blocks). The shared Recurrent stack is re-applied n_recurrent_loops=2 times with the input reinjected at every loop, trading compute-per-token for accuracy with no retraining ('elastic inference': one checkpoint serves multiple compute budgets); last-loop KV caching means looping adds no KV-cache overhead. Built on a normalized-GPT (nGPT) backbone and pre-trained natively in NVFP4 before continuing in BF16; ships in BF16/MXFP8/NVFP4/Q5_K_M. Measured 3.975B params from the BF16 safetensors header (embeddings + lm_head untied, 36 gated attention blocks with g_proj + 36 SwiGLU blocks with situ-style suv_gate/suv_up scale vectors). Distinct from Nemotron 3.5 Super VL (deferred Oct 16): Dory's uniform attention+MLP block pairs map cleanly to the atlas schema. Computed 3.6B vs claimed 4B (ratio 1.11).",
"sources": [
"https://developer.nvidia.com/nemotron",
"https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16",
"https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16/raw/main/README.md",
"https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16/raw/main/config.json",
"https://openmdw.ai/license/1-1/"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 27,
"type": "sliding",
"sub": "win 1024"
},
{
"name": "Full",
"n": 9,
"type": "global",
"sub": "RoPE 10M"
}
],
"pattern": "sssfsssfsssfsssfsssfsssfsssfsssfsssf",
"pattern_map": {
"s": "sliding",
"f": "global"
}
}
},
{
"id": "hy-memory-30b-a3b",
"name": "Hy-Memory-30B-A3B",
"org": "Tencent Hunyuan",
"family": "Hunyuan",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 30,
"params_active_B": 3,
"n_layers": 48,
"d_model": 2048,
"d_ff": 6912,
"d_ff_moe": 768,
"n_heads": 32,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Uniform GQA on all 48 layers — 32 Q heads / 4 KV heads, head_dim 128 (q_proj 2048→4096, k/v_proj 2048→512, o_proj 4096→2048), per-head QK RMSNorm (qk_norm true, q_norm/k_norm tensors), RoPE θ 11,158,840, no sliding window. fp32 LM head (enable_lm_head_fp32).",
"n_experts": 128,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 120832,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Tencent Hunyuan's specialized long-term-memory writer model (hy_v3 architecture, the Hunyuan Hy3 family): it replaces the general-purpose LLM inside external-memory frameworks (Mem0, MemOS, Hy-Memory, and zero-shot EverMemOS), deciding what to retain and how new evidence updates the persistent memory bank. Trained in two stages — Memory On-Policy Distillation (OPD) then Attributed Memory RL with chunk-level credit assignment; beats Claude Opus 5 and DeepSeek V4.1 Flash on the cross-harness macro average (55.49). 48 layers: layer 0 dense (d_ff 6912) + 47 sparse MoE layers with 128 narrow routed experts top-8 + 1 shared expert; expert tensors measure 768-d SwiGLU intermediates (gate/up [768,2048], down [2048,768]) — config's moe_intermediate_size 1536 is the fused gate+up size, expert_hidden_dim 768 is the true intermediate. Sigmoid router with learned expert_bias (aux-loss-free), route_norm, router_scaling_factor 2.826, fp32 MoE combine. Safetensors index measures 30.06B @BF16 vs claimed 30B (~3B active); computed 30.07B (ratio 1.00). num_nextn_predict_layers 0 (no MTP, unlike parent Hy3). Apache-2.0.",
"sources": [
"https://arxiv.org/abs/2610.22196",
"https://github.com/Tencent-Hunyuan/Hy-Memory",
"https://huggingface.co/tencent/Hy-Memory-30B-A3B",
"https://huggingface.co/tencent/Hy-Memory-30B-A3B/raw/main/config.json",
"https://huggingface.co/tencent/Hy-Memory-30B-A3B/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 1
},
{
"id": "moss-image",
"name": "MOSS-Image",
"org": "OpenMOSS",
"family": "MOSS",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 5,
"params_active_B": 5,
"n_layers": 42,
"d_model": 3072,
"d_ff": 8192,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 24,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "42 single-stream joint-attention DiT blocks over concatenated image-latent + text tokens (24 heads × 128, bias-free q/k/v/o, per-head QK RMSNorm). One SHARED adaLN modulation (shared_block_modulation: a single Linear 3072→6×3072 produces shift/scale/gate for attention and FFN on every block) plus a 2-way video_head_modulation on the final RMSNorm. FFN uses SiTU-GLU: ffn_up_gate (3072→2×8192) split into hidden+gate, activated as 4·tanh(gate/4)·sigmoid(gate) · 25·tanh(hidden/25). RoPE over 4 token coordinates (r, f, h, w): image tokens carry centered (h,w) positions with f=text_length, text tokens ride the f axis; 16 frequency bands per head, base 10000. A 2-block text refiner (_TextProjection: 4096→3072 + 2 self-attention _TextBlocks with their own situ-FFN) processes text tokens inside the DiT before concatenation.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "2D+text RoPE (4-coord)",
"activation": "SiTU-GLU",
"tie_embeddings": false,
"vision": null,
"notes": "Fudan OpenMOSS's open text-to-image model (Base + SFT checkpoints, weights and code released Oct 16 2026, Apache-2.0), trained on heterogeneous non-NVIDIA GPU platforms. Flow-matching rectified-flow DiT (5.08B measured from the transformer safetensors index @BF16, '5B backbone') over FLUX.2 VAE latents (AutoencoderKLFlux2 small decoder, 128 latent channels, 16× downsample, FP32 VAE). Text conditioning: frozen Qwen3.5 hybrid encoder (8.39B measured — 32 layers, 24 GatedDeltaNet linear + 8 full attention, 4096-d) fed through chat template with thinking enabled, up to 4K-token prompts. Distinctives: layout control (bbox placement of text/visual elements), strong in-image text rendering, and cheap guidance — the negative CFG branch skips DiT block 22 by default (uncond_skip_layers) with optional SkipLayerGuidance. Scheduler: flow-matching Euler, shift 5, nearest-grid sigma snapping. The same backbone powers MOSS-Image-SFT (finetune, no arch change).",
"sources": [
"https://github.com/OpenMOSS/MOSS-Image/blob/main/paper/MOSS_Image_Technical_Report.pdf",
"https://openmoss.github.io/MOSS-Image/",
"https://huggingface.co/OpenMOSS-Team/MOSS-Image-Base",
"https://huggingface.co/OpenMOSS-Team/MOSS-Image-Base/raw/main/transformer/config.json",
"https://huggingface.co/OpenMOSS-Team/MOSS-Image-Base/raw/main/pipeline_moss_image.py"
],
"confidence": "verified"
},
{
"id": "beam-1-0-501b-a23b",
"name": "Beam 1.0",
"org": "Reflection",
"family": "Beam",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 501.3,
"params_active_B": 23.4,
"n_layers": 52,
"d_model": 5120,
"d_ff": 20480,
"d_ff_moe": 2560,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "52 gated-GQA layers (48 query heads / 8 KV heads, head_dim 128 — attention width 6144 > d_model 5120) in a 43+9 sliding/full interleave: 43 sliding-window layers (window 512) use RoPE θ 10K, while the 9 full-context layers (every 6th layer at indices 5, 11, … 47 plus the final layer 51) carry NO positional encoding — instead each query is multiplied by a slowly growing scaler (1 + (pos+1)/2048)^0.1 ('scalable-softmax query scaling') that keeps softmax precision as context lengthens. Per-head QK RMSNorm (q_norm/k_norm) before attention; a learned sigmoid output gate computed from the layer input scales every channel of every head before the output projection (gate_proj 5120→6144 + per-head gate_bias, confirmed from tensor shapes).",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 151936,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "First open-weight model from Reflection, the new US lab (announced Oct 5, weights + HF blog Oct 16, Apache-2.0 with a Rust-based 'Mirror' harness): 501.3B total / 23.4B active sparse MoE for coding and long-horizon agentic work. 52 layers = 3 dense SwiGLU (d_ff 20480) + 49 MoE layers of 256 routed experts (d_ff 2560, ~39M each — experts hold 98.4% of parameters), DeepSeek-V3-style group-limited sigmoid routing (8 groups × 32, top-4 groups by summed top-2 scores, top-8 experts inside them, normalized weights × routed_scaling_factor 2.5) with NO shared expert. Most distinctive feature is the residual stream: counting the embedding as step 1, each sublayer output is added with weight 1/√k while the stream is rescaled by √((k−1)/k) — squares sum to 1, so the stream stays at constant scale and after all 104 additions every sublayer carries equal weight; final logits pass an FP32 tanh softcap at ±30, with FP32 fixed for router, SwiGLU product, norms, RoPE, query scaling and softcap. Pretrained on 23.8T tokens; RL ran 4 weeks on 10,500 GB300s (>100M rollouts). Harmony-XML-style grammar tokenizer (analysis/final channels, rfl:parameter tool-call XML, preserve_thinking reasoning across turns) + DFlash2 speculative drafter; BF16/FP8/NVFP4 checkpoints (~1 TB BF16). Param self-consistency: computed 499.6B vs claimed 501.3B (ratio 1.00); the BF16 safetensors index total_size of 1002.66 GB independently measures 501.33B.",
"sources": [
"https://huggingface.co/blog/reflection-beam",
"https://www.reflection.ai/blog/introducing-beam",
"https://huggingface.co/reflection/Beam-1.0-501B-A23B",
"https://huggingface.co/reflection/Beam-1.0-501B-A23B/raw/main/config.json",
"https://huggingface.co/reflection/Beam-1.0-501B-A23B/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 43,
"type": "sliding",
"sub": "win 512 · RoPE"
},
{
"name": "Full NoPE",
"n": 9,
"type": "global",
"sub": "ssmax q-scale"
}
],
"pattern": "sssssgsssssgsssssgsssssgsssssgsssssgsssssgsssssgsssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
}
},
{
"id": "xiaomi-lens-0",
"name": "Xiaomi-Lens-0",
"org": "Xiaomi",
"family": "Lens",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 4.62,
"params_active_B": 4.62,
"n_layers": 32,
"d_model": 2560,
"d_ff": 9216,
"d_ff_moe": null,
"n_heads": 16,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid on a Qwen3.5-4B backbone — 24 Gated DeltaNet linear-attention layers (16 QK / 32 V heads, head_dim 128, depthwise conv k=4, per-head decay via learned A_log + dt_bias) + 8 gated full-attention layers every 4th (GQA 16 Q / 4 KV, head_dim 256, attn_output_gate doubles q_proj to 8192, QK RMSNorm per head, partial rotary 0.25, interleaved MRoPE sections 11/11/10, theta 1e7).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 248078,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "Interleaved-MRoPE (partial 0.25)",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": {
"encoder": "ViT (24 layers, hidden 1024, 16 heads, patch 16)",
"encoder_params_B": 0.33,
"fusion": "adapter",
"notes": "Native image+video input (temporal_patch 2, GELU-tanh ViT, d_ff 4096, learned pos-embed 2304); 2x2 spatial merge + MLP (4096->4096->2560) into the decoder. Its per-patch features are ALSO fed to the mask decoder — patch features + LLM mask-token states are combined without any extra segmentation encoder."
},
"notes": "Xiaomi's 4B grounded-reasoning MLLM (tech report arXiv 2610.23279, weights Oct 19 2026): built on Qwen3.5-4B, it adds a lightweight pixel-mask decoder so the LM itself predicts segmentation masks. Every generated <|mask|> token's hidden state is a visual latent; the decoder (patch_proj 1024->2560 on vision features, channel_reduce 2560->256, one patch self-attention block, mask_embed 2560->2560->32, conv upscaler 32->128->256) turns it into a mask, so mask supervision reaches the shared backbone and the model can interleave reasoning with region latents ('think with visual latents'). Grounded chain-of-thought traces supervise visited regions. Outputs <bbox>[x1,y1,x2,y2]</bbox><mask><|mask|></mask> with 0-1000-normalized coordinates; +5.6 avg points over Qwen3.5 across all eight RefCOCO/+/g splits and best-in-class segmentation cIoU. Measured 4.62B from the BF16 safetensors index (LM 4.21B + ViT/merger 0.33B + mask decoder 0.084B); tied embeddings; Apache-2.0 (base Qwen3.5-4B Apache-2.0, mods (c) Xiaomi).",
"sources": [
"https://arxiv.org/abs/2610.23279",
"https://seerray-lab.github.io/Xiaomi-Lens-0/",
"https://huggingface.co/SeerRay-Lab/Xiaomi-Lens-0",
"https://huggingface.co/SeerRay-Lab/Xiaomi-Lens-0/raw/main/config.json",
"https://huggingface.co/SeerRay-Lab/Xiaomi-Lens-0/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 24,
"type": "linear",
"sub": "gated linear"
},
{
"name": "Full GQA",
"n": 8,
"type": "GQA",
"sub": "16/4 · iMRoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (24 layers)",
"p": {
"d": 2560,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 2560 → 8192 · in_proj_z → 4096",
"projSub": "split projections · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 4096 → 2560",
"cacheline": "no KV cache on linear layers — state 32 × 128 × 128 ≈ 0.52 M el (fp32) + conv state 8192 × 4 per layer"
},
"notes": [
"same Qwen3.5 Gated DeltaNet module as qwen3-5-397b-a17b (32 V / 16 K heads, dh 128)",
"dense FFN every layer (d_ff 9216) — no MoE"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (8 layers — every 4th)",
"p": {
"d": 2560,
"nq": 16,
"nkv": 4,
"dh": 256,
"rope": "iMRoPE 64/256",
"qknorm": "QK-norm / head",
"gate": "σ(gate) per head",
"cache": "2,048 el/token/layer × 8 full-attention layers"
},
"notes": [
"attn_output_gate doubles q_proj (2560 → 8192)",
"partial_rotary_factor 0.25 — only 64 of 256 head dims rotated",
"mask-token states from these layers feed the pixel-mask decoder"
]
}
]
},
{
"id": "muse-spark-open-816b-a42b",
"name": "Muse Spark Open 816B-A42B",
"org": "Meta",
"family": "Muse",
"released": "2026-10",
"license": "Muse Model License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 816,
"params_active_B": 42,
"n_layers": 62,
"d_model": 8192,
"d_ff": null,
"d_ff_moe": 4096,
"moe_latent_dim": 4096,
"n_heads": 128,
"n_kv_heads": 16,
"head_dim": 64,
"attention": "hybrid",
"attention_detail": "62 gated-GQA layers (128 query heads / 16 KV heads, head_dim 64 — 8192-wide attention) in a 46+16 sliding/full interleave: 46 sliding-window layers (window 2048) carry RoPE θ 500,000, while the 16 full-context layers (every 4th layer at indices 1, 5, 9, … 61 — confirmed by layer_rope_theta = 0 at exactly those indices) get NO positional encoding, so long-range attention stays position-free. Gated attention: a learned sigmoid output gate computed from the layer input (gate_proj 8192→8192, tensor-verified) scales every head before the output projection, with QK-norm enabled and a fixed qk_scale_factor 5.473 on the QK logits; the attention output is scaled by output_multiplier 0.1768 (= 1/√32). Both sublayers are residually gated — post_attention_residual_gate and post_feedforward_residual_gate are per-channel learned gates at sigmoid temperature 0.3. Final logits pass an FP32 tanh softcap at ±20 (final_logit_softcapping).",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 202048,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Perception Encoder (50L/1536d) + audio tower",
"encoder_params_B": 1.8,
"fusion": "adapter",
"notes": "Natively multimodal (text + image + video + audio in, text out). Vision: 50-layer, 1536-dim / 16-head perception encoder, 14×14 patch, sparse attention with factor 4 (every 4th layer plus the last are full attention — 37 window + 13 full, tensor-verified), LayerNorm + GELU MLP 8960, learned absolute (1024-slot table) + 2D RoPE positions, then a 2×2-merge adapter (fc1 6144→4096, fc2 4096→4096) and vision_projection 4096→8192 into decoder space; measured 1.85B, matching the card's 1.8B. Audio: 4-stage conv/patch-embedding tower (hidden sizes 256/512/1024/2048, depths 2 each, patch sizes 16/6/5/4, kernel 7) projecting 2048→8192."
},
"notes": "Meta Superintelligence Labs' flagship open-weights release (Oct 15 2026): 816B total / 42B active sparse MoE for coding and long-horizon agentic work, natively multimodal over text, image, video and audio with a 1M-token context. All 62 layers are sparse — 256 routed experts, top-8, NO shared expert — and the experts do not run at d_model width: pre_expert_proj 8192→4096 compresses the residual stream into a 4096-dim expert latent (moe_hidden_size), each expert is a SwiGLU MLP with a fused gate_up [2×4096, 4096] plus down [4096, 4096], and post_expert_proj 4096→8192 expands back, with pre/post expert RMSNorms around the block — a LatentMoE-style bottleneck that keeps routing and projection cheap relative to the expert stack. Routing is DeepSeek-V3-style aux-loss-free: sigmoid gate + a per-expert e_score_correction_bias (FP32) with routed_scaling_factor 1.0. The residual stream is gated rather than plain-summed (two learned per-channel gates per layer at temperature 0.3). Norm stack is pre + post (input_layernorm, pre_feedforward_layernorm, post_feedforward_layernorm; weight-only, rms_norm_eps 1e-5 / post_norm_eps 1e-8). Verification: huggingface.co/meta-models has been gated-manual (config 401) since the Oct 15 release, so specs were read from the ModelScope copy of the same official repo — config.json, Meta's own model card (Meta Platforms copyright, Muse Model License, benchmark table), the 65-shard safetensors index and per-tensor shapes — and cross-checked against three independent mirrors (unsloth NVFP4, mlx-community 4bit, RadixArk) whose configs are field-identical apart from their quantization_config. Param self-consistency: computed 811.5B from the architecture fields vs the claimed 816B (ratio 1.01), and the index total_size of 1644.33 GB independently measures 822.17B @BF16 (ratio 0.99 to claimed) once the un-modelled attention gates, expert projections, router biases and both encoders are added.",
"sources": [
"https://dev.meta.ai/resources/blog/build-with-muse-spark-open",
"https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B",
"https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B/raw/main/config.json",
"https://modelscope.cn/models/meta-models/Muse-Spark-Open-816B-A42B/resolve/master/config.json",
"https://modelscope.cn/models/meta-models/Muse-Spark-Open-816B-A42B/resolve/master/README.md",
"https://modelscope.cn/models/meta-models/Muse-Spark-Open-816B-A42B/resolve/master/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 46,
"type": "sliding",
"sub": "win 2048 · RoPE θ500K"
},
{
"name": "Full NoPE",
"n": 16,
"type": "global",
"sub": "θ=0 · no positions"
}
],
"pattern": "sgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
}
},
{
"id": "recursive-flint",
"name": "Recursive Flint",
"org": "Recursive",
"family": "Flint",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 39.8,
"params_active_B": 2.5,
"n_layers": 49,
"d_model": 2048,
"d_ff": 6144,
"d_ff_moe": 512,
"dense_first_layers": 2,
"n_heads": 32,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "GQA (32 query / 4 KV heads, head_dim 128) in a 35+14 sliding/full interleave read from layer_types: 35 sliding-window layers (window 513 = current token + 512 preceding) carry RoPE θ 10,000, while the 14 full-context layers get NO positional encoding — no_rope_layer_indices matches exactly those 14 indices (tensor-verified, includes the 2 dense layers 0-1). Per-head QK RMSNorm (q_norm/k_norm [128]) and a learnable softmax (softmax_type: learnable) that adds a learned per-head sink logit (softmax_offset [32]) in the denominator of every attention layer.",
"n_experts": 256,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 150144,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Recursive's coding-agent MoE (Oct 21 2026, Apache-2.0): 39.8B total / ~2.5B active (convention includes the output head; body alone ~2.2B), trained from scratch for codebase investigation, bug fixing and multi-turn tool use (Terminal-Bench 2.1 54.9%, SWE-bench Pro v2 89.7%, SWE-bench Verified 74.2%). 49 layers = 2 dense (d_ff 6144, mlp_only_layers [0,1]) + 47 MoE layers of 256 routed experts top-6 (d_ff 512 each) plus one always-on shared expert at double width (shared_expert_intermediate_size 1024, gate/up [1024,2048] tensor-verified); sigmoid router with normalized top-k (norm_topk_prob) and a small aux loss (5e-4). Full-attention layers drop RoPE entirely (NoPE) while every layer's softmax carries a learned per-head sink. Measured 39.79B from the 15-shard BF16 safetensors index (ratio 1.00 to claimed). BF16 checkpoint plus an SGLang serving kit; NVFP4/int4 quant siblings released separately.",
"sources": [
"https://www.recursive.com/updates/introducing-recursive-flint",
"https://huggingface.co/RecursiveSI/flint",
"https://huggingface.co/RecursiveSI/flint/raw/main/README.md",
"https://huggingface.co/RecursiveSI/flint/raw/main/config.json",
"https://huggingface.co/RecursiveSI/flint/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 35,
"type": "sliding",
"sub": "win 513 · RoPE θ10K"
},
{
"name": "Full NoPE",
"n": 14,
"type": "global",
"sub": "no positions"
}
],
"pattern": "ggsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "35:14 sliding / full-NoPE attention with learned sinks",
"p": {
"variants": [
{
"n": 35,
"name": "sliding 513",
"type": "sliding",
"span": "win",
"frac": 0.25,
"spanLabel": "window 513 = current + 512",
"sub1": "GQA 32Q / 4KV × 128 · per-head QK-norm",
"sub2": "RoPE θ 10K"
},
{
"n": 14,
"name": "full · NoPE",
"type": "global",
"span": "full",
"spanLabel": "full 262,144",
"sub1": "no positional encoding (no_rope_layer_indices)",
"sub2": "incl. the 2 dense layers 0–1"
}
],
"common": [
"learnable softmax: a learned per-head sink logit (softmax_offset [32]) joins the denominator of every layer",
"2 dense layers first (d_ff 6144) · 47 MoE layers: 256 experts top-6 (d_ff 512) + 1 shared expert at double width (1024)",
"sigmoid router · normalized top-k (norm_topk_prob) · aux loss 5e-4"
],
"sink": true,
"cache": "full layers: unbounded KV cache · sliding layers capped at 513 tokens"
}
}
]
},
{
"id": "raon-1-mini",
"name": "Raon-1 mini (preview)",
"org": "KRAFTON",
"family": "Raon",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 28.8,
"params_active_B": 4.3,
"n_layers": 25,
"d_model": 2560,
"d_ff": 12032,
"d_ff_moe": 1088,
"dense_first_layers": 1,
"n_heads": 40,
"n_kv_heads": 40,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "25 layers = 18 Raon Delta Attention (RDA) linear layers + 7 gated-MLA full-attention layers (1-based indices 4, 8, 12, 16, 20, 24, 25 from rda_config.mla_layers). RDA decouples the erase and write gates of Kimi Delta Attention: 40 heads × head_dim 128, q/k conv1d kernel 4, low-rank decay projection f_a 2560→128 → f_b →5120, learned per-head A_log decay + dt_bias, full-rank output gate g_proj →5120 (lower bound −5), per-head o_norm. Gated MLA (mla_use_output_gate): q_lora 576 → 40 heads × 192 QK (128 nope + 64 rope slot) / 128 V, kv_lora 512. No positional encoding anywhere — NoPE (mla_use_nope true, rope_parameters null). Only the 7 MLA layers keep a KV cache (~8 KiB/token BF16); RDA layers run on a fixed-size state.",
"n_experts": 128,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 259840,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "NoPE",
"activation": "SiTU-GLU",
"tie_embeddings": false,
"vision": null,
"notes": "KRAFTON AI's from-scratch Korean/English agentic MoE (preview release Oct 21 2026, Apache-2.0): 28.8B total / 4.3B active. Two named innovations: Raon Delta Attention (RDA) decouples KDA's erase and write gates for better long-context recall, and Raon-mHC is a cheaper 4-stream manifold-constrained hyper-connection residual (per-sublayer phi_pre/post [4,10240] static+dynamic maps plus a 9-row z-mix, tensor-verified) that drops DeepSeek mHC's Sinkhorn projection to speed up training. 128 routed experts top-6 + 1 shared (d_ff 1088, gate/up [1088,2560] tensor-verified), first layer dense (d_ff 12032), sigmoid router with e_score_correction_bias and renormalization. SiTU-GLU activation (situ β 4.0, linear β 25). Release is MXFP8-quantized (weight_block [1,32]): routed experts F8_E4M3 while attention, dense/shared MLPs, router and embeddings stay BF16 — measured 25.67B FP8 + 3.11B BF16 ≈ 28.8B claimed (ratio 1.00). Native 262K context; a DFlash2 draft sibling ships for speculative decoding. Preview: specs may change before the final model.",
"sources": [
"https://huggingface.co/KRAFTON/Raon-1-mini-preview",
"https://huggingface.co/KRAFTON/Raon-1-mini-preview/raw/main/README.md",
"https://huggingface.co/KRAFTON/Raon-1-mini-preview/raw/main/config.json",
"https://huggingface.co/KRAFTON/Raon-1-mini-preview/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "RDA",
"n": 18,
"type": "linear",
"sub": "delta rule · conv k4"
},
{
"name": "Gated MLA",
"n": 7,
"type": "MLA",
"sub": "latent KV · NoPE"
}
],
"pattern": "kkkmkkkmkkkmkkkmkkkmkkkmm",
"pattern_map": {
"k": "linear",
"m": "MLA"
}
},
"residual": {
"kind": "mhc",
"note": "Raon-mHC: 4-stream Helmert-chart residuals, no Sinkhorn"
},
"attn_modules": [
{
"kind": "deltanet",
"title": "RDA — Raon Delta Attention (18 layers)",
"p": {
"d": 2560,
"kh": 40,
"vh": 40,
"dh": 128,
"conv": 4,
"proj": "q / k / v projections 2560 → 5120",
"projSub": "β: b_proj → 40 · write δ: rda_w_proj → 40 · decay: f_a 2560→128 → f_b →5120",
"qsub": "L2 norm ×128⁻½",
"vsub": "40 × 128",
"update": "S ← e^{log α}·S + σ(β)·k⊗(v·r − Sᵀk)",
"decayName": "decay α + write δ",
"decaySub": "A_log / dt_bias learned",
"out": "o = Sᵀq → RMSNorm ⊗ σ(gate)",
"outSub": "g_proj → 5120 → o_proj (gate lower bound −5)",
"cacheline": "fixed-size fp32 state 40 × 128 × 128 — no KV cache on RDA layers"
},
"notes": [
"RDA decouples KDA's erase and write gates: erase σ(β), write σ(β+δ) — realised as an fp32 value rescale σ(β+δ)/σ(β)",
"V-first delta rule with fp32 recurrent state; depthwise causal conv k=4 + SiLU on q/k/v before the recurrence",
"per-channel log-decay from a 128-d bottleneck (f_a 2560→128 → f_b →5120) with learned A_log / dt_bias"
]
},
{
"kind": "mla",
"title": "Gated MLA — NoPE (7 layers)",
"p": {
"d": 2560,
"nh": 40,
"qlora": 576,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": true,
"gate": "σ(g_proj) head-wise output gate",
"cache": "KV cache: (512 + 64) latent el/token × 7 layers ≈ 8 KiB/token BF16 — the only cached layers"
},
"notes": [
"q_a 2560 → 576 latent (RMSNorm) → q_b → 40 heads × 192 (128 nope + 64 shared unrotated)",
"kv fused MQA → 512 latent + one shared 64-d key channel expanded over heads; scores scaled 1/√192",
"the 64 'rope' channels are never rotated — the model has no positional encoding at all (NoPE)"
]
}
],
"attn_bullets": [
"Raon-mHC residual: static Helmert chart B=(I+11ᵀ/n)/2 + input-dynamic E=QZQᵀ clamped by ρ=max(0,−E/B); H_res=(1−γ)I+γΦ, γ=σ(η); per-site phi_pre/post [4,10240] + 9-row z-mix, tensor-verified",
"preview release (Oct 21 2026) — specs may change before the final model; Apache-2.0",
"MXFP8-quantized release (weight_block [1,32]): routed experts F8_E4M3 + U8 scales; attention, dense/shared MLPs, router and embeddings stay BF16",
"128 experts top-6 + 1 shared (d_ff 1088) · first layer dense (d_ff 12032) · sigmoid router with e_score_correction_bias + renormalize",
"SiTU-GLU FFN (situ β 4.0, linear β 25); DFlash2 draft sibling for speculative decoding"
]
},
{
"id": "minimax-m3-1-flash",
"name": "MiniMax-M3.1-Flash",
"org": "MiniMax",
"family": "MiniMax",
"released": "2026-10",
"license": "MiniMax Community",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 428,
"params_active_B": 23,
"n_layers": 60,
"d_model": 6144,
"d_ff": 12288,
"d_ff_moe": 3072,
"dense_first_layers": 3,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "sparse",
"attention_detail": "MiniMax Sparse Attention (MSA, arXiv 2606.13392) on ALL 60 layers — M3.1 replaces M3's first-3 dense full-attention warmup layers with sparse attention (sparse_disable_index_value all 1s, sparse_attention_freq sum 60): 128-token blocks, top-16 block selection per query, 4 index heads × dim 128, max-pooled block scores, init + local blocks force-included. GQA 64 query / 4 KV heads, head_dim 128, per-head QK-norm, partial RoPE (rotary_dim 64 of 128, θ 10M — doubled from M3's 5M). M3's 7 MTP modules are gone; a separate DSpark speculative-decoding draft head ships in dspark/.",
"n_experts": 128,
"active_experts": 4,
"shared_experts": 1,
"vocab_size": 200064,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "CLIP-style ViT (hidden 1280, 32 layers)",
"encoder_params_B": 0.6,
"fusion": "adapter",
"notes": "Native multimodal (text + image + video in, text out). 32-layer 1280-dim/16-head CLIP-style ViT, patch 14, image_size 672 (M3 used 2016), 3D RoPE (θ 10K), GELU MLP 5120, then 2×2 spatial patch-merge (temporal patch 2) into a 6144-dim projector."
},
"notes": "The open weights MiniMax promised for Oct 23 landed Oct 23 2026 (API since Oct 19): ~428B total / 23B activated native-multimodal MoE aimed at coding, agentic workflows, computer use and cybersecurity (OSWorld V2 61.7, CyberGym 82.2, DeepSWE v1.1 73.7%). The text stack matches tracked MiniMax-M3 (60 layers, 6144-wide, 128 experts top-4 + 1 shared at d_ff 3072, first 3 layers dense at d_ff 12288, sigmoid routing with expert bias and ×2.0 routed scaling, SwiGLU-OAI α 1.702 clamped ±7, Gemma-style norm, 1M context, untied embeddings); the deltas are MSA on every layer (no dense warmup), rope_theta 5M→10M, DSpark replacing MTP, and MXFP8 quantization-aware training — routed experts ship MXFP8-packed (weight_packed U8 at 2 values/byte + F8_E4M3 weight scales, weight_block [1,32]; MoE gates stay FP32-biased BF16) with attention paths quantization-trained too. Measured from the 48-shard index: 206.9B packed bytes ≈ 413.8B params + 3.3B BF16 ≈ 417B vs claimed ~428B (0.97); computed from architecture fields 426B (ratio 1.00). Includes a dspark/ draft-head checkpoint for speculative decoding.",
"sources": [
"https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash",
"https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash/raw/main/README.md",
"https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash/raw/main/config.json",
"https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash/resolve/main/model.safetensors.index.json",
"https://arxiv.org/abs/2606.13392"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "msa",
"title": "MSA — MiniMax Sparse Attention (all 60 layers)",
"p": {
"d": 6144,
"nq": 64,
"nkv": 4,
"dh": 128,
"iheads": 4,
"idim": 128,
"block": 128,
"topk": 16,
"budget": 2048,
"group": 16,
"qsub": "per-head QK-norm · partial RoPE 64/128 · θ 10M",
"cache": "full KV cache retained (1,024 el/token/layer, all 60 layers) + 128-el idx keys — MSA cuts compute, not memory"
},
"notes": [
"4 index-query heads map 1:1 onto the 4 GQA groups · 16 Q heads per group share one block selection",
"init + local blocks always force-included · max-pooled fp32 block scores, no softmax on the index",
"M3.1 runs MSA on ALL 60 layers — M3's 3-layer dense full-attention warm-up is gone (sparse_disable_index_value all 1s)",
"DSpark draft head (dspark/) replaces M3's 7 MTP modules for speculative decoding"
]
}
]
},
{
"id": "hy-nomas",
"name": "Hunyuan Hy-Nomas",
"org": "Tencent Hunyuan",
"family": "Hunyuan",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "video-gen",
"decoder_type": "DiT (video diffusion transformer)",
"params_total_B": 8.6,
"params_active_B": 8.6,
"n_layers": 54,
"d_model": 2048,
"d_ff": 8192,
"d_ff_moe": null,
"n_heads": 16,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MMDiT",
"attention_detail": "54 double-stream MMDiT blocks (0 single-stream): text and video streams hold separate Q/K/V/O projections (2048→2048 + bias each, per-head QK-RMSNorm at d_h 128) and meet in a segment-wise causal joint attention over [text; video] tokens with 3D RoPE (t/h/w dims 16/56/56, θ 256) and a persistent KV cache carrying all previously generated segments; each stream then runs its own GELU(tanh) MLP (2048→8192→2048) under per-stream SiLU-modulated adaLN (Linear 2048→6×2048 shift/scale/gate). Every block adds camera cross-attention (extrinsics_attn: normalized 4×4 extrinsic matrices grouped over 4 frames → 64-d inputs → learned pose embeddings → video queries attend camera K/V after the video MLP, per-chunk aligned to latent frames) and keyboard-action conditioning modules (keyboard_embed MLP 64→128→128, keyboard_attn_kv 128→2048, img_attn_q 2048→1024, proj_keyboard 1024→2048; 242M params across the 54 blocks). Text path: frozen Qwen2.5-VL-7B-Instruct LM hidden states (3584-d) → input embedder + 2-block individual token refiner (self-attn QKV 2048→6144, adaLN, MLP 8192) → 2048-d; video path: patch-embed conv over 32-ch DCAE-V latents (patch 1×1×1). Output head predicts flow velocity on the video stream only; Euler ODE sampling, 8 distilled denoising steps, 720×1280 @ 24 fps.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "3D RoPE",
"activation": "GELU",
"tie_embeddings": false,
"vision": null,
"notes": "Tencent Hunyuan's open interactive world-generation model (weights + code Oct 23 2026, Apache-2.0): it grows a persistent world one video segment at a time, steered mid-generation by free-form text instructions, camera trajectories, and keyboard actions. Generation is segment-autoregressive diffusion — each segment denoises while attending, causally, to a persistent KV cache of all earlier segments (full history by default; the single-RTX-4090 config bounds GPU attention to 18 latent frames with a CPU archive, INT8 DiT + INT8 KV cache + FP8 decoder). Runs on DCAE-V f32t4c32 latents (32 ch, 32× spatial, 4× temporal compression) decoded by a fine-tuned PixelUMM transformer decoder (36 layers, 4096-d, 32 query / 8 KV heads, one decoding step, 10-latent-frame windows with 5-frame overlap; the released encoder+decoder checkpoint measures 7.89B). Distilled DiT measures 8.55B params from its FP32 checkpoint (double_blocks 8.16B + action/camera modules 0.24B + text refiner 0.14B); the non-distilled base autoregressive DiT ships at the same size. A separate Nomas-PE model converts user instructions into structured prompts for the demo. Tech report 'coming soon'; Hy-Nomas-Bench (280 multi-turn interaction / camera / spatial-memory cases) released alongside.",
"sources": [
"https://github.com/Tencent-Hunyuan/Hy-Nomas",
"https://huggingface.co/tencent/Hy-Nomas",
"https://hy-nomas.hy.tencent.com/"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "mmdit",
"title": "Double-stream MMDiT block (×54, segment-autoregressive)",
"p": {
"d": 2048,
"mods": 6,
"cond": "timestep MLP 256→2048 → per-stream SiLU · Linear 2048→6×2048 shift/scale/gate",
"pos": "3D RoPE [16,56,56] θ 256 · segment-wise causal joint attention + persistent KV cache",
"mlpact": "GELU(tanh)",
"cap": "each segment denoises while attending causally to all cached earlier segments — an interactive world grows one segment at a time"
},
"notes": [
"16 heads × 128 · separate text/video Q,K,V,O (2048→2048 +bias) · per-head QK-RMSNorm",
"camera cross-attn in every block: 4×4 extrinsics over 4 frames → 64-d pose embeds → video queries attend camera K/V",
"keyboard-action modules (242M): embed 64→128, attn_kv 128→2048, img_q 2048→1024, proj 1024→2048",
"text cond: frozen Qwen2.5-VL-7B LM states (3584) → 2-block token refiner → 2048 · video: 32-ch DCAE-V latents, patch 1×1×1",
"output head predicts flow velocity on the video stream only · 8 distilled Euler steps · 720×1280 @ 24 fps"
]
}
]
},
{
"id": "fibo-2-0",
"name": "Fibo 2.0",
"org": "BRIA",
"family": "FIBO",
"released": "2026-10",
"license": "CC BY-NC 4.0",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 8.13,
"params_active_B": 8.13,
"n_layers": 44,
"d_model": 3584,
"d_ff": 9536,
"d_ff_moe": null,
"n_heads": 28,
"n_kv_heads": 28,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "44 single-stream DiT blocks (Z-Image block lineage; 28 heads x 128, d 3584) over one packed sequence of [ gist text tokens ; clean context-image latents ; noisy target latents ] with full bidirectional attention. Per block: bias-free fused QKV 3584->10752 + W_O with per-head QK-RMSNorm, then SwiGLU FFN (w1/w3 3584->9536, w2 9536->3584), all under four sandwich RMSNorms (attention_norm1/2, ffn_norm1/2) and SiLU adaLN modulation (Linear 256->4x3584) whose scale/gate pairs are tanh-gated on the residual branches. Per-token timestep modulation separates noisy vs clean tokens (clean gist/context tokens ride t=0, so their modulation is denoising-step independent). 3-axis RoPE (axes dims 32/48/48, theta 256, axes lens 2048/512/512): the noisy image occupies its own plane, gist tokens take the plane before it, and each context image (up to 5 for editing) gets the k-th plane after. Five INJECTION blocks (ids 6, 14, 22, 30, 38) add gated cross-attention (to_q 3584->3584, to_kv 7680->7168, to_out, per-head QK-RMSNorm, tanh gate initialized at 0) reading raw Qwen3-VL layer bundles directly. A 2-block noise_refiner pre-processes the noisy latents before the main stack; a final adaLN + Linear 3584->128 unpatchifies flow-velocity predictions.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "RMSNorm + AdaLN",
"norm_placement": "pre",
"pos_encoding": "3-axis RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "BRIA's 8B flow-matching model (weights Oct 18, announced Oct 20 2026) unifying text-to-image generation and instruction-based editing in one set of weights — ranked #1 open-weights for image editing and #2 for T2I on Artificial Analysis (Oct 20, 2026). Conditioning is the distinctives: prompts are encoded by Qwen3-VL-4B-Instruct and compressed by a 2-layer Perceiver resampler (512 learned latent queries, self-attn + cross-attn over 7680-d encoder states) into 256-512 'gist' tokens — count scales linearly with prompt length (256-2048 tokens, step 64), bounding conditioning cost for 1,000+-word structured VGL (Visual GenAI Language) JSON captions. Separately, six layer-bundles of the text encoder (each = three Qwen3-VL layers concatenated after per-layer unit-RMS normalization: (9,20,31) for the Perceiver; (5,16,27),(7,18,29),(9,20,31),(11,22,33),(13,24,35) for the five injection blocks) feed those blocks' zero-init tanh-gated cross-attention, so deep VLM features reach the DiT directly, not only through the gist bottleneck. Runs in FLUX.2 VAE latent space (32 ch, 2x2 patchify -> 128-d tokens; x_embedder 128->3584). Dev is the CFG base (50 steps, guidance 5.0); Edit Turbo is a same-architecture distillation for 4-step guidance-free editing. Measured 8,127,342,213 params (official gated BF16 shards equal the open Comfy-Org single-file repack 8,226,432,645 minus 99.1M of zero-padding the repack adds by widening FFN 9536->9728). Trained exclusively on BRIA's ~1B licensed-image corpus.",
"sources": [
"https://huggingface.co/briaai/Fibo-2.0-dev",
"https://github.com/huggingface/diffusers/blob/main/src/diffusers/models/transformers/transformer_bria_fibo2.py",
"https://github.com/huggingface/diffusers/blob/main/src/diffusers/pipelines/bria_fibo2/pipeline_bria_fibo2.py",
"https://huggingface.co/Comfy-Org/Fibo-2.0",
"https://arxiv.org/abs/2511.06876"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Single-stream DiT block attention (×44)",
"p": {
"d": 3584,
"nq": 28,
"nkv": 28,
"dh": 128,
"nocache": true,
"rope": "3-axis RoPE 32/48/48 · θ 256 — noisy plane + gist plane + one plane per context image",
"qknorm": "per-head QK-RMSNorm",
"gate": "× tanh(gate) residual (adaLN mod 256→4×3584)"
},
"notes": [
"one packed bidirectional stream: [ 256–512 gist tokens ; clean context-image latents ; noisy target latents ] — editing = clean + noisy planes in one attention",
"per-token timestep modulation: noisy tokens get t, clean gist/context tokens ride t=0 — step-independent conditioning",
"5 INJECTION blocks (6/14/22/30/38) add gated cross-attn (tanh gate, init 0) reading 7680-d Qwen3-VL layer bundles directly",
"Qwen3-VL-4B prompt encoder → 2-layer Perceiver resampler (512 learned queries) → gist tokens; count scales with prompt length (step 64)",
"2-block noise_refiner pre-processes noisy latents before the 44-block stack · FLUX.2 VAE latents, 2×2 patchify → 128-d tokens"
]
}
]
},
{
"id": "flux-3-image-klein",
"name": "FLUX.3 Image Klein",
"org": "Black Forest Labs",
"family": "FLUX.3",
"released": "2026-10",
"license": "FLUX Kommunity License",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 5.6,
"params_active_B": 5.6,
"n_layers": 33,
"d_model": 3072,
"d_ff": 9216,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 24,
"head_dim": 128,
"attention": "MMDiT",
"attention_detail": "33 block stages over three token modes (image, reference-image cond, text): 5 per-mode blocks with SEPARATE weights per mode (15 mode-block weights total) where each mode self-attends alone, then 28 joint single-stream blocks over the concatenated [image; image_cond; text] sequence. Every block computes attention and FFN in parallel from the same modulated input: bias-free q/k/v 3072->3072 (24 heads x 128, per-head QK-RMSNorm run in fp32), bias-free fused mlp_in 3072->18432 (SwiGLU gate+up, inner 9216) + mlp_out 9216->3072; the residual branch is gated by per-mode adaLN (Linear 3072->9216 shift/scale/gate from the SiLU'd timestep embedding). No LayerNorm inside blocks. 4-axis RoPE (t,h,w,l; 32 dims each, theta 10000) over mode-major packed tokens. Flow-map distillation: ref_time_in embeds the timestep each step jumps to and adds it to every mode's modulation (distilled Klein runs 16 guidance-free steps; the undistilled Base runs 50 steps at CFG 3.5 and drops ref_time_in). Text cond: Qwen3-VL-4B-Instruct hidden states from 8 layers (4,8,...,32; 2560-d each) stacked to 20480-d tokens -> txt_in 20480->3072. Image tokens: FLUX.2-style VAE (32-ch z, 8x spatial) + 2x2 patchify = 16x total -> 128-d tokens -> emb_in 128->3072; up to 10 reference images enter through the same path as image_cond. Final layer: adaLN (3072->6144 shift/scale) + Linear 3072->128 unpatchify to flow velocity.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "QK-RMSNorm + AdaLN",
"norm_placement": "pre",
"pos_encoding": "4-axis RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "BFL's 5.6B open-weights FLUX.3 image model (Oct 13 2026, FLUX Kommunity License - non-commercial with a qualifying-user commercial-output exception): one checkpoint for text-to-image, single-reference editing and multi-reference composition over up to 10 reference images, with in-prompt bounding-box layout control (0-1000 grid) and in-image text rendering. Conditioning runs through Qwen3-VL-4B-Instruct (8 stacked layers -> 20480-d tokens), and a separate 9B Qwen3.5 prompt upsampler (flux-3-image-klein-pup) rewrites short requests into the full scene captions the model expects - the reference CLI runs it by default. The distilled checkpoint (the BFL API's model) is a flow-map: ref_time_in embeds each step's jump target, enabling 16 guidance-free steps; Klein Base is the undistilled CFG model for fine-tuning. Official HF repos stay gated (auto) - specs verified from BFL's public reference implementation (src/flux3/dit.py: HIDDEN 3072, HEADS 24, DEPTH 5, DEPTH_SINGLE 28, AXES_DIM 32x4, THETA 10000, IN_CHANNELS text 20480) cross-checked against the diffusers Flux3Transformer2DModel and measured from the open ml-resources BF16 repack: 5,548,681,984 params (distilled) / 5,538,458,368 (Base; difference = ref_time_in 10,223,616) - the analytic block reconstruction matches both to the parameter.",
"sources": [
"https://github.com/black-forest-labs/flux-3-image-klein",
"https://huggingface.co/black-forest-labs/flux-3-image-klein",
"https://github.com/huggingface/diffusers/blob/main/src/diffusers/models/transformers/transformer_flux3.py",
"https://huggingface.co/ml-resources/flux-3-image-klein-comfy"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "mmdit",
"title": "FLUX.3 Klein — mode blocks + joint single stream",
"p": {
"d": 3072,
"mods": 3,
"cond": "timestep MLP 256→3072 · SiLU · Linear →3×3072 shift/scale/gate per mode (+ref_time_in)",
"pos": "4-axis RoPE 32×4 · θ 10000",
"mlpact": "SwiGLU · inner 9216",
"cap": "5 per-mode stages × 3 modes (separate weights each) → 28 joint single-stream blocks — attention ∥ FFN in parallel, gated residual"
},
"notes": [
"text cond: Qwen3-VL-4B-Instruct layers (4,8,…,32) stacked 8×2560 → 20480-d tokens → txt_in 20480→3072",
"image: FLUX.2-style VAE 32-ch z, 8× spatial + 2×2 patchify = 16× → 128-d tokens → emb_in; ≤10 reference images via image_cond",
"distilled = flow map: 16 guidance-free steps (BFL API checkpoint); Base = undistilled CFG 3.5, 50 steps, for fine-tuning"
]
},
{
"kind": "gqa",
"title": "Joint single-stream block attention (×28)",
"p": {
"d": 3072,
"nq": 24,
"nkv": 24,
"dh": 128,
"nocache": true,
"rope": "4-axis RoPE 32/32/32/32 · θ 10000",
"qknorm": "per-head QK-RMSNorm (fp32)",
"gate": "⊗ gate — parallel attn+FFN branches"
}
}
]
},
{
"id": "memt-1-0-flash",
"name": "MemT-1.0-Flash",
"org": "MemTensor",
"family": "MemT",
"released": "2026-10",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 288,
"params_active_B": 17,
"n_layers": 43,
"d_model": 4096,
"d_ff": 2048,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 1,
"head_dim": 512,
"attention": "sparse",
"attention_detail": "DeepSeek-V4-Flash sparse backbone (config-identical: 2 sliding-window-128 warmup layers + 21 CSA + 20 HCA, shared K=V MQA n_kv=1, Lightning Indexer top-512 over 4:1-compressed blocks, q_lora 1024, partial RoPE 64 of 512 head dims, 8 output groups x o_lora 1024) PLUS a Native Memory Block inside the attention of 20 layers (even ids 4-42 - every CSA layer except layer 2): grouped-KV low-rank memory attention with in_proj 4096 -> q(1024) + k(8x512) + v(8x512) + erase/write/forget/gate(4x512) = 11264, q up-projected 1024->32768 (64 memory heads x 512) and L2-normalized, k/v expanded per group (RMSNorm + 4096x512 group_up); the readout o = q'S * 512^-0.5 passes a gated RMSNorm (SiLU output gate, softcap 2.0) and ADDS to the backbone attention output. At each turn/segment end a stable GDN-2 performs token-level memory updates: S <- decay*S + a (v - S'a) with per-head learned decay (exp of softplus forget), sigmoid^0.5 erase and sigmoid write gates, chunk_tokens 2048, tail_policy commit. The persistent state is a constant-size fp32 snapshot per layer (64 x 512 x 512; 336M elements total), savable/resumable as a session file - ~66x less storage than a full-context KV cache at 128K.",
"n_experts": 256,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "MemTensor's (Fudan-NLP-led, 74 authors) memory foundation model - arXiv 2610.26825 'MemT-1.0: Towards Memory-Native Evolution' (Oct 19 2026): persistent, dynamically evolving memory as an intrinsic part of computation, so the model answers from latent memory with the plaintext context cleared. Each Native Memory Block pairs a Local Memory (dynamic multi-channel matrix, the GDN-2 state above) with a Hyper Memory (the trainable q/k/v projections + erase/write/forget/output gates); Mixture-of-Storage (MoS) scales memory capacity. Built on DeepSeek-V4-Flash via deliberate backbone preparation + two-stage training (continued pretraining then post-training) on 34B tokens; 3.61B trainable memory params ship in 2 extra shards on top of the 288B backbone (index total_size 575.96 GB = 287.98B BF16), 17B active, 1M context, first 3 MoE layers hash-routed. Ranks #1 among evaluated parametric-memory methods across 11 memory benchmarks (strong textual-memory/RAG systems still lead on detailed long-history retrieval); demonstrated for experience-guided agentic coding where retrieved procedural experience lives in native memory instead of the context. Sibling MemT-1.0-Nano: Qwen3.6-35B-A3B backbone, 36B/3B active, 451M memory params. MIT (backbone retains its own license).",
"sources": [
"https://arxiv.org/abs/2610.26825",
"https://huggingface.co/MemTensor/MemT-1.0-Flash",
"https://huggingface.co/MemTensor/MemT-1.0-Flash/raw/main/config.json",
"https://github.com/MemTensor/MemT-1.0"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "CSA",
"n": 21,
"type": "CSA",
"sub": "top-512"
},
{
"name": "HCA",
"n": 20,
"type": "HCA",
"sub": "ratio 128"
},
{
"name": "SW",
"n": 2,
"type": "SW",
"sub": "win 128"
}
],
"pattern": "??CHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHC",
"pattern_map": {
"C": "CSA",
"H": "HCA",
"?": "SW"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Native Memory Block — stable GDN-2 (20 layers: even ids 4–42)",
"p": {
"d": 4096,
"proj": "in_proj → q | k | v | b,w,f,g",
"projSub": "4096 → 1024 + 2×(8·512) + 4×512 · grouped-KV low-rank expand",
"kh": 64,
"dh": 512,
"vh": 64,
"qsub": "q_up 1024→512 · L2 norm",
"vsub": "× sigmoid(write)",
"update": "S ← decay·S + aᵀ(v − S·a) — token-level, per turn end",
"decayName": "decay · erase · forget",
"decaySub": "softplus decay · √σ(b) erase",
"out": "o = qᵀS · 512^−½ → gated RMSNorm ⊗ σ(gate)",
"outSub": "softcap 2.0 · ADDED to backbone attention output",
"cacheline": "state: fp32 64×512×512 snapshot per layer — 336M elements total · save/resume as session file · ~66× smaller than full KV cache @128K"
},
"notes": [
"read path runs INSIDE attention every token; write path (GDN-2 update) commits at each turn/segment end (chunk 2048, tail commit)",
"Local Memory = the evolving fp32 matrix state · Hyper Memory = the trainable q/k/v + erase/write/forget/output gates",
"memory layers = every CSA layer except layer 2 · Mixture-of-Storage (MoS) scales native memory capacity",
"3.61B trainable memory params ship in 2 extra shards (memt-0000{1,2}-of-00002) on top of the 288B backbone"
]
}
]
},
{
"id": "lfm3-1-7b",
"name": "LFM3-1.7B",
"org": "Liquid AI",
"family": "LFM",
"released": "2026-10",
"license": "LFM Open License v1.0",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 1.73,
"params_active_B": 1.73,
"n_layers": 24,
"d_model": 2048,
"d_ff": 7680,
"d_ff_moe": null,
"n_heads": 16,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "Liquid AI's LFM3 tri-hybrid backbone — 24 layers mixing three operators from a hardware-in-the-loop architecture search (14 device/backend combos): 13 gated short-convolution blocks (depthwise causal conv1d, kernel 7 = conv_L_cache, up from 3 in LFM2; in_proj 2048→6144 split into B/C/x with h=B⊙x gating; out_proj 2048→2048; no KV cache — fixed conv state), 5 sliding-window attention layers (256-token window, full RoPE θ 1e4), and 6 global attention layers (partial RoPE θ 1e6 — only the highest-frequency half of each 128-dim head is rotated). All attention layers are 16 Q / 4 KV GQA heads with per-head q_norm/k_norm RMSNorm and a head-wise sigmoid output gate (gate_proj 16×2048) that lets each head switch off, suppressing activation outliers for quantization. layer_types order: conv,conv,full,conv,sliding repeating.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 128000,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": null,
"notes": "First release of Liquid AI's LFM3 family (blog Oct 27, 2026) and the shared backbone for six 2B-class models (text, VL, audio, omni, and two decision models). The new tri-hybrid mix — gated short convolutions (over half the layers), 256-token SWA, and global attention with partial RoPE — beats LFM2.5-2.6B with 35% fewer parameters and is ~25% faster per parameter at 8K context on edge devices. Sandwich norm (operator_norm/post_operator_norm + ffn_norm/post_ffn_norm on every block) keeps activations well-scaled; 128K-token vocab shared with LFM2.5-8B-A1B for non-Latin efficiency. Pre-trained on 22T tokens (final 3.5T mid-training extends context to 256K with agentic traces/tool calls); fits in ~1 GB at 4-bit. Measured 1,728,801,536 params from the BF16 safetensors header (README claims 1.73B).",
"sources": [
"https://www.liquid.ai/blog/lfm3",
"https://huggingface.co/LiquidAI/LFM3-1.7B",
"https://huggingface.co/LiquidAI/LFM3-1.7B/raw/main/config.json",
"https://huggingface.co/LiquidAI/LFM3-1.7B/raw/main/README.md",
"https://huggingface.co/LiquidAI/LFM3-1.7B/raw/main/modeling_lfm3.py"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Gated Conv",
"n": 13,
"type": "linear",
"sub": "k7 · gated"
},
{
"name": "SWA",
"n": 5,
"type": "sliding",
"sub": "win 256"
},
{
"name": "Global",
"n": 6,
"type": "global",
"sub": "½-RoPE"
}
],
"pattern": "ccgcscgcscgcscgcscgcscgc",
"pattern_map": {
"c": "linear",
"s": "sliding",
"g": "global"
}
}
},
{
"id": "lfm3-vl-2b",
"name": "LFM3-VL-2B",
"org": "Liquid AI",
"family": "LFM",
"released": "2026-10",
"license": "LFM Open License v1.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 1.92,
"params_active_B": 1.92,
"n_layers": 24,
"d_model": 2048,
"d_ff": 7680,
"d_ff_moe": null,
"n_heads": 16,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "Same LFM3 tri-hybrid language backbone as LFM3-1.7B — 13 gated short convolutions (kernel 7), 5 sliding-window attention (256 window, full RoPE θ 1e4), 6 global attention (partial RoPE θ 1e6, half-rotary) — 16 Q / 4 KV GQA heads with head-wise sigmoid gating and sandwich RMSNorm; text context 128K here (vs 256K for the text model).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 128000,
"context_length": 128000,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": {
"encoder": "LFM3 Vision (14L/1024d tri-hybrid)",
"encoder_params_B": 0.164,
"fusion": "adapter",
"notes": "New in-house flagship vision encoder: 14 layers mixing 8 gated depthwise 2D convolutions with 6 bidirectional attention layers (16 Q / 8 KV heads, 2D axial RoPE θ 1e6), 16×16 patches, d_ff 2560. Native-resolution image and video input (video sampled at 2 fps, temporal patch 2); each 2×2 spatial-merge block of patches becomes one language token via a 25M GELU projector (hidden 4096, downsample factor 2)."
},
"notes": "Vision-language member of the LFM3 family (blog Oct 27, 2026), trained from LFM3-1.7B-Base. Official split: 1.92B total = 1.73B language model + 164M vision encoder + 25M projector (measured 1,918,181,888 from the BF16 safetensors header: language_model 1,728,801,536 + vision_tower 164,206,336 + multi_modal_projector 25,174,016). Targets on-device visual tasks — video QA, documents/charts/app screens, object finding, robot spatial reasoning — and lifts Liquid's 62-benchmark vision average from 57.6 to 71.4 (on par with Gemma 4 12B per Liquid). check_params ratio ~1.17 is expected: the vision tower and projector sit outside the LM-only formula (same convention as MiniCPM-V 4.7 / Xiaomi Lens-0).",
"sources": [
"https://www.liquid.ai/blog/lfm3",
"https://huggingface.co/LiquidAI/LFM3-VL-2B",
"https://huggingface.co/LiquidAI/LFM3-VL-2B/raw/main/config.json",
"https://huggingface.co/LiquidAI/LFM3-VL-2B/raw/main/README.md"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Gated Conv",
"n": 13,
"type": "linear",
"sub": "k7 · gated"
},
{
"name": "SWA",
"n": 5,
"type": "sliding",
"sub": "win 256"
},
{
"name": "Global",
"n": 6,
"type": "global",
"sub": "½-RoPE"
}
],
"pattern": "ccgcscgcscgcscgcscgcscgc",
"pattern_map": {
"c": "linear",
"s": "sliding",
"g": "global"
}
}
},
{
"id": "safin-1-35b-a3b",
"name": "Safin-1 35B-A3B",
"org": "AI45Lab",
"family": "Safin",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 35.63,
"params_active_B": 3,
"n_layers": 40,
"d_model": 2048,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "MARCH (Memory-Anchor Routing across Context History) over Qwen3.5's Gated DeltaNet — 40 layers in the 3:1 hybrid pattern (full_attention_interval 4): 30 MARCH-GDN linear-attention layers + 10 gated full-attention layers (16 Q / 2 KV heads, head_dim 256, partial RoPE 0.25 = 64/256 dims, interleaved mRoPE sections [11,11,10], theta 1e7, per-head q_norm/k_norm, head-wise sigmoid output gate — q_proj 8192 = 16×256×2 emits [query|gate]). GDN layers: 16 key heads × 128 / 32 value heads × 128, short conv kernel 4, in_proj_qkv 8192 + in_proj_z gate 4096 + in_proj_a/b 32 each, out_proj 4096→2048 — PLUS the MARCH addition: a per-layer anchor_q_proj (2048→4096) producing content-conditioned anchor queries, and a shared learned anchor_embedding (1×2048). Recurrent states are checkpointed as state anchors every 512 tokens into a growing memory bank; HSD (history-state-diffusion) global read on layers 10–30 attends top-4 of 32768-token read blocks (chunk 16, q LoRA rank 32, shared_local mode) with a null-read gate and additive mixing.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen3.5 ViT (27L/1152d)",
"encoder_params_B": 0.447,
"fusion": "adapter",
"notes": "Vision tower inherited from the Qwen3.5-35B-A3B conditional-generation backbone (27 blocks, 1152-d, 16 heads, patch 16, spatial merge 2, out_hidden 2048, temporal patch 2; measured 446,571,248 params). Release scope per the card is text inference — image/video token ids and the tower ship, but no multimodal benchmark record is supplied."
},
"notes": "First foundation-model family built on MARCH (arXiv 2608.12435) by AI45Lab (HF org AI45Research), realizing the 'Safety from Within' thesis (arXiv 2609.00092): safety-relevant capabilities live in routed memory states rather than post-hoc alignment. MARCH fixes the classic linear-attention recall failure — instead of one fixed-size recurrent state, it caches cumulative state checkpoints (anchors) every 512 tokens, each tagged with a content-conditioned key; every token issues an anchor query and aggregates over causally available anchors, so memory grows with context while keeping the recurrent compute path. Trained from Qwen3.5-35B-A3B (Intern-S2-derived CPT step 5961 → SFT step 7200, seq len 32768); measured 35,628,326,768 params (BF16 index; lm 34.67B + lm_head 0.51B + visual 0.45B). Config declares mtp_num_hidden_layers 1 but the release ships no MTP tensors. A 4B dense sibling and matched SFT baselines are also public. The Oct 28 2026 'Safin-1.5' refresh keeps the identical 1121-tensor weight set (only hsd_* runtime flags added). CPT corpus provenance is undocumented and no formal benchmark table is supplied — the card says so explicitly.",
"sources": [
"https://arxiv.org/abs/2608.12435",
"https://arxiv.org/abs/2609.00092",
"https://github.com/AI45Lab/Safin-1",
"https://huggingface.co/AI45Research/Safin-1-35B-A3B",
"https://huggingface.co/AI45Research/Safin-1-35B-A3B/raw/main/config.json",
"https://huggingface.co/AI45Research/Safin-1-35B-A3B/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "MARCH GDN",
"n": 30,
"type": "linear",
"sub": "anchors · k4"
},
{
"name": "Gated GQA",
"n": 10,
"type": "GQA",
"sub": "16/2 · ¼-RoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "MARCH Gated DeltaNet (30 layers)",
"p": {
"d": 2048,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 2048 → 8192",
"projSub": "+ z-gate 4096 · a/b 32 each",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "A_log 32 · dt_bias",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 4096 → 2048",
"cacheline": "no KV cache — state 32×128×128 ≈ 524K el + anchor_q_proj 2048→4096 per layer"
},
"notes": [
"MARCH: state anchors cached every 512 tokens → growing memory bank",
"anchor query (learned 1×2048, BOS-init) routes content-wise",
"HSD read on layers 10–30: top-4 of 32K blocks · null gate"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (10 layers — every 4th)",
"p": {
"d": 2048,
"nq": 16,
"nkv": 2,
"dh": 256,
"rope": "partial RoPE 64/256 · mRoPE [11,11,10] θ1e7",
"qknorm": "per-head QK-norm",
"gate": "σ(gate) per head",
"cache": "2 × 2 × 256 = 1,024 el/token/layer — only these 10 layers cache anything"
},
"notes": [
"q_proj emits [query | gate] per head (8192 = 16×256×2)",
"identical geometry to the Qwen3.5-35B-A3B backbone"
]
}
]
},
{
"id": "mistral-large-4-1t-a52b",
"name": "Mistral Large 4",
"org": "Mistral AI",
"family": "Mistral Large",
"released": "2026-10",
"license": "Mistral Ecosystem Open-Weight License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 1000,
"params_active_B": 52,
"n_layers": 72,
"d_model": 6144,
"d_ff": 24576,
"d_ff_moe": 6144,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 128,
"attention": "MLA",
"attention_detail": "MLA + DSA-style indexed sparse attention on all 72 layers: full-rank W_Q 6144→64×(64 nope + 64 rope), fused wkv_a_with_mqa 6144→576 (512 latent + 1 shared rope key, MQA-style), wkv_b 512→64×(64 k_nope + 128 v), W_O 8192→6144. A 32-head × 128-d lightning indexer projects straight from the hidden state (wq_b 6144→4096, wk 6144→128) and selects top-2048 of up to 1M tokens per query; 44 layers own an indexer, 28 reuse the nearest left selection (IndexShare). 3:1 RoPE:NoPE interleave (54 RoPE / 18 NoPE — every 4th layer), YaRN ×2048 (native 512 → 1,048,576), learned per-frequency LeRoPE α (32 bands), per-layer learned SSMax s·log(n)+b logit scaling in attention and indexer, final-logit tanh softcap 30. Cross-layer KV sharing: layers 39,43,…,71 reuse layer 35's latent KV — only 63 layers materialize KV projections. FP8-E4M3 KV cache.",
"n_experts": 128,
"active_experts": 4,
"shared_experts": 1,
"vocab_size": 204800,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Pixtral ViT (30L/2048d)",
"encoder_params_B": 1.64,
"fusion": "adapter",
"notes": "Pixtral-style native-resolution encoder, measured 1,637,107,712 params from safetensors headers: 30 layers, 2048-d, 16 heads × 128, SwiGLU FFN 6144, patch 14 conv (3×14×14), axial RoPE. 2×2 spatial-merge patch merger (8192→2048, 16.8M) + pre-projector RMSNorm + two-matrix vision-language adapter (w_in 2048→6144, w_out 6144→6144, 50.3M). Kept BF16 in the FP8 release."
},
"notes": "Mistral's frontier flagship ('Le Chonk') and the largest Western open-weight release: ~1T total / 52B active including embeddings+output (49B routed active per token; hence the A52B repo name), announced Oct 6 2026 as an API preview with open weights landing Oct 29, trained from scratch on 3,800 NVIDIA Grace Blackwell GPUs in Mistral's European datacenters. Two sparsities stack: MoE (128 routed experts top-4 + 1 always-on shared, softmax router, layer 0 dense d_ff 24576) and DSA-style context sparsity (top-2048 of 1M). Ships FP8 block-quantized (128×128 e4m3, dynamic acts, ue8m0 scales; index total_size 1.06 TB) with BF16 islands (vision tower + adapter, lm_head, wkv_a/wkv_b, indexer wk/weights_proj) and an embedded 2.1B DSpark speculative-decoding head (3 dense-FFN MLA draft layers + 512-d autoregressive head, target_projection 30720→6144 stacking 5 positions); NVFP4 sibling and same-day unsloth/ggml-org GGUFs. One weight set serves instruct + reasoning (effort low/medium/high), 160+ languages, SOTA visual grounding among open weights (AA Coding Agent Index 48%, Intelligence Index v5 26). License is a modified MIT — operating a Model-as-a-Service business requires a separate Mistral commercial license.",
"sources": [
"https://mistral.ai/news/mistral-large-4-oss",
"https://huggingface.co/blog/mistral-large4",
"https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B",
"https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/raw/main/config.json",
"https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/raw/main/params.json",
"https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/resolve/main/consolidated.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "mla",
"title": "MLA — Compressed Latent KV (all 72 layers)",
"p": {
"d": 6144,
"kvlora": 512,
"rope": 64,
"nope": 64,
"nh": 64,
"v": 128,
"qfullsub": "wq 6144 → 8192 direct · FP8",
"cache": "FP8-E4M3 latent KV — 512 + 64 per token per layer; 63 layers own KV, 9 reuse L35"
},
"notes": [
"3:1 RoPE:NoPE interleave — 54 RoPE / 18 NoPE layers",
"LeRoPE: learned per-frequency α across 32 rope bands",
"YaRN ×2048: native 512 → 1,048,576 ctx (θ 1e4)",
"SSMax: learned per-layer s·log(n)+b logit scaling",
"L39,43,…,71 attend L35's KV — 63 layers own wkv",
"final logits tanh-softcapped at 30"
]
},
{
"kind": "dsaidx",
"title": "DSA Lightning Indexer — top-2048 of 1M ctx",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"qlabel": "h (6144)",
"keynorm": "LN",
"note": "FP8-E4M3 wq_b/wk · own ssmax scaling",
"share": {
"total": 72,
"full": 44,
"shared": 28,
"layers": [
0,
1,
2,
3,
4,
5,
6,
7,
8,
9,
10,
11,
12,
13,
14,
15,
16,
19,
20,
23,
24,
27,
28,
31,
32,
35,
36,
39,
40,
43,
44,
47,
48,
51,
52,
55,
56,
59,
60,
63,
64,
67,
68,
71
]
},
"shareLabel": "IndexerShare",
"cache": "indexer k^I (128-d, FP8) cached on the 44 own-indexer layers"
},
"notes": [
"indexer q^I/k^I project from h (6144), not the KV latent",
"first 17 layers own indexer; then 2-shared/2-own alternate",
"biased LN (q_input_norm, k_norm) before ReLU scoring",
"top-2048 mask → MLA attends only selected latents"
]
}
],
"attn_bullets": [
"KV budget: (512 + 64) FP8 bytes/token × 63 own-KV layers ≈ 35 KB/token; indexer keys add ≈5.5 KB across the 44 own-indexer layers",
"Embedded DSpark draft (measured 2.10B): 3 dense-FFN MLA layers + 512-d autoregressive head (joint_proj 7168→1536); target_projection 30720→6144 stacks 5 positions",
"Two sparsities stack: the MoE router picks 4+1 of 128 expert FFNs per token; the DSA indexer picks 2,048 of up to 1M KV positions per query",
"Day-one vLLM / SGLang / transformers / llama.cpp; NVFP4 Blackwell sibling + same-day unsloth & ggml-org GGUFs"
]
},
{
"id": "clover-35b-a3b-preview",
"name": "Clover 35B-A3B Preview",
"org": "DiffuSpace",
"family": "Clover",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 34.66,
"params_active_B": 3,
"n_layers": 40,
"d_model": 2048,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "Block-diffusion rework of the Qwen3.6-35B-A3B hybrid backbone — 40 layers in the 3:1 pattern (full_attention_interval 4): 30 Bidirectional Gated DeltaNet layers + 10 gated full-attention layers (16 Q / 2 KV heads, head_dim 256, partial RoPE ¼ = 64 of 256 dims, θ 1e7, per-head q_norm/k_norm, sigmoid output gate — q_proj 8192 emits [query|gate]). GDN layers: 16 key heads × 128 / 32 value heads × 128, causal conv k4 PLUS a learned right-convolution [8192,1,3] adding 3 future taps inside the noisy block; the causal prefix lives in the compressed recurrent state, whose readout joins the block's bidirectional softmax as one extra information unit, calibrated by 3 learned per-layer scalar banks (bd_softmax history_bias / history_c / logit_scale, width = block size 32). Denoising: LowConfidence — each masked 32-token block resolves positions ≥0.95 confidence in parallel (else the single most-confident position); resolved blocks replay causally into the clean GDN state before committing, so preview never mutates the cache.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 248320,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "First release from DiffuSpace — the HKU-NLP Dream 7B diffusion-LM lineage (2.7M+ cumulative Dream downloads) scaling block diffusion to a 35B-class MoE with thinking mode. Claims best-in-class open diffusion-LM results at release: beats same-size autoregressive Qwen3.6-35B-A3B on six agent benchmarks (SWE-bench Verified 73.6, Terminal-Bench 2.1 51.7, τ³ Overall 65.3; also above LLaDA2.2-flash and Mercury 2.5) while generating faster — 680 tok/s on one GB300 (BF16, batch 1), 515 tok/s on H200 vs 365 for a DFlash2-accelerated Qwen. Derived from Qwen3.6-35B-A3B (Apache-2.0 attribution preserved) with new bidirectional-GDN tensors: 30 right-conv weights [8192,1,3] + 90 block-softmax scalars; measured 34,661,350,848 params from the BF16 index (69,322,701,696 B). MoE routing adds block-level coreset selection: per 32-token block, keep the experts covering 90% of the aggregated top-8 routing mass (inference-time only — weights unchanged). Preview release; official SGLang / llama.cpp backends add self-speculative decoding.",
"sources": [
"https://diffuspace.ai/blog/clover-35b/",
"https://github.com/DiffuSpace/Clover-35B-A3B-Preview",
"https://huggingface.co/Diffuspace/Clover-35B-A3B-Preview",
"https://huggingface.co/Diffuspace/Clover-35B-A3B-Preview/raw/main/config.json",
"https://huggingface.co/Diffuspace/Clover-35B-A3B-Preview/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Bidir GDN",
"n": 30,
"type": "linear",
"sub": "conv k4 · bidir"
},
{
"name": "Gated GQA",
"n": 10,
"type": "GQA",
"sub": "16/2 · ¼-RoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Bidirectional GDN (30 layers)",
"p": {
"d": 2048,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 2048 → 8192",
"projSub": "+ z-gate 4096 · a/b 32 each",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "A_log 32 · dt_bias",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 4096 → 2048",
"cacheline": "clean state = committed causal prefix — block preview never mutates it"
},
"notes": [
"right-conv [8192,1,3]: 3 future taps inside the noisy block",
"history-state readout joins the block's bidirectional softmax",
"3 learned scalar banks/layer calibrate block-size 32",
"resolved blocks replay causally before state commits"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (10 layers — every 4th)",
"p": {
"d": 2048,
"nq": 16,
"nkv": 2,
"dh": 256,
"rope": "partial RoPE ¼ — 64 of 256 · θ1e7",
"qknorm": "per-head q_norm/k_norm",
"gate": "σ(gate) per head",
"cache": "2 × 2 × 256 = 1,024 el/token/layer — only these 10 layers cache"
},
"notes": [
"q_proj emits [query | gate] (8192 = 16×256×2)",
"bidirectional within the 32-token denoising block",
"Qwen3.6-35B-A3B backbone geometry"
]
}
],
"attn_bullets": [
"LowConfidence denoising: positions ≥0.95 confidence fill in parallel per masked 32-token block; else the single most-confident position keeps progress",
"Block coreset MoE: per block, keep the experts covering 90% of the aggregated top-8 routing mass — inference-time selection only, weights unchanged",
"Mask token 151669 seeds each block; thinking mode; official SGLang / llama.cpp backends add self-speculative decoding"
]
},
{
"id": "sensenova-loop-9b-preview",
"name": "SenseNova-Loop 9B (Preview)",
"org": "SenseTime",
"family": "SenseNova",
"released": "2026-10",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 9.7,
"params_active_B": 14.6,
"n_layers": 32,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 16,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "32 distinct decoder layers in a 3:1 hybrid read from layer_types: 24 Qwen3.5-style Gated DeltaNet linear-attention layers (16 q/k heads × 128 + 32 v heads × 128, depthwise causal conv k4, per-v-head β = σ(in_proj_b) write gate and α = e^g decay from in_proj_a + learned A_log/dt_bias, gated output o = norm(qᵀS) ⊙ SiLU(in_proj_z), fp32 recurrent state, no KV cache) interleaved with 8 gated full-attention GQA layers (16 Q / 4 KV heads, head_dim 256, per-head QK RMSNorm, sigmoid output gate doubling q_proj to 8192, interleaved MRoPE on 64 of 256 dims — sections 11/11/10, θ 10M). The middle block [4, 28) is executed twice per forward pass with shared weights (B(B(h)): layers 0–3 → 4–27 → 4–27 → 28–31 = 56 layer executions), and autoregressive cache states are kept independent per loop visit.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "Interleaved-MRoPE (partial 0.25)",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen3.5-VL ViT (27L/1152d)",
"encoder_params_B": 0.46,
"fusion": "adapter",
"notes": "27-layer 1152-dim 16-head qwen3_5_vision tower (GELU-tanh, patch 16, conv3d patchify with temporal patch 2, learned 2304-slot position embeddings); 2×2 spatial-merge adapter (LayerNorm → 4608 → 4608 → 4096) into the decoder. Native image + video input; 256K-token multimodal training with text, images, code and tool trajectories."
},
"notes": "SenseTime's looped-transformer research preview (weights Oct 30 2026, Apache-2.0, tech report TBD): a Qwen3.5-lineage 32-layer multimodal decoder (model_type qwen3_5_text/qwen3_5_vision) whose middle 24 layers run twice per token — 56 layer executions from 32 weight sets — trading compute for depth without duplicating parameters (~9B backbone claimed; ~14.6B inference params = 9.41B stored backbone + the 5.20B looped block re-executed, MTP excluded). The looped section carries two-stream manifold-constrained hyper-connections (mHC): 96 tiny FP32 routers (per-layer mhc_attn + mhc_ffn, [8, 8192] each, 3.1M params total) apply a σ pre-read, a 2σ post-write, and a Sinkhorn-normalized (20 iterations) doubly-stochastic 2×2 stream-mixing matrix — the Sinkhorn variant of DeepSeek-V4's mHC, at 2 streams instead of 4, and the same mechanism KRAFTON's Raon-mHC dropped. A 1-layer BF16 MTP module (243M) ships for speculative decoding; DSpark/DFlash2 heads are in training. Measured 9,656,250,480 unique params from all 9 safetensors headers (index total 38,138,420,672 B): the backbone is stored FP32 (9.41B params) despite the README's 'BF16 backbone' line — only the MTP module is BF16.",
"sources": [
"https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview",
"https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview/raw/main/README.md",
"https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview/raw/main/config.json",
"https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview/raw/main/model.safetensors.index.json",
"https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview/raw/main/modeling_sensenova_loop.py",
"https://github.com/OpenSenseNova/SenseNova-Loop"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 24,
"type": "linear",
"sub": "gated · conv k4"
},
{
"name": "Gated GQA",
"n": 8,
"type": "GQA",
"sub": "16/4 · ¼ iMRoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"residual": {
"kind": "mhc",
"streams": 2,
"note": "2-stream mHC on the looped layers 4–27: FP32 per-sublayer routers — σ pre-read, 2σ post-write, Sinkhorn ×20 doubly-stochastic 2×2 stream mix"
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (24 layers)",
"p": {
"d": 4096,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 4096 → 8192 · in_proj_z → 4096",
"projSub": "q 16×128 · k 16×128 · v 32×128 · in_proj_a / b → 32",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 4096 → 4096",
"cacheline": "no KV cache on linear layers — fp32 state 32 × 128 × 128 + conv state 8192 × 4, kept independent per loop visit"
},
"notes": [
"Qwen3.5-family GDN: 32 v-heads / 16 qk-heads, conv k4"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (8 layers — every 4th)",
"p": {
"d": 4096,
"nq": 16,
"nkv": 4,
"dh": 256,
"rope": "iMRoPE 64/256",
"qknorm": "per-head RMSNorm",
"gate": "σ(gate) per head",
"cache": "1,024 el/token/layer × 8 full layers · independent per loop visit"
},
"notes": [
"q_proj 8192 = 16×256 doubled by the sigmoid output gate",
"iMRoPE 11/11/10 (t/h/w), ¼ rotary → 64 of 256 dims"
]
}
]
},
{
"id": "prism-preview",
"name": "Prism Preview",
"org": "Tencent Hunyuan",
"family": "Prism",
"released": "2026-10",
"license": "MIT",
"modality": "video-gen",
"decoder_type": "DiT (video diffusion transformer)",
"params_total_B": 32.66,
"params_active_B": 18.37,
"n_layers": 40,
"d_model": 5120,
"d_ff": 13824,
"d_ff_moe": null,
"n_heads": 40,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "Dual-tower joint video-audio flow-matching DiT on the MOVA backbone (arXiv 2602.08794) with Wan2.2-style timestep experts: each denoising step runs ONE 40-layer Wan-lineage video expert — high-noise video_dit above boundary t=900/1000 (boundary_ratio 0.9, FlowMatchPairScheduler, shift 5-17 by resolution), low-noise video_dit_2 below — fused per-layer with a 30-layer audio DiT (1536-d, 12 heads × 128, ffn 8960) through a 2.66B DualTowerConditionalBridge that attaches at every shared layer 0-29 (a2v: video queries 5120 attend audio K/V 1536→5120; v2a: audio queries 1536 attend video K/V 5120→1536; RMSNorm'd Q/K, cross-RoPE, head_dim 128, 50 Hz audio-latent alignment; video layers 30-39 run without bridge). Video blocks: bidirectional 3D self-attention (40 heads × 128, per-head QK-RMSNorm, 3D RoPE t/h/w θ 10K) REPLACED by Prism dynamic block-sparse attention (BSA) in training and inference — 8×8×8 spatiotemporal macro-zones, per-head/per-layer anisotropic block shape from 16 candidates (edges {2,4,8}, B ∈ {64,128,256}) minimizing intra-block information loss from video channel-wise variance + previous-layer audio→video cross-attention norm guidance, hybrid Top-k (95%) ∪ Top-p (0.2) per-query block selection over mean-pooled block representatives, Triton online-softmax kernel on 64-token tiles (release defaults: sparsity 0.75, chunk 4×4×4, CDF 0.2); audio self-attention and ALL cross-modal attention (text→video 4096→5120 MLP, text→audio 4096→1536, a2v, v2a) stay dense on FlashAttention-3. 6-param SiLU-modulated adaLN per block (modulation [1,6,5120]); LayerNorm; GELU(tanh) FFN 5120→13824→5120.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "3D RoPE",
"activation": "GELU",
"tie_embeddings": false,
"vision": null,
"notes": "First open-weights natively-trained 2K joint video-audio generation model (Fudan University + Tencent Hunyuan Foundation Model Team, MIT; paper Oct 4 2026, code + checkpoints Oct 6, HF FrancisRing/Prism + GitHub Tencent-Hunyuan/Prism). Prism is a dynamic block-sparse attention training framework on the MOVA dual-tower backbone: trained from MOVA-720p init with ONLY the attention modules trainable (5 epochs, 100k 2K clips, 160× H800, SP=8, lr 1e-5, BF16 FSDP), it gives a 2.5× training speedup over full attention (10.6 vs 26.5 min/step at 2K, where a 10 s 24 fps clip is ~870k video tokens) while beating it on quality (2K-Bench AQ 0.61 vs 0.42, DeSync 0.63 vs 1.05) and roughly halving inference memory (38.0 vs 72.8 GB/GPU across 4 GPUs). Released preview checkpoints α (stable) and β (motion) each measure 32,656,733,440 BF16 params (3,735 tensors) in fused MOVABridge layout = both 14.29B video experts + 1.42B audio DiT + 2.66B bridge; per-step active ≈ 18.37B (one video expert + audio tower + bridge). Frozen support ships in the same repo: UMT5-XXL text encoder (5.68B measured), DAC audio VAE (48 kHz, 960× compression → 50 Hz 128-d continuous latents, 0.37B), Wan video VAE (16-ch, 0.13B). I2V conditioning packs 16 noisy + 16 reference-image latents + 4-ch first-frame mask (patch-embed in_dim 36; patch 1×2×2 → 16× spatial / 4× temporal overall); native 720p/1080p/2K at 193-205 frames @ 24 fps. Prism-pro (full 2K release) still TODO.",
"sources": [
"https://arxiv.org/abs/2610.05416",
"https://github.com/Tencent-Hunyuan/Prism",
"https://huggingface.co/FrancisRing/Prism",
"https://huggingface.co/FrancisRing/Prism/raw/main/pretrained_models/MOVA-360p/model_index.json",
"https://huggingface.co/FrancisRing/Prism/raw/main/pretrained_models/MOVA-360p/video_dit/config.json",
"https://huggingface.co/FrancisRing/Prism/raw/main/pretrained_models/MOVA-360p/dual_tower_bridge/config.json",
"https://arxiv.org/abs/2602.08794"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Video DiT self-attn (×40 · HN/LN experts · Prism BSA)",
"p": {
"d": 5120,
"nq": 40,
"nkv": 40,
"dh": 128,
"nocache": true,
"rope": "3D RoPE (t,h,w) · θ 10K",
"qknorm": "per-head QK-RMSNorm",
"cache": "none — bidirectional block-sparse attention, recomputed every denoising step"
},
"notes": [
"Prism BSA: 8×8×8 macro-zones · block shapes {2,4,8}³",
"hybrid Top-k 95% ∪ Top-p 0.2 selection · 64-tok tiles",
"shape from video channel variance + a2v attn norms",
"text cross-attn: frozen UMT5-XXL 4096→5120 (dense)",
"bridge layers 0-29: bidirectional audio↔video x-attn"
]
}
]
},
{
"id": "ltx-2-5",
"name": "LTX-2.5 (22B)",
"org": "Lightricks",
"family": "LTX",
"released": "2026-08",
"license": "LTX-2.x Community License (free <$10M ARR)",
"modality": "video-gen",
"decoder_type": "DiT (video diffusion transformer)",
"params_total_B": 21.0,
"params_active_B": 21.0,
"n_layers": 48,
"d_model": 4096,
"d_ff": 16384,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MMDiT",
"attention_detail": "48 dual-stream audio+video blocks — streams never concatenate (not joint-MMDiT); they couple through per-block bidirectional gated cross-attention. Video stream: 4096-d (32 heads x 128), patchify Linear 128->4096 over VAE latents; audio stream: 2048-d (32 heads x 64), Linear 128->2048, audio tokens at 25 Hz (100 Hz VAE latents, audio_scale_factor 4). Every attention module is head-gated (to_gate_logits, 32 per-head sigmoid gates) with QK-RMSNorm across heads and split 3D RoPE (t,h,w) theta 10000, max_pos 20 per axis, base grid 20 frames @ 2048x2048; audio RoPE from 16 kHz/hop-160 geometry. Block order: video self-attn -> audio self-attn -> text cross-attn (video attn2 consumes 4096-d connector tokens, audio attn2 2048-d) -> bidirectional AV cross-attn (a2v: video queries attend audio K/V 2048->4096; v2a mirror; RMSNorm'd, gated by per-layer AdaLN scale-shift tables [5,d] F32) -> FFs (video GELU-approximate 4096->16384 bias-free in 2.5; audio 2048->8192 with bias). Modulation: 9-param AdaLN-single per stream (video Linear 4096->36864, audio 2048->18432; F32 scale_shift_table) plus separate prompt-AdaLN that modulates text cross-attn Q and K/V per timestep (use_prompt_adaln_single; KV-cacheable checkpoints drop it). Text conditioning: custom Gemma-4-12B encoder (48L/3840d, GQA 16q/8kv x 256 head_dim, per-head q/k norm, sandwich LayerNorms, GeGLU 15360, vocab 262144, 13.15B with projections) -> per-modality connectors (8 gated 1D-attention blocks + 128 learnable registers each; video 1.61B -> 4096d, audio 0.40B -> 2048d — ltx-core: 'LTX-2.3+ uses per-modality feature projections in the connector instead' of in-DiT caption projection) + pooled aggregate embeddings (49-token windows, [4096, 188160] / [2048, 188160]) feeding prompt-AdaLN; the TE file also carries a small vision patch encoder (patch_dense 6912->3840, pos_embedding 1120 slots) for image/keyframe conditioning. Learned keyframes_abs_pos_embedding [1,4096] marks keyframe tokens for multishot/i2v conditioning.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "3D RoPE",
"activation": "GELU",
"tie_embeddings": false,
"vision": null,
"notes": "Lightricks' open-weights native video+audio 'world model' (launched Aug 11 2026; gated HF download, free under $10M ARR — custom license, not OSI). Generates synchronized video and stereo audio in one pass with native multishot consistency (character, lighting, voice, style held across cuts); 'diffusion fidelity rendering' replaces the conv-VAE reconstruction stage with a diffusion video decoder, and a two-stage recipe (distilled DiT at half res -> x2 latent spatial upscaler 498M, 128->512ch 4 blocks/stage -> second pass) scales to 4K; optional duration head predicts clip length from the prompt. Video VAE: causal, 128-ch latents, 8x temporal / 32x spatial (valid keyframe indices 0 or 1+8k); conv encode+decode measured 726M. Audio VAE + vocoder measured 182M (HiFi-GAN-style, snake activation, 100 Hz latents -> 24 kHz stereo with bandwidth extension). dev and distilled checkpoints have identical shapes (measured 21,004,025,600 params each; distilled also ships as a rank-450 LoRA); ltx-core calls the trunk-minus-connectors the '19B model' and marketing says 22B — measured BF16 file is 21.0B. Full system ~35.5B measured (DiT 21.0 + Gemma4-12B TE 13.15 + conv VAE 0.73 + audio VAE/vocoder 0.18 + spatial upscaler 0.50), excluding gated-only components (diffusion decoder, prompt enhancer, duration head, temporal upscaler). 290 tensors (AdaLN scale-shift tables) are kept F32 inside the BF16 file. Verified without gated files: config constants from Lightricks/LTX-2 ltx-core model_configurator.py + diffusers transformer_ltx2.py; tensor geometry from HTTP-Range safetensors-header reads of unsloth's open mirror of the original BF16 single-file checkpoints.",
"sources": [
"https://ltx.io/llm-info",
"https://huggingface.co/Lightricks/LTX-2.5",
"https://github.com/Lightricks/LTX-2/blob/main/packages/ltx-core/src/ltx_core/model/transformer/model_configurator.py",
"https://github.com/huggingface/diffusers/blob/main/src/diffusers/models/transformers/transformer_ltx2.py",
"https://huggingface.co/unsloth/LTX-2.5-GGUF"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Dual-stream AV block (×48 · gated · a2v/v2a x-attn)",
"p": {
"d": 4096,
"nq": 32,
"nkv": 32,
"dh": 128,
"nocache": true,
"rope": "split 3D RoPE (t,h,w) · θ 10K",
"qknorm": "QK-RMSNorm (across heads)",
"cache": "none — bidirectional attention, recomputed every denoising step"
},
"notes": [
"video 4096 · audio 2048 streams, all attn head-gated",
"per-block bidirectional a2v/v2a x-attn, AdaLN gate",
"text x-attn: Gemma4-12B → 8-blk connectors + registers",
"audio tokens 25 Hz (VAE 100 Hz latents, scale 4)",
"9-param AdaLN-single per stream, F32 tables"
]
}
]
},
{
"id": "kimi-k3-1-pro",
"name": "Kimi K3.1 Pro",
"org": "Moonshot",
"family": "Kimi",
"released": "2026-11",
"license": "Kimi K3.1-Pro License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 2800,
"params_active_B": 104,
"n_layers": 93,
"d_model": 7168,
"d_ff": 33792,
"d_ff_moe": 3072,
"n_heads": 96,
"n_kv_heads": 96,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "69 KDA (Kimi Delta Attention) linear-attention layers interleaved with 24 Gated DSA (Gated DeepSeek Sparse Attention) full-attention layers (full_attn_layers every 4th, 4/8/.../92 plus final layer 93). KDA: 96 heads, head_dim 128, short-conv kernel 4, per-channel safe decay gate bounded in (-5,0), full-rank sigmoid output gate. Gated DSA: latent-KV gated MLA (q_lora 1536, kv_lora 512, qk_nope 128 + unrotated 64 rope slot, v 128, NoPE) with full-rank sigmoid output gate, sparsified by a lightning indexer — 32 index heads × 128, biased LayerNorm on k^I, ReLU scoring, top-2048 of up to 1M tokens; attn_res_block_size 12 (Attention Residuals).",
"n_experts": 896,
"active_experts": 16,
"shared_experts": 2,
"vocab_size": 163840,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "NoPE",
"activation": "SiTU-GLU",
"tie_embeddings": false,
"vision": {
"encoder": "MoonViT-V2 (27L/1024d)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "27-layer, 1024-dim (12-head) MoonViT-V2 tower (401M official), patch 14, divided-fixed positional embeddings (bilinear interpolation, 64x64x4 init), sd2_tpool 2x2 patch merger → patchmergerv2 projector (4096→4096→7168, post-norm) into the decoder; text + image input."
},
"notes": "First model of the K3.1 series — Moonshot's most capable 3T-class flagship, post-trained from Kimi K3 with large-scale joint RL across hundreds of downstream domains. 2.8T/104B Stable LatentMoE (896 experts top-16 + 2 shared, latent dim 3584, expert d_ff 3072, first layer dense 33792), SiTU-GLU (β 4.0), noaux_tc routing, 1M context. Key architecture change vs K3: the 24 full-attention Gated MLA layers become Gated DSA — a DeepSeek-style lightning indexer (32×128 heads, top-2048) selects which latents each query attends, cutting 1M-context attention cost. Release is quantization-aware trained: MXFP4-packed expert weights (group 32) with MXFP8 activations; attention, shared experts, latent up/down projections, embeddings and vision tower stay BF16. Measured index 1.561 TB across 96 shards; repo created gated Nov 2, weights ungated Nov 4 2026.",
"sources": [
"https://www.kimi.ai/blog/kimi-k3-1-pro",
"https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
"https://huggingface.co/moonshotai/Kimi-K3.1-Pro/raw/main/config.json",
"https://huggingface.co/moonshotai/Kimi-K3.1-Pro/raw/main/README.md"
],
"confidence": "verified",
"dense_first_layers": 1,
"moe_latent_dim": 3584,
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 69,
"type": "linear",
"sub": "delta rule · conv k4 · gated"
},
{
"name": "Gated DSA",
"n": 24,
"type": "sparse",
"sub": "indexer top-2048"
}
],
"pattern": "kkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmkkkmm",
"pattern_map": {
"k": "linear",
"m": "sparse"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — Kimi Delta Attention (69 layers)",
"p": {
"d": 7168,
"kh": 96,
"vh": 96,
"dh": 128,
"conv": 4,
"proj": "q / k / v / g projections 7168 → 12288",
"projSub": "β: b_proj → 96 · decay: f_a(128) → f_b(12288)",
"qsub": "L2 norm",
"vsub": "96 × 128",
"update": "S ← Diag(e^g)·S + β·k⊗(v − (Diag(e^g)S)ᵀk)",
"decayName": "per-channel decay Diag(e^g)",
"decaySub": "g = −5·σ(·) ∈ (−5, 0)",
"beta": "β = σ(b) per head ∈ (0,1)",
"out": "o = Sᵀq → RMSNorm(128) ⊗ σ(g_proj h)",
"outSub": "full-rank output gate → o_proj 12288 → 7168",
"cacheline": "no KV cache — recurrent state 96 × 128 × 128 ≈ 1.57 M el + 3 conv states (12288 × 4) per layer"
},
"notes": [
"per-channel (diagonal) decay — vs Gated DeltaNet’s per-head scalar",
"safe decay gate: g = −5·σ(e^A(f + dt_bias))",
"RMSNorm weight (128) shared across all 96 heads (one FusedRMSNormGated)",
"position comes from the recurrence — the whole decoder is NoPE"
]
},
{
"kind": "mla",
"title": "Gated MLA + DSA selection, NoPE (24 layers)",
"p": {
"d": 7168,
"nh": 96,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": true,
"gate": "σ(g_proj h)",
"cache": "architecturally 576 el/token × 24 MLA layers ≈ 27 KB/token (HF reference caches expanded per-head K/V — kernel-dependent)"
},
"notes": [
"NoPE: rotary never applied — the 64-dim slot stays unrotated",
"softmax scale 192⁻⁰·⁵ — no YaRN temperature",
"full-rank sigmoid output gate (7168 → 12288) before o_proj"
]
},
{
"kind": "dsaidx",
"title": "DSA Lightning Indexer — top-2048 of 1M ctx",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"qlabel": "c_Q query latent (1536)",
"keynorm": "biased LN",
"note": "BF16 · NoPE indexer (rope_dim 0) · topk_freq 1",
"cache": "k^I (128-d, BF16) cached on all 24 DSA layers beside the 576-el MLA latent"
},
"notes": [
"wq_b: query latent c_Q (1536) → 32 × 128 q^I",
"wk: hidden h (7168) → 128 k^I — not the KV latent",
"weights_proj: h → 32 per-head ReLU-score weights",
"top-2048 mask → MLA attends only selected latents"
]
},
{
"kind": "attnres",
"title": "AttnRes — Attention Residuals",
"p": {
"d": 7168,
"block": 12,
"snapshots": 8,
"mixes": 187
}
}
],
"residual": {
"kind": "attnres",
"note": "AttnRes: stream snapshots every 12 layers; every sublayer input is a softmax mix over {bank ∪ stream} — see panel"
},
"attn_bullets": [
"KDA layers carry constant-size state (no per-token growth); the 24 DSA layers cache 576-el latents + a 128-d index key",
"93-layer NoPE decoder: position is implicit in KDA recurrence + short conv",
"vs Kimi K3: full-attention layers swap dense Gated MLA → Gated DSA (top-2048 sparse selection over 1M context)"
]
},
{
"id": "ripple-65b-preview",
"name": "Ripple 65B Preview",
"org": "Ricursive",
"family": "Ripple",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 65,
"params_active_B": 65,
"n_layers": 80,
"d_model": 5120,
"d_ff": 40960,
"d_ff_moe": null,
"n_heads": 80,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "Thin-and-deep GQA with overprovisioned heads: 80 query heads × 128 = 10240-d Q (2× the 5120 hidden) over 8 KV heads (1024-d, 10:1 grouping), per-head QK-RMSNorm, elementwise sigmoid output gate g_proj (5120→10240, computed in fp32). Gemma-3N-like 4:1 hybrid — 64 sliding-window layers (window 1024, RoPE θ 10K) + 16 global layers (every 5th: 5/10/.../80, NoPE — no rotary). Value residuals: every layer's V input is lerped between the entry embeddings and the layer's hidden state by a learned per-layer σ(λ).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 100352,
"context_length": 2097152,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Ricursive Intelligence's debut release (new US lab, team scaled 1→5): a deliberately dense — not MoE — transformer trained from scratch on 12T tokens, co-designed for NVIDIA hardware with 40% MFU, simple sharding, no custom kernels, BF16 throughout. Modernized Gemma-3N-like PeriNorm backbone (4 RMSNorms per block) evolved from an Olmo 3 baseline recipe, thin-and-deep 5120-d × 80-layer aspect ratio; stability additions: FFN activation clamping (±20), gated attention, value residuals, runtime embedding scale ×√5120. Terminal-Bench 2.1 80.5 self-reported — above Reflection Beam 501B (80.1) and Muse Spark Open 816B (76.4) at ~1/8-1/13 the parameters; fits DGX Spark-class consumer hardware. Measured 64.78B params (BF16 index 129.57 GB). README cites up to 1M supported context; config max_position_embeddings is 2,097,152 (long-context stages trained at 2M seqlen). Siblings: Base-Preview (pretrain-only), NVFP4, DFlash2 drafter.",
"sources": [
"https://www.ricursive.com/ripple",
"https://huggingface.co/ricursiveAI/Ripple-65B-Preview",
"https://huggingface.co/ricursiveAI/Ripple-65B-Preview/raw/main/config.json",
"https://huggingface.co/ricursiveAI/Ripple-65B-Preview/raw/main/modeling_ricursive.py",
"https://huggingface.co/ricursiveAI/Ripple-65B-Preview/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 64,
"type": "sliding",
"sub": "win 1024 · RoPE"
},
{
"name": "Global",
"n": 16,
"type": "global",
"sub": "NoPE"
}
],
"pattern": "ssssgssssgssssgssssgssssgssssgssssgssssgssssgssssgssssgssssgssssgssssgssssgssssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "4:1 local SWA / global — gated attention + value residuals",
"p": {
"variants": [
{
"n": 64,
"name": "local sliding 1024",
"type": "sliding",
"span": "win",
"frac": 0.3,
"spanLabel": "window 1024",
"sub1": "GQA 80Q / 8KV × 128 · QK-norm",
"sub2": "RoPE θ 10K · σ(g_proj) output gate"
},
{
"n": 16,
"name": "global",
"type": "global",
"span": "full",
"spanLabel": "full 2M ctx",
"sub1": "NoPE — no rotary on global layers",
"sub2": "1 global after every 4 local"
}
],
"common": [
"80 heads × 128 = 10240 q dim — 2× the 5120 hidden",
"value residual: V lerped with entry embeddings via σ(λ)",
"PeriNorm: 4 RMSNorms per block (pre/post attn + FFN)"
],
"cache": "global: 2,048 el/token unbounded · sliding capped at 1024 tokens"
}
}
],
"attn_bullets": [
"Value residual source is the (scaled) entry embedding — one shared v₀ for all 80 layers, blended per layer by σ(λ)",
"Global layers see the full 2M-token context with no rotary — position arrives only through the 64 RoPE sliding layers"
]
},
{
"id": "ernie-5-5-flash-base",
"name": "ERNIE 5.5 Flash Base",
"org": "Baidu",
"family": "ERNIE",
"released": "2026-11",
"license": "ERNIE 5.5 Flash Base Model License v1.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 280,
"params_active_B": 14,
"n_layers": 43,
"d_model": 4096,
"d_ff": 14336,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 1,
"head_dim": 512,
"attention": "hybrid",
"attention_detail": "37 HCA (Heavily Compressed Attention) layers — 128:1 gated learned compression writes one 512-d K=V entry per 128-token block (learned APE within block), single shared KV stream (MQA-style), q latent 1024 → 64 heads × 512 (448 nope + 64 rope), grouped W_O (8 groups × 1024 low-rank), per-head sinks — interleaved 6:1 with 6 full-context MLA+DSA layers (q latent 1024, kv latent 512 + 64 rope-k, 64 heads × 192 nope / 256 v, lightning indexer 64 × 128 selecting top-2048). Every layer: sigmoid output gate computed from the query latent, VHA rank-16 cross-head post-mix, per-head QK-norm. RoPE θ 8M + YaRN ×16 → 1M context (128K training).",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 201216,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SiTU-GLU",
"tie_embeddings": false,
"vision": null,
"notes": "Baidu's efficiency-first 280B/14B pre-training-only flagship (33.5T tokens, distributed Muon optimizer), benchmarked head-to-head with DeepSeek-V4-Flash-Base (284B/13B): MMLU 93.3, GPQA 60.2, HumanEval+ 82.3, RepoQA 91.7. Multi-Router Latent MoE: 512 routed experts (top-10) + 1 shared operating in a 2048-d latent (half hidden width, fc1/fc2 dispatch-combine), two independently-initialized sigmoid routers with split-feature routing + per-expert learnable scaling scalars, aux-loss-free bias balancing, latent RMSNorm + SiTU-GLU (Stable-LatentMoE recipe). ECHO replaces the MTP module — the backbone's own final layer doubles as multi-horizon predictor and built-in speculative-decoding draft (+0.36B official; the checkpoint materializes it as a 44th layer, so the measured index is 286.5B BF16 / 288.4 GB FP8 vs the official 280B count). MultiMax output head (4-segment learnable piecewise temperature); 4-stream mHC residuals (Sinkhorn ×20); ≈200K BPE tokenizer grouping numbers right-to-left in 3-digit groups. Released FP8-E4M3 block-quantized (128×128 blocks, UE8M0 scales; compressors, routers and norms stay BF16) with a BF16 sibling repo. Repo created Oct 21; weights + card public Nov 2–5 2026.",
"sources": [
"https://ernie.baidu.com/release/ernie-5-5-flash-base/",
"https://arxiv.org/abs/2610.40577",
"https://arxiv.org/abs/2610.17959",
"https://arxiv.org/abs/2610.24766",
"https://huggingface.co/baidu/ERNIE-5.5-Flash-Base",
"https://huggingface.co/baidu/ERNIE-5.5-Flash-Base/raw/main/config.json",
"https://huggingface.co/baidu/ERNIE-5.5-Flash-Base/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"moe_latent_dim": 2048,
"attention_split": {
"parts": [
{
"name": "HCA",
"n": 37,
"type": "HCA",
"sub": "ratio 128"
},
{
"name": "MLA+DSA",
"n": 6,
"type": "MLA",
"sub": "top-2048"
}
],
"pattern": "hhhhhhhmhhhhhhmhhhhhhmhhhhhhmhhhhhhmhhhhhhm",
"pattern_map": {
"h": "HCA",
"m": "MLA"
}
},
"attn_modules": [
{
"kind": "hca",
"title": "HCA — Heavily Compressed Attention (37 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"m": 128,
"win": 128,
"og": 8,
"olora": 1024,
"cache": "HCA cache/token: 1×512 compressed entry per 128 tokens (~4 el/token amortized) + 128-token raw window ring"
},
"notes": [
"gated compressor wkv+wgate 4096→512 · learned APE per block",
"single shared 512-d K=V stream (MQA-style) + per-head sinks",
"sigmoid output gate from q latent c_Q — 75% fewer gate params",
"VHA: rank-16 cross-head post-mix (U/V 64×16), identity skip",
"grouped W_O: 8 groups × 1024 low-rank → o_proj 8192→4096"
]
},
{
"kind": "mla",
"title": "MLA + DSA — full-context layers (6 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"kvlora": 512,
"nope": 192,
"rope": 64,
"v": 256,
"gate": "σ(gate_proj c_Q)",
"yarn": "YaRN ×16 (1M)",
"cache": "576 el/token (512 latent + 64 k_R) × 6 layers + 128-d indexer keys"
},
"notes": [
"wide 256-d v / 192-d nope heads — kv latent 512, RoPE 64",
"kv_a_proj fused: 4096 → 512 latent + 64 rope-k (MQA-style)",
"direct o_proj 16384→4096 — no grouped W_O on MLA layers",
"per-head softmax offsets + low-rank gate from q latent"
]
},
{
"kind": "dsaidx",
"title": "DSA Lightning Indexer — top-2048 of 1M ctx",
"p": {
"iheads": 64,
"idim": 128,
"topk": 2048,
"qlabel": "c_Q query latent (1024)",
"keynorm": "biased LN",
"note": "BF16 wk/w · NoPE indexer",
"cache": "k^I (128-d, BF16) cached on the 6 MLA+DSA layers"
},
"notes": [
"wq_b: query latent c_Q (1024) → 64 × 128 q^I (FP8)",
"wk: hidden h (4096) → 128 k^I — not the KV latent",
"weights_proj: h → 64 per-head ReLU-score weights",
"top-2048 mask → MLA attends only selected latents"
]
},
{
"kind": "mhc",
"title": "mHC — Manifold-Constrained Hyper-Connections",
"p": {
"sinkhorn": 20,
"cap": "x_{l+1} = H_res·x_l + H_postᵀ·F(H_pre·x_l) — expansion 4 · mapping_proj 24→4×4096"
}
}
],
"residual": {
"kind": "mhc",
"streams": 4,
"note": "Residuals: 4-stream Manifold-Constrained Hyper-Connections (mHC, Sinkhorn ×20) — see panel"
},
"attn_bullets": [
"output gate on every layer is computed from the 1024-d query latent, not h",
"VHA rank-16 post-mix across the 64 heads, fused into the attention kernel",
"ECHO: the backbone's own final layer replaces the MTP module — multi-horizon loss + built-in spec-decode draft",
"MultiMax head: learnable piecewise temperature (4 segments) sharpens the 201K-vocab distribution",
"Multi-Router MoE: 2 sigmoid routers, split-feature routing, per-expert learnable scalars",
"FP8-E4M3 128×128 block quant, UE8M0 scales — compressors, routers and norms stay BF16"
]
},
{
"id": "cola2",
"name": "Cola2",
"org": "ByteDance Seed",
"family": "Cola",
"released": "2026-11",
"license": "Apache-2.0 (code; weights per NOTICE)",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 8.77,
"params_active_B": 8.77,
"n_layers": 36,
"d_model": 2560,
"d_ff": 9728,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Three co-adapted components (measured 8.77B F32 = 4.04B latent DiT + 4.73B compression-VAE/token-decoder stack). (1) Dynamic-compression VAE: own 2560-d wte (Qwen3 vocab) → input_proj 2560→1536 → aux-loss-free DynamicSegmenter — cosine boundary scorer over LayerNorm'd adjacent token features, logits = α·(1 − cos − τ) with α=10, τ=0.5, plus a rate_bias buffer (logit of the 0.5 target compression rate) regulated by a negative-feedback controller; hard span limits 1–8 tokens. Span-local bidirectional contextualization + mean pooling (2 TextVAEBlocks 1536-d/12-head, SwiGLU 3072) → 2 latent-encoder blocks → posterior_proj 1536→128 = μ|logσ of a 64-d variational latent per span. (2) Latent DiT — flow-matching prior over 8-latent blocks: 34 blocks at 2560-d, fused-QKV self-attention (20 heads × 128, per-head QK-LayerNorm with bias, interleaved partial RoPE on 96 of 128 dims, θ 1e4) under a block-causal mask (committed latent prefix clean; the 8 positions of the new block denoise jointly/bidirectionally), GELU(tanh) FFN 2560→10240→2560, and per-block AdaLN from SiLU MLPs (msa_in/mlp_in 2560→5120 shift·scale pairs + msa_out/mlp_out 2560→2560 gates ≈ 39.3M/block, a third of block params); sinusoidal-256 timestep embedding (emb_in), txt_in 64→2560, output AdaLN + txt_out_norm + txt_out 2560→64 velocity head. Solver: 8 Euler steps on the low-noise-biased schedule t=T(1−i/8)² (T=1000), CFG velocity blend u + 10·(c − u). (3) Span-causal token decoder — Qwen3-4B-shaped 36L/2560-d GQA (32 Q / 8 KV × 128, per-head QK-RMSNorm, RoPE θ 1e6, SwiGLU 9728, pre-RMSNorm): a duration head (2560→1280→8) picks each latent's span length 1–8; a HardDurationExpander repeats latents to token-aligned conditions adding a 128-d local-position MLP feature; 2 conditioning blocks (2560-d MHA 20-head, block-causal by latent block) refine them. Realization runs [clean prefix ‖ MASK queries] where query embeddings = learned mask embedding + cond_in(condition), the clean prefix is embedded with the lm_head weight (tied in-path; the compression encoder keeps its own wte), and lm_head 2560→151936 carries a bias; decoder CFG scale −0.9 gives logits = 0.1·conditional + 0.9·latent-dropped unconditional, weighting the decoder's autonomous LM. Inference loop: encode prompt+committed text → Gaussian noise into unfilled positions of an 8-latent block → DiT denoise → duration+expand+condition → commit spans one at a time (greedy) until EOS/max_new_tokens → latent feedback re-encodes the committed spans under the fixed span layout so latent history matches the emitted text.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 151936,
"context_length": 32768,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "ByteDance Seed + HKU/PKU/RUC hierarchical continuous-latent LM (paper Oct 22 2026, weights + inference-only code Nov 6; base model, not chat-tuned) — successor to the Cola research line. Factorizes generation into semantic planning (variational 64-d span latents) and discrete token realization, co-adapted during training: token-prediction gradients update the compression encoder through the latents while the flow-matching prior learns from stop-gradient (detached) targets, and the decoder trains on clean/noisy/dropped latent conditions balanced by the negative CFG. Trained on OLMo-2 text retokenized with the Qwen3 tokenizer, decoder + encoder embeddings initialized from Qwen3-4B-Base, in three stages (VAE 52.43B → joint VAE+DiT +125.83B → frozen-EMA-VAE DiT +167.77B) = 346.03B source tokens, released deliberately unconverged: 60.10 eight-task average, beating Llama-3-8B (15T+ tokens) on HellaSwag (41.75 vs 39.21) and StoryCloze (80.42 vs 79.49) with 43× fewer reported pretraining tokens; controlled scaling shows the gap to LLaDA still closing past ~150B tokens, unsaturated at ~210B. FP32 release, 8 shards / 35.07 GB; measured 8,768,019,913 params = DiT 4,038,996,032 + VAE/decoder stack 4,729,023,881 (decoder blocks alone 3,633,509,376). Apache-2.0 code; NOTICE keeps Qwen3-derived assets (tokenizer, init) under their original terms.",
"sources": [
"https://arxiv.org/abs/2610.31305",
"https://hongcanguo.github.io/Cola2/",
"https://github.com/ByteDance-Seed/Cola2",
"https://huggingface.co/ByteDance-Seed/Cola2",
"https://huggingface.co/ByteDance-Seed/Cola2/raw/main/config.json",
"https://huggingface.co/ByteDance-Seed/Cola2/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"param_check_exempt": "multi-stack (measured 4.04B latent DiT + 4.73B VAE/decoder stack; single-decoder formula covers only the 36L token backbone)",
"attn_modules": [
{
"kind": "gqa",
"title": "Span-causal token decoder (×36 — Qwen3-4B shape)",
"p": {
"d": 2560,
"nq": 32,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ 1e6 · full 128 dims",
"qknorm": "per-head QK-RMSNorm",
"nocache": true,
"cache": "none in release path — clean prefix re-runs per span chunk"
},
"notes": [
"realize spans: [clean prefix ‖ MASK-query + cond_in(z)]",
"clean prefix embedded with lm_head weight (tied in-path)",
"decoder CFG −0.9 → logits = 0.1·cond + 0.9·uncond",
"SwiGLU 9,728 · pre-RMSNorm · lm_head bias · greedy",
"duration head 2560→1280→8 picks 1–8 tokens per latent"
]
},
{
"kind": "gqa",
"title": "Latent DiT block (×34 — flow-matching prior)",
"p": {
"d": 2560,
"nq": 20,
"nkv": 20,
"dh": 128,
"rope": "interleaved partial RoPE 96/128 · θ 1e4",
"qknorm": "per-head QK-LayerNorm (bias)",
"nocache": true,
"cache": "none — 8 Euler steps re-attend the full latent history"
},
"notes": [
"block-causal: clean committed prefix + bidir in 8-block",
"fused QKV [7680,2560] no-bias · GELU(tanh) FFN →10240",
"AdaLN ×4 SiLU-MLPs/block: shift·scale+gates (39.3M, 33%)",
"8-step Euler t=T(1−i/8)² · CFG 10 velocity blend · T=1000",
"txt_in 64→2560 · txt_out 2560→64 velocity + out-AdaLN",
"stop-gradient FM decouples prior from representation"
]
}
],
"attn_bullets": [
"compression VAE: own 2560-d wte → input_proj 1536 → cosine boundary segmenter",
"boundary logits = 10·(1 − cos − 0.5) + rate_bias, feedback-controlled (aux-loss-free)",
"spans 1–8 tokens · target compression 0.5 (~2 tok/latent) · posterior_proj 1536→128 = μ|logσ of 64-d z",
"span pool ×2 + latent encoder ×2 (1536-d, 12-head, SwiGLU 3072) · span-local bidir + mean pooling",
"expander: repeat z by duration + 128-d local-position MLP → 2 cond blocks (20-head, block-causal)",
"latent feedback: committed spans re-encoded under fixed layout before the next block"
]
},
{
"id": "inkling-2-mini",
"name": "Inkling 2 Mini",
"org": "Thinking Machines",
"family": "Inkling",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 26.4,
"params_active_B": 3.4,
"n_layers": 24,
"d_model": 2304,
"d_ff": null,
"d_ff_moe": 1152,
"n_heads": 24,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "Looped 24 layers = 48 visits (6-17 run 3x); 5:1 SWA(1,024) + full, 24 Q / 8 KV, learned relative pos (no RoPE).",
"attn_bullets": [
"looped core: 6 + 3x12 + 6 = 48 layer visits from 24 weight layers",
"cross-pass queries carry each pass's q/k/v/MLP state into the next",
"learned sink + output gate; QK-L2 clip 22.6",
"dynamic K/V short convs (k4) on full-attention layers",
"Attention Residuals: snapshot bank every 6 layers"
],
"attention_split": {
"parts": [
{
"name": "Local SWA",
"n": 20,
"type": "sliding",
"sub": "win 1024"
},
{
"name": "Global",
"n": 4,
"type": "global",
"sub": "rel-pos"
}
],
"pattern": "sssssgsssssgsssssgsssssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"n_experts": 128,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 201024,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "relative",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Inkling 2 ViT (23L/1024d)",
"encoder_params_B": null,
"fusion": "adapter",
"notes": "23-layer, 1,024-dim, 16-head ViT (native patch 20, temporal 2, 32x32 pos grid, mlp_ratio 4) + 2x2 merge adapter 1024 -> 4096 -> 2304; ~0.3B derived from component shapes (undisclosed)."
},
"notes": "Thinking Machines' second-generation looped multimodal MoE and the local-size member of the Inkling 2 family: 24 layers of weights executed as 48 visits (6 + 3x12 + 6), giving MMLU-class capacity at ~3.4B active / ~5.4B effective active per token. Each token routes to 8 of 128 clamped-SwiGLU experts (gate softcap 4, up softcap 25, route scale 8); 1M context, learned relative positions, attention and residual-stream (Attention Residuals) refinements carried over from Inkling 1. Release is mixed NVFP4 (experts) + MXFP8/FP16 (rest), 19.5 GB single shard, with a 3-layer Markov-head MTP/DSpark drafter in mtp.safetensors. A varloop research sibling (TML-d24-varloop-research) can run 1/3/5 passes.",
"sources": [
"https://hf.co/blog/inkling2mini",
"https://huggingface.co/thinkingmachines/Inkling-2-Mini",
"https://huggingface.co/thinkingmachines/Inkling-2-Mini/raw/main/config.json",
"https://huggingface.co/thinkingmachines/Inkling-2-Mini/resolve/main/model.safetensors.index.json"
],
"confidence": "verified"
},
{
"id": "inkling-2-small",
"name": "Inkling 2 Small",
"org": "Thinking Machines",
"family": "Inkling",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 594,
"params_active_B": 17,
"n_layers": 48,
"d_model": 4608,
"d_ff": null,
"d_ff_moe": 2304,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "48 layers: 40 SWA(1,024) + 8 full every 6th; 48 Q / 8 KV, learned relative pos (no RoPE), sink + gate.",
"attn_bullets": [
"no loop: 48 physical layers, one visit each",
"384 experts top-8, no shared expert",
"Attention Residuals: snapshot bank every 6 layers",
"5-layer MTP drafter; NVFP4-native pretraining"
],
"attention_split": {
"parts": [
{
"name": "Local SWA",
"n": 40,
"type": "sliding",
"sub": "win 1024"
},
{
"name": "Global",
"n": 8,
"type": "global",
"sub": "rel-pos"
}
],
"pattern": "sssssgsssssgsssssgsssssgsssssgsssssgsssssgsssssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"n_experts": 384,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 201024,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "relative",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Inkling 2 ViT (23L/1024d)",
"encoder_params_B": null,
"fusion": "adapter",
"notes": "23-layer, 1,024-dim, 16-head ViT (patch 20/temporal 2, 32x32 pos grid) + 2x2 merge adapter into 4,608-d; ~0.3B derived (undisclosed)."
},
"notes": "The large member of Thinking Machines' Inkling 2 generation (weights up Nov 4 2026, i.e. just before the previous run's window — missed then and archived now): 594B total / 17B active, 48 layers of 384-expert top-8 MoE (no shared experts) with the same local/global attention recipe, learned relative positions and Attention Residuals as Inkling 1, extended to 1M context and a 5-layer MTP drafter. Pretrained, midtrained and post-trained natively in NVFP4 (MXFP8 sibling also published); positioned against GLM-5.3-Flash / MiMo V2.6 Flash / MiniMax-M3.1-Flash / Qwen3.8-27B in the card's eval tables.",
"sources": [
"https://huggingface.co/thinkingmachines/Inkling-2-Small",
"https://huggingface.co/thinkingmachines/Inkling-2-Small/raw/main/config.json",
"https://huggingface.co/thinkingmachines/Inkling-2-Small/resolve/main/model.safetensors.index.json"
],
"confidence": "verified"
},
{
"id": "hy4-flash",
"name": "Hunyuan Hy4-flash",
"org": "Tencent Hunyuan",
"family": "Hunyuan",
"released": "2026-11",
"license": "Tencent Hy License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 220,
"params_active_B": 12,
"n_layers": 42,
"d_model": 3072,
"d_ff": 13824,
"d_ff_moe": 1536,
"moe_latent_dim": 1536,
"n_heads": 32,
"n_kv_heads": 32,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "42 layers: 12 sparse-MLA (DSA top-2,048) interleaved 1:3 with 30 SWA MLA (win 511); q_lora 1,024, kv_lora 512.",
"attn_bullets": [
"DSA indexer: 16 heads x 128, top-2,048 of 1M ctx",
"Engram n-gram tables at 4 layers (63.5B params)",
"LatentMoE: 512 experts top-16 + 1 shared in a 1,536-d latent",
"iHC: 4 residual streams (identity hyper-connections)",
"sandwich RMSNorm + element-wise gated MLA"
],
"attention_split": {
"parts": [
{
"name": "MLA+DSA",
"n": 12,
"type": "MLA",
"sub": "top-2048"
},
{
"name": "SWA",
"n": 30,
"type": "SW",
"sub": "win 511"
}
],
"pattern": "mmwwwmwwwmwwwmwwwmwwwmwwwmwwwmwwwmwwwmwwwm",
"pattern_map": {
"m": "MLA",
"w": "SW"
}
},
"n_experts": 512,
"active_experts": 16,
"shared_experts": 1,
"vocab_size": 120832,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Hy4 ViT (27L/1152d)",
"encoder_params_B": 0.43,
"fusion": "adapter",
"notes": "27-layer, 1,152-dim, 16-head ViT (patch 16, 2x2 merge, 2D RoPE, up to 2,048 px) + RMSNorm-MLP adapter into 3,072-d; rates text + image input."
},
"notes": "Tencent's cost-optimised Hy4 variant: 220B total (155.5B decoder + 63.5B Engram tables + 0.43B ViT + 0.85B DFly2 drafter) with only 12B active per token. Three changes vs Hy4: (1) DSA+SWA hybrid attention at 1:3, (2) LatentMoE — 512 routed experts (top-16 + 1 shared) whose 1,536-d expert FFNs live in a 1,536-d latent, and (3) Engram n-gram memory: bigram/trigram tables (8 hash heads per order, 10.3M-entry hash vocab, 768-d per order) injected at four backbone layers. Identity Hyper-Connections (iHC, 4 residual streams) replace the single residual; weights are BF16 (440.5 GB), with an FP8 sibling and DSpark/DFly2 speculative decoding support.",
"sources": [
"https://hy.tencent.ai/research/hy4-flash",
"https://github.com/Tencent-Hunyuan/Hy4-flash",
"https://huggingface.co/tencent/Hy4-flash",
"https://huggingface.co/tencent/Hy4-flash/raw/main/config.json",
"https://huggingface.co/tencent/Hy4-flash/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"param_check_exempt": "Engram n-gram tables (63.5B) sit outside the decoder formula: card's decoder-only total 155.5B vs formula ~154B; headline 220B includes Engram + ViT + drafter"
},
{
"id": "gigachat4-708b-a41b",
"name": "GigaChat 4 708B-A41B",
"org": "Sber",
"family": "GigaChat",
"released": "2026-11",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 708,
"params_active_B": 41,
"n_layers": 64,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "hybrid",
"attention_detail": "64L: 48 GDN + 16 MLA+DSA every 4th; GDN 32K/64V heads, top-2,048 sparse.",
"attn_bullets": [
"GatedNorm: learned gate on every pre/post norm",
"GDN: short conv k4 + gated-RMSNorm sigmoid gate",
"YaRN x32 (32K -> 1M) · clamped SwiGLU ±10 · logit softcap 30",
"MTP 1 layer + separate DFlash2 drafter",
"FP8-E4M3 128x128 blocks with BF16 islands"
],
"attention_split": {
"parts": [
{
"name": "GDN",
"n": 48,
"type": "linear",
"sub": "delta rule · conv k4"
},
{
"name": "MLA+DSA",
"n": 16,
"type": "MLA",
"sub": "top-2048"
}
],
"pattern": "lllmlllmlllmlllmlllmlllmlllmlllmlllmlllmlllmlllmlllmlllmlllmlllm",
"pattern_map": {
"l": "linear",
"m": "MLA"
}
},
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 128256,
"context_length": 1048576,
"norm": "GatedNorm",
"norm_placement": "pre_post",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Sber's 708B/41B flagship and the first GigaChat built as a linear+sparse attention hybrid: 48 Gated DeltaNet layers alternating with 16 MLA layers that carry DeepSeek-style sparse attention, so every long-context layer is either recurrent or top-2,048-sparse. GatedNorm (a learned gate on each pre/post norm, weight 2.0) replaces plain RMSNorm, SwiGLU is clamped at +/-10, and the head applies a 30-logit softcap; 256 experts top-8 + 1 shared, first 3 layers dense (18,432), routed scale 2.5. Released as the final FP8-E4M3 (128x128 block) instruct model with 1-layer MTP plus a separate DFlash2 drafter (dflash_draft/); one checkpoint serves both instant and reasoning modes.",
"sources": [
"https://github.com/salute-developers/gigachat4/blob/main/GigaChat_4.pdf",
"https://giga.chat/blog/en",
"https://huggingface.co/ai-sage/GigaChat4-708B-A41B",
"https://huggingface.co/ai-sage/GigaChat4-708B-A41B/raw/main/config.json",
"https://huggingface.co/ai-sage/GigaChat4-708B-A41B/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 3
},
{
"id": "kolibri-1-1",
"name": "Bienenelfe 1.1",
"org": "Aleph Alpha",
"family": "Bienenelfe",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 75.1,
"params_active_B": 3.44,
"n_layers": 50,
"d_model": 2560,
"d_ff": 3584,
"d_ff_moe": 512,
"n_heads": 48,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "50 layers: 40 SWA (win 513, RoPE) + 10 YASA sparse every 5th — 2,048 best keys + 128 recent.",
"attn_bullets": [
"YASA: 12 index heads, 16,384-entry block pool, 8 sinks",
"only 4 indexers (L4/14/19/29); other layers reuse KV",
"RoPE applied only in sliding-window layers",
"FP8 128x128 blocks; lm_head + routers unquantized"
],
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 40,
"type": "SW",
"sub": "win 513 · RoPE"
},
{
"name": "YASA",
"n": 10,
"type": "sparse",
"sub": "top-2048"
}
],
"pattern": "wwwwiwwwwiwwwwiwwwwiwwwwiwwwwiwwwwiwwwwiwwwwiwwwwi",
"pattern_map": {
"w": "SW",
"i": "sparse"
}
},
"n_experts": 384,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 128000,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Aleph Alpha's German/English sovereign model rebuilt from the Kolibri 1 checkpoint with a new sparse-attention architecture (YASA) introduced in mid-training, plus densified first layers — 75B total (down from 78B) with 3.44B active, 2 dense layers then 48 layers of 384 experts top-6 + 1 shared (expert FFN 512). The point is long-context cost: fixed-size selection makes decode independent of context length, giving up to 14x decode throughput at 1M tokens (262K native) versus Kolibri 1.0 and 3.4x less GPU time per task. Release is FP8 (128x128 weight blocks, dynamic activations) with lm_head and all router/MLP-only layers kept unquantized; Apache-2.0 with GGUF builds. Publicly branded Bienenelfe 1.1 since its 23 Nov 2026 launch: the blog's HF link Aleph-Alpha/Kolibri-1.1 now 307-redirects to Aleph-Alpha/Bienenelfe-1.1, the same repo at the same commit.",
"sources": [
"https://aleph-alpha.com/en/blog/kolibri-1-1/",
"https://aleph-alpha.com/en/blog/sparse-attention-in-kolibri-1-1/",
"https://huggingface.co/Aleph-Alpha/Kolibri-1.1",
"https://huggingface.co/Aleph-Alpha/Bienenelfe-1.1",
"https://aleph-alpha.com/en/blog/bienenelfe-1-1/",
"https://huggingface.co/Aleph-Alpha/Kolibri-1.1/raw/main/config.json",
"https://huggingface.co/Aleph-Alpha/Kolibri-1.1/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 2
},
{
"id": "gigachat3-5-omni",
"name": "GigaChat 3.5 Omni",
"org": "Sber",
"family": "GigaChat",
"released": "2026-11",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 432,
"params_active_B": 28,
"n_layers": 40,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "hybrid",
"attention_detail": "40 layers split 3:1 — 30 GigaChat35GatedDeltaNet linear-attention layers (32 key / 64 value heads, head_dim 128, causal depthwise conv kernel 4 over the 16384-d qkv stream, per-head decay from A_log + dt_bias, zero-centered gated RMSNorm sigmoid output gate ×2.0) interleaved with 10 gated-MLA full-attention layers (full_attention_layers [3, 7, …, 39], 0-indexed — verified by tensor census; q_lora 1536, kv_lora 512, qk_nope 128 + qk_rope 64, v 128, 64 heads, per-head sigmoid output gate via gate_proj, interleaved RoPE + YaRN ×4 from 32768 positions → 131K context). ZeroCenteredGatedNorm (RMSNorm followed by a learned ×2σ multiplicative gate) on every sublayer, pre AND post (layernorm_type pre_post). 3 MTP heads (layers 40–42, dense FFN, shared_head + eh_proj) ship in the checkpoint for EAGLE/MTP speculative decoding.",
"attention_split": {
"parts": [
{
"name": "GatedDeltaNet",
"n": 30,
"type": "linear",
"sub": "conv k4 · gated"
},
{
"name": "Gated MLA",
"n": 10,
"type": "MLA",
"sub": "latent KV · gate"
}
],
"pattern": "lllmlllmlllmlllmlllmlllmlllmlllmlllmlllm",
"pattern_map": {
"l": "linear",
"m": "MLA"
}
},
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 128256,
"context_length": 131072,
"norm": "ZeroCenteredGatedNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "InternViT (24L/1024d) + GigaAM audio (24L/1024d)",
"encoder_params_B": 0.3,
"fusion": "adapter",
"notes": "InternViT-6B tower (24 layers, 1,024-dim, 16 heads, FFN 4,096, patch 14, 448×448, GELU) ~300M params per card, with a projector into the 7,168-d decoder; an image becomes a thumbnail plus up to six best-fit tiles of 256 tokens each. Audio enters through a GigaAM encoder (24 layers, 1,024-dim, 16 heads, FFN 4,096, conv kernel 5, 64-bin log-mel at 16 kHz, 4× subsampling) plus an adapter at 6.25 tokens/s. Video is sampled at 1 fps (up to 512 frames); each frame keeps its timestamp and is followed by the slice of soundtrack between it and the next frame, so audio and frames are interleaved on one time-ordered token stream (separate image/video/audio/video-audio token ids)."
},
"notes": "Sber's natively multimodal GigaChat 3.5 (release commit Nov 27 2026, MIT): the 432B/28B GigaChat 3.5 language model — identical 40-layer MLA + GatedDeltaNet hybrid to GigaChat 3.5 Reasoning — extended with an InternViT image/video tower and a GigaAM audio encoder, accepting any combination of text, images, audio and video with soundtrack and answering in text. Context is 131K here (YaRN ×4) rather than the text model's 262K. Release is FP8-E4M3 128×128 block-quantized (437 GB across 28 shards) with both encoders, projectors, embeddings, lm_head, router, linear-attention parameters and MTP heads kept BF16. Card benchmarks: Video-MME (with soundtrack) 80.7, Daily-Omni 81.0, WorldSense 57.0, Video-MME v2 25.9 (best of the compared open models).",
"sources": [
"https://huggingface.co/ai-sage/GigaChat3.5-Omni-432B-A28B",
"https://huggingface.co/ai-sage/GigaChat3.5-Omni-432B-A28B/raw/main/config.json",
"https://huggingface.co/ai-sage/GigaChat3.5-Omni-432B-A28B/raw/main/README.md",
"https://github.com/sgl-project/sglang/pull/51276"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "deltanet",
"title": "GigaChat35GatedDeltaNet (30 layers)",
"p": {
"d": 7168,
"kh": 32,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkvz 7168 → 24576 (fused)",
"projSub": "in_proj_ba → β, α (64 v-heads) · conv over qkv 16384",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A_log · softplus(a + dt_bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → gated RMSNorm(128) ⊗ σ(z)×2",
"outSub": "zero-centered sigmoid gate → out_proj 8192 → 7168",
"cacheline": "no KV cache — recurrent state 32 k-heads × 128 × 256 ≈ 1.05 M el + conv state 16384 × 4 per layer"
},
"notes": [
"delta rule: 32 k-heads ×128, 64 v-heads ×128",
"q,k L2-norm in kernel · chunked via FLA",
"gating: gated RMSNorm sigmoid, zero-centered ×2"
]
},
{
"kind": "mla",
"title": "Gated MLA (10 layers — every 4th from layer 3)",
"p": {
"d": 7168,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": false,
"yarn": "mscale² ×4 from 32768",
"gate": "σ(gate_proj h) per head",
"cache": "576 el/token × 10 MLA layers ≈ 11.5 KB/token bf16 — only these layers cache anything"
},
"notes": [
"α_q = √(7168/1536), α_kv = √(7168/512)",
"interleaved RoPE · shared 64-d k_R via kv_a",
"per-head sigmoid gate (gate_proj 7168→8192)"
]
}
]
},
{
"id": "swaflow-3b",
"name": "SwaFlow 3B",
"org": "Tokyo Tech",
"family": "SwaFlow",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 3.74,
"params_active_B": 3.74,
"n_layers": 28,
"d_model": 3072,
"d_ff": 8192,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 24,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "28 pre-norm transformer blocks with full (non-causal) multi-head attention: 24 heads × 128 (MHA — no GQA), qk-RMSNorm on both Q and K, RoPE θ 500K over the whole 2,048-token window. There is no causal mask and no token-by-token decoder: the stack is a velocity field that denoises a whole sequence at once. Every block is conditioned by AdaLN — a 512-d σ/α embedding (sigma_freq_dim 512, from a 512-d Fourier time map) produces 6 × 3,072 shift/scale/gate values per block (adaLN_modulation 512 → 18,432), plus a final 6,144-wide modulation. SwiGLU FFN with d_ff 8,192; untied input/output embeddings over the 49,152-token SmolLM2 vocabulary.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 49152,
"context_length": 2048,
"norm": "RMSNorm + AdaLN",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "SwaFlow is a fully open suite of hyperspherical (Riemannian) flow language models from AIST and Institute of Science Tokyo (Swallow lab, FRONTia program), trained from scratch on Dolma 3 Mix under one recipe: 150M/500M/1B/3B flow models plus autoregressive twins at 150M/500M/1B on the same data in the same order, with full training states released. Instead of predicting the next token, each model learns a continuous flow on the unit hypersphere from noise to clean token embeddings; generation integrates that velocity field (≈64 Euler steps at inference) for the entire sequence, and a per-sequence α conditions how much noise is left (α = 1 clean, α = 0 pure noise, trained on a static window up to 0.10). The 3B flagship is a 3.741B-parameter dense stack (measured exactly 3,741,325,312 from the FP32 safetensors header — embedding 151.0M + 28 × 122.7M blocks + output head 151.0M + 3.7M of modulation/σ maps) trained 3T tokens with uniform-α pretraining, then 1T tokens of clean-prefix mid-training to 4T, which is what lets a clean prefix steer generation (0.5-4B family table in the repo README). Weights are FP32 (15 GB single file), Apache-2.0, code at github.com/swallow-llm/swaflow-suite; the paper ('SwaFlow: A Fully Open Suite for Studying Riemannian Flow Language Models Across Training and Scale', Oba et al.) was not yet linked at release. The authors state the models are for studying the paradigm, not applications: every autoregressive twin, the 150M one included, beats the final 3B flow model on multiple-choice averages, and generated text is often incoherent.",
"sources": [
"https://github.com/swallow-llm/swaflow-suite",
"https://huggingface.co/tokyotech-llm/SwaFlow-3B-EMA",
"https://huggingface.co/tokyotech-llm/SwaFlow-3B-EMA/raw/main/config.json",
"https://huggingface.co/tokyotech-llm/SwaFlow-3B-EMA/raw/main/README.md",
"https://huggingface.co/collections/tokyotech-llm/swaflow-suite"
],
"confidence": "verified",
"attn_bullets": [
"No KV cache and no token-by-token decode: generation integrates the flow for the whole 2,048-token sequence (~64 Euler steps)",
"Attention is bidirectional — the model is never causal-masked, so every position sees every other position",
"AdaLN per block: a 512-d α/time embedding drives 6 × 3,072 shift/scale/gate vectors (α = 1 clean, α = 0 noise)",
"Clean-prefix mid-training (1T of 4T tokens) lets a clean prefix condition the denoising flow"
]
},
{
"id": "longcat-2-5",
"name": "LongCat-2.5",
"org": "Meituan",
"family": "LongCat",
"released": "2026-11",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 1600,
"params_active_B": 48,
"n_layers": 38,
"d_model": 8192,
"d_ff": 12288,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "sparse",
"attention_detail": "LongCat-2.0's ScMoE dual-path backbone, confirmed tensor-for-tensor: each of the 38 layers = 2 MLA blocks + 2 dense FFN (12,288) + 1 shortcut-connected MoE. self_attn.0 carries the LSA indexer (32 heads × 128, RMS key-norm, top-2,048) and self_attn.1 reuses its indices via cross-layer indexing; the streaming-aware budget keeps 1,024 recent tokens and 16 initial tokens. MLA: q_lora 1,536 / kv_lora 512, qk_nope 128 + qk_rope 64, v 128; partial-RoPE θ 1M, deepseek_yarn ×120 over an 8K base. 768 routed experts top-12 from a pool that also holds 128 zero-computation identity experts; the 3-layer MTP draft shares the same cross-layer index pass.",
"n_experts": 768,
"active_experts": 12,
"shared_experts": 0,
"vocab_size": 163840,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "LongCat discrete visual tokenizer (ViT 32L/1280d + 8-stage RQ)",
"encoder_params_B": 3.12,
"fusion": "early-fusion",
"notes": "32-layer 1,280-d ViT (16 heads, patch 14, temporal 2, four full-attention blocks at 7/15/23/31, window 112) produces 3,584-d patch features that an 8-stage residual VQ (8 codebooks × 16,384 codes at 3,584-d) turns into discrete visual tokens; eight 16,384 × 8,192 embedding tables (one per RQ stage) plus an 8,192-d bridge transformer map the codes into the LM embedding space. Video is decoded at 1 fps, up to 128 frames per clip. 3.12B tensors measured across the two mm shards (8.12 GB at mixed BF16/F32, includes VQ EMA buffers)."
},
"notes": "Meituan's native-multimodal successor to LongCat-2.0 — same 1.6T/48B scale, same 38-layer ScMoE backbone (2,334 tensors per layer, identical to 2.0), plus a 3.12B visual stack that tokenizes native-resolution images into RQ codes in the LongCat-Next lineage: visual tokens are aligned with text in one semantic space and ride the same embedding tables and MoE as everything else. 135B N-gram parameters in 16 over-tokenizer tables, 128 zero-compute identity experts in the routing pool, 3-layer MTP. Released BF16 (3.56 TB index ≈ 1.78T tensors incl. n-gram and visual tables; official count 1.6T); the card's W4A4 FlatQuant recipe is the INT4 NPU serving path for domestic accelerators, not the released weight format. Repo created 2026-11-04 and slipped past the Nov-27 catch-up sweep.",
"sources": [
"https://longcat.ai/blog/longcat-2.5/",
"https://huggingface.co/meituan-longcat/LongCat-2.5",
"https://huggingface.co/meituan-longcat/LongCat-2.5/raw/main/config.json",
"https://huggingface.co/meituan-longcat/LongCat-2.5/raw/main/model.safetensors.index.json",
"https://arxiv.org/abs/2603.27538"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "dsaidx",
"title": "LSA — sparse indexer (top-k token selection)",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"keynorm": "RMS",
"note": "streaming-aware budget · hierarchical block → token recall",
"cache": "CLI: one index pass serves 2 consecutive attention blocks; all 3 MTP draft steps reuse it"
},
"notes": [
"LSA indexer replaces DSA's lightning indexer",
"CLI: one index pass serves 2 attention blocks",
"1,024 recent + 16 initial tokens local budget"
]
},
{
"kind": "mla",
"title": "MLA base (2 blocks per layer, ScMoE dual-path)",
"p": {
"d": 8192,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "deepseek_yarn ×120",
"cache": "576 el/token per attn block × 76 blocks — LSA masks to the top-2048 selected tokens"
},
"notes": [
"each layer: 2 MLA + 2 dense FFN + 1 MoE",
"routing pool adds 128 zero-compute identity experts",
"vision: 8-stage RQ codes → 8 embedding tables"
]
}
],
"attn_bullets": [
"attention cost ≈ O(L·k), k = 2,048 — the indexer recalls candidates, MLA attends to the winners",
"visual tokens are discrete RQ codes aligned with text in one embedding space"
]
},
{
"id": "xing4-1-preview",
"name": "Xing4.1-Preview",
"org": "China Telecom",
"family": "Xing",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 285,
"params_active_B": 17,
"n_layers": 45,
"d_model": 4096,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 128,
"n_kv_heads": 128,
"head_dim": 192,
"attention": "sparse",
"attention_detail": "45 layers: 3 dense FFN layers (18,432) then 42 MoE layers; every layer is MLA + DSA. MLA q_lora 1,536 / kv_lora 512, qk_nope 128 + qk_rope 64, v 128, 128 heads. DSA (DeepSeek Sparse Attention): a 64-head × 128-d lightning indexer scores and selects the top-2,048 keys per query, so attention runs over a sparse 2K-token window inside a native 1M-token context (YaRN ×32 from a 32K base, θ 100K). 256 routed experts top-8 + 1 shared, sigmoid/noaux_tc routing, routed scale 2.5; 1 MTP layer (num_nextn_predict_layers 1).",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 131072,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "China Telecom's (TeleAI / Xingchen AGI Lab) 285B/17B agentic flagship, trained from scratch on 8,192 Ascend 910C chips with MindSpore — a deliberate wide-and-shallow redesign (45 layers at 4,096 hidden) chosen to raise arithmetic intensity for Ascend's cube units, with MLA + DSA adopted from DeepSeek V3.2 because matrix-heavy sparse attention suits the hardware better than linear-attention hybrids. The 131,072-token vocabulary was retrained on agent trajectories and code to cut token counts 16% (agent) / 23% (coding); native 1M context. BF16 release (573.2 GB index = 286.6B tensors vs the official 285B), Apache-2.0, full tech report arXiv 2611.22115. The README stresses it is not architecturally compatible with Xing4.0 — llama.cpp/KTransformers do not apply.",
"sources": [
"https://arxiv.org/abs/2611.22115",
"https://huggingface.co/XingChen-AGI/Xing4.1-Preview",
"https://huggingface.co/XingChen-AGI/Xing4.1-Preview/raw/main/config.json",
"https://huggingface.co/XingChen-AGI/Xing4.1-Preview/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "dsaidx",
"title": "DSA — sparse indexer (top-k token selection)",
"p": {
"iheads": 64,
"idim": 128,
"topk": 2048,
"keynorm": "RMS",
"note": "lightning indexer · top-2,048 per query",
"cache": "one sparse pass over the 1M-token context"
},
"notes": [
"DSA selects top-2,048 keys per query",
"indexer: 64 heads × 128, RMS key-norm",
"same sparse-attention recipe as DeepSeek V3.2"
]
},
{
"kind": "mla",
"title": "MLA (all 45 layers)",
"p": {
"d": 4096,
"nh": 128,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "YaRN ×32 (32K→1M)",
"cache": "576 el/token · 45 attention layers"
},
"notes": [
"3 dense layers (18,432) + 42 MoE layers",
"256 experts top-8 + 1 shared · sigmoid routing",
"wide-and-shallow: 45L at 4,096 hidden"
]
}
],
"attn_bullets": [
"DSA selects top-2,048 keys per query — attention cost ≈ O(L·2048) at 1M context",
"trained on 8,192 Ascend 910C with MindSpore; custom 131K agent/code vocabulary"
]
},
{
"id": "duo-1-2",
"name": "Duo 1.2 (Reciprocal World Model)",
"org": "InclusionAI",
"family": "Duo",
"released": "2026-11",
"license": "MiniMax H3 Community License (excludes local deployment in US/EU/UK/KR)",
"modality": "video-gen",
"decoder_type": "DiT (audio-video diffusion transformer)",
"params_total_B": 73.2,
"params_active_B": 73.2,
"n_layers": 50,
"d_model": 5376,
"d_ff": 14336,
"d_ff_moe": null,
"n_heads": 56,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MHA",
"attention_detail": "Two-module reciprocal world model — measured system total 73.2B = 33.14B Realization + 33.36B Intent + 0.70B deCFG LoRA + 2.60B video VAE + 0.15B audio VAE + 2.35B Qwen3-ASR recognizer + 0.92B forced aligner + 0.02B intent adapter. Realization is a 50-layer / 5,376-d single-stream joint audio-video diffusion transformer initialized from MiniMax-H3 Ref2VA: 56 heads x 128 = 7,168 inner dim, per-head QK-RMSNorm, SwiGLU 14,336, per-modality AdaLN (6 modulation vectors per stream, 96,768-wide), 2 text-refiner blocks, 3D MM-RoPE, 24-channel video latents (patch 1x2x2) and 32-channel audio latents, plus a rank-128 (= 2 x 64 conditional / unconditional) deCFG LoRA over 6 modules of all 50 blocks. Intent is a Qwen3-VL-32B backbone (64 layers / 5,120-d, 64 Q / 8 KV x 128, FFN 25,600, vocab 151,936, 262,144-token context, 27L x 1,152 ViT with 2x2 merge and deepstack taps at layers 8/16/24) carrying an r=8, alpha=16 LoRA on q/k/v/o/lm_head and four duplex control tokens; it emits a speak token plus text or a wait token once per 708-ms chunk (17 frames at 24 fps, mapped to 5 video + 29 audio latent frames), and its layer-50 hidden states are projected to the Realization width as the chunk intent states. Module-specific attention masks keep every chunk causal: noisy assistant media see only completed clean history plus their own chunk's intent states, never future chunks.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "3D MM-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Ant Group inclusionAI full-duplex audio-visual world model (arXiv 2611.15131; paper Nov 11, weights Nov 12-13 2026, Duo 1.2 quality refresh in the same repos, v2 promised). The Reciprocal World Model framing splits cognition from expression: Intent is an autoregressive Qwen3-VL-32B policy that decides each 708-ms chunk whether to speak or wait, Realization is a MiniMax-H3-Ref2VA diffusion transformer that generates stereo audio and video jointly in the latent space, and the two are synchronized on one chunk timeline. Trained with dual rollout distillation on self-generated intent tokens and synthesized media histories to close the train/inference gap; 50 Euler steps at flow shift 1.0 (the v1.0 distilled sibling runs 4 steps at shift 5.0). This is a research preview of spontaneous conversation with interruptions, not a general text-to-video model; the 1.2 bundle is 153.5 GB (BF16 backbones, F32 codecs and deCFG LoRA) shipped as an HF-format backbone plus a DCP realization shard, Intent adapter, video/audio VAE, Qwen3-ASR recognizer and forced aligner. Weights were initialized from MiniMax-H3, so the H3 Community License and its excluded territories apply. Siblings Duo-1.0-causal-base / -distill / -distill-quant are the v1.0 release.",
"sources": [
"https://arxiv.org/abs/2611.15131",
"https://github.com/inclusionAI/Duo",
"https://github.com/inclusionAI/Duo/blob/main/docs/architecture.md",
"https://huggingface.co/inclusionAI/Duo-1.2-causal-base",
"https://huggingface.co/inclusionAI/Duo-1.2-causal-base/resolve/main/realization/complete.json",
"https://huggingface.co/inclusionAI/Duo-1.2-causal-base/resolve/main/intent/config.json",
"https://huggingface.co/inclusionAI/Duo-1.2-causal-base/resolve/main/realization/backbone/config.json"
],
"confidence": "verified",
"param_check_exempt": "multi-stack (Realization 33.14B + Intent 33.36B + codecs 2.75B + speech 3.27B + deCFG LoRA 0.70B measured from safetensors headers)",
"attn_modules": [
{
"kind": "gqa",
"title": "Intent block (×64 — Qwen3-VL-32B duplex policy)",
"p": {
"d": 5120,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "3D MRoPE (t,h,w) · θ 5e6",
"qknorm": "per-head QK-RMSNorm",
"cache": "on — autoregressive, 262,144-token context"
},
"notes": [
"Qwen3-VL-32B backbone · ViT 27L×1152 · patch 16",
"LoRA r8 · q,k,v,o + lm_head (21M)",
"tokens: blank / speak / wait / chunk_708",
"emits speak or wait every 708 ms",
"layer-50 states → 5,376-d intent states",
"user input visible only through chunk k−1"
]
}
]
},
{
"id": "amazon-ergo",
"name": "Amazon Ergo",
"org": "Amazon",
"family": "Ergo",
"released": "2026-12",
"license": "Amazon Ergo Open-Weights License",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 1100,
"params_active_B": 55,
"n_layers": 64,
"d_model": 8192,
"d_ff": 32768,
"d_ff_moe": 4096,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "48 sliding-window GQA layers (window 512, RoPE theta 1M) with every 4th layer global: 16 full-context GQA layers that use no position embeddings at layers 4/8/.../64 (global_attention_every_n_layers counts from 1, so the last layer is global). All layers: fused QKV (64 Q / 8 KV x 128), per-head QK-RMSNorm, standard softmax, no attention sink. Each sublayer is pre-normed, post-normed, then added back through a learned per-dimension residual gate (branch gate sigmoid(w); residual gate sqrt(1+g)*exp(-softplus(w)/2)) rather than a plain residual add.",
"attention_split": {
"parts": [
{
"name": "Sliding GQA",
"n": 48,
"type": "sliding",
"sub": "win 512 · RoPE"
},
{
"name": "Global GQA",
"n": 16,
"type": "global",
"sub": "NoPE · full ctx"
}
],
"pattern": "sssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssgsssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 262144,
"context_length": 1048576,
"norm": "RMSNorm (sandwich)",
"norm_placement": "pre",
"pos_encoding": "RoPE + NoPE",
"activation": "ReLU² (relu2)",
"tie_embeddings": false,
"vision": null,
"notes": "Amazon Frontier Model Research's first open-weights frontier model (launch blog Dec 1 2026; BF16/MXFP8 repos Nov 27, MXFP4 repo Nov 23): a text-only coding/agentic MoE with 1.1T total and 55B active parameters, 64 layers, a 262,144-token vocabulary and a 1M-token context (128K max output). 48 sliding-window layers (window 512, RoPE) alternate with 16 global NoPE layers; the MoE uses 256 routed experts top-8 plus one 8,192-wide shared expert, ReLU-squared expert MLPs with a per-expert output RMSNorm, a sigmoid router with e_score_correction_bias and routed scaling sqrt(8) (aux-loss-free balancing), fused QKV with per-head QK-RMSNorm, and a learned per-dimension residual gate on both sublayers. Index metadata gives 2.2157 TB BF16 = 1,107.8B params. Released BF16 (2.22 TB), MXFP8 (1.17 TB) and MXFP4 (626 GB); Amazon Ergo Open-Weights License; evaluated under Amazon's Frontier Model Safety Framework.",
"sources": [
"https://www.aboutamazon.com/amazon-ergo",
"https://huggingface.co/Amazon-FMR/Ergo-bf16",
"https://huggingface.co/Amazon-FMR/Ergo-bf16/raw/main/config.json",
"https://huggingface.co/Amazon-FMR/Ergo-bf16/raw/main/model.safetensors.index.json",
"https://raw.githubusercontent.com/huggingface/transformers/main/src/transformers/models/ergo/configuration_ergo.py",
"https://raw.githubusercontent.com/huggingface/transformers/main/src/transformers/models/ergo/modeling_ergo.py"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "swa",
"title": "48 sliding + 16 global GQA layers — RoPE locally, NoPE globally",
"p": {
"variants": [
{
"n": 48,
"name": "sliding GQA",
"type": "sliding",
"span": "win",
"frac": 0.25,
"spanLabel": "window 512",
"sub1": "64Q / 8KV × 128 · RoPE theta 1M",
"sub2": "per-head QK-RMSNorm"
},
{
"n": 16,
"name": "global GQA",
"type": "global",
"span": "full",
"spanLabel": "full 1M",
"sub1": "64Q / 8KV × 128 · NoPE",
"sub2": "every 4th layer (4, 8, … 64)"
}
],
"common": [
"fused QKV → split 64 Q / 8 KV / 8 KV",
"learned per-dim residual gate on both sublayers",
"sandwich RMSNorm: pre + post on attention and FFN"
],
"cache": "sliding: 512 tokens × 8 KV heads · global: unbounded 8 KV heads"
},
"notes": [
"No attention sink",
"σ(w) branch gate · √(1+g)·e^(−softplus(w)/2) skip gate"
]
}
]
},
{
"id": "infix-v1-base",
"name": "InfiX-V1-base",
"org": "InfiX AI",
"family": "InfiX",
"released": "2026-11",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 209.6,
"params_active_B": 14.4,
"n_layers": 42,
"d_model": 4096,
"d_ff": 15488,
"d_ff_moe": 1408,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "Ten 3:1 hybrid blocks — three sliding-window GQA layers then one full-attention GQA layer — plus a final full-attention layer: 30 SWA + 12 FA. FA layers are 64 Q / 4 KV x 128; SWA layers are deliberately enlarged to 80 Q / 8 KV with head_dim 192 (v 128), and the report's ablation shows this closes the gap to a full-attention baseline. Partial RoPE on the first 64 dims (0.5 of FA heads, 0.334 of SWA heads; theta 10M FA / 50K SWA), per-head QK-RMSNorm, learnable per-head attention sink added only to the softmax denominator (gpt-oss style), learnable softmax, window 512.",
"attention_split": {
"parts": [
{
"name": "SWA GQA",
"n": 30,
"type": "sliding",
"sub": "win 512 · 8KV"
},
{
"name": "Full GQA",
"n": 12,
"type": "global",
"sub": "full · sink"
}
],
"pattern": "fsssfsssfsssfsssfsssfsssfsssfsssfsssfsssff",
"pattern_map": {
"s": "sliding",
"f": "global"
}
},
"n_experts": 288,
"active_experts": 13,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "InfiX AI's 209.6B/14.4B base model (repo Nov 20 2026, tech report in-repo), pre-trained on 13.36T tokens with PACE: InfiGrow grows the model in four steps (width: more and hotter experts, top-k up; depth: stacked layers preserving the 3:1 SWA/FA interleave), InfiCoScale co-scales data difficulty and diversity per stage, and InfiEPFlow is a communication-aware expert-parallel load balancer. Final shape: 42 layers, 288 routed experts top-13 plus 1 shared expert (1,408-d each), first layer dense (15,488-d FFN), 262,144-token vocabulary, 262K context. Every layer carries a learnable attention sink; late layers clamp SwiGLU to +/-16 (swiglu_limits). Index metadata 421.3 GB BF16 = 210.7B incl. embeddings (209.6B without). The tech report describes a 5-layer DFlash2 drafter (7-token blocks, top-16 selector, 1,024-position context) for speculative decoding; it is not in the released safetensors index. MIT; base checkpoint for continued pre-training/post-training.",
"sources": [
"https://huggingface.co/InfiX-ai/InfiX-V1-base/resolve/main/InfiX_V1_Tech_Report.pdf",
"https://huggingface.co/InfiX-ai/InfiX-V1-base",
"https://huggingface.co/InfiX-ai/InfiX-V1-base/raw/main/config.json",
"https://huggingface.co/InfiX-ai/InfiX-V1-base/raw/main/model.safetensors.index.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "swa",
"title": "30 SWA + 12 full GQA — enlarged SWA heads, learnable sinks",
"p": {
"sink": true,
"variants": [
{
"n": 30,
"name": "SWA GQA",
"type": "sliding",
"span": "win",
"frac": 0.25,
"spanLabel": "window 512",
"sub1": "80Q / 8KV × 192 (v 128)",
"sub2": "partial RoPE 0.334 · theta 50K"
},
{
"n": 12,
"name": "full GQA",
"type": "global",
"span": "full",
"spanLabel": "full 262K",
"sub1": "64Q / 4KV × 128",
"sub2": "partial RoPE 0.5 · theta 10M"
}
],
"common": [
"learnable per-head sink added to softmax denominator",
"per-head QK-RMSNorm · learnable softmax",
"10 × (3 SWA + 1 FA) blocks, plus a final FA layer"
],
"cache": "SWA: 512 tokens × 8 KV heads · FA: unbounded 4 KV heads"
},
"notes": [
"SWA heads enlarged per ablation to close the full-attn gap",
"sink = virtual token with learnt logit"
]
}
]
},
{
"id": "eka-1",
"name": "EKA-1",
"org": "Soket AI",
"family": "EKA",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 26.3,
"params_active_B": 3.6,
"n_layers": 52,
"d_model": 2688,
"d_ff": null,
"d_ff_moe": 1856,
"n_heads": 32,
"n_kv_heads": 32,
"head_dim": 192,
"attention": "hybrid",
"attention_split": {
"parts": [
{
"name": "Mamba-2",
"n": 23,
"type": "linear",
"sub": "SSM · state 128"
},
{
"name": "MLA",
"n": 6,
"type": "MLA",
"sub": "latent KV"
},
{
"name": "MoE FFN",
"n": 23,
"type": "SW",
"sub": "no attn"
}
],
"pattern": "MEMEM*EMEMEM*EMEMEM*EMEMEM*EMEMEM*EMEMEMEM*EMEMEMEME",
"pattern_map": {
"M": "linear",
"E": "SW",
"*": "MLA"
}
},
"attention_detail": "Three block types: 23 Mamba-2 (state 128, conv k4), 23 MoE-only FFN, 6 MLA (32 heads, q/kv 512/256); MLA-only RoPE.",
"n_experts": 128,
"active_experts": 6,
"shared_experts": 1,
"param_check_exempt": "single-purpose layer stack: 23 Mamba-2 + 6 MLA attention-only layers and 23 MoE-only layers — the decoder formula assumes every layer carries both; measured BF16 safetensors census = 26,300,483,392 params (26.30B, matches claimed)",
"vocab_size": 256000,
"context_length": 65536,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Soket AI's Project EKA model, funded by the IndiaAI Mission and released under Apache-2.0: a 26.3B-total / 3.6B-active hybrid trained on 8.93T tokens (6.52T pretrain + 630B mid-train/anneal + 1.78T SFT) with a 256K-vocabulary Unigram tokenizer tuned for Indic and Global South languages. RASLNet keeps mixers and FFNs in separate blocks instead of fusing them, so a token passes through exactly 6 attention layers out of 52: Mamba-2 slots carry 64 heads x 64 (= 4,096 inner), state 128, 8 groups, conv kernel 4 and in_proj x/z/dt/B/C with a z-gate; MLA slots use q_lora 512, kv_lora 256, qk_nope 128 + qk_rope 64 = 192, v 128, q/kv layernorms on the LoRA latents, RoPE theta 10,000 and YaRN x16 from a 4,096-token base window. LatentMoE: 128 routed experts top-6 computed in a 1,344-d latent (fc1/fc2 latent projections around the expert stack) plus one 3,712-d shared expert; sigmoid router with noaux_tc bias correction (topk_group 1, n_group 1) and routed scaling 2.5. Untied 256K embedding and LM head; one MTP layer (1.03B) ships in the checkpoint. Measured 26,300,483,392 params from the single-file BF16 safetensors header (26.30B claimed); the 3.6B active figure excludes the MTP head at inference.",
"sources": [
"https://soket.ai/project-eka",
"https://huggingface.co/soketlabs/EKA-1",
"https://huggingface.co/soketlabs/EKA-1/raw/main/config.json",
"https://huggingface.co/soketlabs/EKA-1/raw/main/modeling_eka.py"
],
"confidence": "verified"
},
{
"id": "minicpm5-15b-a2-5b",
"name": "MiniCPM5 15B-A2.5B",
"org": "OpenBMB",
"family": "MiniCPM5",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 15,
"params_active_B": 2.5,
"n_layers": 28,
"d_model": 2048,
"d_ff": 8192,
"d_ff_moe": 512,
"n_heads": 32,
"n_kv_heads": 2,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "28 gated-GQA layers: q_proj emits 4,096 query + 4,096 gate values (32 Q heads x 128, sigmoid gate on the attention output before o_proj), only 2 KV heads x 128 (16:1 Q:KV sharing, 256-dim KV per layer), no q/k-norm, full RoPE theta 5M over 524,288 tokens. Layer 0 is a dense SwiGLU FFN (8,192); layers 1-27 are MoE.",
"n_experts": 160,
"active_experts": 16,
"shared_experts": 1,
"vocab_size": 130560,
"context_length": 524288,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "OpenBMB's on-device agent model and the first MiniCPM5 flagship: a deliberately fine-grained MoE — 160 routed experts with only 512-wide expert FFNs, 16 routed + 1 shared per token, so the 16 active experts together span just 8,192 intermediate dims while the checkpoint stays 15B. Sigmoid router with aux-loss-free bias correction (e_score_correction_bias per layer) and routed scaling 3.66; 1 dense layer, 512K context, 130,560-token untied vocab. Trained for edge deployment with native expert-prefetch routing (LES 1.0 lineage), reaching 52 tok/s on an iPhone; RL + 22-teacher on-policy distillation post-training, CMO 2026 gold-medal certified. Measured 15.00B params from the BF16 safetensors index (30.0 GB); the Base/Midtrain/SFT/LiteRT/MLX/GGUF/DSpark repos are derivatives of this architecture.",
"sources": [
"https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B",
"https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B/raw/main/config.json",
"https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B/raw/main/model.safetensors.index.json",
"https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B/raw/main/README.md",
"https://github.com/OpenBMB/MiniCPM"
],
"confidence": "verified",
"dense_first_layers": 1
},
{
"id": "molmo3-8b",
"name": "Molmo3 8B",
"org": "Allen AI",
"family": "Molmo",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 8.7,
"params_active_B": 8.7,
"n_layers": 36,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "36 Qwen3-8B decoder blocks: GQA 32 Q / 8 KV x 128 with per-head QK-RMSNorm (qk_norm_type qwen3), SwiGLU 12,288, RoPE theta 1M over a 16,384-token window, untied 152,064-token embedding. Image tokens attend bidirectionally inside their own span (no causal mask within an image), which is why the model runs on sdpa/flex/eager but not flash-attn.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 152064,
"context_length": 16384,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "SigLIP 2 so400m (25L x 1152d, patch 14)",
"encoder_params_B": 0.38,
"fusion": "adapter",
"notes": "25-layer, 1,152-dim ViT (16 heads x 72, 4,304 FFN, GELU-tanh, 729 learned positions for 378px images) initialized from SigLIP 2 so400m and retrained. Ai2's connector pools features from vision layers 18 and 24 over 9 learned positions (image_pooling_2d) and projects them into the 4,096-dim decoder (78.6M projector + 8.0M pooling), with learned 2-D positional embeddings. Dedicated pointing heads sit on top: patch/point queries with pointer-RoPE (theta 50K), a subpatch conv stack, mask queries plus mask-affinity conv, and a 2-step mask-diffusion decoder, so outputs include points, COCO masks, depth, surface normals and 3-D boxes alongside text."
},
"notes": "Ai2's fully open spatial/3D VLM: a stock Qwen3-8B text stack (36L x 4,096, GQA 32/8) bolted to a retrained SigLIP 2 so400m tower through a 9-position pooling adapter, with extra heads for 2-D/3-D grounding, segmentation and surface normals. The LM is unchanged from Qwen3-8B; the novelty is the token interface (image/point/subpatch/seg-mask special tokens, bidirectional image attention) and the mask-diffusion segmentation decoder. FP32 release — 8.695B params all-F32 (34.78 GB index), vision 0.38B + connector 0.09B + pointing heads ~0.02B outside the LM formula. Sibling Molmo3-4B initializes from Qwen3-4B; MolmoWeb2-4B/9B are a separate web-agent line.",
"sources": [
"https://allenai.org/blog/molmo3",
"https://huggingface.co/allenai/Molmo3-8B",
"https://huggingface.co/allenai/Molmo3-8B/raw/main/config.json",
"https://huggingface.co/allenai/Molmo3-8B/raw/main/model.safetensors.index.json",
"https://github.com/allenai/molmo3"
],
"confidence": "verified"
},
{
"id": "qwen4-35b-a3b",
"name": "Qwen4-35B-A3B",
"org": "Alibaba",
"family": "Qwen4",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 35,
"params_active_B": 3,
"n_layers": 40,
"d_model": 2048,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "10 × [3 Gated DeltaNet → 1 Qwen Sparse Attention] blocks over 40 layers: 30 GDN linear layers (16 QK / 32 V heads × 128, short conv k4, fp32 recurrent state) plus 10 QSA sparse layers (16 Q / 2 KV × 256, sigmoid output gate, partial RoPE 64/256 with interleaved mRoPE 11/11/10; lightning indexer MQA 4 Q / 1 shared K head × 128 selects 512 blocks = 2,048 tokens, compress ratio 4).",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 248320,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen4 ViT (27 layers, hidden 1,152, 16 heads, patch 16)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "SigLIP-so400m-shaped tower: 27 layers, 1,152 hidden, 4,304 FFN, GELU-tanh, patch 16, temporal patch 2, 2x2 spatial merge projecting into the 2,048-dim decoder; 2,304 learned position embeddings."
},
"notes": "The first open-weight Qwen4 model and the small member of the generation whose flagship Qwen4-Max is API-only: 35B total / 3B active, plus a 20B n-gram embedding table (10M bigram/trigram entries x 2,048 indexed at layer 2, 8 heads per n-gram in 128 shards) and a 2B MTP head, so the BF16 checkpoint indexes 56.82B across 33 shards. The architecture is the Qwen4 stack introduced with Qwen3.8-Flash-Next, scaled down and retuned: 10 repeated [3 Gated DeltaNet + 1 QSA] blocks, 256 experts top-8 + 1 shared with deliberately narrow 512-wide expert FFNs, sigmoid output gate, and 4-branch rank-256 gated residuals (hyper-connections). Native 1,048,576-token context with interleaved mRoPE; 248,320-token padded untied vocab. Apache-2.0, post-trained for long-horizon agentic work with reasoning_effort control.",
"sources": [
"https://huggingface.co/blog/qwen4",
"https://huggingface.co/Qwen/Qwen4-35B-A3B",
"https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/main/config.json",
"https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/main/model.safetensors.index.json",
"https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/main/README.md"
],
"confidence": "verified",
"attn_bullets": [
"N-gram embeddings: 10M bigram/trigram entries (20B params) at layer 2",
"Gated residual: 4 branches, rank-256 bottleneck — read + write gates",
"MTP: 1 full-attention layer (theta 10M), trained multi-step"
],
"attention_split": {
"parts": [
{
"name": "Gated DeltaNet",
"n": 30,
"type": "linear",
"sub": "16QK/32V × 128 · conv 4"
},
{
"name": "QSA sparse",
"n": 10,
"type": "sparse",
"sub": "16Q/2KV × 256"
}
],
"pattern": "lllslllslllslllslllslllslllslllslllsllls",
"pattern_map": {
"l": "linear",
"s": "sparse"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (30 layers)",
"p": {
"d": 2048,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 2048 → 8192 · in_proj_z → gate",
"projSub": "split projections · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNorm ⊗ SiLU(z)",
"outSub": "→ out_proj",
"cacheline": "no KV cache on linear layers — state 32×128×128 ≈ 0.52M el (fp32) + conv 4×8192"
}
},
{
"kind": "msa",
"title": "QSA — Qwen Sparse Attention (10 layers)",
"p": {
"d": 2048,
"nq": 16,
"nkv": 2,
"dh": 256,
"iheads": 4,
"idim": 128,
"topk": 512,
"block": 4,
"budget": 2048,
"group": 8,
"blockSub": "block-level scoring",
"qsub": "per-head QK-norm · partial RoPE 64/256",
"cache": "indexer MQA: 4 Q heads / 1 shared K head × 128 — 4-token micro-blocks, 512 blocks"
},
"notes": [
"block-level selection instead of per-token top-k",
"full_attention_interval 4 — every 4th layer",
"sigmoid output gate on the attention result"
]
}
]
},
{
"id": "flung-8b",
"name": "FLUNG 8B",
"org": "Black Forest Labs",
"family": "FLUNG",
"released": "2026-12",
"license": "CC BY-NC 4.0",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 9.03,
"params_active_B": 9.03,
"n_layers": 34,
"d_model": 3584,
"d_ff": 9600,
"d_ff_moe": null,
"n_heads": 56,
"n_kv_heads": 56,
"head_dim": 64,
"attention": "MHA",
"attention_detail": "34 FLUX-style blocks: fused-QKV full multi-head attention (56 heads x 64, QK-RMSNorm, RoPE theta 10,000) with no causal mask — bidirectional inside the current 128-token block and over every committed block read from a per-layer KV cache. Two zero-init adaLN modulators per block produce shift/scale/gate for the attention and SwiGLU (9,600) sublayers; a separate flow-velocity head plus reference-time embedding implement the flow-map jump.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 151936,
"context_length": 16384,
"norm": "LayerNorm + adaLN",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"param_check_exempt": "flow-transformer block carries two 10,752x3,584 adaLN modulators (2.62B) plus flow-map/self-conditioning heads outside the decoder formula; measured BF16 safetensors census = 9,032,087,168 params (7.9B excluding embedding + output head)",
"notes": "Black Forest Labs' first language model, released as a research artifact: FLUX's flow-matching machinery applied to text. Tokens are represented as L2-normalized learned embeddings (151,936 x 3,584, sphere init, scale 1.2); each 128-token block starts as Gaussian noise and is denoised over 64 linear-time steps with SDE backtracking and self-conditioning, committed by argmax and then cached as clean K/V context for the next block — 4.8 tokens per forward pass by default (6.5 with early stop). Flow-map distillation (ref-time embedding + zero-init velocity head) allows 32-64 step jumps. Trained on ~1T open tokens: 0.82T pretraining, 200B mid-training, 4.7B SFT, guidance/flow-map distillation, then DPO and GRPO. Official 7.9B parameters excluding embeddings; the BF16 checkpoint measures 9.03B including the untied 151,936 x 3,584 embedding and output head, both outside most of the block stack's parameter mass. 16,384-token training context, Qwen2.5 BPE vocabulary. CC BY-NC 4.0 — not for commercial deployment.",
"sources": [
"https://arxiv.org/abs/2612.06003",
"https://huggingface.co/black-forest-labs/flung-8b",
"https://huggingface.co/black-forest-labs/flung-8b/raw/main/README.md",
"https://huggingface.co/black-forest-labs/flung-8b/raw/main/config.json",
"https://huggingface.co/black-forest-labs/flung-8b/raw/main/modeling_flung.py"
],
"confidence": "verified",
"attn_bullets": [
"Semi-autoregressive: 128-token blocks denoised in parallel, committed by argmax, then read back through the KV cache — never causal-masked",
"Two zero-init adaLN modulators per block (2 x 10,752 x 3,584) account for 2.62B of the 9.03B total",
"Self-conditioning: the previous clean estimate re-enters the input through a 2d → d projection at every step",
"Flow-map head + reference-time embedding turn 64-step denoising into 32-64 large jumps"
]
},
{
"id": "ling-3-2-flash",
"name": "Ling-3.2-flash",
"org": "InclusionAI",
"family": "Ling",
"released": "2026-12",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 560,
"params_active_B": 25,
"n_layers": 72,
"d_model": 4096,
"d_ff": 10240,
"d_ff_moe": 1280,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "7:1 hybrid-linear — 63 KDA (Kimi-style Delta Attention) layers interleaved with 9 gated-MLA full-attention layers at indices 7/15/…/71 (verified from the safetensors index: only those layers carry q_a_proj / kv_a_proj_with_mqa). KDA: 64 heads × 128, depthwise causal conv k=4 on q/k/v, per-channel decay f_proj 4096→8192 with per-head A_log + dt_bias, safe gate bounded by kda_lower_bound −5, full-rank sigmoid output gate g_proj 4096→8192, o_norm RMSNorm(128); no RoPE — position comes from the recurrence. Gated MLA: q_a_proj 4096→1536 + q_a_layernorm, q_b_proj → 64×192 (128 nope + 64 rope), kv_a_proj_with_mqa → 512-d latent + 64-d shared rope key, kv_b_proj → 64×256 (128 nope-k + 128 v), head-wise sigmoid output gate (gated_attention_proj_granularity_type: head_wise); partial RoPE factor 0.5 on the 64-d slot with mrope_section [8,12,12] (t/h/w) for image and video tokens, rope_theta 6e6.",
"n_experts": 512,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 157184,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial M-RoPE (MLA layers only)",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen3-MoE-ViT (27L × 1152d, patch 16)",
"encoder_params_B": 0.45,
"fusion": "MLP projector",
"notes": "Native image + video input. 27-layer ViT (16 heads, GELU-tanh, 4,304 FFN, 2,304 learned position embeddings, temporal patch 2) → 2×2 patch merger (LayerNorm 1,152 → 4,608) → 2-layer linear_proj MLP (4,608 → 4,096 → 4,096) into the 4,096-d decoder stream; measured 451.6M BF16 params for model.visual + linear_proj from the shard header. mrope_section [8,12,12] splits the 64 rope dims across time/height/width (VideoRoPE); deepstack disabled."
},
"notes": "Ant Group InclusionAI's native-multimodal successor to Ling-3.1-flash: the same 560B / 25B-active hybrid-linear MoE text backbone (63 KDA + 9 gated MLA, 512 experts top-8 + 1 shared, 4 dense head layers) now paired with a 0.45B Qwen3-MoE-ViT tower for text, image and video input, taking DeepSWE from 59.7% to 72.1%, Terminal-Bench-Science 0.1 from 4.3% to 19.1% and the Artificial Analysis Intelligence Index v5.0.2 from 30 to 33. Native 262,144-token window extended to 1,048,576 via YaRN ×4 in the official SGLang/vLLM recipes. Ultra-sparse expert layer: sigmoid scoring with aux-loss-free expert_bias, 8 groups / top-4 group-limited, routed_scaling 2.5, normalized top-k, fp32 router; first 4 layers dense (d_ff 10240); SwiGLU clamped to limit 10 on the last 7 expert layers and last 8 shared-expert layers. Shipped FP8 (e4m3, 128×128 block-wise, dynamic activation quant; 54 shards, index total_size 574.66 GB ≈ 560B params × 1 byte — vision tower, merger, lm_head, router gates and KDA b_proj kept BF16/F32). Carries one MTP (NEXTN) layer, materialized as index layer 72 (enorm/hnorm/eh_proj). MIT; day-0 SGLang (lmsysorg/sglang:ling-3.2-flash) + vLLM with the ling3 reasoning/tool parsers.",
"sources": [
"https://huggingface.co/inclusionAI/Ling-3.2-flash",
"https://huggingface.co/inclusionAI/Ling-3.2-flash/raw/main/README.md",
"https://huggingface.co/inclusionAI/Ling-3.2-flash/raw/main/config.json",
"https://huggingface.co/inclusionAI/Ling-3.2-flash/resolve/main/model.safetensors.index.json",
"https://huggingface.co/inclusionAI/Ling-3.2-flash/resolve/main/model-00001-of-00054.safetensors (BF16 shard header census)",
"https://docs.sglang.io/cookbook/autoregressive/InclusionAI/Ling-3.2-flash"
],
"confidence": "verified",
"attn_bullets": [
"native multimodal — 0.45B Qwen3-MoE-ViT tower (27L, 1,152d, patch 16) → 4,608-d merger → 2-layer MLP into the 4,096-d stream",
"KDA layers carry no KV cache (recurrent state 64×128×128 ≈ 1.05M el each); only the 9 MLA layers cache anything (576 el/token/layer)",
"512 experts top-8 + 1 shared (sigmoid + aux-loss-free expert_bias, 8 groups / top-4, routed_scaling 2.5); 4 dense head layers (d_ff 10240)",
"1M-token context via YaRN ×4 over the 262K native window (official SGLang/vLLM recipes)",
"FP8 e4m3 128×128 block-wise release; vision tower, merger, router, KDA b_proj and lm_head stay BF16/F32",
"one MTP (NEXTN) layer materialized as index layer 72 — shipped in the checkpoint, disabled by default at inference"
],
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 63,
"type": "linear",
"sub": "delta rule · conv k4 · gated"
},
{
"name": "Gated MLA",
"n": 9,
"type": "MLA",
"sub": "latent KV 512 · M-RoPE"
}
],
"pattern": "kkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkm",
"pattern_map": {
"k": "linear",
"m": "MLA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — Kimi Delta Attention (63 layers)",
"p": {
"d": 4096,
"kh": 64,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "q / k / v projections 4096 → 8192",
"projSub": "β: b_proj → 64 · decay: f_proj → 8192 (no LoRA)",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← Diag(e^g)·S + β·k⊗(v − (Diag(e^g)S)ᵀk)",
"decayName": "per-channel decay Diag(e^g)",
"decaySub": "g = −5·σ(·) ∈ (−5, 0)",
"beta": "β = σ(b) per head ∈ (0,1)",
"out": "o = Sᵀq → RMSNorm(128) ⊗ σ(g_proj h)",
"outSub": "full-rank gate → o_proj 8192 → 4096",
"cacheline": "no KV cache — recurrent state 64 × 128 × 128 ≈ 1.05 M el + 3 conv states (8192 × 4) per layer"
},
"notes": [
"same KDA kernel family as Kimi K3 / Ling-3.0-flash-VL (per-channel diagonal decay, kda_safe_gate)",
"no_kda_lora: f_proj / g_proj run directly from the 4096-d hidden state (8192 = 64×128)",
"q,k L2-normalized in kernel · position comes from the recurrence — no RoPE on KDA layers"
]
},
{
"kind": "mla",
"title": "Gated MLA + M-RoPE (9 layers — every 8th)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": false,
"gate": "σ(g_proj h) per head",
"cache": "576 el/token × 9 MLA layers ≈ 10 KB/token — only these layers cache anything"
},
"notes": [
"q_a_proj 4096 → 1536 latent + q_a_layernorm; q_b_proj expands to 64 × 192 (128 nope + 64 rope)",
"kv_a_proj_with_mqa → one 512-d MQA latent + 64-d shared rope key; kv_b_proj → 64 × 256",
"partial RoPE factor 0.5 (64 of 128 q/k dims) with mrope_section [8,12,12] for image/video tokens, rope_theta 6e6, rope_interleave",
"head-wise sigmoid output gate before dense 8192 → 4096"
]
}
]
},
{
"id": "vidu-s3",
"name": "Vidu S3 (133B-A24B)",
"org": "Shengshu",
"family": "Vidu S3",
"released": "2026-12",
"license": "Vidu S3 Community License",
"modality": "video-gen",
"decoder_type": "DiT (video diffusion transformer)",
"params_total_B": 132.8,
"params_active_B": 24,
"n_layers": 29,
"d_model": 4096,
"d_ff": 24576,
"d_ff_moe": 1920,
"n_heads": 32,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MMDiT",
"attention_detail": "29-block joint video+audio+text DiT with block-causal attention for streaming: each stream keeps its own projections (video 48-ch Wan2.2-VAE latents → 4,096; speech 768-d Wav2Vec2 + 64-d DAC latents → 4,096; text 3,584-d T5Gemma-9B → 4,096) and all streams meet in one joint softmax (32 heads × 128) under M-RoPE over time/height/width (rope_interpolate_factor 8.33). The temporal mask is block-causal — one ≈0.5 s chunk per step, KV cache holding an attention sink plus a sliding window of recent chunks (LongLive recipe), reached from the bidirectional S3 base by Hybrid Forcing + Self-Replay Forcing. AdaLN modulation (16,384-wide per-stream modulate_proj) conditions every block on the flow-matching timestep. Block 0 keeps a dense 24,576-wide FFN; blocks 1-28 replace the video FFN with a 256-expert top-8 MoE (expert_hidden_size 1,920; released bank stored as 4 × 256 slices of 480, router 4,096 → 1,024 → 256 with F32 expert_bias), while the audio and text streams stay dense (FFN 4,080). A separate one-step 24-block FastVS2 refiner (FFN 10,880, 256-ch upscaler × 4 blocks, INT8) lifts the streaming backbone's LR latents to 1080p.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "M-RoPE",
"activation": "GELU",
"tie_embeddings": false,
"vision": null,
"param_check_exempt": "video-gen DiT: 29-block joint AV/text stack with per-stream projections, AdaLN modulators and a 4×256 expert bank — the LM decoder formula does not apply. Measured BF16 census: Avatar-Pro source 265,620,829,104 bytes = 132.81B params (README rounds to 133B).",
"notes": "Shengshu Vidu S3 (Tsinghua + Shengshu, arXiv 2612.05429) — a real-time interactive video family that streams 1080p on consumer GPUs: Avatar (speech + text + reference-image driven character video with lip sync and body motion), Editing (real-time clothing/style/background/subject edits that follow the source motion) and Game (a coding agent writes game code while a streaming renderer paints low-fidelity RGB gameplay). One entry covers the family; the flat spec fields describe the Avatar-Pro backbone. Four backbones share one refiner per task: Avatar-Pro MoE 133B/24B (measured 132.81B BF16), Editing-Pro MoE 125B/16B (card figures), Avatar-Mini dense 19.2B and Editing-Mini dense 12.8B (measured 38.45 GB / 25.55 GB BF16), each with a task-specific INT8 refiner (Avatar 13B-class 16.75 GB, Editing 6B-class 8.47 GB, symmetric-groupwise W8A8). Shared components: google/t5gemma-9b-9b-prefixlm-it text encoder, Wan2.2-TI2V-5B VAE (48-ch latents) with a LightVAE decoder pruned 75%, DAC-style audio VAE (48 kHz, 64-d latent, 960× downsampling) and wav2vec2-base for the avatar task. Diffusion-Forcing-style streaming: bidirectional pretraining, then block-causal adaptation with Hybrid Forcing + Self-Replay Forcing; stereo left/right views supported. Weights + code released 2026-12-07 under the Vidu S3 Community Model License (T5Gemma access terms required).",
"sources": [
"https://arxiv.org/abs/2612.05429",
"https://huggingface.co/GensPI/Vidu-S3",
"https://huggingface.co/GensPI/Vidu-S3/raw/main/README.md",
"https://huggingface.co/GensPI/Vidu-S3/raw/main/avatar-pro/backbone/bf16/config.json",
"https://huggingface.co/GensPI/Vidu-S3/raw/main/avatar-pro/backbone/bf16/export_manifest.json",
"https://huggingface.co/GensPI/Vidu-S3/resolve/main/avatar-pro/backbone/quantized/model.safetensors.index.json",
"https://huggingface.co/GensPI/Vidu-S3/raw/main/model_index.json",
"https://github.com/shengshu-ai/Vidu-S3"
],
"confidence": "verified",
"attn_bullets": [
"real-time 1080p streaming on consumer GPUs — ~0.5 s chunks with a persistent KV cache",
"bidirectional S3 base adapted to causal streaming by Hybrid Forcing + Self-Replay Forcing",
"video MoE bank shipped as 4 × 256 expert slices of 480 (= expert_hidden_size 1,920)",
"task heads: Avatar (speech-driven), Editing (frame-aligned source motion), Game (coding agent + renderer)",
"shared components: T5Gemma-9B text, Wan2.2 VAE, LightVAE decoder (75% pruned), DAC audio VAE, wav2vec2-base"
],
"attn_modules": [
{
"kind": "gqa",
"title": "Joint video+audio+text block (×29 · block-causal streaming)",
"p": {
"d": 4096,
"nq": 32,
"nkv": 32,
"dh": 128,
"nocache": true,
"rope": "M-RoPE (t,h,w)",
"qknorm": "per-stream QKV/O",
"cache": "streaming KV cache = attention sink + sliding window of recent chunks, reused across chunks"
},
"notes": [
"one ~0.5 s chunk per denoising step · block-causal temporal mask",
"streams: video 48-ch Wan2.2-VAE · speech Wav2Vec2 768 + DAC 64 · text T5Gemma-9B 3,584",
"video FFN dense 24,576 in block 0, then 256-expert top-8 MoE (expert_hidden_size 1,920)",
"audio / text FFNs stay dense at 4,080 · AdaLN modulation 16,384-wide per stream",
"M-RoPE interpolation ×8.33 · one-step FastVS2 refiner ×24 blocks → 1080p"
]
}
]
},
{
"id": "basil-1b",
"name": "Basil-1B",
"org": "Rhine AI Lab",
"family": "Basil",
"released": "2026-12",
"license": "Undeclared (no LICENSE file at release)",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 1.0,
"params_active_B": 1.0,
"n_layers": 14,
"d_model": 2048,
"d_ff": 8192,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 32,
"head_dim": 64,
"attention": "MHA",
"attention_detail": "14 physical DuoDiT blocks (2 prelude + 5 looped core + 7 coda) with full bidirectional multi-head attention: fused QKV (2,048 -> 6,144, bias-free), 32 heads x 64, halved-convention RoPE theta 500k over the 16,384-token window, no qk-norm and no causal mask. Attention runs under a 'duo' packing mask on a doubled [clean; noisy] row: x0 queries never see xt keys, so each 32-token block is denoised in parallel and the clean stream's KV cache is reused across steps. Every block is conditioned per diffusion block by adaLN (128-d sigma embedding -> 6 x 2,048 shift/scale/gate, zero-init) and carries a GELU-tanh MLP of 8,192; a final adaLN + bias-free output head predicts the block's tokens. The 5-block core runs 4x per forward (29 block passes from 14 physical blocks); its state is re-initialised from N(0, I/d) noise each forward and the prelude's output is written in at every visit through a gated DiagonalWrite.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 65536,
"context_length": 16384,
"norm": "LayerNorm + adaLN",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "GELU",
"tie_embeddings": false,
"vision": null,
"notes": "Rhine AI Lab's (University of Basel) Basil-1B is a diffusion language model trained entirely from scratch — no pretrained weights in its lineage — on about 89B tokens in about 1,900 GPU-hours, and released as a base post-trained checkpoint (the TSD sibling adds temporal self-distillation). It is a uniform-state block-diffusion LM: sequence positions are split into 32-token blocks, each block starts as random tokens and is refined in parallel while earlier blocks stay fixed and cached, so generation is not token-by-token. The backbone is a DuoDiT that runs a doubled clean/noisy stream through 14 blocks laid out as 2 prelude + 5 looped core + 7 coda; the core is revisited up to 4x (29 block passes per forward), the loop state starts from fresh Gaussian noise each forward, and the prelude output is re-injected at every visit (Huginn-style input injection). A 'loophole' pathway feeds the previous denoising pass's last hidden state back into the next pass's input through a zero-init LayerNorm. Measured 1,000,251,680 BF16 parameters in a single file; FP8 inference is static per-tensor (lm_head kept BF16). The authors report ~49.7% average over GSM8K/MATH-500/MBPP/HumanEval at 1,185 tok/s on one H200, level with Gemma-3-1B and LLaDA-8B on at least 22x fewer training tokens. No license file ships with the repo or the code at release.",
"sources": [
"https://basil.rhinelab.ai",
"https://github.com/Rhine-AI-Lab/basil",
"https://huggingface.co/Rhine-AI/basil-1b",
"https://huggingface.co/Rhine-AI/basil-1b/raw/main/config.json",
"https://huggingface.co/Rhine-AI/basil-1b/resolve/main/model.safetensors (BF16 header census)"
],
"confidence": "verified",
"attn_bullets": [
"32-token blocks refined in parallel from random tokens; earlier blocks stay fixed and cached",
"Duo mask: x0 never sees xt keys; clean-stream KV cached across denoising steps",
"Looped depth: 2 prelude + 5 core x4 + 7 coda = 29 block passes from 14 physical blocks",
"Loop state starts from noise; prelude written in at every visit (gated DiagonalWrite)",
"Loophole: previous pass's last hidden state fed back via a zero-init LayerNorm",
"1.0003B BF16 params; FP8 static per-tensor inference keeps lm_head in BF16"
]
},
{
"id": "ideogram-4-6-dev",
"name": "Ideogram 4.6 Dev",
"org": "Ideogram",
"family": "Ideogram",
"released": "2026-12",
"license": "Ideogram 4.6 Non-Commercial (free non-commercial; commercial only under $1M annual revenue; API/hosting needs a separate agreement)",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 9.3,
"params_active_B": 9.3,
"n_layers": 34,
"d_model": 4608,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 18,
"n_kv_heads": 18,
"head_dim": 256,
"attention": "MHA",
"attention_detail": "34 fully single-stream DiT blocks over one packed sequence: text-conditioning features (53,248-d), reference-image latents (512-d, 4x4 latent patch) and output-image latents (128-d, 2x2 patch) go through the same weights, tagged by per-token indicators and separated by a block-diagonal segment mask. Each block: fused-QKV multi-head attention (18 heads x 256, QK-RMSNorm, 3-axis MRoPE theta 5M with sections 24/20/20, image grid positions offset to 65,536), SwiGLU FFN (12,288) with pre/post RMSNorms on both sublayers, and a 512-d adaLN that emits 1+scale and tanh-gated residuals for attention and MLP. A final adaLN scale plus Linear 4608 -> 128 unpatchifies the predicted flow velocity.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "RMSNorm + adaLN",
"norm_placement": "pre",
"pos_encoding": "3-axis MRoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Ideogram's open-weight precise-editing model, weights published Dec 9 2026 (the gated repo had existed since Dec 1; Ideogram 4.6 itself has been API-only since Nov 19). One checkpoint does text-to-image and instruction editing, and takes several reference images per prompt: reference images are VAE-encoded into 4x4 latent patches (512 channels, one token per 32x32 px) and packed between the text tokens and the output-image tokens, so multi-turn edits keep the subject while changing only what the prompt asks. Text conditioning is a Qwen3-VL-8B-Instruct encoder read from 13 intermediate layers (0,3,...,33,35) and concatenated to 53,248 dims. Sampling is flow matching with no classifier-free guidance: 12 Euler steps, per-resolution logit-normal schedule (mu 1.25, std 2.25, alpha 0.25), up to 4096x4096 / 16 MP, aspect ratios to 6:1, min 256 px per side, 2,048 text tokens and 20,480 reference tokens. Measured 9,281,661,568 params from a tensor-shape census of the open community GGUF repack (34 x 264.3M blocks + 296.2M projections/embeddings; official 9.3B). Weights are under the Ideogram 4.6 Non-Commercial agreement (commercial use only below $1M annual revenue, no API/hosting); the code and the bundled 2.9 GB magic-prompt LoRA (rewrites plain prompts into structured JSON captions) are Apache-2.0. Ranked #1 on Rapidata's multi-step image-edit leaderboard as of Dec 9 2026.",
"sources": [
"https://ideogram.ai/models/4.6-dev",
"https://github.com/ideogram-oss/ideogram4.6/blob/main/docs/model_architecture.md",
"https://github.com/huggingface/diffusers/blob/main/src/diffusers/models/transformers/transformer_ideogram4_6.py",
"https://github.com/huggingface/diffusers/blob/main/src/diffusers/pipelines/ideogram4_6/pipeline_ideogram4_6.py",
"https://huggingface.co/ideogram-ai/Ideogram-4.6-dev",
"https://huggingface.co/Abiray/Ideogram-4.6-dev-GGUF"
],
"confidence": "verified"
},
{
"id": "zaya1-5-8b-diffusion",
"name": "ZAYA1.5-8B-Diffusion",
"org": "Zyphra",
"family": "ZAYA",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 8.8,
"params_active_B": 1.3,
"n_layers": 40,
"d_model": 2048,
"d_ff": null,
"d_ff_moe": 2048,
"n_heads": 8,
"n_kv_heads": 2,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "All 40 layers are identical CCA-2/8 (Compressed Convolutional Grouped Query Attention): Q/K/V are down-projected straight into a shared 128-d-per-head latent (Q 8x128, K 2x128, V 2x128) where the whole attention runs, with no up-projections; two stacked causal convolutions mix the 1,280-d QK latents (depthwise kernel 2, then 10-group kernel 2) over a group-mean QK skip, Q/K are L2-normalized with a learned per-KV-head key temperature, and a v-shift takes 128 V dims from the current token plus 128 from the previous one; partial RoPE on 64 of 128 dims (theta 5M), no sliding window, KV cache 40 KiB/token in BF16.",
"n_experts": 16,
"active_experts": 1,
"shared_experts": 0,
"vocab_size": 262272,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": null,
"notes": "Zyphra's ZAYA1.5-8B-Diffusion is the ZAYA1-8B backbone (same architecture and pretrained base checkpoint, MoE++ recipe) with the post-training changed so that one set of weights both drafts and verifies: TiDAR-style continued pretraining adds a cross-entropy loss on fully masked blocks, so each forward pass verifies 8 causal positions and fills a 16-mask canvas bidirectionally, 7 drafts per pass, ~2.2 accepted on the prompt packet (3.2 tokens committed per pass) for up to 2.1x faster decode at the same output distribution. The diffusion heads ship in the same 41-shard index and account for its size: a 262,272x2,048 untied diffusion output layer (0.54B) plus a rank-256 Markov correction head (0.13B, DSpark-inspired) give 9,511,905,784 BF16 parameters in all against 8,840,489,464 for the backbone (8.8B official, 1.3B active including the tied embedding and 0.75B excluding it). Routing is top-1 of 16 experts behind a 256-d MLP router whose state is carried across decoder layers, with per-expert balancing biases; both sub-layers use learned residual scaling (scale+bias vectors on the hidden and residual streams), and the tied embedding is reused as the LM head while the diffusion path has its own untied head. Text only, Apache-2.0, 61.1% SWE-bench Verified, vLLM day-0 via the zaya images.",
"sources": [
"https://zyphra.com/our-work/zaya1.5-8b-diffusion",
"https://huggingface.co/Zyphra/ZAYA1.5-8B-Diffusion",
"https://huggingface.co/Zyphra/ZAYA1.5-8B-Diffusion/raw/main/config.json",
"https://huggingface.co/Zyphra/ZAYA1.5-8B-Diffusion/resolve/main/model.safetensors.index.json (41-shard BF16 header census: 9,511,905,784 params)",
"https://arxiv.org/abs/2510.04476",
"https://arxiv.org/abs/2605.05365",
"https://github.com/huggingface/transformers/blob/main/src/transformers/models/zaya/modeling_zaya.py"
],
"confidence": "verified",
"attn_bullets": [
"CCA-2/8 keeps Q, K and V in a shared 128-d-per-head latent (Q 8x128, K 2x128, V 2x128) — attention never up-projects back to 2,048",
"Two causal convolutions over the 1,280-d QK latents (depthwise k2 + 10-group k2, kernel size cca_time0/cca_time1) supply local mixing; Q/K add a group-mean skip and L2 norm with a learned key temperature",
"v-shift: each token's V takes 128 dims from its own projection and 128 from the previous token's, so the cache stores K 256 + V 256 per layer",
"KV cache 40 KiB per token in BF16 across the 40 layers; 131,072-token context, no sliding window"
],
"attn_modules": [
{
"kind": "gqa",
"title": "CCA-2/8 — Compressed Convolutional Attention (all 40 layers)",
"p": {
"d": 2048,
"nq": 8,
"nkv": 2,
"dh": 128,
"rope": "partial RoPE 64/128 · θ 5M",
"qknorm": "QK-norm · learned key temp",
"cache": "40 KiB/token BF16 (K 256 + V 2×128)"
},
"notes": [
"Q/K/V stay in the 128-d latent — no up-projections to 2,048",
"conv k2 depthwise + k2 10-group over the 1,280-d QK latents",
"v-shift: 128 V dims from the previous token join each head",
"8 Q heads share 2 KV heads (CCGQA), no sliding window"
]
}
]
},
{
"id": "bienenelfe-mini",
"name": "Bienenelfe-Mini",
"org": "Aleph Alpha",
"family": "Bienenelfe",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 11.9,
"params_active_B": 0.65,
"n_layers": 50,
"d_model": 1024,
"d_ff": null,
"d_ff_moe": 192,
"n_heads": 20,
"n_kv_heads": 2,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "50 GQA layers (20 query heads / 2 KV heads, head_dim 128 — attention width 2,560 = 2.5x d_model 1,024) in a strict 4:1 sliding-to-full interleave: every fifth layer (5, 10, ... 50) is full-context attention and the other 40 are sliding-window over the 512 preceding tokens plus the query token. Only the SWA layers apply RoPE (theta 2,000); the 10 full-attention layers carry no positional encoding at all, so the 262,144-token training length extends further with no RoPE-scaling trick. Queries and keys are RMS-normalised per head (q_norm/k_norm, 128-d); sandwich normalisation (RMSNorm before AND after both the attention and the MoE sublayer, 4 RMSNorms per block).",
"n_experts": 384,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 128000,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Bienenelfe-Mini is Aleph Alpha's research proxy for Bienenelfe 1.0/1.1 released on its own (12 Dec 2026) with every training stage: 11.9B total / 0.65B active, and the released tensors reproduce the official counts exactly (11,924,513,024 and 645,767,424) from a 50-block, 384-expert layout. It keeps Bienenelfe 1.0's depth, layer pattern, vocabulary, experts and trained context and shrinks only the dimensions (width 2,560 -> 1,024, heads 48/4 -> 20/2, routed-expert FFN 512 -> 192, RoPE base 10,000 -> 2,000), which makes it the atlas's narrowest deep MoE: 384 experts that are each just 192 wide, 6 routed + 1 shared per token, 5.4% activation. Pretrained from scratch on 10T tokens plus 2T mid-training and a 100B long-context stage (54k B200 GPU-hours), Muon on the weight matrices and AdamW on the rest; the base checkpoint is a uniform merge of the last 20 checkpoints, then 8,000 SFT steps and 2,000 RL steps. Router scores are not renormalised (norm_topk_prob false) and carry a learned per-expert bias; zero leading dense layers. HF release is FP8 (E4M3 in 64x64 blocks with F32 scales, dynamic activations) with the embeddings, LM head, all norms and all 50 routers kept in BF16 (12.218 GB over five shards); BF16 RL checkpoints ship as branches (rl-step2000-bf16). Research model - Aleph Alpha explicitly does not intend it for production use.",
"sources": [
"https://aleph-alpha.com/downloads/bienenelfe_mini_-_tech_report.pdf",
"https://aleph-alpha.com/en/blog/bienenelfe-mini/",
"https://huggingface.co/Aleph-Alpha/Bienenelfe-Mini",
"https://huggingface.co/Aleph-Alpha/Bienenelfe-Mini/raw/main/config.json",
"https://huggingface.co/Aleph-Alpha/Bienenelfe-Mini/resolve/main/model.safetensors.index.json (5-shard header census: 11,927,355,424 tensors incl. 2,842,400 F32 scale entries -> 11,924,513,024 params; official active 645,767,424 reproduced by lm_head + 50 x [attn + 6 of 384 experts + shared + router + 4 norms])"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "SWA",
"n": 40,
"type": "sliding",
"sub": "win 512 · RoPE"
},
{
"name": "Full NoPE",
"n": 10,
"type": "global",
"sub": "no pos enc"
}
],
"pattern": "ssssgssssgssssgssssgssssgssssgssssgssssgssssgssssg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "4:1 sliding / full-NoPE — RoPE locally only",
"p": {
"variants": [
{
"n": 40,
"name": "sliding GQA",
"type": "sliding",
"span": "win",
"frac": 0.25,
"spanLabel": "window 513 = current + 512",
"sub1": "20Q / 2KV × 128 · RoPE θ 2,000",
"sub2": "attention width 2,560 = 2.5× d_model"
},
{
"n": 10,
"name": "full-NoPE GQA",
"type": "global",
"span": "full",
"spanLabel": "full 262,144",
"sub1": "no positional encoding at all",
"sub2": "every 5th layer (5, 10, … 50)"
}
],
"common": [
"per-head QK-RMSNorm (q_norm / k_norm, 128-d)",
"sandwich RMSNorm: pre + post on attention and MoE",
"router scores not renormalised · learned expert bias"
],
"cache": "full layers: 512 el/token unbounded × 10 · sliding capped at 513 tokens"
},
"notes": [
"No attention sink",
"384 experts × 192 wide — narrowest in atlas"
]
}
]
},
{
"id": "nex-n3-266b-base",
"name": "Nex N3-266B-Base",
"org": "Shanghai Innovation Institute",
"family": "Nex N3",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 265.4,
"params_active_B": 13.8,
"n_layers": 43,
"d_model": 4096,
"d_ff": 14336,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 1,
"head_dim": 512,
"attention": "sparse",
"attention_detail": "43 layers: 2 sliding-window layers (window 128) then 21 CSA / 20 HCA alternating — CSA (4:1 learned compressor) uses a 64-head × 128-d lightning indexer selecting the top-512 compressed entries, HCA (128:1) is dense over all compressed entries; 64 query heads × 512-d over a single shared K=V head (n_kv 1), q-LoRA 1,024, 8 output groups × 1,024 LoRA, per-head attention sinks; partial RoPE on 64 of 512 dims (θ 10,000), compressed branches use YaRN ×16 at θ 160,000. First 3 layers dense (d_ff 14,336), MoE from layer 3.",
"n_experts": 256,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Nex N3-266B-Base is Shanghai Innovation Institute's (SII) from-scratch 265.4B/13.8B MoE — 43 layers (3 dense + 40 MoE), trained on 15.8T tokens in two months (7.5T at 64K, 4.9T at 256K, 3.0T at 1M, 400B annealing at 1M) with a 1M-token context. It is built on the DeepSeek-V4-Flash learned-indexer CSA/HCA skeleton with three changes: the first three hash-routed MoE layers become dense SwiGLU (14,336), the Sinkhorn mHC is replaced by Identity HC (4 residual streams: per-sublayer sigmoid read-mix + 2σ write-back, no stream-mixing matrix), and the MTP module is omitted. MoE: 256 routed experts (top-6) + 1 shared, 2,048-wide, router softmax with noaux_tc bias balancing and routed scale 1.5; SwiGLU is clamped (gate ≤ 10, up ±10). BF16 release — 107 shards, full tensor census 265,432,180,897 params (official 265.4B), 13.8B active = every non-expert parameter + 6 of 256 experts. The pre-annealing nex-agi/Nex-N3-266B-Phase3 checkpoint is the family's sibling; base model (not instruction-tuned), Apache-2.0.",
"sources": [
"https://github.com/sii-nex/Nex-N3-266B-Base/blob/main/report.pdf",
"https://github.com/sii-nex/Nex-N3-266B-Base",
"https://huggingface.co/nex-agi/Nex-N3-266B-Base",
"https://huggingface.co/nex-agi/Nex-N3-266B-Base/raw/main/config.json",
"https://huggingface.co/nex-agi/Nex-N3-266B-Base/resolve/main/model.safetensors.index.json (107-shard BF16 header census: 265,432,180,897 params = 257,698,037,760 experts + 4,599,123,136 attn + 1,059,061,760 embed/lm_head + 1,006,632,960 shared + 570,435,584 dense FFN + 261,464,576 compressors + 225,730,176 indexers + 11,273,052 Identity HC)"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "CSA",
"n": 21,
"type": "CSA",
"sub": "top-512"
},
{
"name": "HCA",
"n": 20,
"type": "HCA",
"sub": "ratio 128"
},
{
"name": "SW",
"n": 2,
"type": "SW",
"sub": "win 128"
}
],
"pattern": "??CHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHC",
"pattern_map": {
"C": "CSA",
"H": "HCA",
"?": "SW"
}
},
"attn_modules": [
{
"kind": "csa",
"title": "CSA — Compressed Sparse Attention (21 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"m": 4,
"topk": 512,
"win": 128,
"og": 8,
"olora": 1024,
"cache": "CSA cache/token: C_comp ~128 el (512-d entry per 4 tokens) + indexer ~32 el amortized + 128 × 512 ring — BF16"
},
"notes": [
"indexer scores 4:1-compressed blocks, not raw tokens",
"shared K=V: one 512-d entry is both key and value (n_kv 1)",
"query latent shared by main attention and indexer",
"RoPE(−i) output: relative, not absolute, position",
"CSA at 1-indexed blocks 3,5,…,43 (21 of 43)"
]
},
{
"kind": "hca",
"title": "HCA — Heavily Compressed Attention (20 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"m": 128,
"win": 128,
"og": 8,
"olora": 1024,
"cache": "HCA cache/token: 1×512 compressed entry per 128 tokens (~4 el/token amortized) + 128-token raw window ring"
},
"notes": [
"alternates with CSA — near-free global context on half the stack",
"same query path, sinks and grouped W_O as CSA",
"no indexer: dense softmax over all compressed entries",
"HCA at 1-indexed blocks 4,6,…,42 (20 of 43)"
]
}
],
"residual": {
"kind": "mhc",
"streams": 4,
"note": "Identity HC — 4 streams, no mixing"
},
"attn_bullets": [
"per-head sink logits: a head can attend to nothing (softmax mass < 1)",
"indexer k^I compressed 4:1 to 128-d (256-d compressor) · 64 heads × 128-d, top-512",
"first 3 blocks dense SwiGLU 14,336 (DeepSeek-V4-Flash hash-routes them); no MTP module",
"Identity HC: 4 residual streams, σ read-mix + 2σ write-back per sublayer, no Sinkhorn",
"router: softmax scoring with noaux_tc bias (V4-Flash uses sqrt-softplus) · routed scale 1.5",
"SwiGLU gate clamp 10 · BF16 release: 107 shards, 265,432,180,897 params"
]
},
{
"id": "metadlm-35b-a3b",
"name": "MetaDlm-35B-A3B",
"org": "Metask Lab",
"family": "MetaDlm",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 35.04,
"params_active_B": 3,
"n_layers": 40,
"d_model": 2048,
"d_ff": null,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "10 × [3 Gated DeltaNet → 1 Qwen Sparse Attention] blocks over 40 layers: 30 GDN linear layers (16 QK / 32 V heads × 128, short conv k4, fp32 recurrent state) plus 10 QSA sparse layers (16 Q / 2 KV × 256, sigmoid output gate, partial RoPE 64/256 with interleaved mRoPE 11/11/10; lightning indexer 4 Q / 1 shared K head × 128 selects 512 blocks = 2,048 tokens, compress ratio 4). The base Qwen4-35B-A3B weights are frozen (0 B mutated); an OVERTONE read-only block-diffusion drafter shadows all 40 layers with rank-64 low-rank adapters — 30 GDN adapters (bidirectional right-conv k3 + 3 block-softmax scalar banks), 10 QSA adapters, MoE router and shared-expert adapters — and proposes 16-token blocks that one forward pass of the intact base verifies.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 248320,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen4 ViT (27 layers, hidden 1,152, 16 heads, patch 16)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "SigLIP-so400m-shaped tower: 27 layers, 1,152 hidden, 4,304 FFN, GELU-tanh, patch 16, temporal patch 2, 2x2 spatial merge projecting into the 2,048-dim decoder; 2,304 learned position embeddings; up to 224K video tokens."
},
"notes": "Metask Lab's MetaDlm-35B-A3B is a decoupled dual-stream block-diffusion LM grafted onto the frozen Qwen4-35B-A3B (0 B base weight mutation): the 35.04B / 3B-active backbone is untouched and the read-only OVERTONE drafter adds just 96.03M params — an 83.40M (781 BF16 tensors) 40-layer rank-64 low-rank shadow of the 30 GDN + 10 QSA blocks (with bidirectional right-conv k3 and 3 block-softmax history scalar banks per GDN adapter, plus MoE router/shared-expert adapters) and a 12.63M (16-tensor) GRU coupled block sampler — that proposes 16-token blocks (8/4 also supported) verified in one forward pass of the intact base, so the output distribution is exactly the base model's. Three serving modes: exact (strict distribution verification, 2.04×–2.37× pure-decode speedup at 4K–512K context), fast (small probability tolerance), auto (16-token drafting under 768K/single-request, switching to a 4-token lightweight gear for batched traffic — 3,265.6 tok/s peak on 1×H200 at 32 concurrent). An optional 14.25M phase-gate formatting adapter (260 tensors) ships disabled by default. The unified BF16 index is 113,838,691,496 B = 56.92B params: the 56.82B Qwen4 base (incl. its 20B n-gram table at layer 2 and 1-layer MTP) + 83.40M + 12.63M; 1M context (20.69 GiB hybrid cache), 27-layer ViT inherited unchanged (up to 224K video tokens). Claims the #1 9-suite diffusion-LM score (72.32 vs Clover 35B's 70.24), Apache-2.0.",
"sources": [
"https://huggingface.co/metask-ai/MetaDlm-35B-A3B/resolve/main/TECHNICAL_REPORT.pdf",
"https://github.com/metask-ai/MetaDlm",
"https://huggingface.co/metask-ai/MetaDlm-35B-A3B",
"https://huggingface.co/metask-ai/MetaDlm-35B-A3B/raw/main/README.md",
"https://huggingface.co/metask-ai/MetaDlm-35B-A3B/raw/main/config.json",
"https://huggingface.co/metask-ai/MetaDlm-35B-A3B/resolve/main/model.safetensors.index.json (unified 2,263-tensor index 113,838,691,496 B = 1,466 base + 781 block_diffusion + 16 coupled_sampler; diffusion_stream.safetensors header 83,399,528 params, coupled_sampler 12,634,112, phase_gate_stream 14,254,080 — all BF16)"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Gated DeltaNet",
"n": 30,
"type": "linear",
"sub": "16QK/32V × 128 · conv 4"
},
{
"name": "QSA sparse",
"n": 10,
"type": "sparse",
"sub": "16Q/2KV × 256"
}
],
"pattern": "lllslllslllslllslllslllslllslllslllsllls",
"pattern_map": {
"l": "linear",
"s": "sparse"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (30 layers)",
"p": {
"d": 2048,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 2048 → 8192 · in_proj_z → gate",
"projSub": "split projections · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNorm ⊗ SiLU(z)",
"outSub": "→ out_proj",
"cacheline": "no KV cache on linear layers — state 32×128×128 ≈ 0.52M el (fp32) + conv 4×8192"
}
},
{
"kind": "msa",
"title": "QSA — Qwen Sparse Attention (10 layers)",
"p": {
"d": 2048,
"nq": 16,
"nkv": 2,
"dh": 256,
"iheads": 4,
"idim": 128,
"topk": 512,
"block": 4,
"budget": 2048,
"group": 8,
"blockSub": "block-level scoring",
"qsub": "per-head QK-norm · partial RoPE 64/256",
"cache": "indexer MQA: 4 Q heads / 1 shared K head × 128 — 4-token micro-blocks, 512 blocks"
},
"notes": [
"block-level selection instead of per-token top-k",
"full_attention_interval 4 — every 4th layer",
"sigmoid output gate on the attention result"
]
}
],
"attn_bullets": [
"OVERTONE dual stream: base Qwen4-35B-A3B frozen (0 B mutated) + 96.03M read-only block-diffusion drafter (83.40M 40-layer rank-64 shadow adapters + 12.63M GRU sampler)",
"Drafter mirrors the 3:1 stack: 30 GDN adapters (bidir right-conv k3 + 3 block-softmax scalars) + 10 QSA adapters + MoE router / shared-expert adapters",
"Drafts 16 tokens per block (8/4 supported); exact / fast / auto verification — 4-token gear for batched or ≥768K-context traffic",
"N-gram embeddings: 10M bigram/trigram entries (20B params) at layer 2 — inherited unchanged from Qwen4",
"Optional 14.25M phase-gate formatting adapter (disabled by default); 1M context, 20.69 GiB hybrid cache"
]
},
{
"id": "mistral-5-nano-preview",
"name": "Mistral 5 Nano Preview",
"org": "Mistral AI",
"family": "Mistral 5",
"released": "2026-12",
"license": "Mistral 5 Ecosystem Open-Weight License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 95.2,
"params_active_B": 6.7,
"n_layers": 40,
"d_model": 3072,
"d_ff": 12288,
"d_ff_moe": 4096,
"moe_latent_dim": 768,
"n_heads": 16,
"n_kv_heads": 1,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "40-block hybrid (72-symbol pattern): 32 Gated DeltaProduct (GDP) linear layers + 8 DSA sparse-MQA layers, NoPE on every layer (no rotary anywhere). GDP: 24 qk / 24 v heads (qk 128, v 64), 3 Householder updates per token (wk 9216 / wv 4608 / w_beta 72 = 3 sets), depthwise conv k4 on q/k/v, per-head decay g = −e^A·softplus(w·h+b), L2 q/k norm, SiLU-gated RMSNormGated output (wo_gate 1536); fp32 state 24×128×64. Sparse MQA: 16 Q heads × 256 over ONE shared 256-d K head and 256-d V head; 4-head × 128 lightning indexer (q from hidden via q_input_norm, 1 shared 128-d k via k_norm LayerNorm, ReLU scores) selects top-2,048 tokens per query, FP8 indexer KV. FFN: 4 dense blocks (0,1,38,39; d_ff 12,288), 8 attention-only blocks, 28 latent-MoE blocks (512 experts top-10 + 1 shared: down 3072→768 + RMSNorm, experts 768→4096→768, up 768→3072; clamped squared-ReLU with tanh clamp 16; sigmoid router, bias in score space, routed scale 3.16). 3-stream wide residual (sigmoid write ×2, forget-gated retention with max forget 0.1, sigmoid read mix).",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 262144,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "NoPE",
"activation": "ReLU² (clamp 16)",
"tie_embeddings": false,
"vision": {
"encoder": "Pixtral ViT (30L/2048d)",
"encoder_params_B": 1.67,
"fusion": "adapter",
"notes": "Pixtral-style native-resolution encoder, measured 1,637,107,712 params from safetensors headers: 30 layers, 2048-d, 16 heads × 128, SwiGLU FFN 6144, patch 14 conv (3×14×14), image up to 1540 px. 2×2 spatial-merge patch merger (8192→2048, 16.8M) + pre-projector RMSNorm + adapter (w_in 2048→3072, w_out 3072→3072, 15.7M); total 1.6696B. Kept BF16."
},
"notes": "Mistral's first open-weight Mistral 5 model and the first model jointly pretrained with NVIDIA through the Nemotron Coalition — a 95.2B-total / 6.7B-active hybrid linear+sparse-attention MoE that serves on one H100/H200. The decoder is 40 blocks (from a 72-symbol M/E/· pattern) of Gated DeltaProduct linear attention (32 layers: delta rule with 3 Householder updates per token, q/k/v short conv k4, per-head softplus decay, SiLU-gated output) plus DSA sparse-MQA (8 layers: 16 Q heads × 256 over one shared 256-d K/V head, 4-head lightning indexer selecting top-2,048 tokens), NoPE throughout. FFN layout: 4 dense blocks (d_ff 12,288), 28 latent-MoE blocks (512 routed experts top-10 + 1 shared operating in a 768-d latent: 3072→768 down, 768→4,096→768 experts, 768→3072 up, clamped squared-ReLU clamp 16), 8 attention-only blocks; 3-stream wide residual connections with forget-gated retention (max forget 0.1). Ships with a 3-token MTP drafter (1 sparse-MoE layer, 3.30B) and a 1.637B Pixtral encoder (+16.8M merger, 15.7M adapter = 1.67B vision). Census: 100.20B logical params across 4 shards / 63.28 GB — routed experts packed MXFP4 (2 values per U8 byte + E8M0 scales), rest BF16 with FP32 qscale metadata; the official 95.2B is the census less MTP and vision. Native 1M context, 262,144-token n4-v6 vocab, reasoning effort low/high/max, ~50 languages; AA Intelligence Index v5.0.2 35.7 (Max). License is modified MIT with a commercial-license trigger above $1B revenue or for Model-as-a-Service.",
"sources": [
"https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview",
"https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/raw/main/README.md",
"https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/raw/main/params.json",
"https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/resolve/main/consolidated.safetensors.index.json (metadata.total_size 63,283,851,710 B; 4-shard safetensors header census: 100.20B logical params = 90.19B decoder routed experts + 3.30B MTP + 2.21B attention + 1.67B vision + 0.73B shared experts + 0.31B dense FFN + 1.61B embed/output + 0.18B routers/norms)",
"https://github.com/mistral/Mistral5-NemoChonk-Preview (vLLM reference: vllm/models/mistral/mistral_large5/nvidia/{model,gdp,sparse_mqa,moe,wide_residual,indexer}.py + common/layer_pattern.py)",
"https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/raw/main/LICENSE.md"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Gated DeltaProduct",
"n": 32,
"type": "linear",
"sub": "Δ-rule ×3 · conv 4"
},
{
"name": "Sparse MQA",
"n": 8,
"type": "sparse",
"sub": "top-2048 · 16Q/1KV"
}
],
"pattern": "gggsgggsggggsggggsggggsggggsggggsgggsggg",
"pattern_map": {
"g": "linear",
"s": "sparse"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "GDP — Gated DeltaProduct (32 layers)",
"p": {
"d": 3072,
"kh": 24,
"vh": 24,
"dh": 128,
"vd": 64,
"conv": 4,
"proj": "wq 3072→3072 · wk/wv → 3× Householder sets",
"projSub": "w_beta → 72 (24×3) · w_decay → 24 · q/k/v conv k4",
"qsub": "L2 norm",
"vsub": "24 × 64 · 3 steps",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk) ×3",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per head × 3",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(gate)",
"outSub": "wo_gate 3072→1536 · wo 1536→3072",
"cacheline": "no KV cache — fp32 state 24×128×64 per layer (196,608 el) + q/k/v conv states (k4)"
},
"notes": [
"3 generalized Householder (Δ-product) updates per token",
"3 separate k/v/beta sets — wk 9216 · wv 4608 rows",
"output gate mamba2-style: RMSNormGated(SiLU) with wo_gate",
"decay per head: softplus, no lower-bound clamp (Flash: −20)"
]
},
{
"kind": "gqa",
"title": "Sparse MQA — 16 Q / 1 KV × 256 (8 layers)",
"p": {
"d": 3072,
"nq": 16,
"nkv": 1,
"dh": 256,
"rope": "NoPE · no rotary",
"cache": "K 256 + V 256 per sparse layer; FP8 row 528 B/token/layer; indexer k^I 128-d FP8"
},
"notes": [
"MQA: all 16 Q heads share one 256-d K head + one 256-d V head",
"no qk-norm and no output gate on the sparse path",
"top-2,048 tokens per query from the 4-head DSA indexer (panel below)"
]
},
{
"kind": "dsaidx",
"title": "DSA lightning indexer — top-2,048 tokens (every sparse layer)",
"p": {
"iheads": 4,
"idim": 128,
"topk": 2048,
"qlabel": "h (3072) · q_input_norm",
"keynorm": "LN",
"note": "FP8 indexer · q^I from hidden h, one shared 128-d k^I",
"maskNote": "mask → MQA attends only the selected 2,048 tokens",
"cache": "indexer k^I 128-d FP8, 1 shared head per token · FP8 KV cache option (dsa.fp8_kv_cache)"
},
"notes": [
"4 indexer heads × 128, ReLU(q^I·k^I) weighted sum",
"every sparse layer owns its indexer (no IndexShare)"
]
}
],
"attn_bullets": [
"3-stream wide residual: σ-gated write (×2), forget-gated retention (max 0.1), σ read-mix; readout before final norm",
"LatentMoE: 3072→768 down + RMSNorm, experts 768→4,096→768, 768→3072 up — 512 top-10 + 1 shared",
"FFN map: 4 dense blocks (d_ff 12,288) at blocks 0,1,38,39 · 28 MoE · 8 attention-only",
"MTP: 1 sparse-MoE layer, depth 3 (3-token speculative decode) — 3.30B inside the checkpoint",
"Census 100.20B logical (4 shards, 63.28 GB): experts MXFP4-packed; rest BF16 + FP32 qscale; official 95.2B excludes MTP + vision",
"Only the 8 sparse layers cache KV (256-d K + 256-d V; FP8 528 B/row); GDP layers keep a fp32 24×128×64 state",
"NoPE decoder — no rotary anywhere; position from causal mask, GDP conv/recurrence",
"Pixtral tower 1.637B + 16.8M merger + 15.7M adapter (1.67B), up to 1540 px, 2×2 merge"
]
},
{
"id": "mistral-5-flash-preview",
"name": "Mistral 5 Flash Preview",
"org": "Mistral AI",
"family": "Mistral 5",
"released": "2026-12",
"license": "Mistral 5 Ecosystem Open-Weight License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 422.1,
"params_active_B": 24.1,
"n_layers": 52,
"d_model": 5632,
"d_ff": 22528,
"d_ff_moe": 7168,
"moe_latent_dim": 1536,
"n_heads": 32,
"n_kv_heads": 1,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "52-block hybrid (92-symbol pattern): 40 Gated DeltaProduct (GDP) linear layers + 12 DSA sparse-MQA layers, NoPE on every layer. GDP: 40 qk / 40 v heads (qk 128, v 64), 3 Householder updates per token (wk 15360 / wv 7680 / w_beta 120 = 3 sets), depthwise conv k4 on q/k/v, per-head decay g = −e^A·softplus(w·h+b) clamped at −20, L2 q/k norm, SiLU-gated RMSNormGated output (wo_gate 2560); fp32 state 40×128×64. Sparse MQA: 32 Q heads × 256 over ONE shared 256-d K head and 256-d V head; 8-head × 128 lightning indexer (q from hidden via q_input_norm, 1 shared 128-d k via k_norm LayerNorm, ReLU scores) selects top-2,048 tokens per query, FP8 indexer KV. FFN: 4 dense blocks (0,1,50,51; d_ff 22,528), 12 attention-only blocks, 36 latent-MoE blocks (512 experts top-10 + 1 shared: down 5632→1536 + RMSNorm, experts 1536→7168→1536, up 1536→5632; clamped squared-ReLU with tanh clamp 16; sigmoid router, bias in logit space, routed scale 3.16). 3-stream wide residual (sigmoid write ×2, forget-gated retention with max forget 0.1, sigmoid read mix).",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 262144,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "NoPE",
"activation": "ReLU² (clamp 16)",
"tie_embeddings": false,
"vision": {
"encoder": "Pixtral ViT (30L/2048d)",
"encoder_params_B": 1.7,
"fusion": "adapter",
"notes": "Same Pixtral encoder as Mistral 5 Nano, measured 1,637,107,712 params: 30 layers, 2048-d, 16 heads × 128, SwiGLU FFN 6144, patch 14 conv, up to 1540 px. 2×2 spatial-merge patch merger (16.8M) + pre-projector RMSNorm + wider adapter (w_in 2048→5632, w_out 5632→5632, 43.3M); total 1.6971B. Kept BF16."
},
"notes": "The frontier half of Mistral's NemoChonk preview pair (jointly pretrained with NVIDIA through the Nemotron Coalition): 422.1B total / 24.1B active. Same recipe scaled to 52 blocks: 40 Gated DeltaProduct layers (40 qk / 40 v heads, qk 128 · v 64, 3 Householder updates per token, decay clamped at −20) + 12 DSA sparse-MQA layers (32 Q heads × 256 over one shared 256-d K/V head, 8-head × 128 indexer, top-2,048 tokens), NoPE everywhere. FFN: 4 dense blocks (d_ff 22,528), 36 latent-MoE blocks (512 experts top-10 + 1 shared in a 1,536-d latent, logit-space router bias), 12 attention-only blocks; 3-stream wide residual. A 3-token MTP drafter (1 sparse-MoE layer, 11.54B) and a 1.70B Pixtral tower ship in the checkpoint. Census: 435.47B logical params across 13 shards / 258.26 GB (routed experts MXFP4-packed, rest BF16 + FP32 qscale) — official 422.1B excludes MTP and vision. Native 1M context, 262,144-token n4-v6 vocab, reasoning effort low/high/max; AA Intelligence Index v5.0.2 40.4 (Max), level with DeepSeek V4.1-Flash-1214 (40.6); runs on 8×H100, 4×H200, 2×B200 or 2×B300.",
"sources": [
"https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview",
"https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview/raw/main/README.md",
"https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview/raw/main/params.json",
"https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview/resolve/main/consolidated.safetensors.index.json (metadata.total_size 258,257,436,246 B; 13-shard safetensors header census: 435.47B logical params = 405.87B decoder routed experts + 11.54B MTP + 8.76B attention + 1.70B vision + 2.91B shared experts + 1.02B dense FFN + 2.95B embed/output + 0.73B other)",
"https://github.com/mistral/Mistral5-NemoChonk-Preview (vLLM reference: vllm/models/mistral/mistral_large5/nvidia/{model,gdp,sparse_mqa,moe,wide_residual,indexer}.py + common/layer_pattern.py)",
"https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview/raw/main/LICENSE.md"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Gated DeltaProduct",
"n": 40,
"type": "linear",
"sub": "Δ-rule ×3 · conv 4"
},
{
"name": "Sparse MQA",
"n": 12,
"type": "sparse",
"sub": "top-2048 · 32Q/1KV"
}
],
"pattern": "gggsgggsgggsgggsgggsgggsgggsggggsgggsgggsgggsgggsggg",
"pattern_map": {
"g": "linear",
"s": "sparse"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "GDP — Gated DeltaProduct (40 layers)",
"p": {
"d": 5632,
"kh": 40,
"vh": 40,
"dh": 128,
"vd": 64,
"conv": 4,
"proj": "wq 5632→5632 · wk/wv → 3× Householder sets",
"projSub": "w_beta → 120 (40×3) · w_decay → 40 · q/k/v conv k4",
"qsub": "L2 norm",
"vsub": "40 × 64 · 3 steps",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk) ×3",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A·softplus(a+b), ≥ −20",
"beta": "β = σ(b) per head × 3",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(gate)",
"outSub": "wo_gate 5632→2560 · wo 2560→5632",
"cacheline": "no KV cache — fp32 state 40×128×64 per layer (327,680 el) + q/k/v conv states (k4)"
},
"notes": [
"3 generalized Householder (Δ-product) updates per token",
"3 separate k/v/beta sets — wk 15360 · wv 7680 rows",
"output gate mamba2-style: RMSNormGated(SiLU) with wo_gate",
"per-head decay clamped at −20 (Nano has no bound)"
]
},
{
"kind": "gqa",
"title": "Sparse MQA — 32 Q / 1 KV × 256 (12 layers)",
"p": {
"d": 5632,
"nq": 32,
"nkv": 1,
"dh": 256,
"rope": "NoPE · no rotary",
"cache": "K 256 + V 256 per sparse layer; FP8 row 528 B/token/layer; indexer k^I 128-d FP8"
},
"notes": [
"MQA: all 32 Q heads share one 256-d K head + one 256-d V head",
"no qk-norm and no output gate on the sparse path",
"top-2,048 tokens per query from the 8-head DSA indexer (panel below)"
]
},
{
"kind": "dsaidx",
"title": "DSA lightning indexer — top-2,048 tokens (every sparse layer)",
"p": {
"iheads": 8,
"idim": 128,
"topk": 2048,
"qlabel": "h (5632) · q_input_norm",
"keynorm": "LN",
"note": "FP8 indexer · q^I from hidden h, one shared 128-d k^I",
"maskNote": "mask → MQA attends only the selected 2,048 tokens",
"cache": "indexer k^I 128-d FP8, 1 shared head per token · FP8 KV cache option (dsa.fp8_kv_cache)"
},
"notes": [
"8 indexer heads × 128, ReLU(q^I·k^I) weighted sum",
"every sparse layer owns its indexer (no IndexShare)"
]
}
],
"attn_bullets": [
"3-stream wide residual: σ-gated write (×2), forget-gated retention (max 0.1), σ read-mix",
"LatentMoE: 5632→1536 down + RMSNorm, experts 1536→7,168→1536, 1536→5632 up — 512 top-10 + 1 shared",
"FFN map: 4 dense blocks (d_ff 22,528) at blocks 0,1,50,51 · 36 MoE · 12 attention-only",
"MTP: 1 sparse-MoE layer, depth 3 — 11.54B inside the checkpoint",
"Census 435.47B logical (13 shards, 258.26 GB): experts MXFP4-packed; rest BF16 + FP32 qscale; official 422.1B excludes MTP + vision",
"Only the 12 sparse layers cache KV (256-d K + 256-d V; FP8 528 B/row); GDP layers keep a fp32 40×128×64 state",
"NoPE decoder; router bias in logit space (Nano: score space)",
"Pixtral tower 1.637B + 16.8M merger + 43.3M adapter (1.70B)"
]
},
{
"id": "muse-glimmer-1-5-30b",
"name": "Muse Glimmer 1.5 30B",
"org": "Meta",
"family": "Muse",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 29.6,
"params_active_B": 29.6,
"n_layers": 52,
"d_model": 6656,
"d_ff": 19968,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 2,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "3:1 local/global — 39 sliding-window layers (window 2048, RoPE theta 500K) + 13 full-attention NoPE layers (layer_rope_theta 0); gated GQA 32 Q / 2 KV heads x 128 with QK-norm and extra query scaling (qk_scale_factor 3.87).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 202048,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE + NoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Meta Perception Encoder ViT-G/14 (depth 50, hidden 1536)",
"encoder_params_B": 1.8,
"fusion": "adapter",
"notes": "Window/full 3:1 attention inside the 50-layer / 16-head ViT too (patch 14, temporal_patch 2, d_ff 8960, learned 32x32 pos grid); MLP projector (GELU, hidden 4096, out 6144) with 2x2 merge; adds video input with 4x temporal compression (video_compression_ratio 4)."
},
"notes": "Muse Glimmer 1.5 is Meta's December 2026 refresh of the tracked Muse Glimmer 30B — the architecture is unchanged (52-layer dense VLM, 29.6B including the ~1.8B Perception Encoder): (SWA,SWA,SWA,Full) x 13, RoPE theta 500K on the 39 sliding layers (window 2048) and NoPE on the 13 full layers; gated GQA 32 Q / 2 KV x 128 with QK-norm + qk_scale_factor 3.87, per-layer attention output gate, final logit softcapping 20.0. Retrained for agentic coding and tool use, extended-context-trained to 1M+ tokens (max_position_embeddings 131,072 -> 1,048,576), now accepting video input, knowledge cutoff 2026-02-28. Ships beside QAD-quantized NVFP4 and INT4 variants and 2.8B 5-layer DFlash-2 drafters; BF16 index 59.55 GB = 29.78B params across 1,436 tensors — identical geometry to 1.0.",
"sources": [
"https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B",
"https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/raw/main/config.json",
"https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/raw/main/README.md",
"https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/resolve/main/model.safetensors.index.json (metadata.total_size 59,553,253,376 B = 29.78B BF16; 1,436 tensors)"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Local SWA",
"n": 39,
"type": "sliding",
"sub": "win 2048"
},
{
"name": "Global",
"n": 13,
"type": "global",
"sub": "NoPE"
}
],
"pattern": "lllglllglllglllglllglllglllglllglllglllglllglllglllg",
"pattern_map": {
"l": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "3:1 local / global attention — RoPE local, NoPE global",
"p": {
"variants": [
{
"n": 39,
"name": "local sliding 2048",
"type": "sliding",
"span": "win",
"frac": 0.3,
"spanLabel": "window 2048",
"sub1": "gated GQA 32Q / 2KV × 128",
"sub2": "RoPE θ 500K (sliding layers only)"
},
{
"n": 13,
"name": "global NoPE",
"type": "global",
"span": "full",
"spanLabel": "full 1M",
"sub1": "no positional encoding (layer_rope_theta 0)",
"sub2": "1 global after every 3 local"
}
],
"common": [
"QK-norm + extra query scaling (qk_scale_factor 3.87)",
"per-layer attention output gate (6656 × 4096)",
"final logit softcap 20.0"
],
"cache": "global layers: 512 el/token unbounded × 13 · local capped at 2048 tokens"
}
}
]
},
{
"id": "olmo-research-preview-72b-a4b",
"name": "Olmo Research Preview 72B-A4B",
"org": "Allen AI",
"family": "Olmo",
"released": "2026-12",
"license": "OLMo Research Preview Terms (non-commercial)",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 72.6,
"params_active_B": 4.1,
"n_layers": 40,
"d_model": 1536,
"d_ff": 12288,
"d_ff_moe": 1536,
"n_heads": 8,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "40 layers = 35 Kimi Delta Attention (KDA) linear layers + 5 full-attention layers (one full layer every 8th — 7:1). Full attention: 8 Q / 4 KV heads x 256 (2,048-dim q), elementwise output gate, head-wise QK-norm, RoPE. KDA layers are NoPE: 8 heads, key 256, value 512 (2,048 q/k, 4,096 v), short conv k4, per-head decay + beta, gated RMSNorm output. First layer dense SwiGLU 12,288; 39 MoE layers x 256 routed experts top-8 + 1 shared.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 100278,
"context_length": 8192,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"dense_first_layers": 1,
"notes": "Ai2's next-generation OLMo research preview (pre-trained base checkpoint) — the family's first MoE and first hybrid linear-attention model. 72.6B total / 4.1B active: 40 layers at d_model 1,536; 256 routed experts top-8 plus 1 shared per MoE layer with the first layer dense (SwiGLU 12,288, expert d_ff 1,536); hybrid attention 7:1 — 35 Kimi Delta Attention linear layers + 5 full-attention layers (one in every 8). KDA: 8 heads, key 256, value 512, short conv k4, per-head decay, gated RMSNorm output; full attention: 8 Q / 4 KV heads x 256, elementwise output gate, head-wise QK-norm, RoPE. EMO document-pool expert routing during training (inference is plain global top-8). Trained on 14T Dolma tokens in 17.8 days on 3,072 Cloud TPU v4 (MaxText); 8,192-token context; 100,278-token Dolma2 vocab; peri-LN (pre + post RMSNorm), untied embeddings. Weights are BF16, 145 GB = 72,580,476,736 params, gated: free non-commercial research by application, public release planned early 2027. config.json is gated (401): layers/width/heads/experts/KDA shapes are from the official model card; vocab 100,278, expert d_ff 1,536, shared-expert width 3,584 and dense d_ff 12,288 are pinned by the exact BF16 parameter total and the 4.1B-active count (unique integer solution over the Olmo-core olmo3moe parameter layout).",
"sources": [
"https://allenai.org/blog/google-cloud-neurips",
"https://huggingface.co/blog/allenai/google-cloud-neurips",
"https://huggingface.co/allenai/Olmo-Research-Preview-72B-A4B-Base",
"https://github.com/allenai/Olmo-core/blob/main/src/olmo_core/nn/moe/v2/hf/modeling_olmo3moe.py",
"https://huggingface.co/api/models/allenai/Olmo-Research-Preview-72B-A4B-Base (safetensors metadata: 72,580,476,736 BF16 params, 145.16 GB, 3 shards)"
],
"confidence": "partial",
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 35,
"type": "linear",
"sub": "8h · k256 · v512"
},
{
"name": "Full",
"n": 5,
"type": "global",
"sub": "8Q/4KV ×256"
}
],
"pattern": "lllllllglllllllglllllllglllllllglllllllg",
"pattern_map": {
"l": "linear",
"g": "global"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — Kimi Delta Attention (35 layers)",
"p": {
"d": 1536,
"kh": 8,
"vh": 8,
"dh": 256,
"vd": 512,
"conv": 4,
"proj": "q / k / v: 1,536 → 2,048 / 2,048 / 4,096",
"projSub": "β: beta_proj → 8 · decay: f_proj 1,536 → 512 → 2,048",
"qsub": "L2 norm",
"vsub": "8 × 512",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay e^g",
"decaySub": "g = dt_bias + f(h) · e^A_log",
"beta": "β = 2σ(b) per key-head",
"out": "o = Sᵀq → RMSNormGated(512) ⊗ σ(gate)",
"outSub": "→ o_proj 4,096 → 1,536",
"cacheline": "no KV cache — fixed state 8 × 256 × 512 (fp32) + q/k/v conv k4"
},
"notes": [
"NoPE — position carried by the recurrence + short conv",
"35 layers · one every 8th layer is full attention"
]
},
{
"kind": "gqa",
"title": "Gated full attention (5 layers — one every 8th)",
"p": {
"d": 1536,
"nq": 8,
"nkv": 4,
"dh": 256,
"rope": "RoPE",
"qknorm": "head-wise QK-norm",
"gate": "elementwise gate",
"cache": "4 KV heads × 256 × 5 layers only (bf16)"
},
"notes": [
"7:1 KDA : full — every 8th layer is full attention",
"160 MiB KV at 8,192 tokens"
]
}
],
"attn_bullets": [
"7:1 hybrid — 35 Kimi Delta Attention linear layers + 5 full-attention layers (one in every 8), only the 5 full layers keep a KV cache (4 KV heads × 256)",
"KDA: 8 heads (key 256, value 512), short conv k4, per-head decay + β, gated RMSNorm output — constant-size state, NoPE",
"EMO document-pool expert routing during training; inference is plain global top-8 over the 256 experts",
"First layer dense (SwiGLU 12,288); 39 MoE layers × 256 routed experts top-8 + 1 shared, expert d_ff 1,536",
"Cache at 8,192 tokens ≈ 160 MiB full-attention KV + 140 MiB KDA state (~0.3 GiB per request)",
"config.json gated (401) — layers/heads/KDA shapes from the official card; d_ff 1,536 and vocab 100,278 pinned by the exact 72,580,476,736-param total"
]
},
{
"id": "matilda-quokka-1-40b",
"name": "Matilda Quokka 1 40B",
"org": "Maincode",
"family": "Matilda Quokka",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 39.56,
"params_active_B": 39.56,
"n_layers": 96,
"d_model": 5120,
"d_ff": 17408,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "96 layers = 24 blocks of [3 Gated DeltaNet linear layers -> 1 gated full-attention layer] (72 + 24, full_attention_interval 4). Gated DeltaNet: 16 key heads x 128 / 48 value heads x 128, short conv k4, fp32 recurrent state. Full attention: 24 Q / 4 KV heads x 256 with attn_output_gate (swish) and partial RoPE 25% (64/256, theta 10M) + interleaved mRoPE 11/11/10. A float32 affine Relay layer after layer 43 joins the front and rear stitched pretrained stacks.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen3.5 ViT (27 layers, hidden 1,152, 16 heads, patch 16)",
"encoder_params_B": 0.46,
"fusion": "adapter",
"notes": "Quokka image tower = the donor model's vision encoder kept unchanged: 27 layers, 1,152 hidden, 16 heads, FFN 4,304, GELU-tanh, patch 16, temporal patch 2, 2x2 spatial merge, 2,304 learned positions, out 5,120; its patch embeddings replace the image_token_id placeholders in the text stream."
},
"notes": "Maincode's Matilda Quokka 1 is a 40B 'retrofit transformer': instead of pretraining from scratch it stitches the front layers of one pretrained Qwen 27B model to the rear layers of another and joins them with a new float32 affine Relay layer (after layer 43), then continues pretraining, SFT and RL (~8,800 GPU-hours on AMD Instinct MI355X for the base). The 96-layer dense stack runs 24 x [3 Gated DeltaNet -> 1 gated full attention] blocks at d_model 5,120, SwiGLU 17,408, gated attention 24 Q / 4 KV x 256 with partial RoPE + interleaved mRoPE, 248,320-token vocab, 262,144 context; a 0.46B 27-layer / 1,152-d ViT image tower (2x2 patch merge) adds image input (changelog 2026-12-18). Total 39.56B = 39.10B language model + 0.46B tower; BF16 79.2 GB across 16 shards (39,533,326,832 BF16 + 26,219,520 F32 params). Apache-2.0; Maincode's own harness puts it first of 13 models on its 24-benchmark average (88.1) with 73.8% SWE-bench Verified.",
"sources": [
"https://huggingface.co/Maincode/Matilda-Quokka-1-40B",
"https://huggingface.co/Maincode/Matilda-Quokka-1-40B/raw/main/README.md",
"https://huggingface.co/Maincode/Matilda-Quokka-1-40B/raw/main/config.json",
"https://huggingface.co/Maincode/Matilda-Quokka-1-40B/raw/main/modeling_quokka.py",
"https://huggingface.co/Maincode/Matilda-Quokka-1-40B/resolve/main/model.safetensors.index.json (16 shards, metadata.total_size 79,171,531,744 B: 39,533,326,832 BF16 + 26,219,520 F32 params)"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 72,
"type": "linear",
"sub": "16K/48V · conv4"
},
{
"name": "Full GQA",
"n": 24,
"type": "GQA",
"sub": "24Q/4KV · iMRoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (72 layers)",
"p": {
"d": 5120,
"kh": 16,
"vh": 48,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 5120 → 10240 · in_proj_z → 6144",
"projSub": "split projections (Qwen3.5 class) · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "48 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 6144 → 5120",
"cacheline": "no KV cache on linear layers — state 48 × 128 × 128 ≈ 786 K el (fp32) + conv state 10240 × 4 per layer"
},
"notes": [
"dense FFN every layer (d_ff 17,408) — no MoE",
"24 blocks × 3 GDN layers, then 1 full-attention layer"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (24 layers — every 4th)",
"p": {
"d": 5120,
"nq": 24,
"nkv": 4,
"dh": 256,
"rope": "iMRoPE 64/256",
"qknorm": "QK-norm",
"gate": "swish output gate",
"cache": "2,048 el/token/layer × 24 full-attention layers"
},
"notes": [
"every 4th layer; 3 Gated DeltaNet layers between",
"partial RoPE 25% on the text path (θ 10M)"
]
}
],
"attn_bullets": [
"Retrofit transformer: front layers of one pretrained Qwen 27B + rear layers of another, joined by a float32 affine Relay layer after layer 43 — ~8,800 GPU-hours on MI355X for the base",
"96 layers = 24 × [3 Gated DeltaNet → 1 gated full attention]: 72 linear + 24 full (full_attention_interval 4)",
"Gated DeltaNet: 16 key / 48 value heads × 128, short conv k4, fp32 state — no KV cache on the 72 linear layers",
"Full attention: 24 Q / 4 KV × 256, swish output gate, partial RoPE 64/256 + interleaved mRoPE 11/11/10 (θ 10M)",
"Dense SwiGLU 17,408 on all 96 layers — no MoE; 248,320-token vocab; 262,144 context",
"Quokka image tower: 27-layer 1,152-d ViT (patch 16, 2×2 merge) → patch embeddings replace image-token placeholders (image input added 2026-12-18)"
]
},
{
"id": "gae-d128-1b",
"name": "GAE-D128-1B",
"org": "Tencent ARC",
"family": "GAE",
"released": "2026-12",
"license": "Tencent GAE Academic-Use License",
"modality": "video-gen",
"decoder_type": "DiT (video diffusion transformer)",
"params_total_B": 1.39,
"params_active_B": 1.39,
"n_layers": 34,
"d_model": 768,
"d_ff": 2048,
"d_ff_moe": null,
"n_heads": 16,
"n_kv_heads": 16,
"head_dim": 48,
"attention": "MHA",
"attention_detail": "Two-stage system over a 128-channel geometry-native latent. The stage-2 flow model is a 34-block DDT — 28 encoder blocks at 768-d (16 heads x 48) + 6 decoder blocks at 2,048-d (16 heads x 128) — with SwiGLU mlp_ratio 4 (2,048 / 5,461 inner), pre-RMSNorm, per-head QK-RMSNorm, 2D spatial RoPE + axial temporal RoPE (band 0.5, theta 10K), no learned position embed, patch 1 over 1x1 latent tokens (81 views at 672x378, 27 token rows). Conditioning: per-token metric Plucker ray (direction d, normalized moment, log norm -> MLP hidden 64, zero-init) injected into q/k self-attention; text cross-attention (kdim 1,024) over Qwen3-0.6B embeddings (<=256 tokens); clean reference latents prepended as t=0 conditioning tokens whose outputs are dropped before the prediction head; an Internal-Guidance baseline head reads encoder depth 8. x-prediction flow, 50-step Euler sampler, CFG 2. Stage-1 GAECodec: four-level frozen DA3-GIANT features (3,072-d) level-normalized + concatenated -> conv enc/dec hidden [3072, 2048, 1024] with 4+4 attention blocks (8 heads) -> mu/logvar 128-ch latent; the decoded levels feed the frozen DA3 DPT head (depth / rays / point maps) and a learned RGB head (1,024-d, 12 blocks, 16 heads, patch 14, divided space-time RoPE).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"param_check_exempt": "video-gen two-stage system: the decoder formula does not apply to a two-width DDT (28 enc blocks @ 768-d + 6 dec blocks @ 2,048-d). Measured F32 census: flow 934,675,202 + codec 453,532,496 = 1,388,207,698 params (the 1B in the name counts the flow DiT only); external frozen DA3-GIANT-1.1 encoder/DPT head and Qwen3-0.6B text encoder are not counted.",
"notes": "GAE (Tencent ARC Lab / HKUST, ICLR 2027; arXiv 2609.24981) — a geometry-native latent space for 3D-consistent world generation. Rather than generating pixels and adding geometry afterwards, GAE compresses the frozen Depth Anything 3 (DA3-GIANT-1.1) four-level feature hierarchy into a compact 128-channel per-view latent whose posterior mean decodes jointly to RGB (learned head), depth, camera rays and point maps (frozen DPT head). Released pair: GAE-128 codec (453,532,496 F32 params) + temporal DDT flow model (934,675,202 F32 params) = 1.39B; the DA3 encoder/DPT head and the Qwen3-0.6B text encoder are external and frozen. One backbone covers text-to-image, camera-controlled video (81 views at 672x378) and reference-conditioned novel-view synthesis. Latent shaped with L_feat + KL + L_rgb + L_geo + L_repr (C-RADIO token alignment; DINOv2 patch-similarity in the raw posterior mean); flow trained over standardized posterior means on RealEstate10K / DL3DV / ScanNet++ / MVS-Synth / OpenVid / vidgen / OSP-iStock DA3 latents. HF weights (codec, flow, normalization stats) released 2026-12-21 as the 128-channel variant of the Sep-2026 GAE-D64-1B under Tencent's academic-use-only license; code at github.com/TencentARC/GAE-GeometricAutoEncoder.",
"sources": [
"https://arxiv.org/abs/2609.24981",
"https://github.com/TencentARC/GAE-GeometricAutoEncoder",
"https://huggingface.co/TencentARC/GAE-D128-1B",
"https://huggingface.co/TencentARC/GAE-D128-1B/raw/main/transformer/config.json",
"https://huggingface.co/TencentARC/GAE-D128-1B/raw/main/codec/config.json",
"https://huggingface.co/TencentARC/GAE-D128-1B/blob/main/manifest.json (weights_v1: flow_gae128.pt 3.739 GB + gae_128.pt 1.814 GB, F32 census 934,675,202 + 453,532,496 params)"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "DDT block (×34: 28 encoder @768-d + 6 decoder @2,048-d)",
"p": {
"d": 768,
"nq": 16,
"nkv": 16,
"dh": 48,
"nocache": true,
"rope": "2D RoPE · axial t-RoPE",
"qknorm": "per-head QK-RMSNorm",
"cache": "none — bidirectional attention over all 81 view tokens, recomputed every denoising step"
},
"notes": [
"34 DDT blocks: 28 enc @768-d (16×48) + 6 dec @2,048-d (16×128)",
"SwiGLU inner 2,048 enc / 5,461 dec · mlp_ratio 4",
"1×1 latent tokens · 128-ch GAE latent · 81 views @ 672×378",
"metric Plücker ray → MLP 64 → zero-init into q/k self-attn",
"text x-attn kdim 1,024 on Qwen3-0.6B embeddings",
"clean ref latents prepended as t=0 cond tokens (dropped in head)",
"x-pred flow · 50 Euler steps · CFG 2 · IG baseline @ depth 8"
]
}
],
"attn_bullets": [
"Stage 1 GAECodec (0.45B): 4-level frozen DA3-GIANT features (3,072-d) → level-wise norm + concat → 128-ch per-view latent; conv enc/dec [3072, 2048, 1024] + 4+4 attention blocks (8 heads) + μ/logvar heads",
"latent decodes jointly: rebuilt levels → frozen DA3 DPT head (depth / rays / point maps) + learned RGB head (12 blocks, 1,024-d, 16 heads, patch 14, divided space-time RoPE)",
"losses: L_feat + KL (1e-6) + L_rgb + L_geo (pose / depth self-distillation) + L_repr (C-RADIO token cosine + DINOv2 patch similarity in the raw posterior mean)",
"same backbone covers text-to-image, camera-controlled video (81 views @ 672×378) and reference-conditioned novel-view synthesis",
"external frozen components: depth-anything/DA3-GIANT-1.1 encoder + DPT head, Qwen/Qwen3-0.6B text encoder",
"F32 weights: flow 934,675,202 + codec 453,532,496 = 1.39B params"
]
},
{
"id": "sabi-noema-1-5",
"name": "Sabi-Noema 1.5",
"org": "Sabi",
"family": "Sabi-Noema",
"released": "2026-11",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 27.4,
"params_active_B": 27.4,
"n_layers": 64,
"d_model": 5120,
"d_ff": 17408,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 4,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid over 64 Qwen3.8-27B layers — 48 Gated DeltaNet linear-attention layers (16 key / 48 value heads x 128, short conv k4, fp32 state) + 16 gated full-attention layers (GQA 24 Q / 4 KV, head_dim 256, zero-centered QK-norm, output gate, partial RoPE 0.25 + interleaved mRoPE 11/11/10, theta 10M). LoopRes R=2 (loop_start 16, loop_end 48): the 32 middle layers execute a second pass — 96 layer visits from 64 stored layers — with a loop-aware residual mixer (9 rank-128 query maps, k_loop position keys, rel_bias [9,8,25], norm_key / norm_query, w_pseudo pseudo-query bases (2×9×5120); 23 tensors, 12.0M params) so each looped layer attends over earlier loop outputs within a window of W=2 loops (superblock granularity, prelude included, exit attention). Separate per-pass KV cache and Gated DeltaNet state.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "Interleaved-MRoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "SigLIP2-so400m-class ViT (depth 27, hidden 1152)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "Unchanged Qwen3.8-27B vision tower: 27 layers, 1,152 hidden, 16 heads, FFN 4,304, GELU-tanh, patch 16, temporal patch 2, 2x2 spatial merge, 2,304 learned positions, out 5,120; native image+video input."
},
"notes": "Sabi-Noema 1.5 (Sabi; Seth, Kharbanda, Banerjee) is a 27B agentic model that turns Qwen3.8-27B into a looped transformer with LoopRes (arXiv 2611.31094, R=2). Starting from the earlier Sabi-Noema checkpoint it trains a 23-tensor LoopRes router (12.0M params in loopres_adapter/: 9 A_q/B_q rank-128 query maps, k_loop keys, rel_bias [9,8,25], norm_key/norm_query, w_pseudo pseudo-query bases (2×9×5120)) and runs supervised fine-tuning plus model merging; layers 16-47 are visited twice (96 layer visits over 64 stored layers), each pass keeping separate KV and Gated DeltaNet state. Stock vLLM / SGLang / llama.cpp execute each stored layer once and silently skip the second pass — the repo ships the vllm-loopres plugin plus sglang_loopres.patch and llama_cpp_loopres.patch. 256K native context, Apache-2.0, BF16 index 54,713,474,016 B across 12 shards (1,184 tensors) = 27.36B params including the 0.4B 27L/1,152-d ViT; works with the stock incoai/Qwen3.8-27B-DFlash2 draft model for speculative decoding (2.95x single-request speedup on B200).",
"sources": [
"https://arxiv.org/abs/2611.31094",
"https://www.sabi.com/blog/sabi-noema-1-5",
"https://huggingface.co/sabicap/sabi-noema-1.5",
"https://huggingface.co/sabicap/sabi-noema-1.5/raw/main/config.json",
"https://huggingface.co/sabicap/sabi-noema-1.5/raw/main/loopres_adapter/adapter_config.json",
"https://huggingface.co/sabicap/sabi-noema-1.5/blob/main/model.safetensors.index.json (12 shards, metadata.total_size 54,713,474,016 B; adapter.safetensors: 23 tensors, 12,028,680 params)"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 48,
"type": "linear",
"sub": "gated linear"
},
{
"name": "Full GQA",
"n": 16,
"type": "GQA",
"sub": "24/4 · iMRoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (48 layers · looped via LoopRes)",
"p": {
"d": 5120,
"kh": 16,
"vh": 48,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 5120 → 10240 · in_proj_z → 6144",
"projSub": "split projections (Qwen3.5 class) · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "48 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 6144 → 5120",
"cacheline": "no KV cache on linear layers — state 48 × 128 × 128 ≈ 786 K el (fp32) + conv state 10240 × 4 per layer"
},
"notes": [
"dense FFN every layer (d_ff 17408) — no MoE",
"layers 16–47 run twice — LoopRes R=2 (96 visits)"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (16 layers — every 4th · looped)",
"p": {
"d": 5120,
"nq": 24,
"nkv": 4,
"dh": 256,
"rope": "iMRoPE 64/256",
"qknorm": "zero-centered QK-norm / head",
"gate": "σ(gate) per head",
"cache": "2,048 el/token/layer × 16 full layers, + 8 re-visited layers on pass 2"
},
"notes": [
"LoopRes pass 2 re-visits full layers 16,20,…,44",
"attention module shared with Qwen3.8-Max (same class)",
"text-only input degenerates to partial RoPE"
]
}
],
"attn_bullets": [
"LoopRes R=2 (arXiv 2611.31094): layers 16–47 execute a second pass — 96 layer visits from 64 stored layers",
"loop-aware residual mixer: 9 rank-128 query maps, k_loop keys (25 slots), rel_bias [9,8,25], norm_key / norm_query, w_pseudo pseudo-query bases (2×9×5120) — 23 tensors, 12.0M params in loopres_adapter/",
"each looped layer attends over earlier loop outputs within a window of W=2 loops (superblock granularity, prelude included, exit attention)",
"separate per-pass KV cache and Gated DeltaNet state (R=2)",
"stock vLLM / SGLang / llama.cpp execute each stored layer once and silently skip pass 2 — use vllm-loopres, sglang_loopres.patch or llama_cpp_loopres.patch",
"compatible with the stock incoai/Qwen3.8-27B-DFlash2 draft model for speculative decoding"
]
},
{
"id": "dory-2-0-4b",
"name": "Nemotron Labs Dory 2.0 4B",
"org": "NVIDIA",
"family": "Nemotron",
"released": "2026-12",
"license": "OpenMDW-1.1",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 4,
"params_active_B": 4,
"n_layers": 52,
"d_model": 3072,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "Looped hybrid over 52 residual sub-layers in three blocks — 14 input + 24 recurrent + 14 output — mixing 23 gated delta-product (GDP) linear-attention layers, 6 full GQA layers (24 Q / 8 KV heads x 128, no positional embedding) and 23 squared-ReLU MLP layers; the 24-layer recurrent block is re-applied k = 1..4 times (n_recurrent_loops 4, per-request loop count). GDP: m = 3 Householder delta-rule updates per token — 8 key heads x 64, 96 value heads x 32 (3 key/value copies + 3 write strengths beta per token), conv k4 on v/k/q, L2-normed q/k, decay g = -exp(A_log)*softplus(a + dt_bias), gated RMSNorm output (8 key-head groups of 384) -> out_proj 3,072. Every recurrent- and output-block sub-layer (38) is loop-conditioned (AdaLN/FiLM from a 512->256->256 sinusoidal conditioner on loop progress t/K and budget, rank-256 gated adapter, branch gate).",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 131072,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "NoPE",
"activation": "ReLU² (relu2)",
"tie_embeddings": false,
"vision": null,
"param_check_exempt": "single-purpose layer stack: 23 GDP linear-attention + 6 full-attention + 23 relu2 MLP sub-layers (29 attention / 23 FFN) plus 152.3M loop conditioning — the per-layer decoder formula assumes every layer carries both attention and FFN; measured BF16 census 4,116,202,816 params (4.12B): 805.3M embedding + lm_head (untied), 23 GDP 1,258.3M, 6 full attention 151.0M, 23 relu2 MLP 1,736.5M, 152.3M loop conditioning (38 x 4.0M), 12.8M loop seam / conditioner / state update.",
"notes": "NVIDIA Nemotron Labs' second-generation looped (latent-recurrent) LM — the open release of the Elastic Latent Recurrence recipe (arXiv 2610.12582; post-trained research model Koi-4B) that removes the old one-loop tax: at one loop it matches a non-recurrent model of the same size and each extra loop buys accuracy (AIME25 74.8 -> 94.6, SWE-bench Verified 47.1 -> 65.5 from k=1 to k=4). 52 sub-layers split 14 input / 24 recurrent / 14 output; the recurrent block runs k = 1..4 times on a latent state that starts as the input-block output h (each loop runs state + h; re-entries pass a conditioned RMSNorm and a conditioned mix of h), with a gated state update state + beta*(out - state), beta = sigmoid(W x + b)*softplus(base_alpha_raw), a conditioned exit gate, and AdaLN loop conditioning on all 38 recurrent + output sub-layers. GDP linear attention = 3 Householder delta-rule steps per token over an fp32 recurrent state (96 v-heads x 64 k x 32 v), conv k4, L2-normed q/k; the 6 full-attention layers carry no positional embedding (NoPE); MLP is squared ReLU (relu2) at d_ff 12,288. Pre-trained on 7T tokens at 8K context then 50B tokens of 256K context extension; supports per-request loop counts, last-loop KV caching (one-loop KV footprint) and self-speculative loop_draft decoding. BF16 release (2 shards, 774 tensors) measured 4,116,202,816 params; NVFP4 and GGUF siblings are derivatives.",
"sources": [
"https://research.nvidia.com/labs/nemotron/dory2.0/",
"https://arxiv.org/abs/2610.12582",
"https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16",
"https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16/raw/main/README.md",
"https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16/raw/main/config.json",
"https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16/raw/main/model.safetensors.index.json",
"https://github.com/fladhak/vllm/tree/dory2-rebase-20261103 (vllm/model_executor/models/dory2.py + transformers_utils/configs/dory2.py: layer partitions, loop seam / state update / conditioning)"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "GDP",
"n": 23,
"type": "linear",
"sub": "Householder×3"
},
{
"name": "Full",
"n": 6,
"type": "GQA",
"sub": "24Q/8KV"
},
{
"name": "MLP",
"n": 23,
"type": "SW",
"sub": "relu² · no attn"
}
],
"pattern": "gmgmgfmgmgmgfmgmgmgfmgmgmgfmgmgmgfmgmgmgmgfmgmgmgmgm",
"pattern_map": {
"g": "linear",
"f": "GQA",
"m": "SW"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaProduct (23 layers · m = 3)",
"p": {
"d": 3072,
"kh": 8,
"vh": 96,
"dh": 64,
"vd": 32,
"conv": 4,
"proj": "in_proj: z · 3×v · 3×k · q · 3×b · a (14,720)",
"projSub": "z 3,072 · v 3×3,072 · k 3×512 · q 512 · b 3×96 · a 96",
"qsub": "L2 norm",
"vsub": "3 copies/token",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-v-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + dt_bias)",
"beta": "β = σ(b) · 3 per token",
"out": "o = qᵀS → gated RMSNorm (8 × 384) ⊗ SiLU(z)",
"outSub": "→ out_proj 3,072 → 3,072",
"cacheline": "no KV cache: fp32 state 96 × 32 × 64 + conv state 11,264 × 4 per layer per loop"
},
"notes": [
"m = 3 Householder delta-rule steps per token",
"conv k4 over 3 v-copies + 3 k-copies + q",
"gated RMSNorm grouped 8 × 384, SiLU(z) gate",
"loop-conditioned (AdaLN) on sub-layers 14–51"
]
},
{
"kind": "gqa",
"title": "Full GQA (6 layers · no positional embedding)",
"p": {
"d": 3072,
"nq": 24,
"nkv": 8,
"dh": 128,
"cache": "one KV cache per loop × 6 layers (max 4 loops); last_loop mode shares one"
},
"notes": [
"NoPE: no RoPE, 4 separate q/k/v/o projections",
"one every 3–4 GDP layers (sub-layers 5, 12, 19, 26, 33, 42)",
"loop-conditioned (AdaLN) like the recurrent block"
]
}
],
"attn_bullets": [
"52 sub-layers = 14 input + 24 recurrent + 14 output: 23 GDP + 6 full GQA + 23 relu² MLP; the recurrent block runs k = 1..4 times (Elastic Latent Recurrence, arXiv 2610.12582)",
"state starts as the input-block output h; each loop runs state + h, re-entries pass a conditioned RMSNorm + conditioned mix of h (loop_input_mixing)",
"state update: state + β·(out − state), β = σ(W x + b)·softplus(base_alpha_raw) with x the loop input; then a conditioned exit gate (first loop starts open, later closed)",
"loop conditioning (AdaLN): pre-norm output scaled + shifted (FiLM), gated rank-256 low-rank adapter, branch output gate; c = sinusoidal(t/K, budget) → 512→256→256 MLP",
"last-loop KV caching keeps attention KV at the one-loop footprint; self-speculative loop_draft (draft at k=1, verify at k) needs no separate draft model",
"measured BF16 census 4,116,202,816 params (4.12B): 805.3M embed+head, 23 GDP 1,258.3M, 6 full 151.0M, 23 MLP 1,736.5M, 152.3M loop conditioning, 12.8M seam/conditioner/state-update"
]
},
{
"id": "glm-5-4",
"name": "GLM-5.4",
"org": "Zhipu",
"family": "GLM",
"released": "2026-12",
"license": "GLM-5.4 License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 754,
"params_active_B": 42,
"n_layers": 78,
"d_model": 6144,
"d_ff": 12288,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 256,
"attention": "sparse",
"attention_detail": "All 78 layers are MLA + DSA sparse attention: 64 heads, q_lora 2048, kv_lora 512, qk_nope 192 + qk_rope 64 = 256, v 256, indexer 32 × 128 with top-2048 selection (IndexShare: only 21 of 78 layers run the indexer). Loop Transformer: 28 layers run twice (loop_cycles 2) → 106 effective layer slots = 26 prelude + 2 × 28 loop + 24 coda. The second pass reuses the first pass's top-k indices and attends over both the first pass's full-context sparse KV bank and its own 128-token sliding-window KV bank (loop_swa_window 128); per-iteration per-token gates (loop_region_gate_1_0 / _1_1) write each pass's candidate update into the residual stream.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 154880,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "ViT (24 layers, hidden 1024, 16 heads, patch 14, image 448)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "Native image + video input (temporal patch 2, spatial merge 2); 1024-d tower → 2×2 downsample → 10,240-d SwiGLU merger → 6,144-d LM, ~0.66B vision stack in total."
},
"notes": "Z.ai's first flagship Loop Transformer: 744B target params (754B with the 1-layer NextN MTP draft at physical layer 78), built by adapting a pretrained GLM-5 base through continued training rather than from scratch — 78 physical layers execute as 106 layer slots (26 prelude + 28 looped twice + 24 coda), pitched at intelligence comparable to 2T–3T models. The loop adds per-iteration per-token gates (gated progressive updates), a hybrid KV cache (pass 2 reuses pass 1's sparse top-k KV selections plus its own 128-token sliding-window bank) and free top-k index reuse. GLM-5.2-style backbone: 256 experts top-8 + 1 shared (sigmoid noaux_tc, routed_scaling 2.5), first 3 layers dense (d_ff 12,288), 1M context, 154,880 vocab; adds a 24-layer ViT for native image + video (448 px). MXFP8 release (1×32 UE8M0 blocks; BF16 sibling exists); measured 753,985,860,610 params (backbone 743.39B + MTP 9.95B + vision 0.66B); ~42B physical active, ~56B compute-equivalent active across the expanded pass.",
"sources": [
"https://z.ai/blog/glm-5.4",
"https://huggingface.co/zai-org/GLM-5.4",
"https://huggingface.co/zai-org/GLM-5.4/raw/main/config.json",
"https://cookbook.sglang.io/autoregressive/GLM/GLM-5.4",
"https://recipes.vllm.ai/zai-org/GLM-5.4"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "Prelude",
"n": 26,
"type": "sparse",
"sub": "DSA · full ctx"
},
{
"name": "Loop ×2",
"n": 28,
"type": "hybrid",
"sub": "×2 · SW 128"
},
{
"name": "Coda",
"n": 24,
"type": "sparse",
"sub": "DSA · full ctx"
}
],
"pattern": "ppppppppppppppppppppppppppllllllllllllllllllllllllllllcccccccccccccccccccccccc",
"pattern_map": {
"p": "sparse",
"l": "hybrid",
"c": "sparse"
}
},
"attn_modules": [
{
"kind": "dsaidx",
"title": "DSA indexer + IndexShare (cross-layer top-k reuse)",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"keynorm": "LN",
"note": "fp32 scoring · interleaved indexer RoPE",
"share": {
"full": 21,
"shared": 57,
"total": 78,
"layers": [
0,
1,
2,
6,
10,
14,
18,
22,
26,
30,
34,
38,
42,
46,
50,
54,
58,
62,
66,
70,
74
]
},
"cache": "k^I cached only on the 21 indexer layers — 57 shared layers cache nothing"
},
"notes": [
"IndexShare: shared layers reuse the nearest prior top-k",
"pass 2 reuses pass 1's top-k indices — no re-indexing",
"MTP layer 78 carries its own indexer"
]
},
{
"kind": "mla",
"title": "MLA + dual-bank KV for the loop",
"p": {
"d": 6144,
"nh": 64,
"qlora": 2048,
"kvlora": 512,
"nope": 192,
"rope": 64,
"v": 256,
"cache": "KV cache: c_KV 512 + k_R 64 = 576 el/token/layer × 78, + 28 × 128-token sliding-window bank for pass 2",
"yarn": null
},
"notes": [
"wider MLA: q/k 256 (192 nope + 64 rope) · v 256 · 64 heads",
"interleaved MRoPE [8,12,12] on the 64-d rope slice · theta 8e6",
"pass 2: pass-1 full-ctx sparse KV bank + own 128-token SW bank",
"loop_swa_window 128 — extra loop costs only a SW of KV"
]
}
],
"attn_bullets": [
"Loop Transformer: 78 physical layers = 26 prelude + 28 loop (run twice) + 24 coda → 106 effective layer slots (26 + 2×28 + 24)",
"gated progressive updates: per-iteration per-token gates loop_region_gate_1_0 / _1_1 (6,144 → 1 linear + bias) scale each pass's candidate update into the residual stream — pass 1 writes conservatively, pass 2 opens up",
"hybrid KV cache: pass 2 reuses pass 1's sparse top-k KV selections plus its own 128-token sliding-window KV bank (loop_swa_window 128)",
"sparse index reuse: pass 2 reuses the indexer top-k of pass 1 — zero indexing overhead",
"adapted from a pretrained GLM-5 base by continued training (not from scratch); z.ai claims 2T–3T-class intelligence",
"MTP: 1 NextN layer at physical layer 78 (eh_proj 6144×12288, own indexer) · 256 routed experts top-8 + 1 shared, first 3 layers dense (d_ff 12,288)",
"measured census 753,985,860,610 params: backbone 743.39B + MTP 9.95B + vision 0.66B; ~42B physical active / ~56B compute-equivalent"
]
},
{
"id": "hy4-1-flash",
"name": "Hunyuan Hy4.1-flash",
"org": "Tencent Hunyuan",
"family": "Hunyuan",
"released": "2026-12",
"license": "Tencent Hy License",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 220,
"params_active_B": 12,
"n_layers": 42,
"d_model": 3072,
"d_ff": 13824,
"d_ff_moe": 1536,
"moe_latent_dim": 1536,
"n_heads": 32,
"n_kv_heads": 32,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "42 layers: 12 sparse-MLA (DSA top-2,048) interleaved 1:3 with 30 SWA MLA (win 511); q_lora 1,024, kv_lora 512.",
"attn_bullets": [
"sparse MLA: 32 heads · IndexPool 16×128 indexer → top-2,048 of 1M ctx",
"SWA MLA: 64 heads · window 511 · interleaved MRoPE [12,10,10] · θ 10M / 10K",
"LatentMoE: 512 experts top-16 + 1 shared in a 1,536-d latent",
"Engram bigram/trigram tables (63.5B) at layers 2, 12, 22, 32",
"iHC: 4 residual streams · sandwich RMSNorm + element-wise gated MLA",
"DFly2.1 drafter: 5 layers / 0.85B · block 8 · taps layers 25/29/33/37/41"
],
"attention_split": {
"parts": [
{
"name": "MLA+DSA",
"n": 12,
"type": "MLA",
"sub": "top-2048"
},
{
"name": "SWA",
"n": 30,
"type": "SW",
"sub": "win 511"
}
],
"pattern": "mmwwwmwwwmwwwmwwwmwwwmwwwmwwwmwwwmwwwmwwwm",
"pattern_map": {
"m": "MLA",
"w": "SW"
}
},
"n_experts": 512,
"active_experts": 16,
"shared_experts": 1,
"vocab_size": 120832,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Hy4 ViT (27L/1152d)",
"encoder_params_B": 0.43,
"fusion": "adapter",
"notes": "27-layer, 1,152-dim, 16-head ViT (patch 16, 2×2 merge, 2D RoPE, up to 2,048 px) adapted from SigLIP2-So400m-Patch16-Res512 + RMSNorm-MLP adapter into 3,072-d; native text + image input."
},
"notes": "Tencent's 4.1 update to the cost-optimised Hy4-flash: 220B total (155.5B decoder + 63.5B Engram tables + 0.43B ViT + 0.85B DFly2.1 drafter) with 12B active per token and 1M context. text_config and vision_config are value-identical to Hy4-flash — 42 layers (1 dense + 41 MoE), 12 sparse-MLA + 30 SWA at 1:3, LatentMoE 512 experts top-16 + 1 shared in a 1,536-d latent, Engram bigram/trigram tables at four layers, iHC 4-stream residuals — so the delta is post-training (WorkBuddy RL harness for knowledge work, frontend and computer use) plus the new built-in DFly2.1 speculative drafter: 5 layers, block size 8, logit-correction rank 128, confidence head, fused MTP, reusing the target's KV cache and sparse indices from layers 25/29/33/37/41. BF16 release: 132 shards, index 440,533,691,524 B = 220.27B measured; vocab 120,832; INT4 sibling tencent/Hy4.1-flash-INT4.",
"sources": [
"https://hy.tencent.ai/research/hy4-flash",
"https://github.com/Tencent-Hunyuan/Hy4.1-flash",
"https://huggingface.co/tencent/Hy4.1-flash",
"https://huggingface.co/tencent/Hy4.1-flash/raw/main/config.json",
"https://huggingface.co/tencent/Hy4.1-flash/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"param_check_exempt": "Engram n-gram tables (63.5B) sit outside the decoder formula: card's decoder-only total 155.5B vs formula ~154B; headline 220B includes Engram + ViT + drafter"
},
{
"id": "sage-ncp-preview-9b",
"name": "Sage-NCP-Preview-9B",
"org": "Shanghai AI Lab",
"family": "Sage",
"released": "2026-12",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 8.9,
"params_active_B": 8.9,
"n_layers": 32,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": 24,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "Next Concept Prediction stack: 32 layers = token encoder 8 + concept predictor 16 (runs on 4-token mean-pooled chunks, ¼ positions) + token decoder 8; every 4-layer block is 3 Gated DeltaNet layers + 1 QK-normed MLA layer. GDN: 16 QK / 32 V heads × 128, depthwise causal conv k4, L2-normalized q/k, β = σ, g = −e^A·softplus(α + dt_bias), ZeroCenteredRMSNorm + SiLU(z) gate → out_proj 4,096. MLA: 24 heads × 256 (192 content + 64 RoPE), q_lora 1,536, kv_lora 512, v 256, partial RoPE θ 1e7, no output gate.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Shanghai AI Lab's 9B research preview of Next Concept Prediction (NCP): a dense Gated DeltaNet + MLA hybrid (32 layers = encoder 8 + predictor 16 + token decoder 8) that predicts both the next token and a 4,096-d concept of the next four tokens. The encoder mean-pools hidden states over each 4-token chunk into a concept; the predictor (16 layers at ¼ sequence positions) estimates the next chunk's concept with 32 codebooks (each 128 × 128-d vectors scored by its own head, raw-logit weighted sum) and the decoder fuses that prediction into the token stream via a learned fusion_alpha plus per-layer concept injection. Every layer reads 4 residual streams (q/k/v/residual) mixed by a learned MUDD router over block-end layer history, with cross-MUDD banks feeding the predictor (3 encoder sources) and decoder (3 encoder + 5 predictor sources). 4,096-d hidden, SwiGLU 12,288, 248,320 vocab, 8,192-token Base window (262,144 on Base-Long / Instruct / Agent / Blender), BF16, measured 8,896,598,299 params (index 17,793,196,598 B) vs 8.90B official; Apache-2.0, arXiv 2609.10715.",
"sources": [
"https://arxiv.org/abs/2609.10715",
"https://huggingface.co/internlm/Sage-NCP-Preview-9B-Base",
"https://huggingface.co/internlm/Sage-NCP-Preview-9B-Instruct/raw/main/config.json",
"https://huggingface.co/internlm/Sage-NCP-Preview-9B-Base/raw/main/config.json",
"https://huggingface.co/internlm/Sage-NCP-Preview-9B-Base/resolve/main/model.safetensors.index.json"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Gated DeltaNet",
"n": 24,
"type": "linear",
"sub": "3 per 4-layer block"
},
{
"name": "MLA",
"n": 8,
"type": "MLA",
"sub": "q1536 · kv512"
}
],
"pattern": "gggmgggmgggmgggmgggmgggmgggmgggm",
"pattern_map": {
"g": "linear",
"m": "MLA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (24 layers · 3 of every 4)",
"p": {
"d": 4096,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj 12,352 × 4,096 → q | k | v | z | β | α",
"projSub": "q/k 16×128 · v 32×128 · z 4,096 · β,α 32",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-v-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → ZeroCenteredRMSNorm ⊗ SiLU(z)",
"outSub": "→ out_proj 4,096 → 4,096",
"cacheline": "no KV cache — GDN carries fp32 state 32 × 128 × 128 per layer (+ conv state 8,192 × 4)"
},
"notes": [
"q, k, v projections read three separately routed MUDD streams",
"q,k L2-normed then repeated ×2 to 32 v-heads",
"depthwise causal conv k4 + SiLU on q|k|v before the delta rule",
"dense SwiGLU FFN: fc1 24,576 (gate+up) → 12,288 → 4,096",
"24 GDN layers = 8 encoder + 16 predictor + 8 decoder"
]
},
{
"kind": "mla",
"title": "QK-normed MLA (8 layers · every 4th layer)",
"p": {
"d": 4096,
"nh": 24,
"qlora": 1536,
"kvlora": 512,
"nope": 192,
"rope": 64,
"v": 256,
"cache": "no KV cache in release path — use_cache false, full-prefix recompute per step",
"yarn": null
},
"notes": [
"q_lora 1,536 (zero-centred RMSNorm) → 24 heads × (192 content + 64 RoPE)",
"kv_down 576 = 512 latent + 64 shared k_pos → k 192 + v 256",
"QK RMSNorm content/pos · partial RoPE 64/256 · θ 1e7 · no gate",
"2 encoder + 4 predictor + 2 decoder MLA layers"
]
}
],
"attn_bullets": [
"Next Concept Prediction: encoder 8L (token) → mean-pool ×4 → predictor 16L at ¼ positions → concept → decoder 8L (token)",
"32 linear heads (4096→128) score 32 codebooks of 128×128-d vectors with raw logits (no softmax) → concat 4,096-d concept",
"decoder input = fusion_encoder_norm(encoded) + fusion_alpha · fusion_repeated_norm(aligned concept); each decoder layer adds RMSNorm(concept)·0.05 to its 4 streams",
"MUDD residual routing: every layer reads 4 streams (q/k/v/residual) mixed by a GELU-MLP softmax router over block-end history (block 4) + learned static weights",
"Cross-MUDD banks: predictor +1 group (3 encoder sources) · decoder +2 groups (3 encoder + 5 predictor sources) · per-layer tanh gate",
"zero-centred RMSNorm on input/post/final · MuddRMSNorm output scaling init −0.999 · sandwich-style post-attn/MLP norms",
"Base ctx 8,192 · Base-Long / Instruct / Agent / Blender 262,144 · BF16 · 8.90B measured (index 17,793,196,598 B)"
]
},
{
"id": "ling-3-3-flash",
"name": "Ling-3.3-flash",
"org": "InclusionAI",
"family": "Ling",
"released": "2026-12",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 560,
"params_active_B": 25,
"n_layers": 72,
"d_model": 4096,
"d_ff": 10240,
"d_ff_moe": 1280,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "7:1 hybrid-linear — 63 KDA (Kimi Delta Attention) layers interleaved with 9 CSA (Compressed Sparse Attention) full-attention layers at indices 7/15/…/71 (layer_group_size list; confirmed on the weight map — only those 9 layers carry q_a_proj / kv_a_proj_with_mqa / indexer / w_kc / w_vc). KDA: 64 heads × 128, depthwise causal conv k=4 on q/k/v, per-channel decay f_proj 4096→8192 with per-head A_log + dt_bias, safe gate bounded by kda_lower_bound −5, full-rank sigmoid output gate g_proj 4096→8192, o_norm RMSNorm(128); no RoPE — position comes from the recurrence. CSA: gated-MLA trunk — q_a_proj 4096→1536 + q_a_layernorm, q_b_proj → 64×192 (128 nope + 64 rope), kv_a_proj_with_mqa → 512-d latent + 64-d shared rope key, head-wise sigmoid output gate g_proj 4096→64 — with the KV up-projection folded into absorbed w_kc (64×128×512) and w_vc (64×512×128), no kv_b_proj: q_nope is absorbed into the 512-d latent and attention runs over 576-d (latent + rope) keys. A 32-head Lightning Indexer (wq_b from the 1,536-d query latent → 32×128, wk 4096→128, weights_proj → 32 head weights, LayerNorm on k) pools keys in non-overlapping 4-token blocks (learned softmax gate wk_gate + wk_gate_ape[4×128]), RoPE on the leading 64 dims, scores Σ_h w_h·ReLU(q^I_h·k^I) and keeps the top-512 blocks (= 2,048 tokens). Partial M-RoPE on the 64-d rope slot (mrope_section [8,12,12]), rope_theta 2e7, rope_interleave.",
"n_experts": 512,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 157184,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial M-RoPE (CSA layers only)",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Qwen3-MoE-ViT (27L × 1152d, patch 16)",
"encoder_params_B": 0.45,
"fusion": "MLP projector",
"notes": "Native image + video input. 27-layer ViT (16 heads, GELU-tanh, 4,304 FFN, 2,304 learned position embeddings, temporal patch 2) → 2×2 patch shuffle → LayerNorm(1,152) → 2-layer linear_proj (4,608 → 4,096 → 4,096, GELU) into the 4,096-d decoder stream; vision_config.disable_merger_proj true (merger fc1/fc2 omitted), measured 0.416B ViT + 0.036B projector = 0.452B BF16. mrope_section [8,12,12] splits the 64 rope dims across time/height/width (VideoRoPE); deepstack disabled."
},
"notes": "Ant Group InclusionAI's Ling-3.3-flash is a same-scale, same-backbone upgrade of Ling-3.2-flash (560B total / 25B active, 72 layers, 512 experts top-8 + 1 shared, 4 dense head layers) whose big change is the full-attention layers: the 9 gated-MLA layers become CSA (Compressed Sparse Attention) — a 32-head compressed-block Lightning Indexer (4-token pooled blocks, top-2,048 tokens) gating an absorbed 576-d latent MLA trunk built from w_kc/w_vc instead of kv_b_proj. The 63 KDA layers, expert FFN (d_ff 1,280, SwiGLU clamped to limit 10 on layers 64-71), 8-group/top-4 sigmoid routing and the 0.45B Qwen3-MoE-ViT tower carry over unchanged. Native context window doubles to 1,048,576 tokens (rope_theta 2e7, no rope_scaling); no MTP layer is shipped (num_nextn_predict_layers 0) — the DSpark drafter lives in a separate repo (Ling-3.3-flash-dspark). Shipped FP8 (e4m3 128×128 block-wise, dynamic activations, 53 shards, index total_size 566,654,500,960 B → 564.5B logical params incl. 0.45B vision vs the 560B headline); vision tower, merger, router gates, KDA b_proj, indexer, w_kc/w_vc and g_proj stay BF16/F32. MIT; day-0 SGLang (lmsysorg/sglang:ling-3.3-flash) + vLLM with the ling3 reasoning/tool parsers; Artificial Analysis Intelligence Index v5.1.1 score 41 (+11 over Ling-3.2-flash).",
"sources": [
"https://huggingface.co/inclusionAI/Ling-3.3-flash",
"https://huggingface.co/inclusionAI/Ling-3.3-flash/raw/main/README.md",
"https://huggingface.co/inclusionAI/Ling-3.3-flash/raw/main/config.json",
"https://huggingface.co/inclusionAI/Ling-3.3-flash/resolve/main/model.safetensors.index.json",
"https://huggingface.co/inclusionAI/Ling-3.3-flash/raw/main/configuration_bailing_moe_v3_3.py",
"https://huggingface.co/inclusionAI/Ling-3.3-flash/raw/main/modeling_bailing_moe_v3_3.py"
],
"confidence": "verified",
"dense_first_layers": 4,
"attention_split": {
"parts": [
{
"name": "KDA",
"n": 63,
"type": "linear",
"sub": "delta rule · conv k4 · gated"
},
{
"name": "CSA",
"n": 9,
"type": "CSA",
"sub": "×4 pool · top-2048"
}
],
"pattern": "kkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkmkkkkkkkm",
"pattern_map": {
"k": "linear",
"m": "CSA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "KDA — Kimi Delta Attention (63 layers)",
"p": {
"d": 4096,
"kh": 64,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "q / k / v projections 4096 → 8192",
"projSub": "β: b_proj → 64 · decay: f_proj → 8192 (no LoRA)",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← Diag(e^g)·S + β·k⊗(v − (Diag(e^g)S)ᵀk)",
"decayName": "per-channel decay Diag(e^g)",
"decaySub": "g = −5·σ(·) ∈ (−5, 0)",
"beta": "β = σ(b) per head ∈ (0,1)",
"out": "o = Sᵀq → RMSNorm(128) ⊗ σ(g_proj h)",
"outSub": "full-rank gate → o_proj 8192 → 4096",
"cacheline": "no KV cache — recurrent state 64 × 128 × 128 ≈ 1.05 M el + 3 conv states (8192 × 4) per layer"
},
"notes": [
"unchanged from Ling-3.2-flash · same KDA kernel as Kimi K3",
"no_kda_lora: f_proj / g_proj run directly from h (8192 = 64×128)",
"kda_safe_gate: g = −5·σ(·) ∈ (−5, 0); β = σ(b_proj h) per head",
"q,k L2-normalized in kernel · position from the recurrence — no RoPE"
]
},
{
"kind": "mla",
"title": "CSA full-attention layer — absorbed MLA (9 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"nope_mode": false,
"gate": "σ(g_proj h) per head",
"cache": "576 el/token/layer (512 latent + 64 rope) × 9 layers ≈ 10 KB/token — only these layers cache KV; indexer adds a 128-d pooled key per 4 tokens"
},
"notes": [
"indexer keeps top-512 4-token blocks (2,048 tokens) — see panel below",
"no kv_b_proj — W_UK / W_UV stored as BF16 w_kc + w_vc (absorbed)",
"w_kc 64×128×512 · w_vc 64×512×128 · q_nope absorbed into 512-d latent",
"score in 576-d latent space (512 c_KV + 64 k_R) over kept tokens",
"partial M-RoPE 64/192 dims · [8,12,12] · θ 2e7 · interleave",
"head-wise sigmoid gate 4096→64 → dense 8192 → 4096"
]
},
{
"kind": "dsaidx",
"title": "CSA indexer — compressed-block top-k (9 layers)",
"p": {
"qlabel": "c_Q (q_lora 1,536)",
"iheads": 32,
"idim": 128,
"keynorm": "LayerNorm",
"topk": 2048,
"note": "over 4-token blocks — weighted pool (wk_gate + APE)",
"maskNote": "mask → CSA attends only the selected blocks",
"cache": "indexer cache: 128-d pooled k^I per 4 tokens + wk/wk_gate features",
"wksub": "128 — pooled per 4 tokens"
},
"notes": [
"wk 4096→128 · weights_proj 4096→32 · k_norm LayerNorm(128)",
"pool = softmax(wk_gate·h + ape[0..3]) over each 4-token block → k^I",
"RoPE on leading 64 of 128 dims (indexer_rope_interleave)",
"budget = 2,048 / 4 = 512 blocks — top-k counts tokens, not blocks"
]
}
],
"attn_bullets": [
"63 KDA layers carry no KV cache (recurrent state 64×128×128 ≈ 1.05 M el each); only the 9 CSA layers cache (576 el/token/layer + indexer pool keys)",
"CSA = compressed-block 32-head Lightning Indexer (top-512 of 4-token blocks = 2,048 tokens) over an absorbed MLA trunk (w_kc / w_vc, no kv_b_proj)",
"new vs Ling-3.2-flash: MLA→CSA full-attention layers, native 1,048,576-token context (rope_theta 2e7), no MTP layer — DSpark drafter is a separate repo",
"512 experts top-8 + 1 shared (sigmoid + aux-loss-free expert_bias, 8 groups / top-4, routed_scaling 2.5); 4 dense head layers (d_ff 10240)",
"SwiGLU clamped to limit 10 on the last 8 expert layers and last 8 shared-expert layers (layers 64-71)",
"FP8 e4m3 128×128 block-wise release (53 shards, 566.65 GB); vision tower, merger, router gates, KDA b_proj, indexer, w_kc/w_vc and g_proj stay BF16/F32"
]
},
{
"id": "pascal-mini-base",
"name": "Pascal Mini Base",
"org": "Aspas Labs",
"family": "Pascal",
"released": "2026-12",
"license": "Undeclared (no LICENSE file at release)",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 1.098,
"params_active_B": 0.359,
"n_layers": 8,
"d_model": 1536,
"d_ff": 4096,
"d_ff_moe": 1408,
"n_heads": 12,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "8 stored blocks = 2 dense prelude + 4 MoE core (applied twice) + 2 dense coda, giving 12 logical layer applications; GQA 12 query / 4 key-value heads, head_dim 128, RoPE theta 500,000, sliding window 2,048 on all but global logical layers 1, 5, 9, 11 (physical prelude 1, core 3 on both passes, coda 1); pre-norm RMSNorm, no QK-norm, no biases.",
"n_experts": 34,
"active_experts": 2,
"shared_experts": 1,
"vocab_size": 49152,
"context_length": 32768,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": true,
"vision": null,
"notes": "Aspas Labs (Brazil) trains Pascal Mini Base from scratch on 15B tokens (30% Brazilian Portuguese, 30% English, 25% code, 10% mathematics, 5% structured text) on a single H100 for an estimated US$539. Eight stored layers — a 2-layer dense prelude, a 4-layer sparse core applied twice, a 2-layer dense coda — give twelve layer applications per token: the core state starts at zero, each pass forms u(r) = h(r) + alpha_r*h0 + e_r (h0 = prelude output, alpha_r a learned scalar initialised to 1, e_r a learned pass embedding) and re-runs the same attention, expert and norm weights with its own router (4 blocks x 2 passes = 8 FP32 top-2-of-34 routers; cross-pass expert-set Jaccard 0.04 and forcing pass-1 routing on pass 2 costs +0.203 nats). The second pass is mandatory — one-pass evaluation degrades bits-per-byte from 0.885 to 1.246 on Brazilian Portuguese — and more than two passes is undefined (alpha and e are allocated for six, only two trained). 34 routed SwiGLU experts (d_ff 1,408) + 1 shared (d_ff 768) per core layer; GQA 12 Q / 4 KV heads x 128 with RoPE theta 500,000 and sliding window 2,048 except global at logical layers 1/5/9/11; 49,152-token byte-level BPE, tied embeddings, RMSNorm, 32,768 max positions (demonstrated at 2,048; YaRN x16 on the four global layers proposed but not trained). Weights are FP32, 84 tensors, 1,098,312,198 params measured (embed 75.50M + prelude 50.34M + core 921.92M + coda 50.34M + 8 routers 0.42M + norms/alpha/e 15K); the \"1.2B\" figure adds the frozen SigLIP2-B/16 encoder (92.9M) and a 9.4M projector that are not in this text-only checkpoint. Active per token: 267.6M in one pass, 319.7M distinct upper bound across two passes, 359.0M matrix-multiplication parameters for the two-pass execution (the number used here). No license is declared on the Hub repo or in the report (which states the license was unverified at this revision); benchmarks are weak (MMLU 25.8%, nine-task average 41.1%) while bits-per-byte on Brazilian Portuguese leads seven compact models (0.836 vs 0.953 next).",
"sources": [
"https://huggingface.co/aspaslabs/pascal-mini-base/resolve/main/technical-report.pdf",
"https://huggingface.co/aspaslabs/pascal-mini-base",
"https://huggingface.co/aspaslabs/pascal-mini-base/raw/main/config.json",
"https://huggingface.co/aspaslabs/pascal-mini-base/raw/main/README.md",
"https://huggingface.co/aspaslabs/pascal-mini-base/resolve/main/model.safetensors"
],
"confidence": "verified",
"dense_first_layers": 2,
"attention_split": {
"parts": [
{
"name": "Sliding",
"n": 5,
"type": "sliding",
"sub": "win 2048"
},
{
"name": "Global",
"n": 3,
"type": "global",
"sub": "RoPE θ 500k"
}
],
"pattern": "sgsssgsg",
"pattern_map": {
"s": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "gqa",
"title": "GQA — 12 Q / 4 KV heads × 128 · sliding 2,048 + global",
"p": {
"d": 1536,
"nq": 12,
"nkv": 4,
"dh": 128,
"rope": "RoPE θ 500,000 on all layers",
"cache": "8 physical layers → 12 applications: 3 global + 5 sliding (2,048); KV size 2 × 4 × 128 × 8 layers"
},
"notes": [
"global only at logical layers 1, 5, 9, 11 (prelude 1, core 3, coda 1)",
"other layers sliding window 2,048; pretraining seq len was also 2,048",
"no QK-norm, no attention bias, no sliding-window gate",
"same attention weights run on both core passes"
]
}
],
"attn_bullets": [
"8 physical blocks = 2 dense prelude + 4 MoE core + 2 dense coda; the core runs twice → 12 logical layer applications",
"recurrence: h(0)=0; u(r) = h(r) + α_r·h0 + e_r (h0 = prelude out, α_r learned scalar init 1, e_r learned pass embedding); h(r+1) = C4∘C3∘C2∘C1(u(r))",
"separate router per pass (4 blocks × 2 passes = 8 FP32 top-2-of-34 routers); cross-pass expert-set Jaccard 0.04, reusing pass-1 routing costs +0.203 nats",
"attention, experts and norms are shared by the two passes — only the router, α_r and e_r differ",
"second pass is mandatory: one-pass evaluation degrades bits/byte 0.885 → 1.246 (Brazilian Portuguese); >2 passes undefined (α, e allocated for 6)",
"2 prelude and 2 coda layers are dense SwiGLU (d_ff 4,096); only the 4 core layers are MoE",
"measured census 1,098,312,198 F32 params (84 tensors): embed 75.50M tied + prelude 50.34M + core 921.92M + coda 50.34M + routers 0.42M",
"active per token 267.6M one pass · 319.7M distinct upper bound · 359.0M matmul-equivalent (R=2, incl. tied LM head)",
"32,768 max positions in config but only 2,048 demonstrated; YaRN ×16 on global layers proposed, untrained"
]
},
{
"id": "glm-4-5",
"name": "GLM-4.5",
"org": "Zhipu",
"family": "GLM",
"released": "2025-07",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 355,
"params_active_B": 32,
"n_layers": 92,
"d_model": 5120,
"d_ff": 12288,
"d_ff_moe": 1536,
"n_heads": 96,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 96 Q / 8 KV heads, head_dim 128, QK-norm, attention bias, partial RoPE (0.5).",
"n_experts": 160,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 151552,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "355B/32B MoE with first 3 dense layers then 160 routed experts (top-8) + 1 shared; QK-norm and partial (50%) RoPE; includes an MTP layer.",
"sources": [
"https://huggingface.co/zai-org/GLM-4.5"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 5120,
"nq": 96,
"nkv": 8,
"dh": 128,
"rope": "partial RoPE 64/128",
"qknorm": "QK-RMSNorm per head",
"cache": "2,048 el/token/layer × 92"
},
"notes": [
"attention bias on q/k/v (rare in 2025) — o_proj bias-free",
"96 heads: attention width 12288 = 2.4× d_model",
"+1 MTP layer"
]
}
]
},
{
"id": "glm-4-6",
"name": "GLM-4.6",
"org": "Zhipu",
"family": "GLM",
"released": "2025-09",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 355,
"params_active_B": 32,
"n_layers": 92,
"d_model": 5120,
"d_ff": 12288,
"d_ff_moe": 1536,
"n_heads": 96,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 96 Q / 8 KV heads, head_dim 128, QK-norm, attention bias, partial RoPE (0.5).",
"n_experts": 160,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 151552,
"context_length": 202752,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Architecturally identical to GLM-4.5 but extends native context to ~200K; 160 routed experts top-8 + 1 shared.",
"sources": [
"https://huggingface.co/zai-org/GLM-4.6"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 5120,
"nq": 96,
"nkv": 8,
"dh": 128,
"rope": "partial RoPE 64/128",
"qknorm": "QK-RMSNorm per head",
"cache": "2,048 el/token/layer × 92"
},
"notes": [
"config identical to GLM-4.5 except context (198K)",
"attention bias on q/k/v · QK-norm · partial RoPE trio"
]
}
]
},
{
"id": "kimi-k2",
"name": "Kimi K2",
"org": "Moonshot",
"family": "Kimi",
"released": "2025-07",
"license": "Modified MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 1000,
"params_active_B": 32,
"n_layers": 61,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "DeepSeek-V3 MLA: kv_lora_rank 512, q_lora_rank 1536, qk_nope 128 + qk_rope 64, v_head_dim 128; 64 heads; YaRN to 128K.",
"n_experts": 384,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 163840,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "1T/32B MoE reusing DeepSeek-V3's MLA architecture but scaled to 384 routed experts (top-8) + 1 shared and only 1 dense layer; trained with the MuonClip optimizer for stability. Ships FP8.",
"sources": [
"https://huggingface.co/moonshotai/Kimi-K2-Instruct"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "mla",
"title": "Multi-head Latent Attention (MLA) module",
"p": {
"d": 7168,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "mscale² 1.81",
"cache": "KV cache: 576 el/token/layer × 61 ≈ 68.6 KB/token — identical to DeepSeek-V3 despite half the heads (cache is head-count independent)"
},
"notes": [
"64 heads (½ of DeepSeek-V3): q_b / kv_b / o_proj halve, cache unchanged",
"RoPE θ 50000 · YaRN ×32 with unusual β_fast = β_slow = 1",
"runs on DeepSeek-V3 modeling code (auto_map)"
]
}
]
},
{
"id": "minimax-m2",
"name": "MiniMax-M2",
"org": "MiniMax",
"family": "MiniMax",
"released": "2025-10",
"license": "Modified MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 230,
"params_active_B": 10,
"n_layers": 62,
"d_model": 3072,
"d_ff": 8192,
"d_ff_moe": 1536,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Full softmax GQA 48 Q / 8 KV heads (no lightning attention, unlike M1/Text-01), QK-norm, partial RoPE (rotary_dim 64).",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 200064,
"context_length": 196608,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "~230B/10B MoE with 256 experts (top-8), tuned for agentic/coding. Unlike MiniMax-Text-01/M1, M2 uses full softmax attention throughout (dropped the linear-attention hybrid).",
"sources": [
"https://huggingface.co/MiniMaxAI/MiniMax-M2"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Full softmax GQA (all 62 layers)",
"p": {
"d": 3072,
"nq": 48,
"nkv": 8,
"dh": 128,
"rope": "RoPE 64/128 · θ 5e6",
"qknorm": "per-layer QK-RMSNorm (whole projection)",
"cache": "2 × 8 × 128 = 2,048 el/token/layer × 62"
},
"notes": [
"design reversal: dropped M1/Text-01’s linear attention entirely",
"why (blog): multi-hop reasoning · numerical precision · immature infra",
"QK-norm OLMo2-style: whole projection pre-head-split, not per head",
"3 MTP modules for speculative decoding"
]
}
]
},
{
"id": "minimax-text-01",
"name": "MiniMax-Text-01",
"org": "MiniMax",
"family": "MiniMax",
"released": "2025-01",
"license": "MiniMax Model License",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 456,
"params_active_B": 45.9,
"n_layers": 80,
"d_model": 6144,
"d_ff": 9216,
"d_ff_moe": 9216,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "Lightning (linear) attention in 7 of every 8 layers + 1 softmax GQA layer (7:1); softmax layers use partial RoPE (rotary_dim 64).",
"n_experts": 32,
"active_experts": 2,
"shared_experts": 0,
"vocab_size": 200064,
"context_length": 10240000,
"norm": "RMSNorm",
"norm_placement": "post",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "456B/45.9B MoE (32 experts, top-2). Hybrid attention: lightning linear attention on 7/8 layers with a full softmax layer every 8th; postnorm placement; extrapolates to 10M+ context.",
"sources": [
"https://huggingface.co/MiniMaxAI/MiniMax-Text-01",
"https://arxiv.org/pdf/2501.08313"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Lightning",
"n": 70,
"type": "linear",
"sub": "linear attn"
},
{
"name": "Softmax GQA",
"n": 10,
"type": "GQA",
"sub": "64/8 · RoPE"
}
],
"pattern": "lllllllflllllllflllllllflllllllflllllllflllllllflllllllflllllllflllllllflllllllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Lightning Attention (70 layers)",
"p": {
"d": 6144,
"kh": 64,
"vh": 64,
"dh": 128,
"conv": null,
"proj": "qkv_proj 6144 → 24576 → SiLU",
"projSub": "64 heads × 128",
"qsub": "SiLU",
"vsub": "SiLU",
"update": "S ← e^{−slope}·S + kᵀv",
"decayName": "per-head ALiBi-slope decay",
"decaySub": "layer scale ×(1 − l/79 + ε)",
"out": "o = q·S → RMSNorm(8192) ⊗ σ(W_g h)",
"outSub": "→ out_proj 8192 → 6144",
"cacheline": "constant state 64 × 128 × 128 fp32 (4 MiB/layer) — no per-token cache; lightning layers have NO positional encoding"
},
"notes": [
"O(1) decode via the right-product kernel trick (TransNormer lineage)",
"deeper layers decay slower → longer memory"
]
},
{
"kind": "gqa",
"title": "Softmax GQA (every 8th layer — 10 layers)",
"p": {
"d": 6144,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "RoPE 64/128 · θ 1e7",
"cache": "2,048 el/token/layer — only the 10 softmax layers"
},
"notes": [
"plain GQA: no QK-norm, no gate"
]
}
],
"residual": {
"kind": "deepnorm",
"note": "Post-norm residual: h → α·LN(h) + F(LN(h)), α = 3.557 = (2·80)^¼ (DeepNorm)"
}
},
{
"id": "gemma-3-27b",
"name": "Gemma 3 27B",
"org": "Google",
"family": "Gemma",
"released": "2025-03",
"license": "Gemma",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 27,
"params_active_B": 27,
"n_layers": 62,
"d_model": 5376,
"d_ff": 21504,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 16,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "GQA 32 Q / 16 KV heads with QK-norm; 5 local sliding-window (1024) layers per 1 global layer; local RoPE base 10K, global RoPE base 1M.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 262208,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "sandwich",
"pos_encoding": "RoPE",
"activation": "GeGLU",
"tie_embeddings": true,
"vision": {
"encoder": "SigLIP-So400m",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "SigLIP-So400m encoder (896x896 image); 256 tokens/image via a mean-pool projector into the LM."
},
"notes": "Dense 27B LM with interleaved 5:1 local:global attention (local sliding window 1024) to cut KV-cache cost, QK-norm, GeGLU MLP, and sandwich (pre+post) RMSNorm around each block. Multimodal via a SigLIP encoder.",
"sources": [
"https://huggingface.co/google/gemma-3-27b-it",
"https://arxiv.org/html/2503.19786v1"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Local SWA",
"n": 52,
"type": "sliding",
"sub": "win 1024"
},
{
"name": "Global",
"n": 10,
"type": "global",
"sub": "RoPE 1M"
}
],
"pattern": "lllllglllllglllllglllllglllllglllllglllllglllllglllllglllllgll",
"pattern_map": {
"l": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "5:1 local / global attention with dual RoPE",
"p": {
"variants": [
{
"n": 52,
"name": "local sliding 1024",
"type": "sliding",
"span": "win",
"frac": 0.3,
"spanLabel": "window 1024",
"sub1": "GQA 32Q / 16KV × 128 · QK-norm",
"sub2": "RoPE θ 10K (local frequency)"
},
{
"n": 10,
"name": "global",
"type": "global",
"span": "full",
"spanLabel": "full 128K",
"sub1": "RoPE θ 1M · 8× linear interp",
"sub2": "1 global after every 5 local"
}
],
"common": [
"softmax scale 1/√168 (query_pre_attn_scalar), not 1/√head_dim",
"QK-norm replaces Gemma-2 soft-capping",
"sandwich RMSNorm around both sublayers"
],
"cache": "global layers: 4,096 el/token unbounded · local capped at 1024 tokens"
}
}
]
},
{
"id": "ernie-4-5-300b-a47b",
"name": "ERNIE 4.5 300B-A47B",
"org": "Baidu",
"family": "ERNIE",
"released": "2025-06",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 300,
"params_active_B": 47,
"n_layers": 54,
"d_model": 8192,
"d_ff": 28672,
"d_ff_moe": 3584,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 64 Q / 8 KV heads, head_dim 128; FlashMask dynamic attention masking; RoPE theta 500K.",
"n_experts": 64,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 103424,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "300B/47B text MoE (64 routed experts, top-8, no shared); first 3 layers dense. Text portion of Baidu's heterogeneous-MoE ERNIE 4.5 (full multimodal model ~424B); includes an MTP layer.",
"sources": [
"https://huggingface.co/baidu/ERNIE-4.5-300B-A47B-PT",
"https://ernie.baidu.com/blog/publication/ERNIE_Technical_Report.pdf"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 8192,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ 500K",
"cache": "2,048 el/token/layer × 54"
},
"notes": [
"bias-free projections everywhere (use_bias false)",
"FlashMask is training infra — inference attention is plain GQA",
"+1 MTP layer"
]
}
]
},
{
"id": "glm-5-2",
"name": "GLM-5.2",
"org": "Zhipu",
"family": "GLM",
"released": "2026-06",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 744,
"params_active_B": 40,
"n_layers": 78,
"d_model": 6144,
"d_ff": 12288,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 256,
"attention": "sparse",
"attention_detail": "DeepSeek-style MLA + DSA sparse attention (index_topk 2048; IndexShare: only 21 of 78 layers run the indexer, the rest reuse the nearest top-k); q_lora 2048, kv_lora 512, qk_nope 192 + qk_rope 64 = 256, v 256.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 154880,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "GLM-5.2 continues the GLM-5 line's DeepSeek-style MLA + DSA sparse attention (top-2048 keys; the GQA-to-MLA+DSA shift happened at GLM-5, which is what enables the 1M-token context); 744B/40B, 256 experts top-8 + 1 shared.",
"sources": [
"https://huggingface.co/zai-org/GLM-5.2"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "dsaidx",
"title": "DSA indexer + IndexShare (cross-layer top-k reuse)",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"keynorm": "LN",
"note": "fp32 scoring · interleaved indexer RoPE",
"share": {
"full": 21,
"shared": 57,
"total": 78,
"layers": [
0,
1,
2,
6,
10,
14,
18,
22,
26,
30,
34,
38,
42,
46,
50,
54,
58,
62,
66,
70,
74
]
},
"cache": "k^I cached only on the 21 indexer layers — 57 shared layers cache nothing"
},
"notes": [
"IndexShare: shared layers reuse the nearest preceding top-k verbatim",
"README: 2.9× per-token FLOP cut at 1M ctx · MTP keeps its own indexer",
"indexers distilled against the averaged attention of served layers"
]
},
{
"kind": "mla",
"title": "MLA base (GLM-wide variant)",
"p": {
"d": 6144,
"nh": 64,
"qlora": 2048,
"kvlora": 512,
"nope": 192,
"rope": 64,
"v": 256,
"cache": "KV cache: c_KV 512 + k_R 64 = 576 el/token/layer × 78 ≈ 87.8 KB/token bf16",
"yarn": null
},
"notes": [
"wider MLA: q/k 256 (192 nope + 64 rope) · v 256 · 64 heads",
"GLM-5 report: bigger head dim, fewer heads than DeepSeek",
"plain RoPE — no YaRN temperature",
"1M context via RoPE θ 8e6 (no YaRN)"
]
}
]
},
{
"id": "kimi-k2-7",
"name": "Kimi K2.7",
"org": "Moonshot",
"family": "Kimi",
"released": "2026-06",
"license": "Modified MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 1000,
"params_active_B": 32,
"n_layers": 61,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "DeepSeek-V3-style MLA (kv_lora 512, q_lora 1536, qk 192, v 128); full attention.",
"n_experts": 384,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 163840,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MoonViT",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "400M MoonViT vision encoder for native multimodal input."
},
"notes": "Kimi K2.7-Code: 1T/32B MoE on the DeepSeek-V3 MLA backbone (61 layers, 384 experts top-8 + 1 shared), now multimodal via a 400M MoonViT encoder; 256K context.",
"sources": [
"https://www.kimi.com/resources/kimi-k2-7-code",
"https://huggingface.co/moonshotai/Kimi-K2.7-Code",
"https://huggingface.co/moonshotai/Kimi-K2.7-Code/raw/main/config.json"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "mla",
"title": "Multi-head Latent Attention (MLA) module",
"p": {
"d": 7168,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "mscale² 2.0",
"cache": "KV cache: 576 el/token/layer × 61 ≈ 68.6 KB/token bf16"
},
"notes": [
"attention identical to K2.6 (key-by-key diff) — only quantization differs",
"MoonViT 400M vision tower unchanged from K2.6"
]
}
]
},
{
"id": "llama-3-3-70b",
"name": "Llama 3.3 70B",
"org": "Meta",
"family": "Llama",
"released": "2024-12",
"license": "Llama 3.3 Community",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 70,
"params_active_B": 70,
"n_layers": 80,
"d_model": 8192,
"d_ff": 28672,
"d_ff_moe": null,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Full attention, GQA 64 query / 8 KV heads; RoPE theta 500000 with Llama3 rope-scaling (factor 8) for 128K context.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 128256,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Dense 70B decoder, architecturally identical to Llama 3.1 70B; instruction-tuned refresh reaching ~405B-class quality. GQA with 8 KV heads, 128K context.",
"sources": [
"https://huggingface.co/meta-llama/Llama-3.3-70B-Instruct"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 8192,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ500K · llama3 ×8",
"cache": "2,048 el/token/layer × 80"
},
"notes": [
"the plain-GQA reference design: no QK-norm, no bias, no window"
]
}
]
},
{
"id": "llama-4-scout",
"name": "Llama 4 Scout (17B-16E)",
"org": "Meta",
"family": "Llama",
"released": "2025-04",
"license": "Llama 4 Community",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 109,
"params_active_B": 17,
"n_layers": 48,
"d_model": 5120,
"d_ff": 16384,
"d_ff_moe": 8192,
"n_heads": 40,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "iRoPE: interleaved chunked local attention (chunk 8192) with global NoPE layers every 4th layer; QK-norm on RoPE layers; GQA 40/8; temperature-scaled attention for extrapolation to 10M context.",
"n_experts": 16,
"active_experts": 1,
"shared_experts": 1,
"vocab_size": 202048,
"context_length": 10485760,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "iRoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MetaCLIP (native early-fusion)",
"encoder_params_B": null,
"fusion": "early-fusion",
"notes": "Native multimodal via early fusion of vision tokens into the decoder."
},
"notes": "MoE with 16 routed experts (top-1) plus 1 always-on shared expert in every layer; native multimodal early fusion; iRoPE (RoPE + periodic NoPE layers) enables a 10M-token context. Fits one H100 at int4.",
"sources": [
"https://huggingface.co/meta-llama/Llama-4-Scout-17B-16E-Instruct",
"https://ai.meta.com/blog/llama-4-multimodal-intelligence/"
],
"confidence": "verified",
"moe_every": 1,
"attention_split": {
"parts": [
{
"name": "Local",
"n": 36,
"type": "sliding",
"sub": "chunk 8192"
},
{
"name": "Global NoPE",
"n": 12,
"type": "global",
"sub": "every 4th"
}
],
"pattern": "lllglllglllglllglllglllglllglllglllglllglllglllg",
"pattern_map": {
"l": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "iRoPE — chunked-local RoPE + global NoPE",
"p": {
"variants": [
{
"n": 36,
"name": "chunked local (RoPE)",
"type": "sliding",
"span": "chunk",
"frac": 0.4,
"spanLabel": "8192-token chunks (block-diagonal)",
"sub1": "GQA 40Q / 8KV × 128",
"sub2": "RoPE θ 500K · llama3 ×16",
"sub3": "L2 QK-norm after RoPE"
},
{
"n": 12,
"name": "global NoPE",
"type": "global",
"span": "full",
"spanLabel": "full 10M",
"sub1": "no positional encoding — every 4th layer",
"sub2": "inference: Q × (1 + 0.1·log1p(pos/8192))"
}
],
"common": [
"chunked ≠ rolling window: attention resets at each 8192 boundary",
"Scout: weightless L2 QK-norm on RoPE layers"
],
"cache": "NoPE layers: 2,048 el/token unbounded · chunked layers capped at 8192"
}
}
]
},
{
"id": "llama-4-maverick",
"name": "Llama 4 Maverick (17B-128E)",
"org": "Meta",
"family": "Llama",
"released": "2025-04",
"license": "Llama 4 Community",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 400,
"params_active_B": 17,
"n_layers": 48,
"d_model": 5120,
"d_ff": 16384,
"d_ff_moe": 8192,
"n_heads": 40,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "hybrid",
"attention_detail": "iRoPE: chunked local attention (chunk 8192) interleaved with global NoPE layers every 4th layer; GQA 40/8; no QK-norm. MoE alternates with dense layers (interleave step 2).",
"n_experts": 128,
"active_experts": 1,
"shared_experts": 1,
"vocab_size": 202048,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "iRoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MetaCLIP (native early-fusion)",
"encoder_params_B": null,
"fusion": "early-fusion",
"notes": "Native multimodal early fusion."
},
"notes": "128 routed experts (top-1) plus 1 shared expert, with MoE layers alternating with dense FFN layers; 17B active of ~400B total; native multimodal; 1M-token context.",
"sources": [
"https://huggingface.co/meta-llama/Llama-4-Maverick-17B-128E-Instruct",
"https://ai.meta.com/blog/llama-4-multimodal-intelligence/"
],
"confidence": "verified",
"moe_every": 2,
"attention_split": {
"parts": [
{
"name": "Local",
"n": 36,
"type": "sliding",
"sub": "chunk 8192"
},
{
"name": "Global NoPE",
"n": 12,
"type": "global",
"sub": "every 4th"
}
],
"pattern": "lllglllglllglllglllglllglllglllglllglllglllglllg",
"pattern_map": {
"l": "sliding",
"g": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "iRoPE — chunked-local RoPE + global NoPE",
"p": {
"variants": [
{
"n": 36,
"name": "chunked local (RoPE)",
"type": "sliding",
"span": "chunk",
"frac": 0.4,
"spanLabel": "8192-token chunks (block-diagonal)",
"sub1": "GQA 40Q / 8KV × 128",
"sub2": "RoPE θ 500K · no scaling",
"sub3": "no QK-norm"
},
{
"n": 12,
"name": "global NoPE",
"type": "global",
"span": "full",
"spanLabel": "full 1M",
"sub1": "no positional encoding — every 4th layer",
"sub2": "inference: Q × (1 + 0.1·log1p(pos/8192))"
}
],
"common": [
"chunked ≠ rolling window: attention resets at each 8192 boundary",
"Maverick: NO QK-norm (the Scout differentiator)"
],
"cache": "NoPE layers: 2,048 el/token unbounded · chunked layers capped at 8192"
}
}
]
},
{
"id": "mistral-small-3-1-24b",
"name": "Mistral Small 3.1 24B",
"org": "Mistral AI",
"family": "Mistral",
"released": "2025-03",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 24,
"params_active_B": 24,
"n_layers": 40,
"d_model": 5120,
"d_ff": 32768,
"d_ff_moe": null,
"n_heads": 32,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Full (dense) attention, no sliding window; GQA 32 query / 8 KV heads; RoPE theta 1e9 for 128K context.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 131072,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Pixtral ViT",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "Pixtral vision encoder for native multimodality."
},
"notes": "Dense 24B decoder with large RoPE theta (1e9) and no sliding window (unlike earlier Mistral); adds a Pixtral vision encoder. 128K context, Apache-2.0.",
"sources": [
"https://huggingface.co/mistralai/Mistral-Small-3.1-24B-Instruct-2503"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 5120,
"nq": 32,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ 1e9",
"cache": "2,048 el/token/layer × 40"
},
"notes": [
"attention inner dim 4096 < d_model 5120 — q_proj down-projects",
"θ 1e9 for 128K, no scaling, no window",
"Pixtral ViT: 2D RoPE, full attention"
]
}
]
},
{
"id": "mixtral-8x22b",
"name": "Mixtral 8x22B",
"org": "Mistral AI",
"family": "Mixtral",
"released": "2024-04",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 141,
"params_active_B": 39,
"n_layers": 56,
"d_model": 6144,
"d_ff": null,
"d_ff_moe": 16384,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Full attention, GQA 48 query / 8 KV heads; RoPE theta 1e6; no sliding window in this release.",
"n_experts": 8,
"active_experts": 2,
"shared_experts": null,
"vocab_size": 32768,
"context_length": 65536,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Classic sparse MoE: 8 experts per FFN, top-2 routed, no shared expert; 141B total / ~39B active. 64K context, 32K vocab. The reference open MoE.",
"sources": [
"https://huggingface.co/mistralai/Mixtral-8x22B-Instruct-v0.1",
"https://mistral.ai/news/mixtral-8x22b/"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 6144,
"nq": 48,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ 1e6",
"cache": "2,048 el/token/layer × 56"
},
"notes": [
"dropped the Mistral-7B-era 4K sliding window — pure full attention"
]
}
]
},
{
"id": "gpt-oss-120b",
"name": "gpt-oss-120b",
"org": "OpenAI",
"family": "gpt-oss",
"released": "2025-08",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 117,
"params_active_B": 5.1,
"n_layers": 36,
"d_model": 2880,
"d_ff": null,
"d_ff_moe": 2880,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 64,
"attention": "hybrid",
"attention_detail": "Alternating banded sliding-window (window 128) and full attention layers; learned per-head attention sinks; GQA 64/8; YaRN RoPE (theta 150000, factor 32) to 131K.",
"n_experts": 128,
"active_experts": 4,
"shared_experts": null,
"vocab_size": 201088,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "OpenAI's open-weight MoE: 128 experts (top-4), MXFP4-quantized expert weights (~63GB, fits one 80GB GPU); sliding-window+full attention alternation with learned attention sinks; clipped SwiGLU. 5.1B active / 117B total.",
"sources": [
"https://huggingface.co/openai/gpt-oss-120b",
"https://openai.com/index/introducing-gpt-oss/"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Sliding",
"n": 18,
"type": "sliding",
"sub": "win 128"
},
{
"name": "Full",
"n": 18,
"type": "global",
"sub": "attn sinks"
}
],
"pattern": "sfsfsfsfsfsfsfsfsfsfsfsfsfsfsfsfsfsf",
"pattern_map": {
"s": "sliding",
"f": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "Alternating sliding / full attention with sinks",
"p": {
"variants": [
{
"n": 18,
"name": "sliding window 128",
"type": "sliding",
"span": "win",
"frac": 0.18,
"spanLabel": "window 128",
"sub1": "GQA 64Q / 8KV × 64 · biased q/k/v/o",
"sub2": "YaRN RoPE θ 150K ×32 (every layer)"
},
{
"n": 18,
"name": "full attention",
"type": "global",
"span": "full",
"spanLabel": "full context 131K",
"sub1": "same GQA heads + sinks",
"sub2": "order S,F,S,F,… — layer 0 sliding"
}
],
"common": [
"learned per-head sink logit — softmax mass can be < 1",
"head_dim 64: attention width 4096 > d_model 2880"
],
"sink": true,
"cache": "full layers: 1,024 el/token unbounded · sliding layers capped at 128 tokens"
},
"notes": []
}
]
},
{
"id": "gpt-oss-20b",
"name": "gpt-oss-20b",
"org": "OpenAI",
"family": "gpt-oss",
"released": "2025-08",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 21,
"params_active_B": 3.6,
"n_layers": 24,
"d_model": 2880,
"d_ff": null,
"d_ff_moe": 2880,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 64,
"attention": "hybrid",
"attention_detail": "Alternating banded sliding-window (window 128) and full attention; learned per-head attention sinks; GQA 64/8; YaRN RoPE to 131K.",
"n_experts": 32,
"active_experts": 4,
"shared_experts": null,
"vocab_size": 201088,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Smaller gpt-oss with 32 experts (top-4), MXFP4-quantized experts fitting ~16GB; same sliding-window+full alternation with attention sinks and clipped SwiGLU. 3.6B active / 21B total.",
"sources": [
"https://huggingface.co/openai/gpt-oss-20b",
"https://openai.com/index/introducing-gpt-oss/"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "Sliding",
"n": 12,
"type": "sliding",
"sub": "win 128"
},
{
"name": "Full",
"n": 12,
"type": "global",
"sub": "attn sinks"
}
],
"pattern": "sfsfsfsfsfsfsfsfsfsfsfsf",
"pattern_map": {
"s": "sliding",
"f": "global"
}
},
"attn_modules": [
{
"kind": "swa",
"title": "Alternating sliding / full attention with sinks",
"p": {
"variants": [
{
"n": 12,
"name": "sliding window 128",
"type": "sliding",
"span": "win",
"frac": 0.18,
"spanLabel": "window 128",
"sub1": "GQA 64Q / 8KV × 64 · biased q/k/v/o",
"sub2": "YaRN RoPE θ 150K ×32 (every layer)"
},
{
"n": 12,
"name": "full attention",
"type": "global",
"span": "full",
"spanLabel": "full context 131K",
"sub1": "same GQA heads + sinks",
"sub2": "order S,F,S,F,… — layer 0 sliding"
}
],
"common": [
"learned per-head sink logit — softmax mass can be < 1",
"head_dim 64: attention width 4096 > d_model 2880"
],
"sink": true,
"cache": "full layers: 1,024 el/token unbounded · sliding layers capped at 128 tokens"
},
"notes": []
}
]
},
{
"id": "qwen2.5-vl-72b",
"name": "Qwen2.5-VL-72B",
"org": "Alibaba",
"family": "Qwen2.5-VL",
"released": "2025-01",
"license": "Qwen License",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 73,
"params_active_B": 73,
"n_layers": 80,
"d_model": 8192,
"d_ff": 29568,
"d_ff_moe": null,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 64 query / 8 KV heads; full attention (sliding window disabled). M-RoPE for video/time alignment.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 152064,
"context_length": 128000,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "M-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Native-dynamic-resolution ViT (depth 32, hidden 1280)",
"encoder_params_B": 0.675,
"fusion": "adapter",
"notes": "From-scratch ViT with window attention (window 112) + full attention at 4 layers; MLP patch-merger (2x2 -> 8192); 2D-RoPE; native dynamic resolution."
},
"notes": "Dense 72B Qwen2.5 LLM + from-scratch native-dynamic-resolution ViT with window attention for near-linear visual scaling; M-RoPE adds absolute-time/video alignment.",
"sources": [
"https://huggingface.co/Qwen/Qwen2.5-VL-72B-Instruct",
"https://arxiv.org/abs/2502.13923"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "GQA + chunked M-RoPE module",
"p": {
"d": 8192,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "M-RoPE [16t|24h|24w]",
"cache": "2,048 el/token/layer × 80"
},
"notes": [
"QKV bias (Qwen2 era) · no QK-norm",
"video: temporal axis advances with real time (2 tokens/s)",
"ViT: 112-px window attention in 28 of 32 blocks"
]
}
]
},
{
"id": "qwen3-vl-235b-a22b",
"name": "Qwen3-VL-235B-A22B",
"org": "Alibaba",
"family": "Qwen3-VL",
"released": "2025-09",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 235,
"params_active_B": 22,
"n_layers": 94,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": 1536,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 64 query / 4 KV heads, head_dim 128 (decoupled); Interleaved-MRoPE, rope_theta 5e6.",
"n_experts": 128,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 151936,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "Interleaved-MRoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "Redesigned ViT (depth 27, hidden 1152)",
"encoder_params_B": 0.58,
"fusion": "adapter",
"notes": "MLP merger (2x2) plus DeepStack: features extracted from ViT layers 8/16/24 and injected into the first three LLM decoder layers; native dynamic resolution."
},
"notes": "Qwen3-235B-A22B MoE backbone (128 experts / 8 active, no shared) fused with a ViT via DeepStack multi-level feature injection and Interleaved-MRoPE; 256K native context extendable to 1M.",
"sources": [
"https://huggingface.co/Qwen/Qwen3-VL-235B-A22B-Instruct",
"https://arxiv.org/abs/2511.21631"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "GQA + Interleaved-MRoPE module",
"p": {
"d": 4096,
"nq": 64,
"nkv": 4,
"dh": 128,
"rope": "iMRoPE [24t,20h,20w]",
"qknorm": "QK-RMSNorm per head",
"cache": "1,024 el/token/layer × 94"
},
"notes": [
"MRoPE interleaved T,H,W,… — every axis spans the full spectrum",
"DeepStack: ViT layer-8/16/24 features added into decoder layers 0–2",
"ViT: 27 blocks, all full attention (no windows)"
]
}
]
},
{
"id": "internvl3-78b",
"name": "InternVL3-78B",
"org": "OpenGVLab",
"family": "InternVL3",
"released": "2025-04",
"license": "Qwen License",
"modality": "multimodal",
"decoder_type": "Dense",
"params_total_B": 78,
"params_active_B": 78,
"n_layers": 80,
"d_model": 8192,
"d_ff": 29568,
"d_ff_moe": null,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 64 query / 8 KV heads, head_dim 128; RoPE theta 1e6 with dynamic-NTK scaling.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 151674,
"context_length": 32768,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "InternViT-6B-448px (depth 45, hidden 3200, QK-norm)",
"encoder_params_B": 6.0,
"fusion": "adapter",
"notes": "ViT-MLP-LLM; pixel-shuffle downsampling cuts visual tokens to 1/4, MLP projector to 8192; dynamic 448px tiling (1-12 tiles + thumbnail)."
},
"notes": "Dense InternViT-6B encoder + Qwen2.5-72B LLM via an MLP projector; adds Native Multimodal Pre-Training and Variable Visual Position Encoding (V2PE). ~78B total = 6B ViT + 72B LLM.",
"sources": [
"https://huggingface.co/OpenGVLab/InternVL3-78B",
"https://arxiv.org/abs/2504.10479"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module (Qwen2.5-72B LLM)",
"p": {
"d": 8192,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ1e6 · dyn-NTK ×2",
"cache": "2,048 el/token/layer × 80"
},
"notes": [
"QKV bias (Qwen2.5 heritage) · no QK-norm",
"InternViT-6B: QK-norm + RMSNorm inside the ViT (25 × 128 heads)",
"pixel-shuffle: 1024 → 256 visual tokens per 448-px tile"
]
}
]
},
{
"id": "kimi-vl-a3b",
"name": "Kimi-VL-A3B",
"org": "Moonshot",
"family": "Kimi-VL",
"released": "2025-04",
"license": "MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 16,
"params_active_B": 2.8,
"n_layers": 27,
"d_model": 2048,
"d_ff": 11264,
"d_ff_moe": 1408,
"n_heads": 16,
"n_kv_heads": 16,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "MLA (DeepSeek-V2-Lite style: direct full-rank q_proj, no query latent — q_lora_rank null): kv_lora_rank 512, decoupled RoPE qk_nope 128 + qk_rope 64 (=192), v_head_dim 128.",
"n_experts": 64,
"active_experts": 6,
"shared_experts": 2,
"vocab_size": 163840,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MoonViT (SigLIP-SO400M init; depth 27, hidden 1152)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "Native-resolution encoder (no tiling), 2x2 spatial merge then MLP projector into 2048-dim LLM space."
},
"notes": "Efficient MoE VLM: MoonViT + MLP projector feeding a Moonlight-16B-A3B DeepSeek-V3-style MoE LLM (MLA, aux-loss-free routing, 64 routed + 2 shared, 6 active); ~2.8B active of 16B, 128K context.",
"sources": [
"https://huggingface.co/moonshotai/Kimi-VL-A3B-Instruct",
"https://arxiv.org/abs/2504.07491"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "mla",
"title": "MLA module — no query compression (V2-Lite form)",
"p": {
"d": 2048,
"nh": 16,
"qlora": null,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"cache": "KV cache: 576 el/token/layer × 27 ≈ 30.4 KB/token bf16 — ~7.1× smaller than 16-head MHA"
},
"notes": [
"q_lora_rank null → full-rank q_proj (2048→3072); no c_Q latent",
"long context via RoPE θ 800000 — no YaRN (unique in this family)",
"attention code is a verbatim copy of DeepseekV3Attention"
]
}
]
},
{
"id": "gpt2-xl",
"name": "GPT-2 XL",
"org": "OpenAI",
"family": "GPT-2",
"released": "2019-11",
"license": "MIT",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 1.5,
"params_active_B": 1.5,
"n_layers": 48,
"d_model": 1600,
"d_ff": 6400,
"d_ff_moe": null,
"n_heads": 25,
"n_kv_heads": 25,
"head_dim": 64,
"attention": "MHA",
"attention_detail": "Standard multi-head causal self-attention, 25 heads x 64 dim; no GQA/MQA.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 50257,
"context_length": 1024,
"norm": "LayerNorm",
"norm_placement": "pre",
"pos_encoding": "learned",
"activation": "GeLU",
"tie_embeddings": true,
"vision": null,
"notes": "Historical anchor: largest GPT-2 (1.5B). Popularized pre-normalization + an extra final LayerNorm, learned absolute positional embeddings, and tied input/output embeddings (tanh-approx GeLU).",
"sources": [
"https://huggingface.co/openai-community/gpt2-xl",
"https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Multi-Head Attention module (canonical GPT-2)",
"p": {
"d": 1600,
"nq": 25,
"nkv": 25,
"dh": 64,
"rope": "learned abs. positions",
"cache": "2 × 25 × 64 = 3,200 el/token/layer × 48"
},
"notes": [
"fused QKV as Conv1D with bias on every projection",
"odd head count: 25 = 1600 / 64",
"pre-LN + final LayerNorm · GELU(tanh) · dropout 0.1"
]
}
]
},
{
"id": "llama-2-70b",
"name": "Llama 2 70B",
"org": "Meta",
"family": "Llama 2",
"released": "2023-07",
"license": "Llama 2 Community",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 70,
"params_active_B": 70,
"n_layers": 80,
"d_model": 8192,
"d_ff": 28672,
"d_ff_moe": null,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Grouped-query attention, 64 query heads sharing 8 KV heads, head_dim 128; ~8x smaller KV cache vs MHA.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 32000,
"context_length": 4096,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "The GQA anchor: GQA applied to 34B/70B sizes (smaller Llama 2 use MHA). Pre-norm RMSNorm + RoPE + SwiGLU with ~2/3 scaling.",
"sources": [
"https://huggingface.co/meta-llama/Llama-2-70b-hf",
"https://arxiv.org/abs/2307.09288"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 8192,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ 10K · 4K context",
"cache": "2,048 el/token/layer × 80"
},
"notes": [
"the GQA anchor: only 70B in the Llama-2 family uses GQA (7B/13B are MHA)"
]
}
]
},
{
"id": "flux1-dev",
"name": "FLUX.1 [dev]",
"org": "Black Forest Labs",
"family": "FLUX.1",
"released": "2024-08",
"license": "FLUX.1 [dev] Non-Commercial",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 12,
"params_active_B": 12,
"n_layers": 57,
"d_model": 3072,
"d_ff": 12288,
"d_ff_moe": null,
"n_heads": 24,
"n_kv_heads": null,
"head_dim": 128,
"attention": "MMDiT",
"attention_detail": "19 double-stream (MMDiT, joint text+image attention with separate modulation) + 38 single-stream (unified DiT) blocks; QK-RMSNorm.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "2D-RoPE",
"activation": "GeLU",
"tie_embeddings": false,
"vision": null,
"notes": "12B rectified-flow (flow-matching) text-to-image transformer; 57 blocks = 19 double-stream + 38 single-stream. Text via T5-XXL + CLIP-L; 16-ch VAE latent; guidance-distilled; axial RoPE; AdaLN timestep/guidance modulation.",
"sources": [
"https://huggingface.co/black-forest-labs/FLUX.1-dev"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "mmdit",
"title": "Double-stream MMDiT block (×19)",
"p": {
"d": 3072,
"mods": 6,
"pos": "3-axis RoPE [16,56,56] θ 10K — txt ids 0 (unrotated), img (row, col)",
"cap": "no mask, no KV cache — full bidirectional attention recomputed each denoising step"
},
"notes": [
"24 heads × 128 · QK-RMSNorm per head",
"streams share only the attention op — all weights separate"
]
},
{
"kind": "sstream",
"title": "Single-stream parallel block (×38)",
"p": {
"d": 3072,
"l1": 21504,
"qkv": 9216,
"mlp": 12288,
"nh": 24,
"dh": 128,
"cap": "ViT-22B-style parallel attention + MLP: one fused input and one fused output projection"
}
}
]
},
{
"id": "stable-diffusion-3-5-large",
"name": "Stable Diffusion 3.5 Large",
"org": "Stability AI",
"family": "Stable Diffusion 3.5",
"released": "2024-10",
"license": "Stability Community",
"modality": "image-gen",
"decoder_type": "DiT (diffusion transformer)",
"params_total_B": 8,
"params_active_B": 8,
"n_layers": 38,
"d_model": 2432,
"d_ff": 9728,
"d_ff_moe": null,
"n_heads": 38,
"n_kv_heads": null,
"head_dim": 64,
"attention": "MMDiT",
"attention_detail": "Joint (multimodal) text+image attention with per-stream modulation, concatenated for one attention op; QK-RMSNorm.",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": null,
"context_length": null,
"norm": "AdaLN",
"norm_placement": "pre",
"pos_encoding": "2D-sincos (fixed)",
"activation": "GeLU",
"tie_embeddings": false,
"vision": null,
"notes": "8B improved-MMDiT rectified-flow text-to-image model. Three text encoders (CLIP-L + OpenCLIP-bigG + T5-XXL); 16-ch VAE, patch_size 2, fixed 2D-sincos patch pos emb; QK-RMSNorm added over SD3 for stable high-res training.",
"sources": [
"https://huggingface.co/stabilityai/stable-diffusion-3.5-large",
"https://arxiv.org/abs/2403.03206"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "mmdit",
"title": "MMDiT joint block (×38)",
"p": {
"d": 2432,
"mods": 6,
"pos": "fixed 2D-sincos pos-emb added at patch embed (192×192 grid) — no RoPE",
"cap": "final block: context stream is pre_only — it feeds joint attention but its output is discarded"
},
"notes": [
"38 heads × 64 (heads = depth scaling rule)",
"QK-RMSNorm added in SD3.5 for bf16 hi-res stability",
"no MMDiT-X dual attention in Large (Medium only)"
]
}
]
},
{
"id": "qwen3-32b",
"name": "Qwen3-32B",
"org": "Alibaba",
"family": "Qwen",
"released": "2025-04",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "Dense",
"params_total_B": 32.8,
"params_active_B": 32.8,
"n_layers": 64,
"d_model": 5120,
"d_ff": 25600,
"d_ff_moe": null,
"n_heads": 64,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 64 query / 8 KV heads, head_dim 128 (decoupled from d_model); QK-Norm (RMSNorm on q,k)",
"n_experts": null,
"active_experts": null,
"shared_experts": null,
"vocab_size": 151936,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Dense Qwen3 with QK-Norm on query/key for training stability; head_dim (128) decoupled from hidden_size. Native 32K context, extendable to 131K via YARN.",
"sources": [
"https://huggingface.co/Qwen/Qwen3-32B/raw/main/config.json",
"https://arxiv.org/abs/2505.09388"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 5120,
"nq": 64,
"nkv": 8,
"dh": 128,
"rope": "RoPE θ 1e6",
"qknorm": "QK-RMSNorm / head (Qwen3)",
"cache": "2,048 el/token/layer × 64"
},
"notes": [
"dropped Qwen2.5’s QKV bias",
"attention width 8192 > d_model 5120",
"native 32K context; 131K via YaRN"
]
}
]
},
{
"id": "qwen3-235b-a22b",
"name": "Qwen3-235B-A22B",
"org": "Alibaba",
"family": "Qwen",
"released": "2025-04",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 235,
"params_active_B": 22,
"n_layers": 94,
"d_model": 4096,
"d_ff": 12288,
"d_ff_moe": 1536,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "GQA 64 query / 4 KV heads, head_dim 128; QK-Norm on q,k",
"n_experts": 128,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 151936,
"context_length": 131072,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Fine-grained MoE with 128 experts, top-8 per token, no shared expert (unlike Qwen2-MoE); every layer is MoE. Uses QK-Norm; native 32K extendable to 131K via YARN.",
"sources": [
"https://huggingface.co/Qwen/Qwen3-235B-A22B/raw/main/config.json",
"https://arxiv.org/abs/2505.09388"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Grouped-Query Attention module",
"p": {
"d": 4096,
"nq": 64,
"nkv": 4,
"dh": 128,
"rope": "RoPE θ 1e6",
"qknorm": "QK-RMSNorm per head",
"cache": "2 × 4 × 128 = 1,024 el/token/layer × 94"
},
"notes": [
"largest GQA ratio in the atlas: 16 Q heads per KV head",
"native 32K context; 131K via YaRN"
]
}
]
},
{
"id": "qwen3-next-80b-a3b",
"name": "Qwen3-Next-80B-A3B",
"org": "Alibaba",
"family": "Qwen",
"released": "2025-09",
"license": "Apache-2.0",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 80,
"params_active_B": 3,
"n_layers": 48,
"d_model": 2048,
"d_ff": 5120,
"d_ff_moe": 512,
"n_heads": 16,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid — 36 Gated DeltaNet linear-attn layers + 12 full Gated Attention layers (16 q / 2 KV, head_dim 256, partial RoPE 0.25); full_attention_interval=4",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 151936,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Ultra-sparse hybrid: for every 3 Gated DeltaNet (linear) blocks there is 1 full-attention block; 512 experts with 10 routed + 1 shared active (only 3B of 80B active). Adds MTP; native 262K context.",
"sources": [
"https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/raw/main/config.json",
"https://vllm.ai/blog/2025-09-11-qwen3-next"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 36,
"type": "linear",
"sub": "gated linear"
},
{
"name": "Full GQA",
"n": 12,
"type": "GQA",
"sub": "16/2 · RoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (36 layers)",
"p": {
"d": 2048,
"kh": 16,
"vh": 32,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkvz 2048 → 12288 (fused)",
"projSub": "interleaved per K-head group · in_proj_ba → β, α",
"qsub": "L2 norm",
"vsub": "32 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 4096 → 2048",
"cacheline": "no KV cache on linear layers — state 32 × 128 × 128 ≈ 524 K el + conv state 8192 × 4 per layer"
},
"notes": [
"q,k L2-normalized in kernel · chunked prefill (chunk 64)",
"zero-centered RMSNorm throughout the model"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (12 layers — every 4th)",
"p": {
"d": 2048,
"nq": 16,
"nkv": 2,
"dh": 256,
"rope": "partial RoPE 64/256",
"qknorm": "zero-centered QK-norm / head",
"gate": "σ(gate) per head",
"cache": "2 × 2 × 256 = 1,024 el/token/layer — only these 12 layers cache anything"
},
"notes": [
"q_proj emits [query | gate] per head (double width)",
"output gate suppresses attention sinks / massive activations"
]
}
]
},
{
"id": "deepseek-v3",
"name": "DeepSeek-V3",
"org": "DeepSeek",
"family": "DeepSeek",
"released": "2024-12",
"license": "DeepSeek Model License",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 671,
"params_active_B": 37,
"n_layers": 61,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 128,
"n_kv_heads": 128,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "MLA: q_lora_rank=1536, kv_lora_rank=512, qk_nope=128, qk_rope=64 (q/k head_dim=192), v_head_dim=128",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 163840,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Multi-head Latent Attention (MLA) with low-rank q/kv compression; fine-grained MoE (256 routed + 1 shared, top-8), first 3 layers dense; auxiliary-loss-free sigmoid routing + node-limited routing; MTP; FP8 training.",
"sources": [
"https://huggingface.co/deepseek-ai/DeepSeek-V3/raw/main/config.json",
"https://arxiv.org/abs/2412.19437"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "mla",
"title": "Multi-head Latent Attention (MLA) module",
"p": {
"d": 7168,
"nh": 128,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "mscale² 1.87",
"cache": "KV cache: c_KV 512 + k_R 64 = 576 el/token/layer — head-count independent; × 61 layers ≈ 68.6 KB/token bf16 → 56.9× smaller than 128-head MHA (= GQA with 2.25 groups)"
},
"notes": [
"RMSNorm on both latents (c_Q, c_KV) — k_R not normed",
"k_R shared by all 128 heads (MQA-style)",
"decode: W_UK absorbed into query → attends on the 576-el cache",
"YaRN ×40 (4K→160K): softmax × mscale² ≈ 1.87",
"no bias · no QK-norm · no gate"
]
}
],
"attn_bullets": [
"MLA cache 576 el/token/layer: only the two latents are stored; per-head K/V are re-expanded (prefill) or absorbed (decode)",
"1 MTP module (a full MLA block) for speculative decoding"
]
},
{
"id": "deepseek-v3-2-exp",
"name": "DeepSeek-V3.2-Exp",
"org": "DeepSeek",
"family": "DeepSeek",
"released": "2025-09",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 671,
"params_active_B": 37,
"n_layers": 61,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 128,
"n_kv_heads": 128,
"head_dim": 192,
"attention": "sparse",
"attention_detail": "MLA + DeepSeek Sparse Attention (DSA): lightning indexer (index_n_heads=64, index_head_dim=128) selects top-2048 tokens per query; MLA q_lora=1536/kv_lora=512, qk_nope=128/qk_rope=64, v=128",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 163840,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Same MLA+MoE backbone as V3 but adds DeepSeek Sparse Attention (DSA): a lightning indexer picks top-2048 tokens per query, cutting attention from O(L^2) to O(Lk) for long context while preserving quality.",
"sources": [
"https://huggingface.co/deepseek-ai/DeepSeek-V3.2-Exp/raw/main/config.json",
"https://github.com/deepseek-ai/DeepSeek-V3.2-Exp"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "dsaidx",
"title": "DSA — lightning indexer (top-k token selection)",
"p": {
"iheads": 64,
"idim": 128,
"topk": 2048,
"keynorm": "LN",
"note": "FP8 kernel · Hadamard rotation · scale 64⁻⁰·⁵·128⁻⁰·⁵",
"cache": "adds k^I (128, FP8) per token on every layer, beside the 576-el MLA latent"
},
"notes": [
"indexer trained by KL-distilling the dense attention distribution",
"indexer RoPE non-interleaved · MLA RoPE interleaved (bugfix note)",
"prefill: MHA mode (expand c_KV) · decode: MQA on the latent cache"
]
},
{
"kind": "mla",
"title": "MLA base (identical to DeepSeek-V3)",
"p": {
"d": 7168,
"nh": 128,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "mscale² 1.87",
"cache": "576 el/token/layer × 61 — DSA masks it to the top-2048 selected tokens per query"
}
}
],
"attn_bullets": [
"attention cost O(L·k) with k = 2048 — the indexer scores all tokens, MLA attends to the winners"
]
},
{
"id": "deepseek-r1",
"name": "DeepSeek-R1",
"org": "DeepSeek",
"family": "DeepSeek",
"released": "2025-01",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 671,
"params_active_B": 37,
"n_layers": 61,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 128,
"n_kv_heads": 128,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "MLA identical to V3: q_lora=1536, kv_lora=512, qk_nope=128, qk_rope=64 (head_dim=192), v_head_dim=128",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 163840,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Reasoning model with the SAME architecture as DeepSeek-V3 (MLA + fine-grained MoE, 256+1 experts, top-8); trained from V3-Base via large-scale RL. Config architecturally identical to V3 (differs only in transformers_version).",
"sources": [
"https://huggingface.co/deepseek-ai/DeepSeek-R1/raw/main/config.json",
"https://arxiv.org/abs/2501.12948"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "mla",
"title": "Multi-head Latent Attention (MLA) module",
"p": {
"d": 7168,
"nh": 128,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "mscale² 1.87",
"cache": "KV cache: 576 el/token/layer × 61 ≈ 68.6 KB/token bf16 — 56.9× smaller than MHA"
},
"notes": [
"attention bit-identical to DeepSeek-V3 — R1 differs only in weights (RL)",
"YaRN ×40 · softmax × mscale² ≈ 1.87"
]
}
],
"attn_bullets": [
"Same MLA cache economics as V3: 35,136 el/token total"
]
},
{
"id": "deepseek-v4-pro",
"name": "DeepSeek-V4-Pro",
"org": "DeepSeek",
"family": "DeepSeek-V4",
"released": "2026-04",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 1600,
"params_active_B": 49,
"n_layers": 61,
"d_model": 7168,
"d_ff": 3072,
"d_ff_moe": 3072,
"n_heads": 128,
"n_kv_heads": 1,
"head_dim": 512,
"attention": "sparse",
"attention_detail": "Hybrid CSA (Compressed Sparse Attention, Lightning Indexer top-1024) + HCA (Heavily Compressed Attention) over a shared K=V MQA backbone (n_kv=1) plus a local sliding-window (128) branch; partial-RoPE on 64 of 512 head dims.",
"n_experts": 384,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "MoE flagship (1.6T/49B). Replaces V3's MLA with a CSA+HCA sparse-attention stack and swaps residuals for Manifold-Constrained Hyper-Connections; the first 3 MoE layers use Hash routing (a fixed hash of the input token ID picks the experts, replacing V3's dense first layers), and learned top-k routing uses Sqrt(Softplus) affinity scoring. Ships FP4+FP8 mixed (MoE expert weights FP4, most other params FP8). 1M context.",
"sources": [
"https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro",
"https://arxiv.org/abs/2606.19348"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "CSA",
"n": 30,
"type": "CSA",
"sub": "top-1024"
},
{
"name": "HCA",
"n": 31,
"type": "HCA",
"sub": "ratio 128"
}
],
"pattern": "HHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHC",
"pattern_map": {
"C": "CSA",
"H": "HCA"
}
},
"attn_modules": [
{
"kind": "csa",
"title": "CSA — Compressed Sparse Attention (30 layers)",
"p": {
"d": 7168,
"nh": 128,
"qlora": 1536,
"m": 4,
"topk": 1024,
"win": 128,
"og": 16,
"olora": 1024,
"cache": "CSA cache/token: C_comp ~128 el + indexer ~32 el amortized + 128 × 512 ring — FP8 (RoPE dims BF16)"
},
"notes": [
"indexer scores 4:1-compressed blocks, not raw tokens (V3.2-DSA lineage)",
"shared K=V: each 512-dim entry serves as both key and value (n_kv = 1)",
"query latent shared by main attention and indexer",
"output RoPE(−i): outputs carry relative, not absolute, position"
]
},
{
"kind": "hca",
"title": "HCA — Heavily Compressed Attention (31 layers)",
"p": {
"d": 7168,
"nh": 128,
"qlora": 1536,
"m": 128,
"win": 128,
"og": 16,
"olora": 1024,
"cache": "HCA cache/token: ~4 el amortized + ring — this is what shrinks the total cache to ~10% of V3.2"
},
"notes": [
"alternates with CSA — near-free global context on half the stack",
"same query path, sinks, grouped W_O as CSA; only KV compression differs"
]
},
{
"kind": "mhc",
"title": "mHC — Manifold-Constrained Hyper-Connections",
"p": {
"sinkhorn": 20,
"cap": "x_{l+1} = H_res·x_l + H_postᵀ·F(H_pre·x_l) — each mapping = static + input-dynamic part · ~6.7% train overhead"
}
}
],
"residual": {
"kind": "mhc",
"note": "Residuals: 4-stream Manifold-Constrained Hyper-Connections (mHC), doubly-stochastic mixing — see panel"
},
"attn_bullets": [
"per-head sink logits: a head can attend to nothing (softmax mass < 1)",
"KV cache FP8 with the 64 RoPE dims in BF16 — total ≈ 10% of V3.2’s cache",
"first 3 MoE layers Hash-routed (token-id hash picks the experts) · Sqrt(Softplus) affinity scoring"
]
},
{
"id": "deepseek-v4-flash",
"name": "DeepSeek-V4-Flash",
"org": "DeepSeek",
"family": "DeepSeek-V4",
"released": "2026-04",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 284,
"params_active_B": 13,
"n_layers": 43,
"d_model": 4096,
"d_ff": 2048,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 1,
"head_dim": 512,
"attention": "sparse",
"attention_detail": "CSA+HCA hybrid sparse stack over a shared K=V MQA backbone (n_kv=1), sliding-window 128, Lightning Indexer top-512; partial-RoPE on 64 of 512 head dims. First two layers are pure sliding-window (Pro uses HCA there); q compression 1024 vs Pro's 1536.",
"n_experts": 256,
"active_experts": 6,
"shared_experts": 1,
"vocab_size": 129280,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Smaller/faster MoE sibling of V4-Pro: same CSA+HCA sparse-attention family, hyper-connections, Hash routing for the first 3 MoE layers, scaled down in width/depth/experts. Unlike Pro (first two layers HCA), Flash's first two layers are pure sliding-window attention. 284B/13B active, FP4+FP8 mixed, 1M context.",
"sources": [
"https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash",
"https://arxiv.org/abs/2606.19348"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "CSA",
"n": 21,
"type": "CSA",
"sub": "top-512"
},
{
"name": "HCA",
"n": 20,
"type": "HCA",
"sub": "ratio 128"
},
{
"name": "SW",
"n": 2,
"type": "SW",
"sub": "win 128"
}
],
"pattern": "??CHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHCHC",
"pattern_map": {
"C": "CSA",
"H": "HCA",
"?": "SW"
}
},
"attn_modules": [
{
"kind": "csa",
"title": "CSA — Compressed Sparse Attention (21 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"m": 4,
"topk": 512,
"win": 128,
"og": 8,
"olora": 1024,
"cache": "CSA cache/token: C_comp ~128 el + indexer ~32 el amortized + 128 × 512 ring — FP8 (RoPE dims BF16)"
},
"notes": [
"indexer scores 4:1-compressed blocks, not raw tokens (V3.2-DSA lineage)",
"shared K=V: each 512-dim entry serves as both key and value (n_kv = 1)",
"query latent shared by main attention and indexer",
"output RoPE(−i): outputs carry relative, not absolute, position",
"vs Pro: top-512, q_lora 1024, 64 heads, 8 output groups"
]
},
{
"kind": "hca",
"title": "HCA — Heavily Compressed Attention (20 layers)",
"p": {
"d": 4096,
"nh": 64,
"qlora": 1024,
"m": 128,
"win": 128,
"og": 8,
"olora": 1024,
"cache": "HCA cache/token: ~4 el amortized + ring"
},
"notes": [
"alternates with CSA — near-free global context on half the stack",
"same query path, sinks, grouped W_O as CSA; only KV compression differs",
"first 2 layers: pure 128-token sliding window (compress_ratio 0; inferred)"
]
},
{
"kind": "mhc",
"title": "mHC — Manifold-Constrained Hyper-Connections",
"p": {
"sinkhorn": 20,
"cap": "x_{l+1} = H_res·x_l + H_postᵀ·F(H_pre·x_l) — each mapping = static + input-dynamic part · ~6.7% train overhead"
}
}
],
"residual": {
"kind": "mhc",
"note": "Residuals: 4-stream Manifold-Constrained Hyper-Connections (mHC), doubly-stochastic mixing — see panel"
},
"attn_bullets": [
"per-head sink logits: a head can attend to nothing (softmax mass < 1)",
"KV cache FP8 with the 64 RoPE dims in BF16 — total ≈ 10% of V3.2’s cache",
"first 3 MoE layers Hash-routed (token-id hash picks the experts) · Sqrt(Softplus) affinity scoring"
]
},
{
"id": "qwen3-5-397b-a17b",
"name": "Qwen3.5-397B-A17B",
"org": "Alibaba",
"family": "Qwen3.5",
"released": "2026-02",
"license": "Apache-2.0",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 397,
"params_active_B": 17,
"n_layers": 60,
"d_model": 4096,
"d_ff": null,
"d_ff_moe": 1024,
"n_heads": 32,
"n_kv_heads": 2,
"head_dim": 256,
"attention": "hybrid",
"attention_detail": "3:1 hybrid — Gated DeltaNet linear attention (64 V / 16 QK heads, head_dim 128) in 3 of every 4 layers + gated full attention (GQA 32 Q / 2 KV, head_dim 256) every 4th layer.",
"n_experts": 512,
"active_experts": 10,
"shared_experts": 1,
"vocab_size": 248320,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "SigLIP2-so400m-class ViT (depth 27, hidden 1152)",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "Native multimodal (image+video, temporal_patch 2); ViT projects to d_model 4096 via 2x2 spatial merge."
},
"notes": "Qwen3.5 open-weight flagship: a natively multimodal MoE with a Gated-DeltaNet + full-attention 3:1 hybrid backbone (like Qwen3-Next scaled up), 512 experts (10 active + 1 shared), MRoPE, and an MTP head; native 262K context extensible to ~1M.",
"sources": [
"https://huggingface.co/Qwen/Qwen3.5-397B-A17B",
"https://github.com/QwenLM/Qwen3.5"
],
"confidence": "verified",
"attention_split": {
"parts": [
{
"name": "DeltaNet",
"n": 45,
"type": "linear",
"sub": "gated linear"
},
{
"name": "Full GQA",
"n": 15,
"type": "GQA",
"sub": "32/2 · RoPE"
}
],
"pattern": "lllflllflllflllflllflllflllflllflllflllflllflllflllflllflllf",
"pattern_map": {
"l": "linear",
"f": "GQA"
}
},
"attn_modules": [
{
"kind": "deltanet",
"title": "Gated DeltaNet (45 layers)",
"p": {
"d": 4096,
"kh": 16,
"vh": 64,
"dh": 128,
"conv": 4,
"proj": "in_proj_qkv 4096 → 12288 · in_proj_z → 8192",
"projSub": "split projections (vs Next’s fused) · in_proj_b / a → β, α",
"qsub": "L2 norm",
"vsub": "64 × 128",
"update": "S ← e^g·S + β·k⊗(v − (e^g S)ᵀk)",
"decayName": "per-head decay α = e^g",
"decaySub": "g = −e^A · softplus(a + bias)",
"beta": "β = σ(b) per v-head",
"out": "o = qᵀS → RMSNormGated ⊗ SiLU(z)",
"outSub": "→ out_proj 8192 → 4096",
"cacheline": "no KV cache on linear layers — state 64 × 128 × 128 ≈ 1.05 M el (fp32) + conv state 12288 × 4 per layer"
},
"notes": [
"64 v-heads / 16 qk-heads — doubled value width vs Qwen3-Next"
]
},
{
"kind": "gqa",
"title": "Gated Full Attention (15 layers — every 4th)",
"p": {
"d": 4096,
"nq": 32,
"nkv": 2,
"dh": 256,
"rope": "iMRoPE 64/256",
"qknorm": "zero-centered QK-norm / head",
"gate": "σ(gate) per head",
"cache": "1,024 el/token/layer × 15 full-attention layers"
},
"notes": [
"attention module byte-identical to Qwen3-Next’s (subclassed)",
"text-only input degenerates to standard partial RoPE"
]
}
]
},
{
"id": "glm-5-1",
"name": "GLM-5.1",
"org": "Zhipu",
"family": "GLM",
"released": "2026-04",
"license": "MIT",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 744,
"params_active_B": 40,
"n_layers": 78,
"d_model": 6144,
"d_ff": 12288,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 256,
"attention": "sparse",
"attention_detail": "DeepSeek-style MLA (q_lora 2048, kv_lora 512, qk_nope 192 + qk_rope 64 = 256, v 256) + DSA sparse lightning indexer (index_n_heads 32, index_topk 2048).",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 154880,
"context_length": 202752,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "GLM-5.1 (744B/40B) shares the GLM-5 architecture: MLA + DSA sparse attention, first 3 dense layers then 256 experts top-8 + 1 shared, plus an MTP layer. Lineage GLM-4.6 → 4.7 → GLM-5 → GLM-5.1 → GLM-5.2. A continued-training/RL refresh of GLM-5.",
"sources": [
"https://huggingface.co/zai-org/GLM-5.1",
"https://docs.z.ai/release-notes/new-released"
],
"confidence": "verified",
"dense_first_layers": 3,
"attn_modules": [
{
"kind": "dsaidx",
"title": "DSA — lightning indexer (top-k token selection)",
"p": {
"iheads": 32,
"idim": 128,
"topk": 2048,
"keynorm": "LN",
"note": "fp32 scoring · scale 32⁻⁰·⁵ · interleaved indexer RoPE",
"cache": "k^I (128) cached per token on all 78 layers"
},
"notes": [
"every layer owns its own indexer (vs GLM-5.2 IndexShare)",
"indexer frozen during RL (GLM-5 report)"
]
},
{
"kind": "mla",
"title": "MLA base (GLM-wide variant)",
"p": {
"d": 6144,
"nh": 64,
"qlora": 2048,
"kvlora": 512,
"nope": 192,
"rope": 64,
"v": 256,
"cache": "KV cache: c_KV 512 + k_R 64 = 576 el/token/layer × 78 ≈ 87.8 KB/token bf16",
"yarn": null
},
"notes": [
"wider MLA: q/k 256 (192 nope + 64 rope) · v 256 · 64 heads",
"GLM-5 report: bigger head dim, fewer heads than DeepSeek",
"plain RoPE — no YaRN temperature",
"RoPE θ 1e6 · 198K context"
]
}
]
},
{
"id": "kimi-k2-6",
"name": "Kimi K2.6",
"org": "Moonshot",
"family": "Kimi",
"released": "2026-04",
"license": "Modified MIT",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 1000,
"params_active_B": 32,
"n_layers": 61,
"d_model": 7168,
"d_ff": 18432,
"d_ff_moe": 2048,
"n_heads": 64,
"n_kv_heads": 64,
"head_dim": 192,
"attention": "MLA",
"attention_detail": "DeepSeek-style MLA: kv_lora 512, q_lora 1536, qk_nope 128 + qk_rope 64 (=192), v 128.",
"n_experts": 384,
"active_experts": 8,
"shared_experts": 1,
"vocab_size": 163840,
"context_length": 262144,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "MoonViT",
"encoder_params_B": 0.4,
"fusion": "adapter",
"notes": "~400M MoonViT vision encoder; enables image-text-to-text (config has nested text_config + vision_config)."
},
"notes": "Multimodal 1T/32B MoE on the DeepSeek-V3 MLA backbone (384 experts top-8 + 1 shared, first layer dense) + MoonViT; successor to Kimi-K2.5, precursor to K2.7. 256K context.",
"sources": [
"https://huggingface.co/moonshotai/Kimi-K2.6"
],
"confidence": "verified",
"dense_first_layers": 1,
"attn_modules": [
{
"kind": "mla",
"title": "Multi-head Latent Attention (MLA) module",
"p": {
"d": 7168,
"nh": 64,
"qlora": 1536,
"kvlora": 512,
"nope": 128,
"rope": 64,
"v": 128,
"yarn": "mscale² 2.0",
"cache": "KV cache: 576 el/token/layer × 61 ≈ 68.6 KB/token bf16"
},
"notes": [
"YaRN ×64 → 256K context (β_fast back to 32)",
"attention excluded from the int4 checkpoint quantization",
"MoonViT vision tokens enter the same MLA layers via projector"
]
}
]
},
{
"id": "minimax-m2-7",
"name": "MiniMax-M2.7",
"org": "MiniMax",
"family": "MiniMax",
"released": "2026-04",
"license": "Non-commercial (MiniMax)",
"modality": "text",
"decoder_type": "MoE",
"params_total_B": 229,
"params_active_B": 10,
"n_layers": 62,
"d_model": 3072,
"d_ff": null,
"d_ff_moe": 1536,
"n_heads": 48,
"n_kv_heads": 8,
"head_dim": 128,
"attention": "GQA",
"attention_detail": "Full softmax attention on all 62 layers; GQA 48 Q / 8 KV, head_dim 128, per-layer QK-norm, partial RoPE (rotary_dim 64). No linear attention.",
"n_experts": 256,
"active_experts": 8,
"shared_experts": 0,
"vocab_size": 200064,
"context_length": 204800,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": null,
"notes": "Text-only agentic coding/reasoning MoE (229B/~10B), successor to M2/M2.5, full softmax attention throughout; fp8, 3 MTP modules. Superseded by MiniMax-M3. All 62 layers are MoE; config discloses no dense FFN width (M2's vestigial mlp_intermediate_size is absent in M2.7). Non-commercial license verified from HF LICENSE file.",
"sources": [
"https://huggingface.co/MiniMaxAI/MiniMax-M2.7",
"https://huggingface.co/MiniMaxAI/MiniMax-M2.7/raw/main/config.json",
"https://www.minimax.io/news/minimax-m27-en"
],
"confidence": "verified",
"attn_modules": [
{
"kind": "gqa",
"title": "Full softmax GQA (all 62 layers)",
"p": {
"d": 3072,
"nq": 48,
"nkv": 8,
"dh": 128,
"rope": "RoPE 64/128 · θ 5e6",
"qknorm": "per-layer QK-RMSNorm (whole projection)",
"cache": "2 × 8 × 128 = 2,048 el/token/layer × 62"
},
"notes": [
"attention identical to M2 · context 196K → 200K",
"QK-norm per-layer (whole projection) · partial RoPE 64/128",
"3 MTP modules"
]
}
]
},
{
"id": "minimax-m3",
"name": "MiniMax-M3",
"org": "MiniMax",
"family": "MiniMax",
"released": "2026-06",
"license": "MiniMax Community",
"modality": "multimodal",
"decoder_type": "MoE",
"params_total_B": 428,
"params_active_B": 23,
"n_layers": 60,
"d_model": 6144,
"d_ff": 12288,
"d_ff_moe": 3072,
"n_heads": 64,
"n_kv_heads": 4,
"head_dim": 128,
"attention": "sparse",
"attention_detail": "MiniMax Sparse Attention (MSA): top-k block-sparse (16 blocks of 128, 4 index heads) on all but the first 3 dense-warmup layers.",
"n_experts": 128,
"active_experts": 4,
"shared_experts": 1,
"vocab_size": 200064,
"context_length": 1048576,
"norm": "RMSNorm",
"norm_placement": "pre",
"pos_encoding": "partial-RoPE",
"activation": "SwiGLU",
"tie_embeddings": false,
"vision": {
"encoder": "CLIP-style ViT (hidden 1280, 32 layers)",
"encoder_params_B": 0.6,
"fusion": "adapter",
"notes": "MLP projector with patch-merge token compression; supports image and video (3D RoPE)."
},
"notes": "MiniMax's latest: native multimodal (text+image+video) sparse-attention MoE with 1M context. First 3 layers dense, remaining 57 MoE (128 experts, 4 active + 1 shared). 428B/23B active, 7 MTP modules.",
"sources": [
"https://huggingface.co/MiniMaxAI/MiniMax-M3"
],
"confidence": "verified",
"dense_first_layers": 3,
"attention_split": {
"parts": [
{
"name": "Full",
"n": 3,
"type": "global",
"sub": "warmup"
},
{
"name": "MSA",
"n": 57,
"type": "sparse",
"sub": "block top-16"
}
],
"pattern": "fffsssssssssssssssssssssssssssssssssssssssssssssssssssssssss",
"pattern_map": {
"f": "global",
"s": "sparse"
}
},
"attn_modules": [
{
"kind": "msa",
"title": "MSA — MiniMax Sparse Attention (57 layers)",
"p": {
"d": 6144,
"nq": 64,
"nkv": 4,
"dh": 128,
"iheads": 4,
"idim": 128,
"block": 128,
"topk": 16,
"budget": 2048,
"qsub": "per-head Gemma QK-norm · RoPE first 64",
"cache": "full KV cache retained (1,024 el/token/layer, all 60 layers) + 128-el idx key on 57 sparse layers — MSA cuts compute, not memory"
},
"notes": [
"4 index-query heads map 1:1 onto the 4 GQA groups",
"16 Q heads per group share one block selection",
"local block always force-included · raw fp32 scores, no softmax",
"first 3 layers: dense full-attention warm-up (see layer strip)"
]
}
]
}
];
