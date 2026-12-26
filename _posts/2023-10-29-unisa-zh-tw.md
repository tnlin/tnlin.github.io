---
layout: post
featured: false
title: "UniSA 怎麼讀懂一則好壞參半的評論"
seo_title: "UniSA（ACM MM 2023）：統一多模態情感分析的生成式框架"
last_modified_at: 2026-12-26 12:10:40 +0800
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
  - q: "只有文字評論，沒有影片，UniSA 能用嗎？"
    a: "可以。SAEval 中有些任務只用文字。遇到多模態任務時，同一個模型還能利用聲音和畫面。"
  - q: "SAEval 包含多少個資料集？"
    a: "表 1 列出十二個，包含訓練用的 Amazon Review。表 3 報告其中十一個的測試成績。"
related_links:
- title: UniMSE
  url: /blog/unimse-zh-tw/
  note: "有的影片標了情感分數，有的標了情緒類別。兩種資料怎樣一起訓練？"
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: "一句話裡，哪個詞說得特別慢，會影響模型對意圖的判斷嗎？"
---

「弦樂聽起來特別美。頭帶戴十分鐘就壓得疼。我退貨了。」

假如你是店長，大概想知道顧客願不願意推薦這副耳機。要是你負責設計喇叭，最關心的可能是第一句。負責頭帶設計的人，最好仔細讀讀第二句。

一個資料集可以把整則評論標成「負面」，另一個把音質標成「正面」。要是把兩份標註直接混在一起，又漏掉各自在問什麼，等於教模型自己和自己打架。

## 顧客到底對什麼不滿意？

我們圍繞四種問題整理了 **SAEval**。評論分析關心總體評價，細粒度情感分析關心某項具體屬性。要是有顧客評測耳機的影片，還能問他的感受有多強烈。等到他和客服聊起來，聽說已經過了退貨期限，我們又會想知道他此刻是什麼情緒。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/taxonomy.png' | relative_url }}" alt="情感分析子任務分類架構：四大主任務與下游任務及其輸入輸出範例">
  <figcaption><strong>圖 1</strong>　問題一變，答案的形式也會變。同一段評論，可以評整體好壞、單項優劣，也可以給情感強度打分。</figcaption>
</figure>

**UniSA** 把每種任務都寫成一道生成題。每個樣本告訴模型，要做什麼、這份資料允許哪些答案、手頭有什麼線索。資料集標識幫助模型區分不同標註團隊的習慣。如果是對話，還可以指明正在說話的人。

拿耳機來說，原文一個字都不用動，只改問題，就能得到三種不同的解讀。

| 問題 | 一種可能的答案 | 依據 |
|---|---|---|
| 音質怎麼樣？ | 正面 | 弦樂聽起來特別美。 |
| 戴著舒服嗎？ | 負面 | 頭帶壓得疼。 |
| 總體評價呢？ | 負面 | 顧客退貨了。 |

最後一列就有討論空間。顧客也可能特別喜歡這副耳機，只是尺寸不合適才退貨。把問題說清楚能消除一部分分歧，還有些判斷，即使讀了同一段評論，大家也未必意見一致。

## 同一個編碼器，有時得關掉聲音

我們改造了 BART，讓它把文字、聲音和視覺特徵放進同一條序列裡讀。文字評論天生沒有錄音，影片也可能因為拍攝角度看不清人臉。訓練時，我們會遮住一種或幾種輸入，讓模型也練習怎樣利用剩下的線索。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/architecture.png' | relative_url }}" alt="UniSA 單流多模態 Transformer 編解碼架構，整合任務特定提示、資料集嵌入與對比學習">
  <figcaption><strong>圖 2</strong>　任務說明和可用的文字、聲音、畫面一起送進同一個編碼器。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/prompt.png' | relative_url }}" alt="UniSA 任務特定提示於 IEMOCAP 對話情緒辨識的實例構造">
  <figcaption><strong>圖 3</strong>　在這段 IEMOCAP 對話裡，說話者標記指明要判斷誰的反應，候選情緒列表給出可以選擇的答案。</figcaption>
</figure>

第一階段預訓練先按大致的正負傾向分組，把同組樣本組合起來，練習預測傾向，並拉近同類樣本的距離。第二階段則問，同一個樣本放到其他任務中，可能會得到什麼標籤？我們按各任務的標籤把樣本聚成一組組，在每個任務裡找距離最近的一組，借用它的標籤。

借來的標籤終究是**推測**。顧客完全可以對商品很失望，又真心感謝幫忙退款的客服。兩條同樣給商品差評的留言，對客服的情緒可能截然不同。

## 一起學，哪些任務會吃虧？

最值得比較的是同一個 BART 系統預訓練前後的差別。加入兩個階段的預訓練後，MOSI 的七分類準確率從 **38.92% 升到 48.54%**。可換到另一個影片情感資料集 MOSEI，同一項指標卻從 **50.91% 降到 50.03%**。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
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

少樣本實驗也有類似的分歧。同樣是讀推文，判斷具體情緒時 UniSA 超過了 T5，判斷正負傾向時卻落後了。要決定是否用一個模型接手多項任務，得先弄清實際工作中哪種判斷最常用。

我還想做個更具體的測試。固定耳機評論，輪流問「音質」和「佩戴舒適度」。然後只改寫描述佩戴感受的那句話。真正讀懂問題的模型，兩個判斷中應該只有一個跟著改變。

完整 ACM MM 2023 論文請見 [arXiv:2309.01339](https://arxiv.org/abs/2309.01339)，模型程式碼與 SAEval 基準分別開源於 [github.com/lizaijing/UniSA](https://github.com/lizaijing/UniSA) 與 [github.com/lizaijing/SAEval-Benchmark](https://github.com/lizaijing/SAEval-Benchmark)。
