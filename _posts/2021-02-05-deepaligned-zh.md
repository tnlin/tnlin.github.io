---
layout: post
featured: false
title: "DeepAligned 如何在多轮聚类中认出同一种意图？"
seo_title: "DeepAligned 如何在多轮聚类中认出同一种意图？"
date: 2021-02-05 08:55:00 +0800
last_modified_at: 2026-12-26 12:10:40 +0800
permalink: /blog/deepaligned-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "AAAI 2021"
read_time: "约 5 分钟"
math: false
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "网格背景上多个相互连接的几何簇与金色质心，通过纤细的对齐虚线建立跨簇映射"
description: "DeepAligned 在相邻轮次之间匹配聚类中心，让新意图保留稳定的标签。CLINC 实验中，预训练后采用对齐，聚类准确率从 55.80% 升至 86.49%。"
keywords: ["DeepAligned", "深度对齐聚类", "新意图发现", "开放意图发现", "半监督聚类", "匈牙利算法", "对话系统", "AAAI 2021", "林廷恩"]
tags: ["开放意图发现", "半监督聚类", "对话系统", "AAAI 2021"]
publication: deepaligned
translations:
  - label: "English"
    lang: "en"
    url: "/blog/deepaligned/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/deepaligned/"
  - lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
  - lang: "x-default"
    url: "/blog/deepaligned/"
faqs:
  - q: "对齐中心会把每组的成员也固定下来吗？"
    a: "不会。随着模型改进，单条消息可以改分到别组。对齐只决定新形成的每组沿用哪个旧编号。"
  - q: "评测时，算法又在匹配什么？"
    a: "两步都用到了匹配算法。训练时按距离把本轮中心与上轮中心配对。评测时把组号与真实类别配对，统计分对了多少条。"
related_links:
  - title: "CDAC+"
    url: "/blog/cdac-zh/"
    note: "成对的问题如何教会模型分辨哪些差别最重要。"
  - title: "ADB"
    url: "/blog/adb-zh/"
    note: "怎样判断一条请求是否超出了所有已知类别的范围。"
---

昨天，模型把「我的退款到哪儿了」和「商家说钱退回来了，我怎么没看到」放在同一组，编号 **7**。今天又跑了一遍，这两句话依然在一起，却成了第 **2** 组。现在第 7 组里说的都是丢卡。

看报表的人换个地方找就行。可如果把组号当作答案来训练分类器，昨天刚学会的「退款选 7」，今天就成了错题。

怎样认出昨天那个退款组？我们发现有个线索比编号可靠。把相似的句子放在相近的位置上，**一组话的编号可能说变就变，整组的中心却往往挪不了多远**。DeepAligned 就靠这个位置把两轮的组号对起来。

## 组号什么时候变成了答案？

我们手上有少量标过类别的请求，还有一大批没标过的。先用有标签的例子教 BERT 看懂哪些差别重要，再用 k-means 把全部句子向量分到不同中心周围。组号成了临时的训练标签，也叫「伪标签」。分类器跟着这些标签学一轮，产生新的向量，供下一轮重新分组。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/example.png' | relative_url }}" alt="一小批有标签的请求，以及一大批混有新旧意图的无标签请求。">
  <figcaption><strong>图 1</strong> · 无标签的请求里也有老需求。一看到空白标签就另开一组，会把原本属于同一类的请求拆散。</figcaption>
</figure>

麻烦在于，哪怕分组完全一样，k-means 也可以按任意顺序返回结果。一种解法是每轮都让最后的分类层从头学起。代价是它刚掌握的退款和丢卡之间的区别，也得重学。

## 把组号换回来

