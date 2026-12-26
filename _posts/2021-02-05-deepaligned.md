---
layout: post
featured: false
category_key: open-world
category_label: "Open-World NLP"
title: "How DeepAligned keeps a new intent from changing its name"
seo_title: "How DeepAligned keeps a new intent from changing its name"
subtitle: "A cluster of refund requests can change its ID overnight even when its members barely move. What does that do to a model learning from those IDs?"
card_summary: "A cluster of refund requests can change its ID overnight even when its members barely move. What does that do to a model learning from those IDs?"
date: 2021-02-05 09:00:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/deepaligned/
lang: en
lang_label: "English"
venue: "AAAI 2021"
read_time: "5 min read"
math: false
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "Interconnected geometric clusters with golden centroids linked by subtle alignment vectors across an architectural grid"
description: "DeepAligned matches cluster centers across rounds of intent discovery. On CLINC, alignment with pretraining raised clustering accuracy from 55.80% to 86.49%."
keywords: ["DeepAligned", "Deep Aligned Clustering", "New Intent Discovery", "Open Intent Discovery", "Semi-Supervised Clustering", "Hungarian Algorithm", "Dialogue Systems", "AAAI 2021", "Ting-En Lin"]
tags: ["Open Intent Discovery", "Semi-Supervised Clustering", "Dialogue Systems", "AAAI 2021"]
publication: deepaligned
translations:
  - label: "English"
    lang: "en"
    url: "/blog/deepaligned/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/deepaligned/"
  - lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
  - lang: "x-default"
    url: "/blog/deepaligned/"
faqs:
  - q: "Does matching centers freeze the groups?"
    a: "No. An individual message can move as the encoder improves. The matching step decides which old ID each new group inherits."
  - q: "Is the matching at evaluation the same operation?"
    a: "The same assignment algorithm serves two purposes. Training matches the current centers to the last round using distance. Evaluation matches group IDs to the reference categories to count correct predictions."
related_links:
  - title: "CDAC+"
    url: "/blog/cdac/"
    note: "Teach a grouping rule with pairs of examples."
  - title: "ADB"
    url: "/blog/adb/"
    note: "Decide when a request has no place in a fixed set of categories."
---

Yesterday a machine grouped “Where’s my refund?” with “The shop sent the money back, but I can’t see it.” It called the group **7**. Today it runs again, finds the same two messages and calls their group **2**. Group 7 now means a missing card.

For someone reading a report, that is a minor nuisance. For a classifier trained to predict those numbers, it reverses yesterday’s lesson.

Our idea was to give each group a way to recognize itself across rounds. **The numbers change easily. The average position of the refund requests usually moves much less.** DeepAligned uses those positions to decide when two numbers mean the same thing.

## When a number becomes a training label

We start with a few labeled requests and many unlabeled ones. We use the labeled examples to teach BERT which distinctions matter. Then k-means groups all the sentence vectors around centers. Each group number becomes a temporary training label, or *pseudo-label*. The classifier learns from those labels, producing new vectors for the next round.

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/example.png' | relative_url }}" alt="A small labeled sample and a larger mixture of requests with and without known intents.">
  <figcaption><strong>Figure 1</strong> · The unlabeled pool contains familiar requests too. Sending every unlabeled example straight to a new category would split up existing ones.</figcaption>
</figure>

The catch is that k-means can return the same groups in any order. One fix is to start the final classification layer from scratch each time. That also discards what it learned about the difference between a refund and a missing card.

## Let the groups trade numbers

