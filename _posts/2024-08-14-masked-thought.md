---
layout: post
featured: false
category_key: rl
category_label: "Reinforcement Learning"
title: "Masked Thought: Improving Mathematical Reasoning by Masking Partial Chain-of-Thought Steps"
seo_title: "Masked Thought (ACL 2024): Masking Partial Reasoning Steps for Stronger LLM Math Learning"
subtitle: "Most recipes for stronger math reasoning rely on expensive external supervision — GPT-4 distillations, human rationales, or heavy self-sampling. Masked thought Fine-Tuning (MFT) changes just a few lines of SFT to randomly mask partial chain-of-thought tokens, lifting Llama-2-7B by +5.5 on GSM8K and +11.2 on distractor-heavy GSM-IC with zero extra data."
card_summary: "Randomly masking partial chain-of-thought tokens during SFT breaks short-range distance bias, matching 46K RFT self-sampling with zero extra data (+5.5 on GSM8K, +11.2 on GSM-IC) and stacking cleanly with MetaMathQA and MathInstruct."
date: 2024-08-14 09:00:00 +0800
permalink: /blog/masked-thought/
lang: en
lang_label: "English"
venue: "ACL 2024"
read_time: "6 min read"
math: true
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "Architectural stepping stones bridging a chasm where alternating masked stones are spanned by golden and terracotta dependency arcs"
description: "Research blog on Masked Thought (ACL 2024): Masked thought Fine-Tuning (MFT) randomly masks partial reasoning tokens during SFT to break distance bias, strengthen long-range question dependencies, and boost mathematical reasoning across GSM8K, MATH, GSM-IC, and OOD science benchmarks."
keywords: ["Masked Thought", "MFT", "Mathematical Reasoning", "Chain-of-Thought", "Exposure Bias", "Distance Bias", "SFT Regularization", "GSM8K", "ACL 2024", "Ting-En Lin"]
tags: ["Mathematical Reasoning", "Chain-of-Thought", "Regularization", "ACL 2024"]
paper_title: "Masked Thought: Simply Masking Partial Reasoning Steps Can Improve Mathematical Reasoning Learning of Language Models"
paper_url: "https://arxiv.org/abs/2403.02178"
code_url: "https://github.com/ChangyuChen347/MaskedThought"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/masked-thought/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/masked-thought/"
  - lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
  - lang: "x-default"
    url: "/blog/masked-thought/"
faqs:
  - q: "Why does adding random token noise help mathematical reasoning instead of hurting it?"
    a: "Standard teacher-forced SFT exposes models to spotless ground-truth prefixes during training, inducing distance bias where models lean on nearby tokens as shortcuts and neglect the original question. Randomly masking partial reasoning tokens prunes local shortcuts, forcing the model to ground predictions in the unmasked question and earlier steps — boosting Llama-2-7B by +5.5 on GSM8K (41.6 to 47.1) and +11.2 on GSM-IC (48.0 to 59.2)."
  - q: "Does Masked thought Fine-Tuning (MFT) compete with data augmentation like RFT, MetaMathQA, or MathInstruct?"
    a: "No — it is orthogonal and complementary. Without any extra data, MFT on 7K GSM8K matches 46K RFT-100 on Llama-2-7B (47.1 vs. 47.6) and beats 47K RFT-100 on Llama-2-13B (56.2 vs. 55.2). When applied directly on top of augmented datasets, MFT adds another +3.8 to +5.2 on RFT-100, +3.5 on MetaMathQA (Llama-2-7B: 66.5 to 69.0), and +3.6 on MathInstruct (56.2 to 59.8)."
  - q: "What design rules separate effective reasoning regularization from methods that hurt performance?"
    a: "Controlled ablations across Dropout, NEFTune, Scheduled Sampling, and MaskedLM establish two necessary principles: (1) corrupt only a partial subset of target reasoning tokens while leaving the question completely clean (perturbing all tokens or masking the question drops accuracy to 30.6–41.3); and (2) remove as much semantic information as possible at corrupted positions (full masking, random vocabulary tokens, or extreme noise reach 46.5–47.2 vs. 41.6 SFT)."
  - q: "How should practitioners schedule the mask ratio when training with MFT?"
    a: "A moderate mask ratio such as p = 0.4 works well out of the box, and adding a linear warm-up from 0 makes MFT stable even at high mask ratios up to 0.8 (whereas fixed masking without warm-up collapses near 0.8). MFT also benefits from slightly longer training (10 epochs for datasets under 10K examples and 5 epochs for larger corpora)."
