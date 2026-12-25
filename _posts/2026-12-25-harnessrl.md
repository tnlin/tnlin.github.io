---
layout: post
title: "Why Static Rubrics Fail in Open-Ended RL — And How HarnessRL Co-Evolves the Training Harness"
seo_title: "HarnessRL (ICLR 2027): Co-Evolving Training Harness for Open-Ended RL"
subtitle: "61.6% of rollout pairs in rubric-based GRPO carry broken learning signals. HarnessRL fixes this by co-evolving task sampling, rollout guidance, and rubric criteria with a memory-backed Just-in-Time Critic."
date: 2026-12-25 10:10:00 +0800
permalink: /blog/harnessrl/
lang: en
lang_label: "English"
venue: "ICLR 2027"
read_time: "7 min read"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "Editorial illustration of HarnessRL's three co-evolving training harness interfaces"
description: "An interactive, visual walkthrough of HarnessRL (ICLR 2027): diagnosing blind, saturated, and spurious rubric rewards (61.6% of pairs in GRPO) and co-evolving task sampling, rollout guidance, and rubrics via memory and a Just-in-Time Critic for +3.1 OOD gains in fewer cluster hours."
keywords: ["HarnessRL", "Open-Ended RL", "Rubric-Based RL", "GRPO", "Reward Hacking", "Training Harness", "ICLR 2027", "Ting-En Lin", "Qwen-Character"]
tags: ["Open-Ended RL", "Rubric Rewards", "GRPO", "Reward Hacking", "ICLR 2027"]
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
    a: "In open-ended tasks like medicine, science, creative writing, and role-play, static rubric-based GRPO suffers from three reward failure modes affecting 61.6% of rollout pairs: blind criteria (all rollouts fail, 12.0%), saturated tasks (all rollouts pass, 15.6%), and spurious criteria (higher rubric scores do not mean higher true quality, 34.0%). HarnessRL co-evolves task sampling, rollout guidance, and rubric criteria jointly to reduce all three simultaneously."
  - q: "Why isn't evolving only the rubric (EvoRubric / AMARIS) or only rollout guidance (RuscaRL) enough?"
    a: "Adapting a single interface shifts the failure elsewhere. Adding rollout guidance over a fixed rubric saturates criteria faster (increasing saturated pairs from 15.6% to 17.1%). Tightening rubrics without guidance pushes criteria out of the policy's reach (increasing blind pairs from 12.0% to 13.3%)."
  - q: "What is the Just-in-Time (JIT) Critic in HarnessRL?"
    a: "Before accepting any proposed harness change, the JIT Critic measures its actual effect on the current frozen policy and accepts rollout or rubric edits only inside calibrated acceptance bands. Removing the JIT Critic drops Qwen3.5-4B OOD performance from 49.8 to 45.9 and increases rubric reversal rates from 1.6% to 14.1%."
  - q: "Does the harness evolver increase total wall-clock training cost?"
    a: "No. Although HarnessRL costs 1.6× more per step than vanilla GRPO (6.7 vs. 4.3 cluster hours per 100 steps), it reaches its peak OOD checkpoint at step 250 in 17.5 cluster hours—fewer total cluster hours and nearly half the steps compared to GRPO (step 475, 20.4 cluster hours)."
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM (ICLR 2026 Oral, Top 1%)"
    url: "/blog/p-genrm/"
    note: "Personalized Generative Reward Model with Test-time User-based Scaling."
  - title: "Four Years of Full-Duplex Spoken Dialogue (2022–2026)"
    url: "/blog/full-duplex-spoken-dialogue/"
    note: "From industrial turn-taking (Duplex Conversation, KDD 2022) to native full-duplex speech LLMs."
  - title: "Act-Adaptive Margin / AAM (ACL 2026 Oral, Top 3%)"
    url: "/publications/"
    note: "Dynamically calibrating reward models for subjective ambiguity."
