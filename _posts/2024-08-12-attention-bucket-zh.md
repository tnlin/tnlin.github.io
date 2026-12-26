---
layout: post
featured: false
title: "Attention Buckets：只把一行数据换个位置，AI 为什么就查错了？"
seo_title: "Attention Buckets：只把一行数据换个位置，AI 为什么就查错了？"
date: 2024-08-12 08:55:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/attention-bucket-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2024"
read_time: "约 6 分钟"
math: false
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "同心黄铜与蓝钢光学环带将波浪状入射光束汇聚为均匀平行的金色射线"
description: "同一张表、同一个问题，目标所在的位置却会影响语言模型能否答对。Attention Buckets 用几种方式标记位置，再合并预测，改善长文本检索和工具调用。"
keywords: ["Attention Buckets", "RoPE", "旋转位置编码", "工具调用", "ToolBench", "上下文感知", "RAG", "大模型推理", "ACL 2024", "林廷恩"]
tags: ["工具调用", "长上下文", "注意力机制", "ACL 2024"]
publication: attention-bucket
translations:
  - label: "English"
    lang: "en"
    url: "/blog/attention-bucket/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/attention-bucket/"
  - lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
  - lang: "x-default"
    url: "/blog/attention-bucket/"
faqs:
  - q: "Attention Buckets 能扩展上下文窗口吗？"
    a: "实验测的是模型能否用好上下文窗口内的信息。现有结果无法说明模型能否接受更长的输入。"
  - q: "只用一个 RoPE 基数，效果能接近多个基数的组合吗？"
    a: "有时可以。Natural Questions 的十篇文档实验中，单独用 20,000 这个基数就达到 50.28% 正确率，表 7 中表现最好的七基数组合为 50.31%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh/"
    note: "前两步算对了，为什么还要让模型从头再试？"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh/"
    note: "模型最近犯的错，如何帮助设计下一轮练习？"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh/"
    note: "同样两次知识更新，顺序不同，模型记住的内容会变吗？"
---

一张表有 50 行，每行是一个编号和对应的数字。请语言模型做一件事，查出指定编号对应的数字。

为了说明任务，这里只列三行，编号和数字都是示意。

| 编号 | 数字 |
|:--|--:|
| K7 | 2 |
| R4 | 120 |
| M9 | 83 |

