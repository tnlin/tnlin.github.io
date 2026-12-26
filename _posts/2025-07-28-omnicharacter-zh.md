---
layout: post
featured: false
title: "OmniCharacter 怎样根据前面的对话决定台词怎么念？"
seo_title: "OmniCharacter · 角色怎样根据对话调整语气？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2025-07-28 08:55:00 +0800
permalink: /blog/omnicharacter-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2025"
read_time: "约 6 分钟"
math: false
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "两具雕刻感戏剧面具展现悲喜神态，由交织的声波波形与谐波弧线彼此连接"
description: "只给合成器一句「生日快乐」，它怎么知道该不该小声说？OmniCharacter 把角色设定和对话传给语音模型，评审再听回答是否符合情境。"
keywords: ["OmniCharacter", "角色扮演智能体", "语音语言模型", "角色声线", "CharacterEval", "ACL 2025", "林廷恩"]
tags: ["角色扮演智能体", "语音语言模型", "Character AI", "ACL 2025"]
publication: omnicharacter
translations:
  - label: "English"
    lang: "en"
    url: "/blog/omnicharacter/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/omnicharacter/"
  - lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
  - lang: "x-default"
    url: "/blog/omnicharacter/"
faqs:
  - q: "听起来像同一个人，能说明语气合适吗？"
    a: "朋友大声喊或轻声说，你都认得出他的声音。要判断当时该不该大声说，还得知道前面发生了什么。"
  - q: "语音回应的延迟是多少？"
    a: "论文表 8 的实验条件下，OmniCharacter 的语音响应延迟为 289 毫秒，LLaMA-Omni 为 226 毫秒。"
related_links:
- title: OpenOmni
  url: /blog/openomni-zh/
  note: "OmniCharacter 沿用了 OpenOmni 训练好的模型参数。OpenOmni 是怎样把文字变成声音的？"
- title: Act-Adaptive Margin
  url: /blog/aam-zh/
  note: "两句台词都合适，评审只略微偏爱其中一句。奖励模型该从这个选择中学到什么？"
- title: P-GenRM
  url: /blog/p-genrm-zh/
  note: "有人喜欢俏皮的回答，有人喜欢开门见山。模型能从每个人以前的选择看出差别吗？"
---

你请语音助手给朋友送一句生日祝福。

在聚会上，你说：「人到齐了，我数到三，大家一起喊！」

换个场合，你说：「宝宝刚睡着，咱们小声点。」

两次，对话模型写下的回答都很合适。

> 生日快乐！

可要是只把这四个字和一段角色的参考录音交给语音合成器，它两次拿到的东西就完全一样。**决定这句话该怎么念的线索，留在了上一轮对话里。**

<figure class="blog-figure">
  <img width="2551" height="2262" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/intro.webp' | relative_url }}" alt="纯文本角色扮演与 OmniCharacter 语音人设对比：展示钟离、万叶与雷电将军截然不同的声线风格与情绪表现">
  <figcaption><strong>图 1</strong>　逐字稿留下了台词，声音还保留着每个角色的节奏、重音和语气。</figcaption>
</figure>

## 怎么把「宝宝刚睡着」也告诉语音模型？

对话模型已经知道这件事了。它读过角色设定和前面的对话，还能通过语音编码器听到你说话。写下「生日快乐」时，它会产生一系列内部表示，叫作「隐藏状态」。

**OmniCharacter 把这些隐藏状态传给一个较小的语音模型。** 两次回答的字可以完全一样，伴随这些字传过去的隐藏状态却会随对话改变。

为什么要分成两个模型？我们可以把短短一段声音编码成一个符号，叫作语音单元。最初，我们试过让同一个语言模型直接预测文字和语音单元。有时它会重复发音，有时说出来的内容和写出来的文字对不上。于是，我们把训练目标拆开，在两个模型之间保留一条传递语境的通道。

第一步训练语音适配器和 7B 语言模型，让它们根据输入写出回答。第二步训练一个线性投影层和 0.5B 语音模型。小模型每次预测下一个语音单元，既能参考自己已经生成的单元，也能看到经过投影的对话状态。

