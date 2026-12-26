---
layout: post
featured: false
category_key: speech
category_label: "语音与多模态"
title: "SPECTRA：显式跨模态对齐的语音-文本对话预训练"
seo_title: "SPECTRA（ACL 2023）：显式跨模态对齐的语音-文本对话预训练"
subtitle: "既有语音-文本预训练模型照搬图文预训练的粗粒度目标，忽视了语音的时序特性与多轮对话语境。SPECTRA 在 960 小时真实播客对话上提出词级时间位置预测（TPP）与四分类跨模态回复选择（CRS），横跨 MSA、ERC、SLU 与 SpokenWOZ DST 全面刷新 SOTA。"
card_summary: "首个面向口语对话理解的语音-文本对话预训练模型，结合 RoBERTa、WavLM、时间位置预测与跨模态回复选择，在 MOSI、MOSEI、IEMOCAP、MIntRec 与 SpokenWOZ 五大基准全面突破。"
date: 2023-07-10 08:55:00 +0800
permalink: /blog/spectra-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2023"
read_time: "约 6 分钟"
math: true
cover: /images/blog/spectra/cover.jpg
cover_alt: "层叠的灰蓝色语音波形通过垂直金色虚线精确锚定至下方绿色文本词元区间"
description: "ACL 2023 论文 SPECTRA 研究博客：通过词级时间位置预测（TPP）与跨模态回复选择（CRS）实现语音-文本对话预训练，在 MOSI、MOSEI、IEMOCAP、MIntRec 与 SpokenWOZ 上取得全面 SOTA。"
keywords: ["SPECTRA", "语音文本预训练", "口语对话理解", "时间位置预测", "跨模态对齐", "WavLM", "ACL 2023", "林廷恩"]
tags: ["语音文本预训练", "口语对话", "跨模态对齐", "ACL 2023"]
paper_title: "SPECTRA: Speech-Text Dialog Pre-training for Spoken Dialog Understanding with Explicit Cross-Modal Alignment"
paper_url: "https://arxiv.org/abs/2305.11579"
code_url: "https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/SPECTRA"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spectra/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spectra/"
  - lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
  - lang: "x-default"
    url: "/blog/spectra/"
faqs:
  - q: "SPECTRA 与 CTAL、ST-BERT 等早期语音-文本预训练模型有何本质区别？"
    a: "既有模型多将静态图文目标套用到孤立单句上，既忽略了语音细粒度时间对齐，也缺失多轮上下文建模。SPECTRA 首次面向多轮口语对话（2–8 轮文本 + 2 轮语音）设计时间位置预测（TPP）与跨模态回复选择（CRS）两大预训练任务。"
  - q: "时间位置预测（TPP）如何驱动细粒度的语音-文本对齐？"
    a: "对于最近两轮对话中的每个词，TPP 利用融合后该词首尾 token 的隐藏表示直接回归其在语音波形中的归一化起止时间戳。注意力可视化表明，这一任务迫使融合层在文本词元与声学帧之间建立密集的跨模态连接。"
  - q: "SPECTRA 在下游口语对话理解基准上的表现如何？"
    a: "在 960 小时 Spotify100K 播客语料预训练后，SPECTRA 在全部五个基准上超越专用 SOTA：MOSI 87.50%（+3.10）、MOSEI 87.34%（+1.14）、IEMOCAP 67.94%（+1.42）、MIntRec 73.48%（+1.32）以及 SpokenWOZ 21.96% JGA（+1.06）。"
  - q: "消融实验如何验证 TPP、CRS 与多轮对话历史各自的作用？"
    a: "移除 TPP 会令五个基准全面下滑（MOSI -1.98、MIntRec -1.79、SpokenWOZ -1.09）；移除 CRS 或将文本历史从 7 轮缩减为 1 轮对多轮对话任务冲击最大——IEMOCAP 下降 2.00 至 2.96 点，SpokenWOZ JGA 下降 1.51 至 2.18 点。"