bibtex: |
  @inproceedings{chen2024masked,
    title={Masked Thought: Simply Masking Partial Reasoning Steps Can Improve Mathematical Reasoning Learning of Language Models},
    author={Chen, Changyu and Wang, Xiting and Lin, Ting-En and Lv, Ang and Wu, Yuchuan and Gao, Xin and Wen, Ji-Rong and Yan, Rui and Li, Yongbin},
    booktitle={Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2024},
    url={https://arxiv.org/abs/2403.02178}
  }
related_links:
  - title: "STRIDE (NeurIPS 2026)"
    url: "/blog/stride/"
    note: "Co-training a generative verifier to redirect reasoning trajectories via stepwise language feedback."
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl/"
    note: "Co-evolving task sampling, rollout guidance, and rubrics for open-ended RL."
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam/"
    note: "Annotation-free dynamic margin calibration for reward models under subjective ambiguity."
---

In multi-step mathematical reasoning, precision feels sacred: a single slipped digit or dropped constraint can derail an entire derivation. Naturally, most efforts to make language models better reasoners chase ever cleaner supervision — hand-crafted step annotations, stronger teacher distillations such as GPT-4 (`MathInstruct`) and GPT-3.5-Turbo (`MetaMathQA`), or large-scale rejection sampling (`RFT`).

In **Masked Thought** (ACL 2024), we test the opposite intuition. Rather than acquiring cleaner trajectories from external resources, we deliberately inject **discrete noise** into the chain of thought during training. With just a few lines of code added to standard supervised fine-tuning (SFT), **Masked thought Fine-Tuning (MFT)** randomly masks a subset of reasoning-step tokens while predicting the unchanged ground-truth solution. On Llama-2-7B trained solely on the 7K GSM8K dataset, this minimal change lifts GSM8K accuracy from **41.6 to 47.1 (+5.5)** and boosts distractor-laden **GSM-IC** from **48.0 to 59.2 (+11.2)** — matching or rivaling 46K self-sampled RFT pipelines without generating a single new training example.

---

## Teacher forcing quietly teaches models to rely on local shortcuts

Why would corrupting intermediate reasoning steps help a model solve math problems more accurately? The answer lies in **distance bias** — a reasoning-specific manifestation of exposure bias under standard teacher forcing.

During SFT, every preceding token in the ground-truth chain of thought is spotless. Because Transformers connect every pair of tokens, the model quickly discovers a comfortable shortcut: extract what it needs from the immediately preceding calculation or phrasing instead of continually re-checking the original question and earlier premises. At inference time, however, the model conditions on its own generations. Any subtle rephrasing, omission, or arithmetic drift in the last few tokens propagates unchecked whenever local patterns override the actual problem statement.

To measure this shift quantitatively, we perturb numeric tokens across GSM8K sequences and track which downstream tokens change in response. As Figure 1 shows, standard SFT concentrates dependent token pairs in short intervals (`10–100` tokens apart). Under MFT, short-range dependence drops while medium- and long-range dependencies (`100–200` and `200–400` tokens) climb sharply — and dependence on the original question increases across the board.

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/dist.png' | relative_url }}" alt="Histogram of dependent token pairs by distance inside chain-of-thought reasoning comparing SFT and MFT">
  <figcaption><strong>Figure 1:</strong> Dependency distance between pairs of numeric tokens within the chain of thought. Standard SFT leans heavily on nearby tokens (10–100 distance), whereas MFT shifts reliance toward longer-range dependencies (100–400 tokens) while also strengthening connections back to the original question.</figcaption>
</figure>

A simple prefix-alteration probe makes the behavioral difference concrete. On a problem whose first step is `16 - 3 = 13`, when we tamper with the prefix to `"16 eggs/day - n eggs/day"` across $n \in \{0,\dots,9\}$, SFT obediently copies the corrupted nearby cue **90%** of the time (staying faithful to `16 - 3` only `0.1` of the time). MFT with random vocabulary masking (`m = 0, r = 1`) resists the tampered prefix and follows the original question premise `16 - 3` **100%** of the time (`1.0`).

---

## A unified noise-injection lens and two regularization rules

MFT keeps the training pipeline identical to SFT: the target labels remain the clean ground-truth solution $$w^{gt}$$, and the question tokens are never masked (since the problem statement is error-free at inference). Only the input tokens within the target chain of thought are selectively corrupted:

$$\mathcal{L}_{\text{MFT}} = -\sum_{t=1}^{T} \log p\big(w_t^{gt} \mid w_{1:t-1}^{s}\big)$$

$$w_i^{s} = \begin{cases} f(w_i^{gt}, n_i), & \text{if } M_i = 1 \\ w_i^{gt}, & \text{otherwise} \end{cases}, \qquad M_i \sim \text{Bernoulli}(p), \qquad n_i \sim \mathcal{N}$$

Viewing MFT through this general token-noise framework lets us place Dropout, NEFTune, Scheduled Sampling, and MaskedLM side by side on Llama-2-7B / GSM8K (at fixed sequence noise probability $p = 0.4$). The ablation uncovers **two decisive principles** that govern whether regularization helps or hurts reasoning:

1. **Corrupt only a partial subset of reasoning tokens — never every token, and never the question.** Applying Dropout or NEFTune to *every* token ($$M_i = 1$$) degrades GSM8K below the `41.6` SFT baseline (`32.9–41.3`, collapsing to `1.8` at NEFTune $\alpha = 100$). Masking tokens inside the source question likewise damages performance (`36.3` at $p = 0.2$ and `30.6` at $p = 0.6$).
2. **Erase semantic hints at the corrupted positions.** Once noise is restricted to a random subset of target reasoning tokens, *how completely* those tokens are blanked matters far more than the exact noise distribution. Weak perturbations fail (partial Dropout $q = 0.1$: `39.0`; Scheduled Sampling $\tau = 0.1$: `41.7`), whereas strong semantic erasure converges to nearly identical gains across completely different mechanisms: `[mask]` replacement (`46.7`), uniform random vocabulary tokens (`47.1`), full embedding zeroing ($q = 1$: `46.5`), extreme NEFTune ($\alpha = 1{,}000$: `47.2`), and high-temperature Scheduled Sampling ($\tau = 100$: `47.1`).

By pruning random edges in the Transformer's implicit reasoning dependency graph, MFT blocks local pattern-matching shortcuts and forces every step to draw support from multiple premises in the question and earlier steps.

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/mask_rate.png' | relative_url }}" alt="GSM8K accuracy versus mask ratio on Llama-2-7B comparing fixed MFT, linear warm-up MFT, and SFT baseline">
  <figcaption><strong>Figure 2:</strong> Sensitivity to mask ratio on Llama-2-7B (GSM8K). While a fixed mask ratio works smoothly around 0.2–0.6 and collapses at 0.8, linearly warming up the mask ratio from 0 keeps accuracy steady near 0.46–0.47 across the entire sweep.</figcaption>
</figure>

---

## Gains across five datasets, two model families, and noisy contexts

We evaluate MFT across **five training corpora** spanning original annotations (`GSM8K`, `MATH`), rejection-sampled traces (`GSM8K-RFT-100`, `GSM8K-RFT-U33`), and large-model augmentations (`MathInstruct` with GPT-4 CoT + PoT, `MetaMathQA` with GPT-3.5-Turbo), across both **Llama-2 (7B / 13B)** and **Mistral-7B**, reporting zero-shot averages over three random seeds.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Benchmark Explorer</div>
      <div class="widget-title">Masked Thought Across Augmentation Pipelines, Distractors &amp; Noise Ablations</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="main">5-Dataset GSM8K &amp; MATH</button>
      <button class="w-btn" type="button" data-w-tab="rft">Zero-Data vs. RFT Synergy</button>
      <button class="w-btn" type="button" data-w-tab="gsmic">Distractor Robustness (GSM-IC)</button>
      <button class="w-btn" type="button" data-w-tab="reg">Noise Principles Ablation</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="main">
    <div class="bar-row"><div class="bar-meta"><span><strong>Mistral-7B · MetaMathQA (395K) — MFT</strong> (MATH 29.0 vs. 28.2 SFT)</span><strong>79.5 (+1.5)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral-7B · MetaMathQA (395K) — SFT</span><strong>78.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Mistral-7B · MathInstruct (262K) — MFT</strong> (MATH <strong>41.0</strong> vs. 39.6 SFT)</span><strong>77.0 (+2.1)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral-7B · MathInstruct (262K) — SFT</span><strong>74.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MetaMathQA (395K) — MFT</strong> (MATH 20.8 vs. 19.8 SFT)</span><strong>69.0 (+3.5)</strong></div><div class="bar-track"><div class="bar-val" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MathInstruct (262K) — MFT</strong> (MATH 30.4 vs. 28.8 SFT)</span><strong>59.8 (+3.6)</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · GSM8K (7K) — MFT</strong> (vs. 41.6 SFT)</span><strong>47.1 (+5.5)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:57%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="rft">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · RFT-100 (47K) + MFT</strong> — GSM8K</span><strong>60.4 (+5.2)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · GSM8K (7K) + MFT</strong> — zero extra data, beats 47K RFT SFT</span><strong>56.2 (+3.5)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · RFT-100 (47K) + SFT (vs. 7K SFT 52.7)</span><strong>55.2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · RFT-100 (46K) + MFT</strong> — GSM8K</span><strong>51.4 (+3.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · RFT-100 (46K) + SFT</span><strong>47.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · GSM8K (7K) + MFT</strong> — matches 46K RFT with zero extra data</span><strong>47.1 (+5.5)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · GSM8K (7K) + SFT Baseline</span><strong>41.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="gsmic">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · MFT</strong> — GSM-IC (58K distractor problems) · GSM8K 56.2</span><strong>69.1 (+10.3)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · RFT-100 — GSM-IC · GSM8K 55.2</span><strong>63.3 (+4.5)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · SFT — GSM-IC · GSM8K 52.7</span><strong>58.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MFT</strong> — GSM-IC · GSM8K 47.1</span><strong>59.2 (+11.2)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · RFT-100 — GSM-IC · GSM8K 47.6</span><strong>52.2 (+4.2)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · SFT — GSM-IC · GSM8K 41.6</span><strong>48.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:55%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="reg">
    <div class="bar-row"><div class="bar-meta"><span><strong>Partial Target NEFTune (α = 1000, p = 0.4)</strong> — extreme semantic erasure</span><strong>47.2 (+5.6)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MFT MaskedLM (m = 0, r = 1 random vocab / m = 1, r = 0 [mask])</strong></span><strong>47.1 / 46.7</strong></div><div class="bar-track"><div class="bar-val sage" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Partial Target Scheduled Sampling (τ = 100) / Dropout (q = 1)</span><strong>47.1 / 46.5</strong></div><div class="bar-track"><div class="bar-val" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Standard SFT Baseline (Llama-2-7B, GSM8K)</span><strong>41.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>All-Token NEFTune (α = 5) / All-Token Dropout (q = 0.5)</span><strong>41.3 / 39.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Masking Question/Source Tokens (Dropout q = 1, p = 0.2 / 0.6)</span><strong>36.3 / 30.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:52%"></div></div></div>
  </div>
</div>

Three empirical findings stand out beyond the headline GSM8K and MATH numbers:

- **Stronger sample efficiency, not just longer training.** Even when holding the number of optimization steps identical on Mistral-7B trained with `MathInstruct` (Figure 3), MFT stays consistently ahead of SFT from step 500 through step 5,000 — reaching higher accuracy with fewer samples while also generalizing to Program-of-Thought rationales.
- **Disproportionate resistance to irrelevant distractors.** On **GSM-IC** (58K GSM8K variants injected with irrelevant sentences), MFT beats SFT by **+11.2** on Llama-2-7B (`59.2` vs. `48.0`) and **+10.3** on Llama-2-13B (`69.1` vs. `58.8`), far outpacing 46K–47K RFT-100 (`+4.2` / `+4.5`). Stronger question dependence pays off most when models must filter signal from noise.
- **Faithful intermediate reasoning and selective OOD transfer.** Auditing 200 GSM8K solutions step by step with GPT-4 shows MFT lifts step-wise accuracy from `0.516` to `0.540` without inflating false positives (`3` vs. `2`). On out-of-domain science benchmarks (`MMLU-S`, `GPQA`, `ARC`, `BBH`), MFT transfers cleanly when paired with diverse instruction data (`MathInstruct` + Mistral-7B: **49.1 → 51.6**, `+2.5`; Llama-2-7B: **40.0 → 40.9**, `+0.9`), while narrow rewrites (`MetaMathQA` + Mistral-7B: `51.4 → 50.1`) or non-reasoning chat (`Alpaca`: `23.00` vs. `23.00`) confirm that MFT specifically targets dependency-rich reasoning rather than length inflation.

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/trend.png' | relative_url }}" alt="GSM8K accuracy across training steps on Mistral-7B trained with MathInstruct comparing SFT and MFT">
  <figcaption><strong>Figure 3:</strong> GSM8K accuracy over training steps for Mistral-7B on MathInstruct (MAmmoTH). MFT tracks consistently above SFT throughout optimization, demonstrating stronger sample efficiency alongside higher peak accuracy.</figcaption>
</figure>

---

## Practical lessons for fine-tuning reasoning models

Masked Thought reveals that supervised fine-tuning on reasoning data leaves substantial accuracy on the table simply because teacher forcing makes local shortcuts too easy:

- **Mask the reasoning trace, never the prompt.** Keeping the question intact while randomly masking roughly 40% of chain-of-thought input tokens (with linear warm-up when pushing higher ratios) costs almost nothing to implement and adds `+1.5` to `+5.5` across every math training set we tested.
- **Pair regularization with data augmentation rather than choosing between them.** MFT matches 46K–47K RFT self-sampling on raw GSM8K and still stacks for another `+3.8` to `+5.2` when trained on RFT data, or `+1.5` to `+3.6` atop GPT-3.5 / GPT-4 corpora.
- **Regularization design should target dependency structure.** When fine-tuning on multi-step domains, evaluating long-range premise reliance and distractor robustness (`GSM-IC`) exposes failure modes that standard clean test sets easily hide.

Read the full ACL 2024 paper on [arXiv:2403.02178](https://arxiv.org/abs/2403.02178) or explore the implementation at [github.com/ChangyuChen347/MaskedThought](https://github.com/ChangyuChen347/MaskedThought).