[DeepAligned](https://arxiv.org/pdf/2012.08987) 会保存每一组的中心。下一轮，计算所有新旧中心之间的距离，再找出一种一对一的配对方式，让距离总和最小。这个匹配问题可以交给匈牙利算法来解。

两个新组的中心都可能离昨天的退款组中心最近。可编号 7 只能给其中一个。把**所有组一起配对**，才能同时考虑两个组各自还有哪些选择。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/architecture.png' | relative_url }}" alt="训练过程中，模型匹配相邻两轮的 k-means 中心，继续沿用分类器。">
  <figcaption><strong>图 2</strong> · 上一轮的中心给新组提供了参照。即使 k-means 改变了分组顺序，分类器也能保留已经学到的规律。</figcaption>
</figure>

这样，即使成员稍有变化，今天的退款组也能拿回编号 7。分类器可以接着昨天的进度往下学。

## 先学过已知意图，对齐才更有用

在 CLINC 上，先用已知意图做预训练，再把每轮重置改成中心对齐，聚类准确率从 **55.80% 升到 86.49%**。跳过预训练，同一个改动只让准确率从 **23.02% 升到 28.63%**。最初的分组已经有点道理时，稳定的组号才特别有用。

我们把 75% 的意图类型设为已知，只给 10% 的训练样本打标签。主实验提供了真实组数。论文表 2 和表 3 报告 10 次实验的平均值，ACC 是把组号对应到真实类别之后算出的准确率。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">聚类准确率、中心对齐与组数估计</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="clinc">CLINC</button>
<button type="button" class="w-btn" data-w-tab="banking">BANKING</button>
<button type="button" class="w-btn" data-w-tab="ablation">对齐实验</button>
<button type="button" class="w-btn" data-w-tab="kpred">估计组数</button>
</div>
</div>
<div class="w-panel active" data-w-panel="clinc">
<div class="table-wrap"><table aria-label="CLINC"><thead><tr><th scope="col">方法</th><th scope="col">NMI</th><th scope="col">ARI</th><th scope="col">ACC</th></tr></thead><tbody>
<tr><th scope="row">CDAC+</th><td>86.65</td><td>54.33</td><td>69.89</td></tr>
<tr><th scope="row">BERT-DTC</th><td>90.54</td><td>65.02</td><td>74.15</td></tr>
<tr class="highlight-row"><th scope="row">DeepAligned</th><td>93.89</td><td>79.75</td><td>86.49</td></tr>
</tbody></table></div>
<p>150 类意图里只有 113 类提供标签，准确率统计全部 150 类。</p>
</div>
<div class="w-panel" data-w-panel="banking">
<div class="table-wrap"><table aria-label="BANKING"><thead><tr><th scope="col">方法</th><th scope="col">NMI</th><th scope="col">ARI</th><th scope="col">ACC</th></tr></thead><tbody>
<tr><th scope="row">CDAC+</th><td>72.25</td><td>40.97</td><td>53.83</td></tr>
<tr><th scope="row">BERT-MCL</th><td>75.68</td><td>47.43</td><td>61.14</td></tr>
<tr class="highlight-row"><th scope="row">DeepAligned</th><td>79.56</td><td>53.64</td><td>64.90</td></tr>
</tbody></table></div>
<p>在 77 种彼此相近的银行业务中，DeepAligned 的准确率比 BERT-MCL 高 3.76 个百分点。</p>
</div>
<div class="w-panel" data-w-panel="ablation">
<div class="table-wrap"><table aria-label="对齐实验"><thead><tr><th scope="col">训练方式 · ACC</th><th scope="col">CLINC</th><th scope="col">BANKING</th></tr></thead><tbody>
<tr><th scope="row">重新初始化</th><td>23.02</td><td>13.67</td></tr>
<tr><th scope="row">中心对齐</th><td>28.63</td><td>15.42</td></tr>
<tr><th scope="row">预训练后重新初始化</th><td>55.80</td><td>41.32</td></tr>
<tr class="highlight-row"><th scope="row">预训练后对齐</th><td>86.49</td><td>64.90</td></tr>
</tbody></table></div>
<p>在 BANKING 上，没有预训练时，对齐让准确率提高 1.75 个百分点。加上预训练后，对齐带来的提升达到 23.58 个百分点。</p>
</div>
<div class="w-panel" data-w-panel="kpred">
<div class="table-wrap"><table aria-label="估计组数"><thead><tr><th scope="col">已知比例</th><th scope="col">CLINC (150)</th><th scope="col">BANKING (77)</th></tr></thead><tbody>
<tr><th scope="row">25%</th><td>122</td><td>66</td></tr>
<tr><th scope="row">50%</th><td>130</td><td>64</td></tr>
<tr><th scope="row">75%</th><td>129</td><td>67</td></tr>
</tbody></table></div>
<p>括号里是真实组数。无论已知类别占 25%、50% 还是 75%，两个数据集的组数都被低估了。</p>
</div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/clinc_curve.png' | relative_url }}" alt="CLINC 中已知意图占比变化时的聚类表现。">
  <figcaption><strong>图 3</strong> · 随着已知意图占比提高，标注样本覆盖的意图种类也越来越多。</figcaption>
</figure>

## 组数能不能也让模型来估？

论文表 4 试了一个粗估办法。先多分一些组，再数数有多少组的规模达到平均值。实验中，初始组数取真实值的两倍。已知类别占 75% 时，CLINC 实际有 **150** 类，估出 **129** 类。BANKING 实际有 **77** 类，估出 **67** 类。

这也点出了对齐的局限。对齐能让每组保留原来的编号，可要是组数估少了，光靠交换编号也变不出新的一组。实际排查时，我会先看那些规模很小、重复分组时却总能凑在一起的请求。最早一批遇到退款故障的人，可能就在里面。
