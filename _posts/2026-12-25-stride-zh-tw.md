---
layout: post
featured: false
category_key: rl
category_label: "強化學習"
title: "STRIDE：模型算錯了，該從哪一步重新開始？"
seo_title: "STRIDE：模型算錯了，該從哪一步重新開始？"
subtitle: "最後一行的減法算錯了。該讓模型重算這一步，還是回到開頭，換個不用算平方的方法？"
card_summary: "最後一行的減法算錯了。該讓模型重算這一步，還是回到開頭，換個不用算平方的方法？"
date: 2026-12-25 09:15:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/stride-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2026"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/stride/cover.jpg
cover_alt: "半透明推理節點在幾何圓弧引導下逐步修正回到最優路徑"
description: "STRIDE 讓驗證器指出推理錯誤，解題模型從多個位置再試。用一道平方差題理解分步語言回饋，再看 MATH-500 上單點、多點再試的消融結果。"
keywords: ["STRIDE", "大模型推理", "分步語言回饋", "RLVR", "GRPO", "過程監督", "生成式驗證器", "NeurIPS 2026", "林廷恩"]
tags: ["強化學習", "大模型推理", "過程監督", "NeurIPS 2026"]
publication: stride
translations:
  - label: "English"
    lang: "en"
    url: "/blog/stride/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/stride-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/stride-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/stride/"
  - lang: "zh-Hans"
    url: "/blog/stride-zh/"
  - lang: "zh-Hant"
    url: "/blog/stride-zh-tw/"
  - lang: "x-default"
    url: "/blog/stride/"
faqs:
  - q: "實際作答時還需要驗證器嗎？"
    a: "單次作答（pass@1）直接評估解題模型。論文還單獨測試了生成多個答案，再用過程獎勵模型排序的做法。"
  - q: "為什麼驗證器會找錯第一處錯誤？"
    a: "整體判斷正確就能得到獎勵，這個獎勵並未說明具體哪一行算錯了。定位錯誤的能力需要單獨評估。"
related_links:
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "當模型進步時，如何調整它接下來練習的題目？"
  - title: "P-GenRM（ICLR 2026 Oral）"
    url: "/blog/p-genrm-zh-tw/"
    note: "同樣的回答，使用者過去的選擇會怎樣影響評分？"
---

先找找，下面這題從哪一步開始算錯了。

> 求 101² − 99²。
>
> 1. 101² = 10,201。
>
> 2. 99² = 9,801。
>
> 3. 10,201 − 9,801 = 300。

前兩步都對。可如果我坐在學生旁邊，我可能會請他回到**第一步之前**。仔細看，兩個數只差 2，相加正好是 200。套用平方差公式，直接算 2 × 200 就行。

