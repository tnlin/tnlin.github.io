---
layout: post
featured: false
title: "電話裡停了一下，語音助理該接話嗎？"
seo_title: "全雙工對話 · 語音助理什麼時候該接話？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2022-08-14 08:50:00 +0800
permalink: /blog/duplex-conversation-zh-tw/
redirect_from:
  - /blog/full-duplex-spoken-dialogue-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "KDD 2022"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/duplex/cover.jpg
cover_alt: "雙通道重疊語音波形，示意全雙工同時聽與說"
description: "全雙工語音助理能一邊說話一邊聽。對方在唸訂單編號時要等，問退款進度時可以先回應。線上實驗中，來電者聽到第一聲回應的時間從 1,400 毫秒縮短到 700 毫秒。"
keywords: ["Duplex Conversation", "全雙工口語對話", "輪次控制", "打斷偵測", "Barge-in", "Backchannel", "KDD 2022", "林廷恩"]
tags: ["口語對話", "全雙工", "輪次控制", "打斷偵測"]
publication: duplex-conversation
translations:
  - label: "English"
    lang: "en"
    url: "/blog/duplex-conversation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/duplex-conversation/"
  - lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
  - lang: "x-default"
    url: "/blog/duplex-conversation/"
faqs:
  - q: "說「好的」時，退款已經查好了嗎？"
    a: "這聲「好的」只是讓來電者知道助理在聽，查詢還在後面。對話研究中，這種不搶話的簡短回應叫作「附和語」。"
  - q: "來電者還在說話，助理會搶話嗎？"
    a: "來電者隨時可以打斷助理。按當時的客服規則，助理會等到對方停頓才回應。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: "為什麼讓模型學會在錄音裡找出每個詞，會幫助它判斷說話意圖？"
- title: SpokenWOZ
  url: /blog/spokenwoz-zh-tw/
  note: "先說「7525」，又說「7524」。對方是在接著唸號碼，還是在更正？"
- title: OpenOmni
  url: /blog/openomni-zh-tw/
  note: "語音助理怎麼聽懂問題、看圖找答案，再把答案說出來？"
---

打電話給客服，你才說「我的訂單編號是……」，停了 800 毫秒。正要唸號碼，語音助理插了一句「請問您的訂單編號是多少？」兩邊剛好同時開口。

換成「可以幫我查一下退款進度嗎？」，同樣停了 800 毫秒，這次你已經在等它回答了。

**該等多久再開口？** 光靠停頓的長短，很難同時顧到這兩種情況。等得太短，容易打斷對方。等得太久，對方又會懷疑電話那頭還有沒有人在聽。

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img width="2552" height="293" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_1.webp' | relative_url }}" alt="單工單向廣播">
    <img width="2553" height="370" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_2.webp' | relative_url }}" alt="半雙工對講機輪流發言">
    <img width="2556" height="423" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/example_3.webp' | relative_url }}" alt="全雙工同時聽與說">
  </div>
  <figcaption><strong>圖 1</strong>　半雙工系統輪流收發聲音。全雙工系統在回答的同時，也能聽見來電者。</figcaption>
</figure>

全雙工語音助理能一邊說話一邊聽。即使兩邊同時開口，它也有機會聽到對方唸的號碼。如果能早一步判斷對方還有話要說，就能先等一等。

## 先回一聲，什麼時候再正式回答？

客服可以先說「好的」，再去查退款進度。於是我們把接話分成兩個決定。現在能不能先應一聲，讓對方知道我們在聽？對方說完了嗎，可以把請求交給主對話系統了嗎？

系統在靜音 200 毫秒時，先根據剛才的措辭和語調做一次判斷。到了 800 毫秒，它可能開始處理請求，也可能繼續等，或者只說一句「您慢慢找」。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">電話現場</div>
      <div class="widget-title">查退款時可能遇到的四種情況</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">問退款進度</button>
      <button class="w-btn" type="button" data-w-tab="keep">準備唸號碼</button>
      <button class="w-btn" type="button" data-w-tab="hesitation">正在找訂單</button>
      <button class="w-btn" type="button" data-w-tab="bargein">更正訂單</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>「可以幫我查一下退款進度嗎？」問題已經說完了。</p></div>
      <div class="w-box"><h4>助理</h4><p>靜音 200 毫秒時，決定先說「好的」。到了 800 毫秒，把請求交給主對話系統。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>「我的訂單編號是……」還沒開始唸數字。</p></div>
      <div class="w-box"><h4>助理</h4><p>靜音 200 毫秒和 800 毫秒時都先等。接下來聽到的數字要和前半句連在一起。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitation">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>「等我一下，我找一下訂單。」</p></div>
      <div class="w-box"><h4>助理</h4><p>等到 800 毫秒，先回一句「您慢慢找」，繼續等對方唸號碼。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>助理正在唸訂單資料，來電者說「等一下，訂單弄錯了」。</p></div>
      <div class="w-box"><h4>助理</h4><p>先停下來聽對方更正。如果對方只是回了一聲「嗯嗯」，就可以繼續唸。</p></div>
    </div>
  </div>
