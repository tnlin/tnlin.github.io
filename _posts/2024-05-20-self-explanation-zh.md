---
layout: post
featured: false
title: "旅客改了出发时间，ChatGPT 为什么填错了栏？"
seo_title: "旅客改了出发时间，ChatGPT 为什么填错了栏？"
date: 2024-05-20 08:55:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/self-explanation-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "LREC-COLING 2024"
read_time: "约 5 分钟"
math: false
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "蜿蜒蓝色丝带穿过两枚半透明玻璃棱镜，在蓝图网格上聚焦投射为棱角分明的陶红八面体"
description: "旅客想晚半小时走，ChatGPT 却把新时间填进到达栏。我们在 MultiWOZ 上测试逐句自解释，看它能否帮助模型跟上用户的修改。"
keywords: ["Self-Explanation Prompting", "自解释提示", "对话理解", "任务型对话", "MultiWOZ", "STARv2", "零样本提示", "思维链", "LREC-COLING 2024", "林廷恩"]
tags: ["提示工程", "对话理解", "任务型对话", "LREC-COLING 2024"]
publication: self-explanation
translations:
  - label: "English"
    lang: "en"
    url: "/blog/self-explanation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/self-explanation/"
  - lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
  - lang: "x-default"
    url: "/blog/self-explanation/"
faqs:
  - q: "44.44% 是订票成功率吗？"
    a: "不是。我们每轮对话都核对一次记录。订一张票可能要说好几轮，这个实验也不涉及实际出票。"
  - q: "要先写几条解释给模型看吗？"
    a: "零样本设置下，只给任务和指令就可以。逐句解释会让模型多生成一些文字，可能增加费用，也让用户等得更久。"
related_links:
  - title: "Dial-START"
    url: "/blog/dial-start-zh/"
    note: "旅客从查火车转到找酒店，话题是从哪一句开始换的？"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh/"
    note: "听电话订票，怎样分清重复确认和新的要求？"
---

旅客想晚半小时出发。订票助手却把新时间填进了到达栏。

