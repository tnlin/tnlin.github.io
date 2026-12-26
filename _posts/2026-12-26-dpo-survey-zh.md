---
layout: post
featured: false
title: "两种回答各得一票，DPO 会让模型怎么选？"
seo_title: "两种回答各得一票，DPO 会让模型怎么选？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2026-12-26 08:40:00 +0800
permalink: /blog/dpo-survey-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "arXiv 2025"
read_time: "约 5 分钟"
math: false
cover: /images/blog/dpo-survey/cover.jpg
cover_alt: "青色和橙色丝带从同一点出发，在仪器的刻度间分开。"
description: "平摊饭费的人只要结果，教孩子除法的人还要步骤。直接偏好优化（DPO）遇到平票时，为什么模型生成 A 的概率仍可能是生成 B 的三倍？"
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
    a: "更多选票能帮我们估计，平均有多少人想要简短回答。可要知道眼前这个人是想平摊饭费，还是想教孩子做除法，还得有别的线索。"
  - q: "如果调整算例中的 β，结果会变吗？"
    a: "单独看这对等权样本，任何正的 β 都给出同一个最优概率比。改变 β 会影响训练时的梯度。"
related_links:
  - title: "P-GenRM (ICLR 2026 Oral)"
    url: "/blog/p-genrm-zh/"
    note: "用户过去的哪些选择，有助于判断这次需要什么？"
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam-zh/"
    note: "热可可和热红茶都合适，冰美式却违背了要求。分数该差多少？"
  - title: "RPO (ACL 2025 Findings)"
    url: "/blog/rpo-zh/"
    note: "两份早餐建议各漏了一条要求，RPO 怎样把它们都用来训练？"
---

四个人吃饭，一共花了 84 元。结账时，有人拿出手机问助手，「84 ÷ 4 等于多少？」一位家长正在教孩子做除法，也问了完全一样的问题。

下面两个回答都算对了。

> **A**　「21。」

> **B**　「把 84 拆成 80 和 4。先把 80 平分给 4 个人，每人分到 20。剩下的 4，每人再分 1。合起来每人就是 21。」

饭桌上，选 A 的人马上就知道每人该付 21 元。家长选 B，因为孩子还能听懂怎么算。如果训练数据只保留算式和投票结果，就会出现两条一模一样的问题，一票选 A，一票选 B。

拿这两票去训练，模型以后生成 A 和 B 的机会就一样大吗？

## 平票可能让模型保留原来的倾向

[直接偏好优化（DPO）](https://arxiv.org/abs/2305.18290) 通过比较回答来学习人的偏好。它有一个比较的起点，叫作「参考模型」，通常是偏好训练开始前保留的那一版。假设它原本生成 A 的概率就是生成 B 的 **3 倍**。

选 A 的一票会推动模型相对多写 A，选 B 的一票往反方向推。DPO 衡量的是它们相对于起点的变化。只看这两票，而且两票权重相同，双方恰好在原来的 **3 比 1** 抵消。

把两个问题分开，结果就容易理解了。让人从这两个回答里挑一个，DPO 预测选 A 的概率是 **50%**。让模型自己回答，它生成 A 的概率仍是生成 B 的 **3 倍**。

## 如果两种回答出现的概率相同呢？

两张选票和参考模型都不变，只调整模型生成简短答案 A 与详细解释 B 的概率比。损失越低，预测就越符合投票结果。模型还可能写出其他回答，这里只比较 A 和 B。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">算例 · β = 1</div>
      <div class="widget-title">简短答案 A 和详细解释 B 的生成概率比</div>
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
      <p>从 3 比 1 变成 1 比 1，简短答案 A 反而比原来少了优势。DPO 预测只有 25% 的人会选 A，低于实际的 50%。</p>
    </div>
    <div class="w-panel" data-w-panel="reference">
      <div class="w-grid-2">
        <div class="w-box"><h4>预测 A 的得票率</h4><p>50%</p></div>
        <div class="w-box"><h4>平均 DPO 损失</h4><p>0.693</p></div>
      </div>
      <p>保留 3 比 1，预测得票率刚好是实际的 50%，损失最低。</p>
    </div>
    <div class="w-panel" data-w-panel="strong">
      <div class="w-grid-2">
        <div class="w-box"><h4>预测 A 的得票率</h4><p>75%</p></div>
        <div class="w-box"><h4>平均 DPO 损失</h4><p>0.837</p></div>
      </div>
      <p>从 3 比 1 变成 9 比 1，简短答案 A 比原来更有优势。这次 DPO 预测 75% 的人会选 A，又高估了同样多。</p>
    </div>
  </div>
</div>

<details class="faq-item">
  <summary>为什么 3 比 1 时损失最低？展开看推导</summary>
  <div class="faq-answer">用 <em>r</em> 表示生成完整回答 A 的概率除以生成完整回答 B 的概率。参考模型的这个比值为 3。取 β = 1，根据 <a href="https://arxiv.org/pdf/2305.18290#page=4">DPO 原论文公式 7</a>，一票投给 A 的预测概率为 <strong>q = r / (r + 3)</strong>。<br><br>两票权重相同，平均损失为 <strong>−½ ln(q(1 − q))</strong>。当 q = ½ 时，对数里的乘积最大，损失最低。代回 r / (r + 3) = ½，解得 <strong>r = 3</strong>。模型仍可以把部分概率分给其他回答。</div>
</details>

这里的数值来自单独一对回答的计算。实际训练中，许多样本共享同一套模型参数，其他样本也会改变这个比例。

## 一票背后的四个训练选择

[我们的 DPO 综述](https://arxiv.org/abs/2503.11701)从四个方面梳理了相关研究。以平摊饭费的例子来看，每个方面都牵涉一个具体选择。

1. **数据策略**　要不要保留用户说「我们在平摊饭费」的那句话？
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

我会给同一个模型两种问法。

> 「我们四个人平摊 84 元饭费。84 ÷ 4 等于多少？」
>
> 「我在教孩子做除法。84 ÷ 4 等于多少？」

第一种情况，模型能直接说每人付多少吗？第二种情况，它会讲清楚怎么算吗？再换一批没见过的算式，调换候选回答的顺序，分别统计两种情境的结果，就能看出这种区别是否稳定。

这正是**群体偏好对齐**里的一个难题。两个人各自的偏好可能都很稳定，放在一起却像是互相矛盾。[RPO](/blog/rpo-zh/) 追问两份回答分别满足了哪些要求，[P-GenRM](/blog/p-genrm-zh/) 追问用户过去的哪些选择与这一次有关。对这道除法题来说，缺的也许只是提问前那一句话。
