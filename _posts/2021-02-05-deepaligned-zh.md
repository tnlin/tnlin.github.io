---
layout: post
featured: false
title: "训练到一半，标签对调了。DeepAligned 怎么找回原来的分组？"
seo_title: "训练到一半，标签对调了。DeepAligned 怎么找回原来的分组？"
date: 2021-02-05 08:55:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/deepaligned-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "AAAI 2021"
read_time: "约 5 分钟"
math: false
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "网格背景上多个相互连接的几何簇与金色质心，通过纤细的对齐虚线建立跨簇映射"
description: "「外卖还没到」和「外卖少了一份」需要不同的处理。DeepAligned 在重新分组时匹配前后两轮的中心，让同一类请求保留原来的标签。"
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
    note: "问退款和问快递的说法很像，模型怎么把它们分开？"
  - title: "ADB"
    url: "/blog/adb-zh/"
    note: "银行助手什么时候该把问题转给人工客服？"
---

「外卖怎么还没到？」和「外卖到了，少了一碗汤」得分开处理。第一位顾客要查配送进度，第二位要处理漏送。

即使没人给这两种情况起名字，模型也可能把几百条消息分成两组。训练时，我们拿临时标签当作每条消息的答案。麻烦出在同一批消息分了两次。

- **第一轮**，A 组在等外卖，B 组收到了餐却少了东西。
- **第二轮**，A 组收到的餐少了东西，B 组在等外卖。

**两次都分对了，只是标签对调了。** 分类器刚学会看到「外卖怎么还没到」就选 A，下一轮照样选 A，却成了错题。

## 同一批消息，为什么要反复分组？

一开始，只有少量消息经过人工标注。语言模型 BERT 先从中学习，把处理方式相近的消息放到相近的位置。再用 k-means 算法围绕几个中心给所有消息分组。每组都会得到一个临时标签，也叫「伪标签」。模型学过这一轮的标签后，对消息的理解可能更准了，于是我们让它再分一次。

<figure class="blog-figure">
  <img width="2607" height="1611" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/example.webp' | relative_url }}" alt="一小批有标签的请求，以及一大批混有新旧意图的无标签请求。">
  <figcaption><strong>图 1</strong> · 无标签的请求里也有老需求。一看到空白标签就另开一组，会把原本属于同一类的请求拆散。</figcaption>
</figure>

k-means 返回各组的顺序是任意的。一种办法是每轮都把分类器最后一层清空，让它重新学习这次的标签。代价是这一层刚刚学会的「还没送到」和「送到了但少东西」之间的区别，也得重新学。

## 标签换了，怎么认出原来的那一组？

[DeepAligned](https://arxiv.org/pdf/2012.08987) 会记下每组消息的平均位置，也就是组中心。如果新 B 组的中心靠近旧 A 组的中心，就有理由认为它们都在问外卖什么时候到。这样一来，新 B 组就可以沿用原来的标签 A。

有时，两个新组都离同一个旧组最近。为了避免它们拿到相同的标签，我们把所有新旧中心一起配对，用匈牙利算法找出距离总和最小的一对一配法。

<figure class="blog-figure">
  <img width="2612" height="1393" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/architecture.webp' | relative_url }}" alt="训练过程中，模型匹配相邻两轮的 k-means 中心，继续沿用分类器。">
  <figcaption><strong>图 2</strong> · 上一轮的中心给新组提供了参照。即使 k-means 改变了分组顺序，分类器也能保留已经学到的规律。</figcaption>
</figure>

这样，「外卖怎么还没到？」两轮都对应 A。模型仍然可以把之前分错的消息移到别的组。

## 先学过人工标注的例子，对齐标签更有用

在 CLINC 上，先用人工标注的例子训练模型，再把每轮重置分类层改成匹配组中心，分对的比例从 **55.80% 升到 86.49%**。跳过最初这一步训练，同样的改动只让准确率从 **23.02% 升到 28.63%**。最初分组已经有一定依据时，保持标签稳定才特别有用。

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
  <img width="4958" height="908" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/clinc_curve.webp' | relative_url }}" alt="CLINC 中已知意图占比变化时的聚类表现。">
  <figcaption><strong>图 3</strong> · 随着已知意图占比提高，标注样本覆盖的意图种类也越来越多。</figcaption>
</figure>

## 组数能不能也让模型来估？

论文表 4 试了一个粗估办法。先多分一些组，再数数有多少组的规模达到平均值。实验中，初始组数取真实值的两倍。已知类别占 75% 时，CLINC 实际有 **150** 类，估出 **129** 类。BANKING 实际有 **77** 类，估出 **67** 类。

如果外卖系统一开始只分了一组，再怎么换标签，也分不开「还没送到」和「送到了但少东西」。实际检查时，我会留意反复出现的小组。哪怕只有几位顾客都说少了汤，也值得单独查一查。
