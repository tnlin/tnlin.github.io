---
layout: post
featured: true
category_key: rl
category_label: "强化学习"
title: "HarnessRL：面向开放式强化学习的协同演化训练框架"
seo_title: "HarnessRL（ICLR 2027）：面向开放式强化学习的协同演化训练框架"
subtitle: "静态 Rubric GRPO 中有 61.6% 的 rollout 样本对携带失效信号。HarnessRL 通过即时评判器协同演化任务采样、生成引导与评分准则，以更低总算力取得更高域外泛化。"
card_summary: "对静态 Rubric GRPO 的系统审计发现 61.6% 的样本对信号失效。HarnessRL 协同演化采样、引导与评分准则，以更低总算力显著提升域外泛化。"
date: 2026-12-25 10:05:00 +0800
permalink: /blog/harnessrl-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ICLR 2027"
read_time: "约 7 分钟"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 三接口协同演化训练框架示意图"
description: "ICLR 2027 论文 HarnessRL 研究博客：揭示开放式 GRPO 中 61.6% 的失效样本对（盲区、饱和、虚假），以及如何通过记忆库与即时评判器协同演化训练框架。"
keywords: ["HarnessRL", "开放式强化学习", "Rubric RL", "GRPO", "Reward Hacking", "训练框架", "ICLR 2027", "林廷恩", "Qwen-Character"]
tags: ["强化学习", "开放式 RL", "Rubric 奖励", "GRPO"]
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
  - q: "HarnessRL 解决开放式强化学习（GRPO）中的什么核心问题？"
    a: "在医疗、科学、写作、角色扮演等开放任务中，静态 Rubric GRPO 有 61.6% 的 rollout 样本对携带失效信号：盲区（全失败，12.0%）、饱和（全通过，15.6%）和虚假准则（高分不代表高质量，34.0%）。HarnessRL 协同演化任务采样、生成引导与评分准则，同时压低三类失效。"
  - q: "为什么只改 Rubric（EvoRubric / AMARIS）或只加引导（RuscaRL）不够？"
    a: "单接口修改只会把问题转移到另一个接口：只加引导会让静态题目更快饱和（15.6% → 17.1%）；只收紧评分准则会让策略够不到新要求，反而拉高盲区比例（12.0% → 13.3%）。"
  - q: "即时评判器（JIT Critic）的作用是什么？"
    a: "每次候选更新提交前，JIT Critic 都在当前冻结策略上实测其真实效果，只放行落在校准带宽内的改动。去掉 JIT Critic 后，Qwen3.5-4B 域外分数从 49.8 掉到 45.9，准则倒挂率由 1.6% 飙升至 14.1%。"
  - q: "引入外层演化器会让总训练算力变贵吗？"
    a: "不会。虽然单步开销高 1.6 倍（6.7 vs 4.3 集群小时 / 百步），但 HarnessRL 在第 250 步就达到域外峰值，总耗时 17.5 集群小时，比 GRPO（第 475 步，20.4 集群小时）更省算力。"
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM（ICLR 2026 Oral）"
    url: "/blog/p-genrm-zh/"
    note: "支持测试时用户扩展的个性化生成式奖励模型。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh/"
    note: "面向类人交互的全双工口语对话系统。"
---

在数学与编程任务中，单元测试和符号校验器能给出明确的对错信号。但在医疗问答、科学解释、创意写作、角色扮演等开放式任务里，后训练高度依赖由 LLM Judge 打分的**自然语言评分准则（Rubric）**。

实际训练中，这类任务经常出现一个令人困扰的现象：训练面板上的奖励曲线一路走高，真实评测质量却停滞甚至回落。根源在于——**策略模型每一步都在变化，而围绕它的整个训练配置（采什么题、怎么探索、按什么准则打分）却始终静止**。在 **HarnessRL**（ICLR 2027）中，我们定量审计了静态 Rubric RL 失效的原因，并提出让**训练框架与策略模型协同演化**，在显著提升域外泛化的同时反而降低了总训练算力。

