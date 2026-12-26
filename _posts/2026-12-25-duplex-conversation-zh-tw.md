---
layout: post
featured: false
title: "全雙工對話中的停頓，什麼時候該接話？"
seo_title: "Duplex Conversation（KDD 2022）：面向類人互動的全雙工口語對話系統"
last_modified_at: 2026-12-26 12:10:40 +0800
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
description: "Duplex Conversation 用語音和文字判斷何時接話、何時繼續聽、何時讓出話輪。線上延遲從 1,400 毫秒降到 700 毫秒，究竟快在哪？"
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
  - q: "什麼是附和語？"
    a: "指聽者用「嗯」「好的」等簡短回應表示自己在聽，同時讓對方繼續說下去。"
  - q: "來電者還在說話，助理會搶話嗎？"
    a: "來電者隨時可以打斷助理。按當時的客服規則，助理會等到對方停頓才回應。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: "根據詞語在錄音中出現的時間，分辨意思相近的兩種說話意圖。"
- title: SpokenWOZ
  url: /blog/spokenwoz-zh-tw/
  note: "一通預訂電話裡，助理得分清來電者是在接著報號碼，還是在糾正上一位數字。"
- title: OpenOmni
  url: /blog/openomni-zh-tw/
  note: "決定開口以後，助理能多快把一句話說清楚、說得自然？"
---

「能幫我查一下退款進度嗎？」

「我的訂單號是……」

「等一下，單據剛剛還在這裡……」

三位來電者都停了整整 800 毫秒。計時器看到的是同一件事。客服聽到的卻分別是一個請求、半句話，還有一個人正在翻口袋找東西。

想讓電話機器人顯得快一點，最簡單的辦法是縮短靜音門檻。可門檻一降，使用者報訂單號時，最後兩位就容易被蓋過去。**機器人越急著回答，使用者越難把問題說完。**

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/example_1.png' | relative_url }}" alt="單工單向廣播">
    <img src="{{ '/images/blog/duplex/example_2.png' | relative_url }}" alt="半雙工對講機輪流發言">
    <img src="{{ '/images/blog/duplex/example_3.png' | relative_url }}" alt="全雙工同時聽與說">
  </div>
  <figcaption><strong>圖 1</strong>　半雙工系統輪流收發聲音。全雙工系統在回答的同時，也能聽見來電者。</figcaption>
</figure>

全雙工讓雙方隨時都能開口。可每遇到一次停頓，助理仍然得判斷，下一句該誰說？

## 停頓裡藏著兩個決定

我們把「讓對方知道我在聽」和「接過話來」拆開了。一聲「嗯」能讓對方知道電話還通著。開始正式回答，就意味著系統已經認定自己聽懂了請求。

系統在靜音 200 毫秒時第一次判斷對方有沒有說完。到了 800 毫秒，停頓前的措辭和語調會讓它在三通電話裡做出不同選擇。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">電話現場</div>
      <div class="widget-title">下一秒，助理該怎麼做？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">說完了</button>
      <button class="w-btn" type="button" data-w-tab="keep">還沒說完</button>
      <button class="w-btn" type="button" data-w-tab="hesitation">正在找單據</button>
      <button class="w-btn" type="button" data-w-tab="bargein">打斷</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>「能幫我查一下退款進度嗎？」請求已經說完整了。</p></div>
      <div class="w-box"><h4>助理</h4><p>停頓 200 毫秒後，可以先應一聲「好的」。到 800 毫秒，再把問題交給主對話系統。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>「我的訂單號是……」使用者說要報號碼，可一位數字都還沒說。</p></div>
      <div class="w-box"><h4>助理</h4><p>200 毫秒和 800 毫秒時都安靜等候。把對方接下來報的數字和前半句接在一起。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitation">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>「等一下，單據剛剛還在這裡……」對方需要時間，也許還擔心電話已經斷了。</p></div>
      <div class="w-box"><h4>助理</h4><p>等到 800 毫秒，說一句「您慢慢找」，繼續等對方報訂單號。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>電話裡</h4><p>助理正在說話，來電者可能說「嗯嗯」，也可能說「等一下，訂單弄錯了」。只有後一句需要助理停下來。</p></div>
      <div class="w-box"><h4>助理</h4><p>聽到附和就繼續說。聽到對方要糾正訂單，就停下播報，聽他說完。</p></div>
    </div>
  </div>
</div>

這些時間是當時客服場景下的策略。等待設了 3 秒的上限。如果來電者正用不熟悉的外語唸一長串帳號，這套策略很可能就該重新調了。

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/ability_2.png' | relative_url }}" alt="傾聽中的即時回饋語">
    <img src="{{ '/images/blog/duplex/ability_4.png' | relative_url }}" alt="猶豫停頓時的耐心引導">
    <img src="{{ '/images/blog/duplex/ability_6.png' | relative_url }}" alt="抗背景雜訊的語意打斷">
  </div>
  <figcaption><strong>圖 2</strong>　助理可以應一聲、等對方想好再說，也可以在對方插話時停下來聽。</figcaption>
</figure>

## 電話裡又有了聲音

機器人開始介紹退款流程，使用者突然說「等一下，訂單弄錯了」，這時應該停下來。可要是使用者只說了聲「嗯嗯」，或者旁邊的電視響了，機器人突然停下同樣讓人困惑。

我們把判斷使用者是否想打斷單獨做成分類任務。每當即時轉寫結果變化，模型就結合來電聲音、目前文字、機器人上一句回答和打斷發生的時機，重新判斷。線上只有 CPU 可用，所以採用輕量編碼器。訓練時，把成對樣本的特徵和標籤按比例混合，還讓模型給未標註通話做預測，選出有把握的部分加入訓練。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="規則打斷在真實電話中的誤觸發歸因">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="多模態融合 + Mixup 資料增強 + 半監督學習架構">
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

判斷一個人說完沒有，只看文字比只聽聲音更准。「我的訂單編號是」這幾個字就足以讓人期待下文。判斷對方想不想打斷，結果反過來了，單用聲音的 **F1 高出 28.59 分**。電話旁邊開著的電視也可能觸發誤報，光看轉寫文字就難分辨了。

## 省下的 700 毫秒從哪裡來？

論文表 5 的線上 A/B 實驗中，**使用者聽到第一聲回應的時間從 1,400 毫秒降到了 700 毫秒**。其中 600 毫秒來自更早的停頓判斷，呼叫較小的決策模組省了 40 毫秒，合成短回應又省了 60 毫秒。

使用者更早聽到了「好的」。至於退款查得有多快，那是另一件事。

上線後還有個意外。語音轉寫結果常比聲音慢 300 到 600 毫秒。到了必須決定是否接話的那一刻，模型在訓練時一直能讀到的幾個字，線上可能還沒到。我們在離線訓練時也模擬了這種錯位。如果重做實驗，我會在首聲延遲旁邊再記一項，究竟有多少人被迫把訂單號報了第二遍。能聽清後半句，早應那一聲才有價值。

完整實驗與工程細節請參閱[論文原文（arXiv:2205.15060）](https://arxiv.org/abs/2205.15060)或 [ACM KDD 2022 論文集](https://doi.org/10.1145/3534678.3539209)。
