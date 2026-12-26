---
layout: post
featured: false
title: "兩種回答各得一票，DPO 會讓模型怎麼選？"
seo_title: "兩種回答各得一票，DPO 會讓模型怎麼選？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2026-12-26 08:35:00 +0800
permalink: /blog/dpo-survey-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "arXiv 2025"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/dpo-survey/cover.jpg
cover_alt: "青色與橙色絲帶從同一點出發，在儀器的刻度間分開。"
description: "分攤餐費的人只要結果，教孩子除法的人還要步驟。直接偏好最佳化（DPO）遇到平手時，為什麼模型產生一個回答的機率仍可能是另一個的三倍？"
keywords: ["Direct Preference Optimization", "DPO", "Preference Learning", "LLM Alignment", "Personalization", "Ting-En Lin", "直接偏好最佳化", "偏好對齊", "林廷恩"]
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
  - q: "多蒐集一些選票就能化解分歧嗎？"
    a: "更多選票能幫我們估計，平均有多少人想要簡短回答。可要知道眼前這個人是想平攤飯費，還是想教孩子做除法，還得有別的線索。"
  - q: "如果調整算例中的 β，結果會變嗎？"
    a: "單獨看這對權重相同的樣本，任何正的 β 都會得到相同的最佳機率比。改變 β 會影響訓練時的梯度。"
related_links:
  - title: "P-GenRM (ICLR 2026 Oral)"
    url: "/blog/p-genrm-zh-tw/"
    note: "使用者過去的哪些選擇，有助於判斷這次需要什麼？"
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam-zh-tw/"
    note: "熱可可和熱紅茶都合適，冰美式卻違背了要求。分數該差多少？"
  - title: "RPO (ACL 2025 Findings)"
    url: "/blog/rpo-zh-tw/"
    note: "兩份早餐建議各漏了一條要求，RPO 怎樣把它們都用來訓練？"
---

四個人吃飯，總共花了 84 元。結帳時，有人拿出手機問助理，「84 ÷ 4 等於多少？」一位家長正在教孩子除法，也問了完全一樣的問題。

下面兩個回答都算對了。

> **A**　「21。」

> **B**　「把 84 拆成 80 和 4。先把 80 平分給 4 個人，每人分到 20。剩下的 4，每人再分 1。合起來每人就是 21。」

在餐廳，選 A 的人立刻就知道每人該付 21 元。家長選 B，因為孩子也能聽懂怎麼算。如果訓練資料只保留算式和投票結果，就會出現兩個一模一樣的問題，一票選 A，一票選 B。

拿這兩票去訓練，模型以後產生 A 和 B 的機率就一樣嗎？

## 平手可能讓模型保留原本的傾向

