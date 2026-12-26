---
layout: post
featured: false
category_key: editing
category_label: "Evolution & Editing"
title: "Self-Explanation Prompting: Unlocking Multi-Turn Dialogue Understanding Without Demonstrations"
seo_title: "Self-Explanation Prompting (LREC-COLING 2024): Improving Multi-Turn Dialogue Understanding in LLMs"
subtitle: "Zero-shot Chain-of-Thought shines on concise math word problems yet drops GPT-3.5-Turbo by 8.29 points on MultiWOZ 2.1. Asking an LLM to explain every dialogue utterance before answering flips the script — outperforming zero-shot baselines across six dialogue benchmarks and beating 4-shot prompting on five of them."
card_summary: "Zero-shot, task-agnostic utterance-by-utterance self-explanation prompting lifts GPT-3.5-Turbo by +8.51 on MultiWOZ 2.1 (44.44 JGA) and +11.78 on STARv2 (63.66 F1), beating 4-shot ICL across five of six dialogue benchmarks."
date: 2024-05-20 09:00:00 +0800
permalink: /blog/self-explanation/
lang: en
lang_label: "English"
venue: "LREC-COLING 2024"
read_time: "5 min read"
math: true
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "A coiled blue ribbon passing through twin translucent glass prisms onto a faceted terracotta octahedron on a blueprint grid"
description: "Research blog on Self-Explanation Prompting (LREC-COLING 2024): why Chain-of-Thought underperforms on long multi-turn dialogues, and how utterance-by-utterance zero-shot self-explanation boosts MultiWOZ 2.1, STARv2, SGD, SpokenWOZ, MELD, and MuTual."
keywords: ["Self-Explanation Prompting", "Dialogue Understanding", "Task-Oriented Dialogue", "MultiWOZ", "STARv2", "Zero-Shot Prompting", "Chain-of-Thought", "LREC-COLING 2024", "Ting-En Lin"]
tags: ["Prompting", "Dialogue Understanding", "Task-Oriented Dialogue", "LREC-COLING 2024"]
paper_title: "Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models"
paper_url: "https://arxiv.org/abs/2309.12940"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/self-explanation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/self-explanation/"
  - lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
  - lang: "x-default"
    url: "/blog/self-explanation/"
faqs:
  - q: "Why does zero-shot Chain-of-Thought hurt performance on multi-turn task-oriented dialogue?"
    a: "Math reasoning datasets have very short contexts (MultiArith averages 16.6 tokens, GSM8K 33.6 tokens) where the answer must be derived via internal arithmetic steps. Multi-turn dialogues are orders of magnitude longer (SGD averages 940.9 tokens, MultiWOZ 1,229.7 tokens) and anchor the answer inside external conversational state — causing generic 'think step by step' CoT to drop GPT-3.5-Turbo on MultiWOZ 2.1 from 35.93 down to 27.64 JGA."
  - q: "How does Self-Explanation prompting work in practice?"
    a: "It formats any dialogue task into a zero-shot, task-agnostic prompt ('C:[C]. Q:[Q]. A:[A]') instructing the model to analyze the conversation utterance by utterance and provide an explanation for each turn before answering. Articulating turn-level intent and updates converts noisy conversational text into structured state abstractions without requiring any few-shot demonstrations or dataset-specific retrievers."
  - q: "How does Self-Explanation compare to zero-shot and 4-shot baselines across the six benchmarks?"
    a: "On GPT-3.5-Turbo, Self-Explanation wins all six benchmarks in the zero-shot setting and outperforms 4-shot in-context learning on five of six: MultiWOZ 2.1 reaches 44.44 (+8.51 over Vanilla, +2.84 over 4-shot), STARv2 reaches 63.66 (+11.78 over Vanilla, +10.73 over 4-shot), SGD reaches 21.81, SpokenWOZ 14.89, MELD 61.71, and MuTual 71.58 (paired with GPT-4, scores climb to 50.97, 70.27, 25.75, 25.94, 63.51, and 91.87)."
  - q: "Where does Self-Explanation deliver the largest gains, and where are its limits?"
    a: "Gains are largest on schema-driven task-oriented dialogue (STARv2 next-action prediction and MultiWOZ 2.1 dialogue state tracking), where tracking slot updates, temporal constraints, and speaker roles is crucial. On emotion recognition (MELD) and response selection (MuTual), gains are more modest because semantic utterance explanations do not capture all subtle affective cues."
