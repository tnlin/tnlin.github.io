---
layout: post
featured: true
category_key: speech
category_label: "语音与多模态"
title: "OpenOmni 如何借助文字，听懂问题、看图作答"
seo_title: "OpenOmni · 如何借助文字对齐语音和视觉"
subtitle: "看图问答练习里的问题都是文字。到了机场，旅客开口问登机口在哪，模型还能看懂同一块屏幕吗？"
card_summary: "看图问答练习里的问题都是文字。到了机场，旅客开口问登机口在哪，模型还能看懂同一块屏幕吗？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2025-12-01 08:55:00 +0800
permalink: /blog/openomni-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "NeurIPS 2025"
read_time: "约 7 分钟"
math: false
cover: /images/blog/openomni/cover.jpg
cover_alt: "半透明多面水晶棱镜将声波波形、光学镜头光圈与几何文本平面汇聚为温暖流动的情感语音波纹"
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
  - q: "语音输入也经过训练吗？"
    a: "是的。迁移实验考察的是用文字问题学到的看图问答能力，换成口头问题还能不能用。"
  - q: "怎样才算语气答对了？"
    a: "Emotion2Vec 给合成录音分配的情绪标签与目标相符。真人更喜欢哪种读法，还需要另做听感实验。"
related_links:
- title: OmniCharacter
  url: /blog/omnicharacter-zh/
  note: 音色明明很像，怎么一开口就让人出戏？我们让语音合成器也能读懂角色刚刚经历了什么。
- title: MMEvol
  url: /blog/mmevol-zh/
  note: 模型数对了六盏灯，解释时却把壁灯和吊灯的数量弄反了。怎样给看图问答增加难度，又不把错误教给下一个模型？
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh/
  note: 电话那头安静了 800 毫秒。一个人在等答复，另一个人还在找订单号，语音助手怎么分辨？
---

候机大厅的屏幕上，相邻两行分别写着 **CA123 · B12** 和 **CA132 · B21**。旅客举起手机问：「一三二次航班，从哪个登机口走？」

假如助手用特别让人安心的声音说「B 十二」，旅客还是会走错。

这一路得过两关。助手要凭听到的数字，在屏幕上找到 **B21**。接着，哪怕它想安慰赶飞机的人，也得把「B 二十一」这几个字说清楚。

做 **OpenOmni** 时，我们发现手边的材料很不均衡。带逐字稿的录音好找，有文字说明的图片也好找。可要找一个人恰好对着这张图提问的录音，就难得多了。能不能先用前两种材料把模型教会，等考试时才让它听着问题看图作答？

## 用两份练习题，教会模型回答一道新题

最直接的训练样本要同时有屏幕照片、提问录音和正确答案。为了覆盖不同口音，同一个问题得录很多遍。换一块屏幕，又得从头来。

把练习拆开试试。一段普通录音配上逐字稿，能教会模型「一三二」听起来是什么样。一张照片配上**文字提问**，能教会模型先找到航班号，再读出同一行的登机口。两份练习用的是同一个语言模型。对齐做得好，对着麦克风说「一三二」和在对话框里输入「132」，就应该让它找到同一行。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/overview.png' | relative_url }}" alt="OpenOmni 核心设计总览：文本枢纽渐进式对齐、文本与语音并行生成以及直接情感语音偏好优化">
  <figcaption><strong>图 1</strong>　先看图中 (a) 通向文字的两条路径。提问可以沿一条路径进来，回答所需的事实则来自另一条。</figcaption>
</figure>

这里有个难点。模型即使能把录音逐字写对，也可能只会转写，根本不知道你在问它问题。我们希望负责看屏幕的语言模型也能直接用上语音特征。

第一步，固定 Qwen2.5-7B-Instruct，训练语音输入模块，让模型根据 Whisper 提取的特征预测逐字稿。第二步，把视觉编码器接入同一个语言模型。先固定语言模型训练视觉投影层，再让语言模型参与视觉指令微调。这一阶段用到了 MMEvol 和 O2S-300K 的样本。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/framework.png' | relative_url }}" alt="OpenOmni 三阶段渐进式训练流程：语音-文本对齐、图像-文本对齐与文本引导语音生成">
  <figcaption><strong>图 2</strong>　留意每个阶段哪些模块会更新。模型先学会用文字作答，最后才学习把回答说出来。</figcaption>
