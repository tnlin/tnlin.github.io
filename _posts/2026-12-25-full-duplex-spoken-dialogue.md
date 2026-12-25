---
layout: post
title: "From Turn-Taking Subtasks to Omnimodal Speech LLMs: Four Years of Full-Duplex Spoken Dialogue (2022–2026)"
seo_title: "Full-Duplex Spoken Dialogue (2022–2026): From Duplex Conversation to Omni Speech LLMs"
subtitle: "A technical retrospective tracing how simultaneous listening and speaking evolved from modular industrial turn-taking (Duplex Conversation, KDD 2022) through speech-text alignment (SPECTRA, SpokenWOZ) to Moshi, OpenOmni, and modern full-duplex voice agents."
date: 2026-12-25 08:10:00 +0800
permalink: /blog/full-duplex-spoken-dialogue/
lang: en
lang_label: "English"
venue: "Technical Review"
honor: "2022–2026 Lineage"
read_time: "8 min read"
math: false
cover: /images/blog/duplex/cover.jpg
cover_alt: "Editorial acoustic visualization of simultaneous bidirectional full-duplex speech streams"
description: "A technical retrospective on four years of full-duplex spoken dialogue systems (2022–2026): how Duplex Conversation (KDD 2022) formalized user state detection, backchanneling, and barge-in handling (-50% latency), and how those same turn-taking primitives persist across SPECTRA, SpokenWOZ, Moshi, Freeze-Omni, OpenOmni, and 2026 voice agents."
keywords: ["Full-Duplex Spoken Dialogue", "Duplex Conversation", "KDD 2022", "Turn-Taking", "Barge-in Detection", "Backchannel Selection", "SpokenWOZ", "SPECTRA", "OpenOmni", "OmniCharacter", "Moshi", "Freeze-Omni", "Ting-En Lin"]
tags: ["Full-Duplex Dialogue", "Spoken Dialogue Systems", "Speech LLM", "Turn-Taking", "KDD 2022"]
paper_title: "Duplex Conversation: Towards Human-like Interaction in Spoken Dialogue Systems"
paper_url: "https://arxiv.org/abs/2205.15060"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/full-duplex-spoken-dialogue/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/full-duplex-spoken-dialogue-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/full-duplex-spoken-dialogue/"
  - lang: "zh-Hans"
    url: "/blog/full-duplex-spoken-dialogue-zh/"
  - lang: "zh-Hant"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
  - lang: "x-default"
    url: "/blog/full-duplex-spoken-dialogue/"
faqs:
  - q: "What is a full-duplex spoken dialogue system?"
    a: "Borrowed from telecommunications, full-duplex spoken dialogue allows a user and an AI agent to listen and speak simultaneously—supporting smooth turn-taking, real-time backchannels ('uh-huh', 'yeah'), hesitation handling, and accurate user barge-in without waiting for rigid silence timeouts."
  - q: "What were the earliest full-duplex spoken dialogue papers deployed in industry?"
    a: "Duplex Conversation (Lin et al., ACM SIGKDD 2022, arXiv:2205.15060) was one of the earliest industry-deployed full-duplex spoken dialogue frameworks, predating GPT-4o Voice Mode and Moshi by two years. It decomposed full-duplex interaction into User State Detection, Backchannel Selection, and Barge-in Detection, reducing online response latency by 50% in Alibaba customer service."
  - q: "Why are modular turn-taking models still relevant alongside end-to-end speech LLMs in 2026?"
    a: "End-to-end dual-stream models (like Moshi or Freeze-Omni) require scarce full-duplex speech corpora and can struggle with clean separation of thinking vs. speaking. Recent 2025–2026 architectures—including pluggable multimodal turn detectors (e.g., Easy Turn, FireRedChat) and brain-cerebellum dual-system voice agents—combine end-to-end synthesis with explicit turn-taking state control."
  - q: "How do Duplex Conversation (2022), SPECTRA (2023), SpokenWOZ (2023), OpenOmni (2025), and OmniCharacter (2025) connect?"
    a: "They trace a four-year progression from Alibaba's conversational AI team: modular full-duplex turn control in production (Duplex Conversation), explicit speech-text pre-training alignment (SPECTRA), realistic 249-hour spoken dialogue benchmarking (SpokenWOZ), zero-shot omnimodal emotional speech LLMs (OpenOmni), and speech-language personality interaction (OmniCharacter)."
