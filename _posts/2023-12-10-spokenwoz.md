---
layout: post
featured: false
title: "SpokenWOZ and the challenge of correcting one digit over the phone"
seo_title: "SpokenWOZ · Tracking corrections in spoken dialogue"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2023-12-10 09:00:00 +0800
permalink: /blog/spokenwoz/
lang: en
lang_label: "English"
venue: "NeurIPS 2023"
read_time: "5 min read"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "Dual-channel watercolor speech waveforms aligned across a precision acoustic timeline grid with subtle slate-blue and terracotta cadence markers"
description: "In 5,700 recorded calls, SpokenWOZ tests how assistants track details as people pause, repeat information and correct themselves."
keywords: ["SpokenWOZ", "Spoken Task-Oriented Dialogue", "Speech-Text Benchmark", "Dialogue State Tracking", "Cross-Turn Slot", "WavLM", "NeurIPS 2023", "Ting-En Lin"]
tags: ["Spoken Dialogue", "Speech-Text Benchmark", "Dialogue State Tracking", "NeurIPS 2023"]
publication: spokenwoz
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
  - q: "Does 25.65% mean the assistant completed a quarter of the calls?"
    a: "It is the percentage of turns when every detail on file is correct. The SUCCESS metric checks whether the assistant completed the task over the whole call."
  - q: "What information can a caller give in several parts?"
    a: "SpokenWOZ tracks five such profile fields, including names, ID numbers, phone numbers, email addresses and license plates."
related_links:
- title: SPECTRA
  url: /blog/spectra/
  note: "How can we find the exact moment a caller said a particular word?"
- title: Duplex Conversation
  url: /blog/duplex-conversation/
  note: "A caller pauses halfway through an order number. When should the assistant wait?"
---

A caller gives an ID number in groups of four. Partway through, the agent reads the latest group back.

> **Agent** “Seven five two five?”

> **Caller** “Sorry, seven five two **four**. Then nine nine zero three.”

The agent has to **replace** one digit, then **append** four more. If a system simply writes down every digit it hears, it will also copy the agent’s question into the ID.

Here is the exchange in Table 4 of the **SpokenWOZ** paper, shortened to show how the record changes.

| What the caller or agent says | ID on file so far |
|---|---|
| Caller gives the first four digits | `5258` |
| Agent repeats them to confirm | `5258` |
| Caller adds `5763`, then `7525` | `5258 5763 7525` |
| Caller corrects that last group | `5258 5763 7524` |
| Caller adds `9903` | `5258 5763 7524 9903` |

There’s a second problem in the very first row. The recording contains the **8**, but the speech recognizer missed it. The agent’s read-back gives us another chance to recover it, provided we can recognize a confirmation when we hear one.

## Why record phone calls instead of reading a script?

A common way to create a spoken benchmark is to have people read an existing written conversation aloud. The recording sounds human, but the writer may have supplied the whole ID in a single line. The model never gets to practice the most consequential part of our call.

We asked people to carry out tasks together over the phone. The result was **5,700 conversations, 249 hours of audio, and 203,074 turns** across eight domains. Annotators transcribed the agent side and kept the caller's automatic transcript, including its recognition errors. That choice preserves exactly the missing digit a deployed assistant might encounter.

<figure class="blog-figure">
  <img width="2577" height="990" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/construction.webp' | relative_url }}" alt="Two-stage construction and quality-control pipeline of SpokenWOZ covering audio phone call collection and dialogue annotation">
  <figcaption><strong>Fig. 1</strong>　Annotators preserve recognition errors in the caller’s transcript and separately record the intended booking details.</figcaption>
</figure>

The booking record as it stands at each turn is the *dialogue state*. Each field is called a *slot*. An ID number is one of five profile fields we mark as likely to arrive in installments. Other fields require inference. When someone books for “me, my parents and my grandparents,” the assistant has to fill in a party size of five.

## Can the recording help fill in a missing digit?

We tried two ways of giving a text model called SPACE access to speech features from WavLM. The first appends the audio representations to the text. The second uses annotated timing to align each word with its piece of audio, then adds the two representations at the corresponding position.

<figure class="blog-figure">
  <img width="2578" height="993" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/architecture.webp' | relative_url }}" alt="Architecture of SPACE+WavLM align combining SPACE text embeddings with word-aligned WavLM speech embeddings">
  <figcaption><strong>Fig. 2</strong>　The aligned model adds audio features to the corresponding word representations. Each word can draw on its own portion of the recording.</figcaption>
</figure>

This can help when a word is transcribed incorrectly. With the missing **8**, there may be no word left in the transcript to attach the audio to. That puts a limit on what word-level alignment alone can do.

## A score that one bad digit can erase

Joint goal accuracy (JGA) counts a turn as correct only if **every field** matches the reference record at that point. A system that leaves `7525` in place after the correction gets no credit for the turn, even if it has every other detail right.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Results</div>
      <div class="widget-title">Did the assistant record the details and complete the task?</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">All details correct</button>
      <button class="w-btn" type="button" data-w-tab="policy">Given the correct record</button>
      <button class="w-btn" type="button" data-w-tab="e2e">Keeps its own record</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="dst">
    <p>Joint goal accuracy on all slots (Table 7).</p>
    <div class="bar-row"><div class="bar-meta"><span>Aligned SPACE + WavLM</span><strong>25.65%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:25.65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM, concatenated</span><strong>24.09%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:24.09%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>22.73%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:22.73%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="policy">
    <p>SUCCESS with the reference state and database results (Table 8).</p>
    <div class="bar-row"><div class="bar-meta"><span>Aligned SPACE + WavLM</span><strong>59.20%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:59.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>57.60%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:57.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (2023)</span><strong>39.50%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:39.50%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="e2e">
    <p>SUCCESS with predicted state and database results (Table 8).</p>
    <div class="bar-row"><div class="bar-meta"><span>Aligned SPACE + WavLM</span><strong>52.10%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:52.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>50.60%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:50.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (2023)</span><strong>13.80%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:13.80%"></div></div></div>
  </div>
</div>

The aligned model reached **25.65%** JGA, up from 24.09% with simple concatenation and 22.73% with text alone. Drop the cross-turn fields from scoring and the same aligned model reaches 28.15%. That last increase comes entirely from changing what we count.

<figure class="blog-figure">
  <img width="2542" height="1875" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/acc.webp' | relative_url }}" alt="MAMS Accuracy bar chart comparing SPACE, SPACE+WavLM, and SPACE+WavLM align across Normal, Reasoning, ASR Sensitive, and Cross Turn slots">
  <figcaption><strong>Fig. 3</strong>　MAMS scores each field separately, then averages within a category. It exposes errors in names and numbers that a single turn-level score cannot locate.</figcaption>
</figure>

A failed booking can have two causes. The assistant may have misunderstood the details, or it may have had the right details and still failed to act. In our 2023 zero-shot ChatGPT experiment, supplying the correct state and database results gave a task success rate of 39.5%. When the model had to track the state and use its own lookup results, success fell to 13.8%. That gap points to a problem upstream of the final reply.

One improvement I’d test is to keep a link from each edit back to the caller’s words. If the third group is still uncertain, the assistant can ask “Did you say 7524?” That saves the caller from repeating all sixteen digits.

Explore the full NeurIPS 2023 paper on [arXiv:2305.13040](https://arxiv.org/abs/2305.13040) or access the SpokenWOZ dataset, code, and leaderboard at [spokenwoz.github.io](https://spokenwoz.github.io/).
