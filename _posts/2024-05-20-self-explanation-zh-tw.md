---
layout: post
featured: false
category_key: editing
category_label: "演化與編輯"
title: "使用者改變主意，語言模型跟上了嗎？逐句自我解釋實驗"
seo_title: "使用者改變主意，語言模型跟上了嗎？逐句自我解釋實驗"
subtitle: "旅客先說 13:15，接著改成 13:45。明明兩次都在說出發時間，模型怎麼填進了抵達時間那一欄？"
card_summary: "旅客先說 13:15，接著改成 13:45。明明兩次都在說出發時間，模型怎麼填進了抵達時間那一欄？"
date: 2024-05-20 08:50:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/self-explanation-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "LREC-COLING 2024"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "蜿蜒藍色緞帶穿過兩枚半透明玻璃稜鏡，在藍圖網格上聚焦投射為稜角分明的陶紅八面體"
description: "逐句自我解釋提示在 MultiWOZ 對話狀態追蹤實驗中把 ChatGPT 的聯合目標準確率從 35.93% 提升到 44.44%。從一次改動出發時間的訂票請求，看它怎樣處理資訊更新。"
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
  - q: "怎樣才算整輪答對？"
    a: "聯合目標準確率要求該輪所有應填的內容都正確。目的地和日期都答對，只要時間填錯了位置，這一輪就不算正確。"
  - q: "要先寫幾則解釋給模型看嗎？"
    a: "零樣本設定下，只給任務和指令，不提供示範。模型逐句解釋仍會多生成一些文字。實際使用時，值得把等待時間、費用和任務準確率一起測。"
related_links:
  - title: "Dial-START"
    url: "/blog/dial-start-zh-tw/"
    note: "判斷一段對話什麼時候換了任務。"
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz-zh-tw/"
    note: "看看訂票改用電話之後，還會遇到什麼困難。"
---

旅客想買一張從劍橋出發的火車票，希望 13:15 之後出發。客服介紹了班次。旅客接著說，想在週四去伯明翰新街站，**13:45 之後出發**。

訂票表上應該保留幾個時間條件？

一個。旅客把最早出發時間往後推了半小時。可在[這篇 LREC-COLING 論文](https://aclanthology.org/2024.lrec-main.1269.pdf)的例子裡，模型認認真真地把兩個時間都記了下來。出發欄還留著 13:15，抵達欄裡又多了個 13:45。每個數字都能在原話裡找到，訂票表還是填錯了。

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-explanation/example.png' | relative_url }}" alt="火車訂票範例中，旅客把最早可以出發的時間往後推了。">
  <figcaption><strong>圖 1</strong> · 上面的答案把 13:45 寫進抵達欄。下面的答案把出發欄裡的 13:15 換成了 13:45。旅客從頭到尾都沒指定抵達時間。</figcaption>
</figure>

如果只檢查「有沒有找到原文裡的時間」，這份答案很可能就過關了。**模型找到了兩個時間，卻沒讀懂後一個時間取代了前一個。** 這個差別讓我們想到，可以換個方式請它讀對話。

## 給模型一道更具體的閱讀題

讀這段對話時，我們其實知道每句話在做什麼。旅客先提要求，客服介紹班次，旅客再**修改**要求。「修改」這個動作，決定了舊時間該怎麼處理。

逐句自我解釋的做法是，請語言模型先說明每句話在對話裡起什麼作用，再回答問題。拿訂票來試，可以把提示詞改寫成這樣。

> 每一輪用一句話說明，說話人補充、確認或修改了什麼。然後填寫目前有效的訂票資訊。沒有提到的欄位留空。

客服說的班次，是可以買到哪些票。旅客後來補的時間，是對原來出發條件的更新。分清這兩件事，就有了替換舊值、留空抵達欄的依據。

## 只要多讀一步，都有效嗎？

我們在 MultiWOZ 2.1 上試了幾種做法。直接讓模型作答，整張表都填對的比例是 **35.93%**。提示模型先理解對話，結果是 **36.52%**。讓它先做摘要，升到 **40.98%**。逐句解釋，達到 **44.44%**。這些數字來自正式發表版的表 4。摘要能縮短一段訂票對話，也可能順手把旅客改主意的那個瞬間一起省掉了。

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
<p>第一列檢查完整對話狀態。STARv2 要求預測下一步操作，使用加權 F1。</p>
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
<p>在 MuTual 的回覆選擇任務上，給四個示範略勝一籌。換到 MELD 的情緒辨識，結果反過來了。</p>
</div>
</div>

## 什麼時候多解釋反而吃虧？

有兩個理由值得自己再測一次。第一，在 MuTual 的回覆選擇任務上，Llama 2-70B-Chat 加上逐句解釋之後，準確率從 **56.09% 降到了 45.26%**。第二，我們當時用 ChatGPT 做實驗，直接回答時溫度設為 0，逐句自我解釋時設為 1，讓模型能有更多不同的表達方式。提示詞和取樣設定一起變了，所以不能把全部差距歸功於措辭。

開發訂票助理時，我會優先拿旅客臨時改變主意的對話來試這種提示。也要留意，即使分數提高了，模型在 MultiWOZ 上整張表都填對的比例還是不到一半。真的要開票，最後還得核對一次。

再做一次測試，我會固定解碼設定，只改旅客最後一句話。先說「13:45 之後**出發**」，再試「13:45 之前**抵達**」。前一種情況應該替換舊的出發時間，後一種情況應該保留原有條件，另加一個抵達期限。這點小改動，就能檢驗模型能不能分清楚「修改條件」和「新增條件」。
