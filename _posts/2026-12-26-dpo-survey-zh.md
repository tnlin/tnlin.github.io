---
layout: post
featured: false
category_key: rm
category_label: "偏好优化"
title: "DPO 遇到平票，为什么模型还偏爱其中一个回答？"
seo_title: "DPO 综述 · 直接偏好优化如何处理分歧"
subtitle: "两个用户的选择刚好相反。用一个 3 比 1 的例子，算清参考模型在直接偏好优化中起了什么作用。"
card_summary: "两个用户的选择刚好相反。用一个 3 比 1 的例子，算清参考模型在直接偏好优化中起了什么作用。"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2026-12-26 08:40:00 +0800
permalink: /blog/dpo-survey-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "arXiv 2025"
read_time: "约 5 分钟"
math: false
cover: /images/blog/dpo-survey/cover.jpg
cover_alt: "青色和橙色丝带从同一点出发，在仪器的刻度间分开。"
description: "用一道算术题读懂直接偏好优化（DPO）。为什么平票仍能让两条回答的生成概率相差三倍？从参考模型、偏好数据与个性化出发，理解 DPO 综述的四个维度。"
keywords: ["Direct Preference Optimization", "DPO", "Preference Learning", "LLM Alignment", "Personalization", "Ting-En Lin", "直接偏好优化", "偏好对齐", "林廷恩"]
tags: ["Direct Preference Optimization", "Collective Alignment", "Survey"]
publication: dpo-survey
translations:
  - label: "English"
    lang: "en"
    url: "/blog/dpo-survey/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/dpo-survey-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/dpo-survey-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/dpo-survey/"
  - lang: "zh-Hans"
    url: "/blog/dpo-survey-zh/"
  - lang: "zh-Hant"
    url: "/blog/dpo-survey-zh-tw/"
  - lang: "x-default"
    url: "/blog/dpo-survey/"
faqs:
  - q: "多收一些投票就能解决吗？"
    a: "更多投票能帮助估计群体偏好。要判断眼前这个人想要什么，还需要能区分两种情境的线索。"
  - q: "换一个 β，平票的结果会变吗？"
    a: "单独看这对等权样本，任何正的 β 都给出同一个最优概率比。改变 β 会影响训练时的梯度。"
related_links:
  - title: "P-GenRM (ICLR 2026 Oral)"
    url: "/blog/p-genrm-zh/"
    note: "从用户过去的选择中推断这次该如何评价回答。"
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam-zh/"
    note: "偏好不明显时，两条回答的奖励该相差多少？"
  - title: "RPO (ACL 2025 Findings)"
    url: "/blog/rpo-zh/"
    note: "通过改写指令明确哪些约束更重要。"
---

「帮我算一下 84 ÷ 4。」

**回答 A** 说「21」。

**回答 B** 说「把 84 拆成 80 和 4，分别除以 4，得到 20 和 1。加起来就是 21。」

一个人正在核对小票，另一个人想教孩子做除法。两人各有所选。把背景删掉，训练数据里就剩下两条完全相同的提问，配着方向相反的偏好标签。