In [DeepAligned](https://arxiv.org/pdf/2012.08987) we save the center of every group. On the next round we calculate distances between old and new centers and find the one-to-one pairing with the smallest total distance. The Hungarian algorithm solves this matching problem.

Why match *all* the centers together? Two new groups could both claim yesterday’s refund group as their closest match. Only one can inherit its number. Looking at the alternatives for both groups lets us resolve that conflict.

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/architecture.png' | relative_url }}" alt="The training loop links k-means centers in consecutive rounds and reuses the classifier.">
  <figcaption><strong>Figure 2</strong> · Trace the centers across the loop. They give the next round a reference for interpreting its group numbers.</figcaption>
</figure>

The new refund group can now regain ID 7, even if some of its members have changed. We keep the classifier and train it again.

## A surprising dependency on the first round

On CLINC, alignment lifted clustering accuracy from **55.80% to 86.49%** after pretraining on known intents. Skip that pretraining and the same change moves accuracy from **23.02% to 28.63%**. A stable numbering scheme helps most when the groups already mean something.

We treated 75% of intent types as known and labeled 10% of the training examples. The main experiment supplied the true number of groups. Tables 2 and 3 report averages over ten runs. ACC counts correct assignments after matching group IDs to actual categories.

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">Which part of the training loop helps?</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="clinc">CLINC</button>
<button type="button" class="w-btn" data-w-tab="banking">BANKING</button>
<button type="button" class="w-btn" data-w-tab="ablation">Alignment</button>
<button type="button" class="w-btn" data-w-tab="kpred">Group count</button>
</div>
</div>
<div class="w-panel active" data-w-panel="clinc">
<div class="table-wrap"><table aria-label="CLINC"><thead><tr><th scope="col">Method</th><th scope="col">NMI</th><th scope="col">ARI</th><th scope="col">ACC</th></tr></thead><tbody>
<tr><th scope="row">CDAC+</th><td>86.65</td><td>54.33</td><td>69.89</td></tr>
<tr><th scope="row">BERT-DTC</th><td>90.54</td><td>65.02</td><td>74.15</td></tr>
<tr class="highlight-row"><th scope="row">DeepAligned</th><td>93.89</td><td>79.75</td><td>86.49</td></tr>
</tbody></table></div>
<p>Among 150 intents, only 113 supply labels. Accuracy is measured across all 150.</p>
</div>
<div class="w-panel" data-w-panel="banking">
<div class="table-wrap"><table aria-label="BANKING"><thead><tr><th scope="col">Method</th><th scope="col">NMI</th><th scope="col">ARI</th><th scope="col">ACC</th></tr></thead><tbody>
<tr><th scope="row">CDAC+</th><td>72.25</td><td>40.97</td><td>53.83</td></tr>
<tr><th scope="row">BERT-MCL</th><td>75.68</td><td>47.43</td><td>61.14</td></tr>
<tr class="highlight-row"><th scope="row">DeepAligned</th><td>79.56</td><td>53.64</td><td>64.90</td></tr>
</tbody></table></div>
<p>On 77 closely related banking intents, the gain over BERT-MCL is 3.76 points of accuracy.</p>
</div>
<div class="w-panel" data-w-panel="ablation">
<div class="table-wrap"><table aria-label="Alignment"><thead><tr><th scope="col">Training · ACC</th><th scope="col">CLINC</th><th scope="col">BANKING</th></tr></thead><tbody>
<tr><th scope="row">Reset</th><td>23.02</td><td>13.67</td></tr>
<tr><th scope="row">Align</th><td>28.63</td><td>15.42</td></tr>
<tr><th scope="row">Pretrain + reset</th><td>55.80</td><td>41.32</td></tr>
<tr class="highlight-row"><th scope="row">Pretrain + align</th><td>86.49</td><td>64.90</td></tr>
</tbody></table></div>
<p>Compare each pair of rows. Alignment helps much more after the model has practiced on labeled intents.</p>
</div>
<div class="w-panel" data-w-panel="kpred">
<div class="table-wrap"><table aria-label="Group count"><thead><tr><th scope="col">Known share</th><th scope="col">CLINC (150)</th><th scope="col">BANKING (77)</th></tr></thead><tbody>
<tr><th scope="row">25%</th><td>122</td><td>66</td></tr>
<tr><th scope="row">50%</th><td>130</td><td>64</td></tr>
<tr><th scope="row">75%</th><td>129</td><td>67</td></tr>
</tbody></table></div>
<p>These are estimated counts. The main accuracy results use the true counts in parentheses.</p>
</div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/clinc_curve.png' | relative_url }}" alt="Clustering results on CLINC as the fraction of known intents changes.">
  <figcaption><strong>Figure 3</strong> · The horizontal axis changes which categories can supply labels. This differs from increasing the number of examples labeled within a category.</figcaption>
</figure>

## What if we have no idea how many groups exist?

Table 4 tests a rough estimate. Start with more groups than expected and count those at least as large as the average. In the experiment we initialized with twice the true count. At 75% known, the estimate came to **129 for CLINC’s 150** and **67 for BANKING’s 77**.

Matching centers can keep a group’s identity stable. It cannot create an extra group when the estimate is too low. That matters for rare requests. I would check small groups that persist across runs. One of them could be the first few customers reporting a new refund problem.
