---
layout: post
featured: false
title: "SPECTRA 怎样从录音里听出说话人的意图？"
seo_title: "SPECTRA · 词语在什么时候说出口，会影响意图判断吗？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2023-07-10 08:55:00 +0800
permalink: /blog/spectra-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2023"
read_time: "约 5 分钟"
math: false
cover: /images/blog/spectra/cover.jpg
cover_alt: "层叠的灰蓝色语音波形通过垂直金色虚线精确锚定至下方绿色文本词元区间"
description: "SPECTRA 在 960 小时播客里学习定位每个词。在 MIntRec 的一道测试题上，加了这项训练，模型的判断从「抱怨」变成了「离开」。"
keywords: ["SPECTRA", "语音文本预训练", "口语对话理解", "时间位置预测", "跨模态对齐", "WavLM", "ACL 2023", "林廷恩"]
tags: ["语音文本预训练", "口语对话", "跨模态对齐", "ACL 2023"]
publication: spectra
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spectra/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spectra/"
  - lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
  - lang: "x-default"
    url: "/blog/spectra/"
faqs:
  - q: "每次拿到新录音，都要先标出每个词的起止时间吗？"
    a: "词语的起止时间用来给模型做预训练。实际判断意图时，给模型录音和逐字稿就可以。"
  - q: "为什么更早的对话只保留文字？"
    a: "同样一段话，声音对应的序列更长。只保留两轮录音，可以在相同预算下多读几轮文字。"
related_links:
- title: SpokenWOZ
  url: /blog/spokenwoz-zh/
  note: "电话里明明说了「八」，逐字稿里却没有。助手还能记对号码吗？"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh/
  note: "对方说到「我的订单号是……」就停了，助手该接话吗？"
---

> 「我得去把这个退了，路上还得堵 45 分钟。」

这是论文表 3 里一道英文测试题的大意。前半句听起来像在告诉大家自己要走了，后半句又像在抱怨堵车。MIntRec 给它标的意图是「离开」。我们训练的一个模型选了「抱怨」。

加入一项额外训练后，模型答对了这道题。我们让它练的是**在录音里找出每个词的起止时间**。

## 「四十五」说了多久？

你可以匀速念一遍，也可以把「四十五」拖得很长。两次的逐字稿完全一样，可第二次说到「分钟」时，录音已经多走了一小段。想让模型听出你特意强调的是哪几个字，就得先让它知道每个词对应哪段声音。

<figure class="blog-figure">
  <img width="2560" height="1478" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/example.webp' | relative_url }}" alt="SPECTRA 预训练示意：在多轮语音-文本对话上执行词级时间对齐与跨模态掩码建模">
  <figcaption><strong>图 1</strong>　逐字稿上的每个词都有起止时间，可以在录音里找到对应的片段。</figcaption>
</figure>

训练 **SPECTRA** 时，我们从 Spotify100K 选了 960 小时播客，配有自动转写的逐字稿和词语起止时间。RoBERTa 负责编码文字，基于 WavLM 的编码器每次覆盖约 200 毫秒的声音，每步往前移 100 毫秒。融合层让文字与声音能互相参考。

预训练期间，两个小预测头根据融合后的表示分别估计每个词的起点和终点。时间戳除以语音长度上限，目标值就落在 0 和 1 之间。一个只记住词序、再把总时间平均分配的模型，碰上被刻意拉长的「四十五」就会出错。

## 录音和文字都对，怎么还会答非所问？

假设上一个人问：「到那儿要多久？」回答「路上要堵 45 分钟」说得通。换成「这件衣服花了我两百块」，录音和文字哪怕一字不差，也没有回答刚才的问题。

我们把这种判断做成第二项训练。前面的对话不动，最后一句有四种可能。保留原样、只换录音、只换文字，或者把录音和文字一起换掉。

只换一边，听听录音、核对文字就有机会发现问题。两边一起换，录音和文字仍然对得上，模型就得回头读前面的对话。这项任务叫**跨模态回应选择**。

<figure class="blog-figure">
  <img width="2673" height="1268" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/architecture.webp' | relative_url }}" alt="SPECTRA 整体架构图：文本编码器、语音编码器、模态融合层以及时间位置预测与四分类跨模态回复选择任务">
  <figcaption><strong>图 2</strong>　一项任务预测每个词的起止时间，另一项判断最后一轮的录音、逐字稿是否被替换。</figcaption>
</figure>

我们还会遮住部分文字和连续的语音片段，让模型尝试还原。为了节省计算，模型只听最近两轮的录音，文字则可以往前读得更远。

## 加上这两项训练，模型答对了多少题？

在 MIntRec 上，完整模型的意图准确率是 73.48%。拿掉词语时间预测，准确率降到 71.69%。开头那个例子里，做过时间定位练习的模型选了「离开」，另一个选了「抱怨」。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果</div>
      <div class="widget-title">词语时间和前文各有什么用？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="ablation">时间定位</button>
      <button class="w-btn" type="button" data-w-tab="pretrain">历史长度</button>
      <button class="w-btn" type="button" data-w-tab="sota">已有方法</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="ablation">
    <p>MIntRec 的 20 类意图准确率（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPECTRA</span><strong>73.48%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:73.48%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉时间预测</span><strong>71.69%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:71.69%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉回应选择</span><strong>72.58%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:72.58%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="pretrain">
    <p>SpokenWOZ 所有字段都填对的轮次比例，比较文字上下文的长度（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>7 轮</span><strong>21.96%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:21.96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>1 轮</span><strong>19.78%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:19.78%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="sota">
    <p>MOSI 情感二分类准确率（表 1）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPECTRA</span><strong>87.50%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:87.50%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MIB</span><strong>84.40%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:84.40%"></div></div></div>
  </div>
</div>

在预订电话里，前文的用处更直观。对方说「还是改到星期六吧」，你听清了日期，却不知道他要改的是哪一笔预订。在 SpokenWOZ 上，把模型能读到的文字从 7 轮缩到 1 轮，所有字段都填对的轮次比例从 21.96% 降到 19.78%。

<figure class="blog-figure">
  <img width="1688" height="791" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/align_spectra.webp' | relative_url }}" alt="堵车案例中，学过词语时间定位的模型各注意力头的连线">
  <figcaption><strong>图 3a · 练过词语时间定位</strong>　面对开头那句提到堵车的话，SPECTRA 判断为「告辞」。从左到右是 12 个注意力头（0–11），上排是文字，下排是语音。</figcaption>
</figure>

<figure class="blog-figure">
  <img width="1472" height="792" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/no_timing.webp' | relative_url }}" alt="同一段录音，未练过时间定位的对照模型">
  <figcaption><strong>图 3b · 没练过词语时间定位</strong>　听同一段录音，对照模型判断为「抱怨」。上下两图只展示了一个例子，预测结果见论文表 3。</figcaption>
</figure>

图中的连线不能证明原录音里的人真的拖长了「四十五」，也说不清是哪条线索让模型改了判断。我想试着把同一句话录两遍，一遍抱怨堵车，一遍平静地告诉大家自己要走了。文字完全不变，模型能听出区别吗？

完整 ACL 2023 论文请见 [arXiv:2305.11579](https://arxiv.org/abs/2305.11579)，预训练权重与代码开源于 [github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra)。
