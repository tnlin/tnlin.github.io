---
layout: post
featured: false
category_key: speech
category_label: "语音与多模态"
title: "OmniCharacter：面向沉浸式角色扮演的语音-语言协同交互模型"
seo_title: "OmniCharacter（ACL 2025）：289ms 低延迟沉浸式语音-语言角色扮演智能体"
subtitle: "纯文本角色扮演智能体只能模仿角色“说什么”，却抹去了他们“怎么说”。OmniCharacter 将语音-语言协同理解、角色语音解码器与 10K 多轮语料 OmniCharacter-10K 结合，在 289ms 延迟下呈现性格与声线高度统一的沉浸式交互。"
card_summary: "结合语音-语言协同大模型、角色语音解码器与 OmniCharacter-10K（20 角色、10,072 段多轮对话、375 小时音频），CharacterEval 达 3.221 且语音响应低至 289ms。"
date: 2025-07-28 08:55:00 +0800
permalink: /blog/omnicharacter-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2025"
read_time: "约 6 分钟"
math: true
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "两具雕刻感戏剧面具展现悲喜神态，由交织的声波波形与谐波弧线彼此连接"
description: "ACL 2025 论文 OmniCharacter 研究博客：面向沉浸式角色扮演的语音-语言协同模型、角色语音解码器（SpeechLLM + OT-CFM + HiFi-GAN）以及 OmniCharacter-10K 数据集。"
keywords: ["OmniCharacter", "角色扮演智能体", "语音语言模型", "角色声线", "CharacterEval", "ACL 2025", "林廷恩"]
tags: ["角色扮演智能体", "语音语言模型", "Character AI", "ACL 2025"]
paper_title: "OmniCharacter: Towards Immersive Role-Playing Agents with Seamless Speech-Language Personality Interaction"
paper_url: "https://arxiv.org/abs/2505.20277"
hf_url: "https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter"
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
  - q: "为什么纯文本角色扮演智能体或通用语音大模型难以提供真正的沉浸感？"
    a: "纯文本角色扮演丢失了音色、停顿与情绪张力等副语言线索，而 LLaMA-Omni 等通用语音模型只能使用单一固定助手音色，会直接破坏角色身份。"
  - q: "OmniCharacter 如何在不产生重复语音 token 或语义漂移的前提下生成角色专属语音？"
    a: "模型避免让 7B 主干直接同时预测文本与语音 token，而是采用解耦设计：由 Qwen2.5-7B-Instruct 负责语音-语言协同理解，再经线性投影驱动轻量级 SpeechLLM（Qwen2.5-0.5B-Instruct）预测 16K 离散语音单元，最后结合角色说话人嵌入通过 OT-CFM 与 HiFi-GAN 合成波形。"
  - q: "OmniCharacter 的响应速度与语音沉浸感表现如何？"
    a: "OmniCharacter 的语音响应延迟低至 289ms，快于 GPT-4o（320ms）且支持 20 位特色角色音色；在 OmniCharacter-10K 的五位专家人工评测中，沉浸感达 8.52/10、情感表现达 6.23/10，远超 LLaMA-Omni（4.68 / 3.44）。"
  - q: "引入语音模态联合训练会对纯文本角色扮演能力造成拖累吗？"
    a: "恰恰相反，语音训练带来了正向增益。在涵盖未见角色的纯文本基准 CharacterEval 上，OmniCharacter 综合得分 3.221（人工评测 3.26），优于去除音频的消融版本（3.206 / 3.11），并超越 GPT-4（3.006）、MiniMax（3.134）与 BC-NPC-Turbo（3.169）。"
