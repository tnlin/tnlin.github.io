---
layout: post
featured: false
title: "DeepUnk 如何從熟悉的詞裡辨認陌生的請求？"
seo_title: "DeepUnk 如何從熟悉的詞裡辨認陌生的請求？"
date: 2019-07-29 08:50:00 +0800
last_modified_at: 2026-12-26 12:10:40 +0800
permalink: /blog/deepunk-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2019"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/deepunk/cover.jpg
cover_alt: "超球面上由清晰餘弦間隔區隔的彩色扇區緊緻包覆已知意圖樣本點，紅色菱形未知離群點孤立落於扇區縫隙之中"
description: "DeepUnk 用大間隔餘弦損失和局部離群因子偵測未知意圖。在 SNIPS 一半意圖已知的設定下，只換訓練目標，F1 從 69.4 升至 84.1。"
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
    a: "意圖指使用者想完成的操作。只要助理的功能列表裡沒有「加入歌單」，就算每個詞都認識，這個意圖也屬於未知類。"
  - q: "為什麼要比較局部密度？"
    a: "同樣相隔兩個單位，在一個類別裡很常見，換個類別可能就遠得離譜。LOF 會參照附近訓練樣本之間的距離來判斷。"
related_links:
  - title: "SMDN"
    url: "/blog/smdn-zh-tw/"
    note: "分類器訓練完成後，如何用信心分數和隱藏向量辨識陌生請求。"
  - title: "ADB"
    url: "/blog/adb-zh-tw/"
    note: "如何為不同意圖找出合適的半徑，辨識落在範圍之外的請求。"
  - title: "CDAC+"
    url: "/blog/cdac-zh-tw/"
    note: "少量標註如何幫助模型從陌生請求裡發現新類別。"
---

「回家路上播這首歌吧。」音樂助理照做了。換幾個字試試。

> 「把這首歌加進我回家路上聽的歌單。」

假設這款助理會播歌，還不會編輯歌單。兩句話裡都有「回家」和「這首歌」。但如果第二次也直接響起音樂，使用者多半會伸手去按下暫停。

分類器只能從已有的操作裡選一個。就算沒有一項合適，分給它們的機率加起來也得是 100%，「播放」很可能拿到高分。**訓練時從沒見過「加入歌單」，怎麼讓模型認出這個陌生操作？**

DeepUnk 先從熟悉的請求著手。如果幾十種點歌的說法都聚在一起，偏偏「加入歌單」跟它們有一段距離，助理就有理由先別急著播歌。

## 既然答對了，為什麼還要扣分？

在[這篇 ACL 論文](https://aclanthology.org/P19-1548.pdf)裡，我們先用雙向 LSTM 從前往後、從後往前各讀一次，把每句話變成空間裡的一個點。我們希望「播這首歌」和「來點音樂」這類表達能靠得足夠近，讓不同意圖之間留出空隙。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/architecture.png' | relative_url }}" alt="雙向 LSTM 對音樂請求編碼，偵測器再比較附近的樣本。">
  <figcaption><strong>圖 1</strong> · 訓練時，模型只接觸已知意圖。測試時，偵測器用句子向量找到新請求在訓練樣本中的相對位置。</figcaption>
</figure>

我們用餘弦相似度比較句子向量和各個操作向量的方向。假設正確操作得了 0.80，第二名是 0.70，本來已經選對了。訓練時，我們故意給正確答案扣 **0.35** 分。只剩 0.45，它就輸給第二名了。想再贏回來，模型就得讓句子向量更接近正確操作的方向，或是離競爭對手更遠。

這就是大間隔餘弦損失（LMCL）。比較之前先把向量長度統一，模型沒法靠把向量拉長來彌補差距。

## 離得近，也可能是離群點

新請求進來後，局部離群因子（LOF）會比較新請求周圍的樣本密度，以及每個近鄰周圍的樣本密度。

「加入歌單」看起來和最近的播放請求滿像的，可是那群播放請求彼此之間還要近得多。這個落差越大，助理就越有理由先別急著播歌。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/tsne.png' | relative_url }}" alt="SNIPS 的句子分布，左側用普通分類損失，右側加入餘弦間隔。">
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

已知意圖占一半時，加入間隔給 SNIPS 帶來 **14.7 分**的提升，在 ATIS 上只多了 **1.6 分**。一個可能的原因是，「今晚有哪些航班」和「今晚那趟航班的編號是多少」用詞太接近了。如果句子向量沒能保留這個差別，後面查密度也很難補救。

測試音樂助理時，我會先把「編輯歌單」這個功能藏起來，再試「播放通勤歌單」和「把這首歌加進通勤歌單」。前一句該照做，後一句該停一下。**想知道助理能不能認出陌生的要求，最值得試的往往是聽起來特別熟悉的句子。**
