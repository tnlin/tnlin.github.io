---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "SpokenWOZ 裡的電話訂位，難在聽懂哪一句？"
seo_title: "SpokenWOZ（NeurIPS 2023）：面向口語任務型對話的大規模語音-文本基準"
subtitle: "電話裡同一個「五」出現了兩次。什麼時候該記兩遍，什麼時候第二遍只是確認？"
card_summary: "電話裡同一個「五」出現了兩次。什麼時候該記兩遍，什麼時候第二遍只是確認？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2023-12-10 08:50:00 +0800
permalink: /blog/spokenwoz-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "精密聲學時間網格上對齊的雙通道水彩語音波形，搭配灰藍與陶土色調的節奏刻度"
description: "SpokenWOZ 收錄了 5,700 段對話。跟著一串被拆開、複述又修正的號碼，看語音助理如何追蹤跨輪資訊。"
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
  - q: "25.65% 是整通電話的成功率嗎？"
    a: "它表示對話狀態完全正確的輪次比例。整段對話能否完成任務另有指標。"
  - q: "哪些欄位會跨輪填寫？"
    a: "個人資料領域將電話、證件號碼、姓名、電子信箱和車牌號碼列為跨輪欄位。"
related_links:
- title: SPECTRA
  url: /blog/spectra-zh-tw/
  note: 一句話裡提到塞車，聽起來像在抱怨。模型怎麼知道，說話的人其實是想說自己要走了？
- title: Duplex Conversation
  url: /blog/duplex-conversation-zh-tw/
  note: 電話那頭安靜了 800 毫秒。一個人在等答覆，另一個人還在找訂單號，語音助理怎麼分辨？
---

你正在電話裡幫人辦理預訂。對方先報了證件號碼的前四位，你照著念了一遍。對方說「對」，又報了四位，停了一下，報完最後四位。這時他突然改口。

試著自己記一遍。下面的例子根據 **SpokenWOZ** 論文表 4 簡化而來。

| 電話裡發生了什麼 | 表格裡應該留下什麼 |
|---|---|
| 來電者唸出第一段 | `5258` |
| 客服複述確認 | `5258` |
| 來電者接著報第二段 | `5258 5763` |
| 來電者報完最後一段 | `5258 5763 7525` |
| 來電者更正最後一位 | `5258 5763 7524` |

只記最近聽到的號碼，表格裡就只剩下最後一段。把聽到的數字全接起來，又會把客服複述的部分多記一遍。要選對更新方式，得先弄清對方報這幾位數字是為了什麼。

偏偏在這段真實錄音裡，第一段的 **8** 雖然聽得見，語音辨識卻漏掉了它。就算每個數字都轉寫正確，助理也得知道什麼時候該往後接，什麼時候原樣保留，什麼時候只改第十二位。

## 乾淨的逐字稿會掩蓋什麼？

給文字對話配上真人朗讀，就能得到語音材料。可寫這段對話的人，可能一行就把證件號碼寫完了。朗讀再自然，模型也練不到這通電話裡最容易出錯的部分。

所以我們請人打電話，合作完成任務。最終在八個領域錄得 **5,700 段對話、249 小時的聲音、203,074 輪交談**。標注人員把客服的話整理成乾淨的文字，來電者這邊則保留自動轉寫結果，連錯誤一起留下。這樣，真正上線時可能漏掉的那一位數字，在實驗中也會漏掉。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/construction.png' | relative_url }}" alt="SpokenWOZ 雙階段建構與品管流程：電話音訊採集與對話狀態標註">
  <figcaption><strong>圖 1</strong>　沿著電話兩端分別看標注流程。來電者帶有錯誤的逐字稿是模型輸入，人工標出的預訂紀錄則是另一份用來核對的答案。</figcaption>
</figure>

隨對話不斷更新的紀錄叫作「對話狀態」，姓名、電話這樣的欄位稱為「槽位」。我們單獨列出五種經常跨輪提供的欄位。另一些欄位還得靠推理來填寫。有人說要幫自己、爸媽和爺爺奶奶訂位，一次「五」都沒說，卻已經給出了五人的答案。

## 把聲音放在哪裡？

為了讓文字模型 SPACE 用上 WavLM 擷取的聲音特徵，我們試了兩種做法。第一種把聲音表示直接接在文字後面。第二種利用時間標注，把每個詞和相應的錄音片段配對，再把兩種表示加到同一個位置上。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/architecture.png' | relative_url }}" alt="SPACE+WavLM align 雙模態架構圖：以詞級時間對齊融合 SPACE 文字嵌入與 WavLM 語音嵌入">
  <figcaption><strong>圖 2</strong>　重點看來電者這一側。兩條序列對齊之後，至少在一個詞聽不清時，模型知道該到哪裡去找聲音線索。</figcaption>
</figure>

對付聽錯的詞，這樣做有幫助。整個詞都漏掉就更難了，因為文字裡可能根本沒有合適的位置放那段聲音。客服的複述又給了一次機會，前提是模型知道那是在確認號碼。

## 錯一位數字，整輪都沒分

聯合目標準確率（JGA）的規則很嚴格。**所有需要追蹤的欄位**都和標注相符，這一輪才算正確。日期、車次和目的地都對，最後一位號碼錯了，這輪還是零分。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">讀實驗結果</div>
      <div class="widget-title">給出正確紀錄會怎樣？</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">整輪全對</button>
      <button class="w-btn" type="button" data-w-tab="policy">提供正確狀態</button>
      <button class="w-btn" type="button" data-w-tab="e2e">自行預測狀態</button>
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
  <img src="{{ '/images/blog/spokenwoz/acc.png' | relative_url }}" alt="SPACE、SPACE+WavLM 與 SPACE+WavLM align 於四類槽位上的 MAMS Acc 對比柱狀圖">
  <figcaption><strong>圖 3</strong>　把跨輪欄位和普通欄位放在一起看。這張圖按論文定義排除未提及的值，再對各欄位的準確率取平均。它能幫我們定位哪類內容容易錯，和整輪全對才得分的 JGA 用途不同。</figcaption>
</figure>

這裡還藏著一個排查問題的辦法。先把正確的對話狀態和資料庫結果交給回答生成器，再讓它依靠自己的預測。論文中 2023 年的 ChatGPT 零樣本實驗裡，任務成功率從 39.5% 降到 13.8%。模型版本會變，這種診斷依然有用。把預訂講得頭頭是道，和從頭到尾把預訂記對，得分開測。

我想給下一版助理的每個欄位配一份修改紀錄。最後一位數字變了，系統能不能回放促成這次修改的那句原話？這也能幫它決定，究竟該讓對方把整串號碼再唸一次，還是只確認一位。

完整 NeurIPS 2023 論文請見 [arXiv:2305.13040](https://arxiv.org/abs/2305.13040)，資料集、程式碼與排行榜發佈於 [spokenwoz.github.io](https://spokenwoz.github.io/)。
