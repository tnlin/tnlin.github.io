---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "UniSA 怎麼讀懂一則好壞參半的評論"
seo_title: "UniSA（ACM MM 2023）：統一多模態情感分析的生成式框架"
subtitle: "「耳機音質真好。我把它退了。」想替這則評論打分數，得先問一句，你在意的是哪個部分？"
card_summary: "「耳機音質真好。我把它退了。」想替這則評論打分數，得先問一句，你在意的是哪個部分？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2023-10-29 08:50:00 +0800
permalink: /blog/unisa-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACM MM 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/unisa/cover.jpg
cover_alt: "由鼠尾草綠、赭黃與陶土紅水彩象限構成的精密幾何羅盤玫瑰，象徵多模態情感方向的統一"
description: "UniSA 把四類情感任務交給同一個 BART 模型。結合 SAEval 的對照實驗，看看哪些任務受益，哪些會退步。"
keywords: ["UniSA", "SAEval", "多模態情感分析", "對話情緒辨識", "屬性級情感分析", "統一生成式框架", "ACM MM 2023", "林廷恩"]
tags: ["多模態情感分析", "統一生成式模型", "情緒辨識", "ACM MM 2023"]
publication: unisa
translations:
  - label: "English"
    lang: "en"
    url: "/blog/unisa/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/unisa-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/unisa-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/unisa/"
  - lang: "zh-Hans"
    url: "/blog/unisa-zh/"
  - lang: "zh-Hant"
    url: "/blog/unisa-zh-tw/"
  - lang: "x-default"
    url: "/blog/unisa/"
faqs:
  - q: "每個樣本都要有影片嗎？"
    a: "文字評論和多模態任務都在訓練範圍內。只有文字時，模型也能接收。"
  - q: "SAEval 包含多少個資料集？"
    a: "表 1 列出十二個，包含訓練用的 Amazon Review。表 3 報告其中十一個的測試成績。"
related_links:
- title: UniMSE
  url: /blog/unimse-zh-tw/
  note: 兩個人都給電影打了低分，一個氣得拍桌子，一個難過得說不出話。情感分數能幫模型分清這兩種情緒嗎？
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: 一句話裡提到塞車，聽起來像在抱怨。模型怎麼知道，說話的人其實是想說自己要走了？
---

「弦樂聽起來特別美。頭帶戴十分鐘就壓得疼。我退貨了。」

假如你是店長，大概想知道顧客願不願意推薦這副耳機。要是你負責設計喇叭，最關心的可能是第一句。負責頭帶設計的人，最好仔細讀讀第二句。

一個資料集可以把整條評論標成「負面」，另一個把音質標成「正面」。要是把兩份標注直接混在一起，又漏掉各自在問什麼，等於教模型自己和自己打架。

## 把問題還給模型

我們圍繞四種問題整理了 **SAEval**。評論分析關心總體評價，細粒度情感分析關心某項具體屬性。要是有顧客評測耳機的影片，還能問他的感受有多強烈。等到他和客服聊起來，聽說已經過了退貨期限，我們又會想知道他此刻是什麼情緒。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/taxonomy.png' | relative_url }}" alt="情感分析子任務分類架構：四大主任務與下游任務及其輸入輸出範例">
  <figcaption><strong>圖 1</strong>　先看目標那一欄。正負傾向、強度分數和情緒名稱，都可以是關於同一個人的答案。</figcaption>
</figure>

**UniSA** 把每種任務都寫成一道生成題。每個樣本告訴模型，要做什麼、這份資料允許哪些答案、手頭有什麼線索。資料集標識幫助模型區分不同標注團隊的習慣。如果是對話，還可以指明正在說話的人。

拿耳機來說，原文一個字都不用動，只改問題，就能得到三種不同的解讀。

| 問題 | 一種可能的答案 | 依據 |
|---|---|---|
| 音質怎麼樣？ | 正面 | 弦樂聽起來特別美。 |
| 戴著舒服嗎？ | 負面 | 頭帶壓得疼。 |
| 總體評價呢？ | 負面 | 顧客退貨了。 |

