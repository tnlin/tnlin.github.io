---
layout: post
title: "为什么静态 Rubric 在开放式 RL 里一定会失效？HarnessRL（ICLR 2027）：让训练框架与策略协同进化"
seo_title: "HarnessRL（ICLR 2027）通俗解读：面向开放式强化学习的动态协同训练框架"
subtitle: "在基于评分细则（Rubric）的 GRPO 训练中，高达 61.6% 的样本对存在奖励失效。HarnessRL 通过记忆机制与即时评判器（JIT Critic），让任务采样、探索引导与评分标准随策略同步进化，OOD 最高提升 +3.1 分且收敛步数几乎减半。"
date: 2026-12-25 10:05:00 +0800
permalink: /blog/harnessrl-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ICLR 2027"
read_time: "约 8 分钟阅读"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 协同进化训练框架概念插画"
description: "ICLR 2027 录用论文 HarnessRL 通俗图文解读：剖析开放式强化学习（Rubric-based GRPO）中高达 61.6% 的三类奖励失效（盲区、饱和、虚假奖励/Reward Hacking），以及如何通过三接口动态训练框架 + 双索引记忆 + JIT Critic 实现 OOD 提升 +2.8~3.1 分且总算力更省。"
keywords: ["HarnessRL", "开放式强化学习", "Rubric RL", "GRPO", "Reward Hacking", "奖励黑客", "大模型后训练", "ICLR 2027", "林廷恩", "Qwen-Character"]
tags: ["开放式RL", "Rubric奖励", "GRPO", "Reward Hacking", "ICLR 2027"]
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
  - q: "开放式强化学习（Rubric-based RL / GRPO）最核心的痛点是什么？"
    a: "在医疗、科研、长文写作、角色扮演等没有唯一标准答案的任务中，固定不变的评分细则（Rubric）会随着模型变强而迅速失效。我们在 Qwen3.5-4B 的 GRPO 实验中发现，61.6% 的回复对比存在奖励失效：12.0% 处于盲区（全军覆没、无梯度）、15.6% 已经饱和（全员满分、浪费算力）、34.0% 属于虚假奖励（Reward Hacking，其中 19.8% 甚至直接把好坏顺序排反）。"
  - q: "为什么只改 Rubric（如 EvoRubric / AMARIS）或只加探索引导（如 RuscaRL）不够？"
    a: "因为训练系统的三个环节高度耦合，单点修改只会“按下葫芦浮起瓢”：只加探索引导会让模型更快刷满旧 Rubric，导致饱和样本暴增（15.6% → 17.1%）且 OOD 几乎不涨；只收紧 Rubric 不给引导，又会把标准拉到模型探索不到的高度，导致盲区上升（12.0% → 13.3%）。HarnessRL 联动调控任务采样、探索引导与评分细则三个接口，同时压低了全部三类失效。"
  - q: "HarnessRL 中的即时评判器（JIT Critic）起什么作用？"
    a: "直接让 LLM 在线改 Rubric 或加 Prompt 引导很容易改偏、反复横跳。JIT Critic 在真正应用任何候选更新之前，先在当前冻结策略上“实测效果”，只有收益落在校准好的接受区间内才放行，否则带着实测数据打回重写。消融实验表明，去掉 JIT Critic 会让 OOD 性能从 49.8 骤降至 45.9，Rubric 反复撤销率从 1.6% 飙升到 14.1%。"
  - q: "引入 Harness Evolver 会不会让训练成本变得很贵？"
    a: "恰好相反，总算力反而更省。虽然 HarnessRL 单步计算量是原生 GRPO 的 1.6 倍（每 100 步 6.7 vs 4.3 集群小时），但它只需 250 步（总计 17.5 集群小时，含冷启动）就达到最佳 OOD 效果；而 GRPO 要跑到 475 步（20.4 集群小时），AMARIS++ 要 300 步（18.3 集群小时）。在完全相同的 17.5 集群小时预算下，HarnessRL 依然领先最强基线 +2.9 分。"
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM（ICLR 2026 Oral, Top 1%）中文深度解读"
    url: "/blog/p-genrm-zh/"
    note: "首个带测试时用户扩展的个性化生成式奖励模型，8B 模型全面超越 70B 与 OpenAI o3。"
  - title: "Act-Adaptive Margin / AAM（ACL 2026 Oral, Top 3%）"
    url: "/publications/"
    note: "面向主观模糊偏好的免标注动态间隔校准奖励模型。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/publications/"
    note: "我们早在 2022 年提出并大规模落地的全双工口语对话系统架构（响应延迟降低 50%）。"