这是[我们在 LREC-COLING 论文](https://aclanthology.org/2024.lrec-main.1269.pdf)里用过的例子。旅客先说想坐下午 1 点 15 分以后出发的火车。听完班次后，又说想改成 **1 点 45 分以后出发**。

- **模型填的**　下午 1 点 15 分以后出发，1 点 45 分以后到达。
- **旅客要的**　下午 1 点 45 分以后出发，没指定到达时间。

<figure class="blog-figure">
  <img width="2555" height="1347" loading="lazy" decoding="async" src="{{ '/images/blog/self-explanation/example.webp' | relative_url }}" alt="火车订票示例中，旅客把最早可以出发的时间往后推了。">
  <figcaption><strong>图 1</strong> · 上面的答案保留了两个时间。下面的答案把出发时间改为 13:45 之后，到达栏留空。</figcaption>
</figure>

两个时间都能在对话里找到。模型漏掉的是，旅客后来报的时间**取代了**先前那个时间。

## 先说清楚每句话改了什么

我们在填表前多加了一步，请 ChatGPT 先逐句说明对话里发生了什么。这个做法叫作「逐句自解释」。

用在订票助手上，可以把提示词写成这样。

> 逐句说明说话人补充、确认或修改了什么。按旅客现在的要求填写订票单，没有指定的项目留空。

客服报出几个班次，只是告诉旅客有哪些车可选。旅客最后一句才修改了要求。这就解释了为什么只需要改出发时间那一栏。

## 整张表都填对的有多少？

在 MultiWOZ 2.1 上，我们每轮对话后都核对一次记录。**所有栏目都填对才算这一轮答对**，该空着的也得空着。这个比例叫作联合目标准确率（JGA）。

直接让 ChatGPT 作答，答对的轮次占 **35.93%**。让它先逐句解释，这个比例是 **44.44%**。论文表 4 里还有另外两种提示，先理解对话得 **36.52%**，先做摘要得 **40.98%**。摘要可能记住了两个时间，却省略了后一个要取代前一个。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">ChatGPT 的六项对话测试</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="core">订票与下一步操作</button>
<button type="button" class="w-btn" data-w-tab="dst">更多状态跟踪任务</button>
<button type="button" class="w-btn" data-w-tab="erc">情绪与回复选择</button>
</div>
</div>
<div class="w-panel active" data-w-panel="core">
<div class="table-wrap"><table aria-label="订票与下一步操作"><thead><tr><th scope="col">提示方式</th><th scope="col">MultiWOZ · JGA</th><th scope="col">STARv2 · F1</th></tr></thead><tbody>
<tr><th scope="row">直接回答</th><td>35.93</td><td>51.88</td></tr>
<tr><th scope="row">零样本思维链</th><td>27.45</td><td>51.85</td></tr>
<tr><th scope="row">给四个示范</th><td>40.38</td><td>52.39</td></tr>
<tr class="highlight-row"><th scope="row">逐句自解释</th><td>44.44</td><td>63.66</td></tr>
</tbody></table></div>
<p>MultiWOZ 检查整张表有没有填对。STARv2 要求预测助手下一步该做什么，比如追问缺少的日期，按加权 F1 评分。</p>
</div>
<div class="w-panel" data-w-panel="dst">
<div class="table-wrap"><table aria-label="更多状态跟踪任务"><thead><tr><th scope="col">提示方式</th><th scope="col">SGD · JGA</th><th scope="col">SpokenWOZ · JGA</th></tr></thead><tbody>
<tr><th scope="row">直接回答</th><td>18.96</td><td>13.75</td></tr>
<tr><th scope="row">零样本思维链</th><td>19.69</td><td>13.26</td></tr>
<tr><th scope="row">给四个示范</th><td>17.34</td><td>14.13</td></tr>
<tr class="highlight-row"><th scope="row">逐句自解释</th><td>21.81</td><td>14.89</td></tr>
</tbody></table></div>
<p>在 SpokenWOZ 上，逐句自解释与直接回答的差距只有 1.14 个百分点。</p>
</div>
<div class="w-panel" data-w-panel="erc">
<div class="table-wrap"><table aria-label="情绪与回复选择"><thead><tr><th scope="col">准确率</th><th scope="col">MELD</th><th scope="col">MuTual</th></tr></thead><tbody>
<tr><th scope="row">直接回答</th><td>59.14</td><td>68.97</td></tr>
<tr><th scope="row">零样本思维链</th><td>61.48</td><td>70.61</td></tr>
<tr><th scope="row">给四个示范</th><td>55.09</td><td>72.51</td></tr>
<tr class="highlight-row"><th scope="row">逐句自解释</th><td>61.71</td><td>71.58</td></tr>
</tbody></table></div>
<p>在 MuTual 的回复选择任务上，给四个示范比逐句解释略胜一筹。换到 MELD 的情绪识别任务，逐句解释得分更高。</p>
</div>
</div>

## 换个模型，结果也会变

在 MuTual 的回复选择任务上，让 Llama 2-70B-Chat 逐句解释，准确率反而从 **56.09% 降到了 45.26%**。ChatGPT 的结果也有一处需要说明。直接回答时温度设为 0，逐句解释时设为 1，以便生成更多样的解释。提示词和采样设置一起变了，所以不能把全部差距归功于措辞。

即使是这几种方法里表现最好的一种，在 MultiWOZ 上仍有一半以上的轮次至少填错一栏。真正出票之前，我还是会让旅客核对一遍。

如果再做一次对照实验，我会固定模型设置，只换旅客最后一句话。「我想晚半小时走」要改掉原来的出发时间。「另外，我得在傍晚六点前到」则要保留出发时间，加上一条到达要求。助手得分清楚，哪次是改主意，哪次是加条件。