</div>

200 毫秒和 800 毫秒指的是系統做決定的時間。從做決定到來電者聽見聲音，中間還要處理請求、合成語音。按這次實驗的規則，停頓達到 3 秒，系統就按使用者已經說完來處理。

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img width="2569" height="264" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_2.webp' | relative_url }}" alt="傾聽中的即時回饋語">
    <img width="2576" height="303" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_4.webp' | relative_url }}" alt="猶豫停頓時的耐心引導">
    <img width="2572" height="272" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/ability_6.webp' | relative_url }}" alt="抗背景雜訊的語意打斷">
  </div>
  <figcaption><strong>圖 2</strong>　助理可以應一聲、等對方想好再說，也可以在對方插話時停下來聽。</figcaption>
</figure>

## 助理正在說話，什麼時候該停？

助理唸訂單時，來電者可能只是「嗯」一聲表示在聽，也可能急著說「等一下」。兩種聲音都很短，處理方式卻剛好相反。旁邊的電視聲也可能讓系統以為有人要插話。

我們把判斷使用者是否想打斷單獨做成分類任務。每當即時轉寫結果變化，模型就結合來電聲音、目前文字、機器人上一句回答和打斷發生的時機，重新判斷。線上只有 CPU 可用，所以採用輕量編碼器。訓練時，把成對樣本的特徵和標籤按比例混合，還讓模型給未標註通話做預測，選出有把握的部分加入訓練。

<figure class="blog-figure">
  <div class="figure-pair">
    <img width="2531" height="1531" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/barge-in-analysis.webp' | relative_url }}" alt="規則打斷在真實電話中的誤觸發歸因">
    <img width="2554" height="1350" loading="lazy" decoding="async" src="{{ '/images/blog/duplex/model.webp' | relative_url }}" alt="多模態融合 + Mixup 資料增強 + 半監督學習架構">
  </div>
  <figcaption><strong>圖 3</strong>　背景聲和簡短附和都可能被誤判成打斷。分類器結合聲音、文字、時機和上一句回答來判斷。</figcaption>
</figure>

選哪句簡短回應又是另一道題。「好的」和「明白」可能都合適。我們允許一個問題對應多個可用回應，再把相似請求歸為一組，估計各種回應在這類情境中出現的頻率。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">哪種線索最有用？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="usd">說話狀態</button>
      <button class="w-btn" type="button" data-w-tab="bi">打斷</button>
      <button class="w-btn" type="button" data-w-tab="bc">簡短回應</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="usd">
    <p>三種說話狀態的宏平均 F1（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>文字</span><strong>62.31</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.31%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲音</span><strong>58.14</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:58.14%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲音與文字</span><strong>77.06</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:77.06%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>完整系統</span><strong>85.08</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:85.08%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="bi">
    <p>辨識打斷的宏平均 F1（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>文字</span><strong>47.73</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.73%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲音</span><strong>76.32</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:76.32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲音與文字</span><strong>78.52</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:78.52%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>完整系統</span><strong>88.67</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:88.67%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="bc">
    <p>人工判定為合適的回應比例（表 4）。</p>
    <div class="bar-row"><div class="bar-meta"><span>按權重隨機選擇</span><strong>77.6%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:77.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>單標籤</span><strong>84.3%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:84.30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>多標籤</span><strong>90.1%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:90.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>多標籤加軟標籤</span><strong>91.2%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:91.20%"></div></div></div>
  </div>
</div>

判斷一個人說完沒有，只看文字比只聽聲音更準。「我的訂單編號是」這幾個字就足以讓人期待下文。判斷對方想不想打斷，結果反過來了，單用聲音的 **F1 高出 28.59 分**。電話旁邊開著的電視也可能觸發誤報，光看轉寫文字就難分辨了。

## 省下的 700 毫秒從哪裡來？

論文表 5 的線上 A/B 實驗中，**使用者聽到第一聲回應的時間從 1,400 毫秒降到了 700 毫秒**。其中 600 毫秒來自更早的停頓判斷，呼叫較小的決策模組省了 40 毫秒，合成短回應又省了 60 毫秒。

快了 700 毫秒的是那聲「好的」。實驗計時到使用者聽見第一聲回應為止。至於多久能查到退款進度，還需要另外測。

上線後還有個意外。語音轉寫結果常比聲音慢 300 到 600 毫秒。到了必須決定是否接話的那一刻，模型在訓練時一直能讀到的幾個字，線上可能還沒到。我們在離線訓練時也模擬了這種錯位。如果重做實驗，我會在首聲延遲旁邊再記一項，究竟有多少人被迫把訂單編號再唸一次。能聽清後半句，早應那一聲才有價值。

完整實驗與工程細節請參閱[論文原文（arXiv:2205.15060）](https://arxiv.org/abs/2205.15060)或 [ACM KDD 2022 論文集](https://doi.org/10.1145/3534678.3539209)。
