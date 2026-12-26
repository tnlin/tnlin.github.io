---
layout: post
featured: false
title: "UniMSE 如何把情感分數和情緒標籤放在一起訓練？"
seo_title: "UniMSE · 影片中的情感分數和情緒標籤"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2022-12-08 08:50:00 +0800
permalink: /blog/unimse-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "EMNLP 2022"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/unimse/cover.jpg
cover_alt: "灰藍、鼠尾草綠與陶土紅三道水彩模態波流穿過金色同心融合透鏡匯聚為統一諧波"
description: "有些影片只有情感分數，有些只有情緒類別。UniMSE 先比對逐字稿，向相似片段借用缺少的標籤，再結合聲音和畫面訓練模型。"
keywords: ["UniMSE", "多模態情感分析", "對話情緒辨識", "通用標籤", "預訓練模態融合", "對比學習", "EMNLP 2022", "林廷恩"]
tags: ["多模態情感分析", "情緒辨識", "知識共享", "EMNLP 2022"]
publication: unimse
translations:
  - label: "English"
    lang: "en"
    url: "/blog/unimse/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/unimse-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/unimse-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/unimse/"
  - lang: "zh-Hans"
    url: "/blog/unimse-zh/"
  - lang: "zh-Hant"
    url: "/blog/unimse-zh-tw/"
  - lang: "x-default"
    url: "/blog/unimse/"
faqs:
  - q: "情感分數 +1.6 就表示這個人很高興嗎？"
    a: "分數只告訴我們這段話偏正面。要推測具體情緒，UniMSE 還要從其他正面樣本中找一段意思相近、已經標了情緒的對話。"
  - q: "情緒辨識評測也用自動補出的標籤嗎？"
    a: "自動補出的標籤用於訓練。評分時，我們用的是測試集原有的人工標註。"
related_links:
- title: UniSA
  url: /blog/unisa-zh-tw/
  note: "顧客說音質好，卻又不推薦這副耳機。模型該判斷為好評還是負評？"
- title: OmniCharacter
  url: /blog/omnicharacter-zh-tw/
  note: "模型怎麼知道同一句「生日快樂」該大聲喊還是輕聲說？"
---

假設一位觀眾說：「我好喜歡這個結局！」

一個研究團隊請標註者在 −3 到 +3 之間評分，表示這段評價有多正面或多負面。另一個團隊請人選出觀眾流露的情緒，例如「喜悅」。前者得到一個數字，後者得到一個詞。我們手上的影片通常只有其中一種標註。

**想把兩批影片放在一起訓練，有沒有辦法省下請人重新標註每一段影片的工夫？**

<figure class="blog-figure">
  <img width="1378" height="971" loading="lazy" decoding="async" src="{{ '/images/blog/unimse/unified.webp' | relative_url }}" alt="MELD、MOSI、MOSEI 與 IEMOCAP 情感與情緒樣本共享統一多模態嵌入與標籤空間示意">
  <figcaption><strong>圖 1</strong>　有的資料集標明觀眾的情感強度，有的紀錄具體情緒。兩者仍然可以按正面或負面反應來匹配。</figcaption>
</figure>

## 什麼樣的影片可以互相借標籤？

**UniMSE** 給每段影片留三個位置，依次紀錄正負傾向、情感分數和情緒類別。已經有的人工標註保留，空著的那一項向別的影片借。

拿論文裡情感分數為 **+1.6** 的片段來說。分數告訴我們，它屬於正面評價。要補上情緒名稱，我們先找出標有情緒的正面片段，再比較它們說的話和原片段有多相似。

具體做法是用句子編碼器 SimCSE 把逐字稿變成向量，找到意思最接近的那段，借用它的情緒標籤。反過來，只有情緒標籤的片段也能用同樣的辦法借到一個分數。

<figure class="blog-figure">
  <img width="2368" height="1892" loading="lazy" decoding="async" src="{{ '/images/blog/unimse/universal_label.webp' | relative_url }}" alt="通用標籤生成流程：於同極性集合中為 MSA 樣本 m2 檢索最相近的 ERC 樣本 e1 以補全情緒類別 joy">
  <figcaption><strong>圖 2</strong>　虛線連接 m₂ 和語義最相近的 e₁。強度分數來自 m₂，情緒標籤借自 e₁。</figcaption>