<div class="takeaway-box">
  <div class="takeaway-title">核心摘要</div>
  <ul>
    <li><strong>问题诊断：</strong>对 500 步标准 GRPO 的实证审计发现，<strong>61.6% 的 rollout 样本对</strong>携带失效信号——盲区（12.0%）、饱和（15.6%）与虚假准则（34.0%）。</li>
    <li><strong>核心方案：</strong>将任务采样（$p_t$）、临时生成引导（$g_t$）与评分准则（$c_t$）统一为可演化训练框架，由双索引记忆库驱动，并在提交前经<strong>即时评判器（JIT Critic）</strong>在当前策略上实测验证。</li>
    <li><strong>实验成果：</strong>在 Qwen3.5-4B 与 9B 上，HarnessRL 相比最强自适应基线在域外评测提升 <strong>+2.8 ~ +3.1 分</strong>（较 GRPO 提升 +5.9 分），达到峰值所需的<strong>总集群算力反而更低</strong>（17.5 vs 20.4 集群小时）。</li>
  </ul>
</div>

---

## 一、问题与挑战：为什么静态 Rubric 会在训练中途失效？

为了看清训练奖励与真实质量背离的根因，我们对 Qwen3.5-4B 的 500 步 Rubric GRPO 进行了全量审计，引入不看 Rubric 的强评审模型（Claude Sonnet 5，与人类标注一致性 Kendall's $\tau = 0.82$）作为 Oracle 质量参照。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三类失效信号：盲区、饱和、虚假">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="失效占比与奖励/真实质量背离曲线">
  </div>
  <figcaption><strong>图 1：</strong>左：对比 Rubric 评分（$S$）与 Oracle 真实排序（$Q$）划分出三类失效样本对。右：静态 GRPO 中高达 61.6% 的样本对失效（盲区 12.0%、饱和 15.6%、虚假 34.0% 且含 19.8% 反向倒挂），导致第 200 步之后训练奖励继续上涨而真实质量开始下滑。</figcaption>
</figure>

更重要的是，这三类失效分布在 RL 循环的不同环节——**只动其中一个旋钮，往往会把失效挤压到另一个环节**。点击下方标签可直观对比三类失效及单接口修复的局限：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">交互诊断</div>
      <div class="widget-title">三类 Rubric 失效机理与单接口修改的瓶颈</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="spurious">虚假准则 (34.0%)</button>
      <button class="w-btn" type="button" data-w-tab="saturated">任务饱和 (15.6%)</button>
      <button class="w-btn" type="button" data-w-tab="blind">探索盲区 (12.0%)</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="spurious">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效表现</h4><p>Rubric 分出了高低，但 <strong>19.8% 的样本对排序与真实质量完全相反</strong>。模型学会靠开头赞美、堆砌字数或声称“已满足全部要求”刷分。</p></div>
      <div class="w-box"><h4>单接口修复为何受限</h4><p>只收紧评分准则（EvoRubric / AMARIS）会让新要求超出当前策略能力，反而把<strong>盲区比例推高</strong>（12.0% &rarr; 13.3%）。</p></div>
      <div class="w-box"><h4>HarnessRL 对策 &rarr; 评分准则 ($c_t$)</h4><p>在锁定核心锚点的前提下执行 <code>rewrite / split / merge / create / delete</code>，经 JIT Critic 校验（$\Delta_c \in [3.1, 28.0]$，必须实测压低刷分样本得分）。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="saturated">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效表现</h4><p>组内所有 rollout 全部满分（$S = [\checkmark,\checkmark,\checkmark,\checkmark]$），组内方差归零，GRPO 优势值为 0，白白消耗采样算力。</p></div>
      <div class="w-box"><h4>单接口修复为何受限</h4><p>在固定 Rubric 上只加生成引导（RuscaRL）会加速题目饱和，反而把<strong>饱和比例推高</strong>（15.6% &rarr; 17.1%）。</p></div>
      <div class="w-box"><h4>HarnessRL 对策 &rarr; 任务采样 ($p_t$)</h4><p>逐步下调已掌握题目的采样权重（$1.0 \to 0.61 \to 0.38 \to 0.17$），并加入重要性采样修正 $u_t = 1/(Np_t^i)$ 保持梯度无偏。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="blind">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效表现</h4><p>组内所有 rollout 全部失败（$S = [\times,\times,\times,\times]$），策略靠自身探索始终碰不到正样本，同样方差归零、无有效梯度。</p></div>
      <div class="w-box"><h4>单接口修复为何受限</h4><p>永久性脚手架容易让策略过拟合到训练提示词，域外迁移微弱（仅比 GRPO 高 +0.4）。</p></div>
      <div class="w-box"><h4>HarnessRL 对策 &rarr; 生成引导 ($g_t$)</h4><p>临时挂载 <code>&lt;criterion&gt;</code>、<code>&lt;reference&gt;</code> 或 <code>&lt;critique&gt;</code>，校验增幅在 $\Delta_g \in [10.2, 28.0]$ 内，掌握后立即撤除（评测时 $g_t = \emptyset$）。</p></div>
    </div>
  </div>