</figure>

最值得一试的是，**把原先的文字提问换成录音，事先不专门教这种组合**。这就是论文里「近零样本」所指的迁移。语音和视觉都接受过训练。实际使用时，模型能直接接收语音特征，省去了把录音转成文字再交给另一个助手的步骤。

## 答对了，该用什么口气说？

旅客补了一句：「我还以为赶不上了！」同一句「您走对了」，听起来可以像例行广播，也可以带着安慰。语音合成器要是只拿到这四个字，很难知道该选哪种语气。

我们让一个较小的 0.5B 语音解码器同时看到回答的文字特征和大模型的隐藏状态。借助交叉注意力，它既能找到该读的字，也能利用对话背景。它要输出一串代表语音的离散单元。同样一句「B 二十一」，慢慢念和一口气念完，占用的单元数可能不同。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/decoder.png' | relative_url }}" alt="OpenOmni 语音解码器内部结构：文本引导模块 TGM、四专家门控 MoE、上采样与多层 Transformer 配合 CTC 损失">
  <figcaption><strong>图 3</strong>　从文字引导模块开始看。它把内容和语境合在一起，接下来解码器要决定这些字在声音里各占多长时间。</figcaption>
</figure>

为了并行生成许多单元，我们采用**连接时序分类（CTC）**。举个最小的例子。假设目标只有 A、B 两个语音单元，用下划线表示空白。

- 生成 `A A B`，合并连续重复的单元，得到 `A B`。
- 生成 `A _ B`，去掉空白，得到的也是 `A B`。

训练时，把这两条以及其他所有能得到正确答案的路径概率加起来。这样，哪怕两个单元的分界稍有不同，只要顺序和内容对了，模型就能学到东西。

怎样衡量它到底把字念对了没有？一个办法是把它说的话再交给语音识别系统，看看转写结果与原文相差多少。论文表 6 固定解码器为两层，把单个前馈专家换成四个可按输入选择的专家后，LibriSpeech test-clean 的词错误率从 87.8 降到 4.2。固定层数，能帮我们分清收益来自专家数量的变化，还是单纯把模型加深。

**说清楚之后，速度怎么样？** 论文报告，在非自回归模式下，合成长达 30 秒的语音用时不到 1 秒。旅客实际等待时，还得算上听懂问题和组织答案的时间。

## 固定台词，只改变读法

同一条回答，我们合成两个版本，一版带目标情绪，一版语气中性。固定大模型，用直接偏好优化（DPO）让语音解码器相对参考模型更偏爱前一种读法。即使两版长度不同，CTC 也能给出各自整段语音的概率，方便比较。

在下方从 **OmniBench** 切换到「语气」。前者看回答是否正确，后者看情绪分类器能否从声音里听出目标情绪。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">读实验结果</div>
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

OmniBench 共有 1,142 道题，OpenOmni 得到 **37.40** 分，VITA 得到 **33.45** 分。可见，训练时分开练习图文和语音文字配对，到考试时也能处理需要三种输入一起回答的问题。两者的架构和数据也有差别，光靠这个比较，很难单独算出用文字连接两种模态的贡献。看绝对分数，走错登机口的风险依然值得警惕。

语气实验可以比较同一个模型训练前后的表现。中文测试集上的准确率提高了 12.5 个百分点，英文提高了 2.8 个百分点。即使训练之后，英文里要表现「惊讶」的样本也只有 13.9% 被分类器认出来。换成真人来听，结果还可能不同。

我还想做一个小实验。先固定屏幕，把录音里的航班号换成另一个。再固定录音，把屏幕上的两个登机口对调。真正把听觉和视觉联系起来的模型，**两次都应该跟着改口**。等它过了这一关，再去问旅客更信任哪种声音。

欢迎阅读 NeurIPS 2025 完整论文 [arXiv:2501.04561](https://arxiv.org/abs/2501.04561)，查看开源代码 [GitHub](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni)，或前往 [Hugging Face](https://huggingface.co/Tongyi-ConvAI/OpenOmni) 获取模型与数据。
