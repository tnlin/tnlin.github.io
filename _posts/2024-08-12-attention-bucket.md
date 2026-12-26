---
layout: post
featured: false
title: "How Attention Buckets handles tool descriptions in long prompts"
seo_title: "How Attention Buckets handles tool descriptions in long prompts"
date: 2024-08-12 09:00:00 +0800
last_modified_at: 2026-12-26 12:10:40 +0800
permalink: /blog/attention-bucket/
lang: en
lang_label: "English"
venue: "ACL 2024"
read_time: "6 min read"
math: false
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "Concentric brass and blue-steel optical rings focusing wavy incoming light beams into parallel golden rays"
description: "Attention Buckets combines next-token predictions from several RoPE settings. A lookup test and ToolBench results show how position can affect tool use."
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

“Reserve a meeting room for two hours.” The assistant selects the right tool and sends a duration of **2**. Buried in the tool documentation is a sentence saying that the duration must be in minutes. The booking expires before everyone has sat down.

In this hypothetical case, the tool description contains the answer and the conversion is easy. I’d try moving the line about units to several places in the prompt. If the answer flips between 2 and 120, the model’s use of that line depends on where it appears.

## Move the evidence and keep the question fixed

In [our ACL paper](https://aclanthology.org/2024.acl-long.601/), we isolated that effect with a lookup task. We gave the model a list of random identifiers paired with values and asked for the value of one identifier. The random keys make memorization unlikely. Padding lets us move the target while keeping the prompt length fixed.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/intro.png' | relative_url }}" alt="UUID key-value retrieval prompt, position-dependent accuracy fluctuations on Llama-2-7B, and RoPE oscillatory attention waveform">
  <figcaption>The middle plot shows measured retrieval accuracy as we move the target. Peaks and troughs in the simplified RoPE curve on the right suggest positions where retrieval might change.</figcaption>
</figure>

Why would some nearby positions work better than others? Many language models use **rotary position embeddings (RoPE)**. Before the model compares a query and a key, it rotates pairs of coordinates at different rates. The distance between tokens determines how far those rotations differ. At some distances the contributions reinforce one another. At others they partially cancel.

To isolate the positional effect, we derived a simplified curve with all query and key components set to one. Real attention also depends on the content of the prompt. The curve gives us positions to test.

We moved the target from a predicted peak near the middle of the prompt to a nearby trough. With 50 pairs and the default RoPE base of 10,000, retrieval accuracy fell from **47.6% to 44.0%**. With the base at 20,000, the corresponding figures were **82.6% and 80.4%**. A different base, 15,000, worked best in the 40-pair test. Which one should we pick for a real tool request?

## One prompt, several ways to encode distance

With **Attention Buckets**, we run the same model on the same prompt several times in parallel. The weights stay fixed. Each pass uses a different RoPE base, which changes how fast the coordinates rotate. The passes share the tokens already generated but can disagree about the next one.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/architecture.png' | relative_url }}" alt="Comparison of standard single-base Transformer decoding versus Attention Buckets parallel multi-base execution and confidence-weighted aggregation">
  <figcaption>At each step we combine the predictions, decode a single token and append it to the input for every pass.</figcaption>
</figure>

Imagine a simplified choice between two single-token answers, 2 and 120. One pass assigns 60% to 2 and 40% to 120. Another assigns 10% to 2 and 90% to 120.

We take each pass’s largest probability, 0.60 and 0.90, and apply a softmax across those values. This gives the passes weights of roughly 43% and 57%. The combined probability of **120** is about **69%**. In the actual decoder we do this across the entire vocabulary at every step.

The choice of bases matters too. We start at the training base and search for settings whose peaks fall near the troughs of those already chosen. For ToolBench this produced six bases, ranging from 10,000 to 25,000.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/base_selection.png' | relative_url }}" alt="Complementary RoPE base search aligning candidate peaks with existing troughs and stacked attention waveforms across six searched bases">
  <figcaption>Each row represents a different RoPE base. At the same distance, a peak in one row can offset a trough in another.</figcaption>
</figure>

## Did the model complete more tasks?

On ToolBench, we kept the 7B ToolLlama model, search procedure and API retriever fixed. Attention Buckets raised the **pass rate from 67.3% to 71.3%**. That’s the share of tasks the model completed. The **71.5% win rate** answers a different question. How often did a judge prefer the model’s solution to a ChatGPT-ReAct response?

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

## When I would pay for extra passes

The weights stay fixed, but running several versions of a context takes memory and computation. Confidence can also be misplaced. If every pass is sure the tool wants hours, averaging preserves the mistake.

For the meeting assistant, I’d vary the position of the unit and record the duration of each booking. I’d also try a cheaper fix, renaming the parameter `duration_minutes`. If the same position sensitivity keeps surfacing across tools, the cost of parallel decoding becomes easier to justify.
