---
layout: post
featured: false
category_key: speech
category_label: "语音与多模态"
title: "SpokenWOZ：面向口语任务型对话的大规模语音-文本基准"
seo_title: "SpokenWOZ（NeurIPS 2023）：面向口语任务型对话的大规模语音-文本基准"
subtitle: "文本对话模型在书面 MultiWOZ 上屡创新高，一到真实电话场景却被 ASR 噪声、跨轮自纠与隐含推理拖垮。SpokenWOZ 采集了 249 小时真实人人通话与 20.3 万轮标注对话，暴露了当前最优追踪模型 JGA 仅 25.65% 的巨大鸿沟。"
card_summary: "包含 249 小时真实通话、5,700 段对话与 20.3 万轮标注的大规模语音-文本任务型对话基准，提出跨轮槽位与推理槽位挑战，揭示书面模型与零样本 LLM 在真实口语中的瓶颈。"
date: 2023-12-10 08:55:00 +0800
permalink: /blog/spokenwoz-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "NeurIPS 2023"
read_time: "约 6 分钟"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "精密声学时间网格上对齐的双通道水彩语音波形，配有灰蓝与陶土色调的节奏刻度"
description: "NeurIPS 2023 Datasets & Benchmarks 论文 SpokenWOZ 研究博客：249 小时人人电话录音、5,700 段多领域对话、跨轮槽位与推理槽位挑战，以及语音-文本双模态对齐基线分析。"
keywords: ["SpokenWOZ", "口语任务型对话", "语音文本基准", "对话状态追踪", "跨轮槽位", "WavLM", "NeurIPS 2023", "林廷恩"]
tags: ["口语对话", "语音文本基准", "对话状态追踪", "NeurIPS 2023"]
paper_title: "SpokenWOZ: A Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue Agents"
paper_url: "https://arxiv.org/abs/2305.13040"
code_url: "https://spokenwoz.github.io/"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spokenwoz/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spokenwoz/"
  - lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
  - lang: "x-default"
    url: "/blog/spokenwoz/"
faqs:
  - q: "与早期口语任务型对话数据集相比，SpokenWOZ 的规模与独特性在哪里？"
    a: "SpokenWOZ 包含 8 个领域、5,700 段人人多轮通话、203,074 轮对话以及 249 小时完整音频（训练 4,200 / 验证 500 / 测试 1,000）。相比之下，DSTC2 仅含 1,612 段单领域人机对话，DSTC10 仅 107 段对话且缺乏原始音频。"
  - q: "什么是 SpokenWOZ 提出的跨轮槽位（Cross-turn Slot）与推理槽位（Reasoning Slot）？"
    a: "跨轮槽位指用户在 profile 领域分多轮报出手机号、证件号、姓名、邮箱或车牌等长信息，且常伴随局部自纠；推理槽位则要求模型根据口语间接表达完成时间、数学或语义推理（例如从“我、父母和祖父母”推算出 5 人）。"
  - q: "为何书面 MultiWOZ 强基线与零样本 LLM 在 SpokenWOZ 上大幅下滑？"
    a: "SPACE 在书面 MultiWOZ 上可达 57.5% JGA 和 110.95 综合分，但在 SpokenWOZ 上骤降至 22.73% JGA 与 79.84 端到端综合分。零样本 InstructGPT-003 在给定标准状态时策略优化 INFORM 达 78.20，端到端却跌至 25.30，主要受限于状态幻觉与 ASR 噪声直抄。"
  - q: "引入语音-文本词级对齐能带来多大提升？"
    a: "在 SPACE 基础上融入词级时间对齐的 WavLM 语音特征（SPACE+WavLM align），将 JGA 从 22.73% 提升至 25.65%（+2.92），端到端成功率从 50.60% 提升至 52.10%（综合分 79.84 → 82.32），并在普通、推理、ASR 敏感与跨轮四类槽位上全面增益。"
