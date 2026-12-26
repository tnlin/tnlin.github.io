---
layout: post
featured: false
category_key: editing
category_label: "Evolution & Editing"
title: "Where did the topic change? How Dial-START segments a conversation"
seo_title: "Where did the topic change? How Dial-START segments a conversation"
subtitle: "“The train gets in at noon. Is there a hotel near the station?” One trip, two tasks, and no obvious break in the conversation."
card_summary: "“The train gets in at noon. Is there a hotel near the station?” One trip, two tasks, and no obvious break in the conversation."
date: 2023-07-23 09:00:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/dial-start/
lang: en
lang_label: "English"
venue: "SIGIR 2023"
read_time: "4 min read"
math: false
cover: /images/blog/dial-start/cover.jpg
cover_alt: "Four flowing watercolor strata separated by crisp vertical brass axis boundaries illustrating unsupervised dialogue topic segmentation"
description: "Dial-START learns topic segmentation without hand-labeled boundaries. On 711 dialogues, noisy neighboring pairs raised segmentation error when left unfiltered."
keywords: ["Dial-START", "Dialogue Topic Segmentation", "Unsupervised Segmentation", "Topic-Aware Representation", "SimCSE", "TextTiling", "SIGIR 2023", "Ting-En Lin"]
tags: ["Dialogue Segmentation", "Unsupervised Learning", "Topic Representation", "SIGIR 2023"]
publication: dial-start
translations:
  - label: "English"
    lang: "en"
    url: "/blog/dial-start/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/dial-start-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/dial-start-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/dial-start/"
  - lang: "zh-Hans"
    url: "/blog/dial-start-zh/"
  - lang: "zh-Hant"
    url: "/blog/dial-start-zh-tw/"
  - lang: "x-default"
    url: "/blog/dial-start/"
faqs:
  - q: "How close is a neighboring utterance?"
    a: "We considered up to five utterances on either side when training the topic encoder. The tentative segmentation then filtered those candidate pairs."
  - q: "Does unsupervised mean no labels were ever used?"
    a: "Here it means the dialogue boundaries were reserved for evaluation. The topic encoder started from a supervised SimCSE checkpoint, which had learned from other labeled data."
related_links:
  - title: "Self-Explanation"
    url: "/blog/self-explanation/"
    note: "Track a changed request even when the topic stays the same."
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz/"
    note: "See how real spoken exchanges complicate the job of tracking a task."
---

Try placing a chapter break in this call.

> “What time does the train reach Cambridge?”<br>
> “Just before noon.”<br>
> “Great. Is there a hotel near Cambridge station?”

If you were writing a trip diary, you might leave it all together. If you were indexing a customer service call, you would probably put the last question under **accommodation**. A traveler searching for the hotel suggestion later would know exactly where to look.

To do that automatically, we need the system to notice two things at once. **Does the reply make sense here? And is the traveler still working on the same task?** Dial-START learns to ask both questions from conversations where nobody has marked the topic changes.

## A natural reply can start a new topic

The first two turns share almost no vocabulary, but the second answers the first. The third turn repeats the place name and follows perfectly naturally, yet the traveler is now trying to do something else. Word overlap and conversational flow each miss part of the picture.

<figure class="blog-figure">
  <img src="{{ '/images/blog/dial-start/example.png' | relative_url }}" alt="A travel conversation moves between a taxi, a train and a hotel in Cambridge.">
  <figcaption><strong>Figure 1</strong> · Find the word “Cambridge” on either side of a change in task. Shared place names can disguise a boundary.</figcaption>
</figure>

