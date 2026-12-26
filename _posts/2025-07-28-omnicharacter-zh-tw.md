---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "OmniCharacter 讓語音模型讀懂台詞背後的劇情"
seo_title: "OmniCharacter（ACL 2025）：289ms 低延遲沉浸式語音-語言角色扮演代理人"
subtitle: "音色明明很像，怎麼一開口就讓人出戲？我們讓語音合成器也能讀懂角色剛剛經歷了什麼。"
card_summary: "音色明明很像，怎麼一開口就讓人出戲？我們讓語音合成器也能讀懂角色剛剛經歷了什麼。"
last_modified_at: 2026-12-26 11:29:03 +0800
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
  - q: "音色相似度高就夠了嗎？"
    a: "同一個人可以如釋重負，也可以很不耐煩。只認出是誰在說話，還分不清這兩種讀法。"
  - q: "語音響應有多快？"
    a: "論文表 8 的實驗條件下，OmniCharacter 的語音響應延遲為 289 毫秒，LLaMA-Omni 為 226 毫秒。"
related_links:
- title: OpenOmni
  url: /blog/openomni-zh-tw/
  note: 看圖問答的練習題都是文字。到了機場，旅客開口問登機門在哪，模型還能讀懂同一面看板嗎？
- title: Act-Adaptive Margin
  url: /blog/aam-zh-tw/
  note: 兩句台詞，一句稍微傳神些。再換一組，其中一個角色連自己的身分都忘了。兩次選擇在訓練資料裡卻長得一樣。
- title: P-GenRM
  url: /blog/p-genrm-zh-tw/
  note: 你平常買機票總要貨比三家。今天手機只剩 1% 的電，助理還該列一張比較表給你嗎？
---

試著把這句台詞念兩遍。

> 你來晚了。

第一遍，你是站長，手裡拿著時刻表，正在等一個遲到的同事。第二遍，你還是那位站長，可這回，推門進來的是那個失聯多日、大家以為再也見不到的同事。

台詞沒變，說話的人也沒變。可你希望在聲音裡聽到的東西，幾乎全變了。

如果對話助理只把最後一句話和一段參考錄音交給語音合成器，兩場戲送進去的內容就一模一樣。**從對話到聲音的路上，劇情丟了。**

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/intro.png' | relative_url }}" alt="純文字角色扮演與 OmniCharacter 語音人設對比：呈現鍾離、萬葉與雷電將軍截然不同的聲線風格與情緒張力">
  <figcaption><strong>圖 1</strong>　想像一下圖中角色的聲音。配音演員看過前面的對話，能讀出哪些只拿到最後一句台詞的人聽不出來的意思？</figcaption>
</figure>

## 如果你是導演，會怎麼給演員講戲？

| 演員需要知道什麼 | 普通遲到 | 失蹤後重逢 |
|---|---|---|
| 誰在說話？ | 站長 | 站長 |
| 剛才發生了什麼？ | 同事沒能按時接班 | 失聯多日的同事平安回來了 |
| 這句台詞可以怎麼念？ | 乾脆利落，重讀「晚」 | 先松一口氣，後半句輕一點 |

這只是兩種可能的演法，卻能幫我們看清問題。參考錄音能告訴合成器該用誰的聲音。可要讓它知道剛才發生了什麼，總不能每生成一句回答，都找個人寫一遍表演提示吧？

## 把劇情和台詞一起傳下去

在 **OmniCharacter** 裡，對話模型能讀到人設和先前對話，還可以透過語音編碼器聽使用者說話。當它寫下回答時，內部的隱藏狀態保留了形成這句話時的部分資訊。我們讓一個較小的語音模型也讀到這些狀態。這樣，對話本身就能提供表演的線索。

為什麼要分成兩個模型？我們可以把短短一段聲音編碼成一個符號，叫作語音單元。最初，我們試過讓同一個語言模型直接預測文字和語音單元。有時它會重複發音，有時說出來的內容和寫出來的文字對不上。於是，我們把訓練目標拆開，在兩個模型之間保留一條傳遞語境的通道。

第一步訓練語音適配器和 7B 語言模型，讓它們根據輸入寫出回答。第二步訓練一個線性投影層和 0.5B 語音模型。小模型每次預測下一個語音單元，既能參考自己已經生成的單元，也能看到經過投影的對話狀態。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/framework.png' | relative_url }}" alt="OmniCharacter 整體架構：語音-語言協同模型與包含 SpeechLLM 及 OT-CFM 的角色語音解碼器">
  <figcaption><strong>圖 2</strong>　沿著兩條路線看語音合成模組的輸入。一條帶來這場戲的背景，說話者向量則告訴模型該用誰的聲音。</figcaption>
</figure>

最後，條件流匹配模型結合語音單元、對話背景和說話者向量，生成一幅**梅爾頻譜圖**。它紀錄了不同頻段的能量如何隨時間變化。聲碼器再把這幅圖還原成能播放的聲音。

回到站長的例子。即使說話者向量保持不變，兩段劇情對應的對話狀態也不同。模型有機會知道第二次見面有多難得。至於它有沒有讀出如釋重負的感覺，還得請人來聽。

## 如果伏筆埋在十輪對話之前呢？

一句話裡的寬慰，可能來自十輪之前的一個約定。為了讓訓練樣本也有這樣的前情，我們給兩個語言模型分配不同身份，讓它們展開對話，再用角色錄音訓練多說話者語音合成系統，為這些對話配音，最後做品質檢查。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/data.png' | relative_url }}" alt="OmniCharacter-10K 四步資料建構流程與資料集統計特性">
  <figcaption><strong>圖 3</strong>　從設計人設一路看到品質檢查。寫對白和表演對白分兩步完成，兩步都可能引入偏差。</figcaption>
</figure>

OmniCharacter-10K 有 9,672 段訓練對話和 400 段測試對話，平均每段 15 輪。訓練和測試用的是同一批 20 個角色，適合觀察熟悉的角色遇到新情境時怎麼表現。遇到一個全新的聲音，難度又不同。

## 聽眾究竟聽到了什麼？

五位專家從六個角度給語音打分，每項 1 到 10 分。先看**沈浸感**，再切到**合宜度**。沈浸感關心這個聲音能不能把你帶進故事，合宜度關心這句台詞在此時此刻說得合不合適。前者得到 8.52 分，後者只有 5.63 分。就像你聽得出這位站長很有威嚴，卻不一定聽得出他終於放下心來。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">讀實驗結果</div>
      <div class="widget-title">同一段聲音，可以怎麼評？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="human">沈浸感</button>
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

和 LLaMA-Omni 相比，沈浸感相差 3.84 分，合宜度只差 0.85 分。評審人數有限，兩套系統的差異也遠不止傳給語音解碼器的內容。

另一個實驗把訓練中的語音去掉，在角色與訓練集不同的 CharacterEval 上比較**文字回答**。不加語音的總分是 3.206，加上語音後是 3.221。兩套實驗的角色和評分尺度都不同。對做語音助理的人來說，一個實際的啟發是，即使文字評測看起來不錯，也得給聽眾留一場試聽。

我想接著做一場盲聽。固定說話者、台詞和音量，讓聽眾讀完兩段劇情，再隨機播放兩個版本的「你來晚了」。他們能把錄音和劇情一一配對嗎？這樣就能直接檢驗，劇情有沒有一路傳到聲音裡。

歡迎閱讀 ACL 2025 完整論文 [arXiv:2505.20277](https://arxiv.org/abs/2505.20277)，或至 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter) 探索 **OmniCharacter-10K** 資料集。
