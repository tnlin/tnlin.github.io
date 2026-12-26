---
layout: post
featured: false
category_key: open-world
category_label: "Open-World NLP"
title: "DeepAligned: Discovering New Intents with Centroid-Aligned Clustering"
seo_title: "DeepAligned (AAAI 2021): Discovering New Intents with Deep Aligned Clustering"
subtitle: "Pairwise clustering signals turn ambiguous as dialogue taxonomies grow to dozens or hundreds of fine-grained intents, while naive pseudo-labeling wipes out learned classifier heads every epoch. DeepAligned aligns k-means centroids across epochs with the Hungarian algorithm and estimates unknown cluster counts automatically — reaching 86.49% ACC on 150-intent CLINC."
card_summary: "Transfers limited known-intent knowledge into BERT, estimates unknown cluster counts by filtering sparse clusters, and aligns epoch-to-epoch k-means pseudo-labels via centroids — lifting CLINC clustering accuracy to 86.49% (+12.34 over BERT-DTC)."
date: 2021-02-05 09:00:00 +0800
permalink: /blog/deepaligned/
lang: en
lang_label: "English"
venue: "AAAI 2021"
read_time: "6 min read"
math: true
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "Interconnected geometric clusters with golden centroids linked by subtle alignment vectors across an architectural grid"
description: "Research blog on DeepAligned (AAAI 2021): Discovering New Intents with Deep Aligned Clustering — BERT pre-training on limited known intents, density-threshold cluster count estimation, and Hungarian centroid alignment for stable self-supervised pseudo-labeling."
keywords: ["DeepAligned", "Deep Aligned Clustering", "New Intent Discovery", "Open Intent Discovery", "Semi-Supervised Clustering", "Hungarian Algorithm", "Dialogue Systems", "AAAI 2021", "Ting-En Lin"]
tags: ["Open Intent Discovery", "Semi-Supervised Clustering", "Dialogue Systems", "AAAI 2021"]
paper_title: "Discovering New Intents with Deep Aligned Clustering"
paper_url: "https://ojs.aaai.org/index.php/AAAI/article/view/17689/17496"
code_url: "https://github.com/thuiar/TEXTOIR"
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
  - q: "Why do pairwise-similarity clustering methods struggle when scaling to many new intents?"
    a: "Methods like CDAC+ or BERT-MCL construct weak supervision from pairwise similar/dissimilar labels. When an unlabeled pool mixes dozens or hundreds of fine-grained known and unknown intents (such as 150 classes in CLINC or 77 banking intents), pairwise signals become noisy and biased toward labeled classes, causing steep drops as the known-class ratio shrinks."
  - q: "How does DeepAligned solve the pseudo-label permutation problem in DeepCluster?"
    a: "Because k-means permutes cluster IDs arbitrarily at each epoch, DeepCluster must randomly reinitialize its classifier head before every update, discarding prior learning. DeepAligned uses the Hungarian algorithm to match current-epoch cluster centroids to the previous epoch's centroids by Euclidean distance, remapping pseudo-labels consistently so the classifier retains historical representations — lifting CLINC ACC from 55.80% to 86.49%."
  - q: "How does DeepAligned estimate the number of intent clusters K when it is unknown?"
    a: "After pre-training BERT on the limited labeled known intents, DeepAligned runs k-means with an intentionally large cluster budget K' (e.g., twice the ground truth) and drops sparse low-confidence clusters smaller than the expected average size N / K'. Across 25%, 50%, and 75% known-class ratios, this yields 13.33%–18.67% error on CLINC and 12.99%–16.88% on BANKING."
  - q: "How much does DeepAligned improve over prior state-of-the-art intent discovery methods?"
    a: "With 75% known intents and 10% labeled training samples, DeepAligned achieves 93.89 NMI / 79.75 ARI / 86.49 ACC on CLINC (outperforming BERT-DTC by +12.34 ACC and CDAC+ by +16.60 ACC) and 79.56 NMI / 53.64 ARI / 64.90 ACC on BANKING (outperforming BERT-MCL by +3.76 ACC and BERT-DTC by +8.39 ACC)."
bibtex: |
  @inproceedings{zhang2021discovering,
    title={Discovering New Intents with Deep Aligned Clustering},
    author={Zhang, Hanlei and Xu, Hua and Lin, Ting-En and Lyu, Rui},
    booktitle={Proceedings of the AAAI Conference on Artificial Intelligence},
    year={2021}
  }