---

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">+3.1 pts</div>
    <div class="kpi-label">OOD gain over strongest baseline (AMARIS++) on Qwen3.5-9B (+5.9 over GRPO)</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">17.5 hrs</div>
    <div class="kpi-label">Total cluster hours to peak OOD (step 250) vs. 20.4 hrs (step 475) for GRPO</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">1.6%</div>
    <div class="kpi-label">Rubric reversal rate with Memory + JIT Critic (down from 22.3% without)</div>
  </div>
</div>

In math and coding, verifiable rewards give clean pass/fail signals. In **open-ended RL**—medicine, science, writing, role-play, and instruction following—we rely on **natural-language rubrics** scored by an LLM judge.

The catch: **your policy evolves every step, while your training setup stays frozen.** Watch the entire 5-step mechanism of **HarnessRL (ICLR 2027)** at a glance:

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/harnessrl_loop.gif' | relative_url }}" alt="Animated 5-step walkthrough of HarnessRL: 61.6% GRPO failure diagnosis, 3 co-evolving interfaces, JIT Critic rejection/acceptance loop, and OOD efficiency payoff">
  <figcaption><strong>Visual Overview (Animated):</strong> From diagnosing the 61.6% reward failure rate in static GRPO to co-evolving task sampling ($p_t$), rollout guidance ($g_t$), and rubrics ($c_t$) behind a Just-in-Time (JIT) Critic.</figcaption>
</figure>

---

## 1. The 61.6% Failure Audit in Static Rubric GRPO