**R4** 对应多少？无论这行摆在哪里，答案都是 **120**。可在[论文的查表实验](https://aclanthology.org/2024.acl-long.601/)里，我们只在表格中间附近挪动了目标的位置，模型的正确率就从 **47.6% 降到 44.0%**。

## 为什么有些位置更容易查错？

实验用随机编号，让模型很难靠记忆作答。我们保持问题和输入总长度不变，只调整要查的那条记录的位置。这样就能观察，信息放在哪里，对模型能否找对答案有多大影响。

<figure class="blog-figure">
  <img width="2533" height="1170" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/intro.webp' | relative_url }}" alt="JSON UUID 键值检索任务示例、Llama-2-7B 随目标位置剧烈波动的检索准确率以及 RoPE 振荡注意力波形">
  <figcaption>中图是实测的查表正确率。位置离得很近，正确率也可能不同。右图用简化计算估计位置对模型注意力的影响。</figcaption>
</figure>

要答对刚才的问题，模型得把提问里的「R4」和表格里出现的「R4」联系起来。两处文字相隔多远，会影响这种联系。

许多语言模型用一种叫 **RoPE** 的方法来表示这段距离。其中有个参数叫「基数」。改动它，模型原来容易忽略的位置，可能就变得容易找了。

刚才 50 行的实验中，正确率从 47.6% 降到 44.0%，用的是默认基数 10,000。换成 20,000，对应的两次测试分别是 **82.6% 和 80.4%**。表格换成 40 行时，表现最好的基数却是 15,000。用户下一次发来多长的内容，我们很难提前知道。

## 能让几种设置互相补足吗？

**Attention Buckets** 让同一个模型用几个不同的基数，同时读同一段文字。每一路都预测接下来要写的一小段文字，称为「词元」。我们合并这些预测，选出一个词元，所有分支都接着它往下写。

<figure class="blog-figure">
  <img width="2183" height="1338" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/architecture.webp' | relative_url }}" alt="标准单基数 Transformer 解码与 Attention Buckets 多 RoPE 基数并行推理加权融合架构对比">
  <figcaption>每一步都先合并各路预测，再选出一个词元，接到所有输入的末尾。</figcaption>
</figure>

回到编号 R4。为了方便演算，假设下一步只能选 2 或 120，两者各占一个词元。下面是两路预测的示意值。

| 预测 | 选 2 的概率 | 选 120 的概率 |
|:--|--:|--:|
| 第一路 | 60% | 40% |
| 第二路 | 10% | 90% |

第二路对自己的选择更有把握，合并时权重稍高。最后选 **120** 的概率约为 **69%**。实际生成回答时，每一步都要合并整个词表的预测。

<details class="faq-item">
  <summary>69% 怎么算？几个基数怎么选？</summary>
  <div class="faq-answer">分别取两路预测中最高的概率 0.60 和 0.90，用 softmax 函数将它们换算成约 43% 和 57% 的权重。选 120 的概率约为 0.43 × 40% + 0.57 × 90%。<br><br>旋转位置编码（RoPE）在模型比较两处文字之前，把向量的坐标两两配对，按不同速度旋转。在某些距离上，各组的作用相互加强，换个距离又会部分抵消。我们把查询向量和键向量的分量都设为 1，为每个基数算出一条简化曲线，再找出波峰和波谷互相补足的组合。ToolBench 实验用了六个基数，范围从 10,000 到 25,000。</div>
</details>

<figure class="blog-figure">
  <img width="2479" height="1005" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/base_selection.webp' | relative_url }}" alt="互补 RoPE 基数搜索将候选波峰对齐已有波谷的示意图，以及六个搜索基数的堆叠注意力波形">
  <figcaption>每条曲线对应一个 RoPE 基数。在相同距离上，一条曲线的波峰可以弥补另一条曲线的波谷。</figcaption>
</figure>

## 查表更准，能帮 AI 用好工具吗？

AI 调用工具时，也要从一长串说明里找出需要的那一条，才能选对功能、填对参数。我们想知道，多路预测能让它完成更多任务吗？

在 ToolBench 上，我们固定 7B 的 ToolLlama 模型、搜索方法和工具检索器。加入 Attention Buckets 后，**任务通过率从 67.3% 升到 71.3%**。另一个指标「胜率」是 71.5%，指评审在它和 ChatGPT-ReAct 的回答之间，更喜欢它的回答的比例。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">工具调用与检索</div>
      <div class="widget-title">在相同测试条件下比较</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="tb">ToolBench · 通过率</button>
      <button class="w-btn" type="button" data-w-tab="inf">解码方法</button>
      <button class="w-btn" type="button" data-w-tab="ta">ToolAlpaca</button>
      <button class="w-btn" type="button" data-w-tab="rag">十篇文档</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="tb">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT</span><strong>66.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT + AB</span><strong>68.0%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever + AB</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>AB 指 Attention Buckets。启用检索器时，与 ChatGPT-ReAct 比较的胜率从 63.1% 升到 71.5%。</p>
  </div>
  <div class="w-panel" data-w-panel="inf">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>先平均曲线</span><strong>56.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:56%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Sorting</span><strong>67.8%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Universal Self-Consistency</span><strong>68.1%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Buckets</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>在相同检索器下的 ToolBench 通过率。Universal Self-Consistency 先生成多份完整回答，再从中选择一份。</p>
  </div>
  <div class="w-panel" data-w-panel="ta">
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B</span><strong>60.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B + AB</span><strong>65.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B</span><strong>70.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B + AB</span><strong>74.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:74%"></div></div></div>
    <p>附录 E 的模拟工具环境，图中采用整体成绩。</p>
  </div>
  <div class="w-panel" data-w-panel="rag">
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · Llama 2 7B</span><strong>48.5%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48.5%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · + AB</span><strong>50.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:50.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · Llama 2 7B</span><strong>51.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:51.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · + AB</span><strong>53.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:53.1%"></div></div></div>
    <p>每题提供十篇检索到的文档，Natural Questions 的正确率提高了 1.8 个百分点，WebQA 提高了 1.4 个百分点。</p>
  </div>
</div>

能不能先把位置曲线平均，再让模型只算一次，省下多路计算的成本？[论文表 3](https://aclanthology.org/2024.acl-long.601.pdf#page=8) 里，这样做的通过率降到了 56.0%。这组实验中，先让模型用不同基数分别处理输入、再合并预测，效果更好。

## 什么时候值得多算几遍？

每多算一路，都要多用显存和算力。如果每一路都认定 R4 对应 2，合并预测也找不回 120。

实际应用时，我会先用同一个问题测试几个不同位置。如果换个位置就容易查错，再比较两种做法的成本和效果。一种是用 Attention Buckets，另一种是先检索出最相关的几条记录，缩短模型要读的清单。
