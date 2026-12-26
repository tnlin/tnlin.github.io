---
layout: post
featured: false
category_key: editing
category_label: "演化与编辑"
title: "用户改了主意，大模型跟上了吗？逐句自解释实验"
seo_title: "用户改了主意，大模型跟上了吗？逐句自解释实验"
subtitle: "旅客先说 13:15，又改成 13:45。明明两次都在说出发时间，模型怎么填到了到达时间那一栏？"
card_summary: "旅客先说 13:15，又改成 13:45。明明两次都在说出发时间，模型怎么填到了到达时间那一栏？"
date: 2024-05-20 08:55:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/self-explanation-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "LREC-COLING 2024"
read_time: "约 5 分钟"
math: false
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "蜿蜒蓝色丝带穿过两枚半透明玻璃棱镜，在蓝图网格上聚焦投射为棱角分明的陶红八面体"
description: "逐句自解释提示在 MultiWOZ 对话状态跟踪实验中把 ChatGPT 的联合目标准确率从 35.93% 提升到 44.44%。从一次改动出发时间的订票请求，看它怎样处理信息更新。"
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
  - q: "怎样才算整轮答对？"
    a: "联合目标准确率要求该轮所有应填的内容都匹配。目的地和日期都答对，只要时间填错了位置，这一轮就不算正确。"
  - q: "要先写几条解释给模型看吗？"
    a: "零样本设置下，只给任务和指令，不提供示范。模型逐句解释仍会多生成一些文字。实际使用时，值得把等待时间、费用和任务准确率一起测。"
related_links:
  - title: "Dial-START"
    url: "/blog/dial-start-zh/"
    note: "判断一段对话什么时候换了任务。"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh/"
    note: "看看订票改到电话里之后，还会遇到什么困难。"
---

旅客想买一张从剑桥出发的火车票，要求 13:15 之后走。客服介绍了班次。旅客接着说，想在周四去伯明翰新街站，**13:45 之后出发**。

订票单上应该保留几个时间条件？

一个。旅客把最早出发时间往后推了半小时。可在[这篇 LREC-COLING 论文](https://aclanthology.org/2024.lrec-main.1269.pdf)的例子里，模型认认真真地把两个时间都记了下来。出发栏里还留着 13:15，到达栏里又多了个 13:45。每个数字都能在原话里找到，订票单还是填错了。

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-explanation/example.png' | relative_url }}" alt="火车订票示例中，旅客把最早可以出发的时间往后推了。">
  <figcaption><strong>图 1</strong> · 上面的答案把 13:45 写进到达栏。下面的答案把出发栏里的 13:15 换成了 13:45。旅客从头到尾都没指定到达时间。</figcaption>
</figure>

如果只检查「有没有找到原文里的时间」，这份答案很可能蒙混过关。**模型找到了两个时间，却没读懂后一个时间替换了前一个。** 这个区别让我们想到，可以换个方式让它读对话。

## 给模型一道更具体的阅读题

读这段对话时，我们其实知道每句话在做什么。旅客先提要求，客服介绍班次，旅客再**修改**要求。「修改」这个动作，决定了旧时间该怎么处理。

逐句自解释的做法是，请语言模型先说明每句话在对话里起什么作用，再回答问题。拿订票来试，可以把提示词改写成这样。

> 每一轮用一句话说明，说话人补充、确认或修改了什么。然后填写当前有效的订票信息。没有提到的栏目留空。

客服说的班次，是可以买到哪些票。旅客后来补的时间，是对原来出发条件的更新。分清这两件事，就有了替换旧值、留空到达栏的依据。

## 只要多读一步，都有效吗？

我们在 MultiWOZ 2.1 上试了几种做法。直接让模型作答，整张表都填对的比例是 **35.93%**。提示模型先理解对话，结果是 **36.52%**。让它先做摘要，升到 **40.98%**。逐句解释，达到 **44.44%**。这些数字来自正式发表版的表 4。摘要能缩短一段订票对话，也可能顺手把旅客改主意的那个瞬间一起省掉了。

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
<p>第一列检查完整对话状态。STARv2 要求预测下一步操作，使用加权 F1。</p>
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
<p>在 MuTual 的回复选择任务上，给四个示范略胜一筹。换到 MELD 的情绪识别，结果反过来了。</p>
</div>
</div>

## 什么时候多解释反而吃亏？

有两个理由值得自己再测一次。第一，在 MuTual 的回复选择任务上，Llama 2-70B-Chat 加上逐句解释之后，准确率从 **56.09% 降到了 45.26%**。第二，我们当时用 ChatGPT 做实验，直接回答时温度设为 0，逐句自解释时设为 1，让模型有更多不同的表达选择。提示词和采样设置一起变了，所以不能把全部差距归功于措辞。

如果要开发订票助手，旅客临时改主意的场景值得优先测试这种提示。也要留意，即使分数提高了，模型在 MultiWOZ 上整张表都填对的比例仍不到一半。真要出票，最后还得核对一遍。

再做一次测试，我会固定解码设置，只改旅客最后一句话。先说「13:45 之后**出发**」，再试「13:45 之前**到达**」。前一种情况应该替换旧的出发时间，后一种情况应该保留原有条件，另加一个到达期限。这点微小的改动，就能检验模型是否分得清「修改要求」和「新增要求」。
