---
layout: post
featured: false
title: "STRIDE：模型算錯了，該從哪一步重新開始？"
seo_title: "STRIDE：模型算錯了，該從哪一步重新開始？"
date: 2026-12-25 09:15:00 +0800
last_modified_at: 2026-12-26 12:10:40 +0800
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
    a: "單次作答（pass@1）時，解題模型獨立完成題目。另一組實驗讓它產生多份解答，再用過程獎勵模型排序。"
  - q: "為什麼驗證器看得出答案不對，卻可能誤判是哪一步算錯？"
    a: "獎勵取決於它能不能判斷最終答案的對錯。即使把正確的步驟當成錯誤，只要整體判斷正確，仍能得到獎勵。"
related_links:
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "如果練習題和評分標準也能隨著模型的進步而改變呢？"
  - title: "P-GenRM（ICLR 2026 Oral）"
    url: "/blog/p-genrm-zh-tw/"
    note: "使用者的需求不同，同一份回答該怎麼評？"
---

下面這題從哪一步開始算錯了？

> 求 101² − 99²。
>
> 1. 101² = 10,201。
>
> 2. 99² = 9,801。
>
> 3. 10,201 − 9,801 = 300。

第三步的減法算錯了。不過，如果要給學生一個提示，我可能會請他回到**第一步之前**。兩個數相差 2，總和正好是 200。用平方差公式，只要算 2 × 200。

做 [STRIDE](https://arxiv.org/abs/2605.18851) 時，我們也面臨同樣的選擇。模型答錯了，該讓它從第一個錯誤改起，還是讓它退回去想想，當初選的解法雖然沒錯，會不會讓後面的計算變得更難？

## 同一個錯誤，從兩個位置重來

核對最後的答案，只能知道 300 不對。逐步評分，還能指出減法出了問題。如果驗證器能寫一句評語，就可以進一步建議解題模型換種減法試試。

以下示範兩種重新作答的方式。兩種解法最後都要核對答案。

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
      <div class="w-box"><h4>重新選擇解法</h4><p>回到原題，解題模型可以先看兩個數有什麼關係，再決定要不要分別算出平方。</p></div>
      <div class="w-box"><h4>先分解因式</h4><p>(101 − 99) × (101 + 99)<br>= 2 × 200 = <strong>400</strong>。</p></div>
    </div>
    <p>這次繞過了容易出錯的減法。因式分解這條路需要解題模型自己找到。</p>
  </div>
</div>

前兩行都算對了，再準確的驗證器也不會把它們標成錯誤。讓解題模型回到這些正確的步驟，它才有機會從頭換一種解法。

## 兩個模型怎麼一起學？

我們讓一個模型負責**解題**，另一個負責**逐步檢查**。在 Qwen 實驗中，兩個角色分別由 Qwen2.5-Math-7B 和 Qwen2.5-7B 擔任。訓練驗證器時，我們已經知道最終答案對不對，只要檢查它的整體判斷是否正確，就能給出獎勵，省去了逐行人工標記。

這裡有個風險。驗證器能看出 300 錯了，卻可能把責任歸到第一步。因此，我們把「建議從哪裡再試」和「怎樣算有進步」分開處理。

<figure class="blog-figure">
  <img src="{{ '/images/blog/stride/framework.png' | relative_url }}" alt="STRIDE 三階段交替框架：基礎 GRPO、生成式驗證器 RLVR 與引導軌跡重走">
  <figcaption>第三階段，驗證器的評語幫助模型決定怎麼重新作答。新解答在組內能得到多少相對獎勵，只取決於每次作答的最終答案是否正確。</figcaption>
</figure>

訓練中交替進行三種更新。

1. **解題。** 每題嘗試五次。群組相對策略最佳化（GRPO）比較這五份解答的分數。如果五次全錯，分數都一樣，模型就無法從比較中判斷哪種解法更好。
2. **檢查。** 解題模型每更新三次，驗證器就用新解答訓練一次。它逐步寫出評語，再給出整體判斷。判斷對了，驗證器才能得到獎勵。
3. **重試。** 解題模型更新九次、驗證器更新三次後，挑出五次都答錯、驗證器也判錯的題目。在驗證器最先標記為錯誤的步驟，提示解題模型修正錯誤。在更早的每一步，只保留先前的推導，讓模型另找解法。這次更新只用重新作答的結果。

假如新答案裡終於有一次得到 400，其他幾次還是 300，GRPO 就有了可以比較的好壞樣本。如果整組仍然全錯，每次嘗試的相對優勢都是零。評語寫得再有說服力，也不能直接為解題模型加分。

## 是提示有用，還是重來的位置重要？

我們在 MATH-500 上分別改變這兩個條件。固定從驗證器最先標記的那一步重試，加上文字提示後，正確率從 74.8% 升到 78.5%。即使不給提示，多選幾個起點也有幫助。

| 再試位置 | 無文字提示 | 有文字提示 |
|:--|--:|--:|
| 驗證器最先標記的步驟 | 74.8% | 78.5% |
| 多個位置 | 79.1% | **84.6%** |

兩個條件都滿足時，正確率最高。不過，重試需要額外的訓練時間。同樣用八張 H20，一般 GRPO 訓練了 32 小時，STRIDE 訓練了 40 小時。為了比較相同預算下的表現，我們也讓 GRPO 訓練 40 小時，分別嘗試增加訓練步數和每批的樣本數。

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

## 原本全錯的題目，有多少能在重試後答對？

在訓練更複雜的驗證器前，我想先統計原本整組全錯的題目裡，有多少在重新作答後至少對了一次。接著，把同一道題從被指出錯誤的位置再試和從更早位置再試的結果分開看。這樣才能分清模型學到的是更穩的減法，還是更好的解題策略。

算術題裡，400 對不對，可以獨立驗算。換成開放式對話，如果同一個模型既建議怎麼改，又負責替修改後的回答打分數，我們怎麼知道使用者真的比較喜歡新版？
