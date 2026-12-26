---
layout: post
featured: false
title: "How DeepAligned keeps labels from switching during training"
seo_title: "How DeepAligned keeps labels from switching during training"
date: 2021-02-05 09:00:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/deepaligned/
lang: en
lang_label: "English"
venue: "AAAI 2021"
read_time: "5 min read"
math: false
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "Interconnected geometric clusters with golden centroids linked by subtle alignment vectors across an architectural grid"
description: "One customer is waiting for lunch. Another got only half the order. DeepAligned keeps these groups identifiable when a model sorts the same messages again."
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
  - q: "What does the algorithm match during evaluation?"
    a: "The same assignment algorithm serves two purposes. Training matches the current centers to the last round using distance. Evaluation matches group IDs to the reference categories to count correct predictions."
related_links:
  - title: "CDAC+"
    url: "/blog/cdac/"
    note: "How to group refund questions even when the messages sound very different."
  - title: "ADB"
    url: "/blog/adb/"
    note: "How to tell when a banking chatbot should hand a request to a person."
---

“Where’s my lunch?” and “My lunch arrived without the soup” need different replies. The first customer wants a delivery update. The second needs help with a missing item.

A model can sort hundreds of messages like these into two groups before anyone gives the groups names. During training, we use temporary labels to teach the model where each message belongs. Here’s what can go wrong when we sort the same messages twice.

- **First pass.** Label A means “still waiting.” Label B means “missing item.”
- **Second pass.** Label A means “missing item.” Label B means “still waiting.”

**The grouping is still correct. The labels have swapped.** A classifier that just learned to answer A for “Where’s my lunch?” now gets marked wrong for doing exactly that.

## Why sort the same messages twice?

We begin with a few messages people have labeled and many more they haven’t. Those first examples teach a language model, BERT, to put similar messages near one another. An algorithm called k-means groups the messages around a set of centers. Each group gets a temporary label, or *pseudo-label*. Training on those labels gives the model a chance to improve, so we group the messages again using what it learned.

<figure class="blog-figure">
  <img width="2607" height="1611" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/example.webp' | relative_url }}" alt="A small labeled sample and a larger mixture of requests with and without known intents.">
  <figcaption><strong>Figure 1</strong> · The unlabeled pool contains familiar requests too. Sending every unlabeled example straight to a new category would split up existing ones.</figcaption>
</figure>

The order in which k-means returns the groups is arbitrary. We could throw away the last layer of the classifier and teach it the new labels from scratch each round. That also discards what the layer learned about late deliveries and missing items.

## Following the messages when their labels change

[DeepAligned](https://arxiv.org/pdf/2012.08987) saves the center of each group, the average position of its messages. If the new group B sits close to the old group A, that’s evidence that both contain customers still waiting for lunch. We can give the new group its old label back.

Sometimes two new groups are both closest to the same old group. To prevent both from taking its label, we match all the centers at once. The Hungarian algorithm finds the one-to-one pairing with the smallest total distance.

<figure class="blog-figure">
  <img width="2612" height="1393" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/architecture.webp' | relative_url }}" alt="The training loop links k-means centers in consecutive rounds and reuses the classifier.">
  <figcaption><strong>Figure 2</strong> · The next round inherits the previous round’s centers as reference points. The classifier can keep what it learned even if k-means returns the groups in a different order.</figcaption>
</figure>

Now “Where’s my lunch?” keeps label A in both rounds. A message can still move to a different group if the model learns something new about it.

## Matching labels helped most after the model had seen examples

On CLINC, we first trained the model on examples people had labeled. Switching from a fresh classifier layer each round to matching the group centers raised the share of correctly grouped messages from **55.80% to 86.49%**. Without that initial training, the same change raised accuracy from **23.02% to 28.63%**. Stable labels helped most when the first groups were already useful.

We treated 75% of intent types as known and labeled 10% of the training examples. The main experiment supplied the true number of groups. Tables 2 and 3 report averages over ten runs. ACC counts correct assignments after matching group IDs to actual categories.

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">Clustering accuracy, alignment and group counts</div>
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
<p>Across 77 closely related banking intents, DeepAligned beats BERT-MCL by 3.76 percentage points in accuracy.</p>
</div>
<div class="w-panel" data-w-panel="ablation">
<div class="table-wrap"><table aria-label="Alignment"><thead><tr><th scope="col">Training · ACC</th><th scope="col">CLINC</th><th scope="col">BANKING</th></tr></thead><tbody>
<tr><th scope="row">Reset</th><td>23.02</td><td>13.67</td></tr>
<tr><th scope="row">Align</th><td>28.63</td><td>15.42</td></tr>
<tr><th scope="row">Pretrain + reset</th><td>55.80</td><td>41.32</td></tr>
<tr class="highlight-row"><th scope="row">Pretrain + align</th><td>86.49</td><td>64.90</td></tr>
</tbody></table></div>
<p>On BANKING, alignment adds 1.75 percentage points without pretraining and 23.58 points with it.</p>
</div>
<div class="w-panel" data-w-panel="kpred">
<div class="table-wrap"><table aria-label="Group count"><thead><tr><th scope="col">Known share</th><th scope="col">CLINC (150)</th><th scope="col">BANKING (77)</th></tr></thead><tbody>
<tr><th scope="row">25%</th><td>122</td><td>66</td></tr>
<tr><th scope="row">50%</th><td>130</td><td>64</td></tr>
<tr><th scope="row">75%</th><td>129</td><td>67</td></tr>
</tbody></table></div>
<p>The model underestimates the number of groups in all six settings. The true counts appear in parentheses.</p>
</div>
</div>

<figure class="blog-figure">
  <img width="4958" height="908" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/clinc_curve.webp' | relative_url }}" alt="Clustering results on CLINC as the fraction of known intents changes.">
  <figcaption><strong>Figure 3</strong> · As the share of known intents rises, the model gets labeled examples from a wider variety of categories.</figcaption>
</figure>

## Estimating the number of groups

In Table 4 we tried starting with more groups than expected and counting those at least as large as the average. In this experiment we started with twice the true count. With 75% of intents known, we estimated **129 groups for CLINC’s 150** and **67 for BANKING’s 77**.

If the delivery system starts with just one group, swapping labels can never separate “still waiting” from “missing item.” In practice, I’d check which small groups keep appearing across runs. Even a handful of people reporting missing soup could point to a service issue worth tracking.
