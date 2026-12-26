---
layout: post
featured: true
title: "OpenOmni 如何聽懂提問、看圖作答？"
seo_title: "OpenOmni · 用文字連結語音與影像"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2025-12-01 08:50:00 +0800
permalink: /blog/openomni-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2025"
read_time: "約 7 分鐘"
math: false
cover: /images/blog/openomni/cover.jpg
cover_alt: "聲波和相機光圈的圖案在玻璃稜鏡中交會。"
description: "OpenOmni 先學著把錄音轉成文字，再看圖回答文字問題。要是拍下菜單，開口問哪道素食餐點最便宜，模型能把兩種能力用在一起嗎？"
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
  - q: "為什麼論文裡說的是「近零樣本」？"
    a: "模型練過語音轉寫和看圖回答文字問題。訓練時很少遇到的，是聽到口頭提問、同時看圖找答案這種組合。"
  - q: "語音的情緒準確率是誰評的？"
    a: "EO2S-9K 實驗用 Emotion2Vec 判斷合成語音的情緒，再看它和指定情緒是否一致。聽眾更喜歡哪一種讀法，還要另外請人試聽。"
related_links:
- title: OmniCharacter
  url: /blog/omnicharacter-zh-tw/
  note: "聽說寶寶剛睡著，角色會輕聲說「生日快樂」嗎？"
- title: MMEvol
  url: /blog/mmevol-zh-tw/
  note: "圖片不變，怎麼設計更有挑戰性的問題來訓練 OpenOmni？"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh-tw/
  note: "電話裡，助理什麼時候該先應一聲「好的」？"
---

附文字說明的照片很多，有逐字稿的錄音也不少。比較難找到的是**一張照片、有人針對這張照片提問的錄音，還有問題的答案**。三樣都得有，才能直接拿來訓練。

我們在做 **OpenOmni** 時想，能不能把聽懂問題和看圖作答分開教？

假設你拍下這張菜單，開口問：「哪一道素食餐點最便宜？」

| 菜名 | 價格 | 素食 |
|---|---:|---|
| 雞湯 | 60 元 | 否 |
| 涼拌小黃瓜 | 80 元 | 是 |
| 紅燒豆腐 | 100 元 | 是 |

只看價格，最便宜的是雞湯。聽清楚「素食」這個條件，就只剩兩道可選。再比一下菜單上的價格，答案是 **80 元的涼拌小黃瓜**。

## 兩種訓練都用得到文字

第一種訓練給模型聽錄音，讓它寫下聽到的詞。只要有人說過「素食」，即使他從沒見過這張菜單，錄音也派得上用場。

第二種訓練給模型看圖，問題用**文字**寫。它可以練習從菜單上找出素食餐點、比較價格，全程都不需要錄音。

兩種訓練用的是同一個語言模型。如果它聽到「素食」和讀到「素食」時都懂得這個條件，就有機會把文字問題直接換成口頭提問。

<figure class="blog-figure">
  <img width="2516" height="711" loading="lazy" decoding="async" src="{{ '/images/blog/openomni/overview.webp' | relative_url }}" alt="OpenOmni 核心設計總覽：文字樞紐漸進式對齊、文字與語音平行生成以及直接情感語音偏好最佳化">
  <figcaption><strong>圖 1</strong>　圖 (a) 中，語音和圖片在訓練時分別與文字配對。測試時，模型要同時聽問題、看圖片。</figcaption>
</figure>

訓練語音模組時，我們先固定 Qwen2.5-7B-Instruct 的參數。語音模組負責把 Whisper 擷取的聲音特徵轉換成語言模型能用來寫出逐字稿的表示。

接入視覺編碼器時，同樣先固定語言模型，只訓練負責轉換影像特徵的投影層。等到訓練看圖問答時，再一起調整語言模型的參數。這一步用到了 MMEvol 和 O2S-300K 的樣本。

<figure class="blog-figure">
  <img width="2533" height="790" loading="lazy" decoding="async" src="{{ '/images/blog/openomni/framework.webp' | relative_url }}" alt="OpenOmni 三階段漸進式訓練流程：語音-文字對齊、圖像-文字對齊與文字引導語音生成">
  <figcaption><strong>圖 2</strong>　同一個語言模型先學轉寫，再學看圖回答文字問題。最後，語音解碼器學著把答案說出來。</figcaption>
