---
layout: post
featured: false
category_key: rl
category_label: "强化学习"
title: "Masked Thought：随机掩码部分思维链以增强大语言模型数学推理"
seo_title: "Masked Thought（ACL 2024）：随机掩码部分思维链以增强大语言模型数学推理"
subtitle: "提升大模型数学推理通常依赖昂贵的外部监督——GPT-4 蒸馏、人工标注或大规模拒绝采样。Masked thought Fine-Tuning（MFT）只需修改几行 SFT 代码，在思维链中随机掩码部分 token，即可在零额外数据下将 Llama-2-7B 的 GSM8K 提升 +5.5、抗干扰 GSM-IC 提升 +11.2。"
card_summary: "微调时随机掩码部分思维链 token 以打破短距离依赖捷径，零额外数据媲美 46K RFT 自采样（GSM8K +5.5、GSM-IC +11.2），并可与 MetaMathQA、MathInstruct 稳定叠加。"
date: 2024-08-14 08:55:00 +0800
permalink: /blog/masked-thought-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2024"
read_time: "约 6 分钟"
math: true
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "跨越峡谷的石阶与半透明虚线掩码块，金色与陶红色弧线跨越缺口连接远端推理节点"
description: "ACL 2024 论文 Masked Thought 研究博客：通过在 SFT 阶段随机掩码部分思维链步骤打破距离偏置，强化长距离与题干前提依赖，在 GSM8K、MATH、GSM-IC 及跨领域科学推理上取得稳定收益。"
keywords: ["Masked Thought", "MFT", "数学推理", "思维链", "暴露偏置", "距离偏置", "SFT 正则化", "GSM8K", "ACL 2024", "林廷恩"]
tags: ["数学推理", "思维链", "正则化", "ACL 2024"]
paper_title: "Masked Thought: Simply Masking Partial Reasoning Steps Can Improve Mathematical Reasoning Learning of Language Models"
paper_url: "https://arxiv.org/abs/2403.02178"
code_url: "https://github.com/ChangyuChen347/MaskedThought"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/masked-thought/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/masked-thought/"
  - lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
  - lang: "x-default"
    url: "/blog/masked-thought/"
faqs:
  - q: "为什么在严谨的数学推理微调中加入随机噪声反而能提升准确率？"
    a: "标准教师强制 SFT 在训练时始终提供无误前缀，容易诱发距离偏置——模型过度依赖近处 token 走捷径而忽视原始题干。随机掩码部分思维链 token 会剪除局部捷径，迫使模型更多回归无掩码的题干前提与更早步骤，在 Llama-2-7B 上将 GSM8K 从 41.6 提至 47.1（+5.5），GSM-IC 从 48.0 跃升至 59.2（+11.2）。"
  - q: "MFT 与 RFT、MetaMathQA、MathInstruct 等数据增强方法是替代还是互补关系？"
    a: "完全互补。零额外数据时，MFT 在 7K GSM8K 上即可追平 46K RFT-100（Llama-2-7B：47.1 vs 47.6），在 Llama-2-13B 上甚至超过 47K RFT-100（56.2 vs 55.2）；直接叠加到增强语料上后，还能在 RFT-100 上再涨 +3.8 至 +5.2，在 MetaMathQA（Llama-2-7B：66.5 到 69.0）与 MathInstruct（56.2 到 59.8）上继续带来 +3.5 与 +3.6 增益。"
  - q: "推理任务上的有效正则化需要满足哪两条核心原则？"
    a: "对比 Dropout、NEFTune、Scheduled Sampling 与 MaskedLM 后我们发现两条缺一不可的原则：（1）仅对目标思维链中的部分 token 加噪，绝不扰动全部 token 或题干本身（全 token 加噪或掩码题干会跌至 30.6–41.3）；（2）被加噪位置应尽量抹除语义残留（使用 [mask]、随机词表替换、全零 Dropout 或极大噪声均能达到 46.5–47.2）。"
  - q: "实践中应如何设置 MFT 的掩码比例与训练调度？"
    a: "默认 p = 0.4 已表现稳健；若使用更高掩码率（最高至 0.8），从 0 开始线性预热（linear warm-up）可避免固定高掩码率导致的崩塌。由于去噪学习需要稍多步数，10K 以下小数据集建议训练 10 个 epoch，更大语料训练 5 个 epoch。"