related_links:
  - title: "CDAC+ (AAAI 2020)"
    url: "/blog/cdac/"
    note: "End-to-end constrained deep adaptive clustering with KL cluster refinement."
  - title: "ADB (AAAI 2021)"
    url: "/blog/adb/"
    note: "Companion AAAI 2021 work learning adaptive spherical boundaries for open intent classification."
  - title: "DeepUnk (ACL 2019)"
    url: "/blog/deepunk/"
    note: "Foundational unknown intent detection using large margin cosine loss and LOF."
---

Once a dialogue system moves into production, user behavior never stands still. Even after an intent detector flags out-of-scope utterances, product teams still face a harder follow-up question: **what distinct new intents are hiding inside those unlabeled logs?**

In our earlier work [CDAC+](/blog/cdac/) (AAAI 2020), we showed that limited labeled examples from known intents can guide deep clustering to uncover new categories. Yet as real-world taxonomies scale from a handful of broad domains to **77 fine-grained banking intents** or **150 multi-domain assistant intents**, pairwise similarity supervision turns ambiguous — and existing methods also assume the true number of intent clusters $K$ is known in advance. In **DeepAligned** (AAAI 2021), we replace noisy pairwise supervision with **centroid-aligned self-supervised pseudo-labels** and introduce a simple cluster-pruning rule to estimate $K$ automatically.

---

## Moving beyond weak pairwise signals in mixed unlabeled pools

Real conversational logs rarely separate neatly into "known" and "new" buckets. As Figure 1 illustrates, a realistic training corpus supplies only a tiny slice of labeled utterances (e.g., 10% of training data) covering a subset of known intents, while the vast majority of the pool is an unlabeled mixture of **both remaining known intents and brand-new intents**.

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/example.png' | relative_url }}" alt="Problem setup of new intent discovery with limited labeled known intents and a mixed unlabeled pool of known and new intents">
  <figcaption><strong>Figure 1:</strong> Task formulation for open intent discovery. Only a small fraction of known-intent utterances carry labels during training; the unlabeled majority mixes known and unseen intents, and evaluation tests clustering across all $N + M$ categories.</figcaption>
</figure>

Two bottlenecks emerge immediately under this regime:

1. **Knowledge transfer without overfitting to labeled classes.** Relying on labeled pairs throughout clustering (as in pairwise-constraint or probe-set methods) biases the representation space toward known intents whenever the fraction of known classes is small.
2. **Constructing stable, concrete supervision for unlabeled samples.** DeepCluster (Caron et al., 2018) offers a compelling alternative to pairwise losses: run k-means on deep features and train the network against cluster IDs as explicit pseudo-labels. However, because k-means assigns cluster indices arbitrarily on every epoch, DeepCluster must **randomly reinitialize the classifier head before each epoch** — throwing away everything the classifier learned previously.

---

## Pre-training, estimating $K$, and aligning centroids across epochs

DeepAligned resolves both bottlenecks in three clean stages built on a 12-layer `bert-base-uncased` backbone (with all transformer layers frozen except the last layer for speed and regularization).

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/architecture.png' | relative_url }}" alt="DeepAligned architecture: BERT mean-pooling, known-intent pre-training, cluster count estimation, k-means, and Hungarian centroid alignment across epochs">
  <figcaption><strong>Figure 2:</strong> Architecture of DeepAligned. After pre-training BERT on limited known-intent labels, the model optionally estimates $K$ by pruning sparse clusters, then alternates k-means with Euclidean centroid alignment ($G$) so pseudo-labels stay consistent across epochs without reinitializing the classifier.</figcaption>
</figure>

### Extracting and pre-training intent representations

For an input utterance $$\boldsymbol{s}_i$$, we take the final-layer BERT token embeddings and apply mean-pooling followed by a `tanh` dense projection layer $h$ to obtain the 768-dimensional intent representation $$\boldsymbol{I}_i \in \mathbb{R}^D$$:

$$\boldsymbol{z}_i = \text{mean-pooling}([\text{CLS}, T_1, \dots, T_M]), \qquad \boldsymbol{I}_i = \tanh(W_h \boldsymbol{z}_i + b_h)$$

We first pre-train this encoder using standard cross-entropy loss on the limited labeled known intents, then **discard the supervised classification head** and keep only the feature extractor. This single design choice gives k-means a semantically structured starting space without locking subsequent clustering into known-class decision boundaries.

### Estimating an unknown number of intents $K$

