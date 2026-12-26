---
layout: post
featured: false
category_key: open-world
category_label: "开放世界 NLP"
title: "DeepAligned：基于质心对齐聚类的对话新意图发现"
seo_title: "DeepAligned（AAAI 2021）：基于深度对齐聚类的新意图发现"
subtitle: "当对话意图体系扩展至数十乃至上百个细粒度类别时，成对相似度监督逐渐模糊；而朴素的伪标签聚类每轮重置分类头，又会丢弃历史学到的语义结构。DeepAligned 通过匈牙利算法跨轮次对齐 k-means 质心，并利用稀疏簇过滤自动估计未知类别数，在 150 类 CLINC 上达到 86.49% 聚类准确率。"
card_summary: "用少量已知意图预训练 BERT、以簇规模阈值自动估计未知类别数 K，并通过匈牙利质心对齐稳定跨轮次伪标签监督，将 CLINC 聚类准确率推至 86.49%（领先 BERT-DTC 12.34 个点）。"
date: 2021-02-05 08:55:00 +0800
permalink: /blog/deepaligned-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "AAAI 2021"
read_time: "约 6 分钟"
math: true
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "网格背景上多个相互连接的几何簇与金色质心，通过纤细的对齐虚线建立跨簇映射"
description: "AAAI 2021 论文 DeepAligned（Discovering New Intents with Deep Aligned Clustering）研究博客：少量已知意图预训练、稀疏簇剪枝估计未知类别数 K，以及基于匈牙利算法的跨轮次质心对齐自监督聚类。"
keywords: ["DeepAligned", "深度对齐聚类", "新意图发现", "开放意图发现", "半监督聚类", "匈牙利算法", "对话系统", "AAAI 2021", "林廷恩"]
tags: ["开放意图发现", "半监督聚类", "对话系统", "AAAI 2021"]
paper_title: "Discovering New Intents with Deep Aligned Clustering"
paper_url: "https://ojs.aaai.org/index.php/AAAI/article/view/17689/17496"
code_url: "https://github.com/thuiar/TEXTOIR"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/deepaligned/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/deepaligned/"
  - lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
  - lang: "x-default"
    url: "/blog/deepaligned/"
faqs:
  - q: "为什么基于成对相似度的聚类方法在面对大量新意图时会明显退化？"
    a: "CDAC+、BERT-MCL 等方法依赖样本对“相似/不相似”的弱监督信号。当无标注语料同时混杂上百个细粒度已知与未知意图（如 CLINC 的 150 类或 BANKING 的 77 类）时，成对关系变得模糊且容易向已标注类别倾斜，已知类占比越低，性能下滑越剧烈。"
  - q: "DeepAligned 如何解决 DeepCluster 伪标签每轮编号错乱的问题？"
    a: "k-means 在每一训练轮次产出的簇编号会随机置换，导致 DeepCluster 每轮都必须随机重置分类头，丢失历史学习信息。DeepAligned 利用匈牙利算法按欧氏距离匹配相邻两轮的聚类质心，将当轮伪标签映射回一致的编号空间，使分类器得以持续累积语义表征，仅此一项便将 CLINC 准确率从 55.80% 提升至 86.49%。"
  - q: "在不知道新意图数量的前提下，DeepAligned 如何估计聚类数 K？"
    a: "在用少量已知意图预训练 BERT 后，DeepAligned 先以较大的预设簇数 K'（例如真实类数的两倍）运行 k-means，再剔除样本数低于期望均值 N / K' 的低置信稀疏簇。在 25%、50%、75% 已知类比例下，CLINC 与 BANKING 上的估计误差分别稳定在 13.33%–18.67% 与 12.99%–16.88%。"
  - q: "DeepAligned 相比此前的 SOTA 新意图发现方法提升有多大？"
    a: "在 75% 已知意图、仅 10% 已知样本有标注的设定下，DeepAligned 在 CLINC 上达到 93.89 NMI / 79.75 ARI / 86.49 ACC（准确率领先 BERT-DTC 12.34 个点、领先 CDAC+ 16.60 个点），在 BANKING 上达到 79.56 NMI / 53.64 ARI / 64.90 ACC。"
bibtex: |
  @inproceedings{zhang2021discovering,
    title={Discovering New Intents with Deep Aligned Clustering},
    author={Zhang, Hanlei and Xu, Hua and Lin, Ting-En and Lyu, Rui},
    booktitle={Proceedings of the AAAI Conference on Artificial Intelligence},
    year={2021}
  }
