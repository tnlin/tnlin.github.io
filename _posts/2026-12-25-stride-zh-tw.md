---
layout: post
featured: false
title: "STRIDE：一道題算錯了，AI 該從哪一步重來？"
seo_title: "STRIDE：一道題算錯了，AI 該從哪一步重來？"
date: 2026-12-25 09:15:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/stride-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2026"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/stride/cover.jpg
cover_alt: "半透明推理節點在幾何圓弧引導下逐步修正回到最優路徑"
description: "從團體票價的例子看，為什麼模型值得回到算對的步驟再試一次。STRIDE 在 MATH-500 上比較文字提示和重試起點各自帶來的變化。"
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
  - q: "驗證器怎麼會看出答案不對，卻把正確的步驟判錯？"
    a: "獎勵取決於它能不能判斷最終答案的對錯。即使把正確的步驟當成錯誤，只要整體判斷正確，仍能得到獎勵。"
related_links:
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "如果練習題和評分標準也能隨著模型的進步而改變呢？"
  - title: "P-GenRM（ICLR 2026 Oral）"
    url: "/blog/p-genrm-zh-tw/"
    note: "使用者的需求不同，同一份回答該怎麼評？"
---

學校要買 200 張門票，原價每張 101 元，團體票每張 99 元。總共省了多少錢？

每張便宜 2 元，200 張就省了 **400 元**。

假設有位同學先算出原價總額 20,200 元和團體票總額 19,800 元。兩步都對，最後做減法時，他卻寫下「省了 300 元」。

你會怎麼提醒他？說「再檢查一下減法」，能幫他修正眼前的錯誤。問「一張票便宜了多少」，他還有機會發現更簡單的解法。

在 [STRIDE](https://arxiv.org/abs/2605.18851) 裡，我們訓練一個 AI 解題，另一個 AI 檢查它的解答。門票題是我們為了說明方法設計的例子。即使前面幾步都算對了，**讓模型回頭想想還有沒有別的解法，仍然值得一試**。

## 同一道題，可以從哪裡重來？

負責檢查的模型能指出減法有誤。解題模型可以保留兩個總額，只修正減法，也可以回到原題，重新考慮怎麼算。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">教學範例</div>
      <div class="widget-title">買 200 張票省了多少錢？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="arith">重算減法</button>
      <button class="w-btn" type="button" data-w-tab="logic">先算一張票</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="arith">
    <div class="w-grid-2">
      <div class="w-box"><h4>保留兩個總額</h4><p>檢查模型提示「從 19,800 元到 20,200 元，還差多少？」</p></div>
      <div class="w-box"><h4>分兩步算</h4><p>加 200 元到 20,000 元。<br>再加 200 元到 20,200 元。共省 <strong>400 元</strong>。</p></div>
    </div>
    <p>前兩步算出的總額都用上了。</p>
  </div>
  <div class="w-panel" data-w-panel="logic">
    <div class="w-grid-2">
      <div class="w-box"><h4>回到原題</h4><p>解題模型重新讀題，發現每張票省下的錢都一樣。</p></div>
      <div class="w-box"><h4>先算每張便宜多少</h4><p>101 − 99 = 2 元。<br>200 張票共省 200 × 2 = <strong>400 元</strong>。</p></div>
    </div>
    <p>這次兩個總額都不用算。</p>
  </div>
</div>

檢查模型不必先想出這條捷徑。STRIDE 讓解題模型回到較早的步驟，自己試試其他解法。

## 兩個模型怎麼一起學？

我們把負責檢查的模型稱為**驗證器**。它逐步寫下評語，最後判斷整份解答對不對。實驗中，Qwen2.5-Math-7B 負責解題，Qwen2.5-7B 擔任驗證器。訓練驗證器時，我們只需對照標準答案檢查它的整體判斷，無須請人替每一步評分。

這也帶來一個風險。驗證器知道 300 元不對，卻可能誤以為第一個總額就算錯了。因此，評語只用來幫模型重新作答。重試能不能得分，仍要另外核對標準答案。

<figure class="blog-figure">
  <img width="2569" height="1243" loading="lazy" decoding="async" src="{{ '/images/blog/stride/framework.webp' | relative_url }}" alt="STRIDE 三階段交替框架：基礎 GRPO、生成式驗證器 RLVR 與引導軌跡重走">
  <figcaption>第三階段，驗證器的評語幫助模型決定怎麼重新作答。新解答在組內能得到多少相對獎勵，只取決於每次作答的最終答案是否正確。</figcaption>
</figure>

訓練中交替進行三種更新。

1. **解題。** 每題嘗試五次。群組相對策略最佳化（GRPO）比較這五份解答的分數。如果五次全錯，分數都一樣，模型就無法從比較中判斷哪種解法更好。
2. **檢查。** 解題模型每更新三次，驗證器就用新解答訓練一次。它逐步寫出評語，再給出整體判斷。判斷對了，驗證器才能得到獎勵。
3. **重試。** 解題模型更新九次、驗證器更新三次後，挑出五次都答錯、驗證器也判錯的題目。在驗證器最先標記為錯誤的步驟，提示解題模型修正錯誤。在更早的每一步，只保留先前的推導，讓模型另找解法。這次更新只用重新作答的結果。

假如重試時有一次算出 400 元，其他幾次仍是 300 元，模型就有了一個可以學習的成功例子。如果還是全錯，每份解答的分數就仍然一樣。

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

## 標準答案能告訴我們多少？

門票題的兩種解法都能拿滿分。核對 400 元，只能知道模型有沒有答對。想知道它有沒有學會先比較單價，還得看它寫下的步驟。

換成開放式對話，連這份標準答案都很難找到。假如一個 AI 提出改寫建議，又給改完的回答打了高分，讀者真的比較喜歡新版嗎？
