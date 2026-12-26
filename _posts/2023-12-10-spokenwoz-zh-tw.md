---
layout: post
featured: false
title: "SpokenWOZ 裡的語音助理能記對一串號碼嗎？"
seo_title: "SpokenWOZ · 語音助理如何聽懂電話裡的更正？"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2023-12-10 08:50:00 +0800
permalink: /blog/spokenwoz-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "精密聲學時間網格上對齊的雙通道水彩語音波形，搭配灰藍與陶土色調的節奏刻度"
description: "SpokenWOZ 收錄 5,700 通電話。有人更正證件號碼，語音辨識又漏了一個數字。語音助理怎麼把這筆資料記對？"
keywords: ["SpokenWOZ", "口語任務型對話", "語音文本基準", "對話狀態追蹤", "跨輪槽位", "WavLM", "NeurIPS 2023", "林廷恩"]
tags: ["口語對話", "語音文本基準", "對話狀態追蹤", "NeurIPS 2023"]
publication: spokenwoz
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spokenwoz/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spokenwoz/"
  - lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
  - lang: "x-default"
    url: "/blog/spokenwoz/"
faqs:
  - q: "25.65% 是說助理辦成了四分之一的預訂嗎？"
    a: "25.65% 指的是每一項資訊都記對的輪次佔比。整通電話有沒有辦成事，另用 SUCCESS 衡量。"
  - q: "哪些資訊可能分幾次才說完？"
    a: "SpokenWOZ 在個人資料中標出五類可能跨輪填寫的資訊，包括姓名、證件號碼、電話、電子信箱和車牌號。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: "想回聽使用者說的某個詞，怎樣在錄音裡找到它？"
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh-tw/
  note: "對方唸訂單編號唸到一半，停了一下。助理該不該接話？"
---

打電話唸證件號碼，唸到一半，客服跟你確認剛才那四個數字。

> **客服**　「七五二五，對嗎？」

> **來電者**　「不好意思，是七五二**四**。接下來是九九零三。」

這時，助理要先把剛記下的最後一碼從 5 **改成** 4，再在後面**補上** 9903。客服複誦的數字也不能多記一次。

下表改寫自 **SpokenWOZ** 論文表 4，省略了幾次重複確認。

| 電話裡說了什麼 | 目前應該記下的證件號碼 |
|---|---|
| 來電者唸出前四碼 | `5258` |
| 客服複誦確認 | `5258` |
| 來電者先唸 `5763`，再唸 `7525` | `5258 5763 7525` |
| 來電者更正剛剛那一組 | `5258 5763 7524` |
| 來電者接著唸 `9903` | `5258 5763 7524 9903` |

這通電話還有個麻煩。第一組裡的 **8**，錄音裡聽得到，語音辨識卻漏掉了。客服的複誦剛好能補回這個數字，前提是助理聽得出來對方正在確認。

## 請人照著文字唸，會漏掉什麼？

給文字對話配上真人朗讀，就能得到語音材料。可寫這段對話的人，可能一行就把證件號碼寫完了。朗讀再自然，模型也練不到這通電話裡最容易出錯的部分。

所以我們請人打電話，合作完成任務。最終在八個領域錄得 **5,700 段對話、249 小時的聲音、203,074 輪交談**。標註人員把客服的話整理成乾淨的文字，來電者這邊則保留自動轉寫結果，連錯誤一起留下。這樣，真正上線時可能漏掉的那一位數字，在實驗中也會漏掉。

<figure class="blog-figure">
  <img width="2577" height="990" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/construction.webp' | relative_url }}" alt="SpokenWOZ 雙階段建構與品管流程：電話音訊採集與對話狀態標註">
  <figcaption><strong>圖 1</strong>　來電者的逐字稿保留語音辨識錯誤。標註人員另行紀錄正確的預訂資訊。</figcaption>
</figure>

每輪對話結束時，助理手裡的這份預訂紀錄叫作「對話狀態」。紀錄裡的每一項叫作「槽位」。證件號碼這類資訊經常分好幾次才說完。還有些資訊得算出來，比如「給我、我爸媽和爺爺奶奶訂位」，人數這一欄就該填五。

