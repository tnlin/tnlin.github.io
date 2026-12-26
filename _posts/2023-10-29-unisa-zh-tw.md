---
layout: post
featured: false
title: "UniSA 如何分辨「音質好」和「耳機好」？"
seo_title: "UniSA · 同一則評論，為什麼有好評也有負評？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2023-10-29 08:50:00 +0800
permalink: /blog/unisa-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACM MM 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/unisa/cover.jpg
cover_alt: "由鼠尾草綠、赭黃與陶土紅水彩象限構成的精密幾何羅盤玫瑰，象徵多模態情感方向的統一"
description: "顧客喜歡音質，卻不推薦這副耳機。UniSA 把評價對象和可選答案寫進問題，讓同一個模型處理整體評價、單項評價、情感強度和情緒辨識。"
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
  - q: "手上只有一段網購評論，也能用 UniSA 嗎？"
    a: "只分析文字時，給出評論就夠了。如果是影片評測，UniSA 還可以利用聲音和畫面。"
  - q: "SAEval 包含多少個資料集？"
    a: "表 1 列出十二個，包含訓練用的 Amazon Review。表 3 報告其中十一個的測試成績。"
related_links:
- title: UniMSE
  url: /blog/unimse-zh-tw/
  note: "有的影片只有情感分數，有的只有情緒名稱。怎麼把它們放在一起訓練？"
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: "提到「塞 45 分鐘」，對方是在抱怨，還是在告訴我們他要走了？"
---

> 「這副耳機音質好，但戴起來夾耳朵，整體來說不推薦。」

負責調音的人讀到這句話，會把它算成一則好評。正準備下單的顧客看到最後，卻會把它當成負評。兩個人都能在原文裡找到依據。

把兩份資料放在一起訓練，模型就會看到一模一樣的評論，一次標成「正面」，另一次標成「負面」。**少了「在評價什麼」這個條件，模型怎麼知道該選哪一個？**

## 顧客在評價什麼？

我們整理的 **SAEval** 裡有四類任務。上面這則評論就能問兩類問題，一類看整體評價，一類只看某項特性。換成開箱影片，還可以問顧客的感受有多強烈。如果是顧客和客服的對話，也可以判斷他當下的情緒，例如是不是有點生氣。

<figure class="blog-figure">
  <img width="2640" height="1307" loading="lazy" decoding="async" src="{{ '/images/blog/unisa/taxonomy.webp' | relative_url }}" alt="情感分析子任務分類架構：四大主任務與下游任務及其輸入輸出範例">
  <figcaption><strong>圖 1</strong>　問題一變，答案的形式也會變。同一段評論，可以評整體好壞、單項優劣，也可以給情感強度打分。</figcaption>
</figure>

**UniSA** 把每種任務都寫成一道生成題。每個樣本告訴模型，要做什麼、這份資料允許哪些答案、手頭有什麼線索。資料集標識幫助模型區分不同標註團隊的習慣。如果是對話，還可以指明正在說話的人。

開頭那則評論一個字都不用改。只要換個評價對象，答案就有了差別。

| 評價對象 | 情感傾向 | 原文依據 |
|---|---|---|
| 音質 | 正面 | 「音質好」 |
| 配戴舒適度 | 負面 | 「戴起來夾耳朵」 |
| 耳機整體 | 負面 | 「整體來說不推薦」 |

假如模型只盯著最後一句「不推薦」，三個問題也能答對兩個。單獨問它音質如何，才會發現它漏掉了開頭的好評。

## 同一個編碼器，有時得關掉聲音

我們改造了 BART，讓它把文字、聲音和視覺特徵放進同一條序列裡讀。文字評論天生沒有錄音，影片也可能因為拍攝角度看不清人臉。訓練時，我們會遮住一種或幾種輸入，讓模型也練習怎樣利用剩下的線索。

<figure class="blog-figure">
  <img width="2749" height="1093" loading="lazy" decoding="async" src="{{ '/images/blog/unisa/architecture.webp' | relative_url }}" alt="UniSA 單流多模態 Transformer 編解碼架構，整合任務特定提示、資料集嵌入與對比學習">
  <figcaption><strong>圖 2</strong>　任務說明和可用的文字、聲音、畫面一起送進同一個編碼器。</figcaption>
</figure>

<figure class="blog-figure">
  <img width="2546" height="831" loading="lazy" decoding="async" src="{{ '/images/blog/unisa/prompt.webp' | relative_url }}" alt="UniSA 任務特定提示於 IEMOCAP 對話情緒辨識的實例構造">
  <figcaption><strong>圖 3</strong>　在這段 IEMOCAP 對話裡，說話者標記指明要判斷誰的反應，候選情緒列表給出可以選擇的答案。</figcaption>
</figure>

第一階段預訓練先按大致的正負傾向分組，把同組樣本組合起來，練習預測傾向，並拉近同類樣本的距離。第二階段則問，同一個樣本放到其他任務中，可能會得到什麼標籤？我們按各任務的標籤把樣本聚成一組組，在每個任務裡找距離最近的一組，借用它的標籤。

借來的標籤只是**推測**。顧客完全可以心平氣和地說「這副耳機夾耳朵，我不推薦」。負評很明確，卻不足以說明顧客正在生氣。

## 一起學，哪些任務會吃虧？

最值得比較的是同一個 BART 系統預訓練前後的差別。加入兩個階段的預訓練後，MOSI 的七分類準確率從 **38.92% 升到 48.54%**。可換到另一個影片情感資料集 MOSEI，同一項指標卻從 **50.91% 降到 50.03%**。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">增加預訓練後，哪些資料集上的表現變了？</div>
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

我還想把評論裡的「戴起來夾耳朵」換成「戴一整天也很舒服」，再分別問音質和配戴感受。後者應該從負面變成正面。要是音質評價也跟著變了，就得懷疑模型有沒有分清楚我們在問什麼。

完整 ACM MM 2023 論文請見 [arXiv:2309.01339](https://arxiv.org/abs/2309.01339)，模型程式碼與 SAEval 基準分別開源於 [github.com/lizaijing/UniSA](https://github.com/lizaijing/UniSA) 與 [github.com/lizaijing/SAEval-Benchmark](https://github.com/lizaijing/SAEval-Benchmark)。
