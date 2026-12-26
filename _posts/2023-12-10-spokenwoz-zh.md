---
layout: post
featured: false
title: "SpokenWOZ 里的语音助手能记对一串号码吗？"
seo_title: "SpokenWOZ · 语音助手如何听懂电话里的更正？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2023-12-10 08:55:00 +0800
permalink: /blog/spokenwoz-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "NeurIPS 2023"
read_time: "约 5 分钟"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "精密声学时间网格上对齐的双通道水彩语音波形，配有灰蓝与陶土色调的节奏刻度"
description: "SpokenWOZ 记录了 5,700 通电话。从一次真实的证件号码更正，看语音助手如何处理复述、改口和语音识别漏掉的数字。"
keywords: ["SpokenWOZ", "口语任务型对话", "语音文本基准", "对话状态追踪", "跨轮槽位", "WavLM", "NeurIPS 2023", "林廷恩"]
tags: ["口语对话", "语音文本基准", "对话状态追踪", "NeurIPS 2023"]
publication: spokenwoz
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spokenwoz/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spokenwoz/"
  - lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
  - lang: "x-default"
    url: "/blog/spokenwoz/"
faqs:
  - q: "25.65% 是说助手办成了四分之一的预订吗？"
    a: "25.65% 指的是每一项信息都记对的轮次占比。整通电话有没有办成事，另用 SUCCESS 衡量。"
  - q: "哪些信息可能分几次才说完？"
    a: "SpokenWOZ 在个人资料中标出五类可能跨轮填写的信息，包括姓名、证件号码、电话、电子邮箱和车牌号。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh/
  note: "想回听用户说的某个词，怎样在录音里找到它？"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh/
  note: "对方报订单号报到一半，停了一下。助手要不要接话？"
---

打电话报证件号码，报到一半，客服跟你确认刚才那四位。

> **客服**　「七五二五，对吗？」

> **来电者**　「不好意思，是七五二**四**。接下来是九九零三。」

短短两句话，助手要做两件不同的事。先把刚记下的末位从 5 **改成** 4，再在后面**加上** 9903。客服复述的数字，也不能多记一遍。

下面这段对话改编自 **SpokenWOZ** 论文表 4，省略了几次重复确认。

| 电话里说了什么 | 到这一步应该记下的证件号码 |
|---|---|
| 来电者报出前四位 | `5258` |
| 客服复述确认 | `5258` |
| 来电者先报 `5763`，再报 `7525` | `5258 5763 7525` |
| 来电者更正刚才那一组 | `5258 5763 7524` |
| 来电者接着报 `9903` | `5258 5763 7524 9903` |

这通电话还有个麻烦。第一组里的 **8**，录音里听得见，语音识别却漏掉了。客服的复述正好能补回这个数字，前提是助手听得出那是在确认。

## 请人照着文字念，会漏掉什么？

给文字对话配上真人朗读，就能得到语音材料。可写这段对话的人，可能一行就把证件号码写完了。朗读再自然，模型也练不到这通电话里最容易出错的部分。

所以我们请人打电话，合作完成任务。最终在八个领域录得 **5,700 段对话、249 小时的声音、203,074 轮交谈**。标注人员把客服的话整理成干净的文字，来电者这边则保留自动转写结果，连错误一起留下。这样，真正上线时可能漏掉的那一位数字，在实验中也会漏掉。

<figure class="blog-figure">
  <img width="2577" height="990" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/construction.webp' | relative_url }}" alt="SpokenWOZ 双阶段构建与质量控制流程：电话音频采集与对话状态标注">
  <figcaption><strong>图 1</strong>　来电者的逐字稿保留语音识别错误。标注人员另行记录正确的预订信息。</figcaption>
</figure>

每轮对话结束时，助手手里的这份预订记录叫作「对话状态」。记录里的每一项叫作「槽位」。证件号码这类信息经常分好几次才说完。还有些信息得算出来，比如「给我、我爸妈和爷爷奶奶订位」，人数这一栏就该填五。

## 录音能帮忙找回漏掉的数字吗？

为了让文字模型 SPACE 用上 WavLM 提取的声音特征，我们试了两种做法。第一种把声音表示直接接在文字后面。第二种利用时间标注，把每个词和相应的录音片段配对，再把两种表示加到同一个位置上。

<figure class="blog-figure">
  <img width="2578" height="993" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/architecture.webp' | relative_url }}" alt="SPACE+WavLM align 双模态架构图：通过词级时间对齐融合 SPACE 文本嵌入与 WavLM 语音嵌入">
  <figcaption><strong>图 2</strong>　模型把每个词的文字特征和对应录音片段的声音特征相加。这样，每个词都能用上自己那段录音。</figcaption>
</figure>

转写结果里有个词写错了，把它和原声对上，模型还有机会纠正。但像 **8** 这样整个数字都不见了，文字里可能连放这段声音的位置都没有。逐词对齐在这里就遇到了困难。

## 错一位数字，整轮都没分

联合目标准确率（JGA）要求**每一项记录**都和当前这轮的标注相符。比如来电者已经更正了号码，助手却还记着 `7525`，哪怕其他信息全对，这一轮也没有得分。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果</div>
      <div class="widget-title">信息记对了吗？事情办成了吗？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">每项都记对</button>
      <button class="w-btn" type="button" data-w-tab="policy">提供正确记录</button>
      <button class="w-btn" type="button" data-w-tab="e2e">助手自己记录</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="dst">
    <p>所有字段都计入的联合目标准确率（表 7）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 逐词对齐</span><strong>25.65%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:25.65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 拼接</span><strong>24.09%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:24.09%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>22.73%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:22.73%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="policy">
    <p>提供正确状态和数据库结果时的任务成功率（表 8）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 逐词对齐</span><strong>59.20%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:59.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>57.60%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:57.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (2023)</span><strong>39.50%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:39.50%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="e2e">
    <p>依赖自身预测的状态和查询结果时的任务成功率（表 8）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 逐词对齐</span><strong>52.10%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:52.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>50.60%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:50.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (2023)</span><strong>13.80%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:13.80%"></div></div></div>
  </div>
</div>

只看文字的 JGA 是 22.73%，把声音接在后面是 24.09%，逐词对齐后是 **25.65%**。如果评分时不计跨轮字段，同一个对齐模型就达到 28.15%。最后这次提高完全来自评分范围的改变。

<figure class="blog-figure">
  <img width="2542" height="1875" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/acc.webp' | relative_url }}" alt="SPACE、SPACE+WavLM 与 SPACE+WavLM align 在四类槽位上的 MAMS Acc 对比柱状图">
  <figcaption><strong>图 3</strong>　MAMS 先分别计算各字段的准确率，再按类别取平均。这样就能看出哪些错误出在名称上，哪些出在跨轮填写的号码上。</figcaption>
</figure>

一次预订失败，可能是助手记错了信息，也可能是信息记对了却没办成事。论文里有一组 2023 年的 ChatGPT 零样本实验。给模型正确的对话状态和数据库查询结果，任务成功率为 39.5%。换成由模型自己跟踪状态、使用自己的查询结果，成功率降到 13.8%。这说明排查失败原因时，还得往前看，查一查信息是在哪一步记错的。

我想试试给每次更正都保留一段对应的录音。要是听完仍拿不准，助手只需问一句「第三组是七五二四，对吗？」来电者就不用从头再报一遍十六位号码。

完整 NeurIPS 2023 论文请见 [arXiv:2305.13040](https://arxiv.org/abs/2305.13040)，数据集、代码与榜单发布于 [spokenwoz.github.io](https://spokenwoz.github.io/)。
