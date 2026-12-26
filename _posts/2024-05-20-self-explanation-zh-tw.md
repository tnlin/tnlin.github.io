---
layout: post
featured: false
title: "旅客改了出發時間，ChatGPT 為什麼填錯欄位？"
seo_title: "旅客改了出發時間，ChatGPT 為什麼填錯欄位？"
date: 2024-05-20 08:50:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/self-explanation-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "LREC-COLING 2024"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "蜿蜒藍色緞帶穿過兩枚半透明玻璃稜鏡，在藍圖網格上聚焦投射為稜角分明的陶紅八面體"
description: "旅客想晚半小時走，ChatGPT 卻把新時間填進抵達欄。我們在 MultiWOZ 上測試逐句自我解釋，看它能否幫助模型跟上使用者的修改。"
keywords: ["Self-Explanation Prompting", "自解釋提示", "對話理解", "任務型對話", "MultiWOZ", "STARv2", "零樣本提示", "思維鏈", "LREC-COLING 2024", "林廷恩"]
tags: ["提示工程", "對話理解", "任務型對話", "LREC-COLING 2024"]
publication: self-explanation
translations:
  - label: "English"
    lang: "en"
    url: "/blog/self-explanation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/self-explanation/"
  - lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
  - lang: "x-default"
    url: "/blog/self-explanation/"
faqs:
  - q: "44.44% 是訂票成功率嗎？"
    a: "不是。我們每輪對話都核對一次紀錄。訂一張票可能要說好幾輪，這項實驗也沒有實際開票。"
  - q: "要先寫幾則解釋給模型看嗎？"
    a: "零樣本設定下，只給任務和指令就可以。逐句解釋會讓模型多生成一些文字，可能增加費用，也讓使用者等得更久。"
related_links:
  - title: "Dial-START"
    url: "/blog/dial-start-zh-tw/"
    note: "旅客從查火車轉到找飯店，話題是從哪一句開始換的？"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh-tw/"
    note: "聽電話訂票，怎樣分清重複確認和新的要求？"
---

旅客想晚半小時出發。訂票助理卻把新時間填進了抵達欄。

