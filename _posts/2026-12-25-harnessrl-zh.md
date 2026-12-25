---
layout: post
title: "为什么静态 Rubric 在开放式 RL 里一定会失效？HarnessRL（ICLR 2027）：让训练框架与策略协同进化"
seo_title: "HarnessRL（ICLR 2027）通俗图文解析：面向开放式强化学习的动态训练框架"
subtitle: "在基于评分细则（Rubric）的 GRPO 训练中，高达 61.6% 的样本对存在奖励失效。HarnessRL 通过双索引记忆与即时评判器（JIT Critic），让任务采样、探索引导与评分细则随策略协同进化。"
date: 2026-12-25 10:05:00 +0800
permalink: /blog/harnessrl-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ICLR 2027"
read_time: "约 6 分钟阅读"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 协同进化训练框架概念插画"
description: "ICLR 2027 录用论文 HarnessRL 交互式图文解读：通过动画演示与实证曲线拆解开放式 GRPO 中 61.6% 的三类奖励失效，以及如何用三接口动态训练框架 + JIT Critic 实现 OOD +3.1 分提升且总算力更省。"
keywords: ["HarnessRL", "开放式强化学习", "Rubric RL", "GRPO", "Reward Hacking", "大模型后训练", "ICLR 2027", "林廷恩", "Qwen-Character"]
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
  - q: "开放式强化学习（Rubric-based GRPO）最核心的痛点是什么？"
    a: "在医疗、科研、写作、角色扮演等没有唯一标准答案的任务中，固定 Rubric 会随策略变强而迅速失效。我们在 Qwen3.5-4B 实验中发现 61.6% 的样本对存在奖励失效：12.0% 盲区、15.6% 饱和、34.0% 虚假奖励（其中 19.8% 排序完全颠倒）。"
  - q: "为什么只改 Rubric 或只加探索引导不够？"
    a: "因为三个环节高度耦合：只加引导（RuscaRL）会推高饱和比例（15.6% → 17.1%）且 OOD 几乎不涨；只收紧 Rubric（AMARIS）又会推高盲区比例（12.0% → 13.3%）。HarnessRL 联动调控三接口，首次实现三类失效同降。"
  - q: "即时评判器（JIT Critic）有多关键？"
    a: "JIT Critic 在应用候选更新前先在冻结策略上实测收益，仅当落入校准接受带才放行。移除它会让 4B OOD 从 49.8 降至 45.9，Rubric 反复撤销率从 1.6% 飙升至 14.1%。"
  - q: "总算力成本会不会变高？"
    a: "不会，反而更省。虽然单步是 GRPO 的 1.6 倍，但 HarnessRL 第 250 步（总计 17.5 集群小时）即达最优 OOD，低于 GRPO 的 475 步（20.4 集群小时）。"
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM（ICLR 2026 Oral, Top 1%）图文深度解读"
    url: "/blog/p-genrm-zh/"
    note: "首个带测试时用户扩展的个性化生成式奖励模型，8B 全面超越 70B 与 OpenAI o3。"
  - title: "全双工口语对话四年演进脉络（2022–2026）"
    url: "/blog/full-duplex-spoken-dialogue-zh/"
    note: "从 KDD 2022 三元轮次控制到端到端全双工语音大模型的系统回顾。"
---

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">+3.1 分</div>
    <div class="kpi-label">Qwen3.5-9B OOD 超越最强基线 AMARIS++（超 GRPO +5.9 分）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">17.5 小时</div>
    <div class="kpi-label">第 250 步即达最优 OOD，总集群耗时低于 GRPO 的 20.4 小时（475 步）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">1.6%</div>
    <div class="kpi-label">Rubric 反复撤销率（无记忆与 Critic 时高达 22.3%）</div>
  </div>
</div>

数学与代码任务有天然的单元测试，可一旦进入医疗、科研、写作与角色扮演等**开放式 RL**，社区普遍依赖自然语言评分细则（Rubric）配合 GRPO。问题在于：**策略模型每一步都在变强，外围的训练配置却纹丝不动。**

先用一张动态图看懂 **HarnessRL（ICLR 2027）** 的完整闭环：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/harnessrl_loop.gif' | relative_url }}" alt="HarnessRL 五步动态演化演示：61.6% 失效诊断、三接口联动、JIT Critic 驳回与采纳闭环、OOD 效率对比">
  <figcaption><strong>动态速览（GIF）：</strong>从解剖静态 GRPO 中 61.6% 的奖励失效，到三接口动态框架（采样 $p_t$ / 引导 $g_t$ / 细则 $c_t$）与 JIT Critic 先测后上闭环。</figcaption>
</figure>

---

