---
layout: post
featured: false
title: "請助理把歌加進歌單，怎麼變成播放歌單？"
seo_title: "請助理把歌加進歌單，怎麼變成播放歌單？"
date: 2019-07-29 08:50:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/deepunk-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2019"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/deepunk/cover.jpg
cover_alt: "超球面上由清晰餘弦間隔區隔的彩色扇區緊緻包覆已知意圖樣本點，紅色菱形未知離群點孤立落於扇區縫隙之中"
description: "音樂助理可以播放歌單，卻不能編輯歌單。DeepUnk 從已有指令學習不同說法之間的相似程度，辨識訓練時沒見過的新請求。"
keywords: ["DeepUnk", "未知意圖偵測", "大間隔餘弦損失", "LMCL", "局部離群因子", "開放世界分類", "對話系統", "ACL 2019", "林廷恩"]
tags: ["未知意圖偵測", "間隔損失", "對話系統", "ACL 2019"]
publication: deepunk
translations:
  - label: "English"
    lang: "en"
    url: "/blog/deepunk/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/deepunk-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/deepunk-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/deepunk/"
  - lang: "zh-Hans"
    url: "/blog/deepunk-zh/"
  - lang: "zh-Hant"
    url: "/blog/deepunk-zh-tw/"
  - lang: "x-default"
    url: "/blog/deepunk/"
faqs:
  - q: "怎樣才算未知意圖？"
    a: "意圖指使用者想辦的事。只學過播放音樂的助理，哪怕認得每個詞，「添加歌曲」對它來說仍是未知意圖。"
  - q: "為什麼要比較局部密度？"
    a: "有的請求有很多種說法，有的請求措辭幾乎一樣。同樣的距離，在前一組裡很常見，換到後一組就可能顯得很遠。"
related_links:
  - title: "SMDN"
    url: "/blog/smdn-zh-tw/"
    note: "把更改班機的請求當成查航班，怎麼在回覆前發現錯誤？"
  - title: "ADB"
    url: "/blog/adb-zh-tw/"
    note: "銀行助理如何為不同業務分別劃定範圍。"
  - title: "CDAC+"
    url: "/blog/cdac-zh-tw/"
    note: "沒說「退款」兩個字，模型也能認出在等退款的人嗎？"
---

你正在聽歌，覺得這首很適合跑步時聽。

> 「把這首歌加進跑步歌單。」

結果，剛才那首歌停了，跑步歌單開始播放。

假設這款助理會找歌、播歌，還不能編輯歌單。它的分類器得從現有功能裡挑一個，最像的就是**「播放跑步歌單」**。這也正是它做錯的地方。

DeepUnk 在播放前多做一道判斷。這句話跟平常點歌的各種說法有多像？就算從沒人教過模型怎麼編輯歌單，我們也能從現有的點歌指令學到這一點。

## 先認出點歌的不同說法