這是[我們在 LREC-COLING 論文](https://aclanthology.org/2024.lrec-main.1269.pdf)裡用過的例子。旅客先說想搭下午 1 點 15 分以後出發的火車。聽完班次後，又說想改成 **1 點 45 分以後出發**。

- **模型填的**　下午 1 點 15 分以後出發，1 點 45 分以後抵達。
- **旅客要的**　下午 1 點 45 分以後出發，沒指定抵達時間。

<figure class="blog-figure">
  <img width="2555" height="1347" loading="lazy" decoding="async" src="{{ '/images/blog/self-explanation/example.webp' | relative_url }}" alt="火車訂票範例中，旅客把最早可以出發的時間往後推了。">
  <figcaption><strong>圖 1</strong> · 上面的答案保留了兩個時間。下面的答案把出發時間改為 13:45 之後，抵達欄留空。</figcaption>
</figure>

兩個時間都能在對話裡找到。模型漏掉的是，旅客後來報的時間**取代了**先前那個時間。

## 先說清楚每句話改了什麼

我們在填表前多加了一步，請 ChatGPT 先逐句說明對話裡發生了什麼。這個做法稱為「逐句自我解釋」。

用在訂票助理上，可以把提示詞寫成這樣。

> 逐句說明說話者補充、確認或修改了什麼。依照旅客目前的需求填寫訂票表，沒有指定的欄位留白。

客服列出幾個班次，只是告訴旅客有哪些車可選。旅客最後一句才修改了需求。這也解釋了為什麼只需要改出發時間那一欄。

## 整張表都填對的有多少？

在 MultiWOZ 2.1 上，我們每輪對話後都核對一次紀錄。**所有欄位都填對才算這一輪答對**，該留白的也得留白。這個比例稱為聯合目標準確率（JGA）。

直接請 ChatGPT 作答，答對的輪次占 **35.93%**。請它先逐句解釋，這個比例是 **44.44%**。論文表 4 還有另外兩種提示，先理解對話得 **36.52%**，先做摘要得 **40.98%**。摘要可能記住了兩個時間，卻省略了後一個要取代前一個。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">ChatGPT 的六項對話測試</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="core">訂票與下一步操作</button>
<button type="button" class="w-btn" data-w-tab="dst">更多狀態追蹤任務</button>
<button type="button" class="w-btn" data-w-tab="erc">情緒與回覆選擇</button>
</div>
</div>
<div class="w-panel active" data-w-panel="core">
<div class="table-wrap"><table aria-label="訂票與下一步操作"><thead><tr><th scope="col">提示方式</th><th scope="col">MultiWOZ · JGA</th><th scope="col">STARv2 · F1</th></tr></thead><tbody>
<tr><th scope="row">直接回答</th><td>35.93</td><td>51.88</td></tr>
<tr><th scope="row">零樣本思維鏈</th><td>27.45</td><td>51.85</td></tr>
<tr><th scope="row">給四個示範</th><td>40.38</td><td>52.39</td></tr>
<tr class="highlight-row"><th scope="row">逐句自我解釋</th><td>44.44</td><td>63.66</td></tr>
</tbody></table></div>
<p>MultiWOZ 檢查整張表有沒有填對。STARv2 要求預測助理下一步該做什麼，比如追問缺少的日期，按加權 F1 評分。</p>
</div>
<div class="w-panel" data-w-panel="dst">
<div class="table-wrap"><table aria-label="更多狀態追蹤任務"><thead><tr><th scope="col">提示方式</th><th scope="col">SGD · JGA</th><th scope="col">SpokenWOZ · JGA</th></tr></thead><tbody>
<tr><th scope="row">直接回答</th><td>18.96</td><td>13.75</td></tr>
<tr><th scope="row">零樣本思維鏈</th><td>19.69</td><td>13.26</td></tr>
<tr><th scope="row">給四個示範</th><td>17.34</td><td>14.13</td></tr>
<tr class="highlight-row"><th scope="row">逐句自我解釋</th><td>21.81</td><td>14.89</td></tr>
</tbody></table></div>
<p>在 SpokenWOZ 上，逐句自我解釋與直接回答的差距只有 1.14 個百分點。</p>
</div>
<div class="w-panel" data-w-panel="erc">
<div class="table-wrap"><table aria-label="情緒與回覆選擇"><thead><tr><th scope="col">準確率</th><th scope="col">MELD</th><th scope="col">MuTual</th></tr></thead><tbody>
<tr><th scope="row">直接回答</th><td>59.14</td><td>68.97</td></tr>
<tr><th scope="row">零樣本思維鏈</th><td>61.48</td><td>70.61</td></tr>
<tr><th scope="row">給四個示範</th><td>55.09</td><td>72.51</td></tr>
<tr class="highlight-row"><th scope="row">逐句自我解釋</th><td>61.71</td><td>71.58</td></tr>
</tbody></table></div>
<p>在 MuTual 的回覆選擇任務上，提供四個示範比逐句解釋略勝一籌。換到 MELD 的情緒辨識任務，逐句解釋得分更高。</p>
</div>
</div>

## 換個模型，結果也會變

在 MuTual 的回覆選擇任務上，請 Llama 2-70B-Chat 逐句解釋，準確率反而從 **56.09% 降到了 45.26%**。ChatGPT 的結果也有一點需要說明。直接回答時溫度設為 0，逐句解釋時設為 1，讓模型能產生更多樣的解釋。提示詞和取樣設定一起變了，所以不能把全部差距歸功於措辭。

即使是這幾種方法裡表現最好的一種，在 MultiWOZ 上仍有一半以上的輪次至少填錯一欄。真的要開票前，我還是會讓旅客確認一次。

如果再做一次對照實驗，我會固定模型設定，只換旅客最後一句話。「我想晚半小時走」要改掉原本的出發時間。「另外，我得在傍晚六點前到」則要保留出發時間，再加上一項抵達要求。助理得分清楚，哪次是改變主意，哪次是增加條件。
