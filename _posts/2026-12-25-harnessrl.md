---
layout: post
featured: true
category_key: rl
category_label: "Reinforcement Learning"
title: "HarnessRL: Co-Evolving the Training Harness for Open-Ended RL"
seo_title: "HarnessRL (ICLR 2027): Co-Evolving the Training Harness for Open-Ended RL"
subtitle: "In rubric-based GRPO, 61.6% of rollout pairs carry broken learning signals. HarnessRL co-evolves task sampling, rollout guidance, and rubrics behind a Just-in-Time Critic — improving OOD accuracy while reducing total training compute."
card_summary: "Auditing rubric-based GRPO reveals 61.6% of rollout pairs fail. Co-evolving sampling, guidance, and rubrics with a Just-in-Time Critic improves OOD generalization in fewer cluster hours."
date: 2026-12-25 10:10:00 +0800
permalink: /blog/harnessrl/
lang: en
lang_label: "English"
venue: "ICLR 2027"
read_time: "7 min read"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "Illustration of HarnessRL's three co-evolving training harness interfaces"
description: "Research blog on HarnessRL (ICLR 2027): diagnosing blind, saturated, and spurious rubric rewards in open-ended GRPO (61.6% of rollout pairs) and co-evolving task sampling, rollout guidance, and rubrics with a Just-in-Time Critic."
keywords: ["HarnessRL", "Open-Ended RL", "Rubric-Based RL", "GRPO", "Reward Hacking", "Training Harness", "ICLR 2027", "Ting-En Lin", "Qwen-Character"]
tags: ["Reinforcement Learning", "Open-Ended RL", "Rubric Rewards", "GRPO"]
paper_title: "HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL"
paper_url: "https://arxiv.org/abs/2610.26426"
code_url: "https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL"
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
  - q: "What problem does HarnessRL solve in rubric-based RL (GRPO)?"
    a: "In open-ended domains such as medicine, science, creative writing, and role-play, static rubric-based GRPO suffers from three failure modes covering 61.6% of rollout pairs: blind criteria (all rollouts fail, 12.0%), saturated tasks (all rollouts pass, 15.6%), and spurious criteria (higher rubric scores do not reflect higher true quality, 34.0%). HarnessRL co-evolves task sampling, rollout guidance, and rubric criteria jointly to address all three simultaneously."
  - q: "Why isn't adapting only the rubric or only rollout guidance enough?"
    a: "Adapting a single knob pushes the failure into another interface. Adding rollout guidance over a fixed rubric accelerates task saturation (15.6% to 17.1%), while tightening rubrics without guidance pushes criteria beyond the policy's exploration reach (increasing blind pairs from 12.0% to 13.3%)."
  - q: "What role does the Just-in-Time (JIT) Critic play?"
    a: "Before any proposed harness edit is committed, the JIT Critic evaluates its effect on the current frozen policy and accepts edits only within calibrated acceptance bands. Removing the JIT Critic lowers Qwen3.5-4B OOD performance from 49.8 to 45.9 and increases rubric reversals from 1.6% to 14.1%."
  - q: "Does the harness evolver increase total training cost?"
    a: "No. Although HarnessRL uses 1.6× more compute per step than vanilla GRPO (6.7 vs. 4.3 cluster hours per 100 steps), it reaches its peak OOD checkpoint at step 250 in 17.5 cluster hours — fewer total hours than GRPO (step 475, 20.4 cluster hours)."
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM (ICLR 2026 Oral)"
    url: "/blog/p-genrm/"
    note: "Personalized generative reward models with test-time user-based scaling."
  - title: "Duplex Conversation (KDD 2022)"
    url: "/blog/duplex-conversation/"
    note: "Multimodal turn-taking, backchanneling, and barge-in detection for spoken dialogue."
---

Reinforcement learning has made rapid progress in math and coding because unit tests and symbolic verifiers give crisp pass/fail signals. Outside verifiable domains — clinical QA, scientific explanation, writing, role-play, and open-ended instruction following — post-training relies on **natural-language rubrics** scored by an LLM judge.

In practice, rubric-based RL often looks healthy on the training dashboard while degrading on real evaluations. As the policy improves, the training setup around it — which tasks it samples, how it explores, and how rubrics score responses — stays frozen. In **HarnessRL** (ICLR 2027), we audit why static rubric RL stalls and show that **co-evolving the entire training harness alongside the policy** improves both out-of-distribution generalization and total cluster efficiency.

