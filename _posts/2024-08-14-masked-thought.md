---
layout: post
featured: false
title: "Masked Thought: When a math problem and a draft disagree"
seo_title: "Masked Thought: When a math problem and a draft disagree"
date: 2024-08-14 09:00:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/masked-thought/
lang: en
lang_label: "English"
venue: "ACL 2024"
read_time: "5 min read"
math: false
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "Architectural stepping stones bridging a chasm where alternating masked stones are spanned by golden and terracotta dependency arcs"
description: "The question says five eggs and the draft says three. In the Masked Thought experiment, two models saw the same draft and wrote different calculations."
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
    a: "We hide parts of the worked solution that the model reads during training. The original question and the answers we grade against stay intact."
  - q: "Can MFT use additional model-generated solutions?"
    a: "Yes. Table 2 adds sampled solutions with correct final answers. On that expanded data, GSM8K accuracy for Llama 2 7B rose from 47.6% with SFT to 51.4% with MFT."
related_links:
  - title: "STRIDE (NeurIPS 2026)"
    url: "/blog/stride/"
    note: "If an AI spots an arithmetic error, should it redo the last step or try another strategy?"
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl/"
    note: "How to change the training tasks as the model learns."
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam/"
    note: "When two replies are nearly tied, how far apart should a reward model score them?"
---

A math problem says Janet has 16 eggs and eats three for breakfast. Her first calculation is straightforward. She has 13 eggs left.

Now change **three** to **five** in the question. Give two language models the same unfinished draft, which still uses the old number.

> **Revised question**　Janet has 16 eggs and eats five. How many are left?
>
> **Start of the old draft**　`16 − 3`

Both models had to continue from that point. Neither could erase the draft. In [Figure 5 of our paper](https://aclanthology.org/2024.acl-long.320.pdf#page=8), each model wrote out the subtraction again. Here’s the calculation from each continuation, with the problem shortened to its first step.

| Training method | Calculation the model wrote next |
|---|---|
| Training on complete solutions | `16 − 3 = 13` |
| Masked Thought | `16 − 5 = 11` |

Both models could subtract. **Only the second one used the number in the revised question.**

## What does a model learn from a perfect solution?

In standard supervised fine-tuning (SFT), we give the model a question and the correct solution up to a certain point, then ask it to predict the next piece of text. Given “16 − 5 =”, it can write “11” without reading a word about breakfast.

In Masked Thought fine-tuning (MFT), we sometimes hide or replace part of the calculation the model sees. We leave the question and the answer we grade against unchanged.

| During training | What the model sees before predicting the result | Target |
|:--|:--|:--|
| Standard SFT | 16 − 5 = | 11 |
| One possible masked input | 16 − `[mask]` = | 11 |

The question still supplies the missing five. In the table, `[mask]` shows what it means to hide a number. In the actual GSM8K run with roughly seven thousand training examples, we replaced the selected pieces of text, or *tokens*, with **random tokens**. At test time no one hides anything.

## How do we tell which number mattered?

We changed one numeric token and checked whether it altered the prediction of a later number. If the question changes from three eggs to five, the answer should change too. If only the draft changes, the answer should stay the same.

<figure class="blog-figure">
  <img width="853" height="535" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/question_dependency.webp' | relative_url }}" alt="Dependence on numbers in the question by token distance. Red bars show MFT and blue bars show SFT.">
  <figcaption>We changed a number in the question and checked whether a later prediction in the solution changed. Across 300 GSM8K examples, MFT showed more of these dependencies than SFT at distances over 100 tokens.</figcaption>
</figure>

Mask too much of a proof and even a careful reader may have no way to reconstruct it. We gradually increased the corruption rate during training. Our GSM8K runs targeted 40%. On formula-heavy MATH problems, the target was 10% or 20%, depending on the model.

<figure class="blog-figure">
  <img width="987" height="663" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/mask_rate.webp' | relative_url }}" alt="GSM8K accuracy versus mask ratio on Llama-2-7B comparing fixed MFT, linear warm-up MFT, and SFT baseline">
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
  <img width="955" height="666" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/trend.webp' | relative_url }}" alt="GSM8K accuracy across training steps on Mistral-7B trained with MathInstruct comparing SFT and MFT">
  <figcaption>The curves show GSM8K accuracy as Mistral 7B trains on MathInstruct. At any point on the horizontal axis both runs have completed the same number of training steps.</figcaption>
</figure>

## Did the model learn more mathematics?

After training on GSM8K alone, the same Llama model scored 4.5% with SFT and 4.4% with MFT on the more advanced MATH test. Those results give us little evidence of a gain on harder mathematics.

The egg problem suggests a narrower test. If we change only the number eaten in the question, the answer should change. If we introduce a typo only in the draft, the answer should stay the same. A model can get the subtraction right both times and still fail that test.
