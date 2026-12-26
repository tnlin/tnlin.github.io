---
layout: post
featured: false
category_key: speech
category_label: "Spoken & Multimodal"
title: "SpokenWOZ: A Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue"
seo_title: "SpokenWOZ (NeurIPS 2023): Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue"
subtitle: "Text-based dialogue agents ace written MultiWOZ, yet stumble on real phone calls filled with ASR errors, mid-sentence self-corrections, and indirect speech. SpokenWOZ pairs 249 hours of human-to-human call audio with 203k annotated turns — exposing a steep gap where top models reach just 25.65% JGA."
card_summary: "A 249-hour, 5,700-dialogue human-to-human speech-text benchmark for task-oriented dialogue introducing cross-turn and reasoning slot challenges — revealing why written-text models and zero-shot LLMs break on spoken calls."
date: 2023-12-10 09:00:00 +0800
permalink: /blog/spokenwoz/
lang: en
lang_label: "English"
venue: "NeurIPS 2023"
read_time: "6 min read"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "Dual-channel watercolor speech waveforms aligned across a precision acoustic timeline grid with subtle slate-blue and terracotta cadence markers"
description: "Research blog on SpokenWOZ (NeurIPS 2023 Datasets & Benchmarks): 249 hours of human-to-human phone calls, 5,700 dialogues, and 203k turns across 8 domains introducing cross-turn and reasoning slots plus dual-modal speech-text baselines."
keywords: ["SpokenWOZ", "Spoken Task-Oriented Dialogue", "Speech-Text Benchmark", "Dialogue State Tracking", "Cross-Turn Slot", "WavLM", "NeurIPS 2023", "Ting-En Lin"]
tags: ["Spoken Dialogue", "Speech-Text Benchmark", "Dialogue State Tracking", "NeurIPS 2023"]
paper_title: "SpokenWOZ: A Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue Agents"
paper_url: "https://arxiv.org/abs/2305.13040"
code_url: "https://spokenwoz.github.io/"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spokenwoz/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spokenwoz/"
  - lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
  - lang: "x-default"
    url: "/blog/spokenwoz/"
faqs:
  - q: "How large is SpokenWOZ compared to earlier spoken task-oriented dialogue datasets?"
    a: "SpokenWOZ contains 5,700 human-to-human multi-domain dialogues, 203,074 turns, and 249 hours of audio across 8 domains (4,200 train / 500 dev / 1,000 test). By comparison, DSTC2 has 1,612 single-domain human-to-machine dialogues and DSTC10 provides 107 dialogues without raw audio."
  - q: "What are cross-turn slots and reasoning slots in SpokenWOZ?"
    a: "Cross-turn slots capture long personal details (phone, ID number, name, email, license plate in the profile domain) dictated segment-by-segment across multiple turns, often with local self-corrections. Reasoning slots require temporal, mathematical, or semantic inference from casual spoken phrasing — such as deducing 5 people from 'me, my parents and my grandparents'."
  - q: "Why do strong MultiWOZ models and zero-shot LLMs score much lower on SpokenWOZ?"
    a: "On written MultiWOZ, SPACE achieves 57.5% JGA and 110.95 Combined Score, but drops to 22.73% JGA and 79.84 end-to-end Combined Score on SpokenWOZ due to authentic ASR noise, incremental disfluencies, and cross-turn/reasoning slots. Zero-shot InstructGPT-003 reaches 78.20 INFORM given oracle states, yet falls to 25.30 INFORM end-to-end because DST hallucinations and noisy transcripts derail downstream tracking."
  - q: "Does aligning speech and text improve spoken dialogue state tracking?"
    a: "Yes. Adding WavLM speech features with word-level temporal alignment (SPACE+WavLM align) raises JGA from 22.73% to 25.65% (+2.92), lifts end-to-end Success from 50.60% to 52.10% (Combined Score 79.84 to 82.32), and improves accuracy across normal, reasoning, ASR-sensitive, and cross-turn slots."
