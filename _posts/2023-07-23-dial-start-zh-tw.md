---
layout: post
featured: false
title: "從問車次到找飯店，Dial-START 怎麼替對話分段？"
seo_title: "從問車次到找飯店，Dial-START 怎麼替對話分段？"
date: 2023-07-23 08:50:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/dial-start-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "SIGIR 2023"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/dial-start/cover.jpg
cover_alt: "四段柔和流動的水彩地層被清晰垂直的黃銅軸線精準切分，象徵無監督對話主題邊界分割"
description: "在通話紀錄裡搜尋「飯店」，能找到客服的回答，卻漏掉了旅客的需求。Dial-START 怎麼找出話題從查車次轉到找住宿的那一句？"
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
    note: "話題沒變，旅客卻改了出發時間。訂票助理能跟上嗎？"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh-tw/"
    note: "口語裡的停頓和修正，為什麼會讓系統更難跟上使用者的要求？"
---

你想重聽一通電話裡談住宿的部分，在通話紀錄裡搜尋「飯店」。錄音從哪句話開始播放最合適？

> **旅客**　「火車幾點到劍橋？」<br>
> **客服**　「快中午的時候。」<br>
> **旅客**　「好。劍橋車站附近有地方可以住嗎？」<br>
> **客服**　「有一家飯店，走過去大概五分鐘。」

搜尋「飯店」會跳到第四句。走五分鐘，**從哪裡出發**？往前一句，從旅客問住宿的地方開始播，就能聽到「劍橋車站附近」這個需求，也能跳過前面查車次的部分。

把一段對話依話題分開，叫作話題分割。Dial-START 研究的是，訓練時沒有人逐句標出分界，模型能不能學會找出這些位置？

## 話接得很順，話題卻換了

「快中午的時候」和前一句幾乎沒有重複的詞。它回答了到站時間，當然該和第一句放在一起。下一句又提到「劍橋」，也接得很自然，但旅客現在想找住處了。

<figure class="blog-figure">
  <img width="2399" height="986" loading="lazy" decoding="async" src="{{ '/images/blog/dial-start/example.webp' | relative_url }}" alt="一段旅行對話裡先後提到了計程車、火車和劍橋的飯店。">
  <figcaption><strong>圖 1</strong> · 旅客換了話題，前後卻都提到了劍橋。同一個地名很容易把話題的分界藏起來。</figcaption>
</figure>

[Dial-START](https://arxiv.org/pdf/2305.02747) 在每兩句話之間算兩個分數。一個看下一句接得順不順。另一個看前後聊的是不是同一件事，做法是把前後兩邊的句子向量分別取平均，再比較方向。把兩個分數合在一起，TextTiling 演算法就能挑出得分比附近明顯低的位置，作為分段候選。

## 沒人標過分段，模型從哪裡學？

最簡單的辦法是，把相鄰的兩句話都當成在聊同一個話題。可是這樣一來，「快中午的時候」和「劍橋車站附近有地方可以住嗎」就得放在一起，剛好漏掉了我們想找的分界。

我們先把整段對話大致分一次。兩句話既靠得近，又落在同一段裡，才拿來當正例。既隔得遠，又分屬不同段落，才拿來當反例。兩條線索不一致時，這對句子就先不用。

另一項訓練要判斷上下文是否連貫。我們把一段真實對話的後半段換掉，替換的內容可以來自同一通電話的其他地方，也可以來自另一通電話。模型得學會給原來的接法打更高的分。

<figure class="blog-figure">
  <img width="2622" height="737" loading="lazy" decoding="async" src="{{ '/images/blog/dial-start/architecture.webp' | relative_url }}" alt="話題與連貫性編碼器給句間空隙打分，再由 TextTiling 挑選邊界。">
  <figcaption><strong>圖 2</strong> · 左圖中，模型給每個可能的分段位置打分。右圖中，初步分段的結果又用來篩選下一輪訓練的句子對。</figcaption>
</figure>

## 選錯了句子對，還不如不練

DialSeg711 有 711 段英語對話。跳過鄰句配對訓練，錯誤率為 **20.64%**。只按距離選句子對來訓練，錯誤率反而升到 **29.92%**。用初步分段結果篩選後，錯誤率降至 **17.86%**。

這裡的錯誤率叫 Pₖ。取出相隔固定距離的兩句話，看看模型和標準答案是否都認為它們屬於同一段，或都認為它們該分開。17.86% 表示每做 100 次這樣的比較，約有 18 次判斷不一致。另一個指標 WindowDiff（WD）檢查兩句話之間的分界數量是否正確。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">分段錯誤率，越低越好</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="ds711">DialSeg711</button>
<button type="button" class="w-btn" data-w-tab="d2d">Doc2Dial</button>
<button type="button" class="w-btn" data-w-tab="abl">不同訓練方式</button>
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
<div class="table-wrap"><table aria-label="不同訓練方式"><thead><tr><th scope="col">改動</th><th scope="col">DialSeg711 · Pₖ</th><th scope="col">Doc2Dial · Pₖ</th></tr></thead><tbody>
<tr><th scope="row">去掉話題編碼器</th><td>27.60</td><td>41.34</td></tr>
<tr><th scope="row">去掉鄰句訓練</th><td>20.64</td><td>40.40</td></tr>
<tr><th scope="row">鄰句不篩選</th><td>29.92</td><td>44.10</td></tr>
<tr class="highlight-row"><th scope="row">完整模型</th><td>17.86</td><td>38.11</td></tr>
</tbody></table></div>
<p>在兩個資料集上，只憑距離選擇句子對來訓練，比完全跳過這項訓練更容易出錯。</p>
</div>
</div>

篩選配對在兩項測試中都有幫助。可是在需要參考文件作答、收錄四千多段對話的 Doc2Dial 上，Pₖ 仍有 **38.11%**。真的要做通話搜尋，我還會再測一件事。搜尋「飯店」後，光聽重播的片段，能不能聽出要從劍橋車站出發，走五分鐘就到？