Auditing a 500-step rubric-based GRPO run on Qwen3.5-4B against a stronger, rubric-free Oracle Judge (Claude Sonnet 5; human consensus Kendall's $\tau = 0.82$) exposes a stark divergence: **training reward keeps rising while true response quality peaks around step 200 and declines.**

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="Failure classes: blind, saturated, spurious">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="Failure class percentages and reward vs oracle divergence">
  </div>
  <figcaption><strong>Figure 1:</strong> Left: comparing LLM judge binary score ($S$) against Oracle ranking ($Q$) defines three failure classes. Right: 61.6% of all rollout pairs in GRPO fail (12.0% blind, 15.6% saturated, 34.0% spurious including 19.8% inverted), driving reward up while Oracle quality stalls.</figcaption>
</figure>

Click each failure mode below to inspect why single-interface fixes fail and how HarnessRL routes each diagnosis:

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Interactive Diagnosis</div>
      <div class="widget-title">Inspect the 3 Rubric Failure Modes &amp; Exact Harness Interventions</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="spurious">Spurious (34.0%)</button>
      <button class="w-btn" type="button" data-w-tab="saturated">Saturated (15.6%)</button>
      <button class="w-btn" type="button" data-w-tab="blind">Blind (12.0%)</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="spurious">
    <div class="w-grid-3">
      <div class="w-box"><h4>Symptom</h4><p>Rubric separates responses, but 19.8% of pairs are ranked <strong>backwards</strong>. Policy farms points via opening praise, verbosity, or claiming "all constraints satisfied."</p></div>
      <div class="w-box"><h4>Why Single Fixes Break</h4><p>Tightening rubrics alone (EvoRubric / AMARIS) pushes new criteria out of reach, driving <strong>blind pairs up</strong> (12.0% &rarr; 13.3%).</p></div>
      <div class="w-box"><h4>HarnessRL Fix &rarr; Rubric ($c_t$)</h4><p>Applies <code>rewrite / split / merge / create / delete</code> with locked anchors, verified by JIT Critic ($\Delta_c \in [3.1, 28.0]$ must <em>lower</em> the hacked group's score).</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="saturated">
    <div class="w-grid-3">
      <div class="w-box"><h4>Symptom</h4><p>Every rollout passes ($S = [\checkmark,\checkmark,\checkmark,\checkmark]$). Group variance is zero, yielding zero GRPO advantage and wasted rollout compute.</p></div>
      <div class="w-box"><h4>Why Single Fixes Break</h4><p>Adding rollout guidance over a static rubric (RuscaRL) hits saturation even faster, pushing <strong>saturated pairs up</strong> (15.6% &rarr; 17.1%).</p></div>
      <div class="w-box"><h4>HarnessRL Fix &rarr; Sampling ($p_t$)</h4><p>Down-weights saturated tasks ($1.0 \to 0.61 \to 0.38 \to 0.17$) while applying importance-sampling correction $u_t = 1/(Np_t^i)$ to keep the objective unbiased.</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="blind">
    <div class="w-grid-3">
      <div class="w-box"><h4>Symptom</h4><p>Every rollout fails ($S = [\times,\times,\times,\times]$). On-policy exploration never discovers the rewarded behavior; zero variance &rarr; zero gradient.</p></div>
      <div class="w-box"><h4>Why Single Fixes Break</h4><p>Permanent scaffolds overfit the policy to training prompts and barely transfer out-of-distribution (+0.4 OOD vs. GRPO).</p></div>
      <div class="w-box"><h4>HarnessRL Fix &rarr; Guidance ($g_t$)</h4><p>Mounts <code>&lt;criterion&gt;</code>, <code>&lt;reference&gt;</code>, or <code>&lt;critique&gt;</code> temporarily, verified inside $\Delta_g \in [10.2, 28.0]$, then withdraws them ($g_t = \emptyset$ at evaluation).</p></div>
    </div>
  </div>
</div>

---

## 2. How HarnessRL Co-Evolves Without Thrashing

Instead of modifying one knob blindly, HarnessRL wraps the GRPO loop in a unified training harness $\mathcal{H}_t = (p_t, g_t, c_t)$ driven by **Harness Memory ($\mathcal{M}$)** and a three-role **Harness Evolver ($\mathcal{E}$)**:

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL high-level architecture showing RL loop and Harness Evolver">
  <figcaption><strong>Figure 2:</strong> High-level architecture. The inner RL loop draws tasks from $p_t$, rolls out under $g_t$, and scores under $c_t$. The outer Evolver retrieves evidence from Memory $\mathcal{M}$ to attribute failures, propose candidate updates, and verify them with the JIT Critic.</figcaption>
</figure>

Two mechanisms keep the loop stable instead of oscillating:
- **Dual-Index Memory:** A *Time Index* tracks within-task history (filtering one-step noise); a *Semantics Index* (`bge-base-en-v1.5`, cosine $\ge 0.82$) retrieves **cross-task donors**, supplying **58%** of accepted `<reference>` scaffolds and raising critic acceptance from **44% &rarr; 71%**.
- **Just-in-Time (JIT) Critic:** Separates *proposing* from *accepting*. Every edit is measured on the **current frozen policy** before commitment (up to $B=3$ revision rounds). In Figure 3 below, Round 1 proposes guidance that is too strong ($\Delta_g = +31.7 > 28.0$) and an ineffective rubric edit ($\Delta_c = -0.4$); the critic rejects both and guides Round 2 into calibrated updates.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="Concrete step-by-step walkthrough of HarnessRL showing JIT Critic rejection and calibrated Round 2 acceptance">
  <figcaption><strong>Figure 3:</strong> Complete single-step trace on a writing task. Rejecting uncalibrated edits on the frozen policy slashes the rubric reversal rate from <strong>22.3%</strong> (no critic/memory) down to <strong>1.6%</strong>.</figcaption>
</figure>

---

## 3. Results: Higher OOD Quality & Fewer Total Cluster Hours

We evaluate Qwen3.5-4B and Qwen3.5-9B across five open-ended domains (medical, science, writing, role-play, and instruction following) and five independent OOD benchmarks (**MedQA**, **GPQA-Diamond**, **WritingBench**, **RoleBench**, and **IFBench**).

Use the interactive benchmark explorer below to compare methods across scales and evaluation splits:

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Interactive Benchmark Explorer</div>
      <div class="widget-title">Compare HarnessRL vs. Adaptive Baselines Across Model Scales</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="9b-ood">Qwen3.5-9B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="9b-id">Qwen3.5-9B · In-Domain</button>
      <button class="w-btn" type="button" data-w-tab="4b-ood">Qwen3.5-4B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="4b-id">Qwen3.5-4B · In-Domain</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="9b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL (Ours)</strong> — Med 58.9 · Sci 41.6 · Writ 78.3 · Role 63.9 · IF 43.6</span><strong>57.3 (+3.1)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++ (3 interfaces, no JIT Critic)</span><strong>54.2</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS (rubric + memory)</span><strong>53.8</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric (rubric only)</span><strong>53.5</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL (guidance only)</span><strong>52.0 / 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>51.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="9b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL (Ours)</strong> — Med 64.6 · Sci 69.9 · Writ 73.8 · Role 63.5 · IF 75.9</span><strong>69.5 (+2.9)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>66.6</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>66.0 / 65.9</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>RuscaRL / SkillRL</span><strong>65.8 / 65.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>63.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL (Ours)</strong> — Med 46.5 · Sci 35.4 · Writ 73.0 · Role 56.6 · IF 37.5</span><strong>49.8 (+2.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>47.0</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>46.5 / 46.2</strong></div><div class="bar-track"><div class="bar-val" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL</span><strong>44.6 / 44.3</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>43.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL (Ours)</strong> — Med 59.3 · Sci 64.6 · Writ 69.2 · Role 58.9 · IF 70.7</span><strong>64.5 (+3.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>61.5</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / RuscaRL</span><strong>60.9 / 60.8</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric / SkillRL</span><strong>60.7 / 60.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (static rubric)</span><strong>57.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
  </div>
</div>

### Simultaneous Failure Reduction & Compute Pareto Frontier

Look at Figure 4 and Figure 5 side by side: HarnessRL is the **only method that drives blind, saturated, and spurious pairs down together** (lifting reward-oracle agreement from **38.4% &rarr; 48.9%**)—and despite $1.6\times$ per-step cost, it reaches peak OOD at **step 250 in 17.5 cluster hours**, beating GRPO (step 475, 20.4 hrs) and AMARIS++ (step 300, 18.3 hrs) in both accuracy and total GPU budget.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="Blind, saturated, and spurious failure curves across 500 training steps">
  <figcaption><strong>Figure 4:</strong> Failure proportions over training (Qwen3.5-4B). RuscaRL cuts blind but spikes saturated; AMARIS cuts spurious but spikes blind; HarnessRL lowers all three simultaneously.</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="Per-step cost decomposition and cluster hours to best OOD checkpoint">
  <figcaption><strong>Figure 5:</strong> Cluster-hour Pareto frontier on 16-node H100 clusters. HarnessRL reaches its best OOD checkpoint in fewer total cluster hours than every baseline.</figcaption>
</figure>

---

## 4. Watching One Task Co-Evolve Over 500 Steps

Figure 6 traces a single science prompt (*"Which properties of cellulose filter paper suit it to analytical and clinical use?"*):

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="Lifecycle trace of HarnessRL evolving sampling weight, rollout guidance, and rubrics on one science prompt">
  <figcaption><strong>Figure 6:</strong> Live lifecycle on a single task. Notice Step 260: tightening a spurious rubric causes group reward to drop sharply (100 &rarr; 32.8), while true <em>Oracle quality</em> keeps climbing smoothly (58.1 &rarr; 61.0).</figcaption>
</figure>

- **Step 30 (Spurious):** Catches a factual hallucination (*"six hydroxyl groups"*) scoring high on a loose seed criterion &rarr; rewrites into exact chemistry criteria.
- **Step 55 (Blind):** No rollout names the coupling reaction yet &rarr; mounts `<criterion>` + `<reference>` scaffolds.
- **Step 130 (Saturated):** Concept mastered &rarr; drops guidance, lowers sampling weight to $\gamma_1$, merges redundant items.
- **Step 260–440:** Briefly mounts `<critique>`, rebalances weights, adds a deeper criterion (*intrinsic vs. engineered*), and lowers sampling weight to $\gamma_2$.

Read the full paper on [arXiv (2610.26426)](https://arxiv.org/abs/2610.26426) or follow code updates at [Tongyi-ConvAI/Qwen-Character/HarnessRL](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL).
