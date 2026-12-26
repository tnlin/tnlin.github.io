---
layout: post
featured: true
title: "用 HarnessRL 训练时，回答变好了，分数为什么反而下降？"
seo_title: "HarnessRL · 开放式强化学习中如何让训练规则跟着模型变"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2026-12-25 10:05:00 +0800
permalink: /blog/harnessrl-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ICLR 2027"
read_time: "约 9 分钟"
math: false
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "三组同心环围绕着一个发光的几何网络。"
description: "用两条面试短信解释 HarnessRL 如何根据模型表现改进训练任务、提示和评分标准，以及怎样在独立测试中判断模型是否真的进步。"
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
  note: "撤掉提示以后，怎样判断模型从反馈中学到了什么？"
- title: DAIF
  url: /blog/daif-zh/
  note: "在什么情况下，一条点评比直接改写更有用？"
- title: STRIDE
  url: /blog/stride-zh/
  note: "验证器怎样帮模型判断从哪一步重新推理。"
---

假设你让 AI 给候选人发条面试短信，交代三件事。明天下午 3 点，到 302 会议室，找林经理。

> **第一版**　请明天下午 3 点来面试。
>
> **第二版**　请明天下午 3 点到 302 会议室面试。

第二版多写了会议室，候选人不用再问面试地点。两版都忘了说到了找谁。

假如一开始打分只看时间，后来才把地点和联系人也算进去，结果会怎样？

| 评分标准 | 第一版 | 第二版 |
|:--|:--:|:--:|
| 只检查时间 | 1/1 | 1/1 |
| 检查时间、地点、联系人 | 1/3 | 2/3 |

第一版用旧标准，拿了满分。第二版用新标准，只拿到三分之二。**短信写得更有用，分数却降了。** 把两条短信都按新标准评一遍，就能看出模型多做对了一件事。

这个例子里，评分有两个用途。训练时，模型已经会写时间了，评分表就该提醒它还漏了什么。验收时，我们得用同一套标准，才知道模型有没有进步。

