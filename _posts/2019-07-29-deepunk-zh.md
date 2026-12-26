---
layout: post
featured: false
category_key: open-world
category_label: "开放世界 NLP"
title: "DeepUnk 怎么判断一个熟悉的请求其实是新意图？"
seo_title: "DeepUnk 怎么判断一个熟悉的请求其实是新意图？"
subtitle: "每天都在播放音乐的助手，第一次听到「把这首歌加进歌单」会怎么办？"
card_summary: "每天都在播放音乐的助手，第一次听到「把这首歌加进歌单」会怎么办？"
date: 2019-07-29 08:55:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/deepunk-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2019"
read_time: "约 5 分钟"
math: false
cover: /images/blog/deepunk/cover.jpg
cover_alt: "超球面上由清晰余弦间隔分隔的彩色扇区紧致包裹已知意图样本点，红色菱形未知离群点孤立落于扇区缝隙之中"
description: "DeepUnk 用大间隔余弦损失和局部离群因子检测未知意图。在 SNIPS 上，已知意图占一半时，只换训练目标，F1 就从 69.4 升至 84.1。"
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
    a: "意图指用户想完成的操作。只要助手的功能列表里没有「加入歌单」，就算每个词都认识，这个意图也属于未知类。"
  - q: "为什么要比较局部密度？"
    a: "同样相隔两个单位，在一个类别里很常见，换个类别可能就远得离谱。LOF 会参照附近训练样本之间的距离来判断。"
related_links:
  - title: "SMDN"
    url: "/blog/smdn-zh/"
    note: "给训练好的分类器加一道检测。"
  - title: "ADB"
    url: "/blog/adb-zh/"
    note: "让每种意图自己决定需要多大空间。"
  - title: "CDAC+"
    url: "/blog/cdac-zh/"
    note: "从助手接不住的请求里找出反复出现的需求。"
---

「回家路上放这首歌吧。」音乐助手照做了。换几个字试试。

> 「把这首歌加进我回家路上听的歌单。」

假设这款助手会放歌，还不会编辑歌单。两句话里都有「回家」和「这首歌」。可要是第二次也直接响起音乐，用户多半会伸手去按暂停。

让分类器从有限的操作里选一个，它很可能把票都投给「播放」。**如果训练时从没见过「加入歌单」，怎么让模型给这个陌生操作留点余地？**

DeepUnk 换了个问法。既然没法提前猜出用户还会要求什么，能不能先认熟大家平时怎么点歌？如果几十种点歌的说法都挤在一起，偏偏「加入歌单」离它们有点远，助手就有了一个理由，在音乐响起之前先停一下。

## 答对了，为什么还要扣分？

在[这篇 ACL 论文](https://aclanthology.org/P19-1548.pdf)里，我们先用双向 LSTM 从前往后、从后往前各读一次，把每句话变成空间里的一个点。我们希望「放这首歌」和「来点音乐」这类表达能靠得足够近，让不同意图之间留出空隙。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/architecture.png' | relative_url }}" alt="双向 LSTM 对音乐请求编码，检测器再比较附近的样本。">
  <figcaption><strong>图 1</strong> · 训练阶段只接触已知请求。测试时，检测器拿到整句话的向量，还能看到分类结果背后的位置关系。</figcaption>
</figure>

举个算分的例子。正确操作的余弦相似度是 0.80，第二名是 0.70，已经选对了。训练时，我们故意给正确答案扣 **0.35** 分。只剩 0.45，它就输给第二名了。模型还得继续学，让句子的方向更接近正确的那一类。

这就是大间隔余弦损失（LMCL）。比较之前先把向量长度统一，模型没法靠把向量拉长来弥补差距。

## 看看邻居平时靠得有多近

新请求进来后，局部离群因子（LOF）会做两次比较。先看「加入歌单」离附近的播放请求有多远，再看这些播放请求彼此隔多远。

「加入歌单」看起来和最近的播放请求挺像，可那群播放请求彼此之间还要近得多。这个落差越大，助手就越有理由先别急着放歌。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/tsne.png' | relative_url }}" alt="SNIPS 的句子分布，左侧用普通分类损失，右侧加入余弦间隔。">
  <figcaption><strong>图 2</strong> · 留意彩色点之间的灰点，右图里更容易看到空隙。实际检测在原始向量空间里完成，二维投影只用来辅助观察。</figcaption>
</figure>

## 如果大家问的都是航班呢？

实验中，我们把一部分意图连同它们的例句从训练集和验证集里全部拿走，测试时再放回来。SNIPS 有 7 种意图，横跨多个领域。ATIS 有 18 种，问的全是航空出行。下表来自论文表 2，取 10 次实验的平均值。F1 同时考虑找出了多少陌生请求，以及误拦了多少熟悉请求。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">已知意图比例变化时，未知意图的 F1 如何变化？</div>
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
<p>最后两行用的是同一种检测器。看中间一列，改用大间隔损失后，F1 高了 14.7 分。</p>
</div>
<div class="w-panel" data-w-panel="atis">
<div class="table-wrap"><table aria-label="ATIS"><thead><tr><th scope="col">检测方法</th><th scope="col">25%</th><th scope="col">50%</th><th scope="col">75%</th></tr></thead><tbody>
<tr><th scope="row">DOC</th><td>61.6</td><td>62.8</td><td>37.7</td></tr>
<tr><th scope="row">LOF + Softmax</th><td>67.3</td><td>61.8</td><td>38.9</td></tr>
<tr class="highlight-row"><th scope="row">LOF + LMCL</th><td>69.6</td><td>63.4</td><td>39.6</td></tr>
</tbody></table></div>
<p>已知意图占 75% 时，两种 LOF 方法都不到 40 分。旅客问的是同一趟航班，只是想知道的信息不同，区分起来就难多了。</p>
</div>
</div>

已知意图占一半时，加入间隔给 SNIPS 带来 **14.7 分**的提升，在 ATIS 上只多了 **1.6 分**。一个可能的原因是，「今晚有哪些航班」和「今晚那趟航班的编号是多少」用词太接近了。如果句子向量没能保留这个差别，后面查密度也很难补救。

测试音乐助手时，我会专门把「编辑歌单」藏起来，再分别说「播放通勤歌单」和「把这首歌加进通勤歌单」。前一句该照做，后一句该停一下。**测试陌生请求，最值得挑的往往是那些听起来特别熟悉的句子。**
