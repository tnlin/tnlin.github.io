---
layout: post
featured: false
title: "把歌加进歌单，怎么变成了播放歌单？"
seo_title: "把歌加进歌单，怎么变成了播放歌单？"
date: 2019-07-29 08:55:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/deepunk-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2019"
read_time: "约 5 分钟"
math: false
cover: /images/blog/deepunk/cover.jpg
cover_alt: "超球面上由清晰余弦间隔分隔的彩色扇区紧致包裹已知意图样本点，红色菱形未知离群点孤立落于扇区缝隙之中"
description: "音乐助手能播放歌单，却不能编辑歌单。DeepUnk 从已有指令中学习不同说法之间的相似程度，识别训练时没见过的新请求。"
keywords: ["DeepUnk", "未知意图检测", "大间隔余弦损失", "LMCL", "局部离群因子", "开放世界分类", "对话系统", "ACL 2019", "林廷恩"]
tags: ["未知意图检测", "间隔损失", "对话系统", "ACL 2019"]
publication: deepunk
translations:
  - label: "English"
    lang: "en"
    url: "/blog/deepunk/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/deepunk-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/deepunk-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/deepunk/"
  - lang: "zh-Hans"
    url: "/blog/deepunk-zh/"
  - lang: "zh-Hant"
    url: "/blog/deepunk-zh-tw/"
  - lang: "x-default"
    url: "/blog/deepunk/"
faqs:
  - q: "怎样才算未知意图？"
    a: "意图指用户想办的事。只学过播放音乐的助手，哪怕认得每个词，「添加歌曲」对它来说仍是未知意图。"
  - q: "为什么要比较局部密度？"
    a: "有的请求有很多种说法，有的请求措辞几乎一样。同样的距离，在前一组里很常见，换到后一组就可能显得很远。"
related_links:
  - title: "SMDN"
    url: "/blog/smdn-zh/"
    note: "把改签请求当成查航班，怎样在回复前发现错误？"
  - title: "ADB"
    url: "/blog/adb-zh/"
    note: "银行助手如何为不同业务分别划定范围。"
  - title: "CDAC+"
    url: "/blog/cdac-zh/"
    note: "没说「退款」两个字，模型也能认出在等退款的人吗？"
---

你正在听歌，觉得这首很适合跑步时听。

> 「把这首歌加进跑步歌单。」

结果，刚才那首歌停了，跑步歌单开始播放。

假设这款助手能搜歌、放歌，还不能编辑歌单。它的分类器必须从已有功能里挑一个，最像的就是**「播放跑步歌单」**。这也正是它做错的地方。

DeepUnk 在播放前加了一道判断。这句话跟平时点歌的各种说法有多像？就算从没人教过模型怎么编辑歌单，我们也能从已有的点歌指令中学到这一点。

## 先认出点歌的不同说法