[直接偏好最佳化（DPO）](https://arxiv.org/abs/2305.18290) 透過比較回答學習人的偏好。它有一個比較的起點，稱為「參考模型」，通常是偏好訓練開始前保留的那一版。假設它原本產生 A 的機率就是產生 B 的 **3 倍**。

選 A 的一票會讓模型傾向於多寫 A，選 B 的一票則往反方向推。DPO 衡量的是兩者相對於起點的變化。只看這兩票，而且兩票權重相同，雙方恰好在原本的 **3 比 1** 抵消。

把兩個問題分開，結果就容易理解了。請人從這兩個回答裡挑一個，DPO 預測選 A 的機率是 **50%**。讓模型自己回答，它產生 A 的機率仍是產生 B 的 **3 倍**。

## 如果兩個回答出現的機率一樣呢？

兩張選票和參考模型都不變，只調整模型生成簡短答案 A 與詳細解釋 B 的機率比。損失越低，預測就越符合投票結果。模型還可能寫出其他回答，這裡只比較 A 和 B。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">算例 · β = 1</div>
      <div class="widget-title">簡短答案 A 和詳細解釋 B 的生成機率比</div>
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
        <div class="w-box"><h4>預測 A 的得票率</h4><p>25%</p></div>
        <div class="w-box"><h4>平均 DPO 損失</h4><p>0.837</p></div>
      </div>
      <p>從 3 比 1 變成 1 比 1，簡短答案 A 反而比原來少了優勢。DPO 預測只有 25% 的人會選 A，低於實際的 50%。</p>
    </div>
    <div class="w-panel" data-w-panel="reference">
      <div class="w-grid-2">
        <div class="w-box"><h4>預測 A 的得票率</h4><p>50%</p></div>
        <div class="w-box"><h4>平均 DPO 損失</h4><p>0.693</p></div>
      </div>
      <p>保留 3 比 1，預測得票率剛好是實際的 50%，損失最低。</p>
    </div>
    <div class="w-panel" data-w-panel="strong">
      <div class="w-grid-2">
        <div class="w-box"><h4>預測 A 的得票率</h4><p>75%</p></div>
        <div class="w-box"><h4>平均 DPO 損失</h4><p>0.837</p></div>
      </div>
      <p>從 3 比 1 變成 9 比 1，簡短答案 A 比原來更有優勢。這次 DPO 預測 75% 的人會選 A，又高估了同樣多。</p>
    </div>
  </div>
</div>

<details class="faq-item">
  <summary>為什麼 3 比 1 時損失最低？展開看推導</summary>
  <div class="faq-answer">用 <em>r</em> 表示生成完整回答 A 的機率除以生成完整回答 B 的機率。參考模型的這個比值為 3。取 β = 1，根據 <a href="https://arxiv.org/pdf/2305.18290#page=4">DPO 原論文公式 7</a>，一票投給 A 的預測機率為 <strong>q = r / (r + 3)</strong>。<br><br>兩票權重相同，平均損失為 <strong>−½ ln(q(1 − q))</strong>。當 q = ½ 時，對數里的乘積最大，損失最低。代回 r / (r + 3) = ½，解得 <strong>r = 3</strong>。模型仍可以把部分機率分給其他回答。</div>
</details>

這裡的數值來自單獨一對回答的計算。實際訓練中，許多樣本共享同一套模型參數，其他樣本也會改變這個比例。

## 一票背後的四個訓練選擇

[我們的 DPO 綜述](https://arxiv.org/abs/2503.11701)從四個面向整理相關研究。以分攤餐費的例子來看，每個面向都牽涉一個具體的選擇。

1. **資料策略**　要不要保留使用者說「我們在分攤餐費」的那句話？
2. **學習框架**　用現有的偏好資料離線訓練，還是讓目前的模型產生新回答，再蒐集回饋？
3. **約束機制**　參考模型原本有多偏向 A？票數相同時，這種傾向可能延續下去。
4. **模型特性**　模型會不會只是偏愛長回答？可以換成兩則同樣簡短、教學思路卻不同的回答再測。

## 換個起點，哪種訓練方法表現比較好？

開頭的除法題只用來說明損失函數的性質。[綜述表 II](https://arxiv.org/html/2503.11701v1#S4) 則列出實際訓練的結果。下表以 Mistral-7B 為例，每個數字都是指令遵循、數學、推理等六項評測的平均分數。

| 訓練方法 | 從基礎模型開始 | 從指令模型開始 |
|:--|--:|--:|
| 監督微調 | 25.4 | **34.9** |
| DPO | 26.8 | 34.2 |
| ORPO | **31.6** | 32.6 |

ORPO 把監督式學習和以勝算比為基礎的偏好目標結合起來。從基礎模型開始訓練時，ORPO 在三種方法裡得分最高。從指令模型開始時，它的得分低於監督式微調。兩組實驗準備資料的方式也不同。指令模型這一組用 UltraFeedback 的問題重新產生候選回答，所以不能把差異全歸因於起始模型。

## 一張選票省略了什麼？

我會給同一個模型兩種問法。

> 「我們四個人分攤 84 元餐費。84 ÷ 4 等於多少？」
>
> 「我在教孩子除法。84 ÷ 4 等於多少？」

第一種情況，模型能直接說每人付多少嗎？第二種情況，它會說清楚怎麼算嗎？再換一批沒見過的算式，調換候選回答的順序，分別統計兩種情境的結果，就能看出這種差異是否穩定。

這正是**群體偏好對齊**裡的一個難題。兩個人各自的偏好可能都很穩定，放在一起卻像是互相矛盾。[RPO](/blog/rpo-zh-tw/) 追問兩份回答分別符合哪些要求，[P-GenRM](/blog/p-genrm-zh-tw/) 追問使用者過去的哪些選擇和這次有關。對這道除法題來說，缺的也許只是提問前的那一句話。