bibtex: |
  @inproceedings{si2023spokenwoz,
    title={SpokenWOZ: A Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue Agents},
    author={Si, Shuzheng and Ma, Wentao and Gao, Haoyu and Wu, Yuchuan and Lin, Ting-En and Dai, Yinpei and Li, Hangyu and Yan, Rui and Huang, Fei and Li, Yongbin},
    booktitle={Advances in Neural Information Processing Systems (NeurIPS) Datasets and Benchmarks},
    year={2023},
    url={https://arxiv.org/abs/2305.13040}
  }
related_links:
  - title: "SPECTRA (ACL 2023)"
    url: "/blog/spectra/"
    note: "Speech-text dialogue pre-training with explicit word-level temporal alignment, evaluated directly on SpokenWOZ."
  - title: "Duplex Conversation (KDD 2022)"
    url: "/blog/duplex-conversation/"
    note: "Industrial full-duplex turn-taking, backchannel selection, and barge-in detection in real phone calls."
  - title: "OpenOmni (NeurIPS 2025)"
    url: "/blog/openomni/"
    note: "Zero-shot omnimodal alignment across speech, vision, and text with real-time emotional speech synthesis."
---

For years, task-oriented dialogue (TOD) benchmarks such as MultiWOZ have been built by asking crowdworkers to type neatly composed turns in a browser. That pipeline made large-scale benchmarks affordable, yet it quietly hid the messiest part of building a real voice agent: **people do not talk the way they type**.

When someone calls a service desk, they hesitate, utter *"hmm"* backchannels, dictate an ID number four digits at a time, correct a single digit two turns later, and get misheard by an ASR engine. Existing spoken TOD corpora were either tiny (41 dialogues in ATIS, 107 in DSTC10), single-domain human-to-machine scripts (1,612 in DSTC2), or lacked raw human-to-human call audio altogether. In **SpokenWOZ** (NeurIPS 2023 Datasets & Benchmarks), we close that gap with **5,700 human-to-human phone dialogues**, **203,074 turns**, and **249 hours of dual-modal speech-text audio** across 8 domains.

---

## Recording real phone calls at benchmark scale

SpokenWOZ inherits all 7 domains from MultiWOZ — restaurant, hotel, attraction, taxi, train, hospital, and police — and adds an 8th domain, **profile**, where agents confirm bookings by collecting real-world user details (name, phone, ID number, email, and license plate).

Rather than synthesizing or reading written scripts aloud, we extended the Wizard-of-Oz workflow to live phone calls backed by an online searchable database. Over more than 8 months, we screened **1,520** applicants down to **250 qualified participants** (a 16.4% pass rate) across four regions — South Africa (45.61% of dialogues), China (36.84%), Canada (8.77%), and Singapore (8.77%) — to capture diverse accents and natural speaking styles.

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/construction.png' | relative_url }}" alt="Two-stage construction and quality-control pipeline of SpokenWOZ covering audio phone call collection and dialogue annotation">
  <figcaption><strong>Figure 1:</strong> Construction schema of SpokenWOZ. Audio collection pairs qualified human callers against live database agents, while 15 trained annotators label dialogue states and acts using both audio and ASR transcripts under three-stage quality control (>97% turn-level accuracy).</figcaption>
</figure>

Two design choices make the corpus uniquely realistic for both ASR-robust NLP and dual-modal speech modeling:

- **Authentic user-side ASR noise with word-level timestamps:** Agent utterances are cleanly transcribed from audio, while user utterances retain the actual ASR transcripts and word-level timing boundaries — so errors reflect real acoustic confusions (*"lavelle lodge"* for *"lovell lodge"*, *"bangkok cutting"* for *"bangkok city"*) rather than synthetic typos.
- **Strict three-tier quality control:** After three weeks of training, 15 qualified annotators labeled clean dialogue states and acts (including a new `backchannel` act) directly against both audio and transcripts, verified by rule-based scripts, full inspection, and 10% random audits requiring **over 97% turn-level accuracy**.

Compared with written MultiWOZ (8,438 dialogues, 115,424 turns), SpokenWOZ packs **nearly twice as many turns** (203,074 across 5,700 dialogues — averaging **35.5 turns per dialogue** and **11.2 tokens per turn**). Spoken conversations are brisk, incremental, and spread across far more back-and-forth exchanges.

---

## Cross-turn slots, spoken reasoning, and aligned dual-modal modeling

Analyzing 249 hours of live calls revealed that ASR errors are only half the story. Spoken language is processed **word-by-word** rather than edited as a finished paragraph, creating two core dialogue state tracking challenges that written benchmarks rarely test:

- **Cross-turn slot detection:** In the `profile` domain, callers almost never read a 16-digit ID or email address in one breath. They dictate chunks across turns (*"5 2 5 8"*, *"and then 5 7 6 3"*, *"7 5 2 5"*), wait for confirmation, and apply fine-grained local edits (*"I'm sorry, 7 5 to 4"* → updating `525857637525` to `525857637524`). Trackers must both accumulate fragments and edit substrings accurately.
- **Reasoning slot detection:** Everyday speech relies on indirect expressions across three reasoning types: **temporal** (*"today is Friday... we will be there tomorrow"* → `Bookday = Saturday`), **mathematical** (*"for me, my parents and my grandparents"* → `5` people), and **semantic** (*"should serve sushi"* → `Restaurant-Type = Japanese`).

Because transcripts alone discard acoustic cues that disambiguate misrecognized entities or dropped digits, we also built a series of dual-modal baselines pairing the pre-trained dialogue model **SPACE** with a **WavLM** speech encoder. In **SPACE+WavLM align**, we leverage SpokenWOZ's word-level timestamps to align each user word's SPACE text embedding with its corresponding WavLM audio span, summing the aligned modalities before decoding dialogue states and responses.

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/architecture.png' | relative_url }}" alt="Architecture of SPACE+WavLM align combining SPACE text embeddings with word-aligned WavLM speech embeddings">
  <figcaption><strong>Figure 2:</strong> Architecture of <strong>SPACE+WavLM align</strong>. User-side textual tokens from SPACE are temporally aligned and summed with their corresponding WavLM speech representations before joint state tracking and response generation.</figcaption>
</figure>

---

## Where state-of-the-art trackers and LLMs break down

We benchmark three families of models across **Dialogue State Tracking (JGA)**, **Policy Optimization** (oracle state + database), and **End-to-End Modeling** (INFORM, SUCCESS, BLEU, and Combined Score `Comb = (INFORM + SUCCESS) × 0.5 + BLEU`): text-only TOD models (`BERT+TripPy`, `UBAR`, `GALAXY`, `SPACE`), dual-modal speech-text models (`SPACE+WavLM+TripPy`, `SPACE+WavLM`, `SPACE+WavLM align`), and zero-shot LLMs (`ChatGPT` / GPT-3.5-turbo and `InstructGPT-003`).

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Benchmark Explorer</div>
      <div class="widget-title">SpokenWOZ Results: Dialogue State Tracking, End-to-End &amp; Policy Optimization</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">DST (JGA)</button>
      <button class="w-btn" type="button" data-w-tab="e2e">End-to-End (Comb)</button>
      <button class="w-btn" type="button" data-w-tab="policy">Policy Optimization (Comb)</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="dst">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — w/o cross-turn: 28.15%</span><strong>25.65% JGA</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — w/o cross-turn: 27.34%</span><strong>24.09% JGA</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE (text-only; 57.5% on written MultiWOZ) — w/o cross-turn: 26.99%</span><strong>22.73% JGA</strong></div><div class="bar-track"><div class="bar-val" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — w/o cross-turn: 23.51%</span><strong>20.54% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:75%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE+WavLM+TripPy (extractive + audio) — w/o cross-turn: 20.90%</span><strong>18.71% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT+TripPy — w/o cross-turn: 15.58%</span><strong>14.78% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:54%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003 / ChatGPT (zero-shot) — w/o cross-turn: 16.49% / 16.30%</span><strong>14.15% / 13.75%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:51%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="e2e">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — INFORM 68.30 · SUCCESS 52.10 · BLEU 22.12</span><strong>82.32 Comb</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — INFORM 67.20 · SUCCESS 51.30 · BLEU 21.46</span><strong>80.71 Comb</strong></div><div class="bar-track"><div class="bar-val sage" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE (text-only; 110.95 on written MultiWOZ) — INFORM 66.40 · SUCCESS 50.60</span><strong>79.84 Comb</strong></div><div class="bar-track"><div class="bar-val" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GALAXY — INFORM 65.80 · SUCCESS 38.50 · BLEU 20.10</span><strong>72.25 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — INFORM 60.20 · SUCCESS 47.40 · BLEU 9.90</span><strong>63.70 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003 (zero-shot) — INFORM 25.30 · SUCCESS 18.50 · BLEU 6.13</span><strong>28.03 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (zero-shot) — INFORM 23.40 · SUCCESS 13.80 · BLEU 3.59</span><strong>22.19 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:25%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="policy">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — INFORM 77.20 · SUCCESS 59.20 · BLEU 19.81</span><strong>88.01 Comb</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — INFORM 76.80 · SUCCESS 58.40 · BLEU 18.54</span><strong>86.14 Comb</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE — INFORM 76.00 · SUCCESS 57.60 · BLEU 18.72</span><strong>85.52 Comb</strong></div><div class="bar-track"><div class="bar-val" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003 (oracle state) — INFORM 78.20 · SUCCESS 56.90 · BLEU 7.72</span><strong>75.27 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GALAXY — INFORM 70.60 · SUCCESS 42.20 · BLEU 16.52</span><strong>72.92 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — INFORM 62.50 · SUCCESS 48.10 · BLEU 9.69</span><strong>64.99 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (oracle state) — INFORM 73.40 · SUCCESS 39.50 · BLEU 4.58</span><strong>61.03 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:65%"></div></div></div>
  </div>
</div>

To diagnose *which* slots cause the steep drop from MultiWOZ, we introduce **Macro Average Mentioned Slot Accuracy (MAMS Acc)** across four slot categories: Normal, Reasoning, ASR-Sensitive (entity `name` slots in restaurant, hotel, and attraction), and Cross-Turn.

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/acc.png' | relative_url }}" alt="MAMS Accuracy bar chart comparing SPACE, SPACE+WavLM, and SPACE+WavLM align across Normal, Reasoning, ASR Sensitive, and Cross Turn slots">
  <figcaption><strong>Figure 3:</strong> MAMS Accuracy across four slot categories. While Normal and Reasoning slots exceed 60%–80%, ASR-Sensitive entity names (~24%–29%) and Cross-Turn slots (~18%–21%) remain severe bottlenecks — and word-aligned audio consistently helps across all four.</figcaption>
</figure>

---

## Lessons for building realistic spoken dialogue agents

Evaluating supervised trackers, dual-modal models, and zero-shot LLMs on SpokenWOZ highlights four concrete lessons:

- **Written benchmarks overestimate spoken readiness by a wide margin.** `SPACE` drops from `57.5%` JGA and `110.95` Combined Score on written MultiWOZ down to `22.73%` JGA and `79.84` Combined Score on SpokenWOZ — and even the strongest aligned dual-modal tracker completes only `52.1%` of end-to-end dialogues.
- **Word-aligned audio beats text-only inputs across every slot type.** Simply concatenating WavLM helps (`22.73%` → `24.09%` JGA), and aligning audio frames to words (`SPACE+WavLM align`) pushes JGA to `25.65%` and recovers acoustic clues when ASR mangles names like *"work worth house"* → *"warkworth house"*.
- **Generative trackers handle spoken phenomena far better than extractive copy models.** Because cross-turn sequences, implicit numbers, and ASR-corrupted names rarely appear verbatim as a clean text span, generative models (`UBAR` `20.54%`, `SPACE` `22.73%`) decisively beat extractive `TripPy` variants (`14.78%`–`18.71%`).
- **Dialogue state tracking is the Achilles' heel of text-only LLMs.** Handed oracle states in Policy Optimization, `InstructGPT-003` hits `78.20` INFORM and `56.90` SUCCESS; forced to track states from noisy transcripts end-to-end, it plunges to `25.30` INFORM and `18.50` SUCCESS due to slot hallucination and blind copying of ASR mistakes.

Explore the full NeurIPS 2023 paper on [arXiv:2305.13040](https://arxiv.org/abs/2305.13040) or access the SpokenWOZ dataset, code, and leaderboard at [spokenwoz.github.io](https://spokenwoz.github.io/).