related_links:
  - title: "CDAC+（AAAI 2020）"
    url: "/blog/cdac-zh/"
    note: "结合成对约束与 KL 聚类精炼的端到端深度新意图发现框架。"
  - title: "ADB（AAAI 2021）"
    url: "/blog/adb-zh/"
    note: "同期 AAAI 2021 工作：面向开放意图分类的自适应球形决策边界。"
  - title: "DeepUnk（ACL 2019）"
    url: "/blog/deepunk-zh/"
    note: "结合大间隔余弦损失与局部离群因子的深度未知意图检测奠基工作。"
---

当任务型对话系统上线运行后，用户需求永远不会停留在初始意图列表里。即便系统能将“未知意图”拦截下来，产品与算法团队很快就会遇到更棘手的问题：**这些海量无标注日志里，究竟藏着哪些彼此独立的新意图类别？**

在我们前序工作 [CDAC+](/blog/cdac-zh/)（AAAI 2020）中，我们证明了少量已知意图标注能够引导深度聚类发现新类别。但当真实业务从几个粗粒度领域扩展到 **77 个细粒度银行客服意图** 或 **150 个多领域语音助手意图** 时，依赖样本对“相似与否”的弱监督信号会迅速变得模糊；同时，大多数方法默认已知真实的意图总数 $K$。在 **DeepAligned**（AAAI 2021）中，我们用**跨轮次质心对齐的自监督伪标签**取代脆弱的成对损失，并给出了一套简洁有效的未知簇数 $K$ 估计机制。

---

## 为什么混合无标注语料中的成对监督会失灵

真实对话日志不会提前帮你把“已知意图”和“新意图”分开。如图 1 所示，训练阶段往往只有极少量已知意图带有标注（例如仅占训练数据的 10%），而绝大多数无标注语料同时混杂了**剩余的已知意图样本与全部全新意图样本**，测试阶段则要求模型对所有 $N + M$ 个意图实现准确分簇。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/example.png' | relative_url }}" alt="新意图发现任务设定：少量已知意图有标注，大量无标注数据混杂已知与新意图">
  <figcaption><strong>图 1：</strong>开放新意图发现任务设定。训练时仅有少量已知意图携带标注，其余已知与未知意图全部无标注混杂在一起；评测则需在全部 $N + M$ 类意图上衡量聚类质量。</figcaption>
</figure>

这一设定直接暴露出两道核心瓶颈：

1. **先验知识迁移与已知类偏置的矛盾。** 如果在聚类全程反复依赖已标注样本构造约束或探针集，当已知类别占比较低时，学到的特征空间会严重向已知类倾斜，反而压制了新意图的分离。
2. **如何为无标注数据构造稳定、具体的监督信号。** DeepCluster（Caron et al., 2018）给出了成对损失之外的思路：用 k-means 聚出的簇编号直接作为分类伪标签。但 k-means 每轮生成的簇编号都会随机重排，迫使 DeepCluster **在每轮训练前随机重置分类器权重**，白白丢弃了前一轮积累的判别信息。

---

## 已知意图预训练、未知 $K$ 估计与跨轮次质心对齐

DeepAligned 基于 12 层 `bert-base-uncased` 编码器（冻结除最后一层 Transformer 外的全部参数以提升效率与泛化），通过三个衔接紧密的阶段同时化解上述难题。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/architecture.png' | relative_url }}" alt="DeepAligned 模型架构：BERT 均值池化、少量标注预训练、类别数 K 预测、k-means 聚类与跨轮次质心对齐">
  <figcaption><strong>图 2：</strong>DeepAligned 整体架构。先利用少量已知意图预训练 BERT 特征，再视需要剔除稀疏簇以估计 $K$，随后交替执行 k-means 与基于欧氏距离的质心对齐（映射 $G$），在不重置分类器的前提下获得稳定伪标签。</figcaption>
</figure>

### 意图特征提取与先验预训练

对第 $i$ 条输入语句 $$\boldsymbol{s}_i$$，我们取 BERT 最后一个隐藏层所有 token 向量做均值池化，再经 `tanh` 全连接层 $h$ 映射为 768 维意图表示 $$\boldsymbol{I}_i \in \mathbb{R}^D$$：

$$\boldsymbol{z}_i = \text{mean-pooling}([\text{CLS}, T_1, \dots, T_M]), \qquad \boldsymbol{I}_i = \tanh(W_h \boldsymbol{z}_i + b_h)$$

我们首先在少量已知意图标注样本上用交叉熵损失预训练模型，随后**移除有监督分类头**，仅保留特征提取网络进入无监督聚类阶段。这一步既把“意图该如何按语义划分”的先验注入了表征空间，又避免了后续聚类被已知类决策面绑架。

### 通过稀疏簇剔除估计未知意图数 $K$