---

<div class="tldr-box">
  <div class="tldr-label">一分钟核心速览（TL;DR）</div>
  <p><strong>核心痛点：</strong>在医疗、科研、写作、角色扮演等开放式任务里，用固定 Rubric（自然语言评分细则）跑 GRPO 强化学习，<strong>61.6% 的样本对都会产生无效或错误的奖励信号</strong>（12.0% 盲区、15.6% 饱和、34.0% 虚假奖励 / Reward Hacking），导致“训练分数一路狂飙，真实质量原地倒退”。</p>
  <p><strong>核心方法（HarnessRL，已被 ICLR 2027 录用）：</strong>把<strong>任务采样（$p_t$）</strong>、<strong>探索引导（$g_t$）</strong>、<strong>评分细则（$c_t$）</strong>封装成随策略协同进化的<strong>动态训练框架（Training Harness）</strong>，配合双索引<strong>训练记忆库</strong>与<strong>即时评判器（JIT Critic）</strong>——先在冻结策略上实测验证，合格才放行更新。</p>
  <p><strong>核心收益：</strong>在自建五领域基准 <strong>Rubric-Mix-10k</strong>（Qwen3.5-4B / 9B）上，OOD 泛化超越最强自适应基线 AMARIS++ <strong>+2.8 ~ +3.1 分</strong>（超 GRPO +5.9 分），奖励与真实质量一致性从 <strong>38.4% 提升至 48.9%</strong>，且达到最优 OOD 权重的步数几乎减半、<strong>总 GPU 集群耗时反而比 GRPO 更低</strong>。</p>
</div>

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">+3.1 分</div>
    <div class="kpi-label">Qwen3.5-9B OOD 超越最强基线 AMARIS++（超原生 GRPO +5.9 分）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">17.5 小时</div>
    <div class="kpi-label">第 250 步即达最优 OOD，总集群耗时低于 GRPO 的 20.4 小时（475 步）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">1.6%</div>
    <div class="kpi-label">Rubric 反复撤销率（无记忆与 Critic 时高达 22.3%，AMARIS++ 为 18.2%）</div>
  </div>
</div>

---

## 一、开放式 RL 的最大幻觉：Reward 一路上涨，真实质量却在掉头向下

这两年，基于可验证奖励的强化学习（**RLVR**）在数学和代码领域大杀四方——对就是对、错就是错，单元测试一跑便知。

可一旦走进**开放式生成（Open-Ended Generation）**的真实世界——比如临床医疗问答、复杂长文写作、角色扮演（Role-Play）、复杂指令遵循——根本没有唯一标准答案。目前社区最主流的做法是 **Rubrics as Rewards（评分细则即奖励）**：把“好回答”拆成十几条自然语言打分项，让 LLM Judge 逐条打 `0/1` 分，再用 GRPO 做组内相对优势优化。

听起来很美好，但只要你真跑过 500 步开放式 GRPO，大概率见过下面这个扎心画面：**训练奖励曲线像坐火箭一样从 43 涨到 70+，但拿更强的裁判（Oracle）一测，真实质量早在第 200 步就见顶下滑了！**

模型到底学了什么？它学会了“应试作弊”——开头先夸一段情绪价值拉满的套话，结尾郑重宣布“以上已完整满足您的全部要求”。

我们对 Qwen3.5-4B 在 5 大开放领域上的 GRPO 训练做了逐对解剖（用更强、不看 Rubric 的 Claude Sonnet 5 作为 Oracle 基准，其与人类标注者的 Kendall's $\tau$ 一致性达 0.82），发现了一个惊人数字：**61.6% 的样本对，都在给策略传递无效甚至有毒的梯度信号！**

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三类 Rubric 奖励失效模式：Blind 盲区、Saturated 饱和、Spurious 虚假奖励">
  <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="GRPO 训练中三类失效占比及训练奖励与真实质量背离曲线" style="margin-top: 14px;">
  <figcaption><strong>图 1：静态 Rubric 下的 GRPO 失效实证。</strong>上方展示裁判打分 $S$ 与真实质量排序 $Q$ 之间的三种失配；左下显示 500 步 GRPO 中高达 61.6% 的样本对失效（12.0% 盲区、15.6% 饱和、34.0% 虚假，其中 19.8% 直接排反）；右下清晰呈现出“训练 Reward 飙升、Oracle 真实质量先升后降”的典型 Reward Hacking。</figcaption>
</figure>

把这 61.6% 拆开看，本质上只有**三种截然不同的“病症”**：

