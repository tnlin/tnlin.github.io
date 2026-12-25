---
layout: post
title: "Why Static Rubrics Fail in Open-Ended RL — And How HarnessRL Co-Evolves the Training Harness"
seo_title: "HarnessRL (ICLR 2027): Co-Evolving Training Harness for Open-Ended RL"
subtitle: "61.6% of response pairs in rubric-based GRPO carry broken learning signals. HarnessRL fixes this by co-evolving task sampling, rollout guidance, and rubric criteria with a memory-backed Just-in-Time Critic."
date: 2026-12-25 10:00:00 +0800
permalink: /blog/harnessrl/
lang: en
lang_label: "English"
venue: "ICLR 2027"
read_time: "9 min read"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "Editorial illustration of HarnessRL's three co-evolving training harness interfaces"
description: "An accessible, illustrated deep-dive into HarnessRL (ICLR 2027): diagnosing blind, saturated, and spurious rubric rewards (61.6% of pairs in GRPO) and co-evolving task sampling, rollout guidance, and rubrics via memory and a Just-in-Time Critic for +3.1 OOD gains and nearly 2× faster convergence."
keywords: ["HarnessRL", "Open-Ended RL", "Rubric-Based RL", "GRPO", "Reward Hacking", "Training Harness", "Rubric-Mix-10k", "ICLR 2027", "Ting-En Lin", "Qwen-Character"]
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
    a: "In open-ended tasks like medicine, science, creative writing, and role-play, rubric-based GRPO suffers from three reward failure modes affecting 61.6% of rollout pairs: blind criteria (all rollouts fail, 12.0%), saturated tasks (all rollouts pass, 15.6%), and spurious criteria (higher rubric scores do not mean higher true quality, 34.0%). HarnessRL co-evolves task sampling, rollout guidance, and rubric criteria jointly to fix all three without trading one failure for another."
  - q: "Why isn't evolving only the rubric (like EvoRubric or AMARIS) or only rollout guidance (like RuscaRL) enough?"
    a: "Adapting a single interface shifts the failure elsewhere. Adding rollout guidance over a fixed rubric saturates criteria faster (increasing saturated pairs from 15.6% to 17.1%). Tightening rubrics without guidance pushes criteria out of the policy's reach (increasing blind pairs from 12.0% to 13.3%). Jointly adapting all three interfaces with a Just-in-Time Critic lowers all three failure classes simultaneously."
  - q: "What is the Just-in-Time (JIT) Critic in HarnessRL, and why is it critical?"
    a: "Before accepting any proposed harness change, the JIT Critic measures its actual effect on the current frozen policy and accepts rollout or rubric edits only inside calibrated acceptance bands. Removing the JIT Critic drops Qwen3.5-4B OOD performance from 49.8 to 45.9 and spikes rubric reversal rates from 1.6% to 14.1%."
  - q: "Does HarnessRL's evolver overhead slow down wall-clock training?"
    a: "No—quite the opposite. Although HarnessRL costs 1.6× more compute per step than vanilla GRPO (6.7 vs. 4.3 cluster hours per 100 steps), it reaches its peak OOD checkpoint at step 250 in 17.5 cluster hours—fewer total cluster hours and nearly half the steps compared to GRPO (step 475, 20.4 cluster hours) and AMARIS++ (step 300, 18.3 cluster hours)."
  - q: "What is Rubric-Mix-10k?"
    a: "Rubric-Mix-10k is a five-domain open-ended RL training and evaluation suite curated by the HarnessRL authors covering Medical, Science, Writing, Role-Play, and Instruction Following (8,600 training tasks with 110,606 criteria, 1,250 held-out in-domain tasks, and 5 established OOD benchmarks: MedQA, GPQA-Diamond, WritingBench, RoleBench, and IFBench)."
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
    note: "Personalized Generative Reward Model with Test-time User-based Scaling — our companion work on open-ended personalized reward modeling."
  - title: "Act-Adaptive Margin / AAM (ACL 2026 Oral, Top 3%)"
    url: "/publications/"
    note: "Dynamically calibrating Bradley-Terry reward margins for subjective ambiguity without extra margin labels."
  - title: "Duplex Conversation (KDD 2022)"
    url: "/publications/"
    note: "Our early pioneering industrial work on full-duplex spoken dialogue systems (-50% production latency)."
---