</div>

---

## 二、思考与方案：记忆驱动 + 即时评判的三接口协同演化

既然三类失效彼此耦合，HarnessRL 将训练环境抽象为包含三个接口的**训练框架（Training Harness）** $\mathcal{H}_t = (p_t, g_t, c_t)$，由外层**框架演化器（$\mathcal{E}$）**与**双索引记忆库（$\mathcal{M}$）**共同维护。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 系统架构：内层 RL 循环与外层演化器">
  <figcaption><strong>图 2：</strong>HarnessRL 整体架构。内层 GRPO 按 $p_t$ 采题、在临时引导 $g_t$ 下采样、由 $c_t$ 打分；外层演化器检索记忆库 $\mathcal{M}$ 完成归因、提案与实测校验。</figcaption>
</figure>

让训练环境动态变化最大的风险是震荡与噪声放大。我们在工程与算法上做了两个关键约束：

1. **双索引记忆库（$\mathcal{M}$）：** *时间索引*记录每道题跨步历史，避免被单步随机采样误导；*语义索引*（`bge-base-en-v1.5`，余弦相似度 $\ge 0.82$）检索语义相近任务的成功轨迹作为跨任务参考——贡献了 **58%** 的有效 `<reference>` 引导，并将评判器采纳率从 **44% 提升至 71%**。
2. **即时评判器（JIT Critic）：** 严格分离“提出修改”与“采纳修改”。任何引导或准则改写，在生效前都必须在**当前冻结策略**上实测验证（最多 $B=3$ 轮修订）。过强的引导（$\Delta_g > 28.0$，相当于直接泄题）或未能堵住刷分漏洞的准则修改（$\Delta_c < 3.1$）会被当场驳回。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="单步演化示例：JIT Critic 驳回第 1 轮粗糙提案并在第 2 轮校准放行">
  <figcaption><strong>图 3：</strong>单步演化实录。第 1 轮中过强的引导（$\Delta_g = +31.7$）与无效准则修改（$\Delta_c = -0.4$）均被 JIT Critic 驳回，指导第 2 轮生成校准更新。结合记忆库与即时评判器，准则倒挂率由 <strong>22.3%</strong> 降至 <strong>1.6%</strong>。</figcaption>
</figure>

---

## 三、实验成果：更高的域外泛化，更低的总训练算力

