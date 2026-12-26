---
layout: post
featured: false
category_key: rl
category_label: "Reinforcement Learning"
title: "Attention Buckets: Interleaving RoPE Attention Waveforms for Robust Tool Use"
seo_title: "Attention Buckets (ACL 2024): Fortifying RoPE Context Awareness for Effective Tool Use"
subtitle: "Move an API schema slightly inside a long prompt and a tool-using LLM can abruptly fail to call it. We trace this fragility to oscillatory peaks and troughs in RoPE attention waveforms — and introduce Attention Buckets, a training-free parallel inference method that elevates a 7B model past GPT-4 on ToolBench."
card_summary: "Training-free parallel inference across complementary RoPE bases covers each attention waveform's blind troughs with another's peaks — lifting ToolLlama-7B past GPT-4 on ToolBench (71.3% pass / 71.5% win) and improving RAG."
date: 2024-08-12 09:00:00 +0800
permalink: /blog/attention-bucket/
lang: en
lang_label: "English"
venue: "ACL 2024"
read_time: "6 min read"
math: true
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "Concentric brass and blue-steel optical rings focusing wavy incoming light beams into parallel golden rays"
description: "Research blog on Attention Buckets (ACL 2024): diagnosing RoPE attention waveform troughs behind position-sensitive LLM tool-use failures and interleaving complementary RoPE bases in parallel inference to beat GPT-4 with a 7B model on ToolBench."
keywords: ["Attention Buckets", "RoPE", "Rotary Position Embedding", "Tool Use", "ToolBench", "Context Awareness", "RAG", "LLM Inference", "ACL 2024", "Ting-En Lin"]
tags: ["Tool Use", "Long Context", "Attention", "ACL 2024"]
paper_title: "Fortify the Shortest Stave in Attention: Enhancing Context Awareness of Large Language Models for Effective Tool Use"
paper_url: "https://arxiv.org/abs/2312.04455"
code_url: "https://github.com/Fiorina1212/Attention-buckets"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/attention-bucket/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/attention-bucket/"
  - lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
  - lang: "x-default"
    url: "/blog/attention-bucket/"
faqs:
  - q: "Why do RoPE-based LLMs suddenly overlook an API or fact depending on its position in the prompt?"
    a: "In Rotary Position Embedding (RoPE), pre-softmax attention scores decay over relative distance with an oscillatory waveform of alternating peaks and troughs. Controlled UUID key-value retrieval tests on Llama-2-chat-7B show that placing the exact same target pair in a waveform trough consistently underperforms placing it at a nearby peak — dropping by up to 27.4 points at K = 50 and base 30,000 (51.8% vs. 24.4%)."
  - q: "How does Attention Buckets work without retraining the model?"
    a: "At inference time, Attention Buckets duplicates the input context into a batch of N parallel forward passes, assigning each copy a different RoPE base searched so that one waveform's troughs align with another's peaks. At every decoding step, each pass's output distribution is weighted by its softmax-normalized peak confidence and summed into the final next-token distribution."
  - q: "How strong is Attention Buckets on real-world tool-use and RAG benchmarks?"
    a: "On ToolBench, Attention Buckets lifts ToolLlama-7B (DFSDT-Retriever) from 67.3% pass / 63.1% win to 71.3% pass / 71.5% win — surpassing GPT-4 + DFSDT (71.1% pass / 70.4% win). It also boosts ToolAlpaca-7B (+5.0 overall to 65.0) and ToolAlpaca-13B (+4.0 to 74.0), and lifts Llama-2-7B on 10-document RAG to 50.3 on NQ (+1.8) and 53.1 on WebQA (+1.4), outperforming dedicated QA model FiD-XL."
  - q: "Can we just average the RoPE attention waveforms into a single pass to save memory?"
    a: "No. Testing single-pass waveform averaging (AB_once) on ToolBench causes ToolLlama-7B to collapse from 67.3% pass / 63.1% win down to 56.0% pass / 45.3% win. Preserving distinct parallel passes — which all fit on a single NVIDIA A100-80G GPU without sacrificing inference latency when memory permits — is essential."