当实际场景中并不知道意图总数 $K$ 时，我们利用预训练好的特征初始化，先指定一个足够大的候选簇数 $$K^{\prime}$$（例如真实类别数的两倍）运行 k-means。由于预训练后的语义空间已经具备良好簇结构，真实意图对应的簇往往致密饱满，而多余的冗余划分则样本稀疏。因此，直接剔除规模小于期望均值 $$t = N / K^{\prime}$$ 的低置信簇，即可得到 $K$ 的估计值：

$$K = \sum_{i=1}^{K^{\prime}} \delta(\lvert S_i \rvert \ge t), \qquad t = \frac{N}{K^{\prime}}$$

其中 $$\delta(\cdot)$$ 为指示函数，$$\lvert S_i \rvert$$ 为第 $i$ 个簇包含的样本数。

### 基于匈牙利算法的跨轮次质心对齐

在自监督迭代聚类阶段，每一轮先对全部训练数据的意图向量 $$\{\boldsymbol{I}_i\}_{i=1}^N$$ 运行 k-means，得到聚类质心矩阵 $$\boldsymbol{C} \in \mathbb{R}^{K \times D}$$ 与簇分配 $$\{y_i\}_{i=1}^N$$：

$$\min_{\boldsymbol{C} \in \mathbb{R}^{K \times D}} \frac{1}{N} \sum_{i=1}^{N} \min_{y_i \in \{1, \dots, K\}} \|\boldsymbol{I}_i - \boldsymbol{C}_{y_i}\|_2^2$$

DeepCluster 忽略了一个关键几何事实：尽管特征每轮都在更新，**同一语义意图在相邻两轮的簇质心在欧氏空间中依然彼此靠近**。DeepAligned 利用**匈牙利算法**在上轮质心 $$\boldsymbol{C}^l$$ 与本轮质心 $$\boldsymbol{C}^c$$ 之间求解最小欧氏距离双射映射 $G$，并将本轮伪标签还原到与上轮一致的编号体系：

$$\boldsymbol{C}^c = G(\boldsymbol{C}^l), \qquad y_i^{\text{align}} = G^{-1}(y_i^c)$$

随后，网络与伪分类头 $$\phi(\cdot)$$ 无需重新初始化，直接以对齐后的伪标签 $$y_i^{\text{align}}$$ 做交叉熵自监督训练：

$$\mathcal{L}_s = -\frac{1}{N} \sum_{i=1}^{N} \log \frac{\exp\big(\phi(\boldsymbol{I}_i)^{y_i^{\text{align}}}\big)}{\sum_{j=1}^{K} \exp\big(\phi(\boldsymbol{I}_i)^{j}\big)}$$

训练期间采用无监督的**轮廓系数（Silhouette Coefficient）**评估每轮聚类质量并择优，推理阶段再执行一次 k-means 输出最终分组。

---

## 在 150 类 CLINC 与 77 类 BANKING 上的实测表现