</figure>

測試時，模型直接接收語音特徵，不用等另一個系統先把問題轉成文字。兩件事都練過，合在一起做的機會卻很少，所以論文把這種遷移稱為「近零樣本」。

## 怎麼把答案說出來？

「涼拌小黃瓜」寫出來只有五個字。唸出這五個字，卻得產生一長串很短的聲音片段。語速一變，整句話的長度也跟著變。

我們用一個 0.5B 的語音解碼器來預測這串語音單元。它透過交叉注意力同時讀取兩種資訊。回答的文字告訴它要唸哪些字，大型模型的隱藏狀態裡還留著前面的對話。

<figure class="blog-figure">
  <img width="2502" height="1576" loading="lazy" decoding="async" src="{{ '/images/blog/openomni/decoder.webp' | relative_url }}" alt="OpenOmni 語音解碼器內部結構：文字引導模組 TGM、四專家門控 MoE、上採樣與多層 Transformer 搭配 CTC 損失">
  <figcaption><strong>圖 3</strong>　語音解碼器同時參考回答和前面的對話，預測接下來要發哪些音、各持續多久。</figcaption>
</figure>

為了平行生成許多單元，我們採用**連接時序分類（CTC）**。舉個最小的例子。假設目標只有 A、B 兩個語音單元，用底線表示空白。

- 生成 `A A B`，合併連續重複的單元，得到 `A B`。
- 生成 `A _ B`，去掉空白，得到的也是 `A B`。

訓練時，把這兩條以及其他所有能得到正確答案的路徑機率加起來。這樣，哪怕兩個單元的分界稍有不同，只要順序和內容對了，模型就能學到東西。

怎樣衡量它到底把字唸對了沒有？一個辦法是把它說的話再交給語音辨識系統，看看轉寫結果與原文相差多少。論文表 6 固定解碼器為兩層，把單個前饋專家換成四個可按輸入選擇的專家後，LibriSpeech test-clean 的詞錯誤率從 87.8 降到 4.2。固定層數，能幫我們分清收益來自專家數量的變化，還是單純把模型加深。

在非自回歸模式下，OpenOmni 用不到 1 秒就能合成長達 30 秒的語音。這個數字只計算合成時間。實際對話裡，模型還要先聽懂問題、想出答案。

## 同一句回答的兩種讀法

同一則回答，我們合成兩個版本，一版帶目標情緒，一版語氣中性。固定大模型，用直接偏好最佳化（DPO）讓語音解碼器相對參考模型更偏愛前一種讀法。即使兩版長度不同，CTC 也能給出各自整段語音的機率，方便比較。

這部分實驗單獨評分。OmniBench 看的是模型能不能結合影像、聲音和文字答對題。EO2S-9K 看的是情緒分類器能不能從合成語音中認出指定的情緒。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">看圖、聽寫、說話，各做得怎麼樣？</div>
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

在 OmniBench 的 1,142 道題上，OpenOmni 得到 **37.40** 分，VITA 得到 **33.45** 分。分開訓練的能力確實能遷移到需要同時理解影像、聲音和文字的任務。兩套系統在架構和訓練資料上也有差異，分數差距不能全歸功於對齊方法。

語氣實驗可以比較同一個模型訓練前後的表現。中文測試集上的準確率提高了 12.5 個百分點，英文提高了 2.8 個百分點。即使訓練之後，英文裡要表現「驚訝」的樣本也只有 13.9% 被分類器認出來。換成真人來聽，結果還可能不同。

菜單的例子還可以拿來做個小測試。照片不變，改問「哪一道菜最便宜？」，答案應該變成雞湯。再放回原本的提問錄音，只把菜單上的豆腐改成 70 元，答案就該變成豆腐。前一次改動能檢查模型有沒有聽清楚要求，後一次能檢查它有沒有看價格。

歡迎閱讀 NeurIPS 2025 完整論文 [arXiv:2501.04561](https://arxiv.org/abs/2501.04561)，瀏覽開源程式碼 [GitHub](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni)，或至 [Hugging Face](https://huggingface.co/Tongyi-ConvAI/OpenOmni) 下載模型權重與資料集。