</figure>

如果最相似的片段標著「喜悅」，訓練目標就成了 `正面 | +1.6 | 喜悅`。其中 +1.6 是人看過原片段後給的分數，「喜悅」則來自另一段影片。

這個辦法也會出錯。兩個人都說「我不喜歡這個結局」，一個氣得提高了嗓門，另一個卻哽咽起來。兩段都是負面評價，逐字稿也完全相同。只看文字，很難區分憤怒和悲傷。

我們從 MOSI 隨機抽出 80 個樣本人工核對，自動補上的標籤約有 90% 正確。這次小規模檢查還留下一個問題。錯誤會不會集中在台詞和表演傳達不同意思的片段裡？

## 聲音和表情能補上什麼？

借標籤時只看文字，真正訓練的模型則有更多線索。我們把融合模組放進 T5 編碼器的最後三層，讓聲音和視覺特徵在句子還沒編碼完時，就有機會改變模型對這句話的理解。

對比學習目標把同一段影片中不同模態的表示拉近，把不同樣本的表示推遠。解碼器生成一整組標籤。評測時，再讀出目前任務需要的那一欄。

<figure class="blog-figure">
  <img width="2566" height="1325" loading="lazy" decoding="async" src="{{ '/images/blog/unimse/architecture.webp' | relative_url }}" alt="UniMSE 架構總覽：通用標籤標準化、統一聲學與視覺 LSTM、嵌入 T5 的預訓練模態融合層與樣本內外對比學習">
  <figcaption><strong>圖 3</strong>　聲音和視覺特徵進入 T5 編碼器的最後三層，解碼器同時生成情感強度和情緒類別。</figcaption>
</figure>

## 學著辨別情緒，能把分數估得更準嗎？

如果帶情緒標籤的對話真能幫助預測情感強度，那麼拿掉這些對話，預測就應該會變差。我們在 MOSI 上計算模型打分和人工打分之間的平均絕對誤差，越小越好。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">哪類資料、哪種輸入影響最大？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="abl">訓練資料</button>
      <button class="w-btn" type="button" data-w-tab="msa">輸入信號</button>
      <button class="w-btn" type="button" data-w-tab="erc">情緒辨識</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="abl">
    <p>MOSI 平均絕對誤差，越低越好。刻度從 0 到 1（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>四份資料</span><strong>0.691</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:69.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉 MELD</span><strong>0.722</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:72.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉 IEMOCAP</span><strong>0.718</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:71.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉 MOSEI</span><strong>0.775</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:77.50%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="msa">
    <p>指標和刻度相同，這次去掉不同的輸入模態（表 3）。</p>
    <div class="bar-row"><div class="bar-meta"><span>UniMSE</span><strong>0.691</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:69.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉聲音</span><strong>0.719</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:71.90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>去掉畫面</span><strong>0.714</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:71.40%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>只看文字</span><strong>0.721</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:72.10%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="erc">
    <p>IEMOCAP 加權 F1，越高越好（表 2）。</p>
    <div class="bar-row"><div class="bar-meta"><span>UniMSE</span><strong>70.66</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:70.66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MM-DFN</span><strong>68.18</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:68.18%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>COGMEN</span><strong>67.63</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:67.63%"></div></div></div>
  </div>
</div>

四個資料集一起訓練時，誤差是 **0.691**。拿掉標有對話情緒的 MELD，誤差升到 **0.722**。保留 MELD、拿掉 IEMOCAP，誤差則是 **0.718**。多看這些對話確實有幫助。可是，拿掉整個資料集也減少了訓練量，具體有多少改善來自情緒標籤本身呢？

我想再做一組對照。保留所有影片，照樣分成正面、中性、負面三組，但在組內隨機借一個標籤。先比較隨機配對和按語意配對在所有影片上的表現，再單獨看「同一句負評，有人生氣、有人難過」這類片段。這樣就能看出哪些情況只看文字就夠了，哪些情況還需要聽聽聲音。

完整 EMNLP 2022 論文請見 [ACL Anthology](https://aclanthology.org/2022.emnlp-main.534/)（[arXiv:2211.11256](https://arxiv.org/abs/2211.11256)），開源程式碼發布於 [github.com/lemei/unimse](https://github.com/lemei/unimse)。