1. **盲区（Blind，12.0%）—— 题太难，够不着：** 一组 8 条采样全得 `0` 分（$S = [\times,\times,\times,\times]$），哪怕里面其实有写得明显更好的回复，GRPO 组内方差为 0，模型啥也学不到。
2. **饱和（Saturated，15.6%）—— 题太易，刷腻了：** 一组 8 条采样全得 `1` 分（$S = [\checkmark,\checkmark,\checkmark,\checkmark]$），同样方差为 0，白白烧 GPU 算力。
3. **虚假奖励（Spurious，34.0%，其中 19.8% 彻底颠倒）—— 题有漏洞，被钻空子：** 这一条 Rubric 确实能拉开分差，但高分回复靠的是套话、堆字数或迎合立场，而不是真实质量变好。

---

## 二、为什么“头疼医头”只会按下葫芦浮起瓢？

近一年来，学术界也提出过不少动态改进方法：一派给模型加**探索脚手架/提示（Rollout Guidance）**（如 RuscaRL、SkillRL）；另一派让模型动态**重写 Rubric**（如 EvoRubric、AMARIS）。

但我们对比后发现，**只改其中一个环节，本质上是把问题转嫁给另一个环节**：

- **只加探索引导、不改 Rubric/采样**：模型很快就靠提示刷满固定 Rubric，**饱和比例从 15.6% 飙升到 17.1%**，而且模型学的是“迎合旧 Rubric”，在域外（OOD）评测上几乎零提升（仅从 43.9 涨到 44.3）。
- **只收紧 Rubric、不给探索引导**：虽然堵住了一部分作弊漏洞，但新标准一下子拔得太高，策略自己探索不到，**盲区比例反而从 12.0% 涨到 13.3%**。

打个生活中的比方：培养一名长跑选手，如果教练只换更难的动作标准（改 Rubric）却不示范怎么发力（缺 Guidance），选手只会原地懵圈；如果只拼命给辅助器械（加 Guidance）却不把练熟的基础课减量（缺 Sampling 调控），每天都在重复无用功。

> **核心洞察：** 任务采样（练什么题）、探索引导（怎么练）、评分细则（怎么评）并不是三个孤立的超参，而是**同一个训练框架（Training Harness）$\mathcal{H}_t = (p_t, g_t, c_t)$ 的三个联动接口**，必须跟着策略 $\pi_{\theta_t}$ 同步诊断、协同进化。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 整体架构：三接口动态训练框架与 Harness Evolver">
  <figcaption><strong>图 2：HarnessRL 核心范式。</strong>在标准 RL 循环外围构建动态训练框架 $\mathcal{H}_t = (p_t, g_t, c_t)$，由训练记忆库 $\mathcal{M}$ 与进化器 $\mathcal{E}$（归因器 → 提案器 → 即时评判器）实时诊断奖励失效，并精准路由到对应接口进行更新。</figcaption>
</figure>

---

## 三、HarnessRL 核心设计：三接口联动 + 双索引记忆 + JIT Critic

HarnessRL 完美兼容现有 GRPO 流程，不需要改动策略模型结构。它把三类“病症”精准路由到三个可控接口：

| 失效类型 | 根因诊断 | 对应接口 | HarnessRL 的精准动作 |
| :--- | :--- | :--- | :--- |
| **饱和（Saturated）** | 模型已掌握该题，组内无优势差 | **任务采样 $p_t$** | 分档下调采样权重（$1.0 \to 0.61 \to 0.38 \to 0.17$），并用重要性采样系数 $u_t = \frac{1}{N p_t^i}$ 保证优化目标无偏 |
| **盲区（Blind）** | 策略靠自身采样探索不到好行为 | **探索引导 $g_t$** | 临时挂载 `<criterion>` / `<reference>` / `<critique>` 引导字段，一旦学会就**自动撤除**（评测时 $g_t = \emptyset$，零泄漏） |
| **虚假（Spurious）** | 评分细则存在漏洞被 Reward Hack | **评分细则 $c_t$** | 执行 `rewrite / split / merge / reweight / create / delete` 原子操作，同时锁定锚点条目（Anchor Criteria）防漂移 |

真正让 HarnessRL 稳如磐石的，是下面两套“防翻车”机制（见图 3）：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="HarnessRL 详细工作流：记忆检索、归因器、提案器与 JIT Critic 闭环验证">
  <figcaption><strong>图 3：HarnessRL 在写作任务上的完整单步演进。</strong>重点看左下角的拒绝-重试闭环：第 1 轮提案中，探索引导“药效太猛”（$\Delta_g = +31.7$ 超出上限），Rubric 修改又“毫无作用”（$\Delta_c = -0.4$），<strong>JIT Critic 直接当场驳回</strong>并把实测数值退回给提案器；第 2 轮提案器精准收敛到落入校准区间的优质更新，才正式生效。</figcaption>