「來首歌」和「放點音樂」說的是同一件事。在[這篇 ACL 論文](https://aclanthology.org/P19-1548.pdf)裡，我們讓模型把每句話變成一個點。模型用雙向 LSTM 從前往後、從後往前各讀一遍，儘量把表達同一需求的句子放得靠近一些。

<figure class="blog-figure">
  <img width="2541" height="1173" loading="lazy" decoding="async" src="{{ '/images/blog/deepunk/architecture.webp' | relative_url }}" alt="雙向 LSTM 對音樂請求編碼，偵測器再比較附近的樣本。">
  <figcaption><strong>圖 1</strong> · 訓練時，模型只接觸已知意圖。測試時，偵測器用句子向量找到新請求在訓練樣本中的相對位置。</figcaption>
</figure>

普通分類器裡，正確操作只領先一點也能排第一。為了讓不同操作更容易區分，訓練時我們把正確操作的相似度分數扣掉 **0.35**。要繼續排在第一，模型就得讓句子更接近正確的操作，或者拉開它和其他操作的距離。

這裡用餘弦相似度評分，只比較句子向量和操作向量的方向，不受向量長短的影響。這種訓練方法叫大間隔餘弦損失（LMCL）。

## 最像的那一句，也可能離得太遠

假設「播放跑步歌單」「我想聽跑步歌單」這些指令都聚得很緊。「把這首歌加進跑步歌單」雖然也落在附近，跟它們的距離卻比它們彼此之間的距離大得多。

局部離群因子（LOF）衡量的就是這個落差。它把新請求周圍的樣本密度與每個近鄰周圍的樣本密度做比較。落差大到一定程度，助理就有理由先不執行指令。

<figure class="blog-figure">
  <img width="2434" height="927" loading="lazy" decoding="async" src="{{ '/images/blog/deepunk/tsne.webp' | relative_url }}" alt="SNIPS 的句子分布，左側用普通分類損失，右側加入餘弦間隔。">
  <figcaption><strong>圖 2</strong> · 右圖加入餘弦間隔後，同一意圖的請求聚得更緊，各組之間也有了更明顯的空隙。實際偵測在原始向量空間裡完成，二維投影只用來輔助觀察。</figcaption>
</figure>

## 如果大家問的都是航班呢？

實驗中，我們把一部分意圖連同它們的例句從訓練集和驗證集裡全部拿走，測試時再放回來。SNIPS 有 7 種意圖，橫跨多個領域。ATIS 有 18 種，問的全是搭飛機的事。下表來自論文表 2，取 10 次實驗的平均值。F1 同時考慮找出了多少陌生請求，以及誤攔了多少熟悉請求。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">已知意圖比例與未知意圖 F1</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="snips">SNIPS</button>
<button type="button" class="w-btn" data-w-tab="atis">ATIS</button>
</div>
</div>
<div class="w-panel active" data-w-panel="snips">
<div class="table-wrap"><table aria-label="SNIPS"><thead><tr><th scope="col">偵測方法</th><th scope="col">25%</th><th scope="col">50%</th><th scope="col">75%</th></tr></thead><tbody>
<tr><th scope="row">DOC</th><td>72.5</td><td>67.9</td><td>63.9</td></tr>
<tr><th scope="row">LOF + Softmax</th><td>76.0</td><td>69.4</td><td>65.8</td></tr>
<tr class="highlight-row"><th scope="row">LOF + LMCL</th><td>79.2</td><td>84.1</td><td>78.8</td></tr>
</tbody></table></div>
<p>已知意圖占一半時，保持 LOF 偵測器不變，改用大間隔損失讓 F1 從 69.4 提高到 84.1。</p>
</div>
<div class="w-panel" data-w-panel="atis">
<div class="table-wrap"><table aria-label="ATIS"><thead><tr><th scope="col">偵測方法</th><th scope="col">25%</th><th scope="col">50%</th><th scope="col">75%</th></tr></thead><tbody>
<tr><th scope="row">DOC</th><td>61.6</td><td>62.8</td><td>37.7</td></tr>
<tr><th scope="row">LOF + Softmax</th><td>67.3</td><td>61.8</td><td>38.9</td></tr>
<tr class="highlight-row"><th scope="row">LOF + LMCL</th><td>69.6</td><td>63.4</td><td>39.6</td></tr>
</tbody></table></div>
<p>已知意圖占 75% 時，兩種 LOF 方法都不到 40 分，加入間隔只多了 0.7 分。</p>
</div>
</div>

已知意圖占一半時，加入間隔讓 SNIPS 提高了 **14.7 分**，ATIS 只提高了 **1.6 分**。一個可能的原因是，「今晚有哪些航班？」和「今晚那趟航班的編號是多少？」用詞很接近。兩種問題要是落在同一個位置，查密度也分不開它們。

測試音樂助理時，我會拿同一份歌單試兩次。「播放跑步歌單」應該開始播放。「把這首歌加進跑步歌單」則應該讓正在聽的歌繼續播。DeepUnk 能標出可能超出能力範圍的請求。接下來是追問使用者，還是說明暫時不能編輯歌單，要由應用程式決定。
