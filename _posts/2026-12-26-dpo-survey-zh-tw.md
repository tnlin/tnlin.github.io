---
layout: post
featured: false
category_key: rm
category_label: "偏好最佳化"
title: "DPO 遇到平手，為什麼模型還偏愛其中一個回答？"
seo_title: "DPO 綜述 · 直接偏好最佳化如何處理分歧"
subtitle: "兩位使用者的選擇剛好相反。用一個 3 比 1 的例子，算清參考模型在直接偏好最佳化中扮演的角色。"
card_summary: "兩位使用者的選擇剛好相反。用一個 3 比 1 的例子，算清參考模型在直接偏好最佳化中扮演的角色。"
last_modified_at: 2026-12-26 11:29:03 +0800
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
  - q: "多收一些投票就能解決嗎？"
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
    note: "透過改寫指令釐清哪些限制更重要。"
---

「幫我算一下 84 ÷ 4。」

**回答 A** 說「21」。

**回答 B** 說「把 84 拆成 80 和 4，分別除以 4，得到 20 和 1。加起來就是 21。」

一個人正在核對收據，另一個人想教孩子算除法。兩人各有所選。把背景拿掉，訓練資料裡就剩下兩個完全相同的問題，配著方向相反的偏好標記。

[直接偏好最佳化（DPO）](https://arxiv.org/abs/2305.18290) 會讓模型以相同機率生成 A 和 B 嗎？**得先看看參考模型。**

不必先訓一個模型。把下面兩個容易混在一起的機率分開，就可以算出答案。

* **生成機率。** 從這句話出發，模型寫出 A 的可能性是寫出 B 的幾倍？它也可能生成第三種回答。
* **偏好機率。** 只把 A 和 B 擺在一個人面前，模型估計這個人選 A 的可能性有多大？

在標準 DPO 中，第二個預測取決於第一個比值相對參考模型改變了多少。參考模型通常就是開始偏好訓練前保留的那一版模型。兩張相反的選票要求偏好預測儘可能接近 50%。至於參考模型原本多常寫出哪條回答，得另外去看。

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

兩票權重相同，平均損失為 **−½ ln[q(1 − q)]**。當 q = ½ 時，對數裡的乘積最大，損失最低。代回去得到 **r = 3**。此時，相對於參考模型，對數機率比的變化量為零。模型仍可以把部分機率分給其他回答。

這些數字是從損失函數推導出來的，只考慮了這一對回答。實際訓練時，大量樣本共用模型參數，其他樣本也會改變這個機率比。

## 我會先改哪裡？

[我們的 DPO 綜述](https://arxiv.org/abs/2503.11701)從四個面向整理了相關研究。遇到偏好分歧，我會依序問四個問題。

1. **資料策略**　從保留下來的對話中，能看出使用者為什麼選這則回答嗎？
2. **學習框架**　用現有的偏好資料離線訓練，還是讓目前的模型產生新回答，再蒐集回饋？
3. **約束機制**　參考模型原本有多偏向 A？票數相同時，這種傾向可能延續下去。
4. **模型特性**　模型會不會只是偏愛長回答？可以換成兩則同樣簡短、教學思路卻不同的回答再測。

我會先從資料著手。把「我在核對收據」或「我想教女兒算除法」補回問題裡，換一批新算式，分別報告兩種情境的結果。

這也是**群體偏好對齊**最吸引我的地方。兩個人的回饋各自都很穩定，只要少了開頭那句話，模型看到的就可能只剩雜訊。

## 換一個偏好最佳化演算法，能解決問題嗎？

剛才的除法只演示了損失函式的性質。我們在[綜述表 II](https://arxiv.org/html/2503.11701v1#S4) 裡還做了實際訓練。下面擷取 Mistral-7B 的三組結果，每個數字都是指令遵循、數學、推理等六項評測的均分。

| 訓練方法 | 從基礎模型開始 | 從指令模型開始 |
|:--|--:|--:|
| 監督微調 | 25.4 | **34.9** |
| DPO | 26.8 | 34.2 |
| ORPO | **31.6** | 32.6 |

ORPO 把監督學習和基於賠率比的偏好目標結合起來。看左邊，它的優勢很大。看右邊，它甚至低於監督微調。兩邊的資料準備也不同。指令模型這一組用 UltraFeedback 的問題重新生成了候選回答，所以不能把變化全歸因於初始模型。

如果是開頭的除法題，我會先做一個成本更低的實驗。把兩種背景補回去，檢查核對賬單的人能否拿到簡短答案，教孩子的人能否拿到解題過程。換一批沒見過的算式，把候選回答的順序也調過來再測。假如單靠補回背景就能解釋大多數平票，下一批標註該多收集什麼資訊，就很清楚了。

一張選票究竟省略了什麼？[RPO](/blog/rpo-zh-tw/) 追問的是，指令中有哪些要求互相抵消了。[P-GenRM](/blog/p-genrm-zh-tw/) 追問的是，這位使用者過去做過的選擇，哪些和眼前的請求有關。
