---
layout: post
featured: true
category_key: rl
category_label: "强化学习"
title: "HarnessRL：模型明明答得更好，奖励怎么从 100 掉到了 32.8？"
seo_title: "HarnessRL · 开放式强化学习中如何让训练规则跟着模型变"
subtitle: "同一道科学题，训练到一半，评分标准变了。怎么判断模型学会了什么，又该让它接着练什么？"
card_summary: "同一道科学题，训练到一半，评分标准变了。怎么判断模型学会了什么，又该让它接着练什么？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2026-12-25 10:05:00 +0800
permalink: /blog/harnessrl-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ICLR 2027"
read_time: "约 9 分钟"
math: false
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 三接口协同演化训练框架示意图"
description: "从一道滤纸题追踪 HarnessRL 如何改变采样、提示和评分标准，并用独立评审和域外测试检验开放式强化学习的效果。"
keywords: ["HarnessRL", "开放式强化学习", "Rubric RL", "GRPO", "Reward Hacking", "训练框架", "ICLR 2027", "林廷恩", "Qwen-Character"]
tags: ["强化学习", "开放式 RL", "Rubric 奖励", "GRPO"]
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
- q: 为什么不用独立评审直接当训练奖励？
  a: 我们需要一把不随训练变化的尺。独立评审只用于分析，它的排序没有提供给训练框架。如果把这套评审也纳入优化，就得再想办法验证模型是否只学会了迎合它。
- q: 推理时还要带着训练提示吗？
  a: 不用。提示只在训练中临时提供，评测时移除。这样才能检验离开提示后，模型能否在新问题上独立完成任务。
- q: 这算递归自我改进吗？
  a: 它让模型的表现反过来影响下一轮的训练方法。研究者仍然指定任务范围、目标和验证规则，自主选择长期目标仍是开放问题。
related_links:
- title: 大模型自进化综述
  url: /blog/self-evolution-survey-zh/
  note: 学生说「我只想要个提示」，AI 家教改口了。用四个步骤追踪这次经验，看看它能否影响明天的回答。
- title: DAIF
  url: /blog/daif-zh/
  note: 同一份草稿，可以提建议、直接改写，也可以让人从两个版本中选一个。哪种反馈最能帮模型进步？
- title: STRIDE
  url: /blog/stride-zh/
  note: 最后一行减法算错了。该让模型重算这一行，还是回到最开始，换个不用算平方的解法？
---

> 纤维素滤纸有哪些性质，使它适用于分析和临床检测？

这是我们从训练集中抽出的一道科学问答题。只看它的奖励曲线，训练到第 130 步似乎就可以停了。那时一组回答的平均奖励是 **100 分**。又训练了 130 步，分数掉到 **32.8**。

我们换了个办法，把回答交给一位看不到训练评分表的独立评审，让它们和同一批固定回答逐一比较。结果刚好反过来，质量分从 **58.1 升到 61.0**。

把这两个时刻的评分表摊开，事情就说得通了。到第 260 步，训练系统把先前撤掉的两项偶联化学要求重新加了回来。原先答到满分的水平，现在只能拿到部分分数。