<figure class="blog-figure">
  <img width="2542" height="1135" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/framework.webp' | relative_url }}" alt="OmniCharacter 整体架构：语音-语言协同模型与包含 SpeechLLM 和 OT-CFM 的角色语音解码器">
  <figcaption><strong>图 2</strong>　前面对话的线索可以通过隐藏状态传给语音模型。另一个专门表示说话人身份的向量，帮助保留角色的音色。</figcaption>
</figure>

最后，条件流匹配模型结合语音单元、对话背景和说话人向量，生成一幅**梅尔频谱图**。它记录了不同频段的能量如何随时间变化。声码器再把这幅图还原成能播放的声音。

用开头的例子来说，我们可以固定说话人向量，让两次祝福都听起来像同一个人说的。语音模型也知道了需要小声说话的原因。它究竟会不会照做，还要另外测试。

## 怎么让角色聊上好几轮？

提醒助手小声说话和请它送上祝福，中间可能还隔着好几轮对话。为了让模型有机会学会用更早的线索，我们给两个语言模型分配不同的角色，让它们交谈。再用多位角色的录音训练语音合成器，给这些对白配音，最后检查文字和录音的质量。

<figure class="blog-figure">
  <img width="2545" height="990" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/data.webp' | relative_url }}" alt="OmniCharacter-10K 四步数据构建流程与数据集统计特性">
  <figcaption><strong>图 3</strong>　我们根据角色设定生成对话，再给对白配音，最后检查文字和语音能否对得上。</figcaption>
</figure>

OmniCharacter-10K 有 9,672 段训练对话和 400 段测试对话，平均每段 15 轮。训练和测试用的是同一批 20 个角色，适合观察熟悉的角色遇到新情境时怎么表现。遇到一个全新的声音，难度又不同。

## 听众究竟听到了什么？

五位专家从六个方面听评合成语音，每项 1 到 10 分。其中，**沉浸感**问的是这个声音能不能让听众进入角色所处的情境，OmniCharacter 平均得到 **8.52 分**。**合宜度**问的是回答是否符合对话内容和用户的要求，这一项平均只有 **5.63 分**。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果</div>
      <div class="widget-title">声音有多吸引人？回答又有多贴切？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="human">沉浸感</button>
      <button class="w-btn" type="button" data-w-tab="fit">合宜度</button>
      <button class="w-btn" type="button" data-w-tab="speechif">风格</button>
      <button class="w-btn" type="button" data-w-tab="ceval">CharacterEval</button>
      <button class="w-btn" type="button" data-w-tab="social">SocialBench</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="human">
    <p>五位专家听评，满分 10 分（表 5）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>8.52</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:85.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>4.68</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:46.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>3.64</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:36.40%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="fit">
    <p>五位专家评价回答是否符合上下文和用户意图，满分 10 分（表 5）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>5.63</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:56.30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>4.78</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>4.23</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:42.30%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="speechif">
    <p>语音输入与输出的指令遵循，由 ChatGPT 评估风格（表 4）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>2.55</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:51.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>2.38</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>1.85</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:37.00%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="ceval">
    <p>文字角色扮演综合得分（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>3.221</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:64.42%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉语音</span><strong>3.206</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:64.12%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-Instruct</span><strong>2.804</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:56.08%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="social">
    <p>SocialBench 综合得分（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>Qwen-14B-Chat</span><strong>62.80</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>58.53</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:58.53%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen-7B-Chat</span><strong>56.93</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:56.93%"></div></div></div>
  </div>
</div>

和 LLaMA-Omni 相比，沉浸感提高了 3.84 分，合宜度提高了 0.85 分。评审人数有限，两套系统也有多处差异，很难判断其中有多少提升来自传给语音模型的上下文。

我们还训练了一个去掉语音的版本。CharacterEval 用训练集之外的角色评估**文字回答**，去掉语音后总分是 3.206，加入语音时是 3.221。单看文字成绩，很难判断听众更喜欢哪种演法。

开头的生日祝福是为了说明问题。我想用它做一组盲听实验。请同一个角色在两种情境下各说一遍「生日快乐」，打乱顺序播放，让听众猜哪一遍是在听说宝宝睡着后说的。再把前面的对话从语音模型的输入里拿掉，重做一次。听众还分得出来吗？

欢迎阅读 ACL 2025 完整论文 [arXiv:2505.20277](https://arxiv.org/abs/2505.20277)，或在 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter) 获取 **OmniCharacter-10K** 数据集。