我们在两个高难度意图基准上开展评估：**CLINC**（跨 10 个领域、共 150 个意图、22,500 条查询；随机取 113 个已知 + 37 个新意图）和 **BANKING**（银行客服细粒度 77 个意图、13,083 条查询；58 个已知 + 19 个新意图）。所有实验均仅保留 10% 训练样本作为已知类标注，报告 10 次随机种子的均值，且所有半监督神经基线统一替换与我们相同的 BERT 底座以保证公平对比。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">实验结果对比</div>
      <div class="widget-title">DeepAligned 在 CLINC（150 类）、BANKING（77 类）、消融与 K 估计上的表现</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="clinc">CLINC（150 类）</button>
      <button class="w-btn" type="button" data-w-tab="banking">BANKING（77 类）</button>
      <button class="w-btn" type="button" data-w-tab="ablation">质心对齐消融</button>
      <button class="w-btn" type="button" data-w-tab="kpred">未知 K 估计</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="clinc">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned</strong> — NMI 93.89 · ARI 79.75</span><strong>86.49 ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — NMI 90.54 · ARI 65.02</span><strong>74.15 ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CDAC+ — NMI 86.65 · ARI 54.33</span><strong>69.89 ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — NMI 87.72 · ARI 59.92</span><strong>69.66 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-KCL — NMI 86.82 · ARI 58.79</span><strong>68.86 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DAC（无监督）/ PCK-means — NMI 78.40 / 68.70</span><strong>55.94 / 54.61 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DCN / KM / DeepCluster（无监督）— NMI 75.66 / 70.89 / 65.58</span><strong>49.29 / 45.06 / 35.70 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:46%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="banking">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned</strong> — NMI 79.56 · ARI 53.64</span><strong>64.90 ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — NMI 75.68 · ARI 47.43</span><strong>61.14 ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-KCL — NMI 75.21 · ARI 46.72</span><strong>60.15 ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — NMI 76.55 · ARI 44.70</span><strong>56.51 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CDAC+ — NMI 72.25 · ARI 40.97</span><strong>53.83 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DCN / DEC（无监督）— NMI 67.54 / 67.78</span><strong>41.99 / 41.29 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:61%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>PCK-means / KM / DeepCluster — NMI 48.22 / 54.57 / 41.77</span><strong>32.66 / 29.55 / 20.69 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:42%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ablation">
    <div class="bar-row"><div class="bar-meta"><span><strong>有预训练 + 质心对齐</strong> — CLINC ARI 79.75 · BANKING ACC 64.90</span><strong>86.49 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>有预训练 + 每轮重置 — CLINC ARI 45.67 · BANKING ACC 41.32</span><strong>55.80 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:62%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>无预训练 + 质心对齐 — CLINC ARI 14.10 · BANKING ACC 15.42</span><strong>28.63 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>无预训练 + 每轮重置 — CLINC ARI 9.63 · BANKING ACC 13.67</span><strong>23.02 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:26%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="kpred">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned（25% / 50% / 75% 已知）</strong>— CLINC (K=150, K′=300)：预测 122 / 130 / 129</span><strong>18.7% / 13.3% / 14.0% 误差</strong></div><div class="bar-track"><div class="bar-val warm" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned（25% / 50% / 75% 已知）</strong>— BANKING (K=77, K′=154)：预测 66 / 64 / 67</span><strong>14.3% / 16.9% / 13.0% 误差</strong></div><div class="bar-track"><div class="bar-val sage" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — CLINC 预测 94 / 131 / 195 · BANKING 预测 37 / 71 / 110</span><strong>37.3% / 12.7% / 30.0% CLINC 误差</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — CLINC 预测 38 / 75 / 112 · BANKING 预测 19 / 38 / 58（坍缩至已知类数）</span><strong>75.0% / 50.0% / 25.3% CLINC 误差</strong></div><div class="bar-track"><div class="bar-val muted" style="width:34%"></div></div></div>
  </div>
</div>

两组消融和敏感性分析尤其值得关注。其一，**质心对齐带来了决定性增益**：在完全相同的预训练初始化下，将 DeepCluster 的随机重置替换为匈牙利质心对齐，CLINC 准确率从 `55.80%` 跃升至 `86.49%`（`+30.69`），BANKING 从 `41.32%` 跃升至 `64.90%`（`+23.58`）。其二，当已知意图比例从 75% 降至 25% 时（图 3），依赖已知类监督信号构造聚类目标的 BERT-MCL 与 BERT-DTC 断崖式下跌，而 DeepAligned 在全部三项指标上始终保持稳健领先。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/clinc_curve.png' | relative_url }}" alt="CLINC 数据集上不同已知类比例（25%、50%、75%）对 NMI、ARI 与 ACC 的影响曲线">
  <figcaption><strong>图 3：</strong>CLINC 数据集上已知意图比例（25%、50%、75%）的影响。BERT-MCL 与 BERT-DTC 在已知类减少时大幅下滑，而 DeepAligned 在 NMI、ARI 与 ACC 上均保持稳定优势。</figcaption>
</figure>

---

## 为什么简洁的对齐伪标签能战胜复杂启发式

回望我们从 [CDAC+](/blog/cdac-zh/) 走到 DeepAligned 的开放世界意图发现脉络，三条工程与建模经验历久弥新：

- **让已知标注负责“塑造表征空间”，而不是“绑架聚类目标”。** 预训练后卸掉已知类分类头，使模型即使在仅 25% 意图已知时也不至于把新意图强行拉回已知类。
- **保持伪标签分类器跨轮次的连续性收益极大。** 匈牙利质心对齐的计算开销微乎其微，却能把原本剧烈震荡的自监督伪标签转化为 `+23` 至 `+30` 个百分点的准确率提升。
- **过聚类加密度剪枝是估计未知 $K$ 的稳健基线。** 从 $$K^{\prime} = 2K$$ 起步并过滤小于均值 $$N / K^{\prime}$$ 的稀疏簇，既避免了 BERT-DTC 探针集策略的波动，也不会像 BERT-MCL 那样退化为只数出已知类别，在 77 类与 150 类基准上误差均稳定在 `13%–19%` 之间。

完整 AAAI 2021 论文请见 [AAAI Proceedings](https://ojs.aaai.org/index.php/AAAI/article/view/17689/17496)（[arXiv:2012.08987](https://arxiv.org/abs/2012.08987)），开源代码已整合至开放意图识别工具包 [TEXTOIR](https://github.com/thuiar/TEXTOIR)。
