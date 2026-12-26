---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "UniMSE 讓情感分析和情緒辨識互相借力"
seo_title: "UniMSE（EMNLP 2022）：統一多模態情感分析與對話情緒識別的知識共享框架"
subtitle: "兩個人都給電影打了低分，一個氣得拍桌子，一個難過得說不出話。情感分數能幫模型分清這兩種情緒嗎？"
card_summary: "兩個人都給電影打了低分，一個氣得拍桌子，一個難過得說不出話。情感分數能幫模型分清這兩種情緒嗎？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2022-12-08 08:50:00 +0800
permalink: /blog/unimse-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "EMNLP 2022"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/unimse/cover.jpg
cover_alt: "灰藍、鼠尾草綠與陶土紅三道水彩模態波流穿過金色同心融合透鏡匯聚為統一諧波"
description: "UniMSE 如何連接影片裡的情感強度和情緒類別？從一條借來的標籤看跨資料集訓練的收益與風險。"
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
  - q: "+1.6 一定代表高興嗎？"
    a: "正分只縮小搜索範圍，借來的類別取決於哪段逐字稿最相似。光看分數無法指定一種情緒。"
  - q: "測試集的情緒答案也是借來的嗎？"
    a: "情緒辨識成績依據測試集原有的標注計算，借來的欄位用來補充訓練目標。"
related_links:
- title: UniSA
  url: /blog/unisa-zh-tw/
  note: 「耳機音質真好。我把它退了。」想替這則評論打分數，得先問一句，你在意的是哪個部分？
- title: OmniCharacter
  url: /blog/omnicharacter-zh-tw/
  note: 音色明明很像，怎麼一開口就讓人出戲？我們讓語音合成器也能讀懂角色剛剛經歷了什麼。
---

「我真不敢相信，他們居然這樣收尾。」

一個觀眾氣得拍了桌子，另一個抬手擦掉眼淚。逐字稿完全一樣。就算他們都給結局打了低分，你大概也不會用同一句話安慰他們。

研究情感時，我們常遇到兩種很不一樣的標注方式。有的資料集請人把一段影片放在 −3 到 +3 的刻度上打分，另一些讓人選「憤怒」「悲傷」這樣的情緒詞。我們想讓模型兩種都學。可一段影片只有一半答案，該給它什麼訓練目標？

<figure class="blog-figure">
  <img src="{{ '/images/blog/unimse/unified.png' | relative_url }}" alt="MELD、MOSI、MOSEI 與 IEMOCAP 情感與情緒樣本共享統一多模態嵌入與標籤空間示意">
  <figcaption><strong>圖 1</strong>　對照畫面旁的標籤。兩段影片的正負傾向可以相同，其中卻只有一段標出了具體強度。</figcaption>
</figure>

## 向另一個樣本借半個答案

**UniMSE** 給每個訓練樣本留了三個位置，分別紀錄正負傾向、強度分數和情緒類別。原始標注保留，空著的位置則向另一套標注方式下的相似樣本借。

看論文裡得分 **+1.6** 的例子。我們知道它偏正面，就只在帶情緒標籤的正面樣本中搜索。用句子編碼器 SimCSE 把逐字稿轉成向量，找出語義最接近的一段，借用它的情緒標籤。要是手頭只有情緒類別，也可以反過來找一條相似樣本，借用它的強度分數。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unimse/universal_label.png' | relative_url }}" alt="通用標籤生成流程：於同極性集合中為 MSA 樣本 m2 檢索最相近的 ERC 樣本 e1 以補全情緒類別 joy">
  <figcaption><strong>圖 2</strong>　沿虛線從 m₂ 看到 e₁。分數來自原始影片，情緒卻來自另一段措辭相近的影片。</figcaption>
</figure>

假如最相似的那段影片標了「喜悅」，我們就得到一條完整的訓練目標 `正面 | +1.6 | 喜悅`。其中分數來自人工標注，情緒名稱則是檢索推斷的結果，兩者的可信度可能不同。

這一步在訓練前完成，可以少做許多人工補標。可開頭那兩位觀眾也恰恰容易在這裡被混為一談。他們都被分進負面組，說的話完全一樣。只靠文字搜索，誰也看不到那只拍在桌上的手。

我們從 MOSI 隨機抽出 80 個樣本人工核對，自動補上的標籤約有 90% 正確。這次小規模檢查還留下一個問題。錯誤會不會集中在台詞和表演傳達不同意思的片段裡？

## 讓模型有機會看出區別

借標籤時只看文字，真正訓練的模型則有更多線索。我們把融合模組放進 T5 編碼器的最後三層，讓聲音和視覺特徵在句子還沒編碼完時，就有機會改變模型對這句話的理解。

對比學習目標把同一段影片中不同模態的表示拉近，把不同樣本的表示推遠。解碼器生成一整組標籤。評測時，再讀出目前任務需要的那一欄。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unimse/architecture.png' | relative_url }}" alt="UniMSE 架構總覽：通用標籤標準化、統一聲學與視覺 LSTM、嵌入 T5 的預訓練模態融合層與樣本內外對比學習">
  <figcaption><strong>圖 3</strong>　先在文字編碼器裡找到融合層，再一路看到共同輸出。同一套模型可以給一個測試集報分數，給另一個測試集報情緒類別。</figcaption>
</figure>

## 拿掉整個資料集，看看會怎樣

如果帶情緒標籤的對話真能幫助預測情感強度，那麼拿掉這些對話，預測就應該會變差。我們在 MOSI 上計算模型打分和人工打分之間的平均絕對誤差，越小越好。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">讀實驗結果</div>
      <div class="widget-title">拿掉不同訓練信號之後</div>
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

四份資料一起訓練，誤差為 **0.691**。去掉標注對話情緒的 MELD，誤差升到 **0.722**。換成去掉 IEMOCAP，誤差升到 **0.718**。結果支援任務之間存在遷移的解釋。不過拿掉整個資料集也減少了訓練量，還很難說究竟有多少收益來自情緒標籤本身。

我想再做一組對照。保留所有影片，把每個借來的標籤換成正負傾向相同、但隨機挑選的標籤。接著把開頭那兩段影評這樣的例子單獨拿出來算分。如果按語義匹配在一般樣本上有幫助，遇到這類片段卻失靈了，就有理由讓找標籤的那一步也聽聽聲音、看看畫面。

完整 EMNLP 2022 論文請見 [ACL Anthology](https://aclanthology.org/2022.emnlp-main.534/)（[arXiv:2211.11256](https://arxiv.org/abs/2211.11256)），開源程式碼發佈於 [github.com/lemei/unimse](https://github.com/lemei/unimse)。
