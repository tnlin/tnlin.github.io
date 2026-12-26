---
layout: post
featured: false
category_key: speech
category_label: "语音与多模态"
title: "OmniCharacter 让语音模型读懂台词背后的剧情"
seo_title: "OmniCharacter（ACL 2025）：289ms 低延迟沉浸式语音-语言角色扮演智能体"
subtitle: "音色明明很像，怎么一开口就让人出戏？我们让语音合成器也能读懂角色刚刚经历了什么。"
card_summary: "音色明明很像，怎么一开口就让人出戏？我们让语音合成器也能读懂角色刚刚经历了什么。"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2025-07-28 08:55:00 +0800
permalink: /blog/omnicharacter-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2025"
read_time: "约 6 分钟"
math: false
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "两具雕刻感戏剧面具展现悲喜神态，由交织的声波波形与谐波弧线彼此连接"
description: "OmniCharacter 让语音解码器同时参考人设和对话历史。五位评审从清晰度、沉浸感等六个角度评价了角色的声音。"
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
  - q: "音色相似度高就够了吗？"
    a: "同一个人可以如释重负，也可以很不耐烦。只认出是谁在说话，还分不清这两种读法。"
  - q: "语音响应有多快？"
    a: "论文表 8 的实验条件下，OmniCharacter 的语音响应延迟为 289 毫秒，LLaMA-Omni 为 226 毫秒。"
related_links:
- title: OpenOmni
  url: /blog/openomni-zh/
  note: 看图问答练习里的问题都是文字。到了机场，旅客开口问登机口在哪，模型还能看懂同一块屏幕吗？
- title: Act-Adaptive Margin
  url: /blog/aam-zh/
  note: 两句台词，一句稍微传神些。再换一组，其中一个角色连自己的身份都忘了。两次选择在训练数据里却长得一样。
- title: P-GenRM
  url: /blog/p-genrm-zh/
  note: 你平时买机票总要货比三家。今天手机只剩 1% 的电，助手还该给你列一张比较表吗？
---

试着把这句台词念两遍。

> 你来晚了。

第一遍，你是站长，手里拿着时刻表，正在等一个迟到的同事。第二遍，你还是那位站长，可这回，推门进来的是那个失联多日、大家以为再也见不到的同事。

台词没变，说话的人也没变。可你希望在声音里听到的东西，几乎全变了。

如果对话助手只把最后一句话和一段参考录音交给语音合成器，两场戏送进去的内容就一模一样。**从对话到声音的路上，剧情丢了。**

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/intro.png' | relative_url }}" alt="纯文本角色扮演与 OmniCharacter 语音人设对比：展示钟离、万叶与雷电将军截然不同的声线风格与情绪表现">
  <figcaption><strong>图 1</strong>　想象一下图中角色的声音。配音演员看过前面的对话，能读出哪些只拿到最后一句台词的人听不出来的意思？</figcaption>
</figure>

## 如果你是导演，会怎么给演员讲戏？

| 演员需要知道什么 | 普通迟到 | 失踪后重逢 |
|---|---|---|
| 谁在说话？ | 站长 | 站长 |
| 刚才发生了什么？ | 同事没能按时接班 | 失联多日的同事平安回来了 |
| 这句台词可以怎么念？ | 干脆利落，重读「晚」 | 先松一口气，后半句轻一点 |

这只是两种可能的演法，却能帮我们看清问题。参考录音能告诉合成器该用谁的声音。可要让它知道刚才发生了什么，总不能每生成一句回答，都找个人写一遍表演提示吧？

## 把剧情和台词一起传下去

在 **OmniCharacter** 里，对话模型能读到人设和对话历史，还可以通过语音编码器听用户说话。当它写下回答时，内部的隐藏状态保留了形成这句话时的部分信息。我们让一个较小的语音模型也读到这些状态。这样，对话本身就能提供表演的线索。

为什么要分成两个模型？我们可以把短短一段声音编码成一个符号，叫作语音单元。最初，我们试过让同一个语言模型直接预测文字和语音单元。有时它会重复发音，有时说出来的内容和写出来的文字对不上。于是，我们把训练目标拆开，在两个模型之间保留一条传递语境的通道。

第一步训练语音适配器和 7B 语言模型，让它们根据输入写出回答。第二步训练一个线性投影层和 0.5B 语音模型。小模型每次预测下一个语音单元，既能参考自己已经生成的单元，也能看到经过投影的对话状态。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/framework.png' | relative_url }}" alt="OmniCharacter 整体架构：语音-语言协同模型与包含 SpeechLLM 和 OT-CFM 的角色语音解码器">
  <figcaption><strong>图 2</strong>　沿着两条路线看语音合成模块的输入。一条带来这场戏的背景，说话人向量则告诉模型该用谁的声音。</figcaption>
</figure>

最后，条件流匹配模型结合语音单元、对话背景和说话人向量，生成一幅**梅尔频谱图**。它记录了不同频段的能量如何随时间变化。声码器再把这幅图还原成能播放的声音。

回到站长的例子。即使说话人向量保持不变，两段剧情对应的对话状态也不同。模型有机会知道第二次见面有多难得。至于它有没有读出如释重负的感觉，还得请人来听。

## 如果伏笔埋在十轮对话之前呢？

一句话里的宽慰，可能来自十轮之前的一个约定。为了让训练样本也有这样的前情，我们给两个语言模型分配不同身份，让它们展开对话，再用角色录音训练多说话人语音合成系统，为这些对话配音，最后做质量检查。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/data.png' | relative_url }}" alt="OmniCharacter-10K 四步数据构建流程与数据集统计特性">
  <figcaption><strong>图 3</strong>　从设计人设一路看到质量检查。写对白和表演对白分两步完成，两步都可能引入偏差。</figcaption>
</figure>

OmniCharacter-10K 有 9,672 段训练对话和 400 段测试对话，平均每段 15 轮。训练和测试用的是同一批 20 个角色，适合观察熟悉的角色遇到新情境时怎么表现。遇到一个全新的声音，难度又不同。

## 听众究竟听到了什么？

五位专家从六个角度给语音打分，每项 1 到 10 分。先看**沉浸感**，再切到**合宜度**。沉浸感关心这个声音能不能把你带进故事，合宜度关心这句台词在此时此刻说得合不合适。前者得到 8.52 分，后者只有 5.63 分。就像你听得出这位站长很有威严，却不一定听得出他终于放下心来。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">读实验结果</div>
      <div class="widget-title">同一段声音，可以怎么评？</div>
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
    <p>同一组专家评估语气是否合适，满分 10 分（表 5）。</p>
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

和 LLaMA-Omni 相比，沉浸感相差 3.84 分，合宜度只差 0.85 分。评审人数有限，两套系统的差异也远不止传给语音解码器的内容。

另一个实验把训练中的语音去掉，在角色与训练集不同的 CharacterEval 上比较**文字回答**。不加语音的总分是 3.206，加上语音后是 3.221。两套实验的角色和评分尺度都不同。对做语音助手的人来说，一个实际的启发是，即使文字评测看起来不错，也得给听众留一场试听。

我想接着做一场盲听。固定说话人、台词和音量，让听众读完两段剧情，再随机播放两个版本的「你来晚了」。他们能把录音和剧情一一配对吗？这样就能直接检验，剧情有没有一路传到声音里。

欢迎阅读 ACL 2025 完整论文 [arXiv:2505.20277](https://arxiv.org/abs/2505.20277)，或在 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter) 获取 **OmniCharacter-10K** 数据集。