做 [STRIDE](https://arxiv.org/abs/2605.18851) 時，我們也遇到了這個選擇。模型算錯了，可以修正最早出現的錯誤，也可以回頭檢查更早做的決定。那個決定在數學上完全成立，卻讓後面的計算容易出錯。怎麼讓模型把兩種機會都用起來？

## 同一個錯誤，從兩個位置重來

只檢查答案，知道的是 300 錯了。給每一步評分，可以指出第三行分數低。再往前走一步，讓驗證器用一句話解釋哪裡有問題，解題模型就知道下一次具體可以試什麼。

切換下面兩個起點，看看解法怎麼變。這是為了說明原理設計的例子，兩條路線最後都要核對答案。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">解題範例</div>
      <div class="widget-title">101² − 99²</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="arith">修正第三行</button>
      <button class="w-btn" type="button" data-w-tab="logic">回到第一行之前</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="arith">
    <div class="w-grid-2">
      <div class="w-box"><h4>保留兩個平方的結果</h4><p>驗證器指出減法有誤。「試試先減去 9,800。還要再減多少？」</p></div>
      <div class="w-box"><h4>繼續算</h4><p>10,201 − 9,800 = 401。<br>再減去剩下的 1，得到 <strong>400</strong>。</p></div>
    </div>
    <p>保留原來的思路，只修正一步運算。</p>
  </div>
  <div class="w-panel" data-w-panel="logic">
    <div class="w-grid-2">
      <div class="w-box"><h4>重新選擇解法</h4><p>解題模型重新看到原題，可以先考慮其他辦法，再決定是否展開平方。</p></div>
      <div class="w-box"><h4>先分解因式</h4><p>(101 − 99) × (101 + 99)<br>= 2 × 200 = <strong>400</strong>。</p></div>
    </div>
    <p>這次繞過了容易出錯的減法。因式分解這條路需要解題模型自己找到。</p>
  </div>
</div>

即使驗證器非常準確，提前幾步再試也有價值。把兩個平方分別算出來沒有任何數學錯誤。只負責找錯的老師，完全可以給這兩步打勾。

## 兩個模型怎麼一起學？

我們讓一個模型負責**解題**，另一個負責**逐步檢查**。在 Qwen 實驗中，兩個角色分別由 Qwen2.5-Math-7B 和 Qwen2.5-7B 擔任。訓練驗證器時，我們已經知道最終答案對不對，只要檢查它的整體判斷是否正確，就能給出獎勵，省去了逐行人工標記。

這裡有個風險。驗證器能看出 300 錯了，卻可能把責任歸到第一步。因此，我們把「建議從哪裡再試」和「怎樣算有進步」分開處理。

<figure class="blog-figure">
  <img src="{{ '/images/blog/stride/framework.png' | relative_url }}" alt="STRIDE 三階段交替框架：基礎 GRPO、生成式驗證器 RLVR 與引導軌跡重走">
  <figcaption>沿著一次失敗的解答看到第三階段。驗證器的評語進入下一次作答的提示，最終答案的對錯則決定新解法在組內的相對獎勵。</figcaption>
</figure>

訓練中交替進行三種更新。

1. **解題。** 每一題嘗試五次。群組相對策略最佳化（GRPO）會比較同一組答案的對錯。如果五次全錯，組內就沒有哪一次比其他次更值得鼓勵。
2. **檢查。** 解題模型每更新三次，驗證器就用新解答訓練一次。它逐步寫出評語，再給出整體判斷。判斷對了，驗證器才能得到獎勵。
3. **再試。** 累積九次解題更新、三次驗證器更新後，選出所有嘗試都失敗、驗證器也看出失敗的題目。從最早被指出的錯誤以及更早的多個位置，分別保留之前的推導，重新往下寫。這次只用重新作答的結果訓練解題模型。

假如新答案裡終於有一次得到 400，其他幾次還是 300，GRPO 就有了可以比較的好壞樣本。如果整組仍然全錯，每次嘗試的相對優勢都是零。評語寫得再有說服力，也不能直接為解題模型加分。

## 是提示有用，還是重來的位置重要？

我們在 MATH-500 上分別改變這兩個條件。固定在最早出錯的那一步再試，加入文字提示後，正確率從 74.8% 升到 78.5%。即使不給提示，多選幾個起點也有幫助。

| 再試位置 | 無文字提示 | 有文字提示 |
|:--|--:|--:|
| 最早出錯的一步 | 74.8% | 78.5% |
| 多個位置 | 79.1% | **84.6%** |

這組實驗裡，兩項結合效果最好。但再試要花時間。在同樣的八張 H20 上，一般 GRPO 跑了 32 小時，STRIDE 跑了 40 小時。切換到「相同訓練時間」，可以看到我們也給 GRPO 40 小時，用多出的時間增加訓練步數或每批多取一些樣本。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Qwen2.5 · 7B</div>
      <div class="widget-title">換一種比較條件，結果有什麼變化？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="math">五項數學測試</button>
      <button class="w-btn" type="button" data-w-tab="ood">四項其他測試</button>
      <button class="w-btn" type="button" data-w-tab="compute">相同訓練時間</button>
      <button class="w-btn" type="button" data-w-tab="infer">增加答題次數</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="math">
    <div class="bar-row"><div class="bar-meta"><span>SFT</span><strong>25.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:25.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO</span><strong>37.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:37%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>TANGO</span><strong>46.1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:46.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>STRIDE</span><strong>51.1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:51.1%"></div></div></div>
    <p>MATH-500、AIME 2024、AIME 2025、AMC 2023 和 OlympiadBench 的平均分。TANGO 結合每一步的分數和最終結果獎勵。</p>
  </div>
  <div class="w-panel" data-w-panel="ood">
    <div class="bar-row"><div class="bar-meta"><span>SFT</span><strong>52.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:52.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO</span><strong>57.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:57.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>TANGO</span><strong>61.1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:61.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>STRIDE</span><strong>64.9</strong></div><div class="bar-track"><div class="bar-val warm" style="width:64.9%"></div></div></div>
    <p>BoardgameQA、CRUXEval、StrategyQA 和 TableBench 的平均分。其中相對 TANGO 提高最多的是 BoardgameQA，增加 6.3 分。</p>
  </div>
  <div class="w-panel" data-w-panel="compute">
    <div class="bar-row"><div class="bar-meta"><span>GRPO · 增加步數</span><strong>74.4%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74.4%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO · 增加每批樣本數</span><strong>75.2%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:75.2%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>TANGO</span><strong>81.4%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:81.4%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>STRIDE</span><strong>84.6%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:84.6%"></div></div></div>
    <p>每種方法都在八張 H20 上訓練約 40 小時，比較 MATH-500 正確率。</p>
  </div>
  <div class="w-panel" data-w-panel="infer">
    <div class="bar-row"><div class="bar-meta"><span>GRPO · pass@1</span><strong>74.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO · best of 8</span><strong>78.2%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78.2%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO · best of 16</span><strong>79.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:79.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>STRIDE · pass@1</span><strong>84.6%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:84.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>STRIDE · best of 8</span><strong>88.2%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:88.2%"></div></div></div>
    <p>MATH-500 正確率。多次作答時用過程獎勵模型選出一個答案。GRPO 訓練了 32 小時，STRIDE 訓練了 40 小時。</p>
  </div>
</div>

[論文表 3](https://arxiv.org/html/2605.18851v1) 的平均分和表 4 到表 6 的對照實驗回答的是不同問題。五項數學測試裡包括 AIME 2025，STRIDE 在這項上得了 23.3%。**84.6%** 是單看 MATH-500 的成績。

## 我會保留的檢查

在訓練更複雜的驗證器前，我想先統計原本整組全錯的題目裡，有多少在重新作答後至少對了一次。接著，把同一道題從被指出錯誤的位置再試和從更早位置再試的結果分開看。這樣才能分清模型學到的是更穩的減法，還是更好的解題策略。

算術題還有個開放式對話很少具備的便利條件。400 對不對，可以獨立驗算。換成對話，如果同一個模型既建議怎麼改，又負責宣布改得更好，就需要額外的證據來判斷使用者是否真的更滿意。