## 一、实证解剖：静态 Rubric-GRPO 中 61.6% 的样本对正在失效

我们在五领域开放任务上跑完 500 步 GRPO（Qwen3.5-4B），并用不看 Rubric 的更强裁判（Claude Sonnet 5，与人工标注一致性 Kendall's $\tau = 0.82$）逐对审计，发现了经典幻觉：**训练 Reward 一路冲高，真实质量早在第 200 步就见顶下滑。**

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三类 Rubric 奖励失效：盲区、饱和、虚假">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="三类失效比例及训练奖励与真实质量背离曲线">
  </div>
  <figcaption><strong>图 1：</strong>左图对比裁判打分 $S$ 与 Oracle 真实排序 $Q$；右图显示 61.6% 的样本对失效（12.0% 盲区、15.6% 饱和、34.0% 虚假，含 19.8% 完全排反），造成训练分数虚高而真实质量倒退。</figcaption>
</figure>

点击下方标签，直接对比三类失效的根因、单点修补为什么会“按下葫芦浮起瓢”，以及 HarnessRL 的对应解法：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">交互式诊断图解</div>
      <div class="widget-title">点击切换三类奖励失效与 HarnessRL 精准路由</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="spurious">虚假奖励 (34.0%)</button>
      <button class="w-btn" type="button" data-w-tab="saturated">任务饱和 (15.6%)</button>
      <button class="w-btn" type="button" data-w-tab="blind">探索盲区 (12.0%)</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="spurious">
    <div class="w-grid-3">
      <div class="w-box"><h4>病症表现</h4><p>Rubric 能拉开分差，但 19.8% 的样本对被<strong>排反</strong>——模型学会用开头猛夸、结尾宣称“已全部满足”来钻空子。</p></div>
      <div class="w-box"><h4>单点修补副作用</h4><p>只收紧 Rubric 不给引导（EvoRubric / AMARIS），会把标准拔到策略够不着的高度，<strong>盲区反升</strong>（12.0% &rarr; 13.3%）。</p></div>
      <div class="w-box"><h4>HarnessRL &rarr; 评分细则 ($c_t$)</h4><p>执行 <code>rewrite / split / merge / create / delete</code> 并锁定锚点；JIT Critic 要求改写必须真正<strong>压低</strong>旧组虚高分（$\Delta_c \in [3.1, 28.0]$）。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="saturated">
    <div class="w-grid-3">
      <div class="w-box"><h4>病症表现</h4><p>全组 8 条采样全得 1 分（$S = [\checkmark,\checkmark,\checkmark,\checkmark]$），组内方差为 0，白烧 GPU 算力。</p></div>
      <div class="w-box"><h4>单点修补副作用</h4><p>只加探索引导不改采样（RuscaRL），会让模型更快刷满旧标准，<strong>饱和比例飙升</strong>（15.6% &rarr; 17.1%）。</p></div>
      <div class="w-box"><h4>HarnessRL &rarr; 任务采样 ($p_t$)</h4><p>分档下调采样权重（$1.0 \to 0.61 \to 0.38 \to 0.17$），并用重要性采样系数 $u_t = 1/(Np_t^i)$ 保持优化目标无偏。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="blind">
    <div class="w-grid-3">
      <div class="w-box"><h4>病症表现</h4><p>全组全得 0 分（$S = [\times,\times,\times,\times]$），策略自身采样探索不到好行为，无梯度可学。</p></div>
      <div class="w-box"><h4>单点修补副作用</h4><p>持续保留脚手架会让策略过拟合训练提示词，域外（OOD）几乎零迁移（仅 +0.4 分）。</p></div>
      <div class="w-box"><h4>HarnessRL &rarr; 探索引导 ($g_t$)</h4><p>临时挂载 <code>&lt;criterion&gt;</code> / <code>&lt;reference&gt;</code> / <code>&lt;critique&gt;</code>，经 JIT Critic 校验（$\Delta_g \in [10.2, 28.0]$），学会后即撤除（评测零引导）。</p></div>
    </div>
  </div>
</div>

---

## 二、核心机制：三接口联动 + 双索引记忆 + JIT Critic

HarnessRL 不改策略网络，而是在 GRPO 外围维护随策略同步演化的训练框架 $\mathcal{H}_t = (p_t, g_t, c_t)$：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 整体架构：三接口动态训练框架与进化器">
  <figcaption><strong>图 2：HarnessRL 系统架构。</strong>记忆库 $\mathcal{M}$ 支撑外层进化器 $\mathcal{E}$（归因器 &rarr; 提案器 &rarr; 即时评判器），精准定位并更新三个接口。</figcaption>
</figure>