<div class="takeaway-box">
  <div class="takeaway-title">At a Glance</div>
  <ul>
    <li><strong>The Diagnosis:</strong> Auditing a 500-step GRPO run reveals that <strong>61.6% of rollout pairs</strong> produce broken gradients — blind (12.0%), saturated (15.6%), or spurious (34.0%).</li>
    <li><strong>The Approach:</strong> Treat task sampling ($p_t$), temporary rollout guidance ($g_t$), and rubrics ($c_t$) as a coupled harness updated by a dual-index memory and verified on the frozen policy by a <strong>Just-in-Time (JIT) Critic</strong>.</li>
    <li><strong>The Outcome:</strong> On Qwen3.5-4B and Qwen3.5-9B, HarnessRL outperforms the strongest adaptive baseline by <strong>+2.8 to +3.1 OOD points</strong> (+5.9 over GRPO) while reaching peak OOD in <strong>fewer total cluster hours</strong> (17.5 vs. 20.4 hrs).</li>
  </ul>
</div>

---

## 1. The Problem: Why Static Rubrics Break Down Mid-Training

To understand why training reward rises while real quality plateaus, we audited a 500-step rubric-based GRPO run on Qwen3.5-4B against a stronger, rubric-free Oracle Judge (Claude Sonnet 5; human consensus Kendall's $\tau = 0.82$).

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="Failure classes: blind, saturated, spurious">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="Failure class percentages and reward vs oracle divergence">
  </div>
  <figcaption><strong>Figure 1:</strong> Left: comparing rubric score ($S$) against rubric-free Oracle quality ($Q$) partitions rollout pairs into three failure modes. Right: 61.6% of rollout pairs in static GRPO are broken (12.0% blind, 15.6% saturated, 34.0% spurious including 19.8% inverted), causing training reward to climb after true Oracle quality peaks around step 200.</figcaption>
</figure>

The audit surfaces a clean structural insight: **different failure modes live in different parts of the RL loop**, and fixing only one knob shifts the failure elsewhere:

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Interactive Diagnosis</div>
      <div class="widget-title">Inspect the Three Failure Modes &amp; Why Single-Knob Fixes Fail</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="spurious">Spurious (34.0%)</button>
      <button class="w-btn" type="button" data-w-tab="saturated">Saturated (15.6%)</button>
      <button class="w-btn" type="button" data-w-tab="blind">Blind (12.0%)</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="spurious">
    <div class="w-grid-3">
      <div class="w-box"><h4>What Happens</h4><p>Rubrics separate responses, but <strong>19.8% of pairs are ranked backwards</strong>. The policy farms points via opening praise, verbosity, or declaring "all requirements met."</p></div>
      <div class="w-box"><h4>Why Single Fixes Fall Short</h4><p>Tightening rubrics alone (EvoRubric / AMARIS) pushes new criteria out of the policy's reach, driving <strong>blind pairs up</strong> (12.0% &rarr; 13.3%).</p></div>
      <div class="w-box"><h4>HarnessRL Response &rarr; Rubric ($c_t$)</h4><p>Refines criteria via <code>rewrite / split / merge / create / delete</code> with locked anchors, verified by the JIT Critic ($\Delta_c \in [3.1, 28.0]$ must lower the hacked group's score).</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="saturated">
    <div class="w-grid-3">
      <div class="w-box"><h4>What Happens</h4><p>Every rollout passes ($S = [\checkmark,\checkmark,\checkmark,\checkmark]$). Group variance collapses to zero, producing zero GRPO advantage and wasted GPU cycles.</p></div>
      <div class="w-box"><h4>Why Single Fixes Fall Short</h4><p>Adding rollout guidance over a static rubric (RuscaRL) saturates tasks even faster, pushing <strong>saturated pairs up</strong> (15.6% &rarr; 17.1%).</p></div>
      <div class="w-box"><h4>HarnessRL Response &rarr; Sampling ($p_t$)</h4><p>Down-weights mastered tasks ($1.0 \to 0.61 \to 0.38 \to 0.17$) with importance-sampling correction $u_t = 1/(Np_t^i)$ to keep the RL objective unbiased.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="blind">
    <div class="w-grid-3">
      <div class="w-box"><h4>What Happens</h4><p>Every rollout fails ($S = [\times,\times,\times,\times]$). On-policy sampling never discovers the rewarded behavior; zero variance again yields zero gradient.</p></div>
      <div class="w-box"><h4>Why Single Fixes Fall Short</h4><p>Static prompt scaffolds overfit the policy to training cues and yield minimal out-of-distribution transfer (+0.4 OOD vs. GRPO).</p></div>
      <div class="w-box"><h4>HarnessRL Response &rarr; Guidance ($g_t$)</h4><p>Temporarily mounts <code>&lt;criterion&gt;</code>, <code>&lt;reference&gt;</code>, or <code>&lt;critique&gt;</code> hints inside $\Delta_g \in [10.2, 28.0]$, then withdraws them completely once mastered ($g_t = \emptyset$ at test time).</p></div>
    </div>
  </div>
</div>

---

## 2. Our Approach: Co-Evolving the Harness Behind a JIT Critic

Instead of treating rubrics, sampling, and guidance as separate heuristics, HarnessRL formalizes the training environment around the policy as a three-interface **Training Harness** $\mathcal{H}_t = (p_t, g_t, c_t)$ updated by an outer **Harness Evolver ($\mathcal{E}$)** backed by **Memory ($\mathcal{M}$)**.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL system architecture showing inner RL loop and outer Harness Evolver">
  <figcaption><strong>Figure 2:</strong> HarnessRL architecture. The inner GRPO loop samples tasks from $p_t$, generates rollouts under temporary guidance $g_t$, and scores them under $c_t$. The outer Evolver reads Memory $\mathcal{M}$ to attribute failures, propose targeted edits, and verify them before committing.</figcaption>
</figure>

Making a training environment mutable is notoriously unstable — naive self-modifying loops oscillate or inject noisy rubrics. Two design choices make co-evolution reliable in practice:

1. **Dual-Index Harness Memory ($\mathcal{M}$):** A *Time Index* tracks each task's multi-step trajectory so single-step rollout noise does not trigger needless edits. A *Semantics Index* (`bge-base-en-v1.5`, cosine $\ge 0.82$) retrieves successful trajectories from semantically related tasks as cross-task donors — supplying **58%** of accepted `<reference>` scaffolds and lifting critic acceptance from **44% to 71%**.
2. **Just-in-Time (JIT) Critic:** We strictly decouple *proposing* a harness edit from *committing* it. Before an edit enters the next RL step, the JIT Critic measures its effect on the **current frozen policy** (allowing up to $B=3$ revision rounds). Guidance that is too strong ($\Delta_g > 28.0$, giving away the answer) or rubric edits that fail to close a gaming loophole ($\Delta_c < 3.1$) are rejected immediately.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="Single-step HarnessRL walkthrough showing JIT Critic rejection and calibrated Round 2 acceptance">
  <figcaption><strong>Figure 3:</strong> Step-by-step trace on a writing task. In Round 1, the JIT Critic rejects overly strong guidance ($\Delta_g = +31.7$) and an ineffective rubric edit ($\Delta_c = -0.4$), steering Round 2 into calibrated updates. Across training, Memory + JIT Critic cuts rubric reversal rates from <strong>22.3%</strong> down to <strong>1.6%</strong>.</figcaption>
</figure>

---

## 3. Results: Higher OOD Generalization in Fewer Cluster Hours

We train **Qwen3.5-4B** and **Qwen3.5-9B** across five open-ended domains (medical, science, creative writing, role-play, and instruction following) and evaluate on both held-out in-domain sets and five independent out-of-distribution benchmarks: **MedQA**, **GPQA-Diamond**, **WritingBench**, **RoleBench**, and **IFBench**.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Benchmark Results</div>
      <div class="widget-title">HarnessRL vs. Static and Single-Interface Adaptive Baselines</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="9b-ood">Qwen3.5-9B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="9b-id">Qwen3.5-9B · In-Domain</button>
      <button class="w-btn" type="button" data-w-tab="4b-ood">Qwen3.5-4B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="4b-id">Qwen3.5-4B · In-Domain</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="9b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — Med 58.9 · Sci 41.6 · Writ 78.3 · Role 63.9 · IF 43.6</span><strong>57.3 (+3.1)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++ (3 interfaces, no JIT Critic)</span><strong>54.2</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS (rubric + memory)</span><strong>53.8</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric (rubric only)</span><strong>53.5</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL (guidance only)</span><strong>52.0 / 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>51.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="9b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — Med 64.6 · Sci 69.9 · Writ 73.8 · Role 63.5 · IF 75.9</span><strong>69.5 (+2.9)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>66.6</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>66.0 / 65.9</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>RuscaRL / SkillRL</span><strong>65.8 / 65.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>63.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — Med 46.5 · Sci 35.4 · Writ 73.0 · Role 56.6 · IF 37.5</span><strong>49.8 (+2.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>47.0</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>46.5 / 46.2</strong></div><div class="bar-track"><div class="bar-val" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL</span><strong>44.6 / 44.3</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>43.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — Med 59.3 · Sci 64.6 · Writ 69.2 · Role 58.9 · IF 70.7</span><strong>64.5 (+3.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>61.5</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / RuscaRL</span><strong>60.9 / 60.8</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric / SkillRL</span><strong>60.7 / 60.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>57.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
  </div>
</div>

### Simultaneous Failure Reduction & Wall-Clock Efficiency

Two findings stand out when examining the training dynamics closely:

- **All three failure modes drop together:** Unlike guidance-only methods (which cut blind pairs but spike saturation) or rubric-only methods (which cut spurious pairs but spike blind pairs), HarnessRL lowers all three simultaneously — raising reward–oracle agreement from **38.4% to 48.9%**.
- **Faster wall-clock convergence despite higher per-step cost:** Evaluating edits with the JIT Critic adds compute per step (6.7 vs. 4.3 cluster hours per 100 steps on 16-node H100 clusters). Yet because far fewer rollouts are wasted on blind, saturated, or hacked rewards, HarnessRL reaches its peak OOD checkpoint at **step 250 in 17.5 cluster hours**, beating both GRPO (step 475, 20.4 hours) and AMARIS++ (step 300, 18.3 hours).

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="Blind, saturated, and spurious failure curves across 500 training steps">
  <figcaption><strong>Figure 4:</strong> Evolution of blind, saturated, and spurious pair proportions on Qwen3.5-4B. HarnessRL is the only method that reduces all three failure classes together.</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="Per-step compute breakdown and cluster hours to best OOD checkpoint">
  <figcaption><strong>Figure 5:</strong> Compute Pareto frontier (16-node H100 clusters). Higher signal density lets HarnessRL reach a stronger OOD model in fewer total cluster hours.</figcaption>
</figure>

### Watching One Prompt Co-Evolve Across 500 Steps

Tracing a single science prompt (*"Which properties of cellulose filter paper suit it to analytical and clinical use?"*) illustrates how the three interfaces hand off control over time:

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="Single-task lifecycle trace showing sampling weight, rollout guidance, and rubric updates across 500 steps">
  <figcaption><strong>Figure 6:</strong> Lifecycle of a single science task. At step 260, tightening a loose rubric causes training reward to drop sharply (100 &rarr; 32.8) while true Oracle quality continues climbing smoothly (58.1 &rarr; 61.0).</figcaption>
</figure>

- **Step 30 (Spurious):** Detects a chemistry hallucination (*"six hydroxyl groups"*) scoring high under a vague seed criterion and rewrites the rubric into concrete chemical checks.
- **Step 55 (Blind):** No rollout discovers the coupling reaction yet; mounts temporary `<criterion>` and `<reference>` scaffolds.
- **Step 130 (Saturated):** Once mastered, drops guidance, lowers the task's sampling weight, and merges redundant rubric items.
- **Step 260–440:** Introduces a deeper rubric distinction (*intrinsic vs. engineered properties*) and re-allocates sampling budget to harder tasks.

---

## 4. Key Takeaways

1. **Reward hacking in open-ended RL is a systems problem, not just a judge problem.** Fixing rubrics alone creates blind tasks; fixing exploration alone accelerates saturation. Sampling, guidance, and scoring must co-evolve together.
2. **Never commit an unverified environment update.** The largest ablation drop in HarnessRL comes from removing the JIT Critic (49.8 &rarr; 45.9 OOD on 4B; rubric reversals jump 1.6% &rarr; 14.1%). Measuring a proposed edit against the current frozen policy turns unstable self-modification into disciplined optimization.
3. **Training-reward drops can signal healthier learning.** As Figure 6 shows, when a spurious rubric is tightened mid-run, apparent training reward drops abruptly while true out-of-distribution quality keeps rising. Monitoring signal health matters more than monotonically increasing judge scores.
4. **Better gradient density beats cheaper steps.** Spending extra compute per step to verify and curate learning signals pays for itself by cutting the steps to peak OOD nearly in half.

Full experimental details and ablations are available in the [paper (arXiv:2610.26426)](https://arxiv.org/abs/2610.26426) and [code repository](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL).