**当模型和试卷一起变化，怎样知道模型到底有没有进步？** 这也是我们做 [HarnessRL](https://arxiv.org/abs/2610.26426) 想回答的问题。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="单一科学任务 500 步采样权重、生成引导与评分准则协同演化轨迹">
  <figcaption>先看图中间的两条曲线，再对照下方的修改记录。第 130 到 260 步之间，训练标准变了。独立评审始终使用同一组参照回答。这是单题记录，不能代表整个测试集。</figcaption>
</figure>

## 一道题拿满分以后，还能教会模型什么？

开放式写作、科学解释或角色对话，很难像程序一样跑一遍测试就判对错。常见做法是把要求写成一张评分表（rubric），逐项判断，再加权求和。GRPO 让模型对同一道题生成多个回答，利用它们在组内的分数差，增加高分回答的生成概率。

这里有个容易忽略的前提。**高分和低分之间，得有值得模型学习的差别。** 设想两段回答都提到了滤纸的吸水性，只有一段解释了液体为什么能沿纤维移动。如果打分只看有没有出现「吸水」这个词，这条标准就区分不了两段解释。

我们检查了 Qwen3.5-4B 使用固定评分表训练 500 步后的情况。每题生成 8 个回答，组成 28 对。训练评分表给每对回答排一次序，独立评审再从科学正确性、推理质量等角度给出自己的排序。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">第 500 步 · 固定评分表</div><div class="widget-title">随机抽一对回答，会遇到哪种情况？</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">低分打平 12.0%</button><button type="button" class="w-btn" data-w-tab="t1">高分打平 15.6%</button><button type="button" class="w-btn" data-w-tab="t2">分出高低却不一致 34.0%</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>评分表看到的</h4><p>两个回答同分，且都低于 50 分。</p></div><div class="w-box"><h4>模型缺的是什么？</h4><p>可能连正确做法都没试出来。暂时提醒它该解释哪一步，再看能否产生有差异的回答。</p></div></div><p>论文把这类配对称为盲区。这里统计的是两条回答打平，整组仍可能有其他分数。</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>评分表看到的</h4><p>两个回答同分，且至少拿到 50 分。</p></div><div class="w-box"><h4>还要反复练吗？</h4><p>若多个批次都已掌握，降低这道题的抽样频率，把预算留给别的题。</p></div></div><p>这类配对被记作饱和。越早给足提示，越可能提前碰到这种情况。</p></div>
<div class="w-panel" data-w-panel="t2"><div class="w-grid-2"><div class="w-box"><h4>评分表看到的</h4><p>分数不同，独立评审却判为平手或给出了相反顺序。</p></div><div class="w-box"><h4>分差可信吗？</h4><p>重看评分表到底在奖励什么。关键词齐全的回答也可能把因果关系说反。</p></div></div><p>全部配对中有 19.8% 的顺序完全相反，已经包含在 34.0% 内。</p></div>
  </div>
</div>

三项相加是 **61.6%**。这个数字说的是训练末期，在这套比较方法下，有多少回答对缺少可靠的排序信号。把它解释成「六成回答都错了」就会误判问题。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三类失效信号：盲区、饱和、虚假">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="失效占比与奖励/真实质量背离曲线">
  </div>
  <figcaption>左图把打分与独立排序并排放在一起。右图里，模型继续拿到更高的训练奖励，独立评审却未必更喜欢它的回答。</figcaption>
</figure>

## 模型在学，谁来改下一轮练习？

回到这张滤纸。沿着训练记录往下读，可以看到三个决定先后变得重要。

1. **第 30 步，改评分标准。** 宽泛的化学描述难以区分好坏。系统把它拆成更具体的检查项，分别看羟基数量和偶联反应。
2. **第 55 步，改作答时能看到的提示。** 新要求很明确，可这一组回答里没有一个说出反应名称。继续扣分也示范不了该怎么答。系统临时给出相关标准和参考材料。
3. **第 130 步，改抽题频率。** 模型已经能满足目标要求，系统撤掉提示，降低这道题的权重。到第 260 步又暴露出遗漏，任务便有了新的练习价值。

我们把**练哪道题、给什么提示、按什么打分**这三件事合称为训练框架（harness）。内层照常更新模型参数。外层读取这一组回答及逐项得分，参考这道题以前的记录和类似题目的经验，再决定改哪里。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 系统架构：内层 RL 循环与外层演化器">
  <figcaption>顺着内层走一圈，能看到一次普通的策略更新。外层多问了一件事，下一轮还该用同样的方法出题和打分吗？</figcaption>
</figure>

## 改错了评分表，比不改更麻烦

假设系统给出一条几乎把答案写完的提示，分数自然会涨。要是模型下一轮仍得靠它，训练就很难留下有用的能力。

因此，外层提出的修改先要经过一次小对照实验。即时评判器（JIT Critic）固定当前模型，试用新提示，看它是否提供了适量帮助。若改的是评分表，就用新旧两张表给**同一批已有回答**重新打分，检查先前靠投机拿高分的回答是否还占便宜。这样能把修改本身的影响单独拿出来看。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="单步演化示例：JIT Critic 驳回第 1 轮粗糙提案并在第 2 轮校准放行">
  <figcaption>换一道写作题看这个过程。第一轮的提示让分数一下涨了 31.7 分，超过设定的上限。系统退回修改，第二轮才采纳。这里的边界来自实验校准。</figcaption>
</figure>

去掉这一步，4B 模型在域外测试上的平均分从 49.8 降到 45.9。另一个值得看的数字是最后 100 步里，系统有多常推翻自己刚做过的评分修改。保留评判器时是 **1.6%**，去掉后是 **14.1%**。

## 离开这张试卷，模型还能答得更好吗？

我们撤掉提示，使用五套独立测试，涵盖医疗、科学、写作、角色扮演和指令遵循。下表比较各方法表现最好的检查点，分数越高越好。

| 训练方法 | 4B 域外均分 | 9B 域外均分 |
|:--|--:|--:|
| 固定评分表 GRPO | 43.9 | 51.4 |
| AMARIS++ | 47.0 | 54.2 |
| **HarnessRL** | **49.8** | **57.3** |

AMARIS++ 也会修改这三项设置。因此，和它对比，比只看固定评分表更能说明额外的验证与记忆设计有没有用。下方可以切换模型规模，看看平均数后面究竟是哪些任务在变化。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">五项域外测试 · 表 2</div><div class="widget-title">各领域的分数如何变化？</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">Qwen3.5-4B</button><button type="button" class="w-btn" data-w-tab="t1">Qwen3.5-9B</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>AMARIS++ · 47.0</h4><p>医疗 44.1，科学 32.3，写作 70.6，角色 54.0，指令 34.1。</p></div><div class="w-box"><h4>HarnessRL · 49.8</h4><p>医疗 46.5，科学 35.4，写作 73.0，角色 56.6，指令 37.5。</p></div></div><p>五项分数均上升，指令遵循的差距最大，为 3.4 分。</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>AMARIS++ · 54.2</h4><p>医疗 56.0，科学 38.4，写作 75.2，角色 61.2，指令 40.1。</p></div><div class="w-box"><h4>HarnessRL · 57.3</h4><p>医疗 58.9，科学 41.6，写作 78.3，角色 63.9，指令 43.6。</p></div></div><p>9B 的平均差距为 3.1 分。五项任务的评分方式各异，适合在同一任务内比较。</p></div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="500 步训练过程中盲区、饱和与虚假样本对比例变化">
  <figcaption>再看最初的诊断。4B 模型的三类问题分别降至 10.5%、13.4% 和 27.2%。能与独立评审排序一致的配对从 38.4% 增至 48.9%，仍有过半配对没有给出一致信号。</figcaption>
</figure>

## 如果只能训练 17.5 小时

验证并不便宜。在论文的 4B 集群配置下，每 100 步，固定评分表用 4.3 小时，HarnessRL 要用 6.7 小时。只看吞吐量，后者明显吃亏。

但给两边相同的 **17.5 个集群小时**，固定评分表跑到了 400 步，域外均分 43.8。HarnessRL 跑了 250 步，已经达到 49.8。即使允许固定评分表继续跑到自己的最佳检查点，也要花 20.4 小时，得到 43.9。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="单步耗时构成与达到最佳 OOD 检查点的总集群算力对比">
  <figcaption>左边拆开每一步的成本，右边比较达到最佳检查点所需的总时间。换硬件、模型或验证频率时，两个数字都要重新测量。</figcaption>
</figure>

回头看那次从 100 掉到 32.8 的训练奖励，最值得保留的其实是**旧回答和旧评分表**。先让同一批回答接受两张表的检查，再把新旧模型放到同一套独立测试里比较。这样，下一次看到曲线急转弯，就知道该检查训练方法，还是检查模型本身。

这也是 [递归自我改进](/blog/self-evolution-survey-zh/) 里我最关心的一步。让系统提出新的训练办法以后，还要给它一种发现自己改错了的办法。
