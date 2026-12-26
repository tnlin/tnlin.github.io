---
layout: post
featured: false
title: "DPO 遇到平手，為什麼模型還偏愛其中一個回答？"
seo_title: "DPO 綜述 · 直接偏好最佳化如何處理分歧"
last_modified_at: 2026-12-26 12:10:40 +0800
date: 2026-12-26 08:35:00 +0800
permalink: /blog/dpo-survey-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "arXiv 2025"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/dpo-survey/cover.jpg
cover_alt: "青色與橙色絲帶從同一點出發，在儀器的刻度間分開。"
description: "用一道算術題讀懂直接偏好最佳化（DPO）。為什麼平手時兩則回答的生成機率仍可相差三倍？從參考模型、偏好資料與個人化出發，理解 DPO 綜述的四個面向。"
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
    a: "更多投票有助於估計群體偏好。要判斷眼前這個人想要什麼，還需要能區分兩種情境的線索。"
  - q: "換一個 β，平手的結果會變嗎？"
    a: "單獨看這對權重相同的樣本，任何正的 β 都會得到相同的最佳機率比。改變 β 會影響訓練時的梯度。"
related_links:
  - title: "P-GenRM (ICLR 2026 Oral)"
    url: "/blog/p-genrm-zh-tw/"
    note: "從使用者過去的選擇推斷這次該如何評價回答。"
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam-zh-tw/"
    note: "偏好不明顯時，兩則回答的獎勵該相差多少？"
  - title: "RPO (ACL 2025 Findings)"
    url: "/blog/rpo-zh-tw/"
    note: "兩份草稿各得一分，卻符合完全不同的要求。這樣的平手能用來訓練嗎？"
---

「幫我算一下 84 ÷ 4。」

**回答 A** 說「21」。

**回答 B** 說「把 84 拆成 80 和 4，分別除以 4，得到 20 和 1。加起來就是 21。」

核對收據的人選了 A，想教孩子算除法的家長選了 B。拿掉這兩句背景，訓練資料裡就剩下兩個完全相同的問題，配著方向相反的偏好標記。

[直接偏好最佳化（DPO）](https://arxiv.org/abs/2305.18290) 會讓模型以相同機率生成 A 和 B 嗎？**得先看看參考模型。**

要回答這個問題，先區分兩個量。

* **生成機率比。** 給定相同的問題，模型產生 A 的機率是產生 B 的幾倍？它也可能寫出其他回答。
* **偏好機率。** 只把 A 和 B 擺在一個人面前，模型估計這個人選 A 的可能性有多大？

標準 DPO 會比較目前模型與參考模型的生成機率比，根據兩者的相對變化預測偏好。參考模型通常是偏好訓練開始前保留的那一版。兩則回答各得一票，代表最符合資料的預測是 A 的得票率為 50%。這時的生成機率比會是多少呢？

## 平手意味著什麼？

假設參考模型生成 A 的機率是生成 B 的三倍。固定這兩張選票，試試以下三種模型。哪一種的損失最低？

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">算例 · β = 1</div>
      <div class="widget-title">調整 A 與 B 的生成機率比</div>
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
      <p>讓兩則回答的生成機率相同，等於在參考模型的基礎上偏向了 B。</p>
    </div>
    <div class="w-panel" data-w-panel="reference">
      <div class="w-grid-2">
        <div class="w-box"><h4>預測 A 的得票率</h4><p>50%</p></div>
        <div class="w-box"><h4>平均 DPO 損失</h4><p>0.693</p></div>
      </div>
      <p>損失最低。模型預測雙方各得一半票，生成 A 的機率仍是生成 B 的三倍。</p>
    </div>
    <div class="w-panel" data-w-panel="strong">
      <div class="w-grid-2">
        <div class="w-box"><h4>預測 A 的得票率</h4><p>75%</p></div>
        <div class="w-box"><h4>平均 DPO 損失</h4><p>0.837</p></div>
      </div>
      <p>這次模型高估了 A 的得票率，幅度恰好等於第一種情況下低估的幅度。</p>
    </div>
  </div>
</div>

這些數字怎麼算出來的？用 *r* 表示模型生成兩則完整回答的機率比，也就是 A 的機率除以 B 的機率。取 β = 1，參考模型的機率比為 3。根據 [DPO 原論文公式 7](https://arxiv.org/pdf/2305.18290#page=4)，模型預測一票投給 A 的機率為 **q = r / (r + 3)**。

兩票權重相同，平均損失為 **−½ ln(q(1 − q))**。當 q = ½ 時，對數裡的乘積最大，損失最低。代回去得到 **r = 3**。此時，相對於參考模型，對數機率比的變化量為零。模型仍可以把部分機率分給其他回答。

這些數字是從損失函數推導出來的，只考慮了這一對回答。實際訓練時，大量樣本共用模型參數，其他樣本也會改變這個機率比。

## 兩票剛好相反，分歧可能出在哪裡？

[我們的 DPO 綜述](https://arxiv.org/abs/2503.11701)從四個面向整理相關研究。以這道除法題為例，每個面向都對應一個問題。

1. **資料策略**　從保留下來的對話中，能看出使用者為什麼選這則回答嗎？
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

回到開頭的除法題，我會做一個小實驗。在同一題前面分別加上「我在核對收據」和「我想教女兒算除法」。模型會在第一種情境下比較偏好簡短答案，在第二種情境下比較偏好逐步講解嗎？再換一批沒見過的算式，對調候選回答的順序，分別呈現兩種情境的結果。

這正是**群體偏好對齊**裡的一個難題。兩個人各自的偏好可能都很穩定，放在一起卻像是互相矛盾。[RPO](/blog/rpo-zh-tw/) 追問兩份回答分別符合哪些要求，[P-GenRM](/blog/p-genrm-zh-tw/) 追問使用者過去的哪些選擇和這次有關。對這道除法題來說，缺的也許只是提問前的那一句話。