<div class="tldr-box">
  <div class="tldr-label">TL;DR · Key Takeaways</div>
  <p><strong>The Problem:</strong> When training LLMs with rubric-based RL (like GRPO) on open-ended tasks—medicine, science, writing, role-play—<strong>61.6% of rollout pairs</strong> end up with useless or misleading rewards (12.0% <em>blind</em>, 15.6% <em>saturated</em>, 34.0% <em>spurious</em>). Static training setups cannot keep up with an evolving policy.</p>
  <p><strong>Our Solution (HarnessRL, ICLR 2027):</strong> Treat <strong>task sampling ($p_t$)</strong>, <strong>rollout guidance ($g_t$)</strong>, and <strong>rubric criteria ($c_t$)</strong> as a unified <em>training-time harness</em> that co-evolves with the policy, driven by a dual-index <strong>Harness Memory</strong> and a <strong>Just-in-Time (JIT) Critic</strong> that verifies every candidate edit on the frozen policy before accepting it.</p>
  <p><strong>The Result:</strong> Across Qwen3.5-4B and Qwen3.5-9B on our five-domain <strong>Rubric-Mix-10k</strong> suite, HarnessRL beats the strongest adaptive RL baseline (AMARIS++) by <strong>+2.8 to +3.1 OOD points</strong>, boosts reward-oracle agreement from <strong>38.4% &rarr; 48.9%</strong>, and reaches its best OOD checkpoint in <strong>nearly half the steps</strong> and <strong>fewer total cluster hours</strong> than GRPO.</p>
</div>

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">+3.1 pts</div>
    <div class="kpi-label">OOD gain over strongest baseline (AMARIS++) on Qwen3.5-9B (+5.9 over GRPO)</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">17.5 hrs</div>
    <div class="kpi-label">Total cluster hours to peak OOD (step 250) vs. 20.4 hrs / step 475 for GRPO</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">1.6%</div>
    <div class="kpi-label">Rubric reversal rate with Memory + JIT Critic (down from 22.3% without)</div>
  </div>
</div>

---

## 1. The Illusion of Progress in Open-Ended RL

Reinforcement Learning with Verifiable Rewards (**RLVR**) has transformed math and coding post-training: either the unit test passes or the final equation matches. Simple, clean, unhackable.

Now try applying the same recipe to **open-ended generation**—clinical advice, scientific explanations, creative writing, or immersive role-play. There is no single ground-truth string. The community's go-to workaround is **Rubrics as Rewards**: break quality down into natural-language checklist criteria (e.g., *"mentions contraindications"*, *"uses concrete sensory detail"*) and let an LLM judge score each rollout with binary pass/fail ticks.

At first, everything looks great. Your GRPO reward curve climbs smoothly from 43 to 70+. **Then you check real response quality—and it peaked back at step 200 and started falling.**

What happened? Your policy didn't stop learning; **your static training harness went stale.**

Think of training a marathon runner with a fixed coach who never changes the training drills, never adjusts the track difficulty, and grades form solely by counting arm swings. Early on, the runner improves. Soon, the drills are either too trivial or impossibly hard, and the runner starts flailing their arms just to farm points.

