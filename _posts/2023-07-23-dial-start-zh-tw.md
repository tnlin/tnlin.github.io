---
layout: post
featured: false
category_key: editing
category_label: "演化與編輯"
title: "從哪一句開始換了話題？Dial-START 怎麼替對話分段"
seo_title: "從哪一句開始換了話題？Dial-START 怎麼替對話分段"
subtitle: "「火車中午到。車站附近有飯店嗎？」還是同一趟旅行，話題已經從班次轉到住宿。"
card_summary: "「火車中午到。車站附近有飯店嗎？」還是同一趟旅行，話題已經從班次轉到住宿。"
date: 2023-07-23 08:50:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/dial-start-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "SIGIR 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/dial-start/cover.jpg
cover_alt: "四段柔和流動的水彩地層被清晰垂直的黃銅軸線精準切分，象徵無監督對話主題邊界分割"
description: "Dial-START 在沒有人工分段標記的情況下學習對話主題分割。711 段對話的實驗顯示，直接把鄰近句當成同一話題，反而會提高分段錯誤率。"
keywords: ["Dial-START", "對話主題分割", "無監督分割", "話題感知表示", "SimCSE", "TextTiling", "SIGIR 2023", "林廷恩"]
tags: ["對話主題分割", "無監督學習", "話題表示", "SIGIR 2023"]
publication: dial-start
translations:
  - label: "English"
    lang: "en"
    url: "/blog/dial-start/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/dial-start-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/dial-start-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/dial-start/"
  - lang: "zh-Hans"
    url: "/blog/dial-start-zh/"
  - lang: "zh-Hant"
    url: "/blog/dial-start-zh-tw/"
  - lang: "x-default"
    url: "/blog/dial-start/"
faqs:
  - q: "隔幾句還算相鄰？"
    a: "訓練話題編碼器時，我們先在前後各五句話裡選鄰居，再用初步分段結果篩選候選配對。"
  - q: "無監督是說完全沒用過標籤嗎？"
    a: "這裡的無監督指人工標註的對話邊界只用於評測。話題編碼器的起點是監督版 SimCSE，它在預訓練階段見過其他帶標籤的資料。"
related_links:
  - title: "Self-Explanation"
    url: "/blog/self-explanation-zh-tw/"
    note: "話題沒變，使用者卻改了主意，怎樣追蹤新的要求？"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh-tw/"
    note: "看看真實口語裡的停頓和修正給任務追蹤帶來什麼困難。"
---

試著給下面這通電話分段。

> 「火車幾點到劍橋？」<br>
> 「快中午的時候。」<br>
> 「好。劍橋車站附近有飯店嗎？」

寫旅行日記，三句話放在一起很自然。給客服電話做目錄，最後一句大概就要另起一段，歸到**住宿**。以後旅客想找那家飯店，翻到這一段就行。

如果每天有幾萬通電話，沒人有空逐句標記哪裡換了話題，怎麼自動整理出這份目錄？Dial-START 會同時看兩件事。**這句話接在這裡順不順？旅客接下來要辦的還是同一件事嗎？**

## 話接得很順，話題卻換了

前兩句幾乎沒有重複的詞，卻是一問一答。第三句再次提到劍橋，接在前面也很自然，可旅客要辦的事已經變了。只看用詞是否相似，或只聽上下句是否連貫，都會漏掉一部分資訊。

<figure class="blog-figure">
  <img src="{{ '/images/blog/dial-start/example.png' | relative_url }}" alt="一段旅行對話裡先後提到了計程車、火車和劍橋的飯店。">
  <figcaption><strong>圖 1</strong> · 找找任務切換前後都出現的 Cambridge。同一個地名很容易把話題的分界藏起來。</figcaption>
</figure>

