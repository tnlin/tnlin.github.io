---
layout: post
featured: false
category_key: speech
category_label: "语音与多模态"
title: "SPECTRA 把对话中的每个词对回录音"
seo_title: "SPECTRA（ACL 2023）：显式跨模态对齐的语音-文本对话预训练"
subtitle: "一句话里提到堵车，听起来像在抱怨。模型怎么知道，说话的人其实是想说自己要走了？"
card_summary: "一句话里提到堵车，听起来像在抱怨。模型怎么知道，说话的人其实是想说自己要走了？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2023-07-10 08:55:00 +0800
permalink: /blog/spectra-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2023"
read_time: "约 5 分钟"
math: false
cover: /images/blog/spectra/cover.jpg
cover_alt: "层叠的灰蓝色语音波形通过垂直金色虚线精确锚定至下方绿色文本词元区间"
description: "SPECTRA 用 960 小时的播客练习定位词语、辨别上下文。一个 MIntRec 例子让我们看到，语音和文字的对齐如何影响意图判断。"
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
  - q: "新来电也要标出每个词的时间吗？"
    a: "词语起止时间用来监督预训练。测试时，意图分类器使用学到的表示，无需人工标注的词语边界。"
  - q: "为什么更早的对话只保留文字？"
    a: "同样一段话，声音对应的序列更长。只保留两轮录音，可以在相同预算下多读几轮文字。"
related_links:
- title: SpokenWOZ
  url: /blog/spokenwoz-zh/
  note: 电话里同一个「五」出现了两次。什么时候该记两遍，什么时候第二遍只是确认？
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh/
  note: 电话那头安静了 800 毫秒。一个人在等答复，另一个人还在找订单号，语音助手怎么分辨？
---

一个人拎起袋子，说自己要堵上 45 分钟的车去退货。这句话该贴什么标签？说他在**抱怨**，好像有道理。说他在**告辞**，也说得通。

在有 20 种意图可选的 MIntRec 测试集里，就有这样一道题。标注答案是「离开」。我们训练的一个版本选了「抱怨」，另一个版本答对了。两者差在预训练时的一道练习，听上去和意图分类几乎没关系。

我们让模型指出，**每个词是在什么时候说出来的**。

## 在录音里找到每个词

语音和文字用的是两套时钟。说话的人可以把「四十五」拖得很长来表示强调，接着飞快地说完后半句，最后声音越来越轻。转成文字，每个词就只剩下在句子里的位置。把整段录音和逐字稿一起交给模型，哪个词对应哪段声音，仍得由它自己摸索。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/example.png' | relative_url }}" alt="SPECTRA 预训练示意：在多轮语音-文本对话上执行词级时间对齐与跨模态掩码建模">
  <figcaption><strong>图 1</strong>　在逐字稿里选一个词，往下找到它对应的声音。一个词在纸面上有多长，几乎看不出念它要花多少时间。</figcaption>
</figure>

训练 **SPECTRA** 时，我们从 Spotify100K 选了 960 小时播客，配有自动转写的逐字稿和词语起止时间。RoBERTa 负责编码文字，基于 WavLM 的编码器每次覆盖约 200 毫秒的声音，每步往前移 100 毫秒。融合层让文字与声音能互相参考。

预训练期间，两个小预测头根据融合后的表示分别估计每个词的起点和终点。时间戳除以语音长度上限，目标值就落在 0 和 1 之间。一个只记住词序、再把总时间平均分配的模型，碰上被刻意拉长的「四十五」就会出错。

## 找出被剪错的那一段

给那句堵车的话换两种上文试试。前面有人问「你什么时候出发？」，这句话听起来像在宣布要走了。换成「你怎么这么不高兴？」，同一句话又像是在抱怨。光知道每个词的起止时间，还差一步。

现在，假设你在剪播客。前面的对话保留，把最后一句的录音换成另一期节目的片段，文字不动。再反过来，只换文字。最后，两者都换。加上未经改动的原版，模型得分清四种情况。

这就是**跨模态回应选择**。换进来的句子可能字字通顺，可放在上一句话后面却答非所问。为了发现这一点，模型得读懂之前的对话。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/architecture.png' | relative_url }}" alt="SPECTRA 整体架构图：文本编码器、语音编码器、模态融合层以及时间位置预测与四分类跨模态回复选择任务">
  <figcaption><strong>图 2</strong>　对比两项任务的尺度。一项追踪一个词的起止时间，另一项对整段材料作一次四选一的判断。</figcaption>
</figure>

我们还会遮住部分文字和连续的语音片段，让模型尝试还原。为了节省计算，模型只听最近两轮的录音，文字则可以往前读得更远。

## 那句抱怨，后来怎么判？

在 MIntRec 上，完整模型的意图准确率是 73.48%。拿掉词语时间预测，准确率降到 71.69%。开头那道题就是预测发生变化的例子之一。下方的「时间定位」和「历史长度」对应两种任务。分别比较每一页里几根横条的差距，能看出模型在不同任务里更需要什么。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">读实验结果</div>
      <div class="widget-title">两道练习各起多大作用？</div>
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
    <p>SpokenWoz 联合目标准确率。只改变文字历史长度（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>7 轮</span><strong>21.96%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:21.96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>1 轮</span><strong>19.78%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:19.78%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="sota">
    <p>MOSI 情感二分类准确率（表 1）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPECTRA</span><strong>87.50%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:87.50%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MIB</span><strong>84.40%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:84.40%"></div></div></div>
  </div>
</div>

换到需要记住来电者多轮需求的任务，情况就变了。把文字历史的设置从 7 轮缩到 1 轮，SpokenWoz 的联合目标准确率从 21.96 降到 19.78。时间戳能帮模型定位一个名字，却没法告诉它来电者早已取消之前的预订。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/align_spectra.png' | relative_url }}" alt="SPECTRA 模态融合层全部 12 个注意力头的自注意力可视化，展示文本与语音之间丰富的跨模态交互">
  <figcaption><strong>图 3</strong>　上排是文字，下排是声音。比较完整模型和去掉时间预测的版本，留意两排之间的连线。论文表 3 列出了这两个例子的预测结果。</figcaption>
</figure>

注意力图可以提示我们往哪里看，却很难说明究竟是「堵车」这个词、一个拖长的音，还是上文改变了判断。更直接的检验是把同一句话录两遍，一遍真在抱怨，一遍用来告辞。只换读法，模型会跟着改判吗？

完整 ACL 2023 论文请见 [arXiv:2305.11579](https://arxiv.org/abs/2305.11579)，预训练权重与代码开源于 [github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra)。
