---
layout: post
featured: false
title: "OmniCharacter 讓語音模型讀懂台詞背後的劇情"
seo_title: "OmniCharacter（ACL 2025）：289ms 低延遲沉浸式語音-語言角色扮演代理人"
last_modified_at: 2026-12-26 12:10:40 +0800
date: 2025-07-28 08:50:00 +0800
permalink: /blog/omnicharacter-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2025"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "兩具雕刻感戲劇面具展現悲喜神態，由交織的聲波波形與諧波弧線彼此相連"
description: "OmniCharacter 讓語音解碼器同時參考人設和對話歷史。五位評審從清晰度、沈浸感等六個角度評價了角色的聲音。"
keywords: ["OmniCharacter", "角色扮演代理人", "語音語言模型", "角色聲線", "CharacterEval", "ACL 2025", "林廷恩"]
tags: ["角色扮演代理人", "語音語言模型", "Character AI", "ACL 2025"]
publication: omnicharacter
translations:
  - label: "English"
    lang: "en"
    url: "/blog/omnicharacter/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/omnicharacter/"
  - lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
  - lang: "x-default"
    url: "/blog/omnicharacter/"
faqs:
  - q: "音色相似度能衡量表演是否合適嗎？"
    a: "兩段錄音都可能一聽就是站長的聲音。至於哪段透著不耐煩，哪段讓人聽出如釋重負，還需要聽眾判斷。"
  - q: "語音回應的延遲是多少？"
    a: "論文表 8 的實驗條件下，OmniCharacter 的語音響應延遲為 289 毫秒，LLaMA-Omni 為 226 毫秒。"
related_links:
- title: OpenOmni
  url: /blog/openomni-zh-tw/
  note: "OmniCharacter 的語音和語言模組從 OpenOmni 的預訓練權重起步。"
- title: Act-Adaptive Margin
  url: /blog/aam-zh-tw/
  note: "兩句台詞難分高下，和其中一句明顯不合人設，獎勵模型該怎樣區分？"
- title: P-GenRM
  url: /blog/p-genrm-zh-tw/
  note: "同一句台詞，聽眾的喜好可能不同。P-GenRM 從每個人以往的選擇裡學習偏好。"
---

試著把這句台詞念兩遍。

> 你來晚了。

第一遍，你是站長，同事遲遲沒來接班，你正用手指敲著時刻表。第二遍，你還是那位站長。推門進來的同事已經失聯好幾天了。

台詞沒變，說話的人也沒變。第二遍，你會在哪裡稍微停頓？

如果對話助理只把最後一句話和一段參考錄音交給語音合成器，兩場戲送進去的內容就一模一樣。**從對話到聲音的路上，劇情丟了。**

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/intro.png' | relative_url }}" alt="純文字角色扮演與 OmniCharacter 語音人設對比：呈現鍾離、萬葉與雷電將軍截然不同的聲線風格與情緒張力">
  <figcaption><strong>圖 1</strong>　逐字稿留下了台詞，聲音還保留著每個角色的節奏、重音和語氣。</figcaption>
</figure>

## 如果你是導演，會怎麼給演員講戲？

| 演員需要知道什麼 | 普通遲到 | 失蹤後重逢 |
|---|---|---|
| 誰在說話？ | 站長 | 站長 |
| 剛才發生了什麼？ | 同事沒能按時接班 | 失聯多日的同事平安回來了 |
| 這句台詞可以怎麼念？ | 乾脆利落，重讀「晚」 | 先松一口氣，後半句輕一點 |

這只是兩種可能的演法，卻能幫我們看清問題。參考錄音能告訴合成器該用誰的聲音。可要讓它知道剛才發生了什麼，總不能每生成一句回答，都找個人寫一遍表演提示吧？

## 把劇情和台詞一起傳下去

在 **OmniCharacter** 裡，對話模型能讀到角色設定和前面的對話，還能透過語音編碼器聽使用者說話。它寫下台詞時，隱藏狀態裡還留著劇情的線索。我們把這些狀態也傳給一個較小的語音模型。

為什麼要分成兩個模型？我們可以把短短一段聲音編碼成一個符號，叫作語音單元。最初，我們試過讓同一個語言模型直接預測文字和語音單元。有時它會重複發音，有時說出來的內容和寫出來的文字對不上。於是，我們把訓練目標拆開，在兩個模型之間保留一條傳遞語境的通道。

