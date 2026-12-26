---
layout: post
featured: false
title: "Attention Buckets: Why moving one line can change an AI’s answer"
seo_title: "Attention Buckets: Why moving one line can change an AI’s answer"
date: 2024-08-12 09:00:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/attention-bucket/
lang: en
lang_label: "English"
venue: "ACL 2024"
read_time: "6 min read"
math: false
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "Concentric brass and blue-steel optical rings focusing wavy incoming light beams into parallel golden rays"
description: "We moved a target entry in a list and watched retrieval accuracy change. Attention Buckets combines predictions made with different ways of encoding position."
keywords: ["Attention Buckets", "RoPE", "Rotary Position Embedding", "Tool Use", "ToolBench", "Context Awareness", "RAG", "LLM Inference", "ACL 2024", "Ting-En Lin"]
tags: ["Tool Use", "Long Context", "Attention", "ACL 2024"]
publication: attention-bucket
translations:
  - label: "English"
    lang: "en"
    url: "/blog/attention-bucket/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/attention-bucket/"
  - lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
  - lang: "x-default"
    url: "/blog/attention-bucket/"
faqs:
  - q: "Can Attention Buckets extend the context window?"
    a: "These experiments tested whether a model could use information already inside its context window. They don’t establish that it can handle longer inputs."
  - q: "Can one RoPE base perform as well as a combination?"
    a: "Sometimes. On Natural Questions with ten documents, a single base of 20,000 reached 50.28% accuracy. The best seven-base set in Table 7 reached 50.31%."
related_links:
  - title: "STRIDE (NeurIPS 2026)"
    url: "/blog/stride/"
    note: "How to give a solver a second chance when a sound first step leads to trouble later."
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl/"
    note: "How a model’s recent errors can guide the next round of training."
  - title: "MuEdit (NeurIPS 2026)"
    url: "/blog/muedit/"
    note: "Why the order of two updates can change what a model remembers."
---

A list contains 50 codes, each paired with a number. A language model has one job. Find the number next to a particular code.

Here’s a shortened example with made-up entries.

| Code | Number |
|:--|--:|
| K7 | 2 |
| R4 | 120 |
| M9 | 83 |