真正杜绝“越改越乱”的两道护城河：
- **双索引记忆（Memory $\mathcal{M}$）：** 时间索引追踪单题轨迹、过滤偶发噪声；语义索引（`bge-base-en-v1.5`，余弦 $\ge 0.82$）实现**跨任务样本迁移**——58% 的 `<reference>` 引导来自跨任务捐赠，命中检索时更新采纳率由 **44% 跳升至 71%**。
- **即时评判器（JIT Critic）：** 把“提案”和“验收”拆开。每次候选更新都先在**当前冻结策略**上实测（图 3 左下角：第 1 轮因引导过猛 $\Delta_g = +31.7$ 与细则无效 $\Delta_c = -0.4$ 被直接驳回，第 2 轮精准落入接受带后放行），把 Rubric 反复撤销率从 **22.3%** 压低到 **1.6%**。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="HarnessRL 单步详细演进：记忆检索、归因、JIT Critic 驳回重试闭环">
  <figcaption><strong>图 3：</strong>写作任务上的完整单步闭环。JIT Critic 先在冻结策略上量化验证再放行，彻底避免盲目改写 Rubric 导致的训练震荡。</figcaption>
</figure>

---

## 三、五领域实测与算力效率（交互对比）

我们在医疗、科学、写作、角色扮演、指令遵循五大开放领域及对应 5 个独立 OOD 榜单（**MedQA、GPQA-Diamond、WritingBench、RoleBench、IFBench**）上系统评测了 Qwen3.5-4B 与 Qwen3.5-9B。点击切换不同规模与评测集：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">交互式实验对比</div>
      <div class="widget-title">HarnessRL vs. 各自适应基线（4B / 9B 全域与 OOD）</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="9b-ood">Qwen3.5-9B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="9b-id">Qwen3.5-9B · 域内</button>
      <button class="w-btn" type="button" data-w-tab="4b-ood">Qwen3.5-4B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="4b-id">Qwen3.5-4B · 域内</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="9b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong> — 医疗 58.9 · 科学 41.6 · 写作 78.3 · 角色 63.9 · 指令 43.6</span><strong>57.3 (+3.1)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++（三接口无 JIT Critic）</span><strong>54.2</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric（仅改 Rubric）</span><strong>53.8 / 53.5</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL（仅加引导）</span><strong>52.0 / 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>51.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="9b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong> — 医疗 64.6 · 科学 69.9 · 写作 73.8 · 角色 63.5 · 指令 75.9</span><strong>69.5 (+2.9)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>66.6</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>66.0 / 65.9</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>RuscaRL / SkillRL</span><strong>65.8 / 65.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>63.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="4b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong> — 医疗 46.5 · 科学 35.4 · 写作 73.0 · 角色 56.6 · 指令 37.5</span><strong>49.8 (+2.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>47.0</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>46.5 / 46.2</strong></div><div class="bar-track"><div class="bar-val" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL</span><strong>44.6 / 44.3</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>43.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="4b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong> — 医疗 59.3 · 科学 64.6 · 写作 69.2 · 角色 58.9 · 指令 70.7</span><strong>64.5 (+3.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>61.5</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / RuscaRL</span><strong>60.9 / 60.8</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric / SkillRL</span><strong>60.7 / 60.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>57.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="盲区、饱和、虚假三类失效比例随训练步数演化">
  <figcaption><strong>图 4：</strong>HarnessRL 是唯一同时压低盲区（10.5%）、饱和（13.4%）与虚假奖励（27.2%）的方法，奖励与 Oracle 一致性由 38.4% 提升至 48.9%。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="每百步集群算力拆解与达到最优 OOD 的总耗时对比">
  <figcaption><strong>图 5：</strong>16 节点 H100 集群实测效率。HarnessRL 在第 250 步（共 17.5 集群小时）即达最优 OOD，比 GRPO（475 步、20.4 小时）更省总算力且高出 +5.9 分。</figcaption>
</figure>

---

## 四、真实案例全轨迹：组内得分骤降，真实质量稳步攀升

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="纤维素滤纸任务 500 步完整演化轨迹">
  <figcaption><strong>图 6：</strong>一道科学题在 500 步里的真实生命周期：Step 30 揪出幻觉改写标准 &rarr; Step 55 为盲区挂载引导 &rarr; Step 130 掌握后撤除引导并降权 &rarr; Step 260 收紧漏洞后训练 Reward 骤降（100 &rarr; 32.8），而 <strong>Oracle 真实质量持续攀升（58.1 &rarr; 61.0）</strong>。</figcaption>
</figure>

欢迎阅读完整论文 [arXiv:2610.26426](https://arxiv.org/abs/2610.26426)，并关注代码主页 [Tongyi-ConvAI/Qwen-Character/HarnessRL](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL)。
