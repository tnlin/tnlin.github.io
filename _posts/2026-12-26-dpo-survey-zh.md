---
layout: post
featured: false
title: "DPO 遇到平票，为什么模型还偏爱其中一个回答？"
seo_title: "DPO 综述 · 直接偏好优化如何处理分歧"
last_modified_at: 2026-12-26 12:10:40 +0800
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
  - q: "多收集一些投票就能化解分歧吗？"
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
    note: "两份草稿各得一分，却满足了完全不同的要求。这样的平局能用来训练吗？"
---

「帮我算一下 84 ÷ 4。」

**回答 A** 说「21」。

**回答 B** 说「把 84 拆成 80 和 4，分别除以 4，得到 20 和 1。加起来就是 21。」

核对小票的人选了 A，想教孩子做除法的家长选了 B。删掉这两句背景，训练数据里就剩下两条完全相同的提问，配着方向相反的偏好标签。

[直接偏好优化（DPO）](https://arxiv.org/abs/2305.18290) 会让模型以相同概率生成 A 和 B 吗？**得先看看参考模型。**

要解开这个问题，先区分两个量。

* **生成概率比。** 给定同一条提问，模型生成 A 的概率是生成 B 的几倍？它也可能写出其他回答。
* **偏好概率。** 只把 A 和 B 摆在一个人面前，模型估计这个人选 A 的可能性有多大？

标准 DPO 会把当前模型的生成概率比与参考模型的比值作比较，用两者的相对变化来预测偏好。参考模型通常是偏好训练开始前保留的那一版。两条回答各得一票，意味着最符合数据的预测是 A 的得票率为 50%。这对应怎样的生成概率比呢？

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

两票权重相等，平均损失为 **−½ ln(q(1 − q))**。当 q = ½ 时，对数里面的乘积最大，损失最低。代回去得到 **r = 3**。此时，相对于参考模型，对数概率比的变化量为零。模型仍可以把部分概率分给其他回答。

这里的数字是从损失函数推出来的，只考虑了这一对回答。实际训练时，大量样本共享模型参数，其他样本也会改变这个概率比。

## 两票相反，分歧可能出在哪里？

[我们的 DPO 综述](https://arxiv.org/abs/2503.11701)从四个维度梳理了相关工作。放到这道除法题里，每个维度都对应一个问题。

1. **数据策略**　用户选择这条回答的原因，能从保留下来的对话中看出来吗？
2. **学习框架**　用已有的偏好对离线训练，还是让当前模型生成新回答，再收集反馈？
3. **约束机制**　参考模型原本有多偏向 A？平票可能让这种倾向保留下来。
4. **模型属性**　模型会不会只是偏爱长回答？可以换成两条同样简短、但教学思路不同的回答再测。

## 换个起点，哪种训练方法表现更好？

开头的除法题只用来说明损失函数的性质。[综述表 II](https://arxiv.org/html/2503.11701v1#S4) 则报告了实际训练的结果。下面三行以 Mistral-7B 为例，每个数字都是指令遵循、数学、推理等六项评测的平均分。

| 训练方法 | 从基础模型开始 | 从指令模型开始 |
|:--|--:|--:|
| 监督微调 | 25.4 | **34.9** |
| DPO | 26.8 | 34.2 |
| ORPO | **31.6** | 32.6 |

ORPO 把监督学习和基于赔率比的偏好目标结合起来。从基础模型开始训练时，ORPO 在三种方法里得分最高。从指令模型开始时，它的得分低于监督微调。两组实验使用的偏好数据也不同。指令模型这一组用 UltraFeedback 的问题重新生成了候选回答，所以不能把差异全归因于初始模型。

## 一张选票省略了什么？

回到开头的除法题，我会做一个小实验。给同一道题分别补上「我在核对小票」和「我想教女儿做除法」。模型会在前一种情境下更偏好简短答案，在后一种情境下更偏好分步讲解吗？再换一批没见过的算式，调换候选回答的顺序，分别报告两种情境的结果。

这正是**群体偏好对齐**里的一个难题。两个人各自的偏好可能都很稳定，放在一起却像是互相矛盾。[RPO](/blog/rpo-zh/) 追问两份回答分别满足了哪些要求，[P-GenRM](/blog/p-genrm-zh/) 追问用户过去的哪些选择与这一次有关。对这道除法题来说，缺的也许只是提问前那一句话。