bibtex: |
  @inproceedings{yu2023spectra,
    title={Speech-Text Dialog Pre-training for Spoken Dialog Understanding with Explicit Cross-Modal Alignment},
    author={Yu, Tianshu and Gao, Haoyu and Lin, Ting-En and Yang, Min and Wu, Yuchuan and Ma, Wentao and Wang, Chao and Huang, Fei and Li, Yongbin},
    booktitle={Proceedings of the 61st Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2023},
    url={https://arxiv.org/abs/2305.11579}
  }
related_links:
  - title: "SpokenWOZ（NeurIPS 2023）"
    url: "/blog/spokenwoz-zh/"
    note: "包含 249 小时人人真实通话的语音-文本任务型对话基准，SPECTRA 在其状态追踪任务上刷新基线。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh/"
    note: "面向真实语音通话的全双工轮转控制、反馈语选择与打断检测工业框架。"
  - title: "UniMSE（EMNLP 2022）"
    url: "/blog/unimse-zh/"
    note: "横跨 MOSI、MOSEI、MELD 与 IEMOCAP 的统一多模态情感与对话情绪识别框架。"
---

真正听懂一段口语对话，离不开两类很难靠单模态模型捕获的线索：**紧贴每个词语的声学韵律**，以及**贯穿前几轮的对话语境**。同一句 *“That's Tommy. He's lead organizer, total badass.”*，光看文字容易判作“夸赞（Praise）”，结合平实客观的语气才知道说话人只是在“告知（Inform）”。

然而，先前的语音-文本预训练模型大多照搬图文预训练的粗粒度掩码或句级对比目标：既无视语音天然的**时间序列属性**、无法学出词级跨模态对齐，又只针对孤立单句训练、彻底丢弃了多轮对话中的省略与指代。在 **SPECTRA**（ACL 2023）中，我们提出了首个通用的**语音-文本对话预训练模型**，通过显式词级时间对齐与跨模态多轮建模打通口语对话理解。

---

## 兼顾语音时序对齐与多轮对话语境

图 1 展示了 SPECTRA 的输入范式。每条训练样本由最多 **$k+1$ 轮文本**（最多 $k=7$ 轮对话历史 + 当前轮）与**最近 2 轮原始语音波形**组成——文本侧保留长程对话记忆，语音侧则聚焦当前与上一轮以控制序列长度开销。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/example.png' | relative_url }}" alt="SPECTRA 预训练示意：在多轮语音-文本对话上执行词级时间对齐与跨模态掩码建模">
  <figcaption><strong>图 1：</strong>SPECTRA 预训练范式。在多轮文本语境与成对语音波形上联合建模显式词级时间对齐与上下文依赖，单模型即可迁移至 MSA、ERC、SLU 与 DST 四类下游任务。</figcaption>
</figure>

为了在贴近真实对话的同时与既有 960 小时语音预训练工作公平对比，我们选取真实播客语料 **Spotify100K** 的前 **960 小时**音频及带词级时间戳的转写，将音频按最长 10 秒切分为 **356,380 轮对话**，进而构造出 **350,784 条多轮训练样本**（每条含 2–8 轮文本与 2 轮语音）。

---

## 双编码融合架构、时间位置预测与跨模态回复选择

SPECTRA 用一层轻量的**模态融合模块**串联两个强大的单模态编码底座：

- **文本编码器：** 12 层 Transformer，由 **RoBERTa-base** 初始化（$$d_h = 768$$），以 `</s>` 拼接多轮文本，并用可学习分段嵌入区分当前话语与历史上下文。
- **语音编码器：** 12 层 Transformer，由 **WavLM-base+** 初始化；前端采用 **8 层时序卷积**（在 WavLM 原 7 层卷积后新增 1 层 512 通道、卷积核 5、步长 5 的卷积），将语音压缩为约 200ms 覆盖、100ms 步长的声学词元，并将最近两轮语音拼接为 $$[\text{CLS}]\, f_{i-1}\, [\text{SEP}]\, f_i$$。
- **模态融合模块：** 单层自注意力 Transformer，为拼接后的文本与语音特征注入可学习模态嵌入 $$\mathbf{e}_{m,0}$$ 与 $$\mathbf{e}_{m,1}$$，输出联合跨模态表示。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/architecture.png' | relative_url }}" alt="SPECTRA 整体架构图：文本编码器、语音编码器、模态融合层以及时间位置预测与四分类跨模态回复选择任务">
  <figcaption><strong>图 2：</strong>SPECTRA 架构总览。左侧为两大核心预训练任务：回归 [0, 1] 词级起止时间的时间位置预测（TPP）与四分类跨模态回复选择（CRS）；右侧为双编码器与联合融合层的四目标协同优化。</figcaption>
</figure>

在常规的**跨模态掩码语言建模（$$\mathcal{L}_{\text{CMLM}}$$，15% 动态掩码）**与**跨模态掩码声学建模（$$\mathcal{L}_{\text{CMAM}}$$，连续帧掩码 + MAE 损失）**之外，SPECTRA 引入了两项专为口语对话量身定制的预训练目标：

1. **时间位置预测（Temporal Position Prediction，TPP）：** 针对最近两轮中每个词 $$\mathbf{w}_{ij}$$ 及其波形起止时间 $$(s_{ij}, e_{ij})$$，取融合后该词首尾 token 的表征 $$\mathbf{h}_{s_{ij}}, \mathbf{h}_{e_{ij}}$$，回归经最大音频长度 $$L_a$$ 归一化至 $$[0, 1]$$ 的起止时刻：
   $$\mathcal{L}_{\text{TPP}}(\mathbf{w}_{ij}) = \frac{1}{2}\!\left[\left(\mathbf{W}_{\text{start}}\mathbf{h}_{s_{ij}} - \frac{s_{ij}}{L_a}\right)^2 + \left(\mathbf{W}_{\text{end}}\mathbf{h}_{e_{ij}} - \frac{e_{ij}}{L_a}\right)^2\right]$$
   文本词元若不去精准关注对应声学帧，根本无从猜出自己出现在音频的第几秒——这迫使融合层真正打通词级跨模态注意力。
2. **跨模态回复选择（Cross-modal Response Selection，CRS）：** 将文本对话中的回复选择推广至双模态，对当前轮构造四类样本——（0）真实图文匹配正例、（1）仅随机替换文本、（2）仅随机替换语音、（3）文本与语音同时替换——在句首 `<s>` 表征上执行四分类交叉熵损失 $$\mathcal{L}_{\text{CRS}}$$。

四项任务在 8 张 A100 GPU 上联合预训练 100 轮：

$$\mathcal{L} = \alpha \mathcal{L}_{\text{TPP}} + \mathcal{L}_{\text{CRS}} + \mathcal{L}_{\text{CMLM}} + \mathcal{L}_{\text{CMAM}}$$

---

## 横跨四大口语对话任务与五大基准的全面突破

我们将同一份 SPECTRA 预训练权重微调到**四类口语对话任务、五个公开基准**上：多模态情感分析（**MOSI**、**MOSEI**）、对话情绪识别（**IEMOCAP** 六分类）、口语意图理解（**MIntRec** 二十分类）以及口语对话状态追踪（**SpokenWOZ**）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">下游任务与消融对比</div>
      <div class="widget-title">SPECTRA 在五大口语对话基准上对比专用 SOTA、预训练基线与消融设置</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="sota">对比历史 SOTA</button>
      <button class="w-btn" type="button" data-w-tab="pretrain">对比预训练基线</button>
      <button class="w-btn" type="button" data-w-tab="ablation">预训练目标与历史消融</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="sota">
    <div class="bar-row"><div class="bar-meta"><span><strong>MOSI（MSA，Acc<sub>2</sub>）</strong> — SPECTRA 对比 MIB SOTA 84.40</span><strong>87.50 (+3.10)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MOSEI（MSA，Acc<sub>2</sub>）</strong> — SPECTRA 对比 BBFN SOTA 86.20</span><strong>87.34 (+1.14)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MIntRec（SLU，Acc<sub>20</sub>）</strong> — SPECTRA 对比 MAG-BERT SOTA 72.16</span><strong>73.48 (+1.32)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>IEMOCAP（ERC，六分类 Acc）</strong> — SPECTRA 对比 M2FNET SOTA 66.52</span><strong>67.94 (+1.42)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:75%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SpokenWOZ（DST，JGA）</strong> — SPECTRA 对比 SPACE+WavLM+TripPy 20.90</span><strong>21.96 (+1.06)</strong></div><div class="bar-track"><div class="bar-val" style="width:52%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="pretrain">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPECTRA（960h）</strong> — MOSI 87.50 · MOSEI 87.34 · IEMOCAP 67.94 · MIntRec 73.48</span><strong>21.96 SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>RoBERTa（纯文本）— MOSI 85.67 · MOSEI 85.88 · IEMOCAP 64.53 · MIntRec 71.24</span><strong>20.76 SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CTAL（960h 语音-文本）— MOSI 72.56 · MOSEI 80.77 · IEMOCAP 55.12 · MIntRec 53.26</span><strong>15.79 SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WavLM（纯语音）— MOSI 65.85 · MOSEI 77.90 · IEMOCAP 46.90 · MIntRec 16.63</span><strong>— SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ablation">
    <div class="bar-row"><div class="bar-meta"><span><strong>完整 SPECTRA（960h，7 轮历史）</strong> — MOSI 87.50 · MIntRec 73.48 · SpokenWOZ 21.96</span><strong>67.94 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去除 TPP（设置 c）— MOSI 85.52 (-1.98) · MIntRec 71.69 (-1.79) · SpokenWOZ 20.87</span><strong>66.15 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>缩减至 360h 数据（设置 b）— MOSI 85.98 · MIntRec 72.36 · SpokenWOZ 20.34</span><strong>66.01 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去除 CRS（设置 d）— MOSI 87.35 · MIntRec 72.58 · SpokenWOZ 20.45 (-1.51)</span><strong>65.94 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val sage" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>仅保留 1 轮历史（设置 e）— MOSI 87.20 · MIntRec 73.03 · SpokenWOZ 19.78 (-2.18)</span><strong>64.98 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>无多模态预训练（设置 a）— MOSI 82.16 · MIntRec 69.21 · SpokenWOZ 17.59</span><strong>33.17 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val muted" style="width:42%"></div></div></div>
  </div>
</div>

可视化 SPECTRA 融合层全部 12 个自注意力头，直观解释了 TPP 为何立竿见影：在 TPP 约束下，文本 token 与声学帧之间呈现出密集的跨模态交互连线（图 3）；而去掉 TPP 后，两个模态几乎各自闭环、互不关注——导致 MIntRec 测试集中 *“I am going to sit in traffic for 45 minutes and return this.”*（真实意图 `Leave`）与 *“That's Tommy. He's lead organizer, total badass.”*（真实意图 `Inform`）因缺失语气线索而被误判为 `Complain` 与 `Praise`。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/align_spectra.png' | relative_url }}" alt="SPECTRA 模态融合层全部 12 个注意力头的自注意力可视化，展示文本与语音之间丰富的跨模态交互">
  <figcaption><strong>图 3：</strong>MIntRec 测试样本在 SPECTRA 融合层 12 个注意力头上的自注意力权重可视化。时间位置预测激发出丰富的跨模态连接，使模型能够借助声学韵律纠正仅凭文本容易误判的意图。</figcaption>
</figure>

---

## 显式时序对齐对语音大模型的启示

SPECTRA 的系统消融为后续语音-语言基座模型沉淀了三条清晰规律：

- **缺乏跨模态预训练的简单拼接极易崩塌。** 直接在单模态 RoBERTa + WavLM 上随机初始化融合层（`设置 a`），MOSI 大跌 `5.34` 点，IEMOCAP 更是直接从 `67.94%` 塌陷到 `33.17%`。
- **词级时间对齐是激活跨模态注意力的钥匙。** 去掉 `TPP` 会导致全部五个基准同步滑落（MOSI `-1.98`、MIntRec `-1.79`、SpokenWOZ `-1.09`），且融合层注意力明显退化为文本与语音各自孤立。
- **多轮预训练目标精准服务于真实对话场景。** 去掉 `CRS` 或把历史轮数从 7 轮砍到 1 轮，对单句为主的 MOSI/MOSEI 影响甚微，却令多轮对话基准 IEMOCAP（`-2.00` / `-2.96`）与 SpokenWOZ（`-1.51` / `-2.18`）显著受损。

完整 ACL 2023 论文请见 [arXiv:2305.11579](https://arxiv.org/abs/2305.11579)，预训练权重与代码开源于 [github.com/AlibabaResearch/DAMO-ConvAI/tree/main/SPECTRA](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/SPECTRA)。