In [Dial-START](https://arxiv.org/pdf/2305.02747), we give every gap two scores. One model judges how naturally the next turn follows. Another compares the topics on either side by averaging nearby sentence vectors and measuring their cosine similarity. We combine the scores and use TextTiling to look for local dips in relevance.

## Teaching the model where to cut, without an answer key

A reasonable first guess is that neighboring turns share a topic. Its most interesting failures occur exactly where we need good examples. “Just before noon” sits right next to the hotel request.

So we make a provisional set of cuts. We treat a nearby pair as a positive example only if both turns also fall in the same tentative segment. We draw negative examples from turns that are both far apart and in separate segments. Pairs for which the clues disagree can sit out.

We also splice a new ending onto a genuine fragment, using text from elsewhere in the call or another conversation. A second training objective rewards the model for ranking the original continuation higher.

<figure class="blog-figure">
  <img src="{{ '/images/blog/dial-start/architecture.png' | relative_url }}" alt="Topic and coherence encoders score each gap before TextTiling selects boundaries.">
  <figcaption><strong>Figure 2</strong> · Read the left side as a row of possible cuts. The right side shows how the training pairs teach the model which cuts to favor.</figcaption>
</figure>

## Bad practice can be worse than no practice

On DialSeg711, a collection of 711 English conversations, skipping the neighboring-pair task gave a **20.64%** error rate. Keeping the task but trusting proximity alone raised it to **29.92%**. Filtering the pairs brought it down to **17.86%**.

The measure here is Pₖ. Slide a window across the dialogue and ask whether its ends belong to the same topic. Pₖ counts how often the prediction disagrees with the reference. WindowDiff (WD) instead checks the number of boundaries inside the window.

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">Segmentation errors, lower is better</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="ds711">DialSeg711</button>
<button type="button" class="w-btn" data-w-tab="d2d">Doc2Dial</button>
<button type="button" class="w-btn" data-w-tab="abl">What if we skip a step?</button>
</div>
</div>
<div class="w-panel active" data-w-panel="ds711">
<div class="table-wrap"><table aria-label="DialSeg711"><thead><tr><th scope="col">Method</th><th scope="col">Pₖ ↓</th><th scope="col">WD ↓</th></tr></thead><tbody>
<tr><th scope="row">TextTiling</th><td>40.44</td><td>44.63</td></tr>
<tr><th scope="row">CSM</th><td>26.80</td><td>28.24</td></tr>
<tr><th scope="row">CSM (unsup.)</th><td>24.30</td><td>26.35</td></tr>
<tr class="highlight-row"><th scope="row">Dial-START</th><td>17.86</td><td>19.80</td></tr>
</tbody></table></div>
<p>Compared with the unsupervised CSM variant, Pₖ falls by 6.44 points.</p>
</div>
<div class="w-panel" data-w-panel="d2d">
<div class="table-wrap"><table aria-label="Doc2Dial"><thead><tr><th scope="col">Method</th><th scope="col">Pₖ ↓</th><th scope="col">WD ↓</th></tr></thead><tbody>
<tr><th scope="row">TextTiling</th><td>52.02</td><td>57.42</td></tr>
<tr><th scope="row">CSM</th><td>45.23</td><td>47.32</td></tr>
<tr><th scope="row">CSM (unsup.)</th><td>45.30</td><td>49.84</td></tr>
<tr class="highlight-row"><th scope="row">Dial-START</th><td>38.11</td><td>40.72</td></tr>
</tbody></table></div>
<p>Doc2Dial has shorter segments on average. Pₖ is still above 38% even for Dial-START.</p>
</div>
<div class="w-panel" data-w-panel="abl">
<div class="table-wrap"><table aria-label="What if we skip a step?"><thead><tr><th scope="col">Change</th><th scope="col">DialSeg711 · Pₖ</th><th scope="col">Doc2Dial · Pₖ</th></tr></thead><tbody>
<tr><th scope="row">No topic encoder</th><td>27.60</td><td>41.34</td></tr>
<tr><th scope="row">No neighbor task</th><td>20.64</td><td>40.40</td></tr>
<tr><th scope="row">Unfiltered pairs</th><td>29.92</td><td>44.10</td></tr>
<tr class="highlight-row"><th scope="row">Full model</th><td>17.86</td><td>38.11</td></tr>
</tbody></table></div>
<p>On both datasets, treating nearby utterances as reliable pairs by default hurts more than skipping the neighbor task entirely.</p>
</div>
</div>

The hardest part of learning from raw dialogue was deciding which examples to trust. Removing dubious pairs helped on both tests. Even so, on Doc2Dial’s 4,100-plus document-grounded conversations, the error rate was still **38.11%**. I’d check the chapter breaks against real searches. If a traveler jumps to “hotel” and can see both the request and the hotel suggestion, the index has done its job.