bibtex: |
  @inproceedings{lin2022duplex,
    title={Duplex Conversation: Towards Human-like Interaction in Spoken Dialogue Systems},
    author={Lin, Ting-En and Wu, Yuchuan and Huang, Fei and Si, Luo and Sun, Jian and Li, Yongbin},
    booktitle={Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining (KDD)},
    pages={3299--3308},
    year={2022},
    doi={10.1145/3534678.3539209},
    url={https://arxiv.org/abs/2205.15060}
  }
related_links:
  - title: "HarnessRL (ICLR 2027) — Co-Evolving Training Harness for Open-Ended RL"
    url: "/blog/harnessrl/"
    note: "Our recent work on open-ended reinforcement learning with co-evolving sampling, guidance, and rubrics."
  - title: "P-GenRM (ICLR 2026 Oral, Top 1%) — Personalized Generative Reward Model"
    url: "/blog/p-genrm/"
    note: "Adaptive persona evaluation chains and collaborative test-time user-based scaling."
  - title: "Full Publications List (SPECTRA, SpokenWOZ, OpenOmni, OmniCharacter)"
    url: "/publications/"
    note: "Papers, code, Hugging Face weights, and one-click BibTeX."
---

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">May 2022</div>
    <div class="kpi-label">Duplex Conversation (KDD 2022) formalizes full-duplex turn-taking 2 years before speech LLMs</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">-50%</div>
    <div class="kpi-label">Production response latency reduction in Alibaba customer service online A/B tests</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">3 Primitives</div>
    <div class="kpi-label">User State Detection, Backchannel Selection &amp; Barge-in Detection still anchor 2026 voice agents</div>
  </div>
</div>

Between 2024 and 2026, real-time voice AI—GPT-4o Voice, Moshi, Mini-Omni, Freeze-Omni, Qwen-Omni, Seeduplex, and GPT-Live—made **full-duplex spoken dialogue** one of the hottest frontiers in multimodal AI.

Yet the core interaction problem did not start with neural audio codecs. Back in **May 2022**, two years before end-to-end speech LLMs took off, we deployed **Duplex Conversation** ([KDD 2022](https://arxiv.org/abs/2205.15060)) into large-scale telephone customer service. Looking back across four years of progress—from modular full-duplex control to native omnimodal models—reveals a striking continuity: **the architectures changed completely, but the interaction primitives stayed the same.**

<figure class="blog-figure">
  <img src="{{ '/images/blog/duplex/duplex_evolution.gif' | relative_url }}" alt="Animated 3-era timeline of full-duplex spoken dialogue from 2022 Duplex Conversation to 2026 omnimodal voice agents">
  <figcaption><strong>Visual Timeline (Animated):</strong> Four years of full-duplex spoken dialogue—from modular turn-taking (2022) through speech-text alignment &amp; benchmarks (2023) to end-to-end omnimodal LLMs and dual-system voice agents (2024–2026).</figcaption>
</figure>

---

## 1. Why Half-Duplex Feels Robotic: Simplex, Half-Duplex, and Full-Duplex

Borrowing directly from telecommunications, spoken dialogue systems fall into three communication regimes—visualized below on dual-channel waveforms from our KDD 2022 paper:

<figure class="blog-figure">
  <div class="figure-triple">
    <div><img src="{{ '/images/blog/duplex/example_1.png' | relative_url }}" alt="Simplex one-way communication waveform"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(a) Simplex:</strong> One-way broadcast only.</p></div>
    <div><img src="{{ '/images/blog/duplex/example_2.png' | relative_url }}" alt="Half-duplex walkie-talkie turn-based waveform"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(b) Half-Duplex:</strong> Walkie-talkie turn wait.</p></div>
    <div><img src="{{ '/images/blog/duplex/example_3.png' | relative_url }}" alt="Full-duplex simultaneous bidirectional waveform with barge-in, user state, and backchannel"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(c) Full-Duplex:</strong> Simultaneous listening &amp; speaking.</p></div>
  </div>
  <figcaption><strong>Figure 1 (Lin et al., KDD 2022):</strong> Notice Panel (c): real human conversation overlaps constantly. Smooth full-duplex interaction requires simultaneously handling <em>Barge-in Detection</em>, <em>User State Detection</em>, and <em>Backchanneling</em> on overlapping audio streams.</figcaption>
</figure>

Traditional voice assistants were **half-duplex**: wait for a fixed silence timer (e.g., 1.5–3s VAD timeout), run ASR &rarr; NLU &rarr; TTS, speak, and ignore or naively abort on any background noise. Cut the silence threshold too short and the bot interrupts hesitant speakers; make it too long and latency feels painfully sluggish.

---

## 2. The 2022 Three-Subtask Decomposition (Duplex Conversation, KDD 2022)

In **Duplex Conversation**, we formalized smooth human-like turn-taking into **three coupled subtasks** operating over both acoustic and textual streams. Click through the interactive state machine below to see how each real-time decision works at the 800ms VAD boundary:

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Interactive Turn-Taking State Machine</div>
      <div class="widget-title">How Full-Duplex Decisions Work at an 800ms Silence Boundary</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">Turn-Switch</button>
      <button class="w-btn" type="button" data-w-tab="keep">Turn-Keep</button>
      <button class="w-btn" type="button" data-w-tab="hesitate">Hesitation + Backchannel</button>
      <button class="w-btn" type="button" data-w-tab="bargein">Semantic Barge-In</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>Signal at 800ms Pause</h4><p>Acoustic pitch falls and semantic utterance is complete (e.g., <em>"Can you check my refund status?"</em>).</p></div>
      <div class="w-box"><h4>System Action</h4><p><strong>Immediate End-of-Turn.</strong> Dispatches to dialogue engine right away—avoiding a 3000ms silence wait and cutting perceived latency by <strong>50%</strong>.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>Signal at 800ms Pause</h4><p>User pauses mid-thought while searching for an order number or thinking (incomplete syntax + level prosody).</p></div>
      <div class="w-box"><h4>System Action</h4><p><strong>Hold Floor Silently (Keep).</strong> Concatenates incoming speech chunks until user completes or hits 3000ms fallback timeout—no premature bot cut-ins.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitate">
    <div class="w-grid-2">
      <div class="w-box"><h4>Signal at 800ms Pause</h4><p>User stalls with hesitation markers (<em>"um… let me see…"</em>) and needs subtle confirmation the agent is still listening.</p></div>
      <div class="w-box"><h4>System Action</h4><p><strong>Backchannel Selection.</strong> Plays a lightweight cue (<em>"uh-huh"</em>, <em>"take your time"</em>) without seizing the floor, guiding the user to finish naturally.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>Signal While Agent Speaks</h4><p>Incoming audio triggers VAD during TTS playback. Pure energy/length rules fail constantly on coughs, TV noise, or polite <em>"okay"</em> nods.</p></div>
      <div class="w-box"><h4>System Action</h4><p><strong>Multimodal Barge-In Classifier.</strong> Jointly inspects acoustics + partial ASR semantics to stop TTS instantly on real interruptions while rejecting noise.</p></div>
    </div>
  </div>
</div>

<figure class="blog-figure">
  <div class="figure-triple">
    <div><img src="{{ '/images/blog/duplex/ability_2.png' | relative_url }}" alt="Human-like backchannel response example"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>Backchanneling</strong> while listening</p></div>
    <div><img src="{{ '/images/blog/duplex/ability_6.png' | relative_url }}" alt="Detecting hesitant user and guiding completion"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>Hesitation guidance</strong> without cut-in</p></div>
    <div><img src="{{ '/images/blog/duplex/ability_4.png' | relative_url }}" alt="Semantic barge-in handling rejecting noise"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>Semantic barge-in</strong> rejecting noise</p></div>
  </div>
  <figcaption><strong>Figure 2:</strong> Three production interaction behaviors enabled by Duplex Conversation (KDD 2022).</figcaption>
</figure>

To make these classifiers robust under real telephone noise without massive manual annotation, we introduced **semi-supervised learning with multimodal Mixup augmentation** across paired audio and text encoders (Figure 3):

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="Analysis showing why naive rule-based barge-in thresholds fail">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="Semi-supervised multimodal classifier with cross-modal Mixup data augmentation">
  </div>
  <figcaption><strong>Figure 3:</strong> Left: rule-based barge-in heuristics leave an irreducible false-interruption gap. Right: our multimodal semi-supervised classifier fuses acoustic + text features with Mixup augmentation and unlabeled pseudo-labeling.</figcaption>
</figure>

---

## 3. Bridging the Gap (2023): Speech-Text Pre-Training & Real Spoken Benchmarks

Two bottlenecks became clear right after deploying cascaded full-duplex systems in 2022:
1. **ASR strips away prosody:** Text transcripts lose hesitation cadence, pitch contours, and emotional cues. In **SPECTRA** ([ACL 2023](https://arxiv.org/abs/2305.11579)), we built the first speech-text dialogue pre-training model with **explicit temporal cross-modal alignment**, letting language models attend directly to acoustic timing.
2. **Written dialogue benchmarks don't reflect real speech:** Standard datasets like MultiWOZ lacked real human disfluencies, pauses, and cross-turn speech dynamics. In **SpokenWOZ** ([NeurIPS 2023 Datasets & Benchmarks](https://arxiv.org/abs/2305.13040)), we released **249 hours (5.7k dialogues)** of real human-to-human spoken task-oriented conversations.

---

## 4. The Native Full-Duplex & Omnimodal Era (2024–2026)

From 2024 onward, neural audio tokenizers and multimodal LLMs unlocked **native speech-to-speech full-duplex models**—simultaneously ingesting user audio tokens while streaming assistant audio tokens:

- **2024 Native Dual-Stream Wave:** *Moshi* (Kyutai) popularized parallel inner-monologue + dual audio streams; *Mini-Omni* and *Freeze-Omni* showed how to graft speech I/O onto frozen text LLMs without forgetting reasoning ability.
- **2025 Omnimodal & Emotional Character Wave:** Our work **OpenOmni** ([NeurIPS 2025](https://arxiv.org/abs/2501.04561)) pivoted LLMs for zero-shot cross-lingual omnimodal alignment with real-time self-aware emotional speech synthesis, while **OmniCharacter** ([ACL 2025](https://arxiv.org/abs/2505.20277)) unified speech prosody and language personality for immersive role-playing agents—alongside *Qwen2.5/3-Omni*, *Gemini Live*, and *FireRedChat*.
- **2026 Convergence — Modular Turn Control Returns!** Interestingly, pure end-to-end speech models still struggle with background-noise false barge-ins, controllable turn-taking, and combining fast audio reflexes with slow System-2 reasoning. As a result, 2026 research—such as lightweight pluggable multimodal turn detectors (*Easy Turn*, ICASSP 2026), *PersonaPlex*, *Seeduplex*, and *GPT-Live*—has converged back toward **explicit multimodal turn-state control paired with end-to-end synthesis**.

### Architectural Comparison Across Four Years (2022–2026)

<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>Era &amp; Paradigm</th>
      <th>Representative Works</th>
      <th>How Turn-Taking &amp; Barge-In Work</th>
      <th>Key Strength / Trade-off</th>
    </tr>
  </thead>
  <tbody>
    <tr class="highlight-row">
      <td><strong>2022 · Modular Industrial Full-Duplex</strong></td>
      <td><strong>Duplex Conversation (KDD 2022)</strong></td>
      <td>Explicit 3-subtask multimodal classifiers (User State + Backchannel + Barge-in) over audio + ASR text</td>
      <td>Production-hardened (-50% latency), controllable &amp; noise-robust; relies on cascaded ASR/TTS</td>
    </tr>
    <tr>
      <td><strong>2023 · Speech-Text Bridge</strong></td>
      <td><strong>SPECTRA (ACL 2023)</strong>, <strong>SpokenWOZ (NeurIPS 2023)</strong></td>
      <td>Explicit temporal speech-text pre-training + 249h real spoken dialogue benchmark</td>
      <td>Preserves prosody lost in ASR and standardizes spoken agent evaluation</td>
    </tr>
    <tr>
      <td><strong>2024–2025 · End-to-End Speech &amp; Omni LLMs</strong></td>
      <td>Moshi, Mini-Omni, Freeze-Omni, <strong>OpenOmni (NeurIPS 2025)</strong>, <strong>OmniCharacter (ACL 2025)</strong></td>
      <td>Parallel/interleaved audio-text token streams with implicit turn modeling &amp; emotional synthesis</td>
      <td>Ultra-low latency &amp; rich emotion/prosody; scarce full-duplex training corpora</td>
    </tr>
    <tr>
      <td><strong>2026 · Dual-System &amp; Pluggable Duplex</strong></td>
      <td>Easy Turn (ICASSP'26), PersonaPlex, Seeduplex, GPT-Live</td>
      <td>Fast audio-text turn-taking controller ("cerebellum") + deep reasoning / omni backbone ("brain")</td>
      <td>Combines explicit turn-state reliability from 2022 with native speech fluidity from 2025</td>
    </tr>
  </tbody>
</table>
</div>

---

## 5. Closing Reflection

My own day-to-day research has since shifted toward **open-ended RL and generative reward modeling** ([P-GenRM](/blog/p-genrm/), [HarnessRL](/blog/harnessrl/), and subjective alignment for Qwen-Character). Even so, it is rewarding to see how cleanly the three turn-taking primitives we formalized for telephone agents in 2022—**user state detection, backchanneling, and semantic barge-in**—still define what makes a 2026 voice agent feel genuinely alive.
