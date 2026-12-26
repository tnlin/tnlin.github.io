---
layout: post
featured: true
title: "OpenOmni 如何借助文字听懂提问、看图作答"
seo_title: "OpenOmni · 如何借助文字对齐语音和视觉"
last_modified_at: 2026-12-26 12:10:40 +0800
date: 2025-12-01 08:55:00 +0800
permalink: /blog/openomni-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "NeurIPS 2025"
read_time: "约 7 分钟"
math: false
cover: /images/blog/openomni/cover.jpg
cover_alt: "声波和相机光圈的图案在玻璃棱镜中交汇。"
description: "OpenOmni 如何借助文字，让模型听懂针对图片的口头提问？从两阶段对齐讲到流式语音合成，读懂 OmniBench 与双语情绪实验。"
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
  - q: "为什么叫「近零样本」？"
    a: "模型练习过转写录音，也练习过看图回答文字问题。新考验是把这两种能力合起来，听着问题看图作答。"
  - q: "谁来判断语气对不对？"
    a: "我们用 Emotion2Vec 识别合成语音的情绪，和目标标签一致就计为正确。听众更喜欢哪个版本，还要另做试听实验。"
related_links:
- title: OmniCharacter
  url: /blog/omnicharacter-zh/
  note: "同一个角色，怎样用同一句台词演出不耐烦和如释重负？"
- title: MMEvol
  url: /blog/mmevol-zh/
  note: "OpenOmni 用到的部分看图问答样本是怎么来的？题目变难时，怎样发现新引入的错误？"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh/
  note: "除了语音合成速度，接话时机也决定了来电者要等多久。"
---

候机大厅的屏幕上，相邻两行分别写着 **CA123 · B12** 和 **CA132 · B21**。旅客举起手机问：「一三二次航班，从哪个登机口走？」

假如助手用特别让人安心的声音说「B 十二」，旅客还是会走错。

助手得把听到的航班号和屏幕上的 **B21** 对上，还得让旅客在嘈杂的候机大厅里听清「B 二十一」。

训练 **OpenOmni** 时，我们遇到一个现实问题。带逐字稿的录音好找，有文字说明的图片也好找，但很少有人恰好录下了自己对着这些图片提问的声音。能不能用已有的两种成对数据教会模型？

## 为什么文字能把语音和图片连起来？

最直接的训练样本要同时有屏幕照片、提问录音和正确答案。为了覆盖不同口音，同一个问题得录很多遍。换一块屏幕，又得从头来。

把练习拆开试试。一段普通录音配上逐字稿，能教会模型「一三二」听起来是什么样。一张照片配上**文字提问**，能教会模型先找到航班号，再读出同一行的登机口。两份练习用的是同一个语言模型。对齐做得好，对着麦克风说「一三二」和在对话框里输入「132」，就应该让它找到同一行。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/overview.png' | relative_url }}" alt="OpenOmni 核心设计总览：文本枢纽渐进式对齐、文本与语音并行生成以及直接情感语音偏好优化">
  <figcaption><strong>图 1</strong>　图 (a) 中，语音和图片在训练时分别与文字配对。测试时，模型要同时听问题、看图片。</figcaption>
</figure>

就算语音识别系统一字不差地写下「从哪个登机口走」，旅客也还在等答案。关键在于，让能读懂屏幕的模型也听得懂这句话。

第一步，固定 Qwen2.5-7B-Instruct，训练语音输入模块，让模型根据 Whisper 提取的特征预测逐字稿。第二步，把视觉编码器接入同一个语言模型。先固定语言模型训练视觉投影层，再让语言模型参与视觉指令微调。这一阶段用到了 MMEvol 和 O2S-300K 的样本。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/framework.png' | relative_url }}" alt="OpenOmni 三阶段渐进式训练流程：语音-文本对齐、图像-文本对齐与文本引导语音生成">
  <figcaption><strong>图 2</strong>　同一个语言模型先学转写，再学看图回答文字问题。最后，语音解码器学着把答案说出来。</figcaption>
</figure>

到了测试时，我们把文字问题换成录音。**两种能力分开练过，合起来还能用吗？** 这就是论文里「近零样本」迁移要检验的事。模型能直接读取语音特征，回答时不用等另一个系统先把录音转成文字。

## 答对了，该用什么口气说？

旅客补了一句：「我还以为赶不上了！」同一句「您走对了」，听起来可以像例行广播，也可以带着安慰。语音合成器要是只拿到这四个字，很难知道该选哪种语气。

我们让一个较小的 0.5B 语音解码器同时看到回答的文字特征和大模型的隐藏状态。借助交叉注意力，它既能找到该读的字，也能利用对话背景。它要输出一串代表语音的离散单元。同样一句「B 二十一」，慢慢念和一口气念完，占用的单元数可能不同。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/decoder.png' | relative_url }}" alt="OpenOmni 语音解码器内部结构：文本引导模块 TGM、四专家门控 MoE、上采样与多层 Transformer 配合 CTC 损失">
  <figcaption><strong>图 3</strong>　语音解码器同时参考回答和前面的对话，预测接下来要发哪些音、各持续多久。</figcaption>
</figure>

为了并行生成许多单元，我们采用**连接时序分类（CTC）**。举个最小的例子。假设目标只有 A、B 两个语音单元，用下划线表示空白。

- 生成 `A A B`，合并连续重复的单元，得到 `A B`。
- 生成 `A _ B`，去掉空白，得到的也是 `A B`。

训练时，把这两条以及其他所有能得到正确答案的路径概率加起来。这样，哪怕两个单元的分界稍有不同，只要顺序和内容对了，模型就能学到东西。

怎样衡量它到底把字念对了没有？一个办法是把它说的话再交给语音识别系统，看看转写结果与原文相差多少。论文表 6 固定解码器为两层，把单个前馈专家换成四个可按输入选择的专家后，LibriSpeech test-clean 的词错误率从 87.8 降到 4.2。固定层数，能帮我们分清收益来自专家数量的变化，还是单纯把模型加深。

**说清楚之后，速度怎么样？** 论文报告，在非自回归模式下，合成长达 30 秒的语音用时不到 1 秒。旅客实际等待时，还得算上听懂问题和组织答案的时间。

## 固定台词，只改变读法

同一条回答，我们合成两个版本，一版带目标情绪，一版语气中性。固定大模型，用直接偏好优化（DPO）让语音解码器相对参考模型更偏爱前一种读法。即使两版长度不同，CTC 也能给出各自整段语音的概率，方便比较。

OmniBench 考查模型能不能结合多种输入答对题。EO2S-9K 则单独评估合成语音有没有传达预期的情绪。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果</div>
      <div class="widget-title">每项实验究竟测了什么？</div>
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

回到机场，可以做个小实验。先把录音里的航班号从 132 换成 123，答案应该从 B21 变成 B12。再保留第二段录音，把屏幕上两个登机口对调，**答案应该回到 B21**。两次都答对，才有理由相信助手既听清了航班号，也看清了屏幕。

欢迎阅读 NeurIPS 2025 完整论文 [arXiv:2501.04561](https://arxiv.org/abs/2501.04561)，查看开源代码 [GitHub](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni)，或前往 [Hugging Face](https://huggingface.co/Tongyi-ConvAI/OpenOmni) 获取模型与数据。
