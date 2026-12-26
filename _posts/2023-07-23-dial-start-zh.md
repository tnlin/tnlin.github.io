---
layout: post
featured: false
title: "哪一句开始换了话题？Dial-START 怎样给对话分段"
seo_title: "哪一句开始换了话题？Dial-START 怎样给对话分段"
date: 2023-07-23 08:55:00 +0800
last_modified_at: 2026-12-26 12:10:40 +0800
permalink: /blog/dial-start-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "SIGIR 2023"
read_time: "约 5 分钟"
math: false
cover: /images/blog/dial-start/cover.jpg
cover_alt: "四段柔和流动的水彩地层被清晰垂直的黄铜轴线精准切分，象征无监督对话主题边界分割"
description: "Dial-START 在没有人工分段标记的情况下学习对话主题分割。711 段对话的实验显示，直接把邻近句当成同一话题，反而会提高分段错误率。"
keywords: ["Dial-START", "对话主题分割", "无监督分割", "话题感知表示", "SimCSE", "TextTiling", "SIGIR 2023", "林廷恩"]
tags: ["对话主题分割", "无监督学习", "话题表示", "SIGIR 2023"]
publication: dial-start
translations:
  - label: "English"
    lang: "en"
    url: "/blog/dial-start/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/dial-start-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/dial-start-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/dial-start/"
  - lang: "zh-Hans"
    url: "/blog/dial-start-zh/"
  - lang: "zh-Hant"
    url: "/blog/dial-start-zh-tw/"
  - lang: "x-default"
    url: "/blog/dial-start/"
faqs:
  - q: "隔几句还算相邻？"
    a: "训练话题编码器时，我们先在前后各五句话里选邻居，再用初步分段结果筛选候选配对。"
  - q: "无监督是说完全没用过标签吗？"
    a: "这里的无监督指人工标注的对话边界只用于评测。话题编码器的起点是监督版 SimCSE，它在预训练阶段见过其他带标签的数据。"
related_links:
  - title: "Self-Explanation"
    url: "/blog/self-explanation-zh/"
    note: "话题没变，用户却改了主意，怎样追踪新的要求？"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh/"
    note: "口语里的停顿和修正，为什么会让系统更难跟上用户的要求？"
---

这通电话是从哪一句开始换话题的？

> 「火车几点到剑桥？」<br>
> 「快到中午的时候。」<br>
> 「好。剑桥车站附近有酒店吗？」

写旅行日记，三句话放在一起很自然。给客服电话做目录，最后一句大概就要另起一段，归到**住宿**。以后旅客想找那家酒店，翻到这一段就行。

假如每天有几万通电话，没人有空逐句标出从哪里转到了新话题，该怎么自动做这份目录？Dial-START 会同时看两件事。**这句话接在这里顺不顺？旅客接下来要办的还是同一件事吗？**

## 话接得很顺，话题却换了

前两句几乎没有重复的词，却是一问一答。第三句再次提到剑桥，接在前面也很自然，可旅客想办的事已经变了。只看用词是否相似，或只听上下句是否连贯，都会漏掉一部分信息。

<figure class="blog-figure">
  <img src="{{ '/images/blog/dial-start/example.png' | relative_url }}" alt="一段旅行对话里先后提到了出租车、火车和剑桥的酒店。">
  <figcaption><strong>图 1</strong> · 旅客换了话题，前后却都提到了剑桥。同一个地名很容易把话题的分界藏起来。</figcaption>
</figure>

