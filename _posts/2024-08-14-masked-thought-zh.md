---
layout: post
featured: false
title: "Masked Thought：解题过程抄错了数字，模型会回头看题吗？"
seo_title: "Masked Thought：解题过程抄错了数字，模型会回头看题吗？"
date: 2024-08-14 08:55:00 +0800
last_modified_at: 2026-12-26 12:10:40 +0800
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
    a: "遮住或替换的是模型读到的解题步骤里的部分词元。题目和每一步要预测的正确词元都保持原样。"
  - q: "可以和模型自己生成的解答一起用吗？"
    a: "可以。表 2 加入模型生成、最终答案正确的解法。在扩充过的样本上训练 Llama 2 7B，GSM8K 正确率从 SFT 的 47.6% 提高到 MFT 的 51.4%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh/"
    note: "最早的错误出现在最后一行，解题模型该从哪一步重来？"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh/"
    note: "怎样根据模型的表现调整下一轮练习？"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh/"
    note: "两个回答不相上下时，奖励模型给出的分数该相差多少？"
---

农场主收了 16 个蛋，早餐吃掉五个。刚吃完早餐，还剩几个？

假设草稿的第一行是这样写的。

> 早餐后剩下的蛋 = 16 − 3 = ……

如果顺手填了 **13**，减法算对了，题却答错了。

这是[论文里一道测试题](https://aclanthology.org/2024.acl-long.320.pdf#page=8)的简化版。我们改了题目里的数字，草稿沿用原来的算式。常规监督微调（SFT）训练出的模型接着写了 13。用 **Masked Thought 微调（MFT）** 的模型按题目里的五个蛋计算，得出 11。为什么前一个模型更相信草稿？

## 正确的步骤，为什么要遮住？

拿标准解答训练模型时，通常会把当前位置之前的正确内容都给它看，再让它预测下一个词元。这种训练方式叫作「教师强制」。一份长解答里，上一行往往就有下一步计算要用的全部数字。模型只学会顺着上一行算，也可能在训练时表现得很好。

MFT 让这条捷径没那么可靠。题目完整保留，模型读到的解题过程里，随机挑一些词元遮住或替换掉。用来计算损失的正确答案保持原样。

| 训练方式 | 预测结果前看到的算式 | 目标 |
|:--|:--|:--|
| 常规 SFT | 16 − 5 = | 11 |
| 一种遮盖方式 | 16 − `[mask]` = | 11 |

算式里缺了「五」，题目里还找得到。表格为了方便阅读，写的是完整数字。实际训练时，模型逐个预测词元。在约七千条样本的 GSM8K 实验中，我们用**随机词元**替换选中的位置。正式答题时不用再遮。

## 怎样判断模型参考了哪个数字？

我们改动一个数字，观察模型对后面数字的预测会不会跟着变。如果题目里的早餐用量从三个蛋改成五个，答案就该变。如果只改草稿，正确答案应该保持不变。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/dist.png' | relative_url }}" alt="SFT 与 MFT 在思维链内部不同距离区间上的依赖 token 对数量对比直方图">
  <figcaption>在 300 道 GSM8K 题中，SFT 模型更依赖解答里位置相近的数字。MFT 模型对距离更远的数字、特别是题目里的数字更敏感。</figcaption>
</figure>

当然，一段证明遮得太多，认真读题也未必能把它补回来。实验中，我们让替换或遮盖的比例从零逐渐增加。GSM8K 的目标比例是 40%。公式更密集的 MATH 则根据模型选用 10% 或 20%。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/mask_rate.png' | relative_url }}" alt="Llama-2-7B 在 GSM8K 上不同掩码比例下固定掩码、线性预热掩码与 SFT 基线的准确率曲线">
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
  <img src="{{ '/images/blog/masked-thought/trend.png' | relative_url }}" alt="Mistral-7B 在 MathInstruct 上微调时 SFT 与 MFT 随训练步数变化的 GSM8K 准确率曲线">
  <figcaption>横轴是 Mistral 7B 在 MathInstruct 上训练的步数，纵轴是 GSM8K 正确率。两条曲线的高度差反映了相同步数下两种方法的表现差距。</figcaption>
</figure>

## 草稿写对了，模型还会用吗？

遇到更难的数学题，这组实验就没看到同样的进步。只用 GSM8K 训练时，同一个 Llama 模型在 MATH 上的正确率从 4.5% 略降到 4.4%。

我会给测试集留三版早餐题。第一版只改题目里吃掉的蛋数，第二版只改草稿。一个从来不看草稿的模型，也可能把这两题都答对。第三版把正确的中间结果写在草稿里，请模型用它完成下一步计算。这样才知道，草稿值得参考时，模型还会不会用。
