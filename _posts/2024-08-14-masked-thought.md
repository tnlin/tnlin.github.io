---
layout: post
featured: false
title: "Can Masked Thought help a model catch its own math errors?"
seo_title: "Can Masked Thought help a model catch its own math errors?"
date: 2024-08-14 09:00:00 +0800
last_modified_at: 2026-12-26 12:10:40 +0800
permalink: /blog/masked-thought/
lang: en
lang_label: "English"
venue: "ACL 2024"
read_time: "5 min read"
math: false
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "Architectural stepping stones bridging a chasm where alternating masked stones are spanned by golden and terracotta dependency arcs"
description: "Masked Thought fine-tuning hides tokens in worked solutions. Follow a changed premise through a GSM8K example and compare SFT and MFT on distracting context."
keywords: ["Masked Thought", "MFT", "Mathematical Reasoning", "Chain-of-Thought", "Exposure Bias", "Distance Bias", "SFT Regularization", "GSM8K", "ACL 2024", "Ting-En Lin"]
tags: ["Mathematical Reasoning", "Chain-of-Thought", "Regularization", "ACL 2024"]
publication: masked-thought
translations:
  - label: "English"
    lang: "en"
    url: "/blog/masked-thought/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/masked-thought/"
  - lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
  - lang: "x-default"
    url: "/blog/masked-thought/"
faqs:
  - q: "Which part gets masked?"
    a: "We hide or replace tokens in the solution prefix the model reads. The question and the correct next-token targets stay intact."
  - q: "Can MFT use additional model-generated solutions?"
    a: "Yes. Table 2 adds sampled solutions with correct final answers. On that expanded data, GSM8K accuracy for Llama 2 7B rose from 47.6% with SFT to 51.4% with MFT."
related_links:
  - title: "STRIDE (NeurIPS 2026)"
    url: "/blog/stride/"
    note: "When an early step leads to a mistake later, where should a solver restart?"
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl/"
    note: "How to change the training tasks as the model learns."
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam/"
    note: "When two replies are nearly tied, how far apart should a reward model score them?"
---

A farmer collects 16 eggs and eats five for breakfast. How many remain just after breakfast?

Suppose a draft solution begins this way.

> Eggs left after breakfast = 16 − 3 = …

If the next thing you write is **13**, the subtraction is right and the answer to the question is wrong.