[Dial-START](https://arxiv.org/pdf/2305.02747) 给每两句之间的空隙打两个分。一个模型看下一句接得是否自然，另一个把空隙两侧邻近的句子向量分别取平均，再算余弦相似度，估计两边是否在聊同一个话题。把两个分数合起来后，TextTiling 算法会去找相关性明显低于周围的位置，作为分段候选。

## 没人标过分段，模型从哪里学？

最方便的办法是假设离得近的句子就在聊同一件事。问题是，话题刚刚切换的地方偏偏最容易出错。「快到中午的时候」和打听酒店的那句，恰好紧挨着。

我们先把整段对话大致分一次。两句话既靠得近，又落在同一段里，才拿来当正例。既隔得远，又分属不同段落，才拿来当反例。两条线索不一致时，这对句子就先不用。

另一项训练考查上下文是否连贯。我们把一段真实对话的后半截换掉，替换的内容可以来自同一通电话的别处，也可以来自另一通电话。模型得学会给原来的接法打更高的分。

<figure class="blog-figure">
  <img src="{{ '/images/blog/dial-start/architecture.png' | relative_url }}" alt="话题与连贯性编码器给句间空隙打分，再由 TextTiling 挑选边界。">
  <figcaption><strong>图 2</strong> · 左图中，模型给每个可能的分段位置打分。右图中，初步分段的结果又用来筛选下一轮训练的句子对。</figcaption>
</figure>

## 选错了句子对，还不如不练

DialSeg711 有 711 段英语对话。跳过邻句配对训练，错误率为 **20.64%**。只按距离选句子对来训练，错误率反而升到 **29.92%**。用初步分段结果筛选后，错误率降至 **17.86%**。

这里说的错误率叫 Pₖ。想象把一个小窗口沿着对话往下滑，每次都问，窗口两端还在聊同一件事吗？Pₖ 统计模型与人工判断不一致的比例。另一个指标 WindowDiff（WD）则比较窗口里切了几刀。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">分段错误率，越低越好</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="ds711">DialSeg711</button>
<button type="button" class="w-btn" data-w-tab="d2d">Doc2Dial</button>
<button type="button" class="w-btn" data-w-tab="abl">不同训练方式</button>
</div>
</div>
<div class="w-panel active" data-w-panel="ds711">
<div class="table-wrap"><table aria-label="DialSeg711"><thead><tr><th scope="col">方法</th><th scope="col">Pₖ ↓</th><th scope="col">WD ↓</th></tr></thead><tbody>
<tr><th scope="row">TextTiling</th><td>40.44</td><td>44.63</td></tr>
<tr><th scope="row">CSM</th><td>26.80</td><td>28.24</td></tr>
<tr><th scope="row">CSM (unsup.)</th><td>24.30</td><td>26.35</td></tr>
<tr class="highlight-row"><th scope="row">Dial-START</th><td>17.86</td><td>19.80</td></tr>
</tbody></table></div>
<p>与无监督版 CSM 相比，Pₖ 下降 6.44 个百分点。</p>
</div>
<div class="w-panel" data-w-panel="d2d">
<div class="table-wrap"><table aria-label="Doc2Dial"><thead><tr><th scope="col">方法</th><th scope="col">Pₖ ↓</th><th scope="col">WD ↓</th></tr></thead><tbody>
<tr><th scope="row">TextTiling</th><td>52.02</td><td>57.42</td></tr>
<tr><th scope="row">CSM</th><td>45.23</td><td>47.32</td></tr>
<tr><th scope="row">CSM (unsup.)</th><td>45.30</td><td>49.84</td></tr>
<tr class="highlight-row"><th scope="row">Dial-START</th><td>38.11</td><td>40.72</td></tr>
</tbody></table></div>
<p>在 Doc2Dial 中，一个话题平均只持续 3.5 句话。即使用 Dial-START，Pₖ 依然超过 38%。</p>
</div>
<div class="w-panel" data-w-panel="abl">
<div class="table-wrap"><table aria-label="不同训练方式"><thead><tr><th scope="col">改动</th><th scope="col">DialSeg711 · Pₖ</th><th scope="col">Doc2Dial · Pₖ</th></tr></thead><tbody>
<tr><th scope="row">去掉话题编码器</th><td>27.60</td><td>41.34</td></tr>
<tr><th scope="row">去掉邻句训练</th><td>20.64</td><td>40.40</td></tr>
<tr><th scope="row">邻句不筛选</th><td>29.92</td><td>44.10</td></tr>
<tr class="highlight-row"><th scope="row">完整模型</th><td>17.86</td><td>38.11</td></tr>
</tbody></table></div>
<p>在两个数据集上，只凭距离选择句子对来训练，比完全跳过这项训练更容易出错。</p>
</div>
</div>

筛掉可疑配对在两项测试中都有帮助。可在需要参考文档作答、收录四千多段对话的 Doc2Dial 上，Pₖ 仍有 **38.11%**。真要给客服做这份目录，我还会多测一步。搜「酒店」跳过来，能不能同时看到旅客的要求和客服推荐的那家酒店？
