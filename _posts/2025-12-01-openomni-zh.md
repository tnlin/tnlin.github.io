---
layout: post
featured: false
category_key: speech
category_label: "语音与多模态"
title: "OpenOmni：以文本为枢纽的零样本全模态对齐与实时情感语音合成"
seo_title: "OpenOmni（NeurIPS 2025）：以文本为枢纽的零样本全模态对齐与实时情感语音合成"
subtitle: "高质量图像-语音-文本三模态数据稀缺，自回归语音生成延迟高，开源全模态模型往往语调平淡。OpenOmni 以大语言模型的文本空间为枢纽实现近零样本全模态对齐，7B 模型在 OmniBench 上超越 7×8B 的 VITA 近 4 分，并以不到 1 秒延迟生成情感语音。"
card_summary: "以文本为枢纽的两阶段全模态对齐，结合 MoE-CTC 流式语音解码器与情感 DPO，7B 规模在 OmniBench 上超越 VITA 4 分并实现亚秒级情感语音合成。"
date: 2025-12-01 08:55:00 +0800
permalink: /blog/openomni-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "NeurIPS 2025"
read_time: "约 6 分钟"
math: true
cover: /images/blog/openomni/cover.jpg
cover_alt: "半透明多面水晶棱镜将声波波形、光学镜头光圈与几何文本平面汇聚为温暖流动的情感语音波纹"
description: "NeurIPS 2025 论文 OpenOmni 研究博客：以语言为枢纽的近零样本全模态对齐、MoE-CTC 实时流式语音解码器与面向自感知情感语音的 CTC-DPO。"
keywords: ["OpenOmni", "全模态大模型", "零样本对齐", "情感语音合成", "CTC-DPO", "OmniBench", "NeurIPS 2025", "林廷恩"]
tags: ["全模态大模型", "情感语音", "零样本对齐", "NeurIPS 2025"]
paper_title: "OpenOmni: Large Language Models Pivot Zero-shot Omnimodal Alignment across Language with Real-time Self-Aware Emotional Speech Synthesis"
paper_url: "https://arxiv.org/abs/2501.04561"
code_url: "https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni"
hf_url: "https://huggingface.co/Tongyi-ConvAI/OpenOmni"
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
  - q: "OpenOmni 如何在缺少大规模三模态数据的情况下实现全模态理解？"
    a: "OpenOmni 以文本作为语义枢纽：先在冻结 LLM 的情况下完成语音-文本对齐，再通过图文预训练与指令微调完成图像-文本对齐。由于语义相近的语音与文本在隐藏空间高度重合，视觉理解能力得以近零样本迁移至语音视觉交互。"
  - q: "OpenOmni 参数规模远小于 VITA，为何在全模态基准上反而更强？"
    a: "在 OmniBench 上，OpenOmni（7B，1.7M 指令数据）取得 37.40 的综合得分，领先基于三模态训练的 VITA（7×8B，5M 数据，33.45）近 4 分，亦优于 VITA-1.5（33.48）；在 AV-Odyssey 基准上无音视频联合训练即达 32.8（VITA 为 26.4）。"
  - q: "OpenOmni 如何兼顾亚秒级实时语音合成与情绪表现力？"
    a: "模型采用轻量级流式语音解码器（Qwen2.5-0.5B-Instruct），引入文本引导模块（TGM）与 4 专家 MoE 层进行非自回归 CTC 解码，可在 1 秒内生成长达 30 秒的语音（较自回归提速 5 倍以上）；随后在 EO2S-9K 上进行 CTC-DPO，将中英双语情绪准确率平均提升 7.7%（中文 +12.5%，英文 +2.8%）。"
  - q: "OpenOmni 开源了哪些数据与资源？"
    a: "团队开源了 O2S-300K（基于 MMEvol 与 UltraChat 合成的 8,000 小时中英双语语音生成数据）、EO2S-9K（覆盖九类情绪的多轮情感语音偏好数据集）以及完整训练代码与模型权重。"
