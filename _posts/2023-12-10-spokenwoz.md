---
layout: post
featured: false
category_key: speech
category_label: "Spoken & Multimodal"
title: "SpokenWOZ and the trouble with taking a booking by phone"
seo_title: "SpokenWOZ (NeurIPS 2023): Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue"
subtitle: "The caller says “five” twice. Sometimes it belongs in the booking twice. Sometimes the second “five” is just a confirmation."
card_summary: "The caller says “five” twice. Sometimes it belongs in the booking twice. Sometimes the second “five” is just a confirmation."
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2023-12-10 09:00:00 +0800
permalink: /blog/spokenwoz/
lang: en
lang_label: "English"
venue: "NeurIPS 2023"
read_time: "5 min read"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "Dual-channel watercolor speech waveforms aligned across a precision acoustic timeline grid with subtle slate-blue and terracotta cadence markers"
description: "SpokenWOZ tests spoken dialogue agents on 5,700 conversations. An ID split across turns shows why a missed digit can derail the entire booking."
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
  - q: "Is 25.65% the share of successful calls?"
    a: "It is the fraction of turns with the entire state correct. Task success is evaluated separately at the dialogue level."
  - q: "Which fields span turns?"
    a: "The profile domain tracks phone number, ID number, name, email address and license plate as cross-turn slots."
related_links:
- title: SPECTRA
  url: /blog/spectra/
  note: A line about traffic sounds like a complaint. Can a model tell when the speaker is announcing plans to leave?
- title: Duplex Conversation
  url: /blog/duplex-conversation/
  note: Two callers pause for 800 milliseconds. One wants an answer. The other is looking for a receipt. How should a voice assistant tell them apart?
---

You are taking a booking over the phone. The caller gives the first four digits of an ID. You read them back. The caller confirms, gives four more, pauses, and gives the last four. Then comes a correction.

Try keeping the record yourself. This is a shortened version of the example in Table 4 of **SpokenWOZ**.

| What you hear | What the record should contain |
|---|---|
| Caller gives the first block | `5258` |
| Agent repeats it for confirmation | `5258` |
| Caller adds the next block | `5258 5763` |
| Caller finishes | `5258 5763 7525` |
| Caller corrects the final digit | `5258 5763 7524` |

A tempting rule is to keep the latest number the caller mentioned. That would leave us with just the last block. Appending everything would duplicate the agent’s read-back. The right operation depends on what the speaker is doing with those digits.

The speech recognizer missed the **8** in the first block. It was there in the recording. Even with a perfect transcript, the assistant would still need to decide when to append digits, when to leave the record alone, and when to overwrite one digit twelve places in.

## What a perfect transcript would hide

A common way to create a spoken benchmark is to have people read an existing written conversation aloud. The recording sounds human, but the writer may have supplied the whole ID in a single line. The model never gets to practice the most consequential part of our call.

We asked people to carry out tasks together over the phone. The result was **5,700 conversations, 249 hours of audio, and 203,074 turns** across eight domains. Annotators transcribed the agent side and kept the caller's automatic transcript, including its recognition errors. That choice preserves exactly the missing digit a deployed assistant might encounter.

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/construction.png' | relative_url }}" alt="Two-stage construction and quality-control pipeline of SpokenWOZ covering audio phone call collection and dialogue annotation">
  <figcaption><strong>Fig. 1</strong>　Follow the two sides of a call through annotation. A caller's noisy transcript is an input. The annotated booking record supplies a separate target.</figcaption>
</figure>

The evolving booking record is called the *dialogue state*. Each field, such as a name or phone number, is a *slot*. We singled out five fields often supplied across turns. A different kind of field requires inference. Someone booking for themselves, both parents and both grandparents has given a party size of five without saying “five.”

## Where to put the sound

We tried two ways of giving a text model called SPACE access to speech features from WavLM. The first appends the audio representations to the text. The second uses annotated timing to align each word with its piece of audio, then adds the two representations at the corresponding position.

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/architecture.png' | relative_url }}" alt="Architecture of SPACE+WavLM align combining SPACE text embeddings with word-aligned WavLM speech embeddings">
  <figcaption><strong>Fig. 2</strong>　Focus on the caller's side. Aligning the two streams tells the model where to look for acoustic evidence when a word is uncertain.</figcaption>
</figure>

That gives the model a better chance to resolve a garbled word. A completely missing token is trickier. There may be no text position at which to attach its sound. The agent's read-back offers another clue, provided the model treats it as a confirmation.

## A score that one bad digit can erase

Joint goal accuracy (JGA) counts a turn as correct only when **every tracked field** agrees with the annotated state. If the date, train and destination are right but the last digit is wrong, the turn gets zero.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Read the results</div>
      <div class="widget-title">What happens when the state is supplied?</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">All fields</button>
      <button class="w-btn" type="button" data-w-tab="policy">Given state</button>
      <button class="w-btn" type="button" data-w-tab="e2e">Predicted state</button>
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
  <img src="{{ '/images/blog/spokenwoz/acc.png' | relative_url }}" alt="MAMS Accuracy bar chart comparing SPACE, SPACE+WavLM, and SPACE+WavLM align across Normal, Reasoning, ASR Sensitive, and Cross Turn slots">
  <figcaption><strong>Fig. 3</strong>　Compare the cross-turn fields with ordinary ones. This chart averages accuracy by field, excluding unmentioned values as defined in the paper. It asks a different question from all-or-nothing JGA.</figcaption>
</figure>

There is a useful debugging trick here. Give a response generator the correct state and database results, then make it rely on its own predictions. In the paper's 2023 zero-shot ChatGPT experiment, the task success rate dropped from 39.5% to 13.8%. The model version matters, but the diagnostic still works. It separates the ability to speak fluently about a booking from the ability to keep it straight.

For a future system I'd keep an edit history next to each field. If the last digit changes, the assistant should be able to play back the exact correction that justified the change. That would also tell us whether to ask for the whole ID again or just confirm one digit.

Explore the full NeurIPS 2023 paper on [arXiv:2305.13040](https://arxiv.org/abs/2305.13040) or access the SpokenWOZ dataset, code, and leaderboard at [spokenwoz.github.io](https://spokenwoz.github.io/).
