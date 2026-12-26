---
layout: post
featured: false
category_key: rl
category_label: "强化学习"
title: "Masked Thought：解题过程抄错了数字，模型会回头看题吗？"
seo_title: "Masked Thought：解题过程抄错了数字，模型会回头看题吗？"
subtitle: "题目写着吃掉五个蛋，草稿却写成三个。训练时遮掉部分解题过程，模型会更相信哪边？"
card_summary: "题目写着吃掉五个蛋，草稿却写成三个。训练时遮掉部分解题过程，模型会更相信哪边？"
date: 2024-08-14 08:55:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/masked-thought-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2024"
read_time: "约 5 分钟"
math: false
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "跨越峡谷的石阶与半透明虚线掩码块，金色与陶红色弧线跨越缺口连接远端推理节点"
description: "训练时遮住解题过程中的部分词，模型能学会核对原题吗？用 GSM8K 改题实验、GSM-IC 干扰项测试和训练成本解释 Masked Thought 微调。"
keywords: ["Masked Thought", "MFT", "数学推理", "思维链", "暴露偏置", "距离偏置", "SFT 正则化", "GSM8K", "ACL 2024", "林廷恩"]
tags: ["数学推理", "思维链", "正则化", "ACL 2024"]
publication: masked-thought
translations:
  - label: "English"
    lang: "en"
    url: "/blog/masked-thought/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/masked-thought/"
  - lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
  - lang: "x-default"
    url: "/blog/masked-thought/"
faqs:
  - q: "训练时遮的是哪一部分？"
    a: "改动的是模型读到的解题过程。题目和用来计算损失的目标都保留原样。"
  - q: "可以和模型自己生成的解答一起用吗？"
    a: "可以。表 2 加入模型生成、最终答案正确的解法。在扩充过的样本上训练 Llama 2 7B，GSM8K 正确率从 SFT 的 47.6% 提高到 MFT 的 51.4%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh/"
    note: "让验证器指出解题时该从哪一步重试。"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh/"
    note: "当模型进步时，如何调整它接下来练习的题目？"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh/"
    note: "两个回答不相上下时，奖励模型给出的分数该相差多少？"
---

农场主收了 16 个蛋，早餐吃掉五个。刚吃完早餐，还剩几个？

现在看一眼草稿的第一行。

> 早餐后剩下的蛋 = 16 − 3 = ……

如果顺手填了 **13**，减法算对了，题却答错了。

