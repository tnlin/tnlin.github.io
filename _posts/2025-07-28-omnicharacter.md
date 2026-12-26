---
layout: post
featured: false
category_key: speech
category_label: "Spoken & Multimodal"
title: "OmniCharacter: Immersive Role-Playing Agents with Seamless Speech-Language Interaction"
seo_title: "OmniCharacter (ACL 2025): Immersive Speech-Language Role-Playing Agents with 289ms Latency"
subtitle: "Text-only role-playing agents mimic what a character says while erasing how they sound. OmniCharacter unifies speech-language understanding with a Role Speech Decoder and the 10K-dialogue OmniCharacter-10K corpus — delivering character-faithful voice and personality at 289ms latency."
card_summary: "Unifies speech-language personality modeling with a Role Speech Decoder and OmniCharacter-10K (20 roles, 10,072 multi-turn dialogues, 375h audio), topping CharacterEval at 3.221 with 289ms voice latency."
date: 2025-07-28 09:00:00 +0800
permalink: /blog/omnicharacter/
lang: en
lang_label: "English"
venue: "ACL 2025"
read_time: "6 min read"
math: true
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "Twin sculpted theatrical masks expressing contrasting emotions connected by interwoven vocal waveforms and harmonic arcs"
description: "Research blog on OmniCharacter (ACL 2025): speech-language collaborative role-playing agents with a Role Speech Decoder (SpeechLLM + OT-CFM + HiFi-GAN) and the OmniCharacter-10K dataset at 289ms latency."
keywords: ["OmniCharacter", "Role-Playing Agents", "Speech-Language Model", "Character AI", "Voice Persona", "CharacterEval", "ACL 2025", "Ting-En Lin"]
tags: ["Role-Playing Agent", "Speech-Language", "Character AI", "ACL 2025"]
paper_title: "OmniCharacter: Towards Immersive Role-Playing Agents with Seamless Speech-Language Personality Interaction"
paper_url: "https://arxiv.org/abs/2505.20277"
hf_url: "https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/omnicharacter/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/omnicharacter/"
  - lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
  - lang: "x-default"
    url: "/blog/omnicharacter/"
faqs:
  - q: "Why aren't text-only role-playing agents or generic speech LLMs enough for immersive character interaction?"
    a: "Text-only RPAs lose vocal paralinguistic cues like timbre, pauses, and commanding or gentle inflection, while generic speech models such as LLaMA-Omni speak in a single fixed assistant voice that breaks character identity."
  - q: "How does OmniCharacter generate character-faithful speech without hallucinating or repeating tokens?"
    a: "Instead of asking the main 7B LLM to emit both text and speech tokens directly, OmniCharacter decouples them: a Speech-Language Collaborative LLM (Qwen2.5-7B-Instruct) models multimodal context, and a Role Speech Decoder projects its hidden representations into a lightweight SpeechLLM (Qwen2.5-0.5B-Instruct) to predict 16K discrete speech tokens, followed by character-conditioned OT-CFM Mel synthesis and HiFi-GAN."
  - q: "How fast and immersive is OmniCharacter compared to GPT-4o and LLaMA-Omni?"
    a: "OmniCharacter responds in 289ms — faster than GPT-4o (320ms) while synthesizing 20 distinct character voices. In five-expert human evaluation on OmniCharacter-10K, it achieves 8.52/10 in immersion and 6.23/10 in emotional expression versus LLaMA-Omni's 4.68 and 3.44."
  - q: "Does training jointly with speech hurt or help text-based role-playing?"
    a: "It helps. On CharacterEval (evaluating unseen characters in text), OmniCharacter reaches 3.221 overall (and 3.26 in human evaluation), outperforming both its text-only ablation (3.206 / 3.11), GPT-4 (3.006), MiniMax (3.134), and BC-NPC-Turbo (3.169)."
