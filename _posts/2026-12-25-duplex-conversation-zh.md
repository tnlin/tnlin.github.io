---
layout: post
featured: false
category_key: speech
category_label: "语音与多模态"
title: "全双工对话中的停顿，什么时候该接话？"
seo_title: "Duplex Conversation（KDD 2022）：面向类人交互的全双工口语对话系统"
subtitle: "电话那头安静了 800 毫秒。一个人在等答复，另一个人还在找订单号，语音助手怎么分辨？"
card_summary: "电话那头安静了 800 毫秒。一个人在等答复，另一个人还在找订单号，语音助手怎么分辨？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2022-08-14 08:55:00 +0800
permalink: /blog/duplex-conversation-zh/
redirect_from:
  - /blog/full-duplex-spoken-dialogue-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "KDD 2022"
read_time: "约 6 分钟"
math: false
cover: /images/blog/duplex/cover.jpg
cover_alt: "双通道重叠语音波形，示意全双工同时听与说"
description: "Duplex Conversation 用语音和文字判断何时接话、何时继续听、何时让出话轮。线上延迟从 1,400 毫秒降到 700 毫秒，究竟快在哪？"
keywords: ["Duplex Conversation", "全双工口语对话", "轮次控制", "打断检测", "Barge-in", "Backchannel", "KDD 2022", "林廷恩"]
tags: ["口语对话", "全双工", "轮次控制", "打断检测"]
publication: duplex-conversation
translations:
  - label: "English"
    lang: "en"
    url: "/blog/duplex-conversation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/duplex-conversation/"
  - lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
  - lang: "x-default"
    url: "/blog/duplex-conversation/"
faqs:
  - q: "什么是附和语？"
    a: "指听者用「嗯」「好的」等简短回应表示自己在听，同时让对方继续说下去。"
  - q: "机器人会主动打断客户吗？"
    a: "当时的客服策略允许来电者打断机器人。来电者还在讲话时，机器人不会主动抢过话来。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh/
  note: 一句话里提到堵车，听起来像在抱怨。模型怎么知道，说话的人其实是想说自己要走了？
- title: SpokenWOZ
  url: /blog/spokenwoz-zh/
  note: 电话里同一个「五」出现了两次。什么时候该记两遍，什么时候第二遍只是确认？
- title: OpenOmni
  url: /blog/openomni-zh/
  note: 看图问答练习里的问题都是文字。到了机场，旅客开口问登机口在哪，模型还能看懂同一块屏幕吗？
---

「能帮我查一下退款进度吗？」

「我的订单号是……」

「等一下，单子刚刚还在这儿……」

三位来电者都停了整整 800 毫秒。计时器看到的是同一件事。客服听到的却分别是一个请求、半句话，还有一个人正在翻口袋找东西。

想让电话机器人显得快一点，最简单的办法是缩短静音门槛。可门槛一降，用户报订单号时，最后两位就容易被盖过去。**机器人越急着回答，用户越难把问题说完。**

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/example_1.png' | relative_url }}" alt="单工单向广播">
    <img src="{{ '/images/blog/duplex/example_2.png' | relative_url }}" alt="半双工对讲机轮流发言">
    <img src="{{ '/images/blog/duplex/example_3.png' | relative_url }}" alt="全双工同时听与说">
  </div>
  <figcaption><strong>图 1</strong>　顺着箭头看。到了最后一种通话方式，系统即使还在播放自己的声音，也能听见来电者。</figcaption>
</figure>

全双工让电话两端可以同时收发声音。线路允许两个人同时说话，可谁该先开口、谁该停下来听，仍然得有人判断。

## 停顿里藏着两个决定

我们把「让对方知道我在听」和「接过话来」拆开了。一声「嗯」能让对方知道电话还通着。开始正式回答，就意味着系统已经认定自己听懂了请求。

当时上线的策略会在静音 200 毫秒时做第一次判断。到 800 毫秒，助手可以开始回答、继续听，或者先安抚对方。回想开头那三通电话，换成你会怎么选？

在下方依次切换前三种情况，再试试最后的「打断」。这次轮到机器人说话，同样一声「嗯」，又有了不同的作用。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">电话现场</div>
      <div class="widget-title">下一秒，助手该怎么做？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">说完了</button>
      <button class="w-btn" type="button" data-w-tab="keep">还没说完</button>
      <button class="w-btn" type="button" data-w-tab="hesitation">正在找单子</button>
      <button class="w-btn" type="button" data-w-tab="bargein">打断</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>「能帮我查一下退款进度吗？」请求已经说完整了。</p></div>
      <div class="w-box"><h4>助手</h4><p>停顿 200 毫秒后，可以先应一声「好的」。到 800 毫秒，再把问题交给主对话系统。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>「我的订单号是……」用户说要报号码，可一位数字都还没说。</p></div>
      <div class="w-box"><h4>助手</h4><p>200 毫秒和 800 毫秒时都安静等候。把对方接下来报的数字和前半句接在一起。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitation">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>「等一下，单子刚刚还在这儿……」对方需要时间，也许还担心电话已经断了。</p></div>
      <div class="w-box"><h4>助手</h4><p>等到 800 毫秒，说一句「您慢慢找」，继续等对方报订单号。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>这次是机器人在说话。「嗯嗯」和「等一下，订单弄错了」都会打破安静，但只有后一句是在要求接话。</p></div>
      <div class="w-box"><h4>助手</h4><p>听到附和就继续说。听到对方要纠正订单，就停下播报，听他说完。</p></div>
    </div>
  </div>