「来首歌」和「放点音乐」说的是同一件事。在[这篇 ACL 论文](https://aclanthology.org/P19-1548.pdf)里，我们让模型把每句话变成一个点。模型用双向 LSTM 从前往后、从后往前各读一遍，尽量把表达同一需求的句子放得靠近一些。

<figure class="blog-figure">
  <img width="2541" height="1173" loading="lazy" decoding="async" src="{{ '/images/blog/deepunk/architecture.webp' | relative_url }}" alt="双向 LSTM 对音乐请求编码，检测器再比较附近的样本。">
  <figcaption><strong>图 1</strong> · 训练时，模型只接触已知意图。测试时，检测器用句子向量找到新请求在训练样本中的相对位置。</figcaption>
</figure>

普通分类器里，正确操作只领先一点也能排第一。为了让不同操作更容易区分，训练时我们把正确操作的相似度分数扣掉 **0.35**。要继续排在第一，模型就得让句子更接近正确的操作，或者拉开它和其他操作的距离。

这里用余弦相似度打分，只比较句子向量和操作向量的方向，不受向量长短的影响。这种训练方法叫大间隔余弦损失（LMCL）。

## 最像的那一句，也可能离得太远

假设「播放跑步歌单」「我想听跑步歌单」这些指令都聚得很紧。「把这首歌加进跑步歌单」虽然也落在附近，跟它们的距离却比它们彼此之间的距离大得多。

局部离群因子（LOF）衡量的就是这个落差。它把新请求周围的样本密度与每个近邻周围的样本密度作比较。落差大到一定程度，助手就有理由暂停操作。

<figure class="blog-figure">
  <img width="2434" height="927" loading="lazy" decoding="async" src="{{ '/images/blog/deepunk/tsne.webp' | relative_url }}" alt="SNIPS 的句子分布，左侧用普通分类损失，右侧加入余弦间隔。">
  <figcaption><strong>图 2</strong> · 右图加入余弦间隔后，同一意图的请求聚得更紧，各组之间也有了更明显的空隙。实际检测在原始向量空间里完成，二维投影只用来辅助观察。</figcaption>
</figure>

## 如果大家问的都是航班呢？

实验中，我们把一部分意图连同它们的例句从训练集和验证集里全部拿走，测试时再放回来。SNIPS 有 7 种意图，横跨多个领域。ATIS 有 18 种，问的全是航空出行。下表来自论文表 2，取 10 次实验的平均值。F1 同时考虑找出了多少陌生请求，以及误拦了多少熟悉请求。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">已知意图比例与未知意图 F1</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="snips">SNIPS</button>
<button type="button" class="w-btn" data-w-tab="atis">ATIS</button>
</div>
</div>
<div class="w-panel active" data-w-panel="snips">
<div class="table-wrap"><table aria-label="SNIPS"><thead><tr><th scope="col">检测方法</th><th scope="col">25%</th><th scope="col">50%</th><th scope="col">75%</th></tr></thead><tbody>
<tr><th scope="row">DOC</th><td>72.5</td><td>67.9</td><td>63.9</td></tr>
<tr><th scope="row">LOF + Softmax</th><td>76.0</td><td>69.4</td><td>65.8</td></tr>
<tr class="highlight-row"><th scope="row">LOF + LMCL</th><td>79.2</td><td>84.1</td><td>78.8</td></tr>
</tbody></table></div>
<p>已知意图占一半时，保持 LOF 检测器不变，改用大间隔损失让 F1 从 69.4 提高到 84.1。</p>
</div>
<div class="w-panel" data-w-panel="atis">
<div class="table-wrap"><table aria-label="ATIS"><thead><tr><th scope="col">检测方法</th><th scope="col">25%</th><th scope="col">50%</th><th scope="col">75%</th></tr></thead><tbody>
<tr><th scope="row">DOC</th><td>61.6</td><td>62.8</td><td>37.7</td></tr>
<tr><th scope="row">LOF + Softmax</th><td>67.3</td><td>61.8</td><td>38.9</td></tr>
<tr class="highlight-row"><th scope="row">LOF + LMCL</th><td>69.6</td><td>63.4</td><td>39.6</td></tr>
</tbody></table></div>
<p>已知意图占 75% 时，两种 LOF 方法都不到 40 分，加入间隔只多了 0.7 分。</p>
</div>
</div>

已知意图占一半时，加入间隔让 SNIPS 提高了 **14.7 分**，ATIS 只提高了 **1.6 分**。一个可能的原因是，「今晚有哪些航班？」和「今晚那趟航班的编号是多少？」用词很接近。两种问题要是落在同一个位置，查密度也分不开它们。

测试音乐助手时，我会拿同一份歌单试两次。「播放跑步歌单」应该开始播放。「把这首歌加进跑步歌单」则应该让正在听的歌继续播。DeepUnk 能标出可疑的请求。接下来是追问用户，还是说明暂不支持编辑歌单，要由应用决定。