在[论文的一项测试](https://aclanthology.org/2024.acl-long.320.pdf#page=8)中，我们故意改了题目里的数字，保留草稿上原来的算式。常规监督微调（SFT）训练出的模型接着写了 13。用 **Masked Thought 微调（MFT）** 的模型回到原题，改用五个蛋，算出 11。这是一个用来观察模型行为的例子。想知道这种变化能不能帮模型稳定地答对题，还得看一整组带干扰信息的测试。

## 正确的步骤，为什么要遮住？

拿标准解答训练模型时，通常会把当前位置之前的正确内容都给它看，再让它预测下一个词元。这种训练方式叫作「教师强制」。一份长解答里，上一行往往就有下一步计算要用的全部数字。模型只学会顺着上一行算，也可能在训练时表现得很好。

MFT 让这条捷径没那么可靠。题目完整保留，模型读到的解题过程里，随机挑一些词元遮住或替换掉。用来计算损失的正确答案保持原样。

| 训练方式 | 预测结果前看到的算式 | 目标 |
|:--|:--|:--|
| 常规 SFT | 16 − 5 = | 11 |
| 一种遮盖方式 | 16 − [mask] = | 11 |

缺少的五可以从题目里找回来。正式答题时不用再遮。表格按数字展示原理，实际训练仍是逐个词元预测。在约七千条样本的 GSM8K 实验中，被选中的位置用的是**随机词元替换**。

## 怎样判断模型参考了哪个数字？

我们改动前面一个数字，观察模型对后面数字的预测会不会变。如果原题里早餐吃掉的蛋从三个变成五个，模型应该跟着改答案。如果变的只是草稿，就该多留个心眼。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/dist.png' | relative_url }}" alt="SFT 与 MFT 在思维链内部不同距离区间上的依赖 token 对数量对比直方图">
  <figcaption>实验用了 300 道 GSM8K 题。两个数字都在解答里时，观察它们离得越远，两种方法的差距怎么变。第一个数字来自题目时，MFT 对原题中数字的依赖更强。</figcaption>
</figure>

当然，一段证明遮得太多，认真读题也未必能把它补回来。实验中，我们让替换或遮盖的比例从零逐渐增加。GSM8K 的目标比例是 40%。公式更密集的 MATH 则根据模型选用 10% 或 20%。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/mask_rate.png' | relative_url }}" alt="Llama-2-7B 在 GSM8K 上不同掩码比例下固定掩码、线性预热掩码与 SFT 基线的准确率曲线">
  <figcaption>看图的右端。在这组实验里，一开始就大比例遮盖，比逐渐增加到相同比例更容易损失正确率。</figcaption>
</figure>

## 题目里混进无关信息，会怎样？

用同一批 GSM8K 样本训练 Llama 2 7B，测试正确率从 **41.6% 提高到 47.1%**。另一个测试 GSM-IC 会给应用题加入无关信息，这次变化更大，从 **48.0% 提高到 59.2%**。两套测试的题目不同，应该在同一套题里比较两种训练方法。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">数学题正确率</div>
      <div class="widget-title">改变训练数据或测试条件</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="main">两个基础模型</button>
      <button class="w-btn" type="button" data-w-tab="rft">增加解法</button>
      <button class="w-btn" type="button" data-w-tab="gsmic">干扰信息</button>
      <button class="w-btn" type="button" data-w-tab="reg">拿什么替换？</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="main">
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · MFT</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:47.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral 7B · SFT</span><strong>60.9%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60.9%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral 7B · MFT</span><strong>64.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:64%"></div></div></div>
    <p>两个模型都使用 GSM8K 的训练集和测试集，见表 1。</p>
  </div>
  <div class="w-panel" data-w-panel="rft">
    <div class="bar-row"><div class="bar-meta"><span>GSM8K · SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K · MFT</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:47.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K-RFT-100 · SFT</span><strong>47.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:47.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K-RFT-100 · MFT</span><strong>51.4%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:51.4%"></div></div></div>
    <p>Llama 2 7B 在 GSM8K 上的表现。采样并筛选额外解法后，训练样本从约七千条增加到约 4.6 万条。</p>
  </div>
  <div class="w-panel" data-w-panel="gsmic">
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · SFT</span><strong>48.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · MFT</span><strong>59.2%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:59.2%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 13B · SFT</span><strong>58.8%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 13B · MFT</span><strong>69.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:69.1%"></div></div></div>
    <p>用 GSM8K 训练后在 GSM-IC 上测试，7B 和 13B 模型分别提高了 11.2 和 10.3 个百分点。</p>
  </div>
  <div class="w-panel" data-w-panel="reg">
    <div class="bar-row"><div class="bar-meta"><span>SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MFT · 遮盖符号</span><strong>46.7%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:46.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MFT · 随机词元</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:47.1%"></div></div></div>
    <p>表 5 比较在 Llama 2 7B 上扰动解答词元的不同做法。两种替换方式在这次实验里都提高了 GSM8K 正确率。</p>
  </div>
</div>

这些数字里有一笔容易漏算的成本。[论文附录 C](https://aclanthology.org/2024.acl-long.320.pdf#page=18) 记录了 GSM8K 的训练轮数。常规 SFT 训练三轮，MFT 训练十轮。用的还是那些题，但训练时间更长。要看同样训练步数下的进展，可以参考下图用 Mistral 7B 和 MathInstruct 做的另一组实验。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/trend.png' | relative_url }}" alt="Mistral-7B 在 MathInstruct 上微调时 SFT 与 MFT 随训练步数变化的 GSM8K 准确率曲线">
  <figcaption>在两条曲线上选相同的训练步数，比一比看过差不多数量的 MathInstruct 样本后，两种方法分别学到了多少。纵轴是 GSM8K 正确率。</figcaption>
</figure>

## 测试里值得保留的错题

只用 GSM8K 训练时，同一个 Llama 模型在 MATH 上的正确率从 4.5% 略降到 4.4%。遮住小学算式的一部分，能让模型多练习核对题意，却很难让它学会没见过的数学技巧。

我会给测试集留两版早餐题。一版只改题目，一版只改草稿。完全忽略草稿的模型，第二版也可能做得很好。所以还要加第三版，让草稿里真的有一个值得沿用的正确中间结果，看看模型能不能用上。