bibtex: |
  @inproceedings{si2023spokenwoz,
    title={SpokenWOZ: A Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue Agents},
    author={Si, Shuzheng and Ma, Wentao and Gao, Haoyu and Wu, Yuchuan and Lin, Ting-En and Dai, Yinpei and Li, Hangyu and Yan, Rui and Huang, Fei and Li, Yongbin},
    booktitle={Advances in Neural Information Processing Systems (NeurIPS) Datasets and Benchmarks},
    year={2023},
    url={https://arxiv.org/abs/2305.13040}
  }
related_links:
  - title: "SPECTRA（ACL 2023）"
    url: "/blog/spectra-zh/"
    note: "显式词级时间对齐的语音-文本对话预训练模型，并直接在 SpokenWOZ 上取得突破。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh/"
    note: "面向真实电话客服的工业级全双工轮转控制、反馈语选择与打断检测框架。"
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh/"
    note: "跨语言零样本全模态对齐与实时情感语音合成开源大模型。"
---

过去多年里，MultiWOZ 等主流任务型对话（TOD）基准几乎都依赖众包人员在网页端“打字”构建。这套流程让数据规模迅速放大，却掩盖了落地真实语音助手时最棘手的事实：**人类说话的方式和打字截然不同**。

打通一通客服电话时，用户会停顿犹豫、随口回一句 *“hmm”* 反馈语、分三四轮慢慢报完一串身份证号、两轮之后才改口纠正其中一位数字，而自动语音识别（ASR）还会顺手引入各种同音错词。此前的口语 TOD 数据集要么规模太小（ATIS 仅 41 段、DSTC10 仅 107 段），要么局限于单领域人机交互（DSTC2 为 1,612 段），或者干脆不提供原始人人通话音频。在 **SpokenWOZ**（NeurIPS 2023 Datasets & Benchmarks）中，我们构建了一个包含 **5,700 段人人通话、203,074 轮交互、249 小时双模态音频** 的大规模口语任务型对话基准。

---

## 把 Wizard-of-Oz 搬进真实电话线

SpokenWOZ 继承了 MultiWOZ 的全部 7 个领域（餐厅、酒店、景点、出租车、火车、医院、警局），并新增第 8 个领域 **profile（个人信息）**，模拟客服在确认预订时收集姓名、电话、证件号、邮箱与车牌号的真实业务流。

我们没有用朗读书面脚本的方式造数据，而是历时 8 个多月，搭建了配套在线查询数据库，组织真实电话通话采集。从 **1,520** 名报名者中经过任务完成度与通话自然度资格测试，仅筛选出 **250 名合格参与者**（通过率 16.4%），覆盖南非（45.61% 对话）、中国（36.84%）、加拿大（8.77%）与新加坡（8.77%）四个国家，确保口音与表达风格足够多元。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/construction.png' | relative_url }}" alt="SpokenWOZ 双阶段构建与质量控制流程：电话音频采集与对话状态标注">
  <figcaption><strong>图 1：</strong>SpokenWOZ 构建流程。上半部分通过实时电话通话与在线数据库采集人人音频并做众包质检；下半部分由 15 名经过三周培训的标注员对照音频与 ASR 转写进行状态与动作标注，经规则脚本、全检与 10% 抽检把控质量（轮级准确率超 97%）。</figcaption>
</figure>

两项关键设计让 SpokenWOZ 同时服务于抗噪对话建模与双模态语音研究：

- **保留用户侧真实 ASR 噪声与词级时间戳：** 坐席回复由标注员对照音频清理为干净文本，而用户话语刻意保留真实商用 ASR 的转写结果与词级起止时间——由此引入的是 *“lavelle lodge”*（实际 *“lovell lodge”*）、*“bangkok cutting”*（实际 *“bangkok city”*）这类真实声学误识，而非人工伪造的拼写错误。
- **三层严格质检：** 15 名通过全对资格考试的标注员同时参考音频和转写，标注干净的对话状态与对话动作（新增口语专属动作 `backchannel`）；任何批次在 10% 随机抽检中若轮级准确率低于 **97%** 即打回重审（对比书面 MultiWOZ 有超过 40% 的轮次存在待修正错误）。

与书面 MultiWOZ（8,438 段对话、115,424 轮）相比，SpokenWOZ 用 5,700 段对话产生了**近两倍的对话轮数**（203,074 轮，平均每段 **35.5 轮**、每轮约 **11.2 个词**），清晰呈现出真实口语“短话语、多来回”的分布特征。

---

## 跨轮槽位、口语推理与语音-文本对齐基线

对 249 小时通话的深入剖析表明，ASR 错误只是冰山一角。口语天生是**逐词增量式**产出的，这催生了书面数据集中极少出现的两类新挑战：

- **跨轮槽位追踪（Cross-turn Slot）：** 在 `profile` 领域的 5 个槽位（电话、证件号、姓名、邮箱、车牌号）中，用户几乎从不一口气念完长字符串，而是分段报出（如 *“5 2 5 8”* → *“5 7 6 3”* → *“7 5 2 5”*）并在后续轮次精细更正局部数字（*“I'm sorry, 7 5 to 4”*，将 `525857637525` 局部改写为 `525857637524`）。模型不仅要跨轮拼接，还要具备精准局部修改能力。
- **推理槽位追踪（Reasoning Slot）：** 日常口语充满间接指代，覆盖**时间推理**（*“今天周五……我们明天到”* → `Bookday = Saturday`）、**数学推理**（*“我、父母和祖父母”* → `5` 人）与**语义推理**（*“提供寿司”* → `Restaurant-Type = Japanese`）。

当 ASR 丢字或将专名听错时，纯文本模型无从补救。为此，我们在预训练对话模型 **SPACE** 的基础上接入 **WavLM** 语音编码器，提出 **SPACE+WavLM align**：利用 SpokenWOZ 提供的词级时间戳，将用户侧文本词嵌入与对应时间段的 WavLM 语音特征逐词对齐相加，再统一送入解码器生成对话状态与系统回复。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/architecture.png' | relative_url }}" alt="SPACE+WavLM align 双模态架构图：通过词级时间对齐融合 SPACE 文本嵌入与 WavLM 语音嵌入">
  <figcaption><strong>图 2：</strong><strong>SPACE+WavLM align</strong> 模型架构。保留 SPACE 完整对话上下文的文本建模方式，同时将用户话语的 WavLM 语音表征按词级时间戳对齐叠加到文本词嵌入上，实现双模态状态追踪与回复生成。</figcaption>
</figure>

---

## 强基线与大模型在真实口语下的集体失速

我们在**对话状态追踪（JGA）**、**策略优化（给定标准状态与数据库）**与**端到端建模（INFORM、SUCCESS、BLEU 与综合分 `Comb = (INFORM + SUCCESS) × 0.5 + BLEU`）**三项核心任务上，系统评测了纯文本模型（`BERT+TripPy`、`UBAR`、`GALAXY`、`SPACE`）、双模态模型（`SPACE+WavLM+TripPy`、`SPACE+WavLM`、`SPACE+WavLM align`）以及零样本大模型（`ChatGPT` 与 `InstructGPT-003`）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">基准评测结果</div>
      <div class="widget-title">SpokenWOZ 评测对比：对话状态追踪、端到端建模与策略优化</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">状态追踪 (JGA)</button>
      <button class="w-btn" type="button" data-w-tab="e2e">端到端建模 (Comb)</button>
      <button class="w-btn" type="button" data-w-tab="policy">策略优化 (Comb)</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="dst">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — 去除跨轮槽位：28.15%</span><strong>25.65% JGA</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — 去除跨轮槽位：27.34%</span><strong>24.09% JGA</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE（纯文本；书面 MultiWOZ 为 57.5%）— 去跨轮：26.99%</span><strong>22.73% JGA</strong></div><div class="bar-track"><div class="bar-val" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — 去除跨轮槽位：23.51%</span><strong>20.54% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:75%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE+WavLM+TripPy（抽取式 + 音频）— 去跨轮：20.90%</span><strong>18.71% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT+TripPy — 去除跨轮槽位：15.58%</span><strong>14.78% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:54%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003 / ChatGPT（零样本）— 去跨轮：16.49% / 16.30%</span><strong>14.15% / 13.75%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:51%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="e2e">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — INFORM 68.30 · SUCCESS 52.10 · BLEU 22.12</span><strong>82.32 Comb</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — INFORM 67.20 · SUCCESS 51.30 · BLEU 21.46</span><strong>80.71 Comb</strong></div><div class="bar-track"><div class="bar-val sage" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE（纯文本；书面 MultiWOZ 为 110.95）— INFORM 66.40 · SUCCESS 50.60</span><strong>79.84 Comb</strong></div><div class="bar-track"><div class="bar-val" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GALAXY — INFORM 65.80 · SUCCESS 38.50 · BLEU 20.10</span><strong>72.25 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — INFORM 60.20 · SUCCESS 47.40 · BLEU 9.90</span><strong>63.70 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003（零样本）— INFORM 25.30 · SUCCESS 18.50 · BLEU 6.13</span><strong>28.03 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT（零样本）— INFORM 23.40 · SUCCESS 13.80 · BLEU 3.59</span><strong>22.19 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:25%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="policy">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — INFORM 77.20 · SUCCESS 59.20 · BLEU 19.81</span><strong>88.01 Comb</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — INFORM 76.80 · SUCCESS 58.40 · BLEU 18.54</span><strong>86.14 Comb</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE — INFORM 76.00 · SUCCESS 57.60 · BLEU 18.72</span><strong>85.52 Comb</strong></div><div class="bar-track"><div class="bar-val" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003（给定标准状态）— INFORM 78.20 · SUCCESS 56.90 · BLEU 7.72</span><strong>75.27 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GALAXY — INFORM 70.60 · SUCCESS 42.20 · BLEU 16.52</span><strong>72.92 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — INFORM 62.50 · SUCCESS 48.10 · BLEU 9.69</span><strong>64.99 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT（给定标准状态）— INFORM 73.40 · SUCCESS 39.50 · BLEU 4.58</span><strong>61.03 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:65%"></div></div></div>
  </div>
</div>

为进一步定位失分根源，我们提出了 **MAMS Acc（宏平均提及槽位准确率）**，将 36 个追踪槽位拆解为普通槽位、推理槽位、ASR 敏感槽位（餐厅/酒店/景点名称）和跨轮槽位四类进行细粒度诊断。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/acc.png' | relative_url }}" alt="SPACE、SPACE+WavLM 与 SPACE+WavLM align 在四类槽位上的 MAMS Acc 对比柱状图">
  <figcaption><strong>图 3：</strong>四类槽位的 MAMS Acc 拆解。普通槽位与推理槽位准确率可达 60%–80%，但 ASR 敏感专名（约 24%–29%）与跨轮槽位（约 18%–21%）成为核心瓶颈；引入词级对齐语音后，四类槽位均获得稳定提升。</figcaption>
</figure>

---

## 面向真实口语对话系统的四条启示

从有监督模型、双模态基线到零样本大模型的全面实测，SpokenWOZ 揭示了四条清晰的工程与研究启示：

- **书面基准严重高估了模型在真实语音场景的可用度。** 同一个 `SPACE` 模型在书面 MultiWOZ 上取得 `57.5%` JGA 与 `110.95` 综合分，在 SpokenWOZ 上却跌至 `22.73%` JGA 与 `79.84` 综合分；即便最强的双模态对齐基线，端到端任务完成率（SUCCESS）也仅有 `52.1%`。
- **细粒度语音-文本对齐显著优于纯文本级联。** 直接拼接 WavLM 特征即可将 JGA 由 `22.73%` 推至 `24.09%`，加入词级时间对齐（`SPACE+WavLM align`）进一步达到 `25.65%`，并能借助声学线索把 ASR 误识的 *“work worth house”* 纠正回 *“warkworth house”*。
- **生成式追踪天然比抽取式方法更契合口语。** 跨轮拼接值、隐含推算结果与 ASR 噪声词往往并不以完整子串形式出现在转写文本中，因此生成式模型（`UBAR` `20.54%`、`SPACE` `22.73%`）全面胜过基于拷贝的 `TripPy` 系列（`14.78%`–`18.71%`）。
- **对话状态追踪是纯文本大模型的真正短板。** 只要提供准确的对话状态，`InstructGPT-003` 在策略优化中的 INFORM 就能达到 `78.20`（SUCCESS `56.90`）；一旦让它直接基于含噪转写做端到端追踪，槽位幻觉与对 ASR 错词的盲目复述会让 INFORM 暴跌至 `25.30`（SUCCESS `18.50`）。

完整 NeurIPS 2023 论文请见 [arXiv:2305.13040](https://arxiv.org/abs/2305.13040)，数据集、代码与榜单发布于 [spokenwoz.github.io](https://spokenwoz.github.io/)。
