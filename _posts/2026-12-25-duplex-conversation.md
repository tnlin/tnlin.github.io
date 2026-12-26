---
layout: post
featured: false
category_key: speech
category_label: "Spoken & Multimodal"
title: "Duplex Conversation and the timing of a good interruption"
seo_title: "Duplex Conversation (KDD 2022): Human-Like Turn-Taking in Spoken Dialogue Systems"
subtitle: "Two callers pause for 800 milliseconds. One wants an answer. The other is looking for a receipt. How should a voice assistant tell them apart?"
card_summary: "Two callers pause for 800 milliseconds. One wants an answer. The other is looking for a receipt. How should a voice assistant tell them apart?"
last_modified_at: 2026-12-26 11:29:03 +0800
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
description: "Duplex Conversation uses speech and text to time a reply, acknowledge a pause, and respond to interruptions. What exactly fell from 1,400 to 700 milliseconds?"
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
  - q: "What counts as a backchannel?"
    a: "A brief listener response that acknowledges the speaker without taking the turn, such as “mm-hmm.”"
  - q: "Does the bot interrupt a speaking customer?"
    a: "Our customer service policy let callers interrupt the bot. It did not initiate a takeover while the caller was speaking."
related_links:
- title: SPECTRA
  url: /blog/spectra/
  note: A line about traffic sounds like a complaint. Can a model tell when the speaker is announcing plans to leave?
- title: SpokenWOZ
  url: /blog/spokenwoz/
  note: The caller says “five” twice. Sometimes it belongs in the booking twice. Sometimes the second “five” is just a confirmation.
- title: OpenOmni
  url: /blog/openomni/
  note: A model learns to read a departure board from written questions. Can it find the right gate when a traveler asks aloud?
---

“Can you check my refund?”

“My order number is…”

“Hang on, I had the receipt right here…”

Give each caller exactly 800 milliseconds of silence. A timer sees the same event three times. A good operator hears a request, an unfinished sentence, and a search through somebody's pockets.

For a long time, a practical way to make a phone bot feel faster was to shorten the pause that counted as the end of a turn. It also made the bot more likely to talk over the last two digits of an order number. **The faster we made it answer, the harder it became to finish the question.**

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/example_1.png' | relative_url }}" alt="Simplex one-way communication">
    <img src="{{ '/images/blog/duplex/example_2.png' | relative_url }}" alt="Half-duplex walkie-talkie turn-taking">
    <img src="{{ '/images/blog/duplex/example_3.png' | relative_url }}" alt="Full-duplex simultaneous listening and speaking">
  </div>
  <figcaption><strong>Fig. 1</strong>　Follow the direction of the arrows. In the last arrangement the system can continue to hear the caller while its own audio is playing.</figcaption>
</figure>

A full-duplex connection lets both sides send audio at once. That solves a technical problem. It leaves the social question unanswered. If both parties can talk at once, whose turn is it?

## Two decisions hidden in a pause

We separated acknowledging the caller from taking over the conversation. A short “mm-hmm” signals that the line is still open. A full answer commits the system to a particular interpretation of the request.

In our deployment, the bot made its first decision after 200 ms of silence. At 800 ms, it might answer, keep listening, or offer reassurance. Which would you choose for each of our three callers?