What number goes with **R4**? The answer is **120** wherever that row appears. Yet in [our lookup experiment](https://aclanthology.org/2024.acl-long.601/), moving the target a short distance near the middle of the list reduced accuracy from **47.6% to 44.0%**.

## What makes one position harder to read?

We used random identifiers so the model would have to consult the list. We kept the question and total input length fixed as we changed the position of the entry. That let us test how much the answer depended on where the relevant information appeared.

<figure class="blog-figure">
  <img width="2533" height="1170" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/intro.webp' | relative_url }}" alt="UUID key-value retrieval prompt, position-dependent accuracy fluctuations on Llama-2-7B, and RoPE oscillatory attention waveform">
  <figcaption>The middle plot shows actual lookup accuracy. Nearby positions can give quite different results. The curve on the right is a simplified prediction of how position affects the model’s attention.</figcaption>
</figure>

To answer the question, the model needs to connect “R4” at the end of the prompt to “R4” many lines earlier. One factor in that connection is the distance between the two pieces of text.

Many language models encode that distance with a technique called **RoPE**. A setting called the *base* affects which distances make it easier for the model to focus on a particular entry. Change the base and the difficult positions can move.

In the 50-pair experiment, the drop from 47.6% to 44.0% occurred with the default base of 10,000. With a base of 20,000, the corresponding scores were **82.6% and 80.4%**. But in a list of 40 pairs, 15,000 worked best. We can’t count on knowing the best setting for the next request.

## Can several settings work together?

**Attention Buckets** runs the same model on the same text in parallel with different RoPE bases. Each run predicts the next small piece of text, called a *token*. We combine those predictions and give every run the same chosen token before moving on.

<figure class="blog-figure">
  <img width="2183" height="1338" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/architecture.webp' | relative_url }}" alt="Comparison of standard single-base Transformer decoding versus Attention Buckets parallel multi-base execution and confidence-weighted aggregation">
  <figcaption>At each step we combine the predictions, decode a single token and append it to the input for every pass.</figcaption>
</figure>

Back to R4. For illustration, suppose the only possible next tokens are 2 and 120. The two runs disagree.

| Run | Probability of 2 | Probability of 120 |
|:--|--:|--:|
| First | 60% | 40% |
| Second | 10% | 90% |

The second run is more confident, so it gets a little more weight. The combined probability of **120** is about **69%**. The real model considers its whole vocabulary at each step.

<details class="faq-item">
  <summary>How we get 69% and choose the RoPE settings</summary>
  <div class="faq-answer">We take the highest probability from each run, 0.60 and 0.90. Applying softmax converts these numbers into weights of about 43% and 57%. The weighted average for 120 is roughly 0.43 × 40% + 0.57 × 90%.<br><br>Rotary position embeddings (RoPE) rotate pairs of coordinates at different speeds before the model compares two pieces of text. At some distances the contributions reinforce each other. At others they partly cancel. Setting all query and key components to 1 gives us a simple curve for each base. We look for bases whose peaks fall near other bases’ troughs. On ToolBench we used six bases from 10,000 to 25,000.</div>
</details>

<figure class="blog-figure">
  <img width="2479" height="1005" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/base_selection.webp' | relative_url }}" alt="Complementary RoPE base search aligning candidate peaks with existing troughs and stacked attention waveforms across six searched bases">
  <figcaption>Each row represents a different RoPE base. At the same distance, a peak in one row can offset a trough in another.</figcaption>
</figure>

## Can this help an AI use tools?

An AI choosing a software tool has a similar lookup problem. It may need a single line from a long list of instructions to call the right function. We tested whether better use of those instructions helped it finish the task.

On ToolBench we kept the 7B ToolLlama model, search method and tool retriever fixed. Attention Buckets raised the **pass rate from 67.3% to 71.3%**. A separate **71.5% win rate** measures how often a judge preferred its solution to a ChatGPT-ReAct response.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Tool use and retrieval</div>
      <div class="widget-title">Compare within the same evaluation</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="tb">ToolBench · pass rate</button>
      <button class="w-btn" type="button" data-w-tab="inf">Decoding options</button>
      <button class="w-btn" type="button" data-w-tab="ta">ToolAlpaca</button>
      <button class="w-btn" type="button" data-w-tab="rag">10 documents</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="tb">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT</span><strong>66.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT + AB</span><strong>68.0%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever + AB</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>AB stands for Attention Buckets. With retrieval enabled, the win rate against ChatGPT-ReAct rose from 63.1% to 71.5%.</p>
  </div>
  <div class="w-panel" data-w-panel="inf">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Average curves first</span><strong>56.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:56%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Sorting</span><strong>67.8%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Universal Self-Consistency</span><strong>68.1%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Buckets</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>ToolBench pass rate using the same retriever. Universal Self-Consistency selects a response after generating multiple full answers.</p>
  </div>
  <div class="w-panel" data-w-panel="ta">
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B</span><strong>60.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B + AB</span><strong>65.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B</span><strong>70.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B + AB</span><strong>74.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:74%"></div></div></div>
    <p>Overall results from the simulated tool environment in Appendix E.</p>
  </div>
  <div class="w-panel" data-w-panel="rag">
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · Llama 2 7B</span><strong>48.5%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48.5%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · + AB</span><strong>50.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:50.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · Llama 2 7B</span><strong>51.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:51.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · + AB</span><strong>53.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:53.1%"></div></div></div>
    <p>With ten retrieved documents per question, accuracy rose by 1.8 percentage points on Natural Questions and 1.4 on WebQA.</p>
  </div>
</div>

Could we save computation by averaging the positional curves first and running the model just once? In [Table 3](https://aclanthology.org/2024.acl-long.601.pdf#page=8), that shortcut brought the pass rate down to 56.0%. The order matters. Each pass needs a chance to process the prompt before we combine its prediction with the others.

## When is the extra work worth it?

Each additional run takes memory and computation. If every run confidently gives R4 the value 2, averaging the predictions won’t recover 120.

I’d test the same question with the relevant entry in several places. If accuracy changes with position, it’s worth comparing Attention Buckets with a simpler fix, shortening the list or retrieving only the most relevant entries first.
