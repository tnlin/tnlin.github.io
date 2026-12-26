---
layout: post
featured: false
category_key: open-world
category_label: "开放世界 NLP"
title: "DeepUnk：以大间隔余弦损失驱动的深度未知意图检测"
seo_title: "DeepUnk（ACL 2019）：基于大间隔余弦损失的深度未知意图检测"
subtitle: "标准 Softmax 交叉熵只要求分类器把已知意图线性分开，留下的松散特征簇很容易把语义相近的未知意图藏在其中。DeepUnk 引入大间隔余弦损失（LMCL）在超球面上收紧类内紧致度、拉大类间角度间隔，再配合局部离群因子（LOF）检测未知意图，在 SNIPS 上最高领先 DOC 16.2 个 Macro-F1。"
card_summary: "开放世界对话意图检测奠基工作：第一阶段用大间隔余弦损失（LMCL）训练 BiLSTM 提取紧致判别表征，第二阶段以局部离群因子（LOF）零 OOD 样本检测未知意图，在 SNIPS 50% 已知类上达到 84.1 Macro-F1。"
date: 2019-07-29 08:55:00 +0800
permalink: /blog/deepunk-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2019"
read_time: "约 5 分钟"
math: true
cover: /images/blog/deepunk/cover.jpg
cover_alt: "超球面上由清晰余弦间隔分隔的彩色扇区紧致包裹已知意图样本点，红色菱形未知离群点孤立落于扇区缝隙之中"
description: "ACL 2019 论文 DeepUnk（Deep Unknown Intent Detection with Margin Loss）研究博客：以大间隔余弦损失（LMCL）优化 BiLSTM 意图特征几何结构，并结合局部离群因子（LOF）实现无 OOD 样本的未知意图检测。"
keywords: ["DeepUnk", "未知意图检测", "大间隔余弦损失", "LMCL", "局部离群因子", "开放世界分类", "对话系统", "ACL 2019", "林廷恩"]
tags: ["未知意图检测", "间隔损失", "对话系统", "ACL 2019"]
paper_title: "Deep Unknown Intent Detection with Margin Loss"
paper_url: "https://aclanthology.org/P19-1548.pdf"
code_url: "https://github.com/thuiar/DeepUnkID"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/deepunk/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/deepunk-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/deepunk-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/deepunk/"
  - lang: "zh-Hans"
    url: "/blog/deepunk-zh/"
  - lang: "zh-Hant"
    url: "/blog/deepunk-zh-tw/"
  - lang: "x-default"
    url: "/blog/deepunk/"
faqs:
  - q: "为什么标准 Softmax 交叉熵难以胜任未知意图检测？"
    a: "Softmax 只关心已知训练样本是否落在正确分类超平面的一侧，并不约束同一类样本在特征空间里是否紧密聚拢、不同类之间是否留足空白。结果是语义相近的未知意图很容易混进松散的已知类区域中。"
  - q: "DeepUnk 如何通过大间隔余弦损失（LMCL）重塑意图特征空间？"
    a: "DeepUnk 对 BiLSTM 句向量与分类器权重同时做 L2 归一化，将其投影到超球面上，并在真实类别的余弦相似度上减去固定角度间隔（m = 0.35，缩放系数 s = 30），迫使模型同步最小化类内方差、最大化类间方差，在类间留出低密度空隙。"
  - q: "训练阶段完全没有未知意图样本，DeepUnk 测试时如何做出拒识？"
    a: "在仅用已知意图和 LMCL 训练好 128 维 BiLSTM 特征提取器后，DeepUnk 将深层句向量送入基于密度的局部离群因子（LOF）。若一条测试查询的局部可达密度明显低于其 k 个已知近邻，即判定为未知意图。"
  - q: "相比 Softmax 与 DOC，DeepUnk 带来了多大幅度的提升？"
    a: "在 SNIPS 的 25% / 50% / 75% 已知类设定下，DeepUnk——即 LOF (LMCL)——分别取得 79.2 / 84.1 / 78.8 的未知意图 Macro-F1，领先 DOC 达 +6.7 / +16.2 / +14.9 个点，也比 LOF (Softmax) 高出 +3.2 / +14.7 / +13.0 个点；在单领域不均衡的 ATIS 上同样全面领先（69.6 / 63.4 / 39.6）。"
