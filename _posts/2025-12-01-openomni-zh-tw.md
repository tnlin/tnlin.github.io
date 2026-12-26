---
layout: post
featured: true
category_key: speech
category_label: "語音與多模態"
title: "OpenOmni 如何藉助文字，聽懂問題、看圖作答"
seo_title: "OpenOmni · 如何藉助文字對齊語音和視覺"
subtitle: "看圖問答的練習題都是文字。到了機場，旅客開口問登機門在哪，模型還能讀懂同一面看板嗎？"
card_summary: "看圖問答的練習題都是文字。到了機場，旅客開口問登機門在哪，模型還能讀懂同一面看板嗎？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2025-12-01 08:50:00 +0800
permalink: /blog/openomni-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2025"
read_time: "約 7 分鐘"
math: false
cover: /images/blog/openomni/cover.jpg
cover_alt: "半透明多面水晶稜鏡將聲波波形、光學鏡頭光圈與幾何文字平面匯聚為溫暖流動的情感語音波紋"
description: "OpenOmni 如何借助文字，讓模型聽懂針對圖片的口頭提問？從兩階段對齊講到串流語音合成，讀懂 OmniBench 與雙語情緒實驗。"
keywords: ["OpenOmni", "全模態大模型", "零樣本對齊", "情感語音合成", "CTC-DPO", "OmniBench", "NeurIPS 2025", "林廷恩"]
tags: ["全模態大模型", "情感語音", "零樣本對齊", "NeurIPS 2025"]
publication: openomni
translations:
  - label: "English"
    lang: "en"
    url: "/blog/openomni/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/openomni-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/openomni-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/openomni/"
  - lang: "zh-Hans"
    url: "/blog/openomni-zh/"
  - lang: "zh-Hant"
    url: "/blog/openomni-zh-tw/"
  - lang: "x-default"
    url: "/blog/openomni/"
faqs:
  - q: "語音輸入也經過訓練嗎？"
    a: "是的。遷移實驗考察的是用文字問題學到的看圖問答能力，換成口頭問題還能不能用。"
  - q: "怎樣才算語氣答對了？"
    a: "Emotion2Vec 給合成錄音分配的情緒標籤與目標相符。真人更喜歡哪種讀法，還需要另做聽感實驗。"
related_links:
- title: OmniCharacter
  url: /blog/omnicharacter-zh-tw/
  note: 音色明明很像，怎麼一開口就讓人出戲？我們讓語音合成器也能讀懂角色剛剛經歷了什麼。
- title: MMEvol
  url: /blog/mmevol-zh-tw/
  note: 模型數對了六盞燈，解釋時卻把壁燈和吊燈的數量弄反了。怎麼讓看圖問答更有挑戰，又不把錯誤教給下一個模型？
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh-tw/
  note: 電話那頭安靜了 800 毫秒。一個人在等答覆，另一個人還在找訂單號，語音助理怎麼分辨？
---

候機大廳的螢幕上，相鄰兩列分別寫著 **CA123 · B12** 和 **CA132 · B21**。旅客舉起手機問：「一三二次航班，從哪個登機門走？」

假如助理用特別讓人安心的聲音說「B 十二」，旅客還是會走錯。

這一路得過兩關。助理要憑聽到的數字，在螢幕上找到 **B21**。接著，哪怕它想安慰趕飛機的人，也得把「B 二十一」這幾個字說清楚。

做 **OpenOmni** 時，我們發現手邊的材料很不均衡。帶逐字稿的錄音好找，有文字說明的圖片也好找。可要找一個人恰好對著這張圖提問的錄音，就難得多了。能不能先用前兩種材料把模型教會，等考試時才讓它聽著問題看圖作答？

## 用兩份練習題，教會模型回答一道新題

最直接的訓練樣本要同時有螢幕照片、提問錄音和正確答案。為了涵蓋不同口音，同一個問題得錄很多遍。換一塊螢幕，又得從頭來。

把練習拆開試試。一段普通錄音配上逐字稿，能教會模型「一三二」聽起來是什麼樣。一張照片配上**文字提問**，能教會模型先找到航班號，再讀出同一列的登機門。兩份練習用的是同一個語言模型。對齊做得好，對著麥克風說「一三二」和在對話方塊裡輸入「132」，就應該讓它找到同一列。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/overview.png' | relative_url }}" alt="OpenOmni 核心設計總覽：文字樞紐漸進式對齊、文字與語音平行生成以及直接情感語音偏好最佳化">
  <figcaption><strong>圖 1</strong>　先看圖中 (a) 通向文字的兩條路徑。提問可以沿一條路徑進來，回答所需的事實則來自另一條。</figcaption>
</figure>

這裡有個難點。模型即使能把錄音逐字寫對，也可能只會轉寫，根本不知道你在問它問題。我們希望負責看螢幕的語言模型也能直接用上語音特徵。

第一步，固定 Qwen2.5-7B-Instruct，訓練語音輸入模組，讓模型根據 Whisper 擷取的特徵預測逐字稿。第二步，把視覺編碼器接入同一個語言模型。先固定語言模型訓練視覺投影層，再讓語言模型參與視覺指令微調。這一階段用到了 MMEvol 和 O2S-300K 的樣本。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/framework.png' | relative_url }}" alt="OpenOmni 三階段漸進式訓練流程：語音-文字對齊、圖像-文字對齊與文字引導語音生成">
  <figcaption><strong>圖 2</strong>　留意每個階段哪些模組會更新。模型先學會用文字作答，最後才學習把回答說出來。</figcaption>
</figure>

最值得一試的是，**把原先的文字提問換成錄音，事先不專門教這種組合**。這就是論文裡「近零樣本」所指的遷移。語音和視覺都接受過訓練。實際使用時，模型能直接接收語音特徵，省去了把錄音轉成文字再交給另一個助理的步驟。

