---
layout: post
featured: true
title: "Why better answers earned less reward in HarnessRL"
seo_title: "HarnessRL · Adaptive rewards in open-ended RL"
last_modified_at: 2026-12-26 12:10:40 +0800
date: 2026-12-25 10:10:00 +0800
permalink: /blog/harnessrl/
lang: en
lang_label: "English"
venue: "ICLR 2027"
read_time: "9 min read"
math: false
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "Three concentric rings surround a glowing geometric network."
description: "Follow one science question through HarnessRL training and see how task sampling, temporary hints and scoring rules affect generalization in open-ended RL."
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

> What makes cellulose filter paper useful in analytical and clinical work?

We pulled this question from our science training set. If you were watching its reward curve, you might have stopped at step 130. The group of answers scored **100 out of 100** on average. Another 130 training steps later, the score was **32.8**.

We also had an independent judge compare the answers against the same fixed set of alternatives, without seeing the training rubric. By that measure, quality went **up from 58.1 to 61.0**.

The clue was in the two versions of the grading sheet. By step 260 the system had reinstated two checks about coupling chemistry. An explanation that once earned full credit could now miss most of the points.

**When the model and the test change together, how can we tell if the model is learning?** That question motivated [HarnessRL](https://arxiv.org/abs/2610.26426).

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="Single-task lifecycle trace showing sampling weight, rollout guidance, and rubric updates across 500 steps">
  <figcaption>For this one science question, the training rubric changed between steps 130 and 260. The independent judge kept the same set of reference answers throughout.</figcaption>
</figure>

## What can a perfect score teach a model?

A unit test can tell us whether a function returns the expected value. For a scientific explanation, we often break quality into smaller checks and add up their weighted scores. That list of checks is the rubric.

Group Relative Policy Optimization (GRPO) samples several answers to one question. It uses differences within that group to make higher-scoring responses more likely. The algorithm depends on those differences being informative.

Imagine that two answers both mention absorption. Only one explains why liquid moves along the fibers. If the rubric checks for the word “absorption,” that criterion gives the model no reason to learn the explanation.

How often does something like this happen? At step 500 of a fixed-rubric run with Qwen3.5-4B, we examined eight responses per prompt. That gives **28 pairs** per group. We compared the order implied by the training scores with a ranking from a separate judge applying a broad guideline for each domain.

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
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="Failure classes: blind, saturated, spurious">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="Failure class percentages and reward vs oracle divergence">
  </div>
  <figcaption>The rubric and independent judge often rank the same answers differently (left). Even as the training reward rises, the judge’s quality score can fall (right).</figcaption>
</figure>

## Who designs the next exercise?

The training log for the filter paper question shows how the system responded as the model improved.

1. **Step 30. Change what earns credit.** A broad chemistry criterion was too forgiving. The system made separate checks for the number of hydroxyl groups and the coupling chemistry.
2. **Step 55. Change what the model sees.** None of the sampled answers named the reaction. Another round of penalties would give the model little to imitate. The system temporarily supplied a criterion and reference material.
3. **Step 130. Change how often the question comes up.** Once the model met the target, the system removed the hints and reduced the sampling weight. Gaps later reappeared, making the task useful again.

We call the combination of **task sampling, generation guidance and grading criteria** the training harness. An inner loop updates model weights. An outer loop examines answers and their individual scores, looks up what happened on earlier attempts and related questions, and proposes a change to the harness.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL system architecture showing inner RL loop and outer Harness Evolver">
  <figcaption>The inner loop updates the policy. The outer loop uses the policy’s latest answers to revise the task mix, the hints and the rubric for the next round.</figcaption>
</figure>

## Testing a change before the model trains on it

A hint that practically gives away the answer will make the score jump. It may leave the model just as dependent on that hint next time.

Our just-in-time critic holds the current policy fixed and tries out a proposed hint. We want enough help to put a good answer within reach, without making the task trivial. For a rubric edit, the critic rescores **the same saved answers** under both versions. Does the answer that exploited a loophole still get credit?

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="Single-step HarnessRL walkthrough showing JIT Critic rejection and calibrated Round 2 acceptance">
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
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="Blind, saturated, and spurious failure curves across 500 training steps">
  <figcaption>For the 4B model, the three failure rates fell to 10.5%, 13.4% and 27.2%. Agreement with the independent judge rose from 38.4% to 48.9%, still less than half of all pairs.</figcaption>
</figure>

## What if we have only 17.5 hours?

Validation takes time. On the cluster we used for the 4B experiment, 100 steps took 4.3 hours with fixed rubrics and 6.7 with HarnessRL. On throughput alone, the fixed rubric wins.

Give both runs **17.5 cluster hours**. Fixed-rubric GRPO made it to step 400 and scored 43.8 on the external benchmarks. HarnessRL had taken only 250 steps and reached 49.8. Even letting the fixed run continue to its best checkpoint took 20.4 hours for a score of 43.9.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="Per-step compute breakdown and cluster hours to best OOD checkpoint">
  <figcaption>The left panel breaks down time per step. The right shows time to the best checkpoint. Both costs can change with the hardware, the policy and the frequency of validation.</figcaption>
</figure>

Looking back at the drop from 100 to 32.8, two things were particularly worth saving. The old answers let us compare two rubrics on identical text. The old rubric let us see which expectations had changed. A separate, fixed evaluation then told us whether the new policy had improved.

That last check is what interests me about [recursive self-improvement](/blog/self-evolution-survey/). Once a system can propose a better way to train, how will it find out when it was wrong?
