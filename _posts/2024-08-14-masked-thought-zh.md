---
layout: post
featured: false
title: "Masked Thought：题目改了，AI 还会照着旧算式算吗？"
seo_title: "Masked Thought：题目改了，AI 还会照着旧算式算吗？"
date: 2024-08-14 08:55:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/masked-thought-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2024"
read_time: "约 5 分钟"
math: false
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "跨越峡谷的石阶与半透明虚线掩码块，金色与陶红色弧线跨越缺口连接远端推理节点"
description: "题目说吃了五个蛋，旧草稿上写着减三。Masked Thought 实验中，两个模型读完同一份草稿，接着写出了两道不同的算式。"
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
    a: "遮住的是训练时给模型看的部分解题步骤。题目和评分用的标准答案都不变。"
  - q: "可以和模型自己生成的解答一起用吗？"
    a: "可以。表 2 加入模型生成、最终答案正确的解法。在扩充过的样本上训练 Llama 2 7B，GSM8K 正确率从 SFT 的 47.6% 提高到 MFT 的 51.4%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh/"
    note: "模型在最后一步算错了，该重算这一步，还是换个解法？"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh/"
    note: "怎样根据模型的表现调整下一轮练习？"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh/"
    note: "两个回答不相上下时，奖励模型给出的分数该相差多少？"
---

原题说，珍妮有 16 个蛋，早餐吃掉三个。第一步很好算，剩下 13 个。

现在把题目里的「三个」改成「五个」，草稿上还留着原来的数字。两个语言模型看到的内容完全一样。

> **改过的题目**　珍妮有 16 个蛋，早餐吃了五个，还剩几个？
>
> **旧草稿的开头**　`16 − 3`

模型只能接着写，不能擦掉前面的草稿。在[论文图 5](https://aclanthology.org/2024.acl-long.320.pdf#page=8) 的实验里，两个模型都在后面重新列了一遍算式。这里把原题缩短到第一步，看它们各自写了什么。

| 训练方式 | 模型接着写出的算式 |
|---|---|
| 用完整解答训练 | `16 − 3 = 13` |
| Masked Thought | `16 − 5 = 11` |

两个模型的减法都算对了。**只有第二个用了新题目里的数字。**

## 看着正确解答学习，为什么还会出错？

常规监督微调（SFT）会给模型看题目和已经写好的正确步骤，让它预测接下来该写什么。只要看到「16 − 5 =」，模型连早餐那句话都不用读，就能接着写「11」。

用 Masked Thought 微调（MFT）时，我们有时会把模型看到的算式遮住一部分，或者换掉其中几个符号。题目和评分用的标准答案都不变。

| 训练方式 | 预测结果前看到的算式 | 目标 |
|:--|:--|:--|
| 常规 SFT | 16 − 5 = | 11 |
| 一种遮盖方式 | 16 − `[mask]` = | 11 |

算式里缺了「五」，题目里还找得到。表中的 `[mask]` 演示了如何遮掉一个数字。实际训练时，模型把文字切成叫作「词元」的小片段。在约七千条样本的 GSM8K 实验里，我们用**随机词元**替换选中的片段。正式答题时不用再遮。

## 怎样判断模型参考了哪个数字？

我们改动一个数字，观察模型对后面数字的预测会不会跟着变。如果题目里的早餐用量从三个蛋改成五个，答案就该变。如果只改草稿，正确答案应该保持不变。

<figure class="blog-figure">
  <img width="853" height="535" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/question_dependency.webp' | relative_url }}" alt="不同距离下模型对题目中数字的依赖。红色代表 MFT，蓝色代表 SFT。">
  <figcaption>改动题目里的一个数字，再看解题过程中后面的数字会不会跟着变。横轴是两个数字相隔的词元数。在 300 道 GSM8K 题中，间隔超过 100 个词元的几组里，MFT 受题目影响的次数更多。</figcaption>
</figure>

当然，一段证明遮得太多，认真读题也未必能把它补回来。实验中，我们让替换或遮盖的比例从零逐渐增加。GSM8K 的目标比例是 40%。公式更密集的 MATH 则根据模型选用 10% 或 20%。

<figure class="blog-figure">
  <img width="987" height="663" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/mask_rate.webp' | relative_url }}" alt="Llama-2-7B 在 GSM8K 上不同掩码比例下固定掩码、线性预热掩码与 SFT 基线的准确率曲线">
  <figcaption>目标遮盖比例较高时，逐渐提高遮盖比例的模型，比一开始就按目标比例训练的模型答得更准。</figcaption>
</figure>

## 题目里混进无关信息，会怎样？

用同一批 GSM8K 样本训练 Llama 2 7B，在 GSM8K 测试集上，**SFT 的正确率是 41.6%，MFT 是 47.1%**。GSM-IC 在另一组应用题里加入了无关信息，改用 MFT 后，正确率从 **48.0% 提高到 59.2%**。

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
  <img width="955" height="666" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/trend.webp' | relative_url }}" alt="Mistral-7B 在 MathInstruct 上微调时 SFT 与 MFT 随训练步数变化的 GSM8K 准确率曲线">
  <figcaption>横轴是 Mistral 7B 在 MathInstruct 上训练的步数，纵轴是 GSM8K 正确率。两条曲线的高度差反映了相同步数下两种方法的表现差距。</figcaption>
</figure>

## 模型因此学会了更难的数学吗？

只用 GSM8K 训练后，同一个 Llama 模型在难度更高的 MATH 测试上，正确率从 SFT 的 4.5% 变成 MFT 的 4.4%。这组结果看不出它在高难度数学上有所进步。

早餐题能检验一个更具体的能力。只改题目里吃掉的蛋数，答案应该跟着变。只把草稿里的数字抄错，答案应该保持不变。模型两次减法都算对，仍有可能通不过这项测试。
