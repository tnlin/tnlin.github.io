---
layout: post
featured: false
title: "从问车次到找酒店，Dial-START 怎样给对话分段？"
seo_title: "从问车次到找酒店，Dial-START 怎样给对话分段？"
date: 2023-07-23 08:55:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/dial-start-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "SIGIR 2023"
read_time: "约 5 分钟"
math: false
cover: /images/blog/dial-start/cover.jpg
cover_alt: "四段柔和流动的水彩地层被清晰垂直的黄铜轴线精准切分，象征无监督对话主题边界分割"
description: "在通话记录里搜「酒店」，能找到客服的回答，却漏掉了旅客的要求。Dial-START 怎样找出话题从查车次转到找住处的那一句？"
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
    note: "话题没变，旅客却改了出发时间。订票助手能跟上吗？"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh/"
    note: "口语里的停顿和修正，为什么会让系统更难跟上用户的要求？"
---

你想回听一通电话里谈住宿的部分，在通话记录里搜了「酒店」。录音从哪句话开始播最合适？

> **旅客**　「火车几点到剑桥？」<br>
> **客服**　「快到中午的时候。」<br>
> **旅客**　「好。剑桥车站附近有住的地方吗？」<br>
> **客服**　「有一家酒店，走过去大概五分钟。」

搜「酒店」会跳到第四句。走五分钟，**从哪儿走**？往前一句，从旅客问住处的地方开始播，就能听到「剑桥车站附近」这个要求，也能跳过前面查车次的部分。

把同一段对话按话题分开，就叫话题分割。Dial-START 研究的是，训练时没人逐句标出分界，模型能不能学会找到这些位置？

## 话接得很顺，话题却换了

「快到中午的时候」和前一句几乎没有重复的词。它回答了到站时间，当然该和第一句放在一起。下一句又提到「剑桥」，也接得很自然，但旅客现在想找住处了。

<figure class="blog-figure">
  <img width="2399" height="986" loading="lazy" decoding="async" src="{{ '/images/blog/dial-start/example.webp' | relative_url }}" alt="一段旅行对话里先后提到了出租车、火车和剑桥的酒店。">
  <figcaption><strong>图 1</strong> · 旅客换了话题，前后却都提到了剑桥。同一个地名很容易把话题的分界藏起来。</figcaption>
</figure>

[Dial-START](https://arxiv.org/pdf/2305.02747) 在每两句话之间算两个分数。一个看下一句接得顺不顺。另一个看前后聊的是不是同一件事，做法是把前后两边的句子向量分别取平均，再比较方向。把两个分数合在一起，TextTiling 算法就能挑出得分比附近明显低的位置，作为分段候选。

## 没人标过分段，模型从哪里学？

最简单的办法是，凡是紧挨着的两句话，都当成在聊同一个话题。可这样一来，「快到中午的时候」和「剑桥车站附近有住的地方吗」就得放在一起，恰好漏掉了我们想找的分界。

我们先把整段对话大致分一次。两句话既靠得近，又落在同一段里，才拿来当正例。既隔得远，又分属不同段落，才拿来当反例。两条线索不一致时，这对句子就先不用。

另一项训练考查上下文是否连贯。我们把一段真实对话的后半截换掉，替换的内容可以来自同一通电话的别处，也可以来自另一通电话。模型得学会给原来的接法打更高的分。

<figure class="blog-figure">
  <img width="2622" height="737" loading="lazy" decoding="async" src="{{ '/images/blog/dial-start/architecture.webp' | relative_url }}" alt="话题与连贯性编码器给句间空隙打分，再由 TextTiling 挑选边界。">
  <figcaption><strong>图 2</strong> · 左图中，模型给每个可能的分段位置打分。右图中，初步分段的结果又用来筛选下一轮训练的句子对。</figcaption>
</figure>

## 选错了句子对，还不如不练

DialSeg711 有 711 段英语对话。跳过邻句配对训练，错误率为 **20.64%**。只按距离选句子对来训练，错误率反而升到 **29.92%**。用初步分段结果筛选后，错误率降至 **17.86%**。

这里的错误率叫 Pₖ。取出相隔固定距离的两句话，看看模型和标准答案是否都认为它们属于同一段，或都认为它们该分开。17.86% 表示每做 100 次这样的比较，约有 18 次判断不一致。另一个指标 WindowDiff（WD）检查两句话之间的分界数量是否正确。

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

筛选配对在两项测试中都有帮助。可在需要参考文档作答、收录四千多段对话的 Doc2Dial 上，Pₖ 仍有 **38.11%**。真要做通话搜索，我还会多测一步。搜「酒店」后，只听回放片段，能不能听出走过去要五分钟，也能听出从剑桥车站出发？