## 答對了，該用什麼口氣說？

旅客補了一句：「我還以為趕不上了！」同一句「您走對了」，聽起來可以像例行廣播，也可以帶著安慰。語音合成器要是只拿到這四個字，很難知道該選哪種語氣。

我們讓一個較小的 0.5B 語音解碼器同時看到回答的文字特徵和大模型的隱藏狀態。借助交叉注意力，它既能找到該讀的字，也能利用對話背景。它要輸出一串代表語音的離散單元。同樣一句「B 二十一」，慢慢念和一口氣念完，占用的單元數可能不同。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/decoder.png' | relative_url }}" alt="OpenOmni 語音解碼器內部結構：文字引導模組 TGM、四專家門控 MoE、上採樣與多層 Transformer 搭配 CTC 損失">
  <figcaption><strong>圖 3</strong>　從文字引導模組開始看。它把內容和語境合在一起，接下來解碼器要決定這些字在聲音裡各佔多長時間。</figcaption>
</figure>

為了平行生成許多單元，我們採用**連接時序分類（CTC）**。舉個最小的例子。假設目標只有 A、B 兩個語音單元，用下划線表示空白。

- 生成 `A A B`，合併連續重複的單元，得到 `A B`。
- 生成 `A _ B`，去掉空白，得到的也是 `A B`。

訓練時，把這兩條以及其他所有能得到正確答案的路徑機率加起來。這樣，哪怕兩個單元的分界稍有不同，只要順序和內容對了，模型就能學到東西。

怎樣衡量它到底把字念對了沒有？一個辦法是把它說的話再交給語音辨識系統，看看轉寫結果與原文相差多少。論文表 6 固定解碼器為兩層，把單個前饋專家換成四個可按輸入選擇的專家後，LibriSpeech test-clean 的詞錯誤率從 87.8 降到 4.2。固定層數，能幫我們分清收益來自專家數量的變化，還是單純把模型加深。

**說清楚之後，速度怎麼樣？** 論文報告，在非自回歸模式下，合成長達 30 秒的語音用時不到 1 秒。旅客實際等待時，還得算上聽懂問題和組織答案的時間。

## 固定台詞，只改變讀法

同一條回答，我們合成兩個版本，一版帶目標情緒，一版語氣中性。固定大模型，用直接偏好最佳化（DPO）讓語音解碼器相對參考模型更偏愛前一種讀法。即使兩版長度不同，CTC 也能給出各自整段語音的機率，方便比較。

在下方從 **OmniBench** 切換到「語氣」。前者看回答是否正確，後者看情緒分類器能否從聲音裡聽出目標情緒。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">讀實驗結果</div>
      <div class="widget-title">每項實驗究竟測了什麼？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="omni">OmniBench</button>
      <button class="w-btn" type="button" data-w-tab="emo">語氣</button>
      <button class="w-btn" type="button" data-w-tab="vlm">視覺</button>
      <button class="w-btn" type="button" data-w-tab="speech">轉寫</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="omni">
    <p>影像、聲音與文字綜合問答總分，越高越好（表 1）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni 7B</span><strong>37.40</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:37.40%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5 7B</span><strong>33.48</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:33.48%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA 7×8B</span><strong>33.45</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:33.45%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Baichuan-Omni 7B</span><strong>33.25</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:33.25%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="emo">
    <p>EO2S-9K 測試集上，由 Emotion2Vec 判斷的情緒準確率（表 4）。</p>
    <div class="bar-row"><div class="bar-meta"><span>中文 · DPO</span><strong>70.4%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:70.40%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>中文 · 基準</span><strong>57.9%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:57.90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>英文 · DPO</span><strong>65.4%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:65.40%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>英文 · 基準</span><strong>62.6%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.60%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="vlm">
    <p>MMBench 英文版文字提問得分（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni</span><strong>76.2</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:76.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol</span><strong>74.6</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:74.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA</span><strong>74.7</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:74.70%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="speech">
    <p>LibriSpeech test-clean 語音辨識詞錯誤率，越低越好（表 3）。刻度範圍為 0 至 10%。</p>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni</span><strong>3.1%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:31.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5</span><strong>3.4%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:34.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EMOVA</span><strong>4.0%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:40.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA</span><strong>8.1%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:81.00%"></div></div></div>
  </div>
</div>

OmniBench 共有 1,142 道題，OpenOmni 得到 **37.40** 分，VITA 得到 **33.45** 分。可見，訓練時分開練習圖文和語音文字配對，到考試時也能處理需要三種輸入一起回答的問題。兩者的架構和資料也有差別，光靠這個比較，很難單獨算出用文字連接兩種模態的貢獻。看絕對分數，走錯登機門的風險依然值得警惕。

語氣實驗可以比較同一個模型訓練前後的表現。中文測試集上的準確率提高了 12.5 個百分點，英文提高了 2.8 個百分點。即使訓練之後，英文裡要表現「驚訝」的樣本也只有 13.9% 被分類器認出來。換成真人來聽，結果還可能不同。

我還想做一個小實驗。先固定螢幕，把錄音裡的航班號換成另一個。再固定錄音，把螢幕上的兩個登機門對調。真正把聽覺和視覺連結起來的模型，**兩次都應該跟著改口**。等它過了這一關，再去問旅客更信任哪種聲音。

歡迎閱讀 NeurIPS 2025 完整論文 [arXiv:2501.04561](https://arxiv.org/abs/2501.04561)，瀏覽開源程式碼 [GitHub](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni)，或至 [Hugging Face](https://huggingface.co/Tongyi-ConvAI/OpenOmni) 下載模型權重與資料集。