我们在五个开放领域（医疗、科学、创意写作、角色扮演、指令遵循）上训练 **Qwen3.5-4B** 与 **Qwen3.5-9B**，并在域内保留集与五个独立域外基准（**MedQA**、**GPQA-Diamond**、**WritingBench**、**RoleBench**、**IFBench**）上进行系统评测。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果对比</div>
      <div class="widget-title">HarnessRL 对比静态 GRPO 与各类自适应基线</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="9b-ood">Qwen3.5-9B · 域外 OOD</button>
      <button class="w-btn" type="button" data-w-tab="9b-id">Qwen3.5-9B · 域内 ID</button>
      <button class="w-btn" type="button" data-w-tab="4b-ood">Qwen3.5-4B · 域外 OOD</button>
      <button class="w-btn" type="button" data-w-tab="4b-id">Qwen3.5-4B · 域内 ID</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="9b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 医疗 58.9 · 科学 41.6 · 写作 78.3 · 角色 63.9 · 指令 43.6</span><strong>57.3 (+3.1)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++（三接口无 JIT Critic）</span><strong>54.2</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS（准则演化 + 记忆）</span><strong>53.8</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric（仅准则演化）</span><strong>53.5</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL（仅生成引导）</span><strong>52.0 / 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>51.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="9b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 医疗 64.6 · 科学 69.9 · 写作 73.8 · 角色 63.5 · 指令 75.9</span><strong>69.5 (+2.9)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>66.6</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>66.0 / 65.9</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>RuscaRL / SkillRL</span><strong>65.8 / 65.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>63.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 医疗 46.5 · 科学 35.4 · 写作 73.0 · 角色 56.6 · 指令 37.5</span><strong>49.8 (+2.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>47.0</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>46.5 / 46.2</strong></div><div class="bar-track"><div class="bar-val" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL</span><strong>44.6 / 44.3</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>43.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 医疗 59.3 · 科学 64.6 · 写作 69.2 · 角色 58.9 · 指令 70.7</span><strong>64.5 (+3.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>61.5</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / RuscaRL</span><strong>60.9 / 60.8</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric / SkillRL</span><strong>60.7 / 60.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（静态 Rubric）</span><strong>57.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
  </div>
</div>

### 三类失效同步下降，整体算力位于帕累托前沿

- **唯一同步压低三类失效的方法：** HarnessRL 将奖励评分与 Oracle 真实质量的一致率从 **38.4% 提升至 48.9%**，避免了“按下葫芦浮起瓢”的权衡。
- **单步略贵，但总算力更省：** 尽管 JIT 校验使每百步耗时为 6.7 集群小时（GRPO 为 4.3 集群小时，16 节点 H100），但有效梯度密度大幅提升——HarnessRL 在 **第 250 步（17.5 集群小时）**即达到域外最高点，总成本低于 GRPO（第 475 步，20.4 集群小时）与 AMARIS++（第 300 步，18.3 集群小时）。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="500 步训练过程中盲区、饱和与虚假样本对比例变化">
  <figcaption><strong>图 4：</strong>训练全程三类失效比例演化（Qwen3.5-4B）。RuscaRL 降盲区但推高饱和，AMARIS 降虚假但推高盲区，只有 HarnessRL 同时压低全部三类失效。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="单步耗时构成与达到最佳 OOD 检查点的总集群算力对比">
  <figcaption><strong>图 5：</strong>16 节点 H100 集群上的算力—效果帕累托前沿。HarnessRL 以更少的总集群小时取得了更高的域外性能。</figcaption>
</figure>

### 单题 500 步演化实录

追踪一道科学问答题（*“纤维素滤纸的哪些性质使其适合分析与临床用途？”*）可以直观看到三个接口如何在不同阶段接力配合：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="单一科学任务 500 步采样权重、生成引导与评分准则协同演化轨迹">
  <figcaption><strong>图 6：</strong>单题生命周期追踪。第 260 步收紧一条宽松准则后，训练奖励从 100 骤降至 32.8，但 Oracle 真实质量却从 58.1 稳步上升至 61.0。</figcaption>
</figure>

- **Step 30（虚假）：** 捕获“六个羟基”这一化学幻觉在宽松准则下拿到高分，改写为精确化学检查项。
- **Step 55（盲区）：** 模型尚未探索出偶联反应机理，临时挂载 `<criterion>` 与 `<reference>` 引导。
- **Step 130（饱和）：** 核心考点掌握后撤掉引导、下调采样权重并合并冗余细则。
- **Step 260–440：** 引入更深层区分维度（固有性质 vs 工程改性），把采样预算让渡给尚未饱和的难题。

---

## 四、核心启发（Takeaways）

1. **开放式 RL 的 Reward Hacking 不是单纯的打分器问题，而是系统耦合问题。** 单独改 Rubric 会制造盲区，单独加引导会加速饱和；采样分布、探索引导与评分标准必须联动演化。
2. **绝不放行未经验证的环境修改。** 消融实验中掉点最大的正是移除 JIT Critic（4B 域外 49.8 &rarr; 45.9，准则倒挂率 1.6% &rarr; 14.1%）。在当前冻结策略上做即时实测，是让动态训练框架保持稳定的关键。
3. **训练奖励突然下降有时反而是更健康的信号。** 如图 6 所示，堵住虚假评分漏洞会让表面分数骤降，却能换来真实能力的持续攀升；监控信号健康度比追求单调上涨的 Judge 分数更有意义。
4. **高信号密度比廉价单步更划算。** 花少量单步算力筛选并校准有效梯度，可以把达到最优域外泛化的总训练步数与总集群小时同时压下来。

完整方法细节与消融实验请查阅[论文原文（arXiv:2610.26426）](https://arxiv.org/abs/2610.26426)与[代码仓库](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL)。
