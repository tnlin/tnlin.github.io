---
layout: post
featured: false
title: "訓練到一半，標籤對調了。DeepAligned 怎麼認出原本的分組？"
seo_title: "訓練到一半，標籤對調了。DeepAligned 怎麼認出原本的分組？"
date: 2021-02-05 08:50:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/deepaligned-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "AAAI 2021"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "網格背景上多個彼此相連的幾何群集與金色質心，透過纖細的對齊虛線建立跨群映射"
description: "「餐點還沒送到」和「餐點少了一份」需要不同的處理。DeepAligned 在重新分組時配對前後兩輪的中心，讓同一類請求沿用原本的標籤。"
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
  - q: "評測時，演算法又在配對什麼？"
    a: "兩步都用到了配對演算法。訓練時按距離把本輪中心與上輪中心配對。評測時把組號與真實類別配對，統計分對了多少條。"
related_links:
  - title: "CDAC+"
    url: "/blog/cdac-zh-tw/"
    note: "查退款和查包裹的問法很像，模型怎麼把它們分開？"
  - title: "ADB"
    url: "/blog/adb-zh-tw/"
    note: "銀行助理什麼時候該把問題轉給真人客服？"
---

「餐點怎麼還沒送到？」和「餐點送到了，少了一碗湯」得分開處理。第一位顧客想查外送進度，第二位需要處理漏送的問題。

即使沒人替這兩種情況命名，模型也可能把幾百則訊息分成兩組。訓練時，我們用臨時標籤當作每則訊息的答案。問題出在同一批訊息分了兩次。

- **第一輪**，A 組在等外送，B 組收到了餐點卻少了東西。
- **第二輪**，A 組收到的餐點少了東西，B 組在等外送。

**兩次都分對了，只是標籤對調了。** 分類器剛學會看到「餐點怎麼還沒送到」就選 A，下一輪照樣選 A，卻成了錯題。

## 同一批訊息，為什麼要反覆分組？

一開始，只有少量訊息經過人工標註。語言模型 BERT 先從中學習，把處理方式相近的訊息放到相近的位置。再用 k-means 演算法圍繞幾個中心給所有訊息分組。每組都會得到一個臨時標籤，也叫「偽標籤」。模型學過這一輪的標籤後，對訊息的理解可能更準了，於是我們讓它再分一次。

<figure class="blog-figure">
  <img width="2607" height="1611" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/example.webp' | relative_url }}" alt="一小批有標籤的請求，以及一大批混有新舊意圖的無標籤請求。">
  <figcaption><strong>圖 1</strong> · 無標籤的請求裡也有老需求。一看到空白標籤就另開一組，會把原本屬於同一類的請求拆散。</figcaption>
</figure>

k-means 回傳各組的順序沒有固定規則。一種辦法是每輪都把分類器最後一層清空，讓它重新學習這次的標籤。代價是這一層剛學會的「還沒送到」和「送到了但少東西」之間的差別，也得重新學。

## 標籤換了，怎麼認出原來的那一組？

[DeepAligned](https://arxiv.org/pdf/2012.08987) 會記下每組訊息的平均位置，也就是組中心。如果新 B 組的中心靠近舊 A 組的中心，就有理由認為它們都在問餐點什麼時候送到。這樣一來，新 B 組就可以沿用原本的標籤 A。

有時，兩個新組都離同一個舊組最近。為了避免它們拿到相同的標籤，我們把所有新舊中心一起配對，用匈牙利演算法找出距離總和最小的一對一配法。

<figure class="blog-figure">
  <img width="2612" height="1393" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/architecture.webp' | relative_url }}" alt="訓練過程中，模型將相鄰兩輪的 k-means 中心配對，繼續沿用分類器。">
  <figcaption><strong>圖 2</strong> · 上一輪的中心給新組提供了參照。即使 k-means 改變了分組順序，分類器也能保留已經學到的規律。</figcaption>
</figure>

這樣，「餐點怎麼還沒送到？」兩輪都對應 A。模型仍然可以把之前分錯的訊息移到別組。

## 先學過人工標註的例子，對齊標籤更有用

在 CLINC 上，先用人工標註的例子訓練模型，再把每輪重設分類層改成配對組中心，分對的比例從 **55.80% 升到 86.49%**。跳過最初這一步訓練，同樣的改動只讓準確率從 **23.02% 升到 28.63%**。最初分組已經有一定依據時，保持標籤穩定才特別有用。

我們把 75% 的意圖類型設為已知，只給 10% 的訓練樣本加上標籤。主實驗提供了真實組數。論文表 2 和表 3 報告 10 次實驗的平均值，ACC 是把組號對應到真實類別之後算出的準確率。

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">分群準確率、中心對齊與組數估計</div>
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
<p>在 77 種彼此相近的銀行業務中，DeepAligned 的準確率比 BERT-MCL 高 3.76 個百分點。</p>
</div>
<div class="w-panel" data-w-panel="ablation">
<div class="table-wrap"><table aria-label="對齊實驗"><thead><tr><th scope="col">訓練方式 · ACC</th><th scope="col">CLINC</th><th scope="col">BANKING</th></tr></thead><tbody>
<tr><th scope="row">重新初始化</th><td>23.02</td><td>13.67</td></tr>
<tr><th scope="row">中心對齊</th><td>28.63</td><td>15.42</td></tr>
<tr><th scope="row">預訓練後重新初始化</th><td>55.80</td><td>41.32</td></tr>
<tr class="highlight-row"><th scope="row">預訓練後對齊</th><td>86.49</td><td>64.90</td></tr>
</tbody></table></div>
<p>在 BANKING 上，沒有預訓練時，對齊讓準確率提高 1.75 個百分點。加上預訓練後，對齊帶來的提升達到 23.58 個百分點。</p>
</div>
<div class="w-panel" data-w-panel="kpred">
<div class="table-wrap"><table aria-label="估計組數"><thead><tr><th scope="col">已知比例</th><th scope="col">CLINC (150)</th><th scope="col">BANKING (77)</th></tr></thead><tbody>
<tr><th scope="row">25%</th><td>122</td><td>66</td></tr>
<tr><th scope="row">50%</th><td>130</td><td>64</td></tr>
<tr><th scope="row">75%</th><td>129</td><td>67</td></tr>
</tbody></table></div>
<p>括號裡是真實組數。無論已知類別占 25%、50% 還是 75%，兩個資料集的組數都被低估了。</p>
</div>
</div>

<figure class="blog-figure">
  <img width="4958" height="908" loading="lazy" decoding="async" src="{{ '/images/blog/deepaligned/clinc_curve.webp' | relative_url }}" alt="CLINC 中已知意圖佔比變化時的分群表現。">
  <figcaption><strong>圖 3</strong> · 隨著已知意圖占比提高，標註樣本涵蓋的意圖種類也越來越多。</figcaption>
</figure>

## 組數能不能也讓模型來估？

論文表 4 試了一個粗估辦法。先多分一些組，再算算有多少組的規模達到平均值。實驗中，初始組數取真實值的兩倍。已知類別佔 75% 時，CLINC 實際有 **150** 類，估出 **129** 類。BANKING 實際有 **77** 類，估出 **67** 類。

如果外送系統一開始只分了一組，再怎麼換標籤，也分不開「還沒送到」和「送到了但少東西」。實際檢查時，我會留意反覆出現的小組。就算只有幾位顧客都說少了湯，也值得另外查一查。