bibtex: |
  @inproceedings{zhang2025omnicharacter,
    title={OmniCharacter: Towards Immersive Role-Playing Agents with Seamless Speech-Language Personality Interaction},
    author={Zhang, Haonan and Luo, Run and Liu, Xiong and Wu, Yuchuan and Lin, Ting-En and Zeng, Pengpeng and Qu, Qiang and Fang, Feiteng and Yang, Min and Gao, Lianli and Song, Jingkuan and Huang, Fei and Li, Yongbin},
    booktitle={Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2025},
    url={https://arxiv.org/abs/2505.20277}
  }
related_links:
  - title: "OpenOmni (NeurIPS 2025)"
    url: "/blog/openomni/"
    note: "Text-pivoted omnimodal backbone that initializes OmniCharacter's speech-language alignment."
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam/"
    note: "Calibrating reward models for subjective ambiguity in multi-turn role-playing."
  - title: "Duplex Conversation (KDD 2022)"
    url: "/blog/duplex-conversation/"
    note: "Human-like turn-taking, backchannels, and barge-in in spoken dialogue systems."
---

Role-Playing Agents (RPAs) have made LLM characters surprisingly articulate in chat boxes, yet something unmistakable vanishes the moment conversation stays trapped in text. When a stressed companion asks for a break, Zhongli answers with a measured pause and calm gravity, whereas the Raiden Shogun responds with razor-sharp command. Written stage directions like `(serious)` or `(pause)` merely gesture at what a listener feels instantly through **timbre, cadence, and vocal emotion**.

In **OmniCharacter** (ACL 2025), we move RPAs beyond silent text into **seamless speech-language personality interaction**. By coupling a multimodal collaborative LLM with a dedicated **Role Speech Decoder** and releasing **OmniCharacter-10K** (20 distinct characters, 10,072 multi-turn dialogues, 135K audio responses), OmniCharacter preserves both textual personality and distinct vocal identity at **289ms** response latency — faster than GPT-4o (`320ms`) while surpassing specialized text RPAs and general speech LLMs alike.

---

## Why vocal persona belongs inside the dialogue loop

Piping a text RPA into an off-the-shelf TTS system introduces awkward latency and drops conversational prosody, while existing speech LLMs like SpeechGPT or LLaMA-Omni default to a single generic voice regardless of who is speaking.

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/intro.png' | relative_url }}" alt="Comparison between text-based role-playing agents and OmniCharacter showing distinct vocal personas for Zhongli, Kazuha, and Raiden Shogun">
  <figcaption><strong>Figure 1:</strong> (a) Text-based RPAs struggle to convey vocal style, pauses, and emotion explicitly. (b) OmniCharacter integrates vocal persona directly into interactive dialogue across distinct character voices.</figcaption>
</figure>

Instead of treating speech as an afterthought, OmniCharacter redefines dialogue context $$U_n = [X_1, Y_1, \dots, X_n]$$ so every user turn $$X_i$$ seamlessly accepts **audio-only** ($$X_i^{S}$$), **text-only** ($$X_i^{T}$$), or **audio-text** ($$X_i^{S+T}$$) input, while the agent returns semantically aligned text ($$Y_n^{T}$$) and character-voiced speech ($$Y_n^{S}$$).

---

## Speech-language collaboration and the Role Speech Decoder

OmniCharacter initializes its core alignment weights from **OpenOmni** and splits modeling cleanly into two collaborative stages so semantic reasoning and vocal acoustics never fight for capacity:

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/framework.png' | relative_url }}" alt="Architecture of OmniCharacter showing the Speech-Language Collaborative Model and the two-part Role Speech Decoder">
  <figcaption><strong>Figure 2:</strong> OmniCharacter architecture. Bottom: Whisper-large-v3, frame-grouping adaptor, and Qwen2.5-7B-Instruct align role profiles, context, and speech queries. Top: the Role Speech Decoder pairs a 0.5B SpeechLLM with condition-injected OT-CFM and HiFi-GAN.</figcaption>
</figure>

1. **Speech-Language Collaborative Model:** A **Whisper-large-v3** encoder transforms turn-$n$ speech $$X_n^{S}$$ into frame features $$M_n^{S}$$. To remove temporal redundancy, a speech adaptor groups every $k$ consecutive frames into compact vectors $$Z_{n,i}^{S}$$ and projects them via $$\tau$$ into the embedding space of **Qwen2.5-7B-Instruct**:
   $$Z_{n,i}^{S} = M_{n, k \cdot i}^{S} \oplus M_{n, k \cdot i + 1}^{S} \oplus \dots \oplus M_{n, k \cdot i + k - 1}^{S}, \qquad E_n^{S} = \tau(Z_n^{S})$$
   Concatenated with role profile $P$, dialogue history $$U_n$$, and any text query $$X_n^{T}$$, the LLM trains autoregressively on text responses ($$\mathcal{L}_{\text{language}}$$).
2. **Role-Context Guided Speech Token Prediction:** Asking the main 7B LLM to directly emit both text tokens $$O^{T}$$ and discrete speech tokens $$O^{S}$$ destabilizes training and triggers repetitive audio hallucinations. Instead, OmniCharacter routes the LLM's rich hidden context representations $H$ through a linear projection $\phi$ into a lightweight **SpeechLLM** (**Qwen2.5-0.5B-Instruct**) that predicts 16K-vocabulary GLM-4-Voice speech tokens autoregressively:
   $$O_m^{S} \sim \text{SpeechLLM}\!\left(O_m^{S} \mid O_{1:m-1}^{S}, \phi(H)\right)$$
3. **Role-Aware Speech Synthesis:** An **Optimal-Transport Conditional Flow Matching (OT-CFM)** decoder transforms an initial Mel spectrogram $$p_0$$ conditioned on dialogue context $H$, character speaker embedding $v$, and predicted speech tokens $$O^{S}$$ into a persona-faithful Mel spectrogram, which **HiFi-GAN** converts into continuous waveform $$Y_n^{S}$$:
   $$Y_n^{S} = \text{HiFi-GAN}\!\left(\text{OT-CFM}(p_0 \mid H, v, O^{S})\right)$$

Two-stage training (3 epochs on 8 × A100 GPUs) first tunes the adaptor and 7B LLM under $$\mathcal{L}_{\text{language}}$$, then tunes only the linear projection and 0.5B SpeechLLM under $$\mathcal{L}_{\text{speech}}$$ while reusing pretrained GLM-4-Voice synthesis weights.

---

## Building OmniCharacter-10K

To ground speech-language role-playing in richly contextualized multi-turn audio, we constructed **OmniCharacter-10K** across **20 distinctive characters** (10 Chinese and 10 English from *Genshin Impact*), spanning **10,072 dialogues** (`9,672` train / `400` test, averaging `15` turns per conversation with `>80%` exceeding 10 turns) and **375.14 hours of speech** (`135K` audio responses).

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/data.png' | relative_url }}" alt="OmniCharacter-10K four-step data construction pipeline and dataset statistics">
  <figcaption><strong>Figure 3:</strong> OmniCharacter-10K construction pipeline: (1) LLM-expanded and human-verified character profiles, (2) dual-LLM dynamic multi-turn dialogue simulation, (3) multi-speaker VITS (trained on 40K voice-actor clips) and CosyVoice synthesis, and (4) strict text and audio verification.</figcaption>
</figure>

Every sample passes strict quality gates: dialogues must follow clean `ABAB` turns longer than three rounds with generic assistant clichés removed, while synthesized audio is automatically rejected if **Whisper-large-v3** WER exceeds `10` or **WavLLM** timbre cosine similarity to reference voice clips drops below `0.8`.

---

## Role-playing benchmarks, expert voice ratings, and latency

We evaluate OmniCharacter across unseen-character text benchmarks (**CharacterEval**, **SocialBench**), speech-language instruction following (**OmniCharacter-10K** S2TIF/S2SIF), five-expert voice quality ratings, general ASR/TTS generalization, and end-to-end speech latency.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Benchmark Explorer</div>
      <div class="widget-title">OmniCharacter Across Role-Play, Speech Instruction Following, Human Voice Eval &amp; Latency</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="ceval">CharacterEval (Unseen Roles)</button>
      <button class="w-btn" type="button" data-w-tab="speechif">OmniCharacter-10K S2TIF/S2SIF</button>
      <button class="w-btn" type="button" data-w-tab="human">Expert Voice Eval (1–10)</button>
      <button class="w-btn" type="button" data-w-tab="social">SocialBench &amp; Latency</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="ceval">
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter (7B)</strong> — Consistency 2.941 · Conv 3.516 · Attr 3.206 · Human Eval <strong>3.26</strong></span><strong>3.221</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter w/o audio — Consistency 2.928 · Conv 3.522 · Attr 3.168 · Human Eval 3.11</span><strong>3.206</strong></div><div class="bar-track"><div class="bar-val sage" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BC-NPC-Turbo (Proprietary RPA) — Consistency 2.764 · Conv 3.798 · Attr 2.946</span><strong>3.169</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-Instruct† (Text SFT) / MiniMax — 3.138 / 3.134</span><strong>3.138 / 3.134</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InternLM-20B / Baichuan2-13B — 3.123 / 3.116</span><strong>3.123 / 3.116</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GPT-4 / Qwen2.5-7B-Instruct (Base) — Human Eval Base 2.99</span><strong>3.006 / 2.804</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="speechif">
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter</strong> — S2TIF Content <strong>3.89</strong> · Style <strong>4.18</strong> (1–5 GPT-4o)</span><strong>4.04 S2TIF Avg</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter</strong> — S2SIF Content <strong>2.64</strong> · Style <strong>2.55</strong> (1–5 GPT-4o)</span><strong>2.60 S2SIF Avg</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni — S2TIF Content 2.46 · Style 2.71 · S2SIF 2.26 / 2.38</span><strong>2.59 / 2.32</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT — S2TIF Content 1.25 · Style 1.28 · S2SIF 1.79 / 1.85</span><strong>1.27 / 1.82</strong></div><div class="bar-track"><div class="bar-val muted" style="width:36%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="human">
    <div class="bar-row"><div class="bar-meta"><span><strong>Immersion</strong> — OmniCharacter <strong>8.52</strong> vs. LLaMA-Omni 4.68 vs. SpeechGPT 3.64</span><strong>8.52 / 10 (+3.84)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Fluency &amp; Clarity</strong> — OmniCharacter <strong>7.97 / 7.88</strong> vs. LLaMA-Omni 6.88 / 6.69</span><strong>7.97 / 7.88</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Voice Consistency</strong> — OmniCharacter <strong>6.84</strong> vs. LLaMA-Omni 4.27 vs. SpeechGPT 3.86</span><strong>6.84 / 10 (+2.57)</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Emotional Expression</strong> — OmniCharacter <strong>6.23</strong> vs. LLaMA-Omni 3.44 vs. SpeechGPT 3.75</span><strong>6.23 / 10 (+2.79)</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Appropriateness</strong> — OmniCharacter <strong>5.63</strong> vs. LLaMA-Omni 4.78 vs. SpeechGPT 4.23</span><strong>5.63 / 10 (+0.85)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="social">
    <div class="bar-row"><div class="bar-meta"><span><strong>SocialBench (7B class): OmniCharacter</strong> — Situation <strong>58.03</strong> · Long Memory <strong>57.86</strong> · Style <strong>70.93</strong></span><strong>58.53 Avg</strong></div><div class="bar-track"><div class="bar-val warm" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SocialBench: Qwen-7B-Chat / LLaMA-2-70B-Chat / Mistral-7B</span><strong>56.93 / 48.83 / 41.96</strong></div><div class="bar-track"><div class="bar-val muted" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Speech Latency: OmniCharacter</strong> — 20 distinct character voices (faster than GPT-4o)</span><strong>289 ms</strong></div><div class="bar-track"><div class="bar-val sage" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Speech Latency: GPT-4o / LLaMA-Omni (single generic female voice)</span><strong>320 ms / 226 ms</strong></div><div class="bar-track"><div class="bar-val muted" style="width:80%"></div></div></div>
  </div>
</div>

---

## Audio sharpens character fidelity, even in pure text

Beyond giving characters distinct voices, OmniCharacter surfaces three useful takeaways for multimodal interactive agents:

- **Audio supervision strengthens textual role-playing.** Even when tested purely in text on unseen CharacterEval roles, full OmniCharacter (`3.221` automated / `3.26` human) edges past its own `w/o audio` ablation (`3.206` / `3.11`) and outperforms larger models like `InternLM-20B` (`3.123`) and `GPT-4` (`3.006`).
- **Decoupled speech token prediction prevents multimodal drift.** Conditioning a lightweight `0.5B` SpeechLLM on projected hidden states from the `7B` backbone avoids duplicate speech tokens while keeping general ASR solid (`4.23` WER on LibriSpeech test-other, slightly better than `Whisper-large-v3` at `4.53` and `Qwen2-Audio` at `4.50`).
- **Distinct vocal personas need not break real-time latency.** Injecting discriminative character speaker embeddings into OT-CFM + HiFi-GAN delivers `8.52/10` immersion across 20 roles at `289ms` — clearing the real-time threshold ahead of `GPT-4o` (`320ms`).

Read the full ACL 2025 paper on [arXiv:2505.20277](https://arxiv.org/abs/2505.20277) or explore the **OmniCharacter-10K** dataset on [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter).