bibtex: |
  @inproceedings{chen2024fortify,
    title={Fortify the Shortest Stave in Attention: Enhancing Context Awareness of Large Language Models for Effective Tool Use},
    author={Chen, Yuhan and Lv, Ang and Lin, Ting-En and Chen, Changyu and Wu, Yuchuan and Huang, Fei and Li, Yongbin and Yan, Rui},
    booktitle={Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2024},
    url={https://arxiv.org/abs/2312.04455}
  }
related_links:
  - title: "STRIDE (NeurIPS 2026)"
    url: "/blog/stride/"
    note: "Co-training a generative verifier to localize and redirect multi-step reasoning failures."
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl/"
    note: "Co-evolving task sampling, rollout guidance, and rubrics for open-ended RL."
  - title: "MuEdit (NeurIPS 2026)"
    url: "/blog/muedit/"
    note: "Resolving inter-domain null-space conflicts in sequential multi-task model editing."
---

Anyone building tool-calling agents has encountered an unnerving quirk: a model misses a clearly documented API sitting inside its context window, yet succeeds the moment you shift that same API description a few hundred tokens earlier or later. In **Fortify the Shortest Stave in Attention** (ACL 2024), we show that this position sensitivity is not random noise — it is a direct geometric consequence of the **oscillatory attention waveform** induced by Rotary Position Embeddings (RoPE).

To eliminate these positional blind spots without retraining a single weight, we introduce **Attention Buckets**, a training-free inference method that executes parallel passes over the same context using complementary RoPE bases. Wherever one attention wave falls into a trough, another crests at a peak. On **ToolBench** — the largest real-API tool-use benchmark — Attention Buckets elevates a 7B model (`ToolLlama-7B`) to **71.3% pass rate and 71.5% win rate**, outperforming **GPT-4** (`71.1%` / `70.4%`) while also boosting ToolAlpaca and open-domain RAG.

---

## Positional blind spots come from RoPE's oscillatory waveform

In RoPE-based Transformers (such as Llama, Qwen, and Baichuan), a query $$q_m$$ at position $m$ and a key $$k_n$$ at position $n$ are rotated by block-diagonal $2 \times 2$ rotation matrices $$R_{\theta, m}$$ with dimension frequencies $$\theta_i = B^{-2i/d}$$, controlled by the rotary base $B$ (typically $$B_{\text{train}} = 10{,}000$$):

$$(R_{\theta, m} q_m)^\top (R_{\theta, n} k_n) = q_m^\top R_{\theta, n-m} k_n$$

As relative distance $n - m$ grows, the pre-softmax attention envelope exhibits not just long-term decay, but a jagged **waveform of alternating peaks and troughs** (Figure 1c). When we replicated an in-context JSON UUID key-value retrieval test on `Llama-2-7B`, retrieval accuracy swung wildly across target indices (Figure 1b) in lockstep with this underlying wave.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/intro.png' | relative_url }}" alt="UUID key-value retrieval prompt, position-dependent accuracy fluctuations on Llama-2-7B, and RoPE oscillatory attention waveform">
  <figcaption><strong>Figure 1:</strong> (a) Synthetic JSON UUID key-value retrieval setup. (b) Llama-2-7B retrieval accuracy fluctuates sharply by target index. (c) Pre-softmax RoPE attention scores decay over relative distance in an oscillatory waveform whose troughs create localized attention blind spots.</figcaption>
</figure>

To isolate the causal effect of peaks versus troughs, we ran a controlled experiment on `Llama-2-chat-7B` across five RoPE bases ($10{,}000$ to $30{,}000$) and two context lengths ($K = 40$ and $K = 50$ key-value pairs), padding each prompt so the exact same target landed at the nearest attention peak versus the nearest attention trough around the context midpoint:

- **Peaks beat troughs across all 10 tested settings.** At $K = 40$ and $B = 10{,}000$, peak accuracy is `79.8%` vs. `76.8%` at the trough; at $K = 50$ and $B = 10{,}000$, `47.6%` vs. `44.0%`; and at $K = 50$ and $B = 30{,}000$, trough accuracy plunges from `51.8%` down to `24.4%`.
- **No single RoPE base is universally optimal.** The best single base shifts with context length — `15,000` peaks at `96.6%` for $K = 40$, while `20,000` peaks at `82.6%` for $K = 50$. Worse still, in real tool-use or retrieval prompts, we never know beforehand which token position holds the decisive argument or passage.

---

## Interleaving complementary waveforms at inference time

Think of a wooden bucket: water leaks out at its shortest stave. Every single RoPE base leaves short staves — positional troughs — scattered along the context. **Attention Buckets** fortifies those troughs by running a batch of $N$ parallel forward passes over copies of the same context $\mathcal{C}$, each using a distinct RoPE base $$B_j \in \mathcal{B}_c$$ through the exact same frozen weights (Figure 2).

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/architecture.png' | relative_url }}" alt="Comparison of standard single-base Transformer decoding versus Attention Buckets parallel multi-base execution and confidence-weighted aggregation">
  <figcaption><strong>Figure 2:</strong> (a) Standard single-base Transformer decoding with a fixed RoPE base (B = 10,000). (b) Attention Buckets processes N copies of the context in parallel with distinct RoPE bases (e.g., 10,000, 15,000, 20,000) and merges their next-token distributions via confidence weights.</figcaption>
</figure>

When a particular pass $j$ lands its attention peak on the relevant tool documentation or retrieved fact, its next-token prediction over vocabulary $V$ becomes sharper and more confident. At decoding step $k$, Attention Buckets scores each pass by its maximum predicted token probability, normalizes these confidences via softmax, and forms the final distribution $\hat{p}$ as a confidence-weighted sum:

$$\alpha'_j = \max_{v \in V}\, p(\mathcal{R}_k = v \mid \mathcal{C}, B_j, \mathcal{R}_{1:k-1}), \qquad \alpha_j = \frac{e^{\alpha'_j}}{\sum_{i=1}^{N} e^{\alpha'_i}}, \qquad \hat{p} = \sum_{j=1}^{N} \alpha_j\, p_j$$

How do we choose the base set $$\mathcal{B}_c$$? Rather than hand-picking evenly spaced bases, we define a discrete candidate space starting at the pre-training base $$B_{\text{min}} = B_{\text{train}}$$ (never smaller than $$B_{\text{train}}$$, which induces out-of-distribution rotary positions):

$$\mathcal{B}_s = \left\{ B_i \;\middle|\; B_i = B_{\text{min}} + i \times S,\; i \in \left(0, \frac{B_{\text{max}} - B_{\text{min}}}{S}\right] \right\}$$

Starting from $$\mathcal{B}_c = \{B_{\text{train}}\}$$, our greedy search runs $N - 1$ rounds: in each round it selects the candidate base whose waveform peaks sit closest on average to the troughs of bases already in $$\mathcal{B}_c$$ (and whose troughs align with their peaks) up to the maximum context length. As Figure 3 shows, the resulting set — such as $$\{1.00, 1.75, 1.80, 1.90, 2.00, 2.50\} \times 10^4$$ — interleaves peaks and troughs cleanly across thousands of token positions.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/base_selection.png' | relative_url }}" alt="Complementary RoPE base search aligning candidate peaks with existing troughs and stacked attention waveforms across six searched bases">
  <figcaption><strong>Figure 3:</strong> (a) RoPE base search aligns candidate waveform peaks with existing troughs in B<sub>c</sub> (candidate 1 aligns tightly; candidate 2 misses). (b) Stacked attention waveforms of the searched base set across positions 1,000–4,000 show troughs shifting diagonally so no context region remains blind across all passes.</figcaption>
</figure>

---

## ToolBench, ToolAlpaca, and open-domain RAG results

We evaluate Attention Buckets across three demanding context-awareness regimes: **ToolBench** (`3,451` tools and `16,464` real RapidAPI endpoints across six instruction/tool/category splits), **ToolAlpaca** (simulated tool execution on 7B and 13B models), and **Open-Domain QA RAG** (`NaturalQuestions` with 3,610 queries and `WebQA` with 2,032 queries, each conditioning on 10 DPR-retrieved documents). Every experiment fits on a single NVIDIA A100-80G GPU, and batched execution preserves inference speed when memory permits.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Benchmark Explorer</div>
      <div class="widget-title">Attention Buckets Across ToolBench, Inference Baselines, ToolAlpaca &amp; RAG</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="tb">ToolBench (Pass / Win)</button>
      <button class="w-btn" type="button" data-w-tab="inf">Inference Baselines</button>
      <button class="w-btn" type="button" data-w-tab="ta">ToolAlpaca 7B &amp; 13B</button>
      <button class="w-btn" type="button" data-w-tab="rag">RAG (NQ &amp; WebQA)</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="tb">
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolLlama-7B + Attention Buckets (DFSDT-Retriever)</strong> — I2-Inst 84.0/78.0 · I3-Inst Win <strong>89.0</strong></span><strong>71.3 Pass / 71.5 Win</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GPT-4 (DFSDT) — I3-Inst 71.0 / 84.0</span><strong>71.1 Pass / 70.4 Win</strong></div><div class="bar-track"><div class="bar-val" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolLlama-7B + Attention Buckets (DFSDT)</strong> — vs. 66.7 / 60.0 baseline</span><strong>68.0 Pass / 69.2 Win</strong></div><div class="bar-track"><div class="bar-val sage" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama-7B (DFSDT-Retriever) — Baseline</span><strong>67.3 Pass / 63.1 Win</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (DFSDT)</span><strong>64.8 Pass / 64.3 Win</strong></div><div class="bar-track"><div class="bar-val muted" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Text-Davinci-003 (DFSDT) / Claude-2 (DFSDT)</span><strong>43.1 / 22.6 Pass</strong></div><div class="bar-track"><div class="bar-val muted" style="width:52%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="inf">
    <div class="bar-row"><div class="bar-meta"><span><strong>+ Attention Buckets (AB)</strong> — ToolLlama-DFSDT-Retriever · +4.0 Pass / +8.4 Win</span><strong>71.3 Pass / 71.5 Win</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>+ Universal Self-Consistency (USC)</span><strong>68.1 Pass / 65.9 Win</strong></div><div class="bar-track"><div class="bar-val" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>+ Attention Sorting (ASort)</span><strong>67.8 Pass / 64.6 Win</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Original ToolLlama-DFSDT-Retriever</span><strong>67.3 Pass / 63.1 Win</strong></div><div class="bar-track"><div class="bar-val muted" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>+ AB<sub>once</sub> (single-pass averaged waveform)</span><strong>56.0 Pass / 45.3 Win</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ta">
    <div class="bar-row"><div class="bar-meta"><span>GPT-3.5 — Procedure 77.0 · Response 85.0</span><strong>75.0 Overall</strong></div><div class="bar-track"><div class="bar-val" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolAlpaca-13B + Attention Buckets</strong> — Procedure 75.0 · Response 78.0</span><strong>74.0 (+4.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca-13B Baseline — Procedure 70.0 · Response 73.0</span><strong>70.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolAlpaca-7B + Attention Buckets</strong> — Procedure 69.0 · Response 73.0</span><strong>65.0 (+5.0)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca-7B Baseline — Procedure 63.0 · Response 69.0</span><strong>60.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="rag">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B + Attention Buckets</strong> — 10 DPR docs · NQ <strong>50.3 (+1.8)</strong></span><strong>WebQA 53.1 (+1.4)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B + Attention Sorting (ASort) — NQ 48.9</span><strong>WebQA 52.1</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B Baseline — NQ 48.5</span><strong>WebQA 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B + Universal Self-Consistency (USC) — NQ 47.6</span><strong>WebQA 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>FiD-XL (3B, dedicated ODQA model) — NQ 50.1</span><strong>WebQA 50.8</strong></div><div class="bar-track"><div class="bar-val sage" style="width:84%"></div></div></div>
  </div>
</div>

Four ablations verify why Attention Buckets works so consistently:

- **Orthogonal to every agent reasoning loop.** On ToolBench, adding Attention Buckets improves ToolLlama-7B under `ReACT` (`29.0 / 47.0 → 31.3 / 50.3`), `DFSDT` (`66.7 / 60.0 → 68.0 / 69.2`), and `DFSDT-Retriever` (`67.3 / 63.1 → 71.3 / 71.5`), lifting multi-collection `I3-Inst.` win rate from `73.0%` to `89.0%`.
- **Parallel passes cannot be collapsed into one averaged waveform.** Simply averaging the $N$ waveforms into a single pass ($$\text{AB}_{\text{once}}$$) drops ToolBench performance sharply to `56.0%` pass / `45.3%` win — far below the original baseline — because each pass needs coherent positional geometry during self-attention before probability-level fusion.
- **Searched bases beat arithmetic grids and single bases through true complementarity.** On NQ (10 documents), every searched set ($$\mathcal{B}_{c1}\text{–}\mathcal{B}_{c4}$$, `50.22%–50.31%`) outperforms both the default base `{1.00}` (`48.56%`) and evenly spaced arithmetic sequences ($$\mathcal{B}_{A.S.1}$$ `50.19%`, $$\mathcal{B}_{A.S.2}$$ `49.89%`). Crucially, appending $B = 2.25 \times 10^4$ — which scores only `49.58%` alone — to $$\mathcal{B}_{c3}$$ (`50.22%`) lifts the ensemble to **50.31%** ($$\mathcal{B}_{c4}$$), proving that gains come from filling positional blind spots rather than riding one lucky base.
- **Generalizes directly to open-domain RAG and simulated tools.** Without any task-specific tuning, Attention Buckets pushes `Llama-2-7B` past the dedicated QA model `FiD-XL` on both NQ (`50.3` vs. `50.1`) and WebQA (`53.1` vs. `50.8`), and brings `ToolAlpaca-13B` (`74.0`) within a single point of `GPT-3.5` (`75.0`).

---

## Unlocking latent context awareness at inference time

Attention Buckets highlights an encouraging property of modern LLMs: many apparent "reasoning" or "tool-calling" errors are actually **positional perception failures** already fixable inside the frozen weights.

- **Diagnose positional geometry before scaling model size.** RoPE's oscillatory attention waveform guarantees blind troughs in long tool or RAG contexts; treating context awareness at the positional layer lets a 7B model rival frontier baselines on ToolBench.
- **Keep base searches above the pre-training base and interleave peaks with troughs.** Constraining $$B_{\text{min}} = B_{\text{train}}$$ avoids OOD rotary angles while greedy peak-to-trough search reliably outperforms uniform base grids.
- **Stack freely with prompting and search frameworks.** Because Attention Buckets operates purely at next-token logit aggregation during inference, it plugs directly beneath ReACT, tree search (DFSDT), API retrievers, and RAG pipelines with zero retraining.

Read the full ACL 2024 paper on [arXiv:2312.04455](https://arxiv.org/abs/2312.04455) or inspect the implementation at [github.com/Fiorina1212/Attention-buckets](https://github.com/Fiorina1212/Attention-buckets).