bibtex: |
  @inproceedings{lin2019deepunk,
    title={Deep Unknown Intent Detection with Margin Loss},
    author={Lin, Ting-En and Xu, Hua},
    booktitle={Proceedings of the 57th Annual Meeting of the Association for Computational Linguistics (ACL)},
    pages={5491--5496},
    year={2019},
    url={https://aclanthology.org/P19-1548/}
  }
related_links:
  - title: "SMDN（KBS 2019）"
    url: "/blog/smdn-zh/"
    note: "免改构后处理方案：融合 SofterMax 温度校准与 LOF。"
  - title: "ADB（AAAI 2021）"
    url: "/blog/adb-zh/"
    note: "基于 BERT 特征空间的自适应球形决策边界。"
  - title: "CDAC+（AAAI 2020）"
    url: "/blog/cdac-zh/"
    note: "从未知意图拦截迈向端到端新意图聚类发现。"
---

任务型对话系统总是在封闭的已知意图集合上训练，却不得不面对开放世界中源源不断的新表达。在训练阶段**拿不到任何未知意图样本**的前提下准确识别这些新诉求，既是避免系统乱答误操作的安全阀，也是发现新业务机会的雷达。

把未知意图检测建模为 $(m+1)$ 类**开放世界分类**问题——正确归类 $m$ 个已知意图，同时把与所有已知类都格格不入的查询归入第 $(m+1)$ 类“未知意图”——避开了采集 OOD 数据和离散文本对抗生成的痛点。此前的代表工作 **DOC** 通过将输出层改为 1-vs-rest Sigmoid 并收紧统计概率阈值取得了突破，但当未知意图与已知意图语义接近时依然吃力。在 **DeepUnk**（ACL 2019）中，我们指出了背后的几何根源：**标准 Softmax 损失从不要求学出的特征“类内紧致、类间疏离”。** 将损失替换为**大间隔余弦损失（LMCL）**并衔接**局部离群因子（LOF）**，特征空间本身的几何结构就成了敏锐的未知意图探测器。

---

## 用大间隔余弦损失雕琢紧致的角度簇

DeepUnk 采用清晰的两阶段架构（图 1）：先仅凭已知意图学出高判别力的深层句向量，再在测试阶段通过局部密度完成未知意图检测。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/architecture.png' | relative_url }}" alt="DeepUnk 两阶段架构：第一阶段用大间隔余弦损失训练 BiLSTM 提取深层特征，第二阶段用 LOF 检测未知意图">
  <figcaption><strong>图 1：</strong>DeepUnk 两阶段架构。第一阶段以 GloVe 初始化的 BiLSTM 编码输入语句（如 <em>"Play music from 1950"</em>），在大间隔余弦损失（LMCL）监督下学习判别特征；测试阶段将深层向量输入局部离群因子（LOF）识别未知意图。</figcaption>
</figure>

### 第一阶段：结合 LMCL 的 BiLSTM 意图特征提取

给定长度为 $\ell$、词向量序列为 $$v_{1:\ell}$$ 的用户语句，我们用输出维度为 128 的双向 LSTM 拼接前向末态与后向首态作为整句语义表示 $x$：

$$\overrightarrow{x_t} = \text{LSTM}(v_t, \overrightarrow{c_{t-1}}), \qquad \overleftarrow{x_t} = \text{LSTM}(v_t, \overleftarrow{c_{t+1}}), \qquad x = [\overrightarrow{x_\ell}; \overleftarrow{x_1}]$$

在标准 Softmax 交叉熵下，只要各已知类线性可分——尤其是在跨领域数据集上——梯度便迅速衰减，同类样本依然松散分布。受人脸识别角度间隔损失的启发，我们将 Softmax 替换为**大间隔余弦损失（LMCL）**（Wang et al., 2018），对特征与权重向量同时做 L2 归一化，并在真实类别的余弦值上强行减去一个角度间隔 $m$：

$$\mathcal{L}_{\text{LMC}} = \frac{1}{N} \sum_{i} -\log \frac{e^{s \cdot (\cos(\theta_{y_i, i}) - m)}}{e^{s \cdot (\cos(\theta_{y_i, i}) - m)} + \sum_{j \neq y_i} e^{s \cdot \cos(\theta_{j, i})}}$$

$$\cos(\theta_{j, i}) = W_j^T x_i, \qquad W = \frac{W^{\ast}}{\|W^{\ast}\|_2}, \qquad x = \frac{x^{\ast}}{\|x^{\ast}\|_2}$$

其中缩放因子 $s = 30$，余弦间隔 $m = 0.35$。即便训练样本早已全部答对，间隔项 $m$ 仍持续把同类样本往质心方向拉紧、把异类样本在超球面上推远，从而同时实现**最小化类内方差**与**最大化类间方差**。

### 第二阶段：基于局部密度的 LOF 未知检测

当已知意图被压紧为一个个致密簇团后，语义偏离的未知语句自然暴露在低密度缝隙里。第二阶段直接将句向量 $x$ 送入**局部离群因子（LOF）**（Breunig et al., 2000），衡量样本 $A$ 的局部可达密度 $$\text{lrd}_k(A)$$ 相对其 $k$ 近邻集合 $$N_k(A)$$ 的比值：

$$\text{LOF}_k(A) = \frac{\sum_{B \in N_k(A)} \frac{\text{lrd}_k(B)}{\text{lrd}_k(A)}}{|N_k(A)|}, \qquad \text{lrd}_k(A) = \frac{|N_k(A)|}{\sum_{B \in N_k(A)} \text{reachdist}_k(A, B)}$$

其中 $$\text{reachdist}_k(A, B) = \max\{\text{k-dist}(B), d(A, B)\}$$。一旦某条语句的局部密度显著低于其周边已知近邻（$$\text{LOF}_k(A) \gg 1$$），即可顺理成章地判为未知意图。

---

## 在 SNIPS 与 ATIS 上的实验验证

我们在两个经典对话意图基准上评测 DeepUnk：**SNIPS**（7 类均衡跨领域语音助手意图，13,084 训练 / 700 验证 / 700 测试）与 **ATIS**（18 类高度不均衡单领域航班预订意图，4,978 训练 / 500 验证 / 893 测试）。每次实验通过加权无放回抽样保留 25%、50% 或 75% 类别作为已知意图，其余类别仅在测试集出现，报告 10 次运行的未知意图 Macro-F1 均值。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果对比</div>
      <div class="widget-title">SNIPS 与 ATIS 在 25%、50%、75% 已知意图下的未知意图 Macro-F1 对比</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="snips">SNIPS（多领域均衡）</button>
      <button class="w-btn" type="button" data-w-tab="atis">ATIS（单领域不均衡）</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="snips">
    <div class="bar-row"><div class="bar-meta"><span><strong>LOF (LMCL) [DeepUnk]</strong> — 25% <strong>79.2</strong> · 50% <strong>84.1</strong> · 75% <strong>78.8</strong></span><strong>80.7 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LOF (Softmax) [消融对比] — 25% 76.0 · 50% 69.4 · 75% 65.8</span><strong>70.4 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Sigmoid）— 25% 72.5 · 50% 67.9 · 75% 63.9</span><strong>68.1 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Softmax）— 25% 72.8 · 50% 65.7 · 75% 61.8</span><strong>66.8 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MSP (t=0.5) — 25% 0.0 · 50% 6.2 · 75% 8.3</span><strong>4.8 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:8%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="atis">
    <div class="bar-row"><div class="bar-meta"><span><strong>LOF (LMCL) [DeepUnk]</strong> — 25% <strong>69.6</strong> · 50% <strong>63.4</strong> · 75% <strong>39.6</strong></span><strong>57.5 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LOF (Softmax) [消融对比] — 25% 67.3 · 50% 61.8 · 75% 38.9</span><strong>56.0 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Softmax）— 25% 63.6 · 50% 63.3 · 75% 38.7</span><strong>55.2 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Sigmoid）— 25% 61.6 · 50% 62.8 · 75% 37.7</span><strong>54.0 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MSP (t=0.5) — 25% 8.1 · 50% 15.3 · 75% 17.2</span><strong>13.5 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:23%"></div></div></div>
  </div>
</div>

`LOF (Softmax)` 与 `LOF (LMCL)` 的直接消融把大间隔损失的价值展现得淋漓尽致：在 **SNIPS** 上，仅将 Softmax 替换为 LMCL 便让 50% 设定从 `69.4` 飙升至 `84.1`（`+14.7`），75% 设定从 `65.8` 跃升至 `78.8`（`+13.0`），三档全面领先 `DOC` 达 `+6.7`、`+16.2` 与 `+14.9` 个点。图 2 的 t-SNE 可视化一目了然：Softmax 下的灰色未知样本不断渗入已知类边缘，而 LMCL 将四个已知类压成紧致孤岛，使未知样本清晰暴露在低密度缝隙中。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/tsne.png' | relative_url }}" alt="SNIPS 50% 已知类下 Softmax 与 LMCL 学得的 BiLSTM 意图特征 t-SNE 对比">
  <figcaption><strong>图 2：</strong>SNIPS（50% 已知类）特征的 t-SNE 投影。相较左侧 Softmax，右侧 LMCL 显著提升了类内紧致度与类间分离度，使灰色 <em>Unknown</em> 样本清晰落入低密度缝隙，极大助力 LOF 检出。</figcaption>
</figure>

在单领域的 **ATIS** 上，随着已知意图比例上升，所有方法均出现明显下滑（DeepUnk 由 `69.6` 降至 `39.6`），因为同属航班领域的意图（如 `flight` 与 `flight_no`）语义高度重叠；即便如此，`LOF (LMCL)` 仍在全部三档设定下保持最优。

---

## 一篇短文开启的开放世界对话研究脉络

回过头看，这篇精炼的 ACL 2019 短文为后续一整条开放世界 NLP 研究路线埋下了几何直觉：

- **表征几何是未知意图检测的半壁江山。** 当已知类跨领域较分散时（如 SNIPS），标准 Softmax 容易“偷懒”学出粗糙边界；引入余弦间隔（`m = 0.35`）强制压缩类内方差后，密度检测器的上限立刻被大幅拉高（`+14.7` F1）。
- **单领域细粒度语义重叠是最棘手的硬骨头。** ATIS 在 75% 已知类上的大幅衰减提示我们，后续需要更强的预训练语言底座与显式可学习的类别边界。
- **从检测到边界，再到新意图发现。** DeepUnk 留下的每一个开放问题，都直接催生了我们的后续四篇工作：免改构后处理的 [SMDN](/blog/smdn-zh/)、基于 BERT 学习自适应球形边界的 [ADB](/blog/adb-zh/)，以及进一步把未知查询聚成新意图的 [CDAC+](/blog/cdac-zh/) 与 [DeepAligned](/blog/deepaligned-zh/)。

完整 ACL 2019 论文请见 [ACL Anthology](https://aclanthology.org/P19-1548.pdf)（[arXiv:1906.00434](https://arxiv.org/abs/1906.00434)），代码开源于 [github.com/thuiar/DeepUnkID](https://github.com/thuiar/DeepUnkID)。
