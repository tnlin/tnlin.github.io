---
layout: post
featured: false
title: "SPECTRA 如何從錄音裡聽出說話者的意圖？"
seo_title: "SPECTRA · 詞語在什麼時候說出口，會影響意圖判斷嗎？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2023-07-10 08:50:00 +0800
permalink: /blog/spectra-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/spectra/cover.jpg
cover_alt: "層疊的灰藍色語音波形透過垂直金色虛線精準錨定至下方綠色文字詞元區間"
description: "SPECTRA 用 960 小時的 Podcast 練習找出每個詞的起訖時間。在 MIntRec 的一道測試題上，加了這項訓練，模型的判斷從「抱怨」變成了「離開」。"
keywords: ["SPECTRA", "語音文本預訓練", "口語對話理解", "時間位置預測", "跨模態對齊", "WavLM", "ACL 2023", "林廷恩"]
tags: ["語音文本預訓練", "口語對話", "跨模態對齊", "ACL 2023"]
publication: spectra
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spectra/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spectra/"
  - lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
  - lang: "x-default"
    url: "/blog/spectra/"
faqs:
  - q: "每次拿到新錄音，都要先標出每個詞的起止時間嗎？"
    a: "詞語的起止時間用來給模型做預訓練。實際判斷意圖時，給模型錄音和逐字稿就可以。"
  - q: "為什麼更早的對話只保留文字？"
    a: "同樣一段話，聲音對應的序列更長。只保留兩輪錄音，可以在相同預算下多讀幾輪文字。"
related_links:
- title: SpokenWOZ
  url: /blog/spokenwoz-zh-tw/
  note: "電話裡明明說了「八」，逐字稿裡卻沒有。助理還能記對號碼嗎？"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh-tw/
  note: "對方說到「我的訂單編號是……」就停了，助理該接話嗎？"
---

> 「我要去退貨，路上還得塞 45 分鐘。」

這是論文表 3 裡一道英文測試題的大意。前半句像在告訴大家自己要走了，後半句聽起來又像在抱怨塞車。MIntRec 把這句話的意圖標成「離開」。我們訓練的一個模型選了「抱怨」。

讓同一個模型多做一項練習，它就答對了這一題。這項練習只要求它**在錄音裡找出每個詞的起訖時間**。

## 「四十五」說了多久？

你可以先用平常的速度唸一遍，再把「四十五」拉得很長。兩次的逐字稿完全一樣，但第二次唸到「分鐘」時，錄音已經多跑了一小段。要讓模型聽出你特別強調哪幾個字，可以先教它找出每個詞對應的那一段聲音。

<figure class="blog-figure">
  <img width="2560" height="1478" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/example.webp' | relative_url }}" alt="SPECTRA 預訓練示意：於多輪語音-文本對話執行詞級時間對齊與跨模態遮罩建模">
  <figcaption><strong>圖 1</strong>　逐字稿上的每個詞都有起止時間，可以在錄音裡找到對應的片段。</figcaption>
</figure>

訓練 **SPECTRA** 時，我們從 Spotify100K 選了 960 小時的 Podcast，配有自動轉寫的逐字稿和詞語起止時間。RoBERTa 負責編碼文字，基於 WavLM 的編碼器每次涵蓋約 200 毫秒的聲音，每步往前移 100 毫秒。融合層讓文字與聲音能互相參考。

預訓練期間，兩個小預測頭根據融合後的表示分別估計每個詞的起點和終點。時間戳記除以語音長度上限，目標值就落在 0 和 1 之間。一個只記住詞序、再把總時間平均分配的模型，碰上被刻意拉長的「四十五」就會出錯。

## 錄音和文字都對，怎麼還會答非所問？

假設上一個人問：「到那兒要多久？」回答「路上要堵 45 分鐘」說得通。換成「這件衣服花了我兩百塊」，錄音和文字哪怕一字不差，也沒有回答剛才的問題。

