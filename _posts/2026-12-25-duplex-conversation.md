---
layout: post
featured: false
title: "When should a voice assistant wait for you to finish?"
seo_title: "Duplex Conversation · Knowing when to speak and when to listen"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2022-08-14 09:00:00 +0800
permalink: /blog/duplex-conversation/
redirect_from:
  - /blog/full-duplex-spoken-dialogue/
lang: en
lang_label: "English"
venue: "KDD 2022"
read_time: "6 min read"
math: false
cover: /images/blog/duplex/cover.jpg
cover_alt: "Dual-channel overlapping speech waveforms representing full-duplex spoken dialogue"
description: "A full-duplex phone assistant can listen while it speaks. We tested when to wait, when to acknowledge a caller and when to stop for a correction."
keywords: ["Duplex Conversation", "Full-Duplex Spoken Dialogue", "Turn-Taking", "Barge-In Detection", "Backchannel Selection", "User State Detection", "KDD 2022", "Ting-En Lin"]
tags: ["Spoken Dialogue", "Full-Duplex", "Turn-Taking", "Barge-In"]
publication: duplex-conversation
translations:
  - label: "English"
    lang: "en"
    url: "/blog/duplex-conversation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/duplex-conversation/"
  - lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
  - lang: "x-default"
    url: "/blog/duplex-conversation/"
faqs:
  - q: "Does saying “Sure” mean the assistant has finished the lookup?"
    a: "It lets the caller know the assistant is listening while the lookup is still ahead. We call that brief acknowledgment a backchannel."
  - q: "Can the assistant cut in while a caller is speaking?"
    a: "The caller can interrupt at any time. We designed the assistant to wait for a pause before responding."
related_links:
- title: SPECTRA
  url: /blog/spectra/
  note: "Why does it help a speech model to know exactly when a word was spoken?"
- title: SpokenWOZ
  url: /blog/spokenwoz/
  note: "When a caller says “7524” after “7525,” are they adding digits or correcting one?"
- title: OpenOmni
  url: /blog/openomni/
  note: "How does a voice assistant answer a question about a picture aloud?"
---

A caller says, “My order number is…” and pauses for 800 milliseconds. If the assistant jumps in with “Could I have your order number?”, it talks over the very digits it needs.

Now put the same 800 milliseconds after “Can you check my refund?” The caller is waiting for a reply.

**How long should the system wait?** A single silence threshold makes a poor rule for both calls. Set it too short and the assistant interrupts. Set it too long and people wonder whether anyone is listening.

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img width="2552" height="293" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_1.webp' | relative_url }}" alt="Simplex one-way communication">
    <img width="2553" height="370" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_2.webp' | relative_url }}" alt="Half-duplex walkie-talkie turn-taking">
    <img width="2556" height="423" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_3.webp' | relative_url }}" alt="Full-duplex simultaneous listening and speaking">
  </div>
  <figcaption><strong>Fig. 1</strong>　A half-duplex system alternates between speaking and listening. In full duplex, the assistant can hear the caller throughout its reply.</figcaption>
</figure>

A full-duplex assistant can keep listening even while it speaks. That lets it hear the caller starting to read the number. We also wanted it to learn when to leave enough room for the caller to start.

## Acknowledging a request before answering it

An agent can say “Sure” well before finding the refund details. We gave the system two separate decisions. Can it give that brief acknowledgment, called a *backchannel*? Has the caller finished the request so the main dialogue system can start answering?

Our phone system first checks the words and tone after 200 ms of silence. At 800 ms, it may take the turn, keep waiting or offer a short acknowledgment. Here is how that policy handles a refund call.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">On the phone</div>
      <div class="widget-title">A refund call, four ways the conversation can go</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">Complete request</button>
      <button class="w-btn" type="button" data-w-tab="keep">Before the digits</button>
      <button class="w-btn" type="button" data-w-tab="hesitation">Looking up the order</button>
      <button class="w-btn" type="button" data-w-tab="bargein">Correction</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>“Can you check my refund?” The caller has finished the question.</p></div>
      <div class="w-box"><h4>Assistant</h4><p>At 200 ms, decide to say “Sure.” At 800 ms, send the request to the main dialogue system.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>“My order number is…” The digits are still to come.</p></div>
      <div class="w-box"><h4>Assistant</h4><p>Wait at both 200 and 800 ms. Treat the next few digits as part of the same sentence.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitation">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>“Give me a second. I’m looking for the order.”</p></div>
      <div class="w-box"><h4>Assistant</h4><p>At 800 ms, choose a brief reply such as “Take your time.” Keep listening for the number.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>While the assistant reads out the order, the caller says, “Wait, that’s the wrong order.”</p></div>
      <div class="w-box"><h4>Assistant</h4><p>Stop reading and listen to the correction. A simple “uh-huh” would let the assistant continue.</p></div>
    </div>
  </div>