</div>

这些时间是当时客服场景下的策略。等待设了 3 秒的上限。如果来电者正用不熟悉的外语念一长串账号，这套策略很可能就该重新调了。

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/ability_2.png' | relative_url }}" alt="倾听中的实时反馈语">
    <img src="{{ '/images/blog/duplex/ability_4.png' | relative_url }}" alt="犹豫停顿时的耐心引导">
    <img src="{{ '/images/blog/duplex/ability_6.png' | relative_url }}" alt="抗背景噪声的语义打断">
  </div>
  <figcaption><strong>图 2</strong>　看看短短应一声和正式回答分别在什么时候出现。只有后者需要确认对方说完了。</figcaption>
</figure>

## 电话里又有了声音

机器人开始介绍退款流程，用户突然说「等一下，订单弄错了」，这时应该停下来。可要是用户只说了声「嗯嗯」，或者旁边的电视响了，机器人突然停下同样让人困惑。

我们把判断用户是否想打断单独做成分类任务。每当实时转写结果变化，模型就结合来电声音、当前文字、机器人上一句回答和打断发生的时机，重新判断。线上只有 CPU 可用，所以采用轻量编码器。训练时，把成对样本的特征和标签按比例混合，还让模型给未标注通话做预测，选出有把握的部分加入训练。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="规则打断在真实电话中的误触发归因">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="多模态融合 + Mixup 数据增强 + 半监督学习架构">
  </div>
  <figcaption><strong>图 3</strong>　把引起误打断的原因和模型能看到的输入对照起来。光看一行转写文字，很难判断声音是不是来自背景。</figcaption>
</figure>

选哪句简短回应又是另一道题。「好的」和「明白」可能都合适。我们允许一个问题对应多个可用回应，再把相似请求归为一组，估计各种回应在这类情境中出现的频率。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">读实验结果</div>
      <div class="widget-title">哪种线索最有用？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="usd">说话状态</button>
      <button class="w-btn" type="button" data-w-tab="bi">打断</button>
      <button class="w-btn" type="button" data-w-tab="bc">简短回应</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="usd">
    <p>三种说话状态的宏平均 F1（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>文字</span><strong>62.31</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.31%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>声音</span><strong>58.14</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:58.14%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>声音与文字</span><strong>77.06</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:77.06%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>完整系统</span><strong>85.08</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:85.08%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="bi">
    <p>识别打断的宏平均 F1（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>文字</span><strong>47.73</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.73%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>声音</span><strong>76.32</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:76.32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>声音与文字</span><strong>78.52</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:78.52%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>完整系统</span><strong>88.67</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:88.67%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="bc">
    <p>人工判定为合适的回应比例（表 4）。</p>
    <div class="bar-row"><div class="bar-meta"><span>按权重随机选择</span><strong>77.6%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:77.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>单标签</span><strong>84.3%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:84.30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>多标签</span><strong>90.1%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:90.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>多标签加软标签</span><strong>91.2%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:91.20%"></div></div></div>
  </div>
</div>

注意前两个任务里排名的反转。判断对方有没有说完，只看文字比只听声音好。判断对方是不是想打断，只听声音却比只看文字高了 **28.59 个 F1 点**。看到「我的订单号是」这几个字，就很容易猜到后面还有话。可要判断机器人说话时突然冒出来的声音是不是有人想插话，得先听听那声音像不像有人在对着电话说话。

## 省下的 700 毫秒从哪里来？

论文表 5 的线上 A/B 实验中，**用户听到第一声回应的时间从 1,400 毫秒降到了 700 毫秒**。其中 600 毫秒来自更早的停顿判断，调用较小的决策模块省了 40 毫秒，合成短回应又省了 60 毫秒。

用户更早听到了「好的」。至于退款查得有多快，那是另一件事。

上线后还有个意外。语音转写结果常比声音慢 300 到 600 毫秒。到了必须决定是否接话的那一刻，模型在训练时一直能读到的几个字，线上可能还没到。我们在离线训练时也模拟了这种错位。如果重做实验，我会在首声延迟旁边再记一项，究竟有多少人被迫把订单号报了第二遍。能听清后半句，早应那一声才有价值。

完整实验与工程细节请查阅[论文原文（arXiv:2205.15060）](https://arxiv.org/abs/2205.15060)或 [ACM KDD 2022 论文集](https://doi.org/10.1145/3534678.3539209)。
