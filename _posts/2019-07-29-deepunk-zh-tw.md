---
layout: post
featured: false
category_key: open-world
category_label: "開放世界 NLP"
title: "DeepUnk：以大間隔餘弦損失驅動的深度未知意圖偵測"
seo_title: "DeepUnk（ACL 2019）：基於大間隔餘弦損失的深度未知意圖偵測"
subtitle: "標準 Softmax 交叉熵只要求分類器把已知意圖線性分開，留下的鬆散特徵群集極易讓語意相近的未知意圖藏身其中。DeepUnk 引入大間隔餘弦損失（LMCL）在超球面上收緊類內緊緻度、拉大類間角度間隔，再搭配局部離群因子（LOF）偵測未知意圖，於 SNIPS 最高領先 DOC 達 16.2 個 Macro-F1。"
card_summary: "開放世界對話意圖偵測奠基工作：第一階段以大間隔餘弦損失（LMCL）訓練 BiLSTM 提取緊緻判別表徵，第二階段以局部離群因子（LOF）零 OOD 樣本偵測未知意圖，在 SNIPS 50% 已知類上達 84.1 Macro-F1。"
date: 2019-07-29 08:50:00 +0800
permalink: /blog/deepunk-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2019"
read_time: "約 5 分鐘"
math: true
cover: /images/blog/deepunk/cover.jpg
cover_alt: "超球面上由清晰餘弦間隔區隔的彩色扇區緊緻包覆已知意圖樣本點，紅色菱形未知離群點孤立落於扇區縫隙之中"
description: "ACL 2019 論文 DeepUnk（Deep Unknown Intent Detection with Margin Loss）研究文章：以大間隔餘弦損失（LMCL）最佳化 BiLSTM 意圖特徵幾何結構，並結合局部離群因子（LOF）實現免 OOD 樣本的未知意圖偵測。"
keywords: ["DeepUnk", "未知意圖偵測", "大間隔餘弦損失", "LMCL", "局部離群因子", "開放世界分類", "對話系統", "ACL 2019", "林廷恩"]
tags: ["未知意圖偵測", "間隔損失", "對話系統", "ACL 2019"]
paper_title: "Deep Unknown Intent Detection with Margin Loss"
paper_url: "https://aclanthology.org/P19-1548.pdf"
code_url: "https://github.com/thuiar/DeepUnkID"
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
  - q: "為何標準 Softmax 交叉熵難以勝任未知意圖偵測？"
    a: "Softmax 僅在意已知訓練樣本是否落在正確分類超平面的一側，並不約束同類樣本於特徵空間內緊密聚攏、或拉大異類間距。結果語意相近的未知意圖極易混入鬆散的已知類區域之中。"
  - q: "DeepUnk 如何透過大間隔餘弦損失（LMCL）重塑意圖特徵空間？"
    a: "DeepUnk 對 BiLSTM 句向量與分類器權重同步進行 L2 正規化，投影至超球面後於真實類別的餘弦相似度上減去固定角度間隔（m = 0.35，縮放因子 s = 30），迫使模型同時最小化類內變異數、最大化類間變異數，於類間留出低密度空隙。"
  - q: "訓練階段完全沒有未知意圖樣本，DeepUnk 測試時如何拒識？"
    a: "僅用已知意圖搭配 LMCL 訓練出 128 維 BiLSTM 特徵提取器後，DeepUnk 將深層句向量輸入基於密度的局部離群因子（LOF）。若測試查詢的局部可達密度顯著低於其 k 個已知近鄰，便判定為未知意圖。"
  - q: "相較 Softmax 與 DOC，DeepUnk 帶來多大幅度的提升？"
    a: "在 SNIPS 的 25% / 50% / 75% 已知類設定下，DeepUnk——即 LOF (LMCL)——分別取得 79.2 / 84.1 / 78.8 的未知意圖 Macro-F1，領先 DOC 達 +6.7 / +16.2 / +14.9 個百分點，亦較 LOF (Softmax) 高出 +3.2 / +14.7 / +13.0 個百分點；於單領域不均衡的 ATIS 上同樣全面領先（69.6 / 63.4 / 39.6）。"