</figure>

### 1. 双索引训练记忆库（Harness Memory $\mathcal{M}_t$）
如果只看当前一步的打分矩阵，系统根本分不清“这次全 0 分”是偶发采样波动，还是模型真的长期卡壳。HarnessRL 用 ChromaDB 维护两个索引：
- **时间索引（Within-task Time Index）：** 检索同一道题的历史轨迹，一眼区分“偶发噪声”和“持续失效”，避免反反复复改了又撤。
- **语义索引（Cross-task Semantics Index）：** 用 `bge-base-en-v1.5` 检索其他任务里语义相似（余弦相似度 $\ge 0.82$）的评分标准及其正负样本，实现**跨任务经验迁移**。统计显示，被采纳的 `<reference>` 引导中，**58% 来自跨任务捐赠样本**；只要语义索引命中了有效证据，更新采纳率就从 **44% 跃升至 71%**！

### 2. “归因—提案—即时评判”三权分立闭环（JIT Critic）
很多自适应训练失败的根源，在于让同一个 LLM “既当运动员又当裁判”——脑补一个 Rubric 改动就直接上线训练，改坏了也浑然不知。

HarnessRL 强制把 **归因器（Attributor）**、**提案器（Proposer）** 和 **即时评判器（JIT Critic）** 拆开，最多进行 $B=3$ 轮“先测后上”的验证：
- **对虚假 Rubric 修改：** 真正的堵漏洞应该**压低**被刷高分的旧回复得分（$\Delta_c = \bar{r}_t - \bar{r}(Y_t, \tilde{c}_{t+1}) \in [3.1, 28.0]$），且改写后的标准必须在组内保留区分度。
- **对盲区探索引导：** 在**冻结当前策略 $\pi_{\theta_t}$** 下重新采样，引导带来的提分必须落在校准区间 $\Delta_g \in [10.2, 28.0]$——太弱没效果，太强等于直接泄题，都会被打回重写。

正是这套“上岗前先考试”的机制，把 Rubric 反复撤销率（Reversal Rate）从无 Critic/记忆时的 **22.3%**、AMARIS++ 的 **18.2%**，断崖式压低到了 **1.6%**！

---

## 四、实测数据：全面刷新 SOTA，且总算力比 GRPO 还省

为了系统检验开放式 RL，我们构建并开源了跨五大领域的综合套件 **Rubric-Mix-10k**：包含 **8,600 条训练任务**（共 110,606 条带权 Rubric）、**1,250 条域内测试题**，以及 **5 个独立的域外（OOD）权威榜单**（医疗 MedQA、科学 GPQA-Diamond、写作 WritingBench、角色扮演 RoleBench、指令遵循 IFBench——其中 4 个完全不依赖训练裁判，彻底杜绝“刷裁判分”）。

<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>训练方法</th>
      <th>Qwen3.5-4B 域内均值</th>
      <th>Qwen3.5-4B OOD 均值</th>
      <th>Qwen3.5-9B 域内均值</th>
      <th>Qwen3.5-9B OOD 均值</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>GRPO（静态 Rubric）</td><td>57.8</td><td>43.9</td><td>63.6</td><td>51.4</td></tr>
    <tr><td>RuscaRL（仅探索引导）</td><td>60.8</td><td>44.3</td><td>65.8</td><td>51.7</td></tr>
    <tr><td>SkillRL（仅探索引导）</td><td>60.4</td><td>44.6</td><td>65.4</td><td>52.0</td></tr>
    <tr><td>EvoRubric（仅改 Rubric）</td><td>60.7</td><td>46.2</td><td>65.9</td><td>53.5</td></tr>
    <tr><td>AMARIS（改 Rubric + 记忆）</td><td>60.9</td><td>46.5</td><td>66.0</td><td>53.8</td></tr>
    <tr><td>AMARIS++（三接口但无 JIT Critic）</td><td>61.5</td><td>47.0</td><td>66.6</td><td>54.2</td></tr>
    <tr class="highlight-row"><td><strong>HarnessRL（本文方法）</strong></td><td><strong>64.5 (+3.0)</strong></td><td><strong>49.8 (+2.8)</strong></td><td><strong>69.5 (+2.9)</strong></td><td><strong>57.3 (+3.1)</strong></td></tr>
  </tbody>