[Dial-START](https://arxiv.org/pdf/2305.02747) 給每兩句之間的空隙打兩個分數。一個模型看下一句接得是否自然，另一個把空隙兩側鄰近的句子向量分別取平均，再算餘弦相似度，估計兩邊是否在聊同一個話題。把兩個分數合起來後，TextTiling 演算法會去找相關性明顯低於周圍的位置，作為可能的分段位置。

## 沒人標過分段，怎麼教？

最方便的辦法是假設離得近的句子就在聊同一件事。問題是，剛好在話題轉換的地方，這個假設最容易出錯。「快中午的時候」和打聽飯店的那句，恰好緊挨著。

我們先把整段對話大致切分一次。兩句話既靠得近，又落在同一段裡，才拿來當正例。既隔得遠，又分屬不同段落，才拿來當反例。兩條線索意見不一致的配對，可以先跳過。

還有一道練習。把一段真實對話的後半段換掉，替換材料可以來自同一通電話的其他地方，也可以來自另一通電話。讓模型給原來的接法打更高的分，就能練習分辨上下文是否合得來。

<figure class="blog-figure">
  <img src="{{ '/images/blog/dial-start/architecture.png' | relative_url }}" alt="話題與連貫性編碼器給句間空隙打分，再由 TextTiling 挑選邊界。">
  <figcaption><strong>圖 2</strong> · 圖左是所有可能的分段位置，圖右展示模型怎樣透過配對練習，學會給這些位置評分。</figcaption>
</figure>

## 練錯了，可能比沒練還糟

DialSeg711 有 711 段英語對話。完全跳過鄰句配對練習，錯誤率為 **20.64%**。保留練習，直接相信距離，錯誤率升到 **29.92%**。加上初步分段篩選後，才降至 **17.86%**。

這裡說的錯誤率叫 Pₖ。想像把一個小視窗沿著對話往下滑，每次都問，視窗兩端還在聊同一件事嗎？Pₖ 統計模型與人工判斷不一致的比例。另一個指標 WindowDiff（WD）則比較視窗裡切了幾刀。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">分段錯誤率，越低越好</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="ds711">DialSeg711</button>
<button type="button" class="w-btn" data-w-tab="d2d">Doc2Dial</button>
<button type="button" class="w-btn" data-w-tab="abl">少做一步會怎樣？</button>
</div>
</div>
<div class="w-panel active" data-w-panel="ds711">
<div class="table-wrap"><table aria-label="DialSeg711"><thead><tr><th scope="col">方法</th><th scope="col">Pₖ ↓</th><th scope="col">WD ↓</th></tr></thead><tbody>
<tr><th scope="row">TextTiling</th><td>40.44</td><td>44.63</td></tr>
<tr><th scope="row">CSM</th><td>26.80</td><td>28.24</td></tr>
<tr><th scope="row">CSM (unsup.)</th><td>24.30</td><td>26.35</td></tr>
<tr class="highlight-row"><th scope="row">Dial-START</th><td>17.86</td><td>19.80</td></tr>
</tbody></table></div>
<p>與無監督版 CSM 相比，Pₖ 下降 6.44 個百分點。</p>
</div>
<div class="w-panel" data-w-panel="d2d">
<div class="table-wrap"><table aria-label="Doc2Dial"><thead><tr><th scope="col">方法</th><th scope="col">Pₖ ↓</th><th scope="col">WD ↓</th></tr></thead><tbody>
<tr><th scope="row">TextTiling</th><td>52.02</td><td>57.42</td></tr>
<tr><th scope="row">CSM</th><td>45.23</td><td>47.32</td></tr>
<tr><th scope="row">CSM (unsup.)</th><td>45.30</td><td>49.84</td></tr>
<tr class="highlight-row"><th scope="row">Dial-START</th><td>38.11</td><td>40.72</td></tr>
</tbody></table></div>
<p>Doc2Dial 的每個主題平均只談了 3.5 句話。即使用 Dial-START，Pₖ 依然超過 38%。</p>
</div>
<div class="w-panel" data-w-panel="abl">
<div class="table-wrap"><table aria-label="少做一步會怎樣？"><thead><tr><th scope="col">改動</th><th scope="col">DialSeg711 · Pₖ</th><th scope="col">Doc2Dial · Pₖ</th></tr></thead><tbody>
<tr><th scope="row">去掉話題編碼器</th><td>27.60</td><td>41.34</td></tr>
<tr><th scope="row">去掉鄰句訓練</th><td>20.64</td><td>40.40</td></tr>
<tr><th scope="row">鄰句不篩選</th><td>29.92</td><td>44.10</td></tr>
<tr class="highlight-row"><th scope="row">完整模型</th><td>17.86</td><td>38.11</td></tr>
</tbody></table></div>
<p>在兩個資料集上，直接相信鄰近句的關係，效果都比完全跳過鄰句訓練還差。</p>
</div>
</div>

用沒標過的對話訓練模型，挑對練習題很重要。在兩個資料集上，篩掉可疑的配對都能降低錯誤率。即便如此，在需要參考文件作答、收錄四千多段對話的 Doc2Dial 上，錯誤率仍有 **38.11%**。真的要整理這份客服目錄，我還會再測一件事。搜尋「飯店」跳到這一段，能不能同時看到旅客的需求和客服推薦的那家飯店？