bibtex: |
  @inproceedings{lin2019deepunk,
    title={Deep Unknown Intent Detection with Margin Loss},
    author={Lin, Ting-En and Xu, Hua},
    booktitle={Proceedings of the 57th Annual Meeting of the Association for Computational Linguistics (ACL)},
    pages={5491--5496},
    year={2019},
    url={https://aclanthology.org/P19-1548/}
  }
related_links:
  - title: "SMDN（KBS 2019）"
    url: "/blog/smdn-zh-tw/"
    note: "免改構後處理方案：融合 SofterMax 溫度校準與 LOF。"
  - title: "ADB（AAAI 2021）"
    url: "/blog/adb-zh-tw/"
    note: "基於 BERT 特徵空間的自適應球形決策邊界。"
  - title: "CDAC+（AAAI 2020）"
    url: "/blog/cdac-zh-tw/"
    note: "由未知意圖攔截邁向端對端新意圖分群發現。"
---

任務型對話系統總是在封閉的已知意圖清單上訓練，上線後卻得面對開放世界裡層出不窮的新需求。在訓練階段**完全拿不到未知意圖樣本**的前提下精準辨識這些陌生表達，既是防止系統誤動作的安全閥，也是發掘新產品需求的雷達。

將未知意圖偵測形式化為 $(m+1)$ 類**開放世界分類**問題——正確辨識 $m$ 個已知意圖，同時把與所有已知類皆格格不入的查詢歸入第 $(m+1)$ 類「未知意圖」——避開了蒐集 OOD 樣本與離散文字對抗生成的難題。既有代表方法 **DOC** 將輸出層改為 1-vs-rest Sigmoid 並收緊統計機率門檻，但在未知意圖與已知意圖語意相近時仍顯吃力。在 **DeepUnk**（ACL 2019）中，我們指出背後的幾何根源：**標準 Softmax 損失從未要求學得的特徵「類內緊緻、類間疏離」。** 將損失函數替換為**大間隔餘弦損失（LMCL）**並銜接**局部離群因子（LOF）**，特徵空間本身的幾何結構即能化作敏銳的未知意圖偵測器。

---

## 以大間隔餘弦損失雕琢緊緻的角度群集

DeepUnk 採取簡潔的兩階段設計（圖 1）：先單靠已知意圖學出高判別力的深層句向量，再於測試階段依據局部密度完成未知意圖偵測。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/architecture.png' | relative_url }}" alt="DeepUnk 兩階段架構：第一階段以大間隔餘弦損失訓練 BiLSTM 提取深層特徵，第二階段以 LOF 偵測未知意圖">
  <figcaption><strong>圖 1：</strong>DeepUnk 兩階段架構。第一階段以 GloVe 初始化的 BiLSTM 編碼輸入語句（如 <em>"Play music from 1950"</em>），在大間隔餘弦損失（LMCL）監督下學習判別特徵；測試階段將深層向量輸入局部離群因子（LOF）辨識未知意圖。</figcaption>
</figure>

### 第一階段：結合 LMCL 的 BiLSTM 意圖特徵提取

給定長度為 $\ell$、詞向量序列為 $$v_{1:\ell}$$ 的使用者語句，我們以輸出維度 128 的雙向 LSTM 串接前向末態與後向首態作為整句語意表徵 $x$：

$$\overrightarrow{x_t} = \text{LSTM}(v_t, \overrightarrow{c_{t-1}}), \qquad \overleftarrow{x_t} = \text{LSTM}(v_t, \overleftarrow{c_{t+1}}), \qquad x = [\overrightarrow{x_\ell}; \overleftarrow{x_1}]$$

在標準 Softmax 交叉熵下，只要各已知類線性可分——尤其在跨領域資料集上——梯度便迅速衰減，同類樣本依舊鬆散散佈。借鏡人臉辨識領域的角度間隔思想，我們將 Softmax 替換為**大間隔餘弦損失（LMCL）**（Wang et al., 2018），對特徵與權重向量同步做 L2 正規化，並在真實類別的餘弦相似度上減去固定角度間隔 $m$：

$$\mathcal{L}_{\text{LMC}} = \frac{1}{N} \sum_{i} -\log \frac{e^{s \cdot (\cos(\theta_{y_i, i}) - m)}}{e^{s \cdot (\cos(\theta_{y_i, i}) - m)} + \sum_{j \neq y_i} e^{s \cdot \cos(\theta_{j, i})}}$$

$$\cos(\theta_{j, i}) = W_j^T x_i, \qquad W = \frac{W^{\ast}}{\|W^{\ast}\|_2}, \qquad x = \frac{x^{\ast}}{\|x^{\ast}\|_2}$$

其中縮放因子 $s = 30$，餘弦間隔 $m = 0.35$。即便訓練樣本早已全部分對，間隔項 $m$ 仍持續將同類樣本往質心拉緊、將異類樣本在超球面上推開，藉此同步**最小化類內變異數**並**最大化類間變異數**。

### 第二階段：基於局部密度的 LOF 未知偵測

當已知意圖被壓緊為緻密群團後，語意偏離的未知語句自然浮現於低密度縫隙中。第二階段直接將句向量 $x$ 輸入**局部離群因子（LOF）**（Breunig et al., 2000），比較樣本 $A$ 的局部可達密度 $$\text{lrd}_k(A)$$ 與其 $k$ 近鄰集合 $$N_k(A)$$ 的相對比值：

$$\text{LOF}_k(A) = \frac{\sum_{B \in N_k(A)} \frac{\text{lrd}_k(B)}{\text{lrd}_k(A)}}{|N_k(A)|}, \qquad \text{lrd}_k(A) = \frac{|N_k(A)|}{\sum_{B \in N_k(A)} \text{reachdist}_k(A, B)}$$

其中 $$\text{reachdist}_k(A, B) = \max\{\text{k-dist}(B), d(A, B)\}$$。只要某句輸入的局部密度顯著低於周邊已知近鄰（$$\text{LOF}_k(A) \gg 1$$），便會被精準標記為未知意圖。

---

## 於 SNIPS 與 ATIS 的實測結果

我們在兩個經典對話意圖基準上驗證 DeepUnk：**SNIPS**（7 類均衡跨領域語音助理意圖，13,084 訓練 / 700 驗證 / 700 測試）與 **ATIS**（18 類高度不均衡單領域航班預訂意圖，4,978 訓練 / 500 驗證 / 893 測試）。每次實驗採加權無放回抽樣保留 25%、50% 或 75% 類別作為已知意圖，其餘類別僅於測試集出現，回報 10 次實驗的未知意圖 Macro-F1 均值。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">SNIPS 與 ATIS 在 25%、50%、75% 已知意圖下的未知意圖 Macro-F1 對比</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="snips">SNIPS（多領域均衡）</button>
      <button class="w-btn" type="button" data-w-tab="atis">ATIS（單領域不均衡）</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="snips">
    <div class="bar-row"><div class="bar-meta"><span><strong>LOF (LMCL) [DeepUnk]</strong> — 25% <strong>79.2</strong> · 50% <strong>84.1</strong> · 75% <strong>78.8</strong></span><strong>80.7 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LOF (Softmax) [消融對比] — 25% 76.0 · 50% 69.4 · 75% 65.8</span><strong>70.4 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Sigmoid）— 25% 72.5 · 50% 67.9 · 75% 63.9</span><strong>68.1 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Softmax）— 25% 72.8 · 50% 65.7 · 75% 61.8</span><strong>66.8 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MSP (t=0.5) — 25% 0.0 · 50% 6.2 · 75% 8.3</span><strong>4.8 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:8%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="atis">
    <div class="bar-row"><div class="bar-meta"><span><strong>LOF (LMCL) [DeepUnk]</strong> — 25% <strong>69.6</strong> · 50% <strong>63.4</strong> · 75% <strong>39.6</strong></span><strong>57.5 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LOF (Softmax) [消融對比] — 25% 67.3 · 50% 61.8 · 75% 38.9</span><strong>56.0 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Softmax）— 25% 63.6 · 50% 63.3 · 75% 38.7</span><strong>55.2 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DOC（Sigmoid）— 25% 61.6 · 50% 62.8 · 75% 37.7</span><strong>54.0 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MSP (t=0.5) — 25% 8.1 · 50% 15.3 · 75% 17.2</span><strong>13.5 均 Macro-F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:23%"></div></div></div>
  </div>
</div>

`LOF (Softmax)` 與 `LOF (LMCL)` 的直接對照將大間隔損失的威力展現得一清二楚：於 **SNIPS** 上，僅將 Softmax 換成 LMCL 便使 50% 設定由 `69.4` 跳升至 `84.1`（`+14.7`），75% 設定由 `65.8` 跳升至 `78.8`（`+13.0`），三組比例全面領先 `DOC` 達 `+6.7`、`+16.2` 與 `+14.9` 個百分點。圖 2 的 t-SNE 投影給出了最直觀的幾何解釋：Softmax 下的灰色未知樣本不斷滲入已知類邊緣，而 LMCL 將四個已知類塑成緻密孤島，使未知樣本清楚暴露於低密度縫隙中。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepunk/tsne.png' | relative_url }}" alt="SNIPS 50% 已知類下 Softmax 與 LMCL 學得的 BiLSTM 意圖特徵 t-SNE 對比">
  <figcaption><strong>圖 2：</strong>SNIPS（50% 已知類）特徵的 t-SNE 投影。相較左側 Softmax，右側 LMCL 顯著收緊類內緊緻度並拉開類間距離，讓灰色 <em>Unknown</em> 樣本清楚孤立於低密度縫隙，大幅強化 LOF 檢出能力。</figcaption>
</figure>

在單領域的 **ATIS** 上，隨著已知意圖比例提高，所有方法均顯著滑落（DeepUnk 由 `69.6` 降至 `39.6`），原因是同屬航班領域的意圖（例如 `flight` 與 `flight_no`）語意高度重疊；即便如此，`LOF (LMCL)` 仍在全部三組比例下維持最高表現。

---

## 一篇短文開啟的開放世界對話研究脈絡

回望這篇精煉的 ACL 2019 短文，它為後續一整條開放世界 NLP 研究脈絡奠定了清晰的幾何直覺：

- **表徵幾何是未知意圖偵測的半壁江山。** 當已知類橫跨不同領域（如 SNIPS）時，標準 Softmax 容易提早收斂於粗糙邊界；引入餘弦間隔（`m = 0.35`）強迫壓縮類內變異數後，密度偵測器的上限立即被大幅抬升（`+14.7` F1）。
- **單領域細粒度語意重疊仍是最棘手的難關。** ATIS 在 75% 已知類上的大幅衰減提醒我們，後續需要更強大的預訓練語言底座與顯式可學習的類別邊界。
- **從偵測到邊界，再邁向新意圖發現。** DeepUnk 留下的每一個開放問題，都直接推動了我們接下來的四篇研究：免改構後處理的 [SMDN](/blog/smdn-zh-tw/)、於 BERT 空間學習自適應球形邊界的 [ADB](/blog/adb-zh-tw/)，以及進一步把未知查詢分群發掘為新意圖的 [CDAC+](/blog/cdac-zh-tw/) 與 [DeepAligned](/blog/deepaligned-zh-tw/)。

完整 ACL 2019 論文請見 [ACL Anthology](https://aclanthology.org/P19-1548.pdf)（[arXiv:1906.00434](https://arxiv.org/abs/1906.00434)），程式碼開源於 [github.com/thuiar/DeepUnkID](https://github.com/thuiar/DeepUnkID)。