</div>

The 200 ms and 800 ms marks are decision times. The caller hears the result later, after processing and speech synthesis. If the caller stays silent for three seconds, the policy we tested treats the turn as complete.

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img width="2569" height="264" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_2.webp' | relative_url }}" alt="Backchanneling while listening">
    <img width="2576" height="303" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_4.webp' | relative_url }}" alt="Hesitation guidance without cutting off">
    <img width="2572" height="272" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_6.webp' | relative_url }}" alt="Semantic barge-in rejecting noise">
  </div>
  <figcaption><strong>Fig. 2</strong>　The assistant can acknowledge a pause, wait through a hesitation, or yield to an interruption. Each action changes who speaks next.</figcaption>
</figure>

## When should the assistant stop talking?

The correction in the last example can arrive even before the assistant finishes a sentence. Detecting another voice is easy to get wrong. Both “uh-huh” and “Wait” can be very short, and a TV in the background can trigger a false alarm.

We treated this as a separate classification problem, revisiting the decision as the streaming transcript changed. The classifier uses the incoming sound, partial transcript, previous bot response, and timing of the interruption. The components ran on CPUs, so we used lightweight encoders. During training we mixed pairs of feature vectors and labels, and also used confident predictions on unlabeled calls to train on more examples.

<figure class="blog-figure">
  <div class="figure-pair">
    <img width="2531" height="1531" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/barge-in-analysis.webp' | relative_url }}" alt="Failure breakdown of heuristic barge-in rules under real telephone noise">
    <img width="2554" height="1350" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/model.webp' | relative_url }}" alt="Multimodal semi-supervised architecture with Mixup augmentation">
  </div>
  <figcaption><strong>Fig. 3</strong>　Background noise and short acknowledgments can both trigger false interruptions. The classifier weighs the sound, words, timing and previous reply.</figcaption>
</figure>

Choosing a short acknowledgment was different again. “Sure” and “okay” might both fit. We allowed multiple acceptable labels and used groups of similar requests to estimate how often each one fits.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Results</div>
      <div class="widget-title">Which cues help the most?</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="usd">Turn state</button>
      <button class="w-btn" type="button" data-w-tab="bi">Barge-in</button>
      <button class="w-btn" type="button" data-w-tab="bc">Acknowledgments</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="usd">
    <p>Macro F1 for the three caller states (Table 2).</p>
    <div class="bar-row"><div class="bar-meta"><span>Text</span><strong>62.31</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.31%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Audio</span><strong>58.14</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:58.14%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Both</span><strong>77.06</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:77.06%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Full system</span><strong>85.08</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:85.08%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="bi">
    <p>Macro F1 for detecting interruptions (Table 3).</p>
    <div class="bar-row"><div class="bar-meta"><span>Text</span><strong>47.73</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.73%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Audio</span><strong>76.32</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:76.32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Both</span><strong>78.52</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:78.52%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Full system</span><strong>88.67</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:88.67%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="bc">
    <p>Share of responses judged appropriate by human raters (Table 4).</p>
    <div class="bar-row"><div class="bar-meta"><span>Weighted random</span><strong>77.6%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:77.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Single label</span><strong>84.3%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:84.30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Multiple labels</span><strong>90.1%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:90.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Multiple + soft labels</span><strong>91.2%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:91.20%"></div></div></div>
  </div>
</div>

The transcript alone was more useful than audio alone for telling whether a turn was over. “My order number is” already promises more words. For interruptions the ranking reversed. Audio beat text by **28.59 F1 points**, a gap that makes sense when even a television can trigger a false alarm.

## Where did the 700 milliseconds go?

In the online A/B test (Table 5), the first audible response arrived in **700 ms with a backchannel, versus 1,400 ms without one**. Of that 700 ms difference, 600 ms came from acting at the earlier pause. Calling the smaller decision module saved 40 ms, and synthesizing the short acknowledgment saved another 60 ms.

What arrived 700 ms sooner was “Sure.” The experiment timed the first sound the caller heard. It tells us little about how long the refund lookup took.

One surprise in deployment was that recognized text often arrived 300–600 ms behind the audio. At the exact moment we needed a decision, a classifier trained on complete transcripts could be waiting for words it had always seen in training. We simulated this mismatch offline. For anyone rebuilding this experiment, I would also log the rate of callers forced to repeat a number alongside time to first sound. A fast acknowledgment earns its keep only if the bot still hears the rest.

Read the full paper on [arXiv (2205.15060)](https://arxiv.org/abs/2205.15060) or in the [ACM KDD 2022 Proceedings](https://doi.org/10.1145/3534678.3539209).
