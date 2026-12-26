---
layout: post
featured: false
title: "How Dial-START finds where a conversation changes topic"
seo_title: "How Dial-START finds where a conversation changes topic"
date: 2023-07-23 09:00:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/dial-start/
lang: en
lang_label: "English"
venue: "SIGIR 2023"
read_time: "4 min read"
math: false
cover: /images/blog/dial-start/cover.jpg
cover_alt: "Four flowing watercolor strata separated by crisp vertical brass axis boundaries illustrating unsupervised dialogue topic segmentation"
description: "A search for “hotel” finds the reply but misses the traveler’s request. Dial-START learns where the topic changed from train times to accommodation."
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
  - q: "How far apart can two turns be and still count as neighbors?"
    a: "We considered up to five utterances on either side when training the topic encoder. The tentative segmentation then filtered those candidate pairs."
  - q: "Does unsupervised mean no labels were ever used?"
    a: "Here it means the dialogue boundaries were reserved for evaluation. The topic encoder started from a supervised SimCSE checkpoint, which had learned from other labeled data."
related_links:
  - title: "Self-Explanation"
    url: "/blog/self-explanation/"
    note: "What happens when a traveler changes the departure time but stays on the subject of trains?"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz/"
    note: "Why pauses and corrections make spoken requests harder to track."
---

You want to replay the part of a travel call about booking a place to stay. You search the transcript for “hotel.” Where should playback start?

> **Traveler** “When does the train get to Cambridge?”<br>
> **Agent** “Just before noon.”<br>
> **Traveler** “Great. Is there somewhere to stay near Cambridge station?”<br>
> **Agent** “Yes, there’s a hotel about a five-minute walk away.”

The keyword takes you to the fourth line. A five-minute walk **from where**? Start one line earlier and you hear the traveler ask about Cambridge station. You can still skip the talk about train times.

That’s the goal of topic segmentation. Dial-START learns where to split a conversation without anyone having to mark those boundaries in the training calls.

## A natural reply can start a new topic

“Just before noon” shares no words with the train question. It still belongs with it because it gives the answer. The hotel question repeats “Cambridge” and sounds perfectly natural after that answer, but the traveler now wants a place to stay.

<figure class="blog-figure">
  <img width="2399" height="986" loading="lazy" decoding="async" src="{{ '/images/blog/dial-start/example.webp' | relative_url }}" alt="A travel conversation moves between a taxi, a train and a hotel in Cambridge.">
  <figcaption><strong>Figure 1</strong> · The traveler keeps mentioning Cambridge even as the task changes. A shared place name can hide a topic boundary.</figcaption>
</figure>

[Dial-START](https://arxiv.org/pdf/2305.02747) combines two scores at each possible break. One measures how naturally the next turn follows. The other measures how similar the topics are on either side. For the second, we average the sentence vectors on each side and compare their directions. An algorithm called TextTiling finds places where the combined score dips below those nearby.

## Learning where to split an unlabeled conversation

We could train the model to treat neighboring sentences as examples of the same topic. But that would put “Just before noon” and “Is there somewhere to stay near Cambridge station?” in the same segment. That’s precisely the boundary we want it to find.

We first split the conversation into provisional segments. Two nearby turns count as a positive training pair only if they also fall in the same segment. Negative pairs must be far apart and in separate segments. We leave out pairs when those clues disagree.

A second training task tests whether the next few turns belong in the conversation. We replace the ending of a real exchange with text from elsewhere in the call or from another conversation. We train the model to score the original continuation higher.

<figure class="blog-figure">
  <img width="2622" height="737" loading="lazy" decoding="async" src="{{ '/images/blog/dial-start/architecture.webp' | relative_url }}" alt="Topic and coherence encoders score each gap before TextTiling selects boundaries.">
  <figcaption><strong>Figure 2</strong> · The model scores each possible boundary on the left. On the right, provisional boundaries help select which pairs to use in the next round of training.</figcaption>
</figure>

## Choosing training pairs by distance alone raised the error rate

DialSeg711 contains 711 English conversations. Without any training on neighboring pairs, the model made errors **20.64%** of the time. Training on pairs chosen by proximity alone raised that rate to **29.92%**. Filtering the pairs by topic segment brought it down to **17.86%**.

The metric here is Pₖ. We take pairs of turns a fixed distance apart and check whether the model agrees with the reference about which pairs belong together. A score of 17.86% means the model disagreed on roughly 18 out of 100 such comparisons. WindowDiff (WD) checks whether it counted the right number of boundaries between the two turns.

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">Segmentation errors, lower is better</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="ds711">DialSeg711</button>
<button type="button" class="w-btn" data-w-tab="d2d">Doc2Dial</button>
<button type="button" class="w-btn" data-w-tab="abl">Training variants</button>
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
<p>Doc2Dial averages just 3.5 utterances per topic. Even with Dial-START, Pₖ exceeds 38%.</p>
</div>
<div class="w-panel" data-w-panel="abl">
<div class="table-wrap"><table aria-label="Training variants"><thead><tr><th scope="col">Change</th><th scope="col">DialSeg711 · Pₖ</th><th scope="col">Doc2Dial · Pₖ</th></tr></thead><tbody>
<tr><th scope="row">No topic encoder</th><td>27.60</td><td>41.34</td></tr>
<tr><th scope="row">No neighbor task</th><td>20.64</td><td>40.40</td></tr>
<tr><th scope="row">Unfiltered pairs</th><td>29.92</td><td>44.10</td></tr>
<tr class="highlight-row"><th scope="row">Full model</th><td>17.86</td><td>38.11</td></tr>
</tbody></table></div>
<p>On both datasets, training on proximity alone produces more errors than skipping the neighboring-pair task entirely.</p>
</div>
</div>

Filtering the pairs helped on both tests. On Doc2Dial, a collection of over 4,100 conversations about documents, Pₖ was still **38.11%**. For a call archive, I’d add a practical test. When I search for “hotel,” does the clip tell me both that I can walk there in five minutes and that the walk starts at Cambridge station?