When the true cluster count $K$ is unknown, we initialize k-means with an intentionally oversized budget $$K^{\prime}$$ (for instance, twice the ground-truth count) over the pre-trained intent features. Because well-initialized representations group genuine intents into dense regions, spurious split clusters tend to be sparse. Dropping any cluster whose size falls below the expected mean size $$t = N / K^{\prime}$$ yields a simple, tuning-free estimate:

$$K = \sum_{i=1}^{K^{\prime}} \delta(\lvert S_i \rvert \ge t), \qquad t = \frac{N}{K^{\prime}}$$

where $$\delta(\cdot)$$ is the indicator function and $$\lvert S_i \rvert$$ is the number of utterances assigned to cluster $i$.

### Centroid alignment via the Hungarian algorithm

During self-supervised clustering, each epoch runs k-means on all training intent representations $$\{\boldsymbol{I}_i\}_{i=1}^N$$ to find centroids $$\boldsymbol{C} \in \mathbb{R}^{K \times D}$$ and hard assignments $$\{y_i\}_{i=1}^N$$:

$$\min_{\boldsymbol{C} \in \mathbb{R}^{K \times D}} \frac{1}{N} \sum_{i=1}^{N} \min_{y_i \in \{1, \dots, K\}} \|\boldsymbol{I}_i - \boldsymbol{C}_{y_i}\|_2^2$$

Notice what DeepCluster overlooks: the centroid matrix $$\boldsymbol{C}$$ summarizes the geometry of each intent cluster, and between consecutive epochs, centroids of the same semantic intent stay close in Euclidean space even when their indices shuffle. DeepAligned solves for the minimum-cost bijection $G$ between the previous epoch's centroids $$\boldsymbol{C}^l$$ and the current epoch's centroids $$\boldsymbol{C}^c$$ using the **Hungarian algorithm**, then remaps current assignments into consistent aligned pseudo-labels:

$$\boldsymbol{C}^c = G(\boldsymbol{C}^l), \qquad y_i^{\text{align}} = G^{-1}(y_i^c)$$

The network and pseudo-classifier $$\phi(\cdot)$$ then train jointly with standard cross-entropy loss against $$y_i^{\text{align}}$$:

$$\mathcal{L}_s = -\frac{1}{N} \sum_{i=1}^{N} \log \frac{\exp\big(\phi(\boldsymbol{I}_i)^{y_i^{\text{align}}}\big)}{\sum_{j=1}^{K} \exp\big(\phi(\boldsymbol{I}_i)^{j}\big)}$$

Because training uses unlabeled data, we monitor clustering quality after each epoch via the unsupervised **Silhouette Coefficient** and perform a final k-means pass for inference.

---

## Benchmarks across 150-intent CLINC and 77-intent BANKING