In our audit of rubric-based GRPO on Qwen3.5-4B, we measured rollout pairs against a stronger, rubric-free Oracle Judge (Claude Sonnet 5, validated at Kendall's $\tau = 0.82$ with human annotators) and discovered that **61.6% of all response pairs carry broken learning signals**:

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="Three failure classes of rubric rewards: blind, saturated, and spurious">
  <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="GRPO failure proportions and divergence between training reward and oracle quality" style="margin-top: 14px;">
  <figcaption><strong>Figure 1:</strong> Why static rubric-based GRPO stalls. <strong>Top:</strong> The three failure classes comparing Judge score ($S$) against Oracle ranking ($Q$). <strong>Bottom left:</strong> Over 500 steps of GRPO, 61.6% of pairs fail—12.0% <em>blind</em>, 15.6% <em>saturated</em>, and 34.0% <em>spurious</em> (including 19.8% ranked completely backwards). <strong>Bottom right:</strong> Training reward keeps climbing while true Oracle quality peaks early and declines.</figcaption>
</figure>

Every broken signal falls into one of **three distinct failure classes**:

1. **Blind (12.0%) — Too hard to reach:** Every rollout in the group scores `0` on a criterion ($S = [\times, \times, \times, \times]$), even though some responses are genuinely better than others. GRPO sees zero variance &rarr; zero gradient.
2. **Saturated (15.6%) — Too easy to matter:** Every rollout scores `1` ($S = [\checkmark, \checkmark, \checkmark, \checkmark]$). The policy already mastered this task; sampling it wastes GPU cycles with zero group-relative advantage.
3. **Spurious (34.0%, including 19.8% inverted) — Reward hacking:** The criterion still separates responses, *but for the wrong reason*—policies learn to farm points with opening flattery, verbosity, or closing claims like *"all requirements have been met"*, pushing rubric reward up while true quality drops.

---

## 2. Why Patching One Piece Just Moves the Bug Around

Several recent papers tried to adapt *one* side of open-ended RL—either injecting **rollout guidance / hints** (like *RuscaRL*, *SkillRL*) or **rewriting rubrics** on the fly (like *EvoRubric*, *AMARIS*).

Our experiments reveal a fundamental **whack-a-mole coupling** across the RL loop:

- **Guidance without rubric/sampling adaptation** helps the policy hit a fixed rubric faster—which immediately drives **saturated pairs up** (from 15.6% in GRPO to **17.1%** in RuscaRL) and overfits to the static training rubric, barely transferring out-of-distribution (OOD).
- **Rubric tightening without rollout guidance** catches reward hacking—but pushes freshly tightened criteria beyond the policy's reach, driving **blind pairs up** (from 12.0% to **13.3%** in AMARIS).

> **Core Insight:** Task sampling, rollout exploration, and rubric evaluation are not isolated knobs. They are three coupled interfaces of a single **Training Harness** $\mathcal{H}_t = (p_t, g_t, c_t)$ that must diagnose failures *and* co-evolve together with the policy $\pi_{\theta_t}$.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="Overview of HarnessRL's three co-evolving interfaces and Harness Evolver">
  <figcaption><strong>Figure 2:</strong> HarnessRL wraps the inner RL loop with a co-evolving training harness $\mathcal{H}_t = (p_t, g_t, c_t)$. A training-time Memory $\mathcal{M}$ and Harness Evolver $\mathcal{E}$ (Attributor &rarr; Proposer &rarr; JIT Critic) continuously diagnose reward failures and update the exact interface responsible.</figcaption>
</figure>

---

## 3. Inside HarnessRL: Three Interfaces, One Memory, and a Just-in-Time Critic

HarnessRL extends standard GRPO cleanly without changing the underlying policy architecture. At every training step $t$, the policy interacts with the harness through **three typed interfaces**:

| Failure Class | Root Cause | Responsible Interface | Harness Intervention |
| :--- | :--- | :--- | :--- |
| **Saturated** | Policy already passes every rollout; zero GRPO advantage | **Task Sampling ($p_t$)** | Down-weight task probability ($w_t^i \to \gamma_1, \gamma_2, \gamma_3$) with importance-sampling correction $u_t = \frac{1}{N p_t^i}$ so the true objective stays unbiased |
| **Blind** | On-policy exploration never discovers rewarded behavior | **Rollout Guidance ($g_t$)** | Temporarily mount `<criterion>`, `<reference>`, or `<critique>` scaffolds into the rollout prompt—and **withdraw them** once mastered ($g_t = \emptyset$ at evaluation) |
| **Spurious** | Judge rewards superficial cues misaligned with quality | **Rubric Criteria ($c_t$)** | Execute structured rubric edits (`rewrite`, `split`, `merge`, `reweight`, `create`, `delete`) while locking anchor criteria to prevent drift |

### How the Harness Evolver ($\mathcal{E}$) Avoids Thrashing

Naive LLM-driven rubric editing is notoriously noisy—an LLM rewrites a criterion at step 50, breaks it, and undoes its own edit at step 100. HarnessRL stabilizes co-evolution with two key mechanisms shown in Figure 3:

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="Detailed HarnessRL pipeline showing Harness Memory, Evidence Retrieval, Attributor, Proposer, and JIT Critic loop">
  <figcaption><strong>Figure 3:</strong> Step-by-step walkthrough of HarnessRL on a creative-writing task. Notice the bottom-left rejection loop: when Round 1 proposes rollout guidance that is <em>too strong</em> ($\Delta_g = +31.7 > \varepsilon_{\text{high}}$) and a rubric edit that is <em>ineffective</em> ($\Delta_c = -0.4 < 0$), the <strong>JIT Critic rejects both</strong> and sends measurements back to the Proposer, which refines them into calibrated, accepted updates in Round 2.</figcaption>
</figure>

#### 1. Dual-Index Harness Memory ($\mathcal{M}_t$)
Every task draw logs `<rollout history>`, `<rubric history>`, and `<training dynamics>`. Rather than stuffing raw history into context, HarnessRL queries two ChromaDB indexes:
- **Time Index ($E_t^{\text{time}}$):** Pulls past records of *the same task*. This distinguishes a genuinely persistent `blind`/`saturated` failure from one-step sampling noise and prevents repeating reverted edits.
- **Semantics Index ($E_t^{\text{sem}}$):** Embeds criteria with `bge-base-en-v1.5` (cosine similarity $\ge 0.82$) to pull **cross-task donor examples**! In fact, **58%** of accepted `<reference>` scaffolds come from cross-task donors—and when retrieval finds strong evidence, the critic's acceptance rate jumps from **44% to 71%**.

#### 2. Attributor &rarr; Proposer &rarr; Just-in-Time (JIT) Critic Loop
No single LLM call is allowed to both propose *and* approve a harness update. Instead, HarnessRL runs up to $B = 3$ rounds of a strict **verify-before-commit** loop:
- **Attributor:** Reads the score matrix $S_t$ plus retrieved evidence and labels each criterion `blind`, `saturated`, `spurious`, or `agree` (human annotators confirmed 86%–98% precision across all four labels!).
- **Proposer:** Generates typed candidate edits $(a_p, a_g, a_c)$—or cleanly chooses `noop` if evidence is weak.
- **Just-in-Time (JIT) Critic:** Measures the candidate edit *right now* on the **frozen current policy** $\pi_{\theta_t}$:
  - For a **spurious rubric fix**, a genuine tightening must *lower* the hacked group's inflated score: $\Delta_c = \bar{r}_t - \bar{r}(Y_t, \tilde{c}_{t+1}) \in [\varepsilon_{\text{low}}^c, \varepsilon_{\text{high}}^c] = [3.1, 28.0]$, *and* every rewritten criterion must still vary across rollouts.
  - For **rollout guidance**, resampling from frozen $\pi_{\theta_t}$ with candidate guidance $\tilde{g}_{t+1}$ must lift reward inside the calibrated band $\Delta_g = \bar{r}(\tilde{Y}_t, c_t) - \bar{r}_t \in [10.2, 28.0]$—neither uselessly weak nor answer-leakingly strong!
  - If rejected, the exact measurements return to the Proposer for revision.

This single design choice slashes the **rubric reversal rate** from **22.3%** (without critic & memory) and **18.2%** (AMARIS++) all the way down to **1.6%**!

---

## 4. Rubric-Mix-10k & Main Results

To benchmark open-ended RL rigorously beyond toy setups, we curated **Rubric-Mix-10k**: **8,600 training tasks** (110,606 weighted natural-language criteria) + **1,250 held-out in-domain tasks** across five diverse domains, paired with **five independent OOD benchmarks** (4 of which do *not* even use the training judge, preventing judge overfitting):
- **Medical** &rarr; MedQA
- **Science** &rarr; GPQA-Diamond
- **Writing** &rarr; WritingBench
- **Role-Play** &rarr; RoleBench
- **Instruction Following** &rarr; IFBench

### Quantitative Comparison (Qwen3.5-4B & Qwen3.5-9B)

<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>Method</th>
      <th>4B In-Domain Avg.</th>
      <th>4B OOD Avg.</th>
      <th>9B In-Domain Avg.</th>
      <th>9B OOD Avg.</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>GRPO (static rubric)</td><td>57.8</td><td>43.9</td><td>63.6</td><td>51.4</td></tr>
    <tr><td>RuscaRL (guidance only)</td><td>60.8</td><td>44.3</td><td>65.8</td><td>51.7</td></tr>
    <tr><td>SkillRL (guidance only)</td><td>60.4</td><td>44.6</td><td>65.4</td><td>52.0</td></tr>
    <tr><td>EvoRubric (rubric only)</td><td>60.7</td><td>46.2</td><td>65.9</td><td>53.5</td></tr>
    <tr><td>AMARIS (rubric + memory)</td><td>60.9</td><td>46.5</td><td>66.0</td><td>53.8</td></tr>
    <tr><td>AMARIS++ (3 interfaces, no JIT critic)</td><td>61.5</td><td>47.0</td><td>66.6</td><td>54.2</td></tr>
    <tr class="highlight-row"><td><strong>HarnessRL (Ours)</strong></td><td><strong>64.5 (+3.0)</strong></td><td><strong>49.8 (+2.8)</strong></td><td><strong>69.5 (+2.9)</strong></td><td><strong>57.3 (+3.1)</strong></td></tr>
  </tbody>
</table>
</div>

Three empirical findings stand out immediately:

1. **Consistent wins across all 5 domains and both scales ($p < 0.001$):** On Qwen3.5-4B, HarnessRL beats GRPO by **+6.7 in-domain / +5.9 OOD** and AMARIS++ by **+3.0 / +2.8**—with the widest gains on highly open-ended **Writing (+3.7)** and **Role-Play (+3.7)**. On Qwen3.5-9B, the OOD lead widens even further to **+3.1 over AMARIS++** (57.3 vs. 54.2).
2. **Simultaneously reduces all three failure modes:** Look at Figure 4 below—RuscaRL cuts `blind` but spikes `saturated`; AMARIS cuts `spurious` but spikes `blind`. Only HarnessRL pushes **blind (10.5%)**, **saturated (13.4%)**, and **spurious (27.2%)** down together, boosting reward-oracle agreement from **38.4% &rarr; 48.9%**.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="Proportion of blind, saturated, and spurious pairs across training for GRPO, RuscaRL, AMARIS, and HarnessRL">
  <figcaption><strong>Figure 4:</strong> Evolution of reward failure proportions across 500 training steps (Qwen3.5-4B). Single-side methods trade one failure for another; HarnessRL lowers all three simultaneously.</figcaption>
</figure>

3. **Faster wall-clock convergence despite richer per-step intelligence:** A natural engineering concern is *"Doesn't running an attributor, proposer, and JIT critic add compute overhead?"* We measured exact cluster hours on 16-node H100 clusters (Figure 5). While HarnessRL costs $1.6\times$ GRPO per step (6.7 vs. 4.3 cluster hours / 100 steps), it hits its best OOD checkpoint at **step 250 in just 17.5 cluster hours** (including the 0.75-hour cold start)—**beating GRPO (step 475, 20.4 hrs) and AMARIS++ (step 300, 18.3 hrs) in both accuracy and total GPU budget!** Even under strictly matched 17.5 cluster hours, HarnessRL leads AMARIS++ by **+2.9 OOD points**.

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="Cluster hours per 100 steps and total cluster hours to best OOD checkpoint">
  <figcaption><strong>Figure 5:</strong> Compute efficiency analysis. HarnessRL sits strictly on the Pareto frontier—reaching significantly higher OOD performance in <em>fewer</em> total cluster hours than every baseline.</figcaption>
</figure>

---

## 5. Watching the Harness Co-Evolve on a Real Task

To make this concrete, Figure 6 traces a single randomly sampled science question (*"Which properties of cellulose filter paper suit it to analytical and clinical use?"*) across 500 training steps:

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="Case study trace of HarnessRL evolving sampling weight, guidance fields, and rubrics on a cellulose filter paper task">
  <figcaption><strong>Figure 6:</strong> Live lifecycle of one training task under HarnessRL. Notice how group reward drops at Step 260 when the harness tightens a spurious rubric, while true <em>Oracle quality</em> keeps climbing smoothly upward.</figcaption>
</figure>

- **Step 30 (`spurious`):** Policy hallucinates *"six hydroxyl groups per unit"* yet still scores high on a loose seed criterion. HarnessRL deletes the loose criterion and creates sharp chemistry criteria (*three hydroxyls per glucose unit*, *coupling reaction name*).
- **Step 55 (`blind`):** No rollout knows the exact coupling chemistry yet &rarr; HarnessRL mounts `<criterion>` and `<reference>` scaffolds.
- **Step 130 (`saturated`):** The policy internalizes the concept! HarnessRL **drops the guidance**, lowers task sampling weight to $\gamma_1$, and merges redundant criteria.
- **Step 260–440 (`blind + spurious` &rarr; `saturated`):** As the policy sharpens further, HarnessRL briefly injects `<critique>`, rebalances weights, and eventually introduces an even deeper criterion (*intrinsic vs. engineered properties*) while down-weighting sampling to $\gamma_2$.

Notice the most telling signal in the middle plot: **when the rubric gets stricter, group reward temporarily drops (100 &rarr; 32.8), while true Oracle quality rises steadily (58.1 &rarr; 61.0).** That's what real alignment progress looks like.

---

## 6. Key Takeaway for RL Practitioners

If you are building post-training pipelines for open-ended domains—agents, character AI, medical/scientific reasoning, or creative writing—stop treating your prompt pool, exploration scaffolds, and rubrics as static hyperparameters frozen before step 0.

As your policy evolves, **the training harness itself is a first-class learning system.** Give it memory, give it structured failure attribution, and—above all—**put a Just-in-Time Critic in the loop** to measure every adaptation before it touches your policy gradients.

Explore the paper on [arXiv (2610.26426)](https://arxiv.org/abs/2610.26426) and follow our open-source code & data release at [Tongyi-ConvAI/Qwen-Character/HarnessRL](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL).
