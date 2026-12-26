---
layout: post
featured: true
title: "OpenOmni 怎样听懂提问、看图作答？"
seo_title: "OpenOmni · 用文字连接语音和图像"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2025-12-01 08:55:00 +0800
permalink: /blog/openomni-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "NeurIPS 2025"
read_time: "约 7 分钟"
math: false
cover: /images/blog/openomni/cover.jpg
cover_alt: "声波和相机光圈的图案在玻璃棱镜中交汇。"
description: "OpenOmni 用录音和逐字稿学习听懂提问，用图片和文字问答学习看图。拍下菜单，直接开口问哪道素菜最便宜，模型能把两种能力合起来吗？"
keywords: ["OpenOmni", "全模态大模型", "零样本对齐", "情感语音合成", "CTC-DPO", "OmniBench", "NeurIPS 2025", "林廷恩"]
tags: ["全模态大模型", "情感语音", "零样本对齐", "NeurIPS 2025"]
publication: openomni
translations:
  - label: "English"
    lang: "en"
    url: "/blog/openomni/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/openomni-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/openomni-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/openomni/"
  - lang: "zh-Hans"
    url: "/blog/openomni-zh/"
  - lang: "zh-Hant"
    url: "/blog/openomni-zh-tw/"
  - lang: "x-default"
    url: "/blog/openomni/"
faqs:
  - q: "为什么论文里说的是「近零样本」？"
    a: "模型练过语音转写和看图回答文字问题。训练时很少遇到的，是听到口头提问、同时看图找答案这种组合。"
  - q: "语音的情绪准确率是谁评的？"
    a: "EO2S-9K 实验用 Emotion2Vec 判断合成语音的情绪，再看它和指定情绪是否一致。听众更喜欢哪一种读法，还要另外请人试听。"
related_links:
- title: OmniCharacter
  url: /blog/omnicharacter-zh/
  note: "听说宝宝刚睡着，角色会小声说「生日快乐」吗？"
- title: MMEvol
  url: /blog/mmevol-zh/
  note: "图片不变，怎么设计更有挑战性的问题来训练 OpenOmni？"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh/
  note: "电话里，助手什么时候该先应一声「好的」？"
---

带文字说明的图片很多，配有逐字稿的录音也不少。但很难同时找到**一张图、一段针对这张图的提问录音，还有问题的答案**。

训练 **OpenOmni** 时，我们想知道，听懂问题和看图作答能不能分开教？

比如你拍下这张菜单，开口问：「哪道素菜最便宜？」

| 菜名 | 价格 | 素菜 |
|---|---:|---|
| 鸡汤 | 6 元 | 否 |
| 凉拌黄瓜 | 8 元 | 是 |
| 红烧豆腐 | 10 元 | 是 |

只看价格，最便宜的是鸡汤。听清了「素菜」这个条件，就只剩两道可选。再对照菜单上的价格，答案是 **8 元的凉拌黄瓜**。

## 两种训练都用得到文字

第一种训练给模型听录音，让它写下听到的词。录音里有人说过「素菜」就有用，哪怕说话的人从没见过这张菜单。

第二种训练给模型看图，问题用**文字**写。它可以练习从菜单上找出素菜、比较价格，整个过程都用不着录音。

两种训练用的是同一个语言模型。如果它听到「素菜」和读到「素菜」时都能理解这个条件，我们就有机会把文字问题直接换成口头提问。

<figure class="blog-figure">
  <img width="2516" height="711" loading="lazy" decoding="async" src="{{ '/images/blog/openomni/overview.webp' | relative_url }}" alt="OpenOmni 核心设计总览：文本枢纽渐进式对齐、文本与语音并行生成以及直接情感语音偏好优化">
  <figcaption><strong>图 1</strong>　图 (a) 中，语音和图片在训练时分别与文字配对。测试时，模型要同时听问题、看图片。</figcaption>
</figure>

训练语音模块时，我们先固定 Qwen2.5-7B-Instruct 的参数。语音模块负责把 Whisper 提取的声音特征转换成语言模型能用来写出逐字稿的表示。

接入视觉编码器时，同样先固定语言模型，只训练负责转换图像特征的投影层。等到训练看图问答时，再一起调整语言模型的参数。这一步用到了 MMEvol 和 O2S-300K 的样本。

<figure class="blog-figure">
  <img width="2533" height="790" loading="lazy" decoding="async" src="{{ '/images/blog/openomni/framework.webp' | relative_url }}" alt="OpenOmni 三阶段渐进式训练流程：语音-文本对齐、图像-文本对齐与文本引导语音生成">
  <figcaption><strong>图 2</strong>　同一个语言模型先学转写，再学看图回答文字问题。最后，语音解码器学着把答案说出来。</figcaption>
</figure>

测试时，模型直接接收语音特征，不用等另一个系统先把问题转成文字。两件事都练过，合在一起做的机会却很少，所以论文把这种迁移称为「近零样本」。

## 怎样把答案说出来？

写出「凉拌黄瓜」只要四个字。念出这四个字，却要生成一长串很短的声音片段。语速变了，整句话的时长也会跟着变。

