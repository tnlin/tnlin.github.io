---
layout: post
featured: false
title: "OmniCharacter 如何根據前面的對話決定台詞怎麼唸？"
seo_title: "OmniCharacter · 角色如何根據對話調整語氣？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2025-07-28 08:50:00 +0800
permalink: /blog/omnicharacter-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2025"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "兩具雕刻感戲劇面具展現悲喜神態，由交織的聲波波形與諧波弧線彼此相連"
description: "只給語音合成器一句「生日快樂」，它怎麼知道該不該小聲說？OmniCharacter 讓語音模型參考角色設定和先前的對話，再請評審聽聽回答是否符合情境。"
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
  - q: "聽起來像同一個人，能說明語氣合適嗎？"
    a: "朋友大聲喊或輕聲說，你都認得出他的聲音。要判斷當時該不該大聲說，還得知道前面發生了什麼。"
  - q: "語音回應的延遲是多少？"
    a: "論文表 8 的實驗條件下，OmniCharacter 的語音響應延遲為 289 毫秒，LLaMA-Omni 為 226 毫秒。"
related_links:
- title: OpenOmni
  url: /blog/openomni-zh-tw/
  note: "OmniCharacter 沿用了 OpenOmni 訓練好的模型參數。OpenOmni 是怎樣把文字變成聲音的？"
- title: Act-Adaptive Margin
  url: /blog/aam-zh-tw/
  note: "兩句台詞都合適，評審只略微偏愛其中一句。獎勵模型該從這個選擇中學到什麼？"
- title: P-GenRM
  url: /blog/p-genrm-zh-tw/
  note: "有人喜歡俏皮的回答，有人喜歡開門見山。模型能從每個人以前的選擇看出差別嗎？"
---

你請語音助理祝朋友生日快樂。

在派對上，你說：「大家都到了，我數到三，一起喊！」

換個場合，你說：「寶寶剛睡著，我們小聲一點。」

兩次，對話模型寫下來的回答都很合適。

> 生日快樂！

但如果只把這四個字和一段角色的參考錄音交給語音合成器，兩次的輸入就完全一樣。**決定這句話該怎麼唸的線索，留在了上一輪對話裡。**

<figure class="blog-figure">
  <img width="2551" height="2262" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/intro.webp' | relative_url }}" alt="純文字角色扮演與 OmniCharacter 語音人設對比：呈現鍾離、萬葉與雷電將軍截然不同的聲線風格與情緒張力">
  <figcaption><strong>圖 1</strong>　逐字稿留下了台詞，聲音還保留著每個角色的節奏、重音和語氣。</figcaption>
</figure>

## 怎麼把「寶寶剛睡著」也告訴語音模型？

對話模型已經知道這件事了。它讀過角色設定和前面的對話，還能透過語音編碼器聽到你說話。寫下「生日快樂」時，它會產生一系列內部表示，叫作「隱藏狀態」。

**OmniCharacter 把這些隱藏狀態傳給一個較小的語音模型。** 兩次回答的文字可以完全一樣，伴隨這些字傳過去的隱藏狀態卻會隨對話改變。

為什麼要分成兩個模型？我們可以把短短一段聲音編碼成一個符號，叫作語音單元。最初，我們試過讓同一個語言模型直接預測文字和語音單元。有時它會重複發音，有時說出來的內容和寫出來的文字對不上。於是，我們把訓練目標拆開，在兩個模型之間傳遞對話資訊。

第一步訓練語音轉接模組和 7B 語言模型，讓它們根據輸入寫出回答。第二步訓練一個線性投影層和 0.5B 語音模型。小模型每次預測下一個語音單元，既能參考自己已經生成的單元，也能看到經過投影的對話狀態。

<figure class="blog-figure">
  <img width="2542" height="1135" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/framework.webp' | relative_url }}" alt="OmniCharacter 整體架構：語音-語言協同模型與包含 SpeechLLM 及 OT-CFM 的角色語音解碼器">
  <figcaption><strong>圖 2</strong>　前面對話的線索可以透過隱藏狀態傳給語音模型。另一個用來表示說話者身分的向量，有助於保留角色的音色。</figcaption>
</figure>

最後，條件流匹配模型結合語音單元、對話背景和說話者向量，生成一幅**梅爾頻譜圖**。它紀錄了不同頻段的能量如何隨時間變化。聲碼器再把這幅圖還原成能播放的聲音。

用開頭的例子來說，我們可以固定說話者向量，讓兩次祝福都聽起來像同一個人說的。語音模型也知道了要小聲說話的原因。它究竟會不會照做，還要另外測試。

## 怎麼讓角色聊上好幾輪？

提醒助理小聲說話和請它送上祝福，中間可能還隔著好幾輪對話。為了讓模型有機會學會用更早的線索，我們給兩個語言模型分配不同的角色，讓它們交談。再用多位角色的錄音訓練語音合成器，給這些對白配音，最後檢查文字和錄音的品質。

<figure class="blog-figure">
  <img width="2545" height="990" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/data.webp' | relative_url }}" alt="OmniCharacter-10K 四步資料建構流程與資料集統計特性">
  <figcaption><strong>圖 3</strong>　我們根據角色設定生成對話，再給對白配音，最後檢查文字和語音能否對得上。</figcaption>
</figure>

OmniCharacter-10K 有 9,672 段訓練對話和 400 段測試對話，平均每段 15 輪。訓練和測試用的是同一批 20 個角色，適合觀察熟悉的角色遇到新情境時怎麼表現。遇到一個全新的聲音，難度又不同。

## 聽眾究竟聽到了什麼？

五位專家從六個方面聽評合成語音，每項 1 到 10 分。其中，**沉浸感**問的是這個聲音能不能讓聽眾進入角色所處的情境，OmniCharacter 平均得到 **8.52 分**。**合宜度**問的是回答是否符合對話內容和使用者的要求，這一項平均只有 **5.63 分**。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">聲音有多吸引人？回答又有多貼切？</div>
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
    <p>五位專家評價回答是否符合上下文和使用者意圖，滿分 10 分（表 5）。</p>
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

開頭的生日祝福是個假設情境。我想用它做一組盲聽實驗。請同一個角色在兩種場合各說一遍「生日快樂」，打亂順序播放，讓聽眾猜哪一段是在得知寶寶睡著後說的。接著讓語音模型看不到先前的對話，再試一次。聽眾還分得出來嗎？

歡迎閱讀 ACL 2025 完整論文 [arXiv:2505.20277](https://arxiv.org/abs/2505.20277)，或至 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter) 探索 **OmniCharacter-10K** 資料集。
