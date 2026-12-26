---
layout: post
featured: false
title: "电话里停了一下，语音助手该接话吗？"
seo_title: "全双工对话 · 语音助手什么时候该接话？"
last_modified_at: 2026-12-26 12:36:35 +0800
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
description: "全双工语音助手边说边听。来电者报订单号时要等，问退款进度时可以先应一声。线上实验里，用户听到第一声回应的时间从 1,400 毫秒缩短到 700 毫秒。"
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
  - q: "说「好的」时，退款已经查好了吗？"
    a: "这声「好的」只是让来电者知道助手在听，查询还在后面。对话研究中，这种不抢话的简短回应叫作「附和语」。"
  - q: "来电者还在说话，助手会抢话吗？"
    a: "来电者随时可以打断助手。按当时的客服规则，助手会等到对方停顿才回应。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh/
  note: "为什么让模型学会在录音里找出每个词，会帮助它判断说话意图？"
- title: SpokenWOZ
  url: /blog/spokenwoz-zh/
  note: "先说「7525」，又说「7524」。对方是在接着报号码，还是在更正？"
- title: OpenOmni
  url: /blog/openomni-zh/
  note: "语音助手怎么听懂问题、看图找答案，再把答案说出来？"
---

打电话给客服，你刚说「我的订单号是……」，停了 800 毫秒。正要报数字，语音助手插了一句「请问您的订单号是多少？」两个人的声音撞到了一起。

要是你说的是「能帮我查下退款吗？」，同样停了 800 毫秒，这次你已经在等它回答了。

**到底等多久再开口？** 只靠一条静音规则很难兼顾这两种情况。等得太短，容易打断对方。等得太久，对方又会怀疑电话那头还有没有人在听。

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img width="2552" height="293" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_1.webp' | relative_url }}" alt="单工单向广播">
    <img width="2553" height="370" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_2.webp' | relative_url }}" alt="半双工对讲机轮流发言">
    <img width="2556" height="423" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_3.webp' | relative_url }}" alt="全双工同时听与说">
  </div>
  <figcaption><strong>图 1</strong>　半双工系统轮流收发声音。全双工系统在回答的同时，也能听见来电者。</figcaption>
</figure>

全双工语音助手可以边说边听，哪怕两边同时开口，它也有机会听到用户报的号码。更理想的情况是，它能提前判断用户还有话要说，先等一等。

## 先应一声，什么时候再正式回答？

客服可以先说「好的」，再去查退款进度。于是我们把接话分成两个决定。现在能不能先应一声，让对方知道我们在听？对方说完了吗，可以把请求交给主对话系统了吗？

系统在静音 200 毫秒时，先根据刚才的措辞和语调做一次判断。到了 800 毫秒，它可能开始处理请求，也可能继续等，或者只说一句「您慢慢找」。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">电话现场</div>
      <div class="widget-title">查退款时可能遇到的四种情况</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">问退款进度</button>
      <button class="w-btn" type="button" data-w-tab="keep">准备报号码</button>
      <button class="w-btn" type="button" data-w-tab="hesitation">正在找订单</button>
      <button class="w-btn" type="button" data-w-tab="bargein">纠正订单</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>「能帮我查下退款吗？」问题已经说完整了。</p></div>
      <div class="w-box"><h4>助手</h4><p>静音 200 毫秒时，决定先说「好的」。到了 800 毫秒，把请求交给主对话系统。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>「我的订单号是……」数字还没开始报。</p></div>
      <div class="w-box"><h4>助手</h4><p>静音 200 毫秒和 800 毫秒时都先等。接下来听到的数字要和前半句连在一起。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitation">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>「稍等，我找一下订单。」</p></div>
      <div class="w-box"><h4>助手</h4><p>等到 800 毫秒，选一句「您慢慢找」这样的简短回应，接着等对方报号码。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>电话里</h4><p>助手正在读订单信息，来电者说「等一下，订单弄错了」。</p></div>
      <div class="w-box"><h4>助手</h4><p>马上停下来听对方更正。如果对方只说了声「嗯嗯」，就可以继续读。</p></div>
    </div>
  </div>
</div>

200 毫秒和 800 毫秒指的是系统做决定的时间。从做决定到来电者听见声音，中间还要处理请求、合成语音。按这次实验的规则，停顿达到 3 秒，系统就按用户已经说完来处理。

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img width="2569" height="264" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_2.webp' | relative_url }}" alt="倾听中的实时反馈语">
    <img width="2576" height="303" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_4.webp' | relative_url }}" alt="犹豫停顿时的耐心引导">
    <img width="2572" height="272" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_6.webp' | relative_url }}" alt="抗背景噪声的语义打断">
  </div>
  <figcaption><strong>图 2</strong>　助手可以应一声、等对方想好再说，也可以在对方插话时停下来听。</figcaption>
</figure>

## 助手正在说话，什么时候该停？

助手读订单时，来电者可能只是「嗯」一声表示在听，也可能急着说「等一下」。这两种声音都很短，处理方式却刚好相反。旁边的电视声也可能让系统误以为有人要插话。

我们把判断用户是否想打断单独做成分类任务。每当实时转写结果变化，模型就结合来电声音、当前文字、机器人上一句回答和打断发生的时机，重新判断。线上只有 CPU 可用，所以采用轻量编码器。训练时，把成对样本的特征和标签按比例混合，还让模型给未标注通话做预测，选出有把握的部分加入训练。

<figure class="blog-figure">
  <div class="figure-pair">
    <img width="2531" height="1531" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/barge-in-analysis.webp' | relative_url }}" alt="规则打断在真实电话中的误触发归因">
    <img width="2554" height="1350" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/model.webp' | relative_url }}" alt="多模态融合 + Mixup 数据增强 + 半监督学习架构">
  </div>
  <figcaption><strong>图 3</strong>　背景声和简短附和都可能被误判成打断。分类器结合声音、文字、时机和上一句回答来判断。</figcaption>
</figure>

选哪句简短回应又是另一道题。「好的」和「明白」可能都合适。我们允许一个问题对应多个可用回应，再把相似请求归为一组，估计各种回应在这类情境中出现的频率。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果</div>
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

判断一个人说完没有，只看文字比只听声音更準。「我的订单号是」这几个字就足以让人期待下文。判断对方想不想打断，结果反过来了，单用声音的 **F1 高出 28.59 分**。电话旁边开着的电视也可能触发误报，光看转写文字就难分辨了。

## 省下的 700 毫秒从哪里来？

论文表 5 的线上 A/B 实验中，**用户听到第一声回应的时间从 1,400 毫秒降到了 700 毫秒**。其中 600 毫秒来自更早的停顿判断，调用较小的决策模块省了 40 毫秒，合成短回应又省了 60 毫秒。

快了 700 毫秒的是那声「好的」。实验计时到用户听见第一声回应为止。至于多久能查到退款进度，还需要另外测。

上线后还有个意外。语音转写结果常比声音慢 300 到 600 毫秒。到了必须决定是否接话的那一刻，模型在训练时一直能读到的几个字，线上可能还没到。我们在离线训练时也模拟了这种错位。如果重做实验，我会在首声延迟旁边再记一项，究竟有多少人被迫把订单号报了第二遍。能听清后半句，早应那一声才有价值。

完整实验与工程细节请查阅[论文原文（arXiv:2205.15060）](https://arxiv.org/abs/2205.15060)或 [ACM KDD 2022 论文集](https://doi.org/10.1145/3534678.3539209)。