We evaluate DeepAligned on two challenging intent benchmarks — **CLINC** (22,500 queries across 150 intents in 10 domains; 113 known + 37 new) and **BANKING** (13,083 customer service queries across 77 fine-grained banking intents; 58 known + 19 new) — using 10% labeled training samples from known classes, averaged over 10 random seeds. All neural semi-supervised baselines share the exact same `bert-base-uncased` backbone.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Benchmark Explorer</div>
      <div class="widget-title">DeepAligned Across CLINC (150 Intents), BANKING (77 Intents), Ablations &amp; K Estimation</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="clinc">CLINC (150 Intents)</button>
      <button class="w-btn" type="button" data-w-tab="banking">BANKING (77 Intents)</button>
      <button class="w-btn" type="button" data-w-tab="ablation">Alignment Ablation</button>
      <button class="w-btn" type="button" data-w-tab="kpred">Unknown K Estimation</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="clinc">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned</strong> — NMI 93.89 · ARI 79.75</span><strong>86.49 ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — NMI 90.54 · ARI 65.02</span><strong>74.15 ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CDAC+ — NMI 86.65 · ARI 54.33</span><strong>69.89 ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — NMI 87.72 · ARI 59.92</span><strong>69.66 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-KCL — NMI 86.82 · ARI 58.79</span><strong>68.86 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DAC (Unsup.) / PCK-means — NMI 78.40 / 68.70</span><strong>55.94 / 54.61 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DCN / KM / DeepCluster (Unsup.) — NMI 75.66 / 70.89 / 65.58</span><strong>49.29 / 45.06 / 35.70 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:46%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="banking">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned</strong> — NMI 79.56 · ARI 53.64</span><strong>64.90 ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — NMI 75.68 · ARI 47.43</span><strong>61.14 ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-KCL — NMI 75.21 · ARI 46.72</span><strong>60.15 ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — NMI 76.55 · ARI 44.70</span><strong>56.51 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CDAC+ — NMI 72.25 · ARI 40.97</span><strong>53.83 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DCN / DEC (Unsup.) — NMI 67.54 / 67.78</span><strong>41.99 / 41.29 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:61%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>PCK-means / KM / DeepCluster — NMI 48.22 / 54.57 / 41.77</span><strong>32.66 / 29.55 / 20.69 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:42%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ablation">
    <div class="bar-row"><div class="bar-meta"><span><strong>With Pre-training + Alignment</strong> — CLINC ARI 79.75 · BANKING ACC 64.90</span><strong>86.49 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>With Pre-training + Reinitialization — CLINC ARI 45.67 · BANKING ACC 41.32</span><strong>55.80 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:62%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Without Pre-training + Alignment — CLINC ARI 14.10 · BANKING ACC 15.42</span><strong>28.63 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Without Pre-training + Reinitialization — CLINC ARI 9.63 · BANKING ACC 13.67</span><strong>23.02 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:26%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="kpred">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned (25% / 50% / 75% known)</strong> — CLINC (K=150, K′=300): Pred 122 / 130 / 129</span><strong>18.7% / 13.3% / 14.0% Err</strong></div><div class="bar-track"><div class="bar-val warm" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned (25% / 50% / 75% known)</strong> — BANKING (K=77, K′=154): Pred 66 / 64 / 67</span><strong>14.3% / 16.9% / 13.0% Err</strong></div><div class="bar-track"><div class="bar-val sage" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — CLINC Pred 94 / 131 / 195 · BANKING Pred 37 / 71 / 110</span><strong>37.3% / 12.7% / 30.0% CLINC Err</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — CLINC Pred 38 / 75 / 112 · BANKING Pred 19 / 38 / 58 (collapses to known K)</span><strong>75.0% / 50.0% / 25.3% CLINC Err</strong></div><div class="bar-track"><div class="bar-val muted" style="width:34%"></div></div></div>
  </div>
</div>

Two empirical findings stand out immediately. First, **centroid alignment is decisive**: with identical pre-training, replacing DeepCluster's random classifier reinitialization with Hungarian centroid alignment lifts CLINC accuracy from `55.80%` to `86.49%` (`+30.69` points) and BANKING accuracy from `41.32%` to `64.90%` (`+23.58` points). Second, when varying the known-class ratio from 75% down to 25% (Figure 3), baselines like BERT-MCL and BERT-DTC degrade sharply because their clustering objectives stay tied to labeled known classes, whereas DeepAligned maintains a steady lead across all three metrics.

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/clinc_curve.png' | relative_url }}" alt="Effect of varying the known-class ratio (25%, 50%, 75%) on NMI, ARI, and ACC on the CLINC dataset">
  <figcaption><strong>Figure 3:</strong> Sensitivity to the known-class ratio on CLINC (25%, 50%, 75%). While BERT-MCL and BERT-DTC drop sharply as fewer intents are known, DeepAligned stays consistently ahead across NMI, ARI, and ACC.</figcaption>
</figure>

---

## Why simple aligned pseudo-labels beat complex heuristics

Looking back across our open-world intent discovery line from [CDAC+](/blog/cdac/) to DeepAligned, three practical lessons carry over directly to modern representation clustering:

- **Use labeled data to shape the representation space, not to dominate the clustering objective.** Pre-training once and discarding the known-class head prevents the known intents from swallowing novel clusters when only 25% of categories are labeled.
- **Preserving classifier continuity across clustering iterations matters enormously.** Aligning k-means centroids across epochs takes negligible compute via the Hungarian algorithm, yet turns unstable self-supervised pseudo-labels into a `+23` to `+30` point accuracy gain over classifier reinitialization.
- **Over-clustering plus density pruning gives a robust estimate of unknown $K$.** Starting from $$K^{\prime} = 2K$$ and discarding clusters below $$N / K^{\prime}$$ avoids the instability of probe-set heuristics (BERT-DTC) and never collapses onto only the known classes (BERT-MCL), staying within roughly `13%–19%` error across both 77-intent and 150-intent benchmarks.

Read the full AAAI 2021 paper on [AAAI Proceedings](https://ojs.aaai.org/index.php/AAAI/article/view/17689/17496) ([arXiv:2012.08987](https://arxiv.org/abs/2012.08987)) or explore the open-source implementation in the [TEXTOIR toolkit](https://github.com/thuiar/TEXTOIR).
