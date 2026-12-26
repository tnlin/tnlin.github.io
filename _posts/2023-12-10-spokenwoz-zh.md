---
layout: post
featured: false
title: "SpokenWOZ 里的电话预订，难在听懂哪一句？"
seo_title: "SpokenWOZ（NeurIPS 2023）：面向口语任务型对话的大规模语音-文本基准"
last_modified_at: 2026-12-26 12:10:40 +0800
date: 2023-12-10 08:55:00 +0800
permalink: /blog/spokenwoz-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "NeurIPS 2023"
read_time: "约 5 分钟"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "精密声学时间网格上对齐的双通道水彩语音波形，配有灰蓝与陶土色调的节奏刻度"
description: "SpokenWOZ 收录了 5,700 段对话。跟着一串被拆开、复述又修正的号码，看语音助手如何追踪跨轮信息。"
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
  - q: "25.65% 是整通电话的成功率吗？"
    a: "25.65% 指的是全部字段都正确的轮次比例。整通电话有没有完成用户的请求，另用 SUCCESS 衡量。"
  - q: "哪些信息可能分几次才说完？"
    a: "SpokenWOZ 在个人资料中标出五类可能跨轮填写的信息，包括姓名、证件号码、电话、电子邮箱和车牌号。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh/
  note: "SPECTRA 学习每个词的起止时间，让模型能把文字和对应的声音联系起来。"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh/
  note: "用户还没报完订单号，语音助手怎样避免抢话？"
---

你正在电话里帮人办理预订。对方先报了证件号码的前四位，你照着念了一遍。对方说「对」，又报了四位，停了一下，报完最后四位。这时他突然改口。

下面这段对话改编自 **SpokenWOZ** 论文表 4。短短几句话，记录就改了四次。

| 电话里发生了什么 | 表格里应该留下什么 |
|---|---|
| 来电者报出第一段 | `5258` |
| 客服复述确认 | `5258` |
| 来电者接着报第二段 | `5258 5763` |
| 来电者报完最后一段 | `5258 5763 7525` |
| 来电者更正最后一位 | `5258 5763 7524` |

只记最近听到的号码，表格里就只剩下最后一段。把听到的数字全接起来，又会把客服复述的部分多记一遍。要选对更新方式，得先弄清对方报这几位数字是为了什么。

更麻烦的是，语音识别漏掉了第一段里的 **8**。录音里明明能听到这个数字，助手如果只读逐字稿，还有机会把它补回来吗？

## 干净的逐字稿会掩盖什么？

给文字对话配上真人朗读，就能得到语音材料。可写这段对话的人，可能一行就把证件号码写完了。朗读再自然，模型也练不到这通电话里最容易出错的部分。

所以我们请人打电话，合作完成任务。最终在八个领域录得 **5,700 段对话、249 小时的声音、203,074 轮交谈**。标注人员把客服的话整理成干净的文字，来电者这边则保留自动转写结果，连错误一起留下。这样，真正上线时可能漏掉的那一位数字，在实验中也会漏掉。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/construction.png' | relative_url }}" alt="SpokenWOZ 双阶段构建与质量控制流程：电话音频采集与对话状态标注">
  <figcaption><strong>图 1</strong>　来电者的逐字稿保留语音识别错误。标注人员另行记录正确的预订信息。</figcaption>
</figure>

随对话不断更新的记录叫作「对话状态」，姓名、电话这样的字段称为「槽位」。我们单独列出五种经常跨轮提供的字段。另一些字段还得靠推理来填写。有人说要帮自己、爸妈和爷爷奶奶订位，一次「五」都没说，却已经给出了五人的答案。

## 把声音放在哪里？

为了让文字模型 SPACE 用上 WavLM 提取的声音特征，我们试了两种做法。第一种把声音表示直接接在文字后面。第二种利用时间标注，把每个词和相应的录音片段配对，再把两种表示加到同一个位置上。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/architecture.png' | relative_url }}" alt="SPACE+WavLM align 双模态架构图：通过词级时间对齐融合 SPACE 文本嵌入与 WavLM 语音嵌入">
  <figcaption><strong>图 2</strong>　模型把每个词的文字特征和对应录音片段的声音特征相加。这样，每个词都能用上自己那段录音。</figcaption>
</figure>

对付听错的词，这样做有帮助。整个词都漏掉就更难了，因为文字里可能根本没有合适的位置放那段声音。客服的复述又给了一次机会，前提是模型知道那是在确认号码。

## 错一位数字，整轮都没分

联合目标准确率（JGA）的规则很严格。**所有需要追踪的字段**都和标注相符，这一轮才算正确。日期、车次和目的地都对，最后一位号码错了，这轮还是零分。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果</div>
      <div class="widget-title">给出正确记录会怎样？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">整轮全对</button>
      <button class="w-btn" type="button" data-w-tab="policy">提供正确状态</button>
      <button class="w-btn" type="button" data-w-tab="e2e">自行预测状态</button>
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
  <img src="{{ '/images/blog/spokenwoz/acc.png' | relative_url }}" alt="SPACE、SPACE+WavLM 与 SPACE+WavLM align 在四类槽位上的 MAMS Acc 对比柱状图">
  <figcaption><strong>图 3</strong>　MAMS 先分别计算各字段的准确率，再按类别取平均。这样就能看出哪些错误出在名称上，哪些出在跨轮填写的号码上。</figcaption>
</figure>

一次预订失败，可能是助手记错了信息，也可能是信息记对了却没办成事。论文里有一组 2023 年的 ChatGPT 零样本实验。给模型正确的对话状态和数据库查询结果，任务成功率为 39.5%。换成由模型自己跟踪状态、使用自己的查询结果，成功率降到 13.8%。这说明排查失败原因时，还得往前看，查一查信息是在哪一步记错的。

我想给下一版助手的每个字段配一份修改记录。最后一位数字变了，系统能不能回放促成这次修改的那句原话？这也能帮它决定，究竟该让对方把整串号码重报一次，还是只确认一位。

完整 NeurIPS 2023 论文请见 [arXiv:2305.13040](https://arxiv.org/abs/2305.13040)，数据集、代码与榜单发布于 [spokenwoz.github.io](https://spokenwoz.github.io/)。