Switch between the first three cases below. Then try **Barge-In**. Now the bot is the one talking, and the meaning of “mm-hmm” has changed again.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">On the phone</div>
      <div class="widget-title">What should the assistant do next?</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">Ready for a reply</button>
      <button class="w-btn" type="button" data-w-tab="keep">More to come</button>
      <button class="w-btn" type="button" data-w-tab="hesitation">Looking for the receipt</button>
      <button class="w-btn" type="button" data-w-tab="bargein">Barge-In</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>“Can you check my refund?” The caller has made a complete request.</p></div>
      <div class="w-box"><h4>Assistant</h4><p>After 200 ms, acknowledge with “Sure.” At 800 ms, pass the question to the main dialogue engine.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>“My order number is…” The caller has promised a number. No digits yet.</p></div>
      <div class="w-box"><h4>Assistant</h4><p>Stay quiet at 200 and 800 ms. Join the next fragment to this one so the digits stay with the request.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitation">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>“Hang on, I had the receipt right here…” The caller needs time and may wonder if the line is still open.</p></div>
      <div class="w-box"><h4>Assistant</h4><p>At 800 ms, say “Take your time.” Leave the turn open for the number.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>On the line</h4><p>The bot is speaking. Compare “Uh-huh” with “Wait, wrong order.” Both break the silence. Only one asks for the floor.</p></div>
      <div class="w-box"><h4>Assistant</h4><p>Continue after a brief acknowledgment. If the caller corrects the order, stop playback and listen.</p></div>
    </div>
  </div>
</div>

These times describe the policy we tested in customer service. The three-second timeout puts a bound on waiting. A person dictating a long account number in a second language might reasonably need a different policy.

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/ability_2.png' | relative_url }}" alt="Backchanneling while listening">
    <img src="{{ '/images/blog/duplex/ability_4.png' | relative_url }}" alt="Hesitation guidance without cutting off">
    <img src="{{ '/images/blog/duplex/ability_6.png' | relative_url }}" alt="Semantic barge-in rejecting noise">
  </div>
  <figcaption><strong>Fig. 2</strong>　Look for the difference between a brief acknowledgment and the start of a full reply. Only the latter requires the caller to have finished.</figcaption>
</figure>

## A second voice on the line

Suppose the bot starts explaining the refund policy and the caller says “Wait, wrong order.” The system should stop. If the caller says “uh-huh,” or a television comes on in the background, stopping could be equally frustrating.

We treated this as a separate classification problem, revisiting the decision as the streaming transcript changed. The classifier uses the incoming sound, partial transcript, previous bot response, and timing of the interruption. The components ran on CPUs, so we used lightweight encoders. During training we mixed pairs of feature vectors and labels, and also used confident predictions on unlabeled calls to train on more examples.

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="Failure breakdown of heuristic barge-in rules under real telephone noise">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="Multimodal semi-supervised architecture with Mixup augmentation">
  </div>
  <figcaption><strong>Fig. 3</strong>　Compare what triggered false interruptions with the inputs available to the classifier. A transcript alone offers little evidence that a sound came from the background.</figcaption>
</figure>

Choosing a short acknowledgment was different again. “Sure” and “okay” might both fit. We allowed multiple acceptable labels and used groups of similar requests to estimate how often each one fits.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Read the results</div>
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

Notice how the ranking flips. Text alone beats audio alone for deciding whether a caller has finished. For recognizing an interruption, audio beats text by **28.59 F1 points**. The words “my order number is” are a strong clue that more is coming. To decide if a sound over the bot’s voice is an interruption, you may need to hear whether it even sounds like a person addressing the bot.

## Where did the 700 milliseconds go?

In the online A/B test (Table 5), the first audible response arrived in **700 ms with a backchannel, versus 1,400 ms without one**. Of that 700 ms difference, 600 ms came from acting at the earlier pause. Calling the smaller decision module saved 40 ms, and synthesizing the short acknowledgment saved another 60 ms.

The caller heard “Sure” sooner. Looking up the refund could still take just as long.

One surprise in deployment was that recognized text often arrived 300–600 ms behind the audio. At the exact moment we needed a decision, a classifier trained on complete transcripts could be waiting for words it had always seen in training. We simulated this mismatch offline. For anyone rebuilding this experiment, I would also log the rate of callers forced to repeat a number alongside time to first sound. A fast acknowledgment earns its keep only if the bot still hears the rest.

Read the full paper on [arXiv (2205.15060)](https://arxiv.org/abs/2205.15060) or in the [ACM KDD 2022 Proceedings](https://doi.org/10.1145/3534678.3539209).