最後一行就有討論空間。顧客也可能特別喜歡這副耳機，只是尺寸不合適才退貨。把問題說清楚能消除一部分分歧，還有些判斷，即使讀了同一段評論，大家也未必意見一致。

## 同一個編碼器，有時得關掉聲音

我們改造了 BART，讓它把文字、聲音和視覺特徵放進同一條序列裡讀。文字評論天生沒有錄音，影片也可能因為拍攝角度看不清人臉。訓練時，我們會遮住一種或幾種輸入，讓模型也練習怎樣利用剩下的線索。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/architecture.png' | relative_url }}" alt="UniSA 單流多模態 Transformer 編解碼架構，整合任務特定提示、資料集嵌入與對比學習">
  <figcaption><strong>圖 2</strong>　沿著輸入走到共享編碼器。任務說明和證據一起傳入，解碼器才知道該生成哪種答案。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/prompt.png' | relative_url }}" alt="UniSA 任務特定提示於 IEMOCAP 對話情緒辨識的實例構造">
  <figcaption><strong>圖 3</strong>　讀這段 IEMOCAP 對話前，先找出說話者標記和候選情緒。它們告訴你該看誰的反應，以及這份資料要求區分哪些情緒。</figcaption>
</figure>

第一階段預訓練先按大致的正負傾向分組，把同組樣本組合起來，練習預測傾向，並拉近同類樣本的距離。第二階段則問，同一個樣本放到其他任務中，可能會得到什麼標籤？我們按各任務的標籤把樣本聚成一組組，在每個任務裡找距離最近的一組，借用它的標籤。

借來的標籤終究是**推測**。顧客完全可以對商品很失望，又真心感謝幫忙退款的客服。兩條同樣給商品差評的留言，對客服的情緒可能截然不同。

## 一起學，哪些任務會吃虧？

最值得比較的是同一個 BART 系統預訓練前後的差別。加入兩個階段的預訓練後，MOSI 的七分類準確率從 **38.92% 升到 48.54%**。可換到另一個影片情感資料集 MOSEI，同一項指標卻從 **50.91% 降到 50.03%**。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">讀實驗結果</div>
      <div class="widget-title">同一種訓練方法，換一份資料</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="saeval">MOSI</button>
      <button class="w-btn" type="button" data-w-tab="ablation">MOSEI</button>
      <button class="w-btn" type="button" data-w-tab="fewshot">少樣本</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="saeval">
    <p>不同 BART 版本的七分類準確率（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>加入預訓練</span><strong>48.54%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:48.54%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>額外預訓練前</span><strong>38.92%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:38.92%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="ablation">
    <p>相同的指標和模型組合（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>加入預訓練</span><strong>50.03%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:50.03%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>額外預訓練前</span><strong>50.91%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:50.91%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="fewshot">
    <p>推文情緒分類（597 個樣本）和情感傾向分類（450 個樣本）的宏平均 F1（表 5）。</p>
    <div class="bar-row"><div class="bar-meta"><span>UniSA · 情緒</span><strong>65.98</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:65.98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>T5 · 情緒</span><strong>59.56</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:59.56%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UniSA · 傾向</span><strong>64.17</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:64.17%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>T5 · 傾向</span><strong>66.13</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:66.13%"></div></div></div>
  </div>
</div>

兩套資料用的甚至是同一個指標。如果只呈現進步最多的一項，打算用一個模型替換多個專用系統的人就會低估風險。少樣本實驗也有類似現象。UniSA 在推文情緒分類上超過 T5，在推文情感傾向分類上卻落後了。

我還想做個更具體的測試。固定耳機評論，輪流問「音質」和「佩戴舒適度」。然後只改寫描述佩戴感受的那句話。真正讀懂問題的模型，兩個判斷中應該只有一個跟著改變。

完整 ACM MM 2023 論文請見 [arXiv:2309.01339](https://arxiv.org/abs/2309.01339)，模型程式碼與 SAEval 基準分別開源於 [github.com/lizaijing/UniSA](https://github.com/lizaijing/UniSA) 與 [github.com/lizaijing/SAEval-Benchmark](https://github.com/lizaijing/SAEval-Benchmark)。