我们在 [HarnessRL](https://arxiv.org/abs/2610.26426) 里把这两件事分开。训练系统根据模型的表现，调整下一轮练什么、给什么提示、怎么打分。最后撤掉提示，用五套没练过的题验收。与固定评分标准的做法相比，40 亿参数模型的平均分从 **43.9 提高到 49.8**。

## 每条短信都拿满分，模型还能学到什么？

在强化学习里，训练时打的分叫作「奖励」。一种常用的训练方法叫 GRPO。它让模型对同一个问题写出几个回答，再根据分数高低，让模型下次更容易写出得分高的那一类。

如果每条短信都写对了时间，第一行的评分标准就会给它们相同的分数。模型无从得知，多写一个会议室有什么好处。换成第二行，写出地点的版本得分更高，我们也能一眼看出，接下来还得练习写清联系人。

真实训练里，这类情况有多常见？我们用固定评分表训练 Qwen3.5-4B，到了第 500 步，每道题取 8 个回答，两两配成 **28 对**。每对回答先按训练分数排一次，再让独立评审根据任务要求判断哪个更好。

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
    <img width="2544" height="667" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-cards.webp' | relative_url }}" alt="三类失效信号：盲区、饱和、虚假">
    <img width="2554" height="983" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-curves.webp' | relative_url }}" alt="失效占比与奖励/真实质量背离曲线">
  </div>
  <figcaption>同一组回答，训练评分表和独立评审给出的排序经常不同（左）。训练奖励还在上升时，独立评审给出的质量分已经开始下降（右）。</figcaption>
</figure>

## 模型进步以后，下一轮怎么教？

拿面试短信来说，发现评分漏掉了地点，可以补一条标准。补完以后，如果模型写十次还是十次都漏，就给它一句提示。等它不靠提示也能写全，就少练这道题。

我们把**怎么评分、给什么提示、选哪些题**合称为训练框架（harness）。论文里记录了系统在一道科学题上怎样做这三个决定。题目要求解释一种材料为什么适合做实验检测。

1. **改评分标准。** 第 30 步，系统把一项笼统的要求拆成两项可以具体检查的要求，其中一项要写出某种化学反应的名字。
2. **给临时提示。** 第 55 步，整组回答都没写出反应名称。每个回答都扣分，模型依然看不到一次正确示范。系统于是给了提示和参考材料。
3. **减少重复练习。** 第 130 步，模型达到了要求。系统撤掉提示，也降低了再抽到这道题的概率。

到了第 260 步，评分表重新加回了之前删掉的两项要求。这道题的平均训练奖励从 **100 降到 32.8**。独立评审把前后两批回答分别和同一组参考答案比较，给出的质量分却从 **58.1 升到 61.0**。这是开头那种现象在真实训练中的一次记录。

<figure class="blog-figure">
  <img width="2564" height="1257" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-case-trace.webp' | relative_url }}" alt="单一科学任务 500 步采样权重、生成引导与评分准则协同演化轨迹">
  <figcaption>第 130 步到第 260 步之间，这道科学题的评分标准变了。独立评审始终用同一组回答作参照。图中两条曲线都只反映这一道题的表现。</figcaption>
</figure>

<figure class="blog-figure">
  <img width="2555" height="1620" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/motivation.webp' | relative_url }}" alt="HarnessRL 系统架构：内层 RL 循环与外层演化器">
  <figcaption>内层更新模型参数。外层根据最新一批回答，调整下一轮的选题、提示和评分标准。</figcaption>
</figure>

## 怎么判断一条提示是否帮得太多？

「请在结尾加上『到了请找林经理』。」这样的提示几乎给出了答案。换成「候选人到了以后知道找谁吗？」模型还得自己从原始消息里找到名字。我们想知道，后一种提示能不能帮它把短信写全。

因此，外层提出的修改先要经过一次小对照实验。即时评判器（JIT Critic）固定当前模型，试用新提示，看它是否提供了适量帮助。若改的是评分表，就用新旧两张表给**同一批已有回答**重新打分，检查先前靠投机拿高分的回答是否还占便宜。这样能把修改本身的影响单独拿出来看。

<figure class="blog-figure">
  <img width="2548" height="2017" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/pipeline-elegant.webp' | relative_url }}" alt="单步演化示例：JIT Critic 驳回第 1 轮粗糙提案并在第 2 轮校准放行">
  <figcaption>在这道写作题上，第一版提示让分数提高了 31.7 分，超过了实验校准时设定的上限。评判器退回了这条提示，第二版才通过。</figcaption>
</figure>

去掉这一步，4B 模型在域外测试上的平均分从 49.8 降到 45.9。另一个值得看的数字是最后 100 步里，系统有多常推翻自己刚做过的评分修改。保留评判器时是 **1.6%**，去掉后是 **14.1%**。

## 撤掉提示，换一批新题，效果还能保留吗？

我们撤掉提示，使用五套独立测试，涵盖医疗、科学、写作、角色扮演和指令遵循。下表比较各方法表现最好的检查点，分数越高越好。

| 训练方法 | 4B 域外均分 | 9B 域外均分 |
|:--|--:|--:|
| 固定评分表 GRPO | 43.9 | 51.4 |
| AMARIS++ | 47.0 | 54.2 |
| **HarnessRL** | **49.8** | **57.3** |

AMARIS++ 也会调整选题、提示和评分标准。与它比较，可以估计验证改动、记住以往实验结果这两项设计合起来有多大帮助。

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
  <img width="2554" height="715" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-signal-classes.webp' | relative_url }}" alt="500 步训练过程中盲区、饱和与虚假样本对比例变化">
  <figcaption>4B 模型的三类问题分别降至 10.5%、13.4% 和 27.2%。与独立评审排序一致的配对从 38.4% 增至 48.9%，仍然不到一半。</figcaption>
</figure>

## 如果只能训练 17.5 小时

验证并不便宜。在论文的 4B 集群配置下，每 100 步，固定评分表用 4.3 小时，HarnessRL 要用 6.7 小时。只看吞吐量，后者明显吃亏。

但给两边相同的 **17.5 个集群小时**，固定评分表跑到了 400 步，域外均分 43.8。HarnessRL 跑了 250 步，已经达到 49.8。即使允许固定评分表继续跑到自己的最佳检查点，也要花 20.4 小时，得到 43.9。

<figure class="blog-figure">
  <img width="2557" height="896" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-efficiency.webp' | relative_url }}" alt="单步耗时构成与达到最佳 OOD 检查点的总集群算力对比">
  <figcaption>左边拆开每一步的成本，右边比较达到最佳检查点所需的总时间。换硬件、模型或验证频率时，两个数字都要重新测量。</figcaption>
</figure>

回到面试短信，我会做两次检查。先拿同样两条短信换一张评分表，看多写了会议室的那条能不能胜出。再固定评分标准，让训练前后的模型各写一条校园参观通知。没人提醒的时候，它能主动写清集合地点和带队老师吗？

这也是 [递归自我改进](/blog/self-evolution-survey-zh/) 里我最关心的一步。让系统提出新的训练办法以后，还要给它一种发现自己改错了的办法。
