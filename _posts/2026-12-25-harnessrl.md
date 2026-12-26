---
layout: post
featured: true
title: "Why a better answer can earn a lower reward in HarnessRL"
seo_title: "HarnessRL · Adaptive rewards in open-ended RL"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2026-12-25 10:10:00 +0800
permalink: /blog/harnessrl/
lang: en
lang_label: "English"
venue: "ICLR 2027"
read_time: "9 min read"
math: false
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "Three concentric rings surround a glowing geometric network."
description: "Two interview reminders illustrate how HarnessRL adapts training tasks, hints and scoring rules. We test progress with a fixed set of independent benchmarks."
keywords: ["HarnessRL", "Open-Ended RL", "Rubric-Based RL", "GRPO", "Reward Hacking", "Training Harness", "ICLR 2027", "Ting-En Lin", "Qwen-Character"]
tags: ["Reinforcement Learning", "Open-Ended RL", "Rubric Rewards", "GRPO"]
publication: harnessrl
translations:
  - label: "English"
    lang: "en"
    url: "/blog/harnessrl/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/harnessrl-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/harnessrl-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/harnessrl/"
  - lang: "zh-Hans"
    url: "/blog/harnessrl-zh/"
  - lang: "zh-Hant"
    url: "/blog/harnessrl-zh-tw/"
  - lang: "x-default"
    url: "/blog/harnessrl/"
faqs:
- q: Why keep the independent judge out of training?
  a: We needed a stable reference as the training rubric changed. If we optimized against that judge as well, we would need another way to check whether the model had learned its quirks.
- q: Does a deployed model need the hints?
  a: We remove the training hints for evaluation. That lets us test whether models can apply what they practiced to unfamiliar prompts unaided.
- q: How does this relate to recursive self-improvement?
  a: A policy’s behavior informs the design of its next round of training. Researchers still set the task pool, the broad goals and the tests for accepting a change. Choosing long-term goals autonomously is a separate open question.
related_links:
- title: LLM Self-Evolution Survey
  url: /blog/self-evolution-survey/
  note: "How to tell whether a model has learned from feedback once the hint disappears."
- title: DAIF
  url: /blog/daif/
  note: "When would a critique teach the model more than a rewrite?"
- title: STRIDE
  url: /blog/stride/
  note: "How a verifier decides where a solver should restart."
---

Suppose you ask an AI assistant to text a job candidate. The interview is tomorrow at 3 p.m., in Room 302, with Maya. You want all three details in the message.

> **First draft**   Your interview is tomorrow at 3 p.m.
>
> **Second draft**   Your interview is tomorrow at 3 p.m. in Room 302.

The second draft tells the candidate where to go. Both leave out whom to ask for. Now imagine that, early in training, the only check was whether the message gave the right time.

| What the grader checks | First draft | Second draft |
|:--|:--:|:--:|
| Time only | 1/1 | 1/1 |
| Time, room and interviewer | 1/3 | 2/3 |

Compare the first draft under the old rule with the second under the new one. **The message got more useful, but the score fell from 100% to 67%.** Compare them under the same three checks and the improvement is obvious.

This example illustrates two jobs that a single score can struggle to do. During training, we want the grader to notice what the model still misses. To measure progress, we need a test that stays the same.

