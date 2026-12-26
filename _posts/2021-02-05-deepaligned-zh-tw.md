---
layout: post
featured: false
category_key: open-world
category_label: "開放世界 NLP"
title: "DeepAligned 怎麼認出昨天的第 7 組？"
seo_title: "DeepAligned 怎麼認出昨天的第 7 組？"
subtitle: "退款問題昨天分到第 7 組，今天變成第 2 組。用組號教模型，怎麼避免今天又得從頭學？"
card_summary: "退款問題昨天分到第 7 組，今天變成第 2 組。用組號教模型，怎麼避免今天又得從頭學？"
date: 2021-02-05 08:50:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/deepaligned-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "AAAI 2021"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "網格背景上多個彼此相連的幾何群集與金色質心，透過纖細的對齊虛線建立跨群映射"
description: "DeepAligned 在相鄰輪次之間配對分群中心，讓新意圖保留穩定的標籤。CLINC 實驗中，預訓練後採用對齊，分群準確率從 55.80% 升至 86.49%。"
keywords: ["DeepAligned", "深度對齊分群", "新意圖發現", "開放意圖發現", "半監督分群", "匈牙利演算法", "對話系統", "AAAI 2021", "林廷恩"]
tags: ["開放意圖發現", "半監督分群", "對話系統", "AAAI 2021"]
publication: deepaligned
translations:
  - label: "English"
    lang: "en"
    url: "/blog/deepaligned/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/deepaligned/"
  - lang: "zh-Hans"
    url: "/blog/deepaligned-zh/"
  - lang: "zh-Hant"
    url: "/blog/deepaligned-zh-tw/"
  - lang: "x-default"
    url: "/blog/deepaligned/"
faqs:
  - q: "對齊中心會把每組的成員也固定下來嗎？"
    a: "不會。隨著模型改進，單條訊息可以改分到別組。對齊只決定新形成的每組沿用哪個舊編號。"
  - q: "評測時也要對齊，做的是同一件事嗎？"
    a: "兩步都用到了配對演算法。訓練時按距離把本輪中心與上輪中心配對。評測時把組號與真實類別配對，統計分對了多少條。"
related_links:
  - title: "CDAC+"
    url: "/blog/cdac-zh-tw/"
    note: "用一對對例子教會模型怎樣分組。"
  - title: "ADB"
    url: "/blog/adb-zh-tw/"
    note: "判斷現有類別裡有沒有合適的去處。"
---

昨天，模型把「我的退款到哪裡了」和「商家說錢退回來了，我怎麼沒看到」放在同一組，編號 **7**。今天又跑了一次，這兩句話依然在一起，卻成了第 **2** 組。現在第 7 組裡說的都是遺失卡片。

看報表的人換個地方找就行。可如果把組號當作答案來訓練分類器，昨天剛學會的「退款選 7」，今天就成了錯題。

怎麼認出昨天的退款組？我們找到一個比編號可靠的線索。把相似的句子放在相近的位置上，**組號說變就變，整組的中心通常只會移動一小段距離**。DeepAligned 就靠這個位置，把前後兩輪的組號對起來。

## 組號什麼時候變成了答案？

我們手上有少量標過類別的請求，還有一大批沒標過的。先用有標籤的例子教 BERT 看懂哪些差別重要，再用 k-means 把全部句子向量分到不同中心周圍。組號成了臨時的訓練標籤，也叫「偽標籤」。分類器照著這些標籤學一輪，產生新的向量，供下一輪重新分組。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/example.png' | relative_url }}" alt="一小批有標籤的請求，以及一大批混有新舊意圖的無標籤請求。">
  <figcaption><strong>圖 1</strong> · 無標籤的請求裡也有老需求。一看到空白標籤就另開一組，會把原本屬於同一類的請求拆散。</figcaption>
</figure>

麻煩在於，就算分組完全相同，k-means 也可以按任意順序回傳結果。一種解法是每輪都讓最後的分類層從頭學起。代價是它剛掌握的退款和遺失卡片之間的區別，也得重學。

## 把組號換回來

