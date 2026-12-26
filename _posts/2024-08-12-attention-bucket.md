---
layout: post
featured: false
category_key: rl
category_label: "Reinforcement Learning"
title: "Attention Buckets: When a Tool Works Only in the Right Position"
seo_title: "Attention Buckets: When a Tool Works Only in the Right Position"
subtitle: "A tool expects minutes. The model sends hours. Before rewriting the instructions, try moving the line that specifies the unit."
card_summary: "A tool expects minutes. The model sends hours. Before rewriting the instructions, try moving the line that specifies the unit."
date: 2024-08-12 09:00:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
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
  - q: "Does this increase the maximum input length?"
    a: "The experiments ask how reliably the model uses information within the supplied prompt. Extending the context window would require its own evaluation."
  - q: "Is a single well-chosen base competitive?"
    a: "Sometimes. On Natural Questions with ten documents, a single base of 20,000 reached 50.28% accuracy. The best seven-base set in Table 7 reached 50.31%."
related_links:
  - title: "STRIDE (NeurIPS 2026)"
    url: "/blog/stride/"
    note: "What happens when a verifier can tell the solver where to try again?"
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl/"
    note: "How should training tasks change as the learner improves?"
  - title: "MuEdit (NeurIPS 2026)"
    url: "/blog/muedit/"
    note: "How the order of model edits changes which facts survive."
---

“Reserve a meeting room for two hours.” The assistant selects the right tool and sends a duration of **2**. Buried in the tool documentation is a sentence saying that the duration must be in minutes. The booking expires before everyone has sat down.

This is an illustrative failure. The tool description is available and the conversion is easy. I would start by moving the line about units to several places in the prompt. If the answer flips between 2 and 120, something about the position is affecting which information the model uses.

## Move the evidence and keep the question fixed

In [our ACL paper](https://aclanthology.org/2024.acl-long.601/), we stripped the task down to a lookup. Give the model a list of random identifiers and their values. Ask for the value of one key. The identifiers make memorized answers unlikely, and padding lets us change the target’s position while keeping the prompt length fixed.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/intro.png' | relative_url }}" alt="UUID key-value retrieval prompt, position-dependent accuracy fluctuations on Llama-2-7B, and RoPE oscillatory attention waveform">
  <figcaption>The middle plot shows how often retrieval worked at each target location. The last plot shows a simplified calculation for RoPE. Use the latter to choose test positions, then check what the model actually retrieves.</figcaption>
</figure>

Why would some nearby positions work better than others? Many language models use **rotary position embeddings (RoPE)**. Before the model compares a query and a key, it rotates pairs of coordinates at different rates. The distance between tokens determines how far those rotations differ. At some distances the contributions reinforce one another. At others they partially cancel.

To isolate the positional effect, we derived a simplified curve with all query and key components set to one. Real attention also depends on the content of the prompt. The curve gives us positions to test.

We moved the target from a predicted peak near the middle of the prompt to a nearby trough. With 50 pairs and the default RoPE base of 10,000, retrieval accuracy fell from **47.6% to 44.0%**. With the base at 20,000, the corresponding figures were **82.6% and 80.4%**. A different base, 15,000, worked best in the 40-pair test. Which one should we pick for a real tool request?

## One prompt, several ways to encode distance

**Attention Buckets** reads the same prompt with the same frozen weights in parallel. Each pass uses a different RoPE base, which changes the rotation rates. The passes agree on the tokens they have already generated. They can disagree about which token should come next.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/architecture.png' | relative_url }}" alt="Comparison of standard single-base Transformer decoding versus Attention Buckets parallel multi-base execution and confidence-weighted aggregation">
  <figcaption>Trace the arrows on the right to the point where the predictions merge. A single token is decoded there and becomes part of the history for every pass.</figcaption>
</figure>

Imagine a simplified choice between two single-token answers, 2 and 120. One pass assigns 60% to 2 and 40% to 120. Another assigns 10% to 2 and 90% to 120.

We take each pass’s largest probability, 0.60 and 0.90, and apply a softmax across those values. This gives the passes weights of roughly 43% and 57%. The combined probability of **120** is about **69%**. In the actual decoder we do this across the entire vocabulary at every step.

The choice of bases matters too. We start at the training base and search for settings whose peaks fall near the troughs of those already chosen. For ToolBench this produced six bases, ranging from 10,000 to 25,000.

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/base_selection.png' | relative_url }}" alt="Complementary RoPE base search aligning candidate peaks with existing troughs and stacked attention waveforms across six searched bases">
  <figcaption>Look down a vertical slice of the stacked curves. A distance near a trough in one row can sit near a peak in another. The search tries to make such overlaps common.</figcaption>
</figure>

## Did more requests succeed?

On ToolBench, we held the 7B ToolLlama model, search procedure and API retriever fixed. With Attention Buckets the **pass rate rose from 67.3% to 71.3%**. Pass rate measures task completion. The separate win rate asks a judge to compare a solution with a ChatGPT-ReAct response. A 71.5% win rate here describes that particular comparison.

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
    <p>AB stands for Attention Buckets. With the retriever, the separate win rate against ChatGPT-ReAct rose from 63.1% to 71.5%.</p>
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
    <p>Accuracy with ten retrieved documents per question. The gains were 1.8 and 1.4 percentage points.</p>
  </div>
</div>

A useful control in [Table 3](https://aclanthology.org/2024.acl-long.601.pdf#page=8) was to average the positional curves before running the model just once. The pass rate fell to 56.0%. Combining predictions after the model has processed each version of the prompt made a substantial difference here.

## When I would pay for extra passes

The weights stay fixed, but running several versions of a context takes memory and computation. Confidence can also be misplaced. If every pass is sure the tool wants hours, averaging preserves the mistake.

For the meeting assistant I would first run the position test, record the actual bookings and measure how often the unit changes. Then I would compare parallel decoding with a much cheaper intervention, placing the unit in the parameter name itself, such as `duration_minutes`. A recurring sensitivity to position across many tools makes a stronger case for the added inference cost.