In [HarnessRL](https://arxiv.org/abs/2610.26426), we let the system adjust which tasks the model practices, what hints it gets and how its answers are scored. We then remove the hints and test the model on new questions. On five external benchmarks, the 4B model averaged **49.8**, up from **43.9** with fixed grading rules.

## What happens when every draft gets full credit?

In reinforcement learning, the training score is called a *reward*. One widely used method, GRPO, has the model write several answers to the same question. It compares their rewards and makes higher-scoring answers more likely next time.

If every draft mentions the time, the first row of our table gives them all the same reward. The model gets no signal to include the room. The second row rewards that improvement and exposes the next omission, the interviewer’s name.

How often does a score fail to distinguish two answers in practice? We trained Qwen3.5-4B for 500 steps with a fixed set of checks, called a *rubric*. At step 500 we took eight answers per question and compared all **28 pairs**. An independent judge ranked each pair using broader guidelines for the task. We checked how often the training scores agreed.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">Fixed rubric · Step 500</div><div class="widget-title">What can go wrong in a pair?</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">Low tie · 12.0%</button><button type="button" class="w-btn" data-w-tab="t1">High tie · 15.6%</button><button type="button" class="w-btn" data-w-tab="t2">Disagreement · 34.0%</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>What we see</h4><p>Both answers receive the same score below 50.</p></div><div class="w-box"><h4>What to try</h4><p>A hint about the missing step might help the model sample one good explanation to learn from.</p></div></div><p>We call this pair blind. Two tied responses need not imply a tie across the entire group.</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>What we see</h4><p>Both scores are identical and at least 50.</p></div><div class="w-box"><h4>What to try</h4><p>If several groups show mastery, sample the task less often and spend that time elsewhere.</p></div></div><p>We call this saturation. Adding helpful hints can bring it on sooner.</p></div>
<div class="w-panel" data-w-panel="t2"><div class="w-grid-2"><div class="w-box"><h4>What we see</h4><p>The rubric separates the answers. The independent judge ties them or prefers the other answer.</p></div><div class="w-box"><h4>What to try</h4><p>Check what earns credit. An answer can use all the right keywords and get causality backwards.</p></div></div><p>This category includes outright reversals, which account for 19.8% of all pairs.</p></div>
  </div>
</div>

Those three categories add up to **61.6%**. That is the share of pairs without a reliable ordering under this diagnostic at the end of the run. It tells us very little about how many individual answers were factually wrong.

<figure class="blog-figure">
  <div class="figure-pair">
    <img width="2544" height="667" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-cards.webp' | relative_url }}" alt="Failure classes: blind, saturated, spurious">
    <img width="2554" height="983" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-curves.webp' | relative_url }}" alt="Failure class percentages and reward vs oracle divergence">
  </div>
  <figcaption>The rubric and independent judge often rank the same answers differently (left). Even as the training reward rises, the judge’s quality score can fall (right).</figcaption>
</figure>

## When the model improves, what should change in training?

In the interview example, we could add a check for the room. If every draft still omits it, we could offer a temporary hint. Once the model consistently includes it on its own, we can spend that time on other tasks. We call these three decisions about grading, guidance and task selection the *training harness*.

Here is what the system actually did on one science question in the paper. The model had to explain why a particular material works in lab tests.

1. **Change what earns credit.** At step 30, the system replaced a vague requirement with two specific checks. One asked the model to name a chemical reaction.
2. **Offer a hint.** At step 55, none of the answers named the reaction. A penalty alone could never show the model a successful attempt. The system supplied the relevant criterion and reference material.
3. **Practice the task less often.** At step 130, the model met the target. The system withdrew the hint and reduced the chance of drawing that question again.

By step 260, the system had restored two checks that had previously been removed. The average training reward for this question fell from **100 to 32.8**. An independent judge compared both sets of answers against the same reference answers and gave the later group a higher quality score, **61.0 versus 58.1**. Those two scores tell us about this question alone.

<figure class="blog-figure">
  <img width="2564" height="1257" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-case-trace.webp' | relative_url }}" alt="Single-task lifecycle trace showing sampling weight, rollout guidance, and rubric updates across 500 steps">
  <figcaption>For this one science question, the training rubric changed between steps 130 and 260. The independent judge kept the same set of reference answers throughout.</figcaption>
</figure>

<figure class="blog-figure">
  <img width="2555" height="1620" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/motivation.webp' | relative_url }}" alt="HarnessRL system architecture showing inner RL loop and outer Harness Evolver">
  <figcaption>The inner loop updates the policy. The outer loop uses the policy’s latest answers to revise the task mix, the hints and the rubric for the next round.</figcaption>
</figure>

## Testing a change before the model trains on it

A hint that says “Copy this sentence, including Maya’s name” makes the task easy. A hint that asks “Will the candidate know whom to ask for?” leaves the model to find the name and decide how to include it. We want to see whether that smaller nudge helps.

Our just-in-time critic holds the current policy fixed and tries out a proposed hint. We want enough help to put a good answer within reach, without making the task trivial. For a rubric edit, the critic rescores **the same saved answers** under both versions. Does the answer that exploited a loophole still get credit?

<figure class="blog-figure">
  <img width="2548" height="2017" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/pipeline-elegant.webp' | relative_url }}" alt="Single-step HarnessRL walkthrough showing JIT Critic rejection and calibrated Round 2 acceptance">
  <figcaption>On a writing task, a hint raised the score by 31.7 points. That exceeded the limit set during calibration, so the critic rejected the hint and accepted a revised version on the second try.</figcaption>
</figure>

Removing the critic dropped the 4B model’s average on external benchmarks from 49.8 to 45.9. It also changed how often the system undid a recent edit to the same criterion. In the last 100 steps, that reversal rate was **1.6% with the critic and 14.1% without it**.

## Take away the hints and change the questions

We tested the policies without guidance on five external benchmarks spanning medicine, science, writing, role-play and instruction following. Here are the mean scores at each method’s best out-of-distribution checkpoint.

| Training method | 4B | 9B |
|:--|--:|--:|
| Fixed-rubric GRPO | 43.9 | 51.4 |
| AMARIS++ | 47.0 | 54.2 |
| **HarnessRL** | **49.8** | **57.3** |

AMARIS++ also adjusts task sampling, guidance and grading. Comparing the two systems helps us estimate how much the validation step and the memory of past changes contribute together.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">External benchmarks · Table 2</div><div class="widget-title">Where does the difference come from?</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">Qwen3.5-4B</button><button type="button" class="w-btn" data-w-tab="t1">Qwen3.5-9B</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>AMARIS++ · 47.0</h4><p>Medicine 44.1, science 32.3, writing 70.6, role-play 54.0, instructions 34.1.</p></div><div class="w-box"><h4>HarnessRL · 49.8</h4><p>Medicine 46.5, science 35.4, writing 73.0, role-play 56.6, instructions 37.5.</p></div></div><p>The largest gap at 4B was 3.4 points on instruction following.</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>AMARIS++ · 54.2</h4><p>Medicine 56.0, science 38.4, writing 75.2, role-play 61.2, instructions 40.1.</p></div><div class="w-box"><h4>HarnessRL · 57.3</h4><p>Medicine 58.9, science 41.6, writing 78.3, role-play 63.9, instructions 43.6.</p></div></div><p>The average gap at 9B was 3.1 points. Compare scores within each domain, since the benchmarks use different grading procedures.</p></div>
  </div>
</div>

<figure class="blog-figure">
  <img width="2554" height="715" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-signal-classes.webp' | relative_url }}" alt="Blind, saturated, and spurious failure curves across 500 training steps">
  <figcaption>For the 4B model, the three failure rates fell to 10.5%, 13.4% and 27.2%. Agreement with the independent judge rose from 38.4% to 48.9%, still less than half of all pairs.</figcaption>
</figure>

## What if we have only 17.5 hours?

Validation takes time. On the cluster we used for the 4B experiment, 100 steps took 4.3 hours with fixed rubrics and 6.7 with HarnessRL. On throughput alone, the fixed rubric wins.

Give both runs **17.5 cluster hours**. Fixed-rubric GRPO made it to step 400 and scored 43.8 on the external benchmarks. HarnessRL had taken only 250 steps and reached 49.8. Even letting the fixed run continue to its best checkpoint took 20.4 hours for a score of 43.9.

<figure class="blog-figure">
  <img width="2557" height="896" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-efficiency.webp' | relative_url }}" alt="Per-step compute breakdown and cluster hours to best OOD checkpoint">
  <figcaption>The left panel breaks down time per step. The right shows time to the best checkpoint. Both costs can change with the hardware, the policy and the frequency of validation.</figcaption>
</figure>

For the interview reminder, I would run two tests. First, keep the drafts and change the grading rules. Does the new grader prefer the draft that includes the room? Then keep the rules and change the task. Ask both models to write a reminder for a campus tour. Which one includes the meeting point and the guide’s name without a hint?

That last check is what interests me about [recursive self-improvement](/blog/self-evolution-survey/). Once a system can propose a better way to train, how will it find out when it was wrong?