我们用一个 0.5B 的语音解码器来预测这串语音单元。它通过交叉注意力同时读取两种信息。回答的文字告诉它要念哪些字，大模型的隐藏状态里还保留着前面的对话。

<figure class="blog-figure">
  <img width="2502" height="1576" loading="lazy" decoding="async" src="{{ '/images/blog/openomni/decoder.webp' | relative_url }}" alt="OpenOmni 语音解码器内部结构：文本引导模块 TGM、四专家门控 MoE、上采样与多层 Transformer 配合 CTC 损失">
  <figcaption><strong>图 3</strong>　语音解码器同时参考回答和前面的对话，预测接下来要发哪些音、各持续多久。</figcaption>
</figure>

为了并行生成许多单元，我们采用**连接时序分类（CTC）**。举个最小的例子。假设目标只有 A、B 两个语音单元，用下划线表示空白。

- 生成 `A A B`，合并连续重复的单元，得到 `A B`。
- 生成 `A _ B`，去掉空白，得到的也是 `A B`。

训练时，把这两条以及其他所有能得到正确答案的路径概率加起来。这样，哪怕两个单元的分界稍有不同，只要顺序和内容对了，模型就能学到东西。

怎样衡量它到底把字念对了没有？一个办法是把它说的话再交给语音识别系统，看看转写结果与原文相差多少。论文表 6 固定解码器为两层，把单个前馈专家换成四个可按输入选择的专家后，LibriSpeech test-clean 的词错误率从 87.8 降到 4.2。固定层数，能帮我们分清收益来自专家数量的变化，还是单纯把模型加深。

在非自回归模式下，OpenOmni 用不到 1 秒就能合成长达 30 秒的语音。这个数字只计算合成时间。实际对话里，模型还要先听懂问题、想出答案。

## 同一句回答的两种读法

同一条回答，我们合成两个版本，一版带目标情绪，一版语气中性。固定大模型，用直接偏好优化（DPO）让语音解码器相对参考模型更偏爱前一种读法。即使两版长度不同，CTC 也能给出各自整段语音的概率，方便比较。

这部分实验单独评分。OmniBench 看的是模型能不能结合图像、声音和文字答对题。EO2S-9K 看的是情绪分类器能不能从合成语音中认出指定的情绪。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果</div>
      <div class="widget-title">看图、听写、说话，各做得怎么样？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="omni">OmniBench</button>
      <button class="w-btn" type="button" data-w-tab="emo">语气</button>
      <button class="w-btn" type="button" data-w-tab="vlm">视觉</button>
      <button class="w-btn" type="button" data-w-tab="speech">转写</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="omni">
    <p>图像、声音与文字综合问答总分，越高越好（表 1）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni 7B</span><strong>37.40</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:37.40%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5 7B</span><strong>33.48</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:33.48%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA 7×8B</span><strong>33.45</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:33.45%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Baichuan-Omni 7B</span><strong>33.25</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:33.25%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="emo">
    <p>EO2S-9K 测试集上，由 Emotion2Vec 判断的情绪准确率（表 4）。</p>
    <div class="bar-row"><div class="bar-meta"><span>中文 · DPO</span><strong>70.4%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:70.40%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>中文 · 基线</span><strong>57.9%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:57.90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>英文 · DPO</span><strong>65.4%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:65.40%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>英文 · 基线</span><strong>62.6%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.60%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="vlm">
    <p>MMBench 英文版文字提问得分（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni</span><strong>76.2</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:76.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol</span><strong>74.6</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:74.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA</span><strong>74.7</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:74.70%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="speech">
    <p>LibriSpeech test-clean 语音识别词错误率，越低越好（表 3）。刻度范围为 0 至 10%。</p>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni</span><strong>3.1%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:31.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5</span><strong>3.4%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:34.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EMOVA</span><strong>4.0%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:40.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA</span><strong>8.1%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:81.00%"></div></div></div>
  </div>
</div>

在 OmniBench 的 1,142 道题上，OpenOmni 得到 **37.40** 分，VITA 得到 **33.45** 分。分开训练的能力确实能迁移到需要同时理解图像、声音和文字的任务。两套系统在架构和训练数据上也有差异，分数差距不能全归功于对齐方法。

语气实验可以比较同一个模型训练前后的表现。中文测试集上的准确率提高了 12.5 个百分点，英文提高了 2.8 个百分点。即使训练之后，英文里要表现「惊讶」的样本也只有 13.9% 被分类器认出来。换成真人来听，结果还可能不同。

菜单的例子还可以用来做个小测试。图片不变，把问题改成「哪道菜最便宜？」，答案应该变成鸡汤。再放回原来的提问录音，只把菜单上的豆腐改成 7 元，答案就该变成豆腐。前一次改动能检查模型有没有听清要求，后一次能检查它有没有看价格。

欢迎阅读 NeurIPS 2025 完整论文 [arXiv:2501.04561](https://arxiv.org/abs/2501.04561)，查看开源代码 [GitHub](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni)，或前往 [Hugging Face](https://huggingface.co/Tongyi-ConvAI/OpenOmni) 获取模型与数据。
