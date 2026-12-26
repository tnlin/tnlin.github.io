---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "全雙工對話中的停頓，什麼時候該接話？"
seo_title: "Duplex Conversation（KDD 2022）：面向類人互動的全雙工口語對話系統"
subtitle: "電話那頭安靜了 800 毫秒。一個人在等答覆，另一個人還在找訂單號，語音助理怎麼分辨？"
card_summary: "電話那頭安靜了 800 毫秒。一個人在等答覆，另一個人還在找訂單號，語音助理怎麼分辨？"
last_modified_at: 2026-12-26 11:29:03 +0800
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
  - q: "機器人會主動打斷客戶嗎？"
    a: "當時的客服策略允許來電者打斷機器人。來電者還在講話時，機器人不會主動搶過話來。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: 一句話裡提到塞車，聽起來像在抱怨。模型怎麼知道，說話的人其實是想說自己要走了？
- title: SpokenWOZ
  url: /blog/spokenwoz-zh-tw/
  note: 電話裡同一個「五」出現了兩次。什麼時候該記兩遍，什麼時候第二遍只是確認？
- title: OpenOmni
  url: /blog/openomni-zh-tw/
  note: 看圖問答的練習題都是文字。到了機場，旅客開口問登機門在哪，模型還能讀懂同一面看板嗎？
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
  <figcaption><strong>圖 1</strong>　順著箭頭看。到了最後一種通話方式，系統即使還在播放自己的聲音，也能聽見來電者。</figcaption>
</figure>

全雙工讓電話兩端可以同時收發聲音。線路允許兩個人同時說話，可誰該先開口、誰該停下來聽，仍然得有人判斷。

## 停頓裡藏著兩個決定

我們把「讓對方知道我在聽」和「接過話來」拆開了。一聲「嗯」能讓對方知道電話還通著。開始正式回答，就意味著系統已經認定自己聽懂了請求。

當時上線的策略會在靜音 200 毫秒時做第一次判斷。到 800 毫秒，助理可以開始回答、繼續聽，或者先安撫對方。回想開頭那三通電話，換成你會怎麼選？

在下方依次切換前三種情況，再試試最後的「打斷」。這次輪到機器人說話，同樣一聲「嗯」，又有了不同的作用。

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
      <div class="w-box"><h4>電話裡</h4><p>這次是機器人在說話。「嗯嗯」和「等一下，訂單弄錯了」都會打破安靜，但只有後一句是在要求接話。</p></div>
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
  <figcaption><strong>圖 2</strong>　看看短短應一聲和正式回答分別在什麼時候出現。只有後者需要確認對方說完了。</figcaption>
</figure>

## 電話裡又有了聲音

機器人開始介紹退款流程，使用者突然說「等一下，訂單弄錯了」，這時應該停下來。可要是使用者只說了聲「嗯嗯」，或者旁邊的電視響了，機器人突然停下同樣讓人困惑。

我們把判斷使用者是否想打斷單獨做成分類任務。每當實時轉寫結果變化，模型就結合來電聲音、目前文字、機器人上一句回答和打斷發生的時機，重新判斷。線上只有 CPU 可用，所以採用輕量編碼器。訓練時，把成對樣本的特徵和標籤按比例混合，還讓模型給未標注通話做預測，選出有把握的部分加入訓練。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="規則打斷在真實電話中的誤觸發歸因">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="多模態融合 + Mixup 資料增強 + 半監督學習架構">
  </div>
  <figcaption><strong>圖 3</strong>　把引起誤打斷的原因和模型能看到的輸入對照起來。光看一行轉寫文字，很難判斷聲音是不是來自背景。</figcaption>
</figure>

選哪句簡短回應又是另一道題。「好的」和「明白」可能都合適。我們允許一個問題對應多個可用回應，再把相似請求歸為一組，估計各種回應在這類情境中出現的頻率。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">讀實驗結果</div>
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

注意前兩個任務裡排名的反轉。判斷對方有沒有說完，只看文字比只聽聲音好。判斷對方是不是想打斷，只聽聲音卻比只看文字高了 **28.59 個 F1 點**。看到「我的訂單號是」這幾個字，就很容易猜到後面還有話。可要判斷機器人說話時突然冒出來的聲音是不是有人想插話，得先聽聽那聲音像不像有人在對著電話說話。

## 省下的 700 毫秒從哪裡來？

論文表 5 的線上 A/B 實驗中，**使用者聽到第一聲回應的時間從 1,400 毫秒降到了 700 毫秒**。其中 600 毫秒來自更早的停頓判斷，調用較小的決策模組省了 40 毫秒，合成短回應又省了 60 毫秒。

使用者更早聽到了「好的」。至於退款查得有多快，那是另一件事。

上線後還有個意外。語音轉寫結果常比聲音慢 300 到 600 毫秒。到了必須決定是否接話的那一刻，模型在訓練時一直能讀到的幾個字，線上可能還沒到。我們在離線訓練時也模擬了這種錯位。如果重做實驗，我會在首聲延遲旁邊再記一項，究竟有多少人被迫把訂單號報了第二遍。能聽清後半句，早應那一聲才有價值。

完整實驗與工程細節請參閱[論文原文（arXiv:2205.15060）](https://arxiv.org/abs/2205.15060)或 [ACM KDD 2022 論文集](https://doi.org/10.1145/3534678.3539209)。