bibtex: |
  @inproceedings{gao2024self,
    title={Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models},
    author={Gao, Haoyu and Lin, Ting-En and Li, Hangyu and Yang, Min and Wu, Yuchuan and Ma, Wentao and Li, Yongbin},
    booktitle={Proceedings of LREC-COLING 2024},
    year={2024},
    url={https://arxiv.org/abs/2309.12940}
  }
related_links:
  - title: "Duplex Conversation (KDD 2022)"
    url: "/blog/duplex-conversation/"
    note: "Full-duplex turn-taking, backchanneling, and barge-in detection in spoken dialogue."
  - title: "MuEdit (NeurIPS 2026)"
    url: "/blog/muedit/"
    note: "Resolving inter-domain null-space conflicts in sequential multi-task LLM editing."
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam/"
    note: "Annotation-free dynamic margin calibration for subjective dialogue reward modeling."
---

Append *"Let's think step by step"* to a grade-school math word problem and an LLM's accuracy leaps. Try the same zero-shot Chain-of-Thought (CoT) prompt on a multi-turn hotel or train reservation in **MultiWOZ 2.1**, and something surprising happens: GPT-3.5-Turbo's Joint Goal Accuracy does not improve — it plunges from **35.93 down to 27.64**.

In **Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models** (LREC-COLING 2024), we diagnose why reasoning-oriented prompts stumble on multi-turn dialogue and introduce a simple, zero-shot alternative inspired by cognitive psychology. By asking an LLM to **explain every utterance in the dialogue before executing the task**, **Self-Explanation prompting** outperforms Vanilla, Zero-shot CoT, and Plan-and-Solve across all six dialogue benchmarks — and beats 4-shot in-context learning on five of them without consuming extra context on demonstrations.

---

## Why reasoning prompts misfire on multi-turn dialogue

Any language task can be decomposed into two parts: a context $\mathcal{C}$ and a question $\mathcal{Q}$. Looking closely at what $\mathcal{C}$ and $\mathcal{Q}$ demand exposes a stark structural contrast between mathematical reasoning and dialogue understanding:

- **Reasoning tasks search internally over short contexts.** Benchmarks like `MultiArith` (averaging **16.6 tokens**) and `GSM8K` (**33.6 tokens**) present concise premises whose final numerical answer never appears verbatim in $\mathcal{C}$. Prompting methods like CoT and Plan-and-Solve shine here because the bottleneck is orchestrating multi-step internal computations.
- **Dialogue understanding searches externally over sprawling contexts.** Multi-turn task-oriented dialogue (TOD) benchmarks like `SGD` (**940.9 tokens** on average) and `MultiWOZ` (**1,229.7 tokens**) are roughly 35×–70× longer. The answer — whether a departure time, a revised destination, or the next workflow action — lives inside $\mathcal{C}$, scattered across interleaving user requests, system clarifications, and mid-conversation revisions.

Few-shot in-context learning offers an awkward workaround at best: because each dialogue plus its slot schema is already lengthy, stuffing even four demonstrations into the prompt rapidly saturates context capacity (and on `SGD` and `MELD`, 4-shot prompting actually scores *below* zero-shot Vanilla!). Specialized text-to-SQL pipelines help declarative state tracking, yet require per-dataset example retrievers and break down on procedural tasks such as next-action prediction.

---

## Turn-by-turn self-explanation as a cognitive scaffold

In educational psychology, Chi et al. (1989) demonstrated that learners who pause to **self-explain** unfamiliar material grasp underlying structure far more reliably than those who read passively. Translating this principle to LLMs yields **Self-Explanation prompting**: a zero-shot, task-agnostic template structured as `C:[C]. Q:[Q]. A:[A]`, where the instruction `[A]` explicitly directs the model:

> *"Before you answer, first analyze the dialogue utterance by utterance, give every utterance an explanation. Then answer the questions based on your explanation."*

Using simple greedy decoding, forcing the model to articulate an explanation for each individual turn transforms low-level conversational prose into explicit high-level abstractions — speaker intent, state updates, and slot boundaries — before committing to a final prediction.

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-explanation/example.png' | relative_url }}" alt="Comparison of Vanilla prompting versus Self-Explanation prompting on a MultiWOZ train booking dialogue">
  <figcaption><strong>Figure 1:</strong> Train-booking dialogue from MultiWOZ. Top: without explanation ahead, the LLM misreads the user's revised departure time ("leave after 13:45") as <code>train-arriveby</code> while leaving the stale <code>train-leaveat: after 13:15</code> intact. Bottom: explaining each utterance explicitly flags turn 3 as an update to turn 1, producing the exact dialogue state.</figcaption>
</figure>

Error analysis on MultiWOZ highlights three recurring failure modes that utterance-level self-explanation cleanly resolves (compared against Vanilla prompting, generic *"first understand"*, or coarse *"first summarize"* triggers):

1. **Temporal constraint confusion:** Given *"I need to get to Michaelhouse cafe by 12:45"*, Vanilla maps the timestamp to `taxi-leaveat: 12:45`; Self-Explanation parses *"by"* correctly as `taxi-arriveby: 12:45`.
2. **Dropped slot mentions:** Given *"I am leaving Cambridge at 12:00 on Sunday, can you please tell me the travel time on that ride?"*, Vanilla outputs `train-departure: None`, whereas Self-Explanation retains `train-departure: cambridge`.
3. **Speaker-role / schema bleed:** When a user asks for *"attraction downing college"* and the *system* replies *"Yes, it's on Regent Street in the centre of town"*, Vanilla spuriously promotes the system's description into a user constraint (`attraction-area: centre`), whereas Self-Explanation keeps only the user's stated `attraction-name: downing college`.

---

## Evaluation across six dialogue understanding benchmarks

We test Self-Explanation across **six datasets spanning three distinct dialogue families** using `gpt-3.5-turbo` (and pair Self-Explanation with **GPT-4** to test scaling across stronger backbones):

- **Declarative TOD (Dialogue State Tracking, Joint Goal Accuracy):** `MultiWOZ 2.1` (7 domains, 35 slots, >10k dialogues), `SGD` (16 domains, >16k dialogues), and `SpokenWOZ` (8 domains, 5.7k spoken dialogues, 35 slots).
- **Procedural TOD (Next-Action Prediction, Weighted F1):** `STARv2` (24 tasks across 13 domains defined by flowchart-like directed graphs).
- **Emotion Recognition & Response Selection:** `MELD` (>10k utterances from *Friends*) and `MuTual` (8k multi-turn listening-comprehension dialogues).

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Benchmark Explorer</div>
      <div class="widget-title">Self-Explanation Across Six Dialogue Understanding Datasets (GPT-3.5-Turbo &amp; GPT-4)</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="core">MultiWOZ 2.1 &amp; STARv2</button>
      <button class="w-btn" type="button" data-w-tab="dst">SGD &amp; SpokenWOZ (DST)</button>
      <button class="w-btn" type="button" data-w-tab="erc">MELD (ERC) &amp; MuTual (RS)</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="core">
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation + GPT-4</strong> — MultiWOZ 2.1 JGA <strong>50.97</strong></span><strong>STARv2 70.27 F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation (GPT-3.5-Turbo)</strong> — MultiWOZ <strong>44.44 (+8.51)</strong> · Zero-Shot</span><strong>STARv2 63.66 (+11.78)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Plan-and-Solve (Zero-Shot) — MultiWOZ 39.19</span><strong>STARv2 56.74</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla + 4-Shots (In-Context Learning) — MultiWOZ 41.60</span><strong>STARv2 52.93</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla (Zero-Shot) — MultiWOZ 35.93</span><strong>STARv2 51.88</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Zero-Shot Chain-of-Thought — MultiWOZ 27.64 (-8.29 vs. Vanilla)</span><strong>STARv2 51.85</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="dst">
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation + GPT-4</strong> — SGD <strong>25.75</strong> · SpokenWOZ <strong>25.94</strong></span><strong>25.85 Avg JGA</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation (GPT-3.5-Turbo)</strong> — SGD <strong>21.81</strong> · SpokenWOZ <strong>14.89</strong></span><strong>18.35 Avg JGA</strong></div><div class="bar-track"><div class="bar-val sage" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Plan-and-Solve — SGD 21.11 · SpokenWOZ 14.50</span><strong>17.81 Avg JGA</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Zero-Shot Chain-of-Thought — SGD 19.69 · SpokenWOZ 13.26</span><strong>16.48 Avg JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla (Zero-Shot) — SGD 18.96 · SpokenWOZ 13.75</span><strong>16.36 Avg JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla + 4-Shots — SGD 17.34 · SpokenWOZ 14.13</span><strong>15.74 Avg JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:61%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="erc">
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation + GPT-4</strong> — MELD <strong>63.51</strong> · MuTual <strong>91.87</strong></span><strong>91.87 MuTual</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla + 4-Shots (GPT-3.5-Turbo) — MELD 55.09 (-4.05) · MuTual <strong>72.51</strong></span><strong>72.51 MuTual</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation (GPT-3.5-Turbo)</strong> — MELD <strong>61.71</strong> · MuTual 71.58 (Best Zero-Shot)</span><strong>71.58 MuTual</strong></div><div class="bar-track"><div class="bar-val sage" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Zero-Shot Chain-of-Thought — MELD 61.48 · MuTual 70.61</span><strong>70.61 MuTual</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Plan-and-Solve — MELD 58.38 · MuTual 69.77</span><strong>69.77 MuTual</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla (Zero-Shot) — MELD 59.14 · MuTual 68.97</span><strong>68.97 MuTual</strong></div><div class="bar-track"><div class="bar-val muted" style="width:69%"></div></div></div>
  </div>
</div>

The cross-benchmark picture is remarkably crisp:

- **Consistent zero-shot leadership across all six datasets.** On `gpt-3.5-turbo`, Self-Explanation tops Vanilla, Zero-shot CoT, and Plan-and-Solve on every benchmark — with dramatic margins on structured TOD (`+11.78` over Vanilla and `+11.81` over CoT on `STARv2`; `+8.51` over Vanilla and `+16.80` over CoT on `MultiWOZ 2.1`).
- **Matches or beats 4-shot ICL without spending prompt budget on examples.** Self-Explanation surpasses `Vanilla + 4-shots` on five of six datasets (`MultiWOZ 2.1`: `44.44` vs. `41.60`; `STARv2`: `63.66` vs. `52.93`; `SGD`: `21.81` vs. `17.34`; `SpokenWOZ`: `14.89` vs. `14.13`; `MELD`: `61.71` vs. `55.09`) and comes within a point on `MuTual` (`71.58` vs. `72.51`).
- **Clear boundary conditions.** Gains are strongest where fine-grained semantic grounding and schema tracking govern accuracy (`STARv2`, `MultiWOZ 2.1`, `SGD`, `SpokenWOZ`), and noticeably more modest on emotion recognition (`MELD`), where tone and subtext extend beyond literal semantic paraphrasing. Scaling the backbone to **GPT-4** compounds every gain further (`50.97` MultiWOZ, `70.27` STARv2, `25.94` SpokenWOZ, `91.87` MuTual).

---

## Match the prompting scaffold to the task's search space

Self-Explanation Prompting carries a durable lesson for designing prompts in conversational and agentic systems:

- **Separate reasoning bottlenecks from comprehension bottlenecks.** Generic step-by-step reasoning prompts assume short inputs and internal computation; on long multi-turn transcripts, forcing explicit utterance-level grounding avoids state drift and beats CoT by `+11.8` to `+16.8` points.
- **Granularity matters.** Asking the model to explain *each utterance individually* keeps later revisions, speaker roles, and timestamps cleanly separated — preventing the silent omissions that slip through high-level summaries.
- **Zero-shot comprehension scaffolds scale cleanly with stronger models.** Because Self-Explanation requires zero task-specific exemplars or retrievers, the same one-sentence instruction transfers immediately across declarative DST, procedural workflow actions, emotion recognition, and response selection.

Read the full LREC-COLING 2024 paper on [arXiv:2309.12940](https://arxiv.org/abs/2309.12940).