[DeepAligned](https://arxiv.org/pdf/2012.08987) 會保存每一組的中心。下一輪，計算所有新舊中心之間的距離，再找出一種一對一的配對方式，讓距離總和最小。這個配對問題可以交給匈牙利演算法來解。

為什麼要讓**所有組一起配對**？可能有兩個新組都覺得，離自己最近的是昨天的退款組。可編號 7 只能給其中一個。看看雙方還有哪些候選，才能判斷怎樣分配更合適。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/architecture.png' | relative_url }}" alt="訓練過程中，模型將相鄰兩輪的 k-means 中心配對，繼續沿用分類器。">
  <figcaption><strong>圖 2</strong> · 沿著循環看各組中心傳到了哪裡。下一輪拿到一批新編號之後，就靠這些位置找到對應的舊編號。</figcaption>
</figure>

這樣，即使成員稍有變化，今天的退款組也能沿用編號 7。分類器可以接著昨天的進度往下學。

## 對齊能幫多大忙，取決於第一輪學到了什麼

在 CLINC 上，先用已知意圖做預訓練，再把每輪重置改成中心對齊，分群準確率從 **55.80% 升到 86.49%**。跳過預訓練，同一個改動只讓準確率從 **23.02% 升到 28.63%**。最初的分組已經有點道理時，穩定的組號才特別有用。

我們把 75% 的意圖類型設為已知，只給 10% 的訓練樣本加上標籤。主實驗提供了真實組數。論文表 2 和表 3 報告 10 次實驗的平均值，ACC 是把組號對應到真實類別之後算出的準確率。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">訓練過程中，哪一步影響最大？</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="clinc">CLINC</button>
<button type="button" class="w-btn" data-w-tab="banking">BANKING</button>
<button type="button" class="w-btn" data-w-tab="ablation">對齊實驗</button>
<button type="button" class="w-btn" data-w-tab="kpred">估計組數</button>
</div>
</div>
<div class="w-panel active" data-w-panel="clinc">
<div class="table-wrap"><table aria-label="CLINC"><thead><tr><th scope="col">方法</th><th scope="col">NMI</th><th scope="col">ARI</th><th scope="col">ACC</th></tr></thead><tbody>
<tr><th scope="row">CDAC+</th><td>86.65</td><td>54.33</td><td>69.89</td></tr>
<tr><th scope="row">BERT-DTC</th><td>90.54</td><td>65.02</td><td>74.15</td></tr>
<tr class="highlight-row"><th scope="row">DeepAligned</th><td>93.89</td><td>79.75</td><td>86.49</td></tr>
</tbody></table></div>
<p>150 類意圖裡只有 113 類提供標籤，準確率統計全部 150 類。</p>
</div>
<div class="w-panel" data-w-panel="banking">
<div class="table-wrap"><table aria-label="BANKING"><thead><tr><th scope="col">方法</th><th scope="col">NMI</th><th scope="col">ARI</th><th scope="col">ACC</th></tr></thead><tbody>
<tr><th scope="row">CDAC+</th><td>72.25</td><td>40.97</td><td>53.83</td></tr>
<tr><th scope="row">BERT-MCL</th><td>75.68</td><td>47.43</td><td>61.14</td></tr>
<tr class="highlight-row"><th scope="row">DeepAligned</th><td>79.56</td><td>53.64</td><td>64.90</td></tr>
</tbody></table></div>
<p>77 種銀行業務彼此接近，準確率比 BERT-MCL 高 3.76 個百分點。</p>
</div>
<div class="w-panel" data-w-panel="ablation">
<div class="table-wrap"><table aria-label="對齊實驗"><thead><tr><th scope="col">訓練方式 · ACC</th><th scope="col">CLINC</th><th scope="col">BANKING</th></tr></thead><tbody>
<tr><th scope="row">重新初始化</th><td>23.02</td><td>13.67</td></tr>
<tr><th scope="row">中心對齊</th><td>28.63</td><td>15.42</td></tr>
<tr><th scope="row">預訓練後重新初始化</th><td>55.80</td><td>41.32</td></tr>
<tr class="highlight-row"><th scope="row">預訓練後對齊</th><td>86.49</td><td>64.90</td></tr>
</tbody></table></div>
<p>先比較前兩行，再比較後兩行。模型先學過帶標籤的意圖之後，對齊才帶來更大的收益。</p>
</div>
<div class="w-panel" data-w-panel="kpred">
<div class="table-wrap"><table aria-label="估計組數"><thead><tr><th scope="col">已知比例</th><th scope="col">CLINC (150)</th><th scope="col">BANKING (77)</th></tr></thead><tbody>
<tr><th scope="row">25%</th><td>122</td><td>66</td></tr>
<tr><th scope="row">50%</th><td>130</td><td>64</td></tr>
<tr><th scope="row">75%</th><td>129</td><td>67</td></tr>
</tbody></table></div>
<p>這裡列的是估計出來的組數。主實驗計算準確率時，用的是括號裡的真實組數。</p>
</div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/clinc_curve.png' | relative_url }}" alt="CLINC 中已知意圖佔比變化時的分群表現。">
  <figcaption><strong>圖 3</strong> · 橫軸改變的是有多少種意圖能提供標籤。給同一類多標幾句話，是另一個實驗問題。</figcaption>
</figure>

## 如果連要分幾組都不知道呢？

論文表 4 試了一個粗估辦法。先多分一些組，再算算有多少組的規模達到平均值。實驗中，初始組數取真實值的兩倍。已知類別佔 75% 時，CLINC 實際有 **150** 類，估出 **129** 類。BANKING 實際有 **77** 類，估出 **67** 類。

這也點出了對齊的限制。對齊能讓每組沿用原來的編號，可是如果低估了組數，光靠交換編號也變不出新的一組。實際檢查時，我會先看那些數量很少、每次分組卻總是聚在一起的請求。最早一批遇到退款異常的顧客，可能就在裡面。