bibtex: |
  @inproceedings{zhang2025omnicharacter,
    title={OmniCharacter: Towards Immersive Role-Playing Agents with Seamless Speech-Language Personality Interaction},
    author={Zhang, Haonan and Luo, Run and Liu, Xiong and Wu, Yuchuan and Lin, Ting-En and Zeng, Pengpeng and Qu, Qiang and Fang, Feiteng and Yang, Min and Gao, Lianli and Song, Jingkuan and Huang, Fei and Li, Yongbin},
    booktitle={Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2025},
    url={https://arxiv.org/abs/2505.20277}
  }
related_links:
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh/"
    note: "为 OmniCharacter 提供语音-语言预训练初始化的开源全模态底座。"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh/"
    note: "面向多轮角色扮演主观偏好歧义的动态奖励边界校准。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh/"
    note: "口语对话系统中的全双工话轮切换、反馈语与打断机制。"
---

角色扮演智能体（RPA）已经能在文字对话框里惟妙惟肖地模仿人物口吻，但只要互动停留在静默的文本里，角色的灵魂总会缺了一半。面对同一句倾诉，钟离会先沉稳停顿再低声宽慰，雷电将军则会以凌厉威严的口吻下达命令——括号里的`(严肃)`或`(停顿)`只能苍白暗示，真正直击人心的，是**音色、语速、停顿与情绪起伏**。

在 **OmniCharacter**（ACL 2025）中，我们将角色扮演推进到**无缝语音-语言人格交互**阶段：通过语音-语言协同大模型、专用的**角色语音解码器**，以及包含 20 位角色、10,072 段多轮对话和 135K 语音回复的 **OmniCharacter-10K** 数据集，OmniCharacter 以低至 **289ms** 的端到端响应延迟（快于 GPT-4o 的 `320ms`）同时守住角色人设与独特声线，在文本与语音评测上全面领先既有方案。

---

## 让声线人设真正融入对话闭环

把纯文本角色模型粗暴串联外部 TTS 不仅增加延迟、割裂上下文韵律，而 SpeechGPT、LLaMA-Omni 等通用语音大模型往往只能发出千篇一律的通用音色，瞬间打破沉浸感。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/intro.png' | relative_url }}" alt="纯文本角色扮演与 OmniCharacter 语音人设对比：展示钟离、万叶与雷电将军截然不同的声线风格与情绪表现">
  <figcaption><strong>图 1：</strong>（a）纯文本 RPA 难以显式传达音色风格、停顿与情绪细节；（b）OmniCharacter 将声线人设直接纳入对话生成，在多元角色间自然切换语气与情绪。</figcaption>
</figure>

OmniCharacter 将多轮上下文重新定义为 $$U_n = [X_1, Y_1, \dots, X_n]$$，使每一轮用户输入 $$X_i$$ 均可自由切换**纯语音**（$$X_i^{S}$$）、**纯文本**（$$X_i^{T}$$）或**语音+文本**（$$X_i^{S+T}$$），同时协同输出语义一致的文本回复（$$Y_n^{T}$$）与角色专属语音（$$Y_n^{S}$$）。

---

## 语音-语言协同建模与角色语音解码器

OmniCharacter 从 **OpenOmni** 初始化核心语音-语言权重，并将语义理解与声学合成解耦为两个协同模块，避免多任务训练互相干扰：

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/framework.png' | relative_url }}" alt="OmniCharacter 整体架构：语音-语言协同模型与包含 SpeechLLM 和 OT-CFM 的角色语音解码器">
  <figcaption><strong>图 2：</strong>OmniCharacter 架构总览。下方由 Whisper-large-v3、帧下采样适配器与 Qwen2.5-7B-Instruct 融合角色档案、对话历史与语音输入；上方角色语音解码器结合 0.5B SpeechLLM、条件注入 OT-CFM 与 HiFi-GAN 生成高保真角色语音。</figcaption>
</figure>

1. **语音-语言协同模型：** **Whisper-large-v3** 将第 $n$ 轮语音 $$X_n^{S}$$ 编码为帧序列 $$M_n^{S}$$，语音适配器每 $k$ 帧拼接降采样为紧凑序列 $$Z_{n,i}^{S}$$，再经投影 $$\tau$$ 对齐到 **Qwen2.5-7B-Instruct** 嵌入空间：
   $$Z_{n,i}^{S} = M_{n, k \cdot i}^{S} \oplus M_{n, k \cdot i + 1}^{S} \oplus \dots \oplus M_{n, k \cdot i + k - 1}^{S}, \qquad E_n^{S} = \tau(Z_n^{S})$$
   将其与角色档案 $P$、对话历史 $$U_n$$ 及文本提问 $$X_n^{T}$$ 拼接，以自回归语言损失 $$\mathcal{L}_{\text{language}}$$ 统一建模。
2. **角色上下文引导的语音单元预测：** 若直接让 7B 主干同时预测文本 token $$O^{T}$$ 与语音 token $$O^{S}$$，训练极不稳定，易出现重复语音与语义幻觉。OmniCharacter 将 LLM 隐藏表征 $H$ 经线性层 $\phi$ 映射后送入轻量化 **SpeechLLM**（**Qwen2.5-0.5B-Instruct**），专职自回归预测 GLM-4-Voice 的 16K 离散语音单元：
   $$O_m^{S} \sim \text{SpeechLLM}\!\left(O_m^{S} \mid O_{1:m-1}^{S}, \phi(H)\right)$$
3. **角色感知语音合成：** 以**最优传输条件流匹配（OT-CFM）**结合上下文表征 $H$、角色说话人嵌入 $v$ 与离散语音单元 $$O^{S}$$，从初始梅尔谱 $$p_0$$ 生成富含角色音色与情绪的梅尔谱图，再由 **HiFi-GAN** 声码器还原为连续波形 $$Y_n^{S}$$：
   $$Y_n^{S} = \text{HiFi-GAN}\!\left(\text{OT-CFM}(p_0 \mid H, v, O^{S})\right)$$

两阶段训练（8 × A100，3 个 epoch）先以 $$\mathcal{L}_{\text{language}}$$ 微调适配器与 7B LLM，再仅训练线性层与 0.5B SpeechLLM（$$\mathcal{L}_{\text{speech}}$$），并复用 GLM-4-Voice 预训练声学合成权重。

---

## 构建 OmniCharacter-10K 角色语音数据集

为填补语音-语言角色扮演数据空白，我们基于《原神》挑选了 **20 位中英双语角色**（10 位中文、10 位英文），构建了包含 **10,072 段多轮对话**（训练 `9,672` / 测试 `400`，平均 `15` 轮，超 `80%` 对话超过 10 轮）、**135K 条语音回复**、总计 **375.14 小时**音频（训练 `360.3h` + 测试 `14.84h`）的 **OmniCharacter-10K** 数据集。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/data.png' | relative_url }}" alt="OmniCharacter-10K 四步数据构建流程与数据集统计特性">
  <figcaption><strong>图 3：</strong>OmniCharacter-10K 构建流程：（1）LLM 扩展并人工校对的角色档案，（2）双模型角色扮演动态多轮对话生成，（3）基于 40K 配音种子训练的多说话人 VITS 与用户侧 CosyVoice 语音合成，（4）文本与声学双维质检。</figcaption>
</figure>

每条样本均经过严格清洗：文本侧只保留超过 3 轮的规范 `ABAB` 对话，并剔除“我是一个乐于助人的 AI 助手”等出戏模板；语音侧使用 **Whisper-large-v3** 过滤 `WER > 10` 的样本，并用 **WavLLM** 剔除与参考声线余弦相似度低于 `0.8` 的合成音频。

---

## 角色扮演基准、专家语音评测与低延迟实测

我们在未见角色的文本基准（**CharacterEval**、**SocialBench**）、语音指令遵循（**OmniCharacter-10K** S2TIF / S2SIF）、五位专家语音打分、通用语音识别与端到端延迟上全面验证了 OmniCharacter。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果对比</div>
      <div class="widget-title">OmniCharacter 在角色扮演、语音指令遵循、专家听感与响应延迟上的表现</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="ceval">CharacterEval（未见角色）</button>
      <button class="w-btn" type="button" data-w-tab="speechif">OmniCharacter-10K 语音遵循</button>
      <button class="w-btn" type="button" data-w-tab="human">专家语音评测（1–10 分）</button>
      <button class="w-btn" type="button" data-w-tab="social">SocialBench 与响应延迟</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="ceval">
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter（7B）</strong> — 一致性 2.941 · 对话 3.516 · 吸引力 3.206 · 人工评测 <strong>3.26</strong></span><strong>3.221</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter（无音频消融）— 一致性 2.928 · 对话 3.522 · 吸引力 3.168 · 人工 3.11</span><strong>3.206</strong></div><div class="bar-track"><div class="bar-val sage" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BC-NPC-Turbo（闭源角色模型）— 一致性 2.764 · 对话 3.798 · 吸引力 2.946</span><strong>3.169</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-Instruct†（纯文本微调）/ MiniMax — 3.138 / 3.134</span><strong>3.138 / 3.134</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InternLM-20B / Baichuan2-13B — 3.123 / 3.116</span><strong>3.123 / 3.116</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GPT-4 / Qwen2.5-7B-Instruct（原始底座，人工 2.99）</span><strong>3.006 / 2.804</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="speechif">
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter</strong> — S2TIF 内容 <strong>3.89</strong> · 风格 <strong>4.18</strong>（GPT-4o 1–5 分）</span><strong>4.04 S2TIF 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter</strong> — S2SIF 内容 <strong>2.64</strong> · 风格 <strong>2.55</strong>（GPT-4o 1–5 分）</span><strong>2.60 S2SIF 均分</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni — S2TIF 内容 2.46 · 风格 2.71 · S2SIF 2.26 / 2.38</span><strong>2.59 / 2.32</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT — S2TIF 内容 1.25 · 风格 1.28 · S2SIF 1.79 / 1.85</span><strong>1.27 / 1.82</strong></div><div class="bar-track"><div class="bar-val muted" style="width:36%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="human">
    <div class="bar-row"><div class="bar-meta"><span><strong>沉浸感（Immersion）</strong> — OmniCharacter <strong>8.52</strong> vs LLaMA-Omni 4.68 vs SpeechGPT 3.64</span><strong>8.52 / 10 (+3.84)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>流畅度与清晰度</strong> — OmniCharacter <strong>7.97 / 7.88</strong> vs LLaMA-Omni 6.88 / 6.69</span><strong>7.97 / 7.88</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>声线一致性</strong> — OmniCharacter <strong>6.84</strong> vs LLaMA-Omni 4.27 vs SpeechGPT 3.86</span><strong>6.84 / 10 (+2.57)</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>情感表现力</strong> — OmniCharacter <strong>6.23</strong> vs LLaMA-Omni 3.44 vs SpeechGPT 3.75</span><strong>6.23 / 10 (+2.79)</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>语境得体度</strong> — OmniCharacter <strong>5.63</strong> vs LLaMA-Omni 4.78 vs SpeechGPT 4.23</span><strong>5.63 / 10 (+0.85)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="social">
    <div class="bar-row"><div class="bar-meta"><span><strong>SocialBench（7B 档）：OmniCharacter</strong> — 情境理解 <strong>58.03</strong> · 长程记忆 <strong>57.86</strong> · 风格 <strong>70.93</strong></span><strong>58.53 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SocialBench：Qwen-7B-Chat / LLaMA-2-70B-Chat / Mistral-7B</span><strong>56.93 / 48.83 / 41.96</strong></div><div class="bar-track"><div class="bar-val muted" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>语音响应延迟：OmniCharacter</strong> — 支持 20 位角色专属声线（快于 GPT-4o）</span><strong>289 ms</strong></div><div class="bar-track"><div class="bar-val sage" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>语音响应延迟：GPT-4o / LLaMA-Omni（仅单一通用女声）</span><strong>320 ms / 226 ms</strong></div><div class="bar-track"><div class="bar-val muted" style="width:80%"></div></div></div>
  </div>
</div>

---

## 音频模态如何反哺角色理解与交互体验

除了赋予角色鲜活声线，OmniCharacter 的实验还带来了三条面向多模态交互智能体的发现：

- **语音协同训练会反哺纯文本角色扮演能力。** 在测试集角色完全未见过的 CharacterEval 上，完整版 OmniCharacter（自动评测 `3.221` / 人工 `3.26`）稳定领先去音频消融版（`3.206` / `3.11`），并以 7B 规模超越 `InternLM-20B`（`3.123`）和 `GPT-4`（`3.006`）。
- **解耦式 SpeechLLM 预测既保语义又保通用语音能力。** 将 `0.5B` SpeechLLM 挂载于 `7B` 语义隐藏状态之上，不仅避免重复语音单元幻觉，也在 LibriSpeech test-other 上保持 `4.23` WER（略优于 `Whisper-large-v3` 的 `4.53` 与 `Qwen2-Audio` 的 `4.50`）。
- **个性化角色音色无需牺牲实时交互速度。** 高区分度角色说话人嵌入配合 OT-CFM + HiFi-GAN，在 20 位角色间实现 `8.52/10` 的专家沉浸度评分，同时以 `289ms` 的响应速度跑在 `GPT-4o`（`320ms`）前面。

欢迎阅读 ACL 2025 完整论文 [arXiv:2505.20277](https://arxiv.org/abs/2505.20277)，或在 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter) 获取 **OmniCharacter-10K** 数据集。
