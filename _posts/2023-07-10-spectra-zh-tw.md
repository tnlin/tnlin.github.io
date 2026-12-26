---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "SPECTRA 把對話中的每個詞對回錄音"
seo_title: "SPECTRA（ACL 2023）：顯式跨模態對齊的語音-文本對話預訓練"
subtitle: "一句話裡提到塞車，聽起來像在抱怨。模型怎麼知道，說話的人其實是想說自己要走了？"
card_summary: "一句話裡提到塞車，聽起來像在抱怨。模型怎麼知道，說話的人其實是想說自己要走了？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2023-07-10 08:50:00 +0800
permalink: /blog/spectra-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/spectra/cover.jpg
cover_alt: "層疊的灰藍色語音波形透過垂直金色虛線精準錨定至下方綠色文字詞元區間"
description: "SPECTRA 用 960 小時的Podcast練習定位詞語、辨別上下文。一個 MIntRec 例子讓我們看到，語音和文字的對齊如何影響意圖判斷。"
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
  - q: "新來電也要標出每個詞的時間嗎？"
    a: "詞語起止時間用來監督預訓練。測試時，意圖分類器使用學到的表示，無需人工標注的詞語邊界。"
  - q: "為什麼更早的對話只保留文字？"
    a: "同樣一段話，聲音對應的序列更長。只保留兩輪錄音，可以在相同預算下多讀幾輪文字。"
related_links:
- title: SpokenWOZ
  url: /blog/spokenwoz-zh-tw/
  note: 電話裡同一個「五」出現了兩次。什麼時候該記兩遍，什麼時候第二遍只是確認？
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh-tw/
  note: 電話那頭安靜了 800 毫秒。一個人在等答覆，另一個人還在找訂單號，語音助理怎麼分辨？
---

一個人拎起袋子，說自己要堵上 45 分鐘的車去退貨。這句話該貼什麼標籤？說他在**抱怨**，好像有道理。說他在**告辭**，也說得通。

在有 20 種意圖可選的 MIntRec 測試集裡，就有這樣一道題。標注答案是「離開」。我們訓練的一個版本選了「抱怨」，另一個版本答對了。兩者差在預訓練時的一道練習，聽上去和意圖分類幾乎沒關係。

我們讓模型指出，**每個詞是在什麼時候說出來的**。

## 在錄音裡找到每個詞

語音和文字用的是兩套時鐘。說話的人可以把「四十五」拖得很長來表示強調，接著飛快地說完後半句，最後聲音越來越輕。轉成文字，每個詞就只剩下在句子裡的位置。把整段錄音和逐字稿一起交給模型，哪個詞對應哪段聲音，仍得由它自己摸索。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/example.png' | relative_url }}" alt="SPECTRA 預訓練示意：於多輪語音-文本對話執行詞級時間對齊與跨模態遮罩建模">
  <figcaption><strong>圖 1</strong>　在逐字稿裡選一個詞，往下找到它對應的聲音。一個詞在紙面上有多長，幾乎看不出念它要花多少時間。</figcaption>
</figure>

訓練 **SPECTRA** 時，我們從 Spotify100K 選了 960 小時Podcast，配有自動轉寫的逐字稿和詞語起止時間。RoBERTa 負責編碼文字，基於 WavLM 的編碼器每次覆蓋約 200 毫秒的聲音，每步往前移 100 毫秒。融合層讓文字與聲音能互相參考。

預訓練期間，兩個小預測頭根據融合後的表示分別估計每個詞的起點和終點。時間戳除以語音長度上限，目標值就落在 0 和 1 之間。一個只記住詞序、再把總時間平均分配的模型，碰上被刻意拉長的「四十五」就會出錯。

## 找出被剪錯的那一段

給那句塞車的話換兩種前文試試。前面有人問「你什麼時候出發？」，這句話聽起來像在宣佈要走了。換成「你怎麼這麼不高興？」，同一句話又像是在抱怨。光知道每個詞的起止時間，還差一步。

現在，假設你在剪Podcast。前面的對話保留，把最後一句的錄音換成另一期節目的片段，文字不動。再反過來，只換文字。最後，兩者都換。加上未經改動的原版，模型得分清四種情況。

這就是**跨模態回應選擇**。換進來的句子可能字字通順，可放在上一句話後面卻答非所問。為了發現這一點，模型得讀懂之前的對話。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/architecture.png' | relative_url }}" alt="SPECTRA 整體架構圖：文字編碼器、語音編碼器、模態融合層以及時間位置預測與四分類跨模態回覆選擇任務">
  <figcaption><strong>圖 2</strong>　對比兩項任務的尺度。一項追蹤一個詞的起止時間，另一項對整段材料作一次四選一的判斷。</figcaption>
</figure>

我們還會遮住部分文字和連續的語音片段，讓模型嘗試還原。為了節省計算，模型只聽最近兩輪的錄音，文字則可以往前讀得更遠。

## 那句抱怨，後來怎麼判？

在 MIntRec 上，完整模型的意圖準確率是 73.48%。拿掉詞語時間預測，準確率降到 71.69%。開頭那道題就是預測發生變化的例子之一。下方的「時間定位」和「歷史長度」對應兩種任務。分別比較每一頁裡幾根橫條的差距，能看出模型在不同任務裡更需要什麼。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">讀實驗結果</div>
      <div class="widget-title">兩道練習各起多大作用？</div>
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
    <p>SpokenWoz 聯合目標準確率。只改變前文長度（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>7 輪</span><strong>21.96%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:21.96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>1 輪</span><strong>19.78%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:19.78%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="sota">
    <p>MOSI 情感二分類準確率（表 1）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPECTRA</span><strong>87.50%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:87.50%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MIB</span><strong>84.40%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:84.40%"></div></div></div>
  </div>
</div>

換到需要記住來電者多輪需求的任務，情況就變了。把前文的設置從 7 輪縮到 1 輪，SpokenWoz 的聯合目標準確率從 21.96 降到 19.78。時間戳能幫模型定位一個名字，卻沒法告訴它來電者早已取消之前的預訂。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/align_spectra.png' | relative_url }}" alt="SPECTRA 模態融合層全部 12 個注意力頭的自注意力視覺化，展現文字與語音間豐富的跨模態互動">
  <figcaption><strong>圖 3</strong>　上排是文字，下排是聲音。比較完整模型和去掉時間預測的版本，留意兩排之間的連線。論文表 3 列出了這兩個例子的預測結果。</figcaption>
</figure>

注意力圖可以提示我們往哪裡看，卻很難說明究竟是「塞車」這個詞、一個拖長的音，還是前文改變了判斷。更直接的檢驗是把同一句話錄兩遍，一遍真在抱怨，一遍用來告辭。只換讀法，模型會跟著改判嗎？

完整 ACL 2023 論文請見 [arXiv:2305.11579](https://arxiv.org/abs/2305.11579)，預訓練權重與程式碼開源於 [github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/spectra)。