This is a shortened version of [an experiment in the paper](https://aclanthology.org/2024.acl-long.320.pdf#page=8). We changed the number in the question and kept the old calculation. A model trained with standard supervised fine-tuning (SFT) continued with 13. A model trained with **Masked Thought fine-tuning (MFT)** used the five in the question and answered 11. What made the first model trust the draft?

## Why hide a correct step?

When we train a model on a worked solution, we usually show it all the correct text up to the point where it must predict the next token. This is called *teacher forcing*. In a long answer, the most recent line often contains every number needed for the next calculation. A model can learn that local pattern without learning to check the original question.

MFT makes that shortcut less dependable. We leave the question visible and randomly hide or replace some tokens in the worked answer as the model reads it. The correct next-token targets stay the same.

| During training | What the model sees before predicting the result | Target |
|:--|:--|:--|
| Standard SFT | 16 − 5 = | 11 |
| One possible masked input | 16 − `[mask]` = | 11 |

The question still tells us how many eggs the farmer ate. The table shows whole numbers for clarity. In training, the model predicts one token at a time. In the GSM8K run with roughly seven thousand examples, we used **random replacement tokens** in the selected positions. At test time the model gets the unmodified problem.

## How do we tell which number mattered?

We changed one numeric token and checked whether it altered the prediction of a later number. If the question changes from three eggs to five, the answer should change too. If only the draft changes, the answer should stay the same.

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/dist.png' | relative_url }}" alt="Histogram of dependent token pairs by distance inside chain-of-thought reasoning comparing SFT and MFT">
  <figcaption>On 300 GSM8K examples, SFT predictions depended more on nearby numbers in the solution. MFT predictions showed stronger dependence on distant numbers and on the numbers in the question.</figcaption>
</figure>

Mask too much of a proof and even a careful reader may have no way to reconstruct it. We gradually increased the corruption rate during training. Our GSM8K runs targeted 40%. On formula-heavy MATH problems, the target was 10% or 20%, depending on the model.

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/mask_rate.png' | relative_url }}" alt="GSM8K accuracy versus mask ratio on Llama-2-7B comparing fixed MFT, linear warm-up MFT, and SFT baseline">
  <figcaption>At high masking rates, accuracy was better when we increased the rate gradually than when we started at the target rate.</figcaption>
</figure>

## What changed on unfamiliar problems?

On the GSM8K test set, Llama 2 7B scored **41.6% with SFT and 47.1% with MFT**. On GSM-IC, which adds irrelevant context to a different set of word problems, accuracy rose from **48.0% to 59.2%**. Both training runs used the same GSM8K examples.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Math accuracy</div>
      <div class="widget-title">Change the training set or the test</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="main">Two base models</button>
      <button class="w-btn" type="button" data-w-tab="rft">More solutions</button>
      <button class="w-btn" type="button" data-w-tab="gsmic">Distractors</button>
      <button class="w-btn" type="button" data-w-tab="reg">What replaces a token?</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="main">
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · MFT</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:47.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral 7B · SFT</span><strong>60.9%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60.9%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral 7B · MFT</span><strong>64.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:64%"></div></div></div>
    <p>Both models trained and tested on GSM8K, using separate splits. See Table 1.</p>
  </div>
  <div class="w-panel" data-w-panel="rft">
    <div class="bar-row"><div class="bar-meta"><span>GSM8K · SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K · MFT</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:47.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K-RFT-100 · SFT</span><strong>47.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:47.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K-RFT-100 · MFT</span><strong>51.4%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:51.4%"></div></div></div>
    <p>Llama 2 7B on GSM8K. Sampling and filtering additional solutions increased the training set from roughly 7K to 46K examples.</p>
  </div>
  <div class="w-panel" data-w-panel="gsmic">
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · SFT</span><strong>48.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · MFT</span><strong>59.2%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:59.2%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 13B · SFT</span><strong>58.8%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 13B · MFT</span><strong>69.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:69.1%"></div></div></div>
    <p>GSM-IC accuracy after GSM8K training. The 7B and 13B models gain 11.2 and 10.3 percentage points respectively.</p>
  </div>
  <div class="w-panel" data-w-panel="reg">
    <div class="bar-row"><div class="bar-meta"><span>SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MFT · mask token</span><strong>46.7%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:46.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MFT · random token</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:47.1%"></div></div></div>
    <p>Table 5 compares ways to perturb solution tokens on Llama 2 7B. Both replacement methods improved GSM8K accuracy in this run.</p>
  </div>
</div>

One important cost is easy to miss in those numbers. [Appendix C](https://aclanthology.org/2024.acl-long.320.pdf#page=18) reports three epochs for standard SFT and ten for MFT on GSM8K. We reused the same examples, but we trained for longer. For a separate look at progress at the same training step, the plot below uses Mistral 7B and MathInstruct.

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/trend.png' | relative_url }}" alt="GSM8K accuracy across training steps on Mistral-7B trained with MathInstruct comparing SFT and MFT">
  <figcaption>The curves show GSM8K accuracy as Mistral 7B trains on MathInstruct. At any point on the horizontal axis both runs have completed the same number of training steps.</figcaption>
</figure>

## Can the model still use a correct draft?

The benefit didn’t extend to every setting. After training only on GSM8K, the same Llama model scored 4.5% with SFT and 4.4% with MFT on MATH. The result gives us little evidence of transfer to more advanced mathematics.

I’d keep three versions of the egg problem. In the first, change the breakfast count in the question. In the second, change only the draft. A model that always ignores the draft could pass both. In the third, put a correct intermediate result in the draft and ask the model to use it in the next calculation. That tests whether it can tell when the draft is worth following.