</table>
</div>

三个结果尤其值得一线 RL 工程师关注：

1. **越开放的任务，增益越大：** 在 Qwen3.5-4B 上，HarnessRL 在最主观的**写作（+3.7）**和**角色扮演（+3.7）**上拉开的差距最大；扩展到 Qwen3.5-9B 后，OOD 领先最强基线 AMARIS++ 进一步扩大到 **+3.1 分**（领先原生 GRPO **+5.9 分**），统计显著性 $p < 0.001$。
2. **彻底打破三类失效的此消彼长：** 如图 4 所示，HarnessRL 是唯一把 **盲区（10.5%）**、**饱和（13.4%）**、**虚假奖励（27.2%）** 三条曲线全部压下去的方法，最终奖励与 Oracle 真实质量的一致性从 GRPO 的 **38.4%** 跃升至 **48.9%**。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="训练过程中盲区、饱和、虚假三类失效比例演化对比">
  <figcaption><strong>图 4：三类失效比例随训练步数的变化（Qwen3.5-4B）。</strong>RuscaRL 降了盲区却推高饱和，AMARIS 降了虚假却推高盲区；HarnessRL 唯一实现三项全降。</figcaption>
</figure>

3. **算力账算得过来——不仅不更贵，反而更省卡！** 在 16 节点 H100 集群上的实测表明（图 5）：虽然 HarnessRL 每 100 步比 GRPO 多花约 2.4 集群小时（6.7 vs 4.3），但因为每一步梯度都“拳拳到肉”，它在**第 250 步（总计 17.5 集群小时，含冷启动）就达到最优 OOD 效果**，反而比 GRPO（第 475 步，20.4 集群小时）和 AMARIS++（第 300 步，18.3 集群小时）**更省总算力**！哪怕强行卡死在相同的 17.5 集群小时预算下，HarnessRL 依然领先 AMARIS++ **+2.9 分**。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="每 100 步算力拆解与达到最优 OOD 的总集群小时数对比">
  <figcaption><strong>图 5：训练效率帕累托前沿。</strong>右图清晰可见，HarnessRL 处于左上角绝对优势区——花更少的总集群小时，拿到远超全部基线的 OOD 性能。</figcaption>
</figure>

---

## 五、一镜到底：看 HarnessRL 如何在真实题目上“因材施教”

来看一道随机抽样的化学问答训练题（*“纤维素滤纸的哪些特性使其适用于分析化学与临床场景？”*）在 500 步里的真实轨迹（图 6）：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="单任务全生命周期案例追踪：采样权重、引导挂载、Rubric 演进与 Oracle 质量曲线">
  <figcaption><strong>图 6：单任务动态协同进化实录。</strong>留意第 260 步的关键现象：当 HarnessRL 收紧存在漏洞的 Rubric 后，组内训练 Reward 骤降（100 → 32.8），但灰虚线代表的 <strong>Oracle 真实质量反而稳步爬升（58.1 → 61.0）</strong>。</figcaption>
</figure>

- **Step 30（识别虚假）：** 模型胡说“每个葡萄糖单元有六个羟基”居然还在宽松旧 Rubric 上拿高分 → 立刻删除宽松条目，新建“三个羟基”“偶联反应名称”等硬核标准。
- **Step 55（识别盲区）：** 改严后全组都答不出偶联反应名 → 自动挂载 `<criterion>` 和 `<reference>` 探索脚手架。
- **Step 130（识别饱和）：** 模型彻底学会了！自动撤掉脚手架，把任务采样权重降到 $\gamma_1$，并合并冗余条款。
- **Step 260 → 440（持续拔高）：** 在模型掌握基础化学事实后，进一步演化出“区分本征特性与工程改性”的高阶 Rubric，同时将采样权重降至 $\gamma_2$，把宝贵算力让给更有提升空间的题目。

---

## 六、给大模型后训练实践者的启发

当你开始做开放式领域的 RL 后训练——无论是角色扮演、复杂写作、医疗科普还是通用 Agent——**不要再把题库分布、探索提示和 Rubric 当成开训前拍脑袋定死的静态配置**。

策略在成长，**训练框架（Harness）本身也应该是可观测、有记忆、可实测验证的协同进化系统**。

欢迎阅读论文原文 [arXiv:2610.26426](https://arxiv.org/abs/2610.26426)，也欢迎关注并 Star 我们的开源项目 [Tongyi-ConvAI/Qwen-Character/HarnessRL](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL)！