bibtex: |
  @inproceedings{luo2025openomni,
    title={OpenOmni: Large Language Models Pivot Zero-shot Omnimodal Alignment across Language with Real-time Self-Aware Emotional Speech Synthesis},
    author={Luo, Run and Lin, Ting-En and Zhang, Haonan and Wu, Yuchuan and Liu, Xiong and Yang, Min and Li, Yongbin and Chen, Longze and Li, Jiaming and Zhang, Lei and Chen, Yangyi and Alinejad-Rokny, Hamid and Huang, Fei},
    booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
    year={2025},
    url={https://arxiv.org/abs/2501.04561}
  }
related_links:
  - title: "OmniCharacter（ACL 2025）"
    url: "/blog/omnicharacter-zh/"
    note: "基于 OpenOmni 底座构建的沉浸式语音-语言协同角色扮演智能体。"
  - title: "MMEvol（ACL 2025 Findings）"
    url: "/blog/mmevol-zh/"
    note: "为 OpenOmni 图文指令微调提供高质量数据的多模态指令演化框架。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh/"
    note: "面向自然口语交互的全双工话轮切换、反馈语与打断检测。"
---

以 GPT-4o 为代表的闭源全模态系统展现了视觉、语言与情绪化语音无缝交融的体验，但开源全模态大语言模型（OLLM）一直受制于三道现实门槛：同时涵盖图像、语音与文本的高质量**三模态数据**稀缺且昂贵；**自回归语音解码**或外挂 TTS 带来明显延迟；缺乏韵律偏好对齐使得开源模型无论对话情境如何，输出语音往往**机械平淡**。

在 **OpenOmni**（NeurIPS 2025）中，我们在完全开源的 7B 框架下同时化解了这三个难题：不再依赖昂贵的三模态语料，而是把大语言模型内部的**文本空间作为语义枢纽**，实现从视觉到语音的近零样本迁移；再配合轻量级 **MoE-CTC 流式语音解码器**与**情感直接偏好优化（CTC-DPO）**，在亚秒级延迟下合成富有语境情绪的双语语音。

---

## 以语言为枢纽的近零样本全模态对齐

传统全模态训练默认需要大规模图像-语音-文本三元组 $$\mathcal{D}_{\text{o}} = \{(\mathbf{x}^{\text{v}}_i, \mathbf{x}^{\text{s}}_i, \mathbf{x}^{\text{t}}_i)\}_{i=1}^{K}$$。但现实中，成对的语音-文本语料 $$\mathcal{D}_{\text{s-t}}$$ 与图文语料 $$\mathcal{D}_{\text{v-t}}$$ 无论体量还是质量都远胜三模态数据。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/overview.png' | relative_url }}" alt="OpenOmni 核心设计总览：文本枢纽渐进式对齐、文本与语音并行生成以及直接情感语音偏好优化">
  <figcaption><strong>图 1：</strong>OpenOmni 设计总览。（a）以文本作为枢纽，令图文对齐与语图能力近零样本迁移至语音交互；（b）实现文本与离散语音单元的并行生成；（c）通过情感 DPO 让语音韵律随对话上下文自然变化。</figcaption>
</figure>

OpenOmni 以 **Qwen2.5-7B-Instruct** 为核心底座，分别接入 **CLIP-ViT-L**（$$h_{\text{v}}$$）与 **Whisper-large-v3**（$$h_{\text{s}}$$），将全模态对齐拆解为两个渐进阶段：

1. **语音-文本对齐（40 GPU 小时，冻结 LLM）：** 将音频特征 $$h_{\text{s}}(\mathbf{x}^{\text{s}})$$ 替换对应文本送入 LLM，在 WeNetSpeech、LibriSpeech、AIShell-4 及 O2S-300K 短回复片段构成的 8,000 小时双语数据上优化语言建模目标：
   $$\mathcal{L}_{\text{s-t}}(\phi, \mathcal{D}_{\text{s-t}}) = -\sum_{i=1}^{M} \log p_{\phi}\!\left(\mathbf{x}^{\text{t}}_i \mid h_{\text{s}}(\mathbf{x}^{\text{s}}_i)\right)$$
   由于语音与文本天然存在清晰的时间对应关系，冻结 LLM 即可低成本把语音表征锚定到文本流形上，且不损伤原有语言能力。
2. **图像-文本对齐（80 + 500 GPU 小时）：** 先冻结 LLM 在 LLaVA-Pretrain-595K 上预训练视觉投影层（$$\mathcal{L}_{\text{v-t}}$$），再解冻 LLM 于精炼的 1.7M 混合指令集（**MMEvol** 与 O2S-300K）上进行指令微调：
   $$\mathcal{L}^{\text{I}}_{\text{v-t}}(\theta, \mathcal{D}^{\text{I}}_{\text{v-t}}) = -\sum_{i=1}^{L} \log p_{\theta}\!\left(\mathbf{x}^{\text{t,a}}_i \mid h_{\text{v}}(\mathbf{x}^{\text{v}}_i), f_{\text{LLM}}(\mathbf{x}^{\text{t,q}}_i)\right)$$

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/framework.png' | relative_url }}" alt="OpenOmni 三阶段渐进式训练流程：语音-文本对齐、图像-文本对齐与文本引导语音生成">
  <figcaption><strong>图 2：</strong>渐进式三阶段训练框架。相比联合训练所需的 90GB × 8 显存，分阶段策略将峰值显存降至 40GB × 8，同时保持同等甚至更优的全模态表现。</figcaption>
</figure>

当语音与图像都对齐到同一套文本语义空间后，即便视觉指令微调阶段完全未见过语音问题，模型面对“图像 $$\mathbf{x}^{\text{v}}$$ + 语音提问 $$\mathbf{x}^{\text{s,q}}$$”也能展现出惊人的近零样本跨模态推理能力。

---

## 亚秒级流式语音解码与自感知情感 DPO

为摆脱外挂 TTS 的延迟负担，OpenOmni 冻结 7B 全模态主干，在其上接入轻量化 **Qwen2.5-0.5B-Instruct** 语音解码器，并在基于 MMEvol 与 UltraChat 合成的 8,000 小时双语数据集 **O2S-300K** 上训练。两项关键设计让并行语音合成既快又稳：

- **文本引导模块（TGM）：** 通过交叉注意力融合 LLM 隐藏状态与回复文本特征，同时加速自回归（AR，GLM4-Voice 16K 词表）与非自回归（NAR，CosyVoice 6K 词表）两种解码模式的收敛。
- **MoE 稳定化的 CTC 解码：** 直接用单 FFN 做双语非自回归 CTC 语音生成极易崩溃（WeNetSpeech Test_Net CER 高达 `113.6`，LibriSpeech test-clean WER 高达 `87.8`）。引入 **4 专家混合专家（MoE）模块**后，中英变长序列的训练冲突被彻底缓解（CER 降至 `6.4`、WER 降至 `3.8`），NAR 模式得以在 **1 秒以内生成长达 30 秒的语音**，速度较自回归方案提升 **5 倍以上**：

$$\mathcal{L}_{\text{CTC}}(\psi, \mathcal{D}^{\text{I}}_{\text{o-s}}) = -\log \sum_{\mathbf{A} \in \Delta(\mathbf{x}^{\text{u,a}})} \prod_{i} p_{\psi}\!\left(\mathrm{x}^{\text{u,a}}_i \mid \mathbf{o}\right)$$

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/decoder.png' | relative_url }}" alt="OpenOmni 语音解码器内部结构：文本引导模块 TGM、四专家门控 MoE、上采样与多层 Transformer 配合 CTC 损失">
  <figcaption><strong>图 3：</strong>流式语音解码器结构。隐藏状态经 TGM、4 专家门控 MoE、上采样与多层 Transformer 后，以端到端 CTC 损失直接预测离散语音单元。</figcaption>
</figure>

更进一步，我们参照普拉奇克情绪轮构建了涵盖九类情绪的双语多轮情感语音偏好数据集 **EO2S-9K**：将契合语境的情感条件合成语音作为优选样本 $$\mathbf{y}_{\text{w}}$$，无条件中性语音作为劣选样本 $$\mathbf{y}_{\text{l}}$$。仅需 **8 GPU 小时**的 **CTC-DPO** 微调，语音解码器策略 $$\pi_{\ast}$$ 就能根据对话语境自发调节喜怒哀乐，无需任何外部控制模块：

$$\mathcal{L}_{\text{CTC-DPO}} = -\mathbb{E}_{(\mathbf{x}, \mathbf{y}_{\text{w}}, \mathbf{y}_{\text{l}})} \left[ \log \sigma\!\left(\beta \log \frac{\pi_{\ast}(\mathbf{y}_{\text{w}} \mid \mathbf{x})}{\pi_{\text{ref}}(\mathbf{y}_{\text{w}} \mid \mathbf{x})} - \beta \log \frac{\pi_{\ast}(\mathbf{y}_{\text{l}} \mid \mathbf{x})}{\pi_{\text{ref}}(\mathbf{y}_{\text{l}} \mid \mathbf{x})}\right) \right]$$

---

## 全模态、视觉语言与双语情感语音实测

我们在全模态基准（**OmniBench**、**AV-Odyssey**）、八项视觉语言基准、双语语音识别与合成（**AIShell-2**、**LibriSpeech**）以及由 Emotion2Vec 评测的情感语音测试集（**EO2S-9K**）上进行了全面对比。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果对比</div>
      <div class="widget-title">OpenOmni 在全模态理解、视觉语言、情感语音与语音收发上的表现</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="omni">OmniBench 与 AV-Odyssey</button>
      <button class="w-btn" type="button" data-w-tab="vlm">视觉语言基准（开源）</button>
      <button class="w-btn" type="button" data-w-tab="emo">情感语音（EO2S-9K）</button>
      <button class="w-btn" type="button" data-w-tab="speech">双语 S2T / T2S（↓）</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="omni">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni（7B）</strong> — 故事描述 45.65 · 环境理解 48.23 · AV-Odyssey <strong>32.8</strong></span><strong>37.40 OmniBench</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5（7B）— 三模态联合训练</span><strong>33.48 OmniBench</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA（7×8B，5M 数据）— 环境 43.97 · AV-Odyssey 26.4</span><strong>33.45 OmniBench</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Baichuan-Omni（7B，8M 指令数据）</span><strong>33.25 OmniBench</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UnifiedIO2-XLarge（3.2B）— 实体识别 31.75</span><strong>29.16 OmniBench</strong></div><div class="bar-track"><div class="bar-val muted" style="width:75%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Video-SALMONN（13B）/ AnyGPT（7B）— AV-Odyssey（AnyGPT）26.1</span><strong>26.53 / 7.01</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="vlm">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni（7B，1.7M IT，支持语音收发）</strong> — MMB-CN <strong>76.4</strong> · MMStar <strong>52.3</strong> · MathVista <strong>52.7</strong></span><strong>76.2 MMB / 46.7 MMMU</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol（7B，1.5M IT，无语音）— MMB-CN 74.3 · MMStar 51.6 · MathVista 52.4</span><strong>74.6 MMB / 45.1 MMMU</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA（7×8B，5M IT，支持语音）— MMB-CN 71.4 · HallBench 39.7 · MathVista 44.9</span><strong>74.7 MMB / 45.3 MMMU</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Cambrian-1（8B，7M IT，无语音）— MMStar 50.7 · HallBench 34.3 · MathVista 47.0</span><strong>64.2 RWQA / 41.8 MMMU</strong></div><div class="bar-track"><div class="bar-val muted" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Baichuan-Omni（7B，8M IT，权重开源）— MMB-CN 74.9 · MathVista 51.9</span><strong>76.2 MMB / 47.3 MMMU</strong></div><div class="bar-track"><div class="bar-val" style="width:94%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="emo">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni + CTC-DPO（中文）</strong> — 悲伤 90.7 · 恐惧 78.4 · 愤怒 96.6 · 中性 97.1</span><strong>70.4% (+12.5%)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni 基础版（中文）— 悲伤 60.2 · 恐惧 54.8 · 愤怒 89.7 · 中性 92.3</span><strong>57.9%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni + CTC-DPO（英文）</strong> — 开心 60.6 · 悲伤 77.3 · 惊讶 13.9 · 中性 94.6</span><strong>65.4% (+2.8%)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:87%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni 基础版（英文）— 开心 57.5 · 悲伤 75.6 · 惊讶 7.5 · 中性 91.9</span><strong>62.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:83%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="speech">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni（7B）</strong> — LibriSpeech clean S2T <strong>3.1</strong> / T2S <strong>2.6</strong> · other <strong>4.1</strong> / <strong>5.6</strong> · AIShell-2 Dev <strong>6.8</strong> / <strong>7.3</strong></span><strong>3.1 / 2.6 WER ↓</strong></div><div class="bar-track"><div class="bar-val warm" style="width:28%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5（7B）— LibriSpeech clean S2T 3.4 · test-other S2T 7.5</span><strong>3.4 S2T WER ↓</strong></div><div class="bar-track"><div class="bar-val" style="width:36%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EMOVA（7B）— LibriSpeech clean S2T 4.0 / T2S 3.4 · AIShell-2 Dev 10.3 / 7.9</span><strong>4.0 / 3.4 WER ↓</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA（7×8B）— LibriSpeech clean S2T 8.1 · test-other S2T 18.4</span><strong>8.1 S2T WER ↓</strong></div><div class="bar-track"><div class="bar-val muted" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AnyGPT（13B）— LibriSpeech clean S2T 8.5</span><strong>8.5 S2T WER ↓</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
  </div>
</div>

---

## 构建开源全模态模型的实践启示

OpenOmni 验证了一条在有限算力与数据预算下构建高性能全模态系统的务实路径：

- **解耦的双模态渐进对齐比硬凑三模态数据更高效。** 以语言为枢纽依次完成语音-文本与图像-文本对齐，7B 模型总计仅需 `664` GPU 小时（8 × A100-80G），即可在 OmniBench（`37.40` vs `33.45`）与 AV-Odyssey（`32.8` vs `26.4`）上全面超越 7×8B 的三模态基线 VITA。
- **MoE 路由是稳定双语非自回归 CTC 语音解码的关键。** 单一 FFN 在中英混合长短句下难以收敛（WER/CER 均超过 `87`），扩展至 4 专家后即可稳定支撑亚秒级并行语音合成（LibriSpeech clean T2S WER `2.6`）。
- **直接偏好优化同样适用于离散语音单元。** 仅在 `EO2S-9K` 上训练 8 GPU 小时的 CTC-DPO，就在不增加推理开销的前提下将情绪准确率平均拉升 `7.7%`（中文提升 `12.5%`，悲伤语调准确率从 `60.2%` 跃升至 `90.7%`）。

欢迎阅读 NeurIPS 2025 完整论文 [arXiv:2501.04561](https://arxiv.org/abs/2501.04561)，查看开源代码 [GitHub](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni)，或前往 [Hugging Face](https://huggingface.co/Tongyi-ConvAI/OpenOmni) 获取模型与数据。