我們把這種判斷做成第二項訓練。前面的對話不動，最後一句有四種可能。保留原樣、只換錄音、只換文字，或者把錄音和文字一起換掉。

只換一邊，聽聽錄音、核對文字就有機會發現問題。兩邊一起換，錄音和文字仍然對得上，模型就得回頭讀前面的對話。這項任務叫**跨模態回應選擇**。

<figure class="blog-figure">
  <img width="2673" height="1268" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/architecture.webp' | relative_url }}" alt="SPECTRA 整體架構圖：文字編碼器、語音編碼器、模態融合層以及時間位置預測與四分類跨模態回覆選擇任務">
  <figcaption><strong>圖 2</strong>　一項任務預測每個詞的起止時間，另一項判斷最後一輪的錄音、逐字稿是否被替換。</figcaption>
</figure>

我們還會遮住部分文字和連續的語音片段，讓模型嘗試還原。為了節省計算，模型只聽最近兩輪的錄音，文字則可以往前讀得更遠。

## 加上這兩項訓練，模型答對了多少題？

在 MIntRec 上，完整模型的意圖準確率是 73.48%。拿掉詞語時間預測，準確率降到 71.69%。開頭那個例子裡，做過時間定位練習的模型選了「離開」，另一個選了「抱怨」。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">詞語時間和前文各有什麼用？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="ablation">時間定位</button>
      <button class="w-btn" type="button" data-w-tab="pretrain">歷史長度</button>
      <button class="w-btn" type="button" data-w-tab="sota">已有方法</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="ablation">
    <p>MIntRec 的 20 類意圖準確率（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPECTRA</span><strong>73.48%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:73.48%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉時間預測</span><strong>71.69%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:71.69%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉回應選擇</span><strong>72.58%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:72.58%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="pretrain">
    <p>SpokenWOZ 所有欄位都填對的輪次比例，比較文字上下文的長度（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>7 輪</span><strong>21.96%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:21.96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>1 輪</span><strong>19.78%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:19.78%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="sota">
    <p>MOSI 情感二分類準確率（表 1）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPECTRA</span><strong>87.50%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:87.50%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MIB</span><strong>84.40%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:84.40%"></div></div></div>
  </div>
</div>

在預訂電話裡，前文的用處更直觀。對方說「還是改到星期六吧」，你聽清了日期，卻不知道他要改的是哪一筆預訂。在 SpokenWOZ 上，把模型能讀到的文字從 7 輪縮到 1 輪，所有欄位都填對的輪次比例從 21.96% 降到 19.78%。

<figure class="blog-figure">
  <img width="1688" height="791" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/align_spectra.webp' | relative_url }}" alt="塞車範例中，學過詞語時間定位的模型各注意力頭的連線">
  <figcaption><strong>圖 3a · 練過詞語時間定位</strong>　聽到開頭提到塞車的那句話，SPECTRA 判斷為「告辭」。從左到右是 12 個注意力頭（0–11），上排是文字，下排是語音。</figcaption>
</figure>

<figure class="blog-figure">
  <img width="1472" height="792" loading="lazy" decoding="async" src="{{ '/images/blog/spectra/no_timing.webp' | relative_url }}" alt="同一段錄音，未練過時間定位的對照模型">
  <figcaption><strong>圖 3b · 沒練過詞語時間定位</strong>　聽同一段錄音，對照模型判斷為「抱怨」。上下兩圖只呈現一個例子，預測結果見論文表 3。</figcaption>
</figure>

圖中的連線不能證明原錄音裡的人真的拖長了「四十五」，也說不清是哪個線索讓模型改了判斷。我想試著把同一句話錄兩遍，一遍抱怨塞車，一遍平靜地告訴大家自己要走了。文字完全不變，模型能聽出區別嗎？

完整 ACL 2023 論文請見 [arXiv:2305.11579](https://arxiv.org/abs/2305.11579)，預訓練權重與程式碼開源於 [github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra)。