[直接偏好优化（DPO）](https://arxiv.org/abs/2305.18290) 会让模型以相同概率生成 A 和 B 吗？**得先看看参考模型。**

不必先训一个模型。把下面两个容易混在一起的概率分开，就可以算出答案。

* **生成概率。** 从这句话出发，模型写出 A 的可能性是写出 B 的几倍？它也可能生成第三种回答。
* **偏好概率。** 只把 A 和 B 摆在一个人面前，模型估计这个人选 A 的可能性有多大？

在标准 DPO 中，第二个预测取决于第一个比值相对参考模型改变了多少。参考模型通常就是开始偏好训练前保留的那一版模型。两张相反的选票要求偏好预测尽可能接近 50%。至于参考模型原本多常写出哪条回答，得另外去看。

## 平票意味着什么？

假设参考模型生成 A 的概率是生成 B 的三倍。固定这两张选票，试试下面三种模型。哪一种的损失最低？

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">算例 · β = 1</div>
      <div class="widget-title">调整 A 与 B 的生成概率比</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="equal">1 ∶ 1</button>
      <button class="w-btn" type="button" data-w-tab="reference">3 ∶ 1</button>
      <button class="w-btn" type="button" data-w-tab="strong">9 ∶ 1</button>
    </div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="equal">
      <div class="w-grid-2">
        <div class="w-box"><h4>预测 A 的得票率</h4><p>25%</p></div>
        <div class="w-box"><h4>平均 DPO 损失</h4><p>0.837</p></div>
      </div>
      <p>把两条回答的生成概率拉平，相当于在参考模型的基础上偏向了 B。</p>
    </div>
    <div class="w-panel" data-w-panel="reference">
      <div class="w-grid-2">
        <div class="w-box"><h4>预测 A 的得票率</h4><p>50%</p></div>
        <div class="w-box"><h4>平均 DPO 损失</h4><p>0.693</p></div>
      </div>
      <p>损失最低。模型预测双方各得一半票，生成 A 的概率仍是生成 B 的三倍。</p>
    </div>
    <div class="w-panel" data-w-panel="strong">
      <div class="w-grid-2">
        <div class="w-box"><h4>预测 A 的得票率</h4><p>75%</p></div>
        <div class="w-box"><h4>平均 DPO 损失</h4><p>0.837</p></div>
      </div>
      <p>这次模型高估了 A 的得票率，幅度恰好等于第一种情况下低估的幅度。</p>
    </div>
  </div>
</div>

怎么算出来的？用 *r* 表示模型生成两条完整回答的概率比，即 A 的概率除以 B 的概率。取 β = 1，参考模型的概率比为 3。根据 [DPO 原论文公式 7](https://arxiv.org/pdf/2305.18290#page=4)，模型预测一票投给 A 的概率为 **q = r / (r + 3)**。

两票权重相等，平均损失为 **−½ ln[q(1 − q)]**。当 q = ½ 时，对数里面的乘积最大，损失最低。代回去得到 **r = 3**。此时，相对于参考模型，对数概率比的变化量为零。模型仍可以把部分概率分给其他回答。

这里的数字是从损失函数推出来的，只考虑了这一对回答。实际训练时，大量样本共享模型参数，其他样本也会改变这个概率比。

## 我会先改哪里？

[我们的 DPO 综述](https://arxiv.org/abs/2503.11701)从四个维度梳理了相关工作。碰到偏好分歧，我会依次问四个问题。

1. **数据策略**　用户选择这条回答的原因，能从保留下来的对话中看出来吗？
2. **学习框架**　用已有的偏好对离线训练，还是让当前模型生成新回答，再收集反馈？
3. **约束机制**　参考模型原本有多偏向 A？平票可能让这种倾向保留下来。
4. **模型属性**　模型会不会只是偏爱长回答？可以换成两条同样简短、但教学思路不同的回答再测。

我会先动数据。把「我在核对小票」或「我想教女儿做除法」补回提问，换一批新算式，分别报告两种情境下的结果。

这也是**群体偏好对齐**最吸引我的地方。两个人的反馈各自都很稳定，只要少了开头那句话，模型看到的就可能是一片噪声。

## 换一个偏好优化算法，能解决问题吗？

刚才的除法只演示了损失函数的性质。我们在[综述表 II](https://arxiv.org/html/2503.11701v1#S4) 里还做了实际训练。下面截取 Mistral-7B 的三组结果，每个数字都是指令遵循、数学、推理等六项评测的均分。

| 训练方法 | 从基础模型开始 | 从指令模型开始 |
|:--|--:|--:|
| 监督微调 | 25.4 | **34.9** |
| DPO | 26.8 | 34.2 |
| ORPO | **31.6** | 32.6 |

ORPO 把监督学习和基于赔率比的偏好目标结合起来。看左边，它的优势很大。看右边，它甚至低于监督微调。两边的数据准备也不同。指令模型这一组用 UltraFeedback 的问题重新生成了候选回答，所以不能把变化全归因于初始模型。

如果是开头的除法题，我会先做一个成本更低的实验。把两种背景补回去，检查核对账单的人能否拿到简短答案，教孩子的人能否拿到解题过程。换一批没见过的算式，把候选回答的顺序也调过来再测。假如单靠补回背景就能解释大多数平票，下一批标注该多收集什么信息，就很清楚了。

一张选票究竟省略了什么？[RPO](/blog/rpo-zh/) 追问的是，指令中有哪些要求互相抵消了。[P-GenRM](/blog/p-genrm-zh/) 追问的是，这位用户过去做过的选择，哪些和眼前的请求有关。