第一步訓練語音轉接模組和 7B 語言模型，讓它們根據輸入寫出回答。第二步訓練一個線性投影層和 0.5B 語音模型。小模型每次預測下一個語音單元，既能參考自己已經生成的單元，也能看到經過投影的對話狀態。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/framework.png' | relative_url }}" alt="OmniCharacter 整體架構：語音-語言協同模型與包含 SpeechLLM 及 OT-CFM 的角色語音解碼器">
  <figcaption><strong>圖 2</strong>　對話狀態保留了劇情線索，說話者向量決定合成器用誰的聲音。</figcaption>
</figure>

最後，條件流匹配模型結合語音單元、對話背景和說話者向量，生成一幅**梅爾頻譜圖**。它紀錄了不同頻段的能量如何隨時間變化。聲碼器再把這幅圖還原成能播放的聲音。

回到站長的例子。即使說話者向量保持不變，兩段劇情對應的對話狀態也不同。模型有機會知道第二次見面有多難得。至於它有沒有讀出如釋重負的感覺，還得請人來聽。

## 如果伏筆埋在十輪對話之前呢？

一句話裡的寬慰，可能來自十輪之前的一個約定。為了讓訓練樣本也有這樣的前情，我們給兩個語言模型分配不同身份，讓它們展開對話，再用角色錄音訓練多說話者語音合成系統，為這些對話配音，最後做品質檢查。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/data.png' | relative_url }}" alt="OmniCharacter-10K 四步資料建構流程與資料集統計特性">
  <figcaption><strong>圖 3</strong>　我們根據角色設定生成對話，再給對白配音，最後檢查文字和語音能否對得上。</figcaption>
</figure>

OmniCharacter-10K 有 9,672 段訓練對話和 400 段測試對話，平均每段 15 輪。訓練和測試用的是同一批 20 個角色，適合觀察熟悉的角色遇到新情境時怎麼表現。遇到一個全新的聲音，難度又不同。

## 聽眾究竟聽到了什麼？

五位專家從六個角度給語音打分，每項 1 到 10 分。OmniCharacter 的**沉浸感平均為 8.52 分**，**合宜度平均為 5.63 分**。拿站長來說，你也許一聽就相信他管著這座車站，卻沒聽出老同事平安歸來讓他松了一口氣。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">同一段聲音，可以怎麼評？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="human">沉浸感</button>
      <button class="w-btn" type="button" data-w-tab="fit">合宜度</button>
      <button class="w-btn" type="button" data-w-tab="speechif">風格</button>
      <button class="w-btn" type="button" data-w-tab="ceval">CharacterEval</button>
      <button class="w-btn" type="button" data-w-tab="social">SocialBench</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="human">
    <p>五位專家聽評，滿分 10 分（表 5）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>8.52</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:85.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>4.68</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:46.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>3.64</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:36.40%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="fit">
    <p>同一組專家評估語氣是否合適，滿分 10 分（表 5）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>5.63</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:56.30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>4.78</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>4.23</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:42.30%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="speechif">
    <p>語音輸入與輸出的指令遵循，由 ChatGPT 評估風格（表 4）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>2.55</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:51.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>2.38</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>1.85</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:37.00%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="ceval">
    <p>文字角色扮演綜合得分（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>3.221</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:64.42%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉語音</span><strong>3.206</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:64.12%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-Instruct</span><strong>2.804</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:56.08%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="social">
    <p>SocialBench 綜合得分（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>Qwen-14B-Chat</span><strong>62.80</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>58.53</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:58.53%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen-7B-Chat</span><strong>56.93</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:56.93%"></div></div></div>
  </div>
</div>

和 LLaMA-Omni 相比，沉浸感提高了 3.84 分，合宜度提高了 0.85 分。評審人數有限，兩套系統也有多處差異，很難判斷其中有多少提升來自傳給語音模型的上下文。

我們還訓練了一個去掉語音的版本。CharacterEval 用訓練集之外的角色評估**文字回答**，去掉語音後總分是 3.206，加入語音時是 3.221。單看文字成績，很難判斷聽眾更喜歡哪種演法。

我想接著做一場盲聽。固定說話者、台詞和音量，讓聽眾讀完兩段劇情，再隨機播放兩個版本的「你來晚了」。他們能把錄音和劇情一一配對嗎？這樣就能直接檢驗，劇情有沒有一路傳到聲音裡。

歡迎閱讀 ACL 2025 完整論文 [arXiv:2505.20277](https://arxiv.org/abs/2505.20277)，或至 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter) 探索 **OmniCharacter-10K** 資料集。