## 錄音能幫忙找回漏掉的數字嗎？

為了讓文字模型 SPACE 用上 WavLM 擷取的聲音特徵，我們試了兩種做法。第一種把聲音表示直接接在文字後面。第二種利耗時間標註，把每個詞和相應的錄音片段配對，再把兩種表示加到同一個位置上。

<figure class="blog-figure">
  <img width="2578" height="993" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/architecture.webp' | relative_url }}" alt="SPACE+WavLM align 雙模態架構圖：以詞級時間對齊融合 SPACE 文字嵌入與 WavLM 語音嵌入">
  <figcaption><strong>圖 2</strong>　模型把每個詞的文字特徵和對應錄音片段的聲音特徵相加。這樣，每個詞都能用上自己那段錄音。</figcaption>
</figure>

轉寫結果裡有個詞寫錯了，把它和原聲對上，模型還有機會糾正。但像 **8** 這樣整個數字都不見了，文字裡可能連放這段聲音的位置都沒有。逐詞對齊在這裡就遇到了困難。

## 錯一位數字，整輪都沒分

聯合目標準確率（JGA）要求**每一項紀錄**都和當前這輪的標註相符。比如來電者已經更正了號碼，助理卻還記著 `7525`，哪怕其他資訊全對，這一輪也沒有得分。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果</div>
      <div class="widget-title">資訊記對了嗎？事情辦成了嗎？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">每項都記對</button>
      <button class="w-btn" type="button" data-w-tab="policy">提供正確紀錄</button>
      <button class="w-btn" type="button" data-w-tab="e2e">助理自己紀錄</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="dst">
    <p>所有欄位都計入的聯合目標準確率（表 7）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 逐詞對齊</span><strong>25.65%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:25.65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 拼接</span><strong>24.09%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:24.09%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>22.73%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:22.73%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="policy">
    <p>提供正確狀態和資料庫結果時的任務成功率（表 8）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 逐詞對齊</span><strong>59.20%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:59.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>57.60%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:57.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (2023)</span><strong>39.50%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:39.50%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="e2e">
    <p>依賴自身預測的狀態和查詢結果時的任務成功率（表 8）。</p>
    <div class="bar-row"><div class="bar-meta"><span>SPACE + WavLM 逐詞對齊</span><strong>52.10%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:52.10%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE</span><strong>50.60%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:50.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT (2023)</span><strong>13.80%</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:13.80%"></div></div></div>
  </div>
</div>

只看文字的 JGA 是 22.73%，把聲音接在後面是 24.09%，逐詞對齊後是 **25.65%**。如果評分時不計跨輪欄位，同一個對齊模型就達到 28.15%。最後這次提高完全來自評分範圍的改變。

<figure class="blog-figure">
  <img width="2542" height="1875" loading="lazy" decoding="async" src="{{ '/images/blog/spokenwoz/acc.webp' | relative_url }}" alt="SPACE、SPACE+WavLM 與 SPACE+WavLM align 於四類槽位上的 MAMS Acc 對比柱狀圖">
  <figcaption><strong>圖 3</strong>　MAMS 先分別計算各欄位的準確率，再按類別取平均。這樣就能看出哪些錯誤出在名稱上，哪些出在跨輪填寫的號碼上。</figcaption>
</figure>

一次預訂失敗，可能是助理記錯了資訊，也可能是資訊記對了卻沒辦成事。論文裡有一組 2023 年的 ChatGPT 零樣本實驗。給模型正確的對話狀態和資料庫查詢結果，任務成功率為 39.5%。換成由模型自己追蹤狀態、使用自己的查詢結果，成功率降到 13.8%。這說明排查失敗原因時，還得往前看，查一查資訊是在哪一步記錯的。

我想試著為每一次更正保留一段對應的錄音。要是聽完還不確定，助理只需要問「第三組是七五二四，對嗎？」來電者就不用從頭再唸一遍十六碼。

完整 NeurIPS 2023 論文請見 [arXiv:2305.13040](https://arxiv.org/abs/2305.13040)，資料集、程式碼與排行榜發布於 [spokenwoz.github.io](https://spokenwoz.github.io/)。