bibtex: |
  @inproceedings{chen2024masked,
    title={Masked Thought: Simply Masking Partial Reasoning Steps Can Improve Mathematical Reasoning Learning of Language Models},
    author={Chen, Changyu and Wang, Xiting and Lin, Ting-En and Lv, Ang and Wu, Yuchuan and Gao, Xin and Wen, Ji-Rong and Yan, Rui and Li, Yongbin},
    booktitle={Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2024},
    url={https://arxiv.org/abs/2403.02178}
  }
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh/"
    note: "协同训练生成式验证器，以分步自然语言反馈精准纠偏推理轨迹。"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh/"
    note: "面向开放式强化学习的任务采样、轨迹引导与评分标准协同演化框架。"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh/"
    note: "面向主观偏好歧义的免标注动态奖励边界校准。"
---

多步数学推理容错率极低：哪怕一个数字算错或漏看一个条件，后续整条推导链都会随之崩塌。正因如此，主流推理增强路线几乎都在追求更干净、更昂贵的监督信号——人工细粒度标注、借助 GPT-4（`MathInstruct`）或 GPT-3.5-Turbo（`MetaMathQA`）蒸馏推理路径，或是大规模拒绝采样（`RFT`）。

在 **Masked Thought**（ACL 2024）中，我们尝试了截然相反的思路：不依赖任何外部强模型或新增语料，而是主动向思维链输入端注入**离散噪声**。只需在标准监督微调（SFT）上改动几行代码，**Masked thought Fine-Tuning（MFT）** 便会随机掩码推理步骤中的部分 token，同时仍要求模型预测完整的真实解答。仅用原始 7K GSM8K 微调 Llama-2-7B，MFT 就将 GSM8K 准确率从 **41.6 提升至 47.1（+5.5）**，并在混入大量干扰句的 **GSM-IC** 上从 **48.0 跃升至 59.2（+11.2）**——不生成一条新样本，就追平了 46K 规模的自采样 RFT 方案。

---

## 教师强制训练如何悄悄养出“短视捷径”

向讲究精确推导的思维链里加噪声，为什么反而能学得更准？根源在于标准 SFT 下的**距离偏置（distance bias）**——也就是暴露偏置（exposure bias）在多步推理中的典型表现。

SFT 阶段，模型看到的每一个历史思维链 token 都是完全正确的标准答案。由于 Transformer 允许任意 token 两两相连，模型很容易习得一条省力捷径：直接从紧邻的前几步算式和措辞里抄近路，而不再反复核对原始题干和更早推导出的前提。但到了测试推理阶段，前文全部由模型自己生成；只要近处几步出现轻微改写、条件遗漏或小算错，过度依赖局部上下文的模型就会顺着错路一路错下去。

为了定量验证这一机制，我们依次扰动序列中的数字 token，观察哪些后续 token 的预测随之改变。如图 1 所示，标准 SFT 的依赖关系高度堆积在 `10–100` token 的短距离区间内；换成 MFT 后，短距离依赖明显回落，而 `100–200` 与 `200–400` token 的长距离依赖大幅抬升，且思维链对原始数学题干的依赖全面增强。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/dist.png' | relative_url }}" alt="SFT 与 MFT 在思维链内部不同距离区间上的依赖 token 对数量对比直方图">
  <figcaption><strong>图 1：</strong>思维链内部数字 token 对的依赖距离分布。标准 SFT 高度集中于近距离（10–100 token），而 MFT 显著转向更长距离依赖（100–400 token），同时大幅增强对原始题干前提的依赖。</figcaption>
</figure>

前缀篡改探针实验让这种差异一目了然：面对第一步本应为 `16 - 3 = 13` 的题目，我们把前缀人为改成 `"16 eggs/day - n eggs/day"`（$n \in \{0,\dots,9\}$）。标准 SFT 有 **90%** 的情况盲目顺着错误前缀往下写（仅 `0.1` 的比例忠于题干 `16 - 3`）；而采用随机词表掩码的 MFT（`m = 0, r = 1`）完全不受近处篡改误导，忠实遵循原题前提 `16 - 3` 的比例达到 **100%**（`1.0`）。

---

## 统一的 Token 噪声框架与两条正则化原则

MFT 完全沿用标准 SFT 流程：预测目标保持未改动的真实解答 $$w^{gt}$$，且题干部分始终不做掩码（推理时题干本身无误），仅对目标思维链中的部分输入 token 施加噪声：

$$\mathcal{L}_{\text{MFT}} = -\sum_{t=1}^{T} \log p\big(w_t^{gt} \mid w_{1:t-1}^{s}\big)$$

$$w_i^{s} = \begin{cases} f(w_i^{gt}, n_i), & \text{if } M_i = 1 \\ w_i^{gt}, & \text{otherwise} \end{cases}, \qquad M_i \sim \text{Bernoulli}(p), \qquad n_i \sim \mathcal{N}$$

把 Dropout、NEFTune、Scheduled Sampling 与 MaskedLM 统一放进上述框架，在 Llama-2-7B / GSM8K（序列加噪概率固定为 $p = 0.4$）上逐项对比，我们总结出决定推理正则化成败的**两条黄金原则**：

1. **只对思维链中的部分 token 加噪——绝不对全部 token 或题干加噪。** 对所有位置统一加噪（$$M_i = 1$$）时，Dropout（`32.9–40.3`）与 NEFTune（`40.6–41.3`，$\alpha = 100$ 时更骤降至 `1.8`）全都低于 `41.6` 的 SFT 基线；若把掩码施加到源题干上，准确率同样大幅下滑（$p = 0.2$ 时 `36.3`，$p = 0.6$ 时 `30.6`）。
2. **被加噪位置的语义残留越少越好。** 一旦将噪声限定在部分思维链 token 上，真正关键的是彻底抹除该位置的局部语义提示，而非具体噪声形式。轻微扰动几乎无效（局部 Dropout $q = 0.1$ 仅 `39.0`；低温 Scheduled Sampling $\tau = 0.1$ 为 `41.7`）；但只要语义抹除足够彻底，不同机制竟殊途同归：`[mask]` 替换达 `46.7`、随机词表替换达 `47.1`、整维清零 Dropout（$q = 1$）达 `46.5`、极大尺度 NEFTune（$\alpha = 1{,}000$）达 `47.2`、高温 Scheduled Sampling（$\tau = 100$）达 `47.1`。

本质上，MFT 在训练期随机剪断了 Transformer 推理依赖图中的部分连边，堵住局部模式匹配捷径，迫使模型在每一步都从题干条件与更稳健的前序步骤中汇集证据。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/mask_rate.png' | relative_url }}" alt="Llama-2-7B 在 GSM8K 上不同掩码比例下固定掩码、线性预热掩码与 SFT 基线的准确率曲线">
  <figcaption><strong>图 2：</strong>Llama-2-7B（GSM8K）对掩码比例的敏感性分析。固定掩码率在 0.2–0.6 间表现良好，但到 0.8 时会急剧下跌；引入从 0 开始的线性预热（warm-up）后，即便掩码率高达 0.8 仍能稳守 0.46–0.47 区间。</figcaption>
</figure>

---

## 五大语料、双模型底座与抗干扰基准全面验证

我们在覆盖原始标注（`GSM8K`、`MATH`）、自采样增强（`GSM8K-RFT-100`、`GSM8K-RFT-U33`）与大模型蒸馏（GPT-4 CoT + PoT 构造的 `MathInstruct`、GPT-3.5-Turbo 构造的 `MetaMathQA`）的**五个训练数据集**上，使用 **Llama-2（7B / 13B）** 与 **Mistral-7B** 完成系统评测，所有主结果均为三次随机种子的零样本均值。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果对比</div>
      <div class="widget-title">MFT 在五大数学语料、RFT 协同、抗干扰 GSM-IC 与噪声消融中的表现</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="main">五大语料 GSM8K &amp; MATH</button>
      <button class="w-btn" type="button" data-w-tab="rft">零额外数据 vs. RFT 协同</button>
      <button class="w-btn" type="button" data-w-tab="gsmic">抗干扰能力（GSM-IC）</button>
      <button class="w-btn" type="button" data-w-tab="reg">噪声设计原则消融</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="main">
    <div class="bar-row"><div class="bar-meta"><span><strong>Mistral-7B · MetaMathQA (395K) — MFT</strong>（MATH 29.0 vs. SFT 28.2）</span><strong>79.5 (+1.5)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral-7B · MetaMathQA (395K) — SFT</span><strong>78.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Mistral-7B · MathInstruct (262K) — MFT</strong>（MATH <strong>41.0</strong> vs. SFT 39.6）</span><strong>77.0 (+2.1)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral-7B · MathInstruct (262K) — SFT</span><strong>74.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MetaMathQA (395K) — MFT</strong>（MATH 20.8 vs. SFT 19.8）</span><strong>69.0 (+3.5)</strong></div><div class="bar-track"><div class="bar-val" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MathInstruct (262K) — MFT</strong>（MATH 30.4 vs. SFT 28.8）</span><strong>59.8 (+3.6)</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · GSM8K (7K) — MFT</strong>（对比 SFT 41.6）</span><strong>47.1 (+5.5)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:57%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="rft">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · RFT-100 (47K) + MFT</strong> — GSM8K</span><strong>60.4 (+5.2)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · GSM8K (7K) + MFT</strong> — 零新增数据超越 47K RFT SFT</span><strong>56.2 (+3.5)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · RFT-100 (47K) + SFT（7K SFT 为 52.7）</span><strong>55.2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · RFT-100 (46K) + MFT</strong> — GSM8K</span><strong>51.4 (+3.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · RFT-100 (46K) + SFT</span><strong>47.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · GSM8K (7K) + MFT</strong> — 零新增数据追平 46K RFT</span><strong>47.1 (+5.5)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · GSM8K (7K) + SFT 基线</span><strong>41.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="gsmic">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · MFT</strong> — GSM-IC（58K 含干扰题）· GSM8K 56.2</span><strong>69.1 (+10.3)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · RFT-100 — GSM-IC · GSM8K 55.2</span><strong>63.3 (+4.5)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · SFT — GSM-IC · GSM8K 52.7</span><strong>58.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MFT</strong> — GSM-IC · GSM8K 47.1</span><strong>59.2 (+11.2)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · RFT-100 — GSM-IC · GSM8K 47.6</span><strong>52.2 (+4.2)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · SFT — GSM-IC · GSM8K 41.6</span><strong>48.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:55%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="reg">
    <div class="bar-row"><div class="bar-meta"><span><strong>局部思维链 NEFTune（α = 1000, p = 0.4）</strong> — 彻底抹除局部语义</span><strong>47.2 (+5.6)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MFT MaskedLM（m = 0, r = 1 随机词 / m = 1, r = 0 [mask]）</strong></span><strong>47.1 / 46.7</strong></div><div class="bar-track"><div class="bar-val sage" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>局部 Scheduled Sampling（τ = 100）/ 局部 Dropout（q = 1）</span><strong>47.1 / 46.5</strong></div><div class="bar-track"><div class="bar-val" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>标准 SFT 基线（Llama-2-7B，GSM8K）</span><strong>41.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>全 Token NEFTune（α = 5）/ 全 Token Dropout（q = 0.5）</span><strong>41.3 / 39.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>掩码源题干 Token（Dropout q = 1, p = 0.2 / 0.6）</span><strong>36.3 / 30.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:52%"></div></div></div>
  </div>
</div>

除主榜得分外，还有三项值得重点关注的细粒度发现：

- **更高的样本效率，而不只是靠拉长训练。** 在 `Mistral-7B + MathInstruct` 上对齐相同优化步数（图 3），MFT 从第 500 步到第 5,000 步全程压过 SFT，说明去噪正则同时提升了学习效率与最终上限，且对包含代码推理（Program-of-Thought）的数据同样生效。
- **抗干扰能力远超数据扩增。** 在加入无关干扰信息的 **GSM-IC**（58K 测试题）上，MFT 在 Llama-2-7B 与 13B 上分别暴涨 **+11.2**（`48.0 → 59.2`）和 **+10.3**（`58.8 → 69.1`），大幅领先耗费数万条自采样路径的 RFT-100（仅 `+4.2` / `+4.5`）。更扎实的题干依赖在嘈杂真实场景下红利尤为突出。
- **中间步骤更忠实，且精准作用于推理依赖。** 用 GPT-4 对 200 条 GSM8K 解答逐步骤核验显示，MFT 将分步准确率从 `0.516` 提升至 `0.540`，且未抬高“过程错答案对”的假阳性（`3` vs `2`）。在涵盖物理、生物、化学等非数学任务的跨领域推理集（`MMLU-S`、`GPQA`、`ARC`、`BBH`）上，当训练语料足够多元（`MathInstruct`）时，MFT 在 Mistral-7B 上将均分从 `49.1` 推至 **51.6（+2.5）**、Llama-2-7B 上从 `40.0` 推至 **40.9（+0.9）**；而在单一改写数据（`MetaMathQA` + Mistral-7B：`51.4 → 50.1`）及非推理对话集（`Alpaca`：`23.00` vs `23.00`）上的表现也印证了 MFT 并非靠拉长回复取巧，而是专攻强依赖结构的推理学习。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/trend.png' | relative_url }}" alt="Mistral-7B 在 MathInstruct 上微调时 SFT 与 MFT 随训练步数变化的 GSM8K 准确率曲线">
  <figcaption><strong>图 3：</strong>Mistral-7B 在 MathInstruct（MAmmoTH）上随训练步数演化的 GSM8K 准确率。MFT 在整个训练轨迹上始终领先 SFT，兼具更高的样本效率与更高的收敛上限。</figcaption>
</figure>

---

## 面向推理模型微调的实践启示

Masked Thought 揭示了一个常被忽略的训练现实：标准教师强制让推理微调留出了可观的“白给空间”——仅仅因为局部捷径太容易学。

- **掩码思维链，保留完整题干。** 保持题目本身干净，对约 40% 的思维链输入 token 施加随机掩码（高掩码率时搭配线性预热），几乎零工程成本即可在各类数学数据集上稳定收获 `+1.5` 至 `+5.5` 增益。
- **与数据增强叠加而非二选一。** 零新增样本时 MFT 即可追平或超越 46K–47K 的 RFT-100，叠加在 RFT、MetaMathQA 或 MathInstruct 上还能继续叠加 `+1.5` 至 `+5.2` 的净提升。
- **从依赖结构审视正则化。** 在多步推理场景中，只看干净测试集容易掩盖短视过拟合；引入长距离依赖诊断与抗干扰评测（如 `GSM-IC`），能更早暴露模型是否真正读懂了题干前提。

完整 ACL 2024 论文请见 [arXiv:2403.02178](https://arxiv.org/abs/2403.02178)，代码已开源于 [github.com/ChangyuChen347/MaskedThought](https://github.com/ChangyuChen347/MaskedThought)。
