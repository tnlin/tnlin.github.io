---
layout: post
featured: false
category_key: open-world
category_label: "開放世界 NLP"
title: "DeepAligned：基於質心對齊分群的對話新意圖發現"
seo_title: "DeepAligned（AAAI 2021）：基於深度對齊分群的新意圖發現"
subtitle: "當對話意圖體系擴展至數十乃至上百個細粒度類別時，成對相似度監督逐漸失焦；而樸素的偽標籤分群每輪重置分類頭，又會丟失歷史學到的語意結構。DeepAligned 透過匈牙利演算法跨輪次對齊 k-means 質心，並以稀疏群集過濾自動估計未知類別數，在 150 類 CLINC 上達到 86.49% 分群準確率。"
card_summary: "以少量已知意圖預訓練 BERT、透過群集規模門檻自動估計未知類別數 K，並運用匈牙利質心對齊穩定跨輪次偽標籤監督，將 CLINC 分群準確率推升至 86.49%（領先 BERT-DTC 12.34 個百分點）。"
date: 2021-02-05 08:50:00 +0800
permalink: /blog/deepaligned-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "AAAI 2021"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/deepaligned/cover.jpg
cover_alt: "網格背景上多個彼此相連的幾何群集與金色質心，透過纖細的對齊虛線建立跨群映射"
description: "AAAI 2021 論文 DeepAligned（Discovering New Intents with Deep Aligned Clustering）研究文章：少量已知意圖預訓練、稀疏群集剪枝估計未知類別數 K，以及基於匈牙利演算法的跨輪次質心對齊自監督分群。"
keywords: ["DeepAligned", "深度對齊分群", "新意圖發現", "開放意圖發現", "半監督分群", "匈牙利演算法", "對話系統", "AAAI 2021", "林廷恩"]
tags: ["開放意圖發現", "半監督分群", "對話系統", "AAAI 2021"]
paper_title: "Discovering New Intents with Deep Aligned Clustering"
paper_url: "https://ojs.aaai.org/index.php/AAAI/article/view/17689/17496"
code_url: "https://github.com/thuiar/TEXTOIR"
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
  - q: "為何基於成對相似度的分群方法在面對大量新意圖時會明顯退化？"
    a: "CDAC+、BERT-MCL 等方法仰賴樣本對「相似／不相似」的弱監督訊號。當無標註語料同時混雜上百個細粒度已知與未知意圖（如 CLINC 的 150 類或 BANKING 的 77 類）時，成對關係變得模糊且容易偏向已標註類別，已知類佔比越低，效能滑落越劇烈。"
  - q: "DeepAligned 如何解決 DeepCluster 偽標籤每輪編號錯亂的問題？"
    a: "k-means 在每個訓練輪次產出的群集編號會隨機置換，迫使 DeepCluster 每輪都得隨機重置分類頭，白白流失先前的學習資訊。DeepAligned 運用匈牙利演算法依歐氏距離匹配相鄰兩輪的分群質心，將當輪偽標籤映射回一致編號空間，使分類器得以持續累積語意表徵，單此一設計便將 CLINC 準確率自 55.80% 推升至 86.49%。"
  - q: "在不知道新意圖數量的情況下，DeepAligned 如何估計分群數 K？"
    a: "以少量已知意圖預訓練 BERT 後，DeepAligned 先以較大的候選群數 K'（例如真實類數的兩倍）執行 k-means，再剔除樣本數低於期望均值 N / K' 的低信心稀疏群集。在 25%、50%、75% 已知類比例下，CLINC 與 BANKING 的估計誤差分別穩定在 13.33%–18.67% 與 12.99%–16.88%。"
  - q: "DeepAligned 相較先前的 SOTA 新意圖發現方法提升幅度如何？"
    a: "於 75% 已知意圖、僅 10% 已知樣本具標註的設定下，DeepAligned 在 CLINC 取得 93.89 NMI / 79.75 ARI / 86.49 ACC（準確率領先 BERT-DTC 12.34 個百分點、領先 CDAC+ 16.60 個百分點），於 BANKING 亦達 79.56 NMI / 53.64 ARI / 64.90 ACC。"
bibtex: |
  @inproceedings{zhang2021discovering,
    title={Discovering New Intents with Deep Aligned Clustering},
    author={Zhang, Hanlei and Xu, Hua and Lin, Ting-En and Lyu, Rui},
    booktitle={Proceedings of the AAAI Conference on Artificial Intelligence},
    year={2021}
  }
related_links:
  - title: "CDAC+（AAAI 2020）"
    url: "/blog/cdac-zh-tw/"
    note: "結合成對約束與 KL 分群精煉的端對端深度新意圖發現框架。"
  - title: "ADB（AAAI 2021）"
    url: "/blog/adb-zh-tw/"
    note: "同期 AAAI 2021 工作：面向開放意圖分類的自適應球形決策邊界。"
  - title: "DeepUnk（ACL 2019）"
    url: "/blog/deepunk-zh-tw/"
    note: "結合大間隔餘弦損失與局部離群因子的深度未知意圖偵測奠基工作。"
---

任務型對話系統一旦上線，使用者的真實需求絕不會停留在初始定義好的意圖清單內。即使系統能將「未知意圖」攔截下來，產品與研發團隊緊接著會面對更棘手的難題：**在海量無標註對話紀錄裡，究竟潛藏著哪些彼此獨立的新意圖類別？**

在我們先前發表的 [CDAC+](/blog/cdac-zh-tw/)（AAAI 2020）中，我們證實少量已知意圖標註能引導深度分群發掘新類別。然而當實際業務由少數粗粒度領域擴張至 **77 個細粒度銀行客服意圖** 或 **150 個多領域語音助理意圖** 時，仰賴樣本對「相似與否」的弱監督訊號會迅速變得模糊；此外，多數方法皆假設真實的意圖總數 $K$ 事前已知。在 **DeepAligned**（AAAI 2021）中，我們以**跨輪次質心對齊的自監督偽標籤**取代易受干擾的成對損失，並提出一套簡潔穩健的未知群數 $K$ 估計機制。

---

## 為何混合無標註語料中的成對監督會失靈

真實對話紀錄不會事先替模型把「已知意圖」與「新意圖」切分乾淨。如圖 1 所示，訓練階段往往僅有極少數已知意圖具備標註（例如僅佔訓練資料的 10%），而絕大部分無標註語料同時混雜了**其餘已知意圖樣本與全新意圖樣本**，測試階段則要求模型對全部 $N + M$ 類意圖進行準確分群。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/example.png' | relative_url }}" alt="新意圖發現任務設定：少量已知意圖具標註，大量無標註資料混雜已知與新意圖">
  <figcaption><strong>圖 1：</strong>開放新意圖發現任務設定。訓練時僅有極少數已知意圖帶有標註，其餘已知與未知意圖皆無標註混雜於語料池中；評測則需在全部 $N + M$ 類意圖上評估分群品質。</figcaption>
</figure>

此設定立刻浮現兩道關鍵瓶頸：

1. **先驗知識遷移與已知類偏誤之間的拉扯。** 若在分群全程持續依賴已標註樣本構造約束或探針集，當已知類別比例偏低時，學得的表徵空間容易偏向已知類，反而擠壓新意圖的分離空間。
2. **如何替無標註資料構造穩定且具體的監督訊號。** DeepCluster（Caron et al., 2018）提供了成對損失之外的切入點：以 k-means 分出的群集編號作為分類偽標籤。但 k-means 每輪生成的群集編號會隨機重排，迫使 DeepCluster **於每輪訓練前隨機重置分類器權重**，把先前累積的判別結構全數丟棄。

---

## 已知意圖預訓練、未知 $K$ 估計與跨輪次質心對齊

DeepAligned 建構於 12 層 `bert-base-uncased` 編碼器之上（凍結除最後一層 Transformer 外的所有參數以兼顧速度與泛化），透過三個環環相扣的步驟同時化解上述瓶頸。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/architecture.png' | relative_url }}" alt="DeepAligned 模型架構：BERT 均值池化、少量標註預訓練、類別數 K 預測、k-means 分群與跨輪次質心對齊">
  <figcaption><strong>圖 2：</strong>DeepAligned 整體架構。先以少量已知意圖預訓練 BERT 特徵，再視需求剔除稀疏群集以估計 $K$，隨後交替執行 k-means 與基於歐氏距離的質心對齊（映射 $G$），無需重置分類器即可維持一致的偽標籤監督。</figcaption>
</figure>

### 意圖表徵提取與先驗預訓練

針對第 $i$ 句輸入語句 $$\boldsymbol{s}_i$$，我們取 BERT 最後一層隱藏狀態的所有 token 向量進行均值池化，再經 `tanh` 全連接層 $h$ 投影為 768 維意圖表徵 $$\boldsymbol{I}_i \in \mathbb{R}^D$$：

$$\boldsymbol{z}_i = \text{mean-pooling}([\text{CLS}, T_1, \dots, T_M]), \qquad \boldsymbol{I}_i = \tanh(W_h \boldsymbol{z}_i + b_h)$$

我們先以少量已知意圖標註樣本透過交叉熵損失預訓練模型，接著**移除監督式分類頭**，僅保留特徵提取器進入後續無監督分群。這個設計既把「意圖該依何種語意維度切分」的先驗注入表徵空間，又避免後續分群被已知類決策邊界束縛。

### 以稀疏群集剔除估計未知意圖數 $K$

當實務場景無法預先得知意圖總數 $K$ 時，我們利用預訓練完成的特徵初始化，先指定一個充裕的候選群數 $$K^{\prime}$$（例如真實類別數的兩倍）執行 k-means。由於預訓練後的語意空間已具清晰結構，真實意圖對應的群集通常緻密飽滿，而冗餘切分出的群集則樣本稀少。因此，直接剔除樣本數小於期望均值 $$t = N / K^{\prime}$$ 的低信心群集，即可算出 $K$ 的估計值：

$$K = \sum_{i=1}^{K^{\prime}} \delta(\lvert S_i \rvert \ge t), \qquad t = \frac{N}{K^{\prime}}$$

其中 $$\delta(\cdot)$$ 為指示函數，$$\lvert S_i \rvert$$ 為第 $i$ 個群集內的樣本數。

### 基於匈牙利演算法的跨輪次質心對齊

進入自監督迭代分群後，每一輪先對全部訓練資料的意圖向量 $$\{\boldsymbol{I}_i\}_{i=1}^N$$ 執行 k-means，求得群集質心矩陣 $$\boldsymbol{C} \in \mathbb{R}^{K \times D}$$ 與分派結果 $$\{y_i\}_{i=1}^N$$：

$$\min_{\boldsymbol{C} \in \mathbb{R}^{K \times D}} \frac{1}{N} \sum_{i=1}^{N} \min_{y_i \in \{1, \dots, K\}} \|\boldsymbol{I}_i - \boldsymbol{C}_{y_i}\|_2^2$$

DeepCluster 忽略了一個核心幾何特性：即便特徵每輪都在更新，**同一語意意圖於相鄰兩輪的群集質心在歐氏空間中仍彼此相近**。DeepAligned 透過**匈牙利演算法**在上一輪質心 $$\boldsymbol{C}^l$$ 與本輪質心 $$\boldsymbol{C}^c$$ 之間求取最小歐氏距離雙射映射 $G$，並將本輪偽標籤還原回一致的編號空間：

$$\boldsymbol{C}^c = G(\boldsymbol{C}^l), \qquad y_i^{\text{align}} = G^{-1}(y_i^c)$$

如此一來，編碼器與偽分類頭 $$\phi(\cdot)$$ 便無需重置，直接以對齊後的偽標籤 $$y_i^{\text{align}}$$ 進行交叉熵自監督訓練：

$$\mathcal{L}_s = -\frac{1}{N} \sum_{i=1}^{N} \log \frac{\exp\big(\phi(\boldsymbol{I}_i)^{y_i^{\text{align}}}\big)}{\sum_{j=1}^{K} \exp\big(\phi(\boldsymbol{I}_i)^{j}\big)}$$

訓練過程中以無監督的**輪廓係數（Silhouette Coefficient）**監控每輪分群品質並挑選最佳模型，推論階段再執行一次 k-means 輸出最終分群結果。

---

## 於 150 類 CLINC 與 77 類 BANKING 的實測表現

我們在兩個具代表性的高難度意圖資料集上進行驗證：**CLINC**（橫跨 10 個領域、共 150 種意圖、22,500 筆查詢；隨機選取 113 個已知 + 37 個新意圖）與 **BANKING**（銀行客服細粒度 77 種意圖、13,083 筆查詢；58 個已知 + 19 個新意圖）。實驗僅保留 10% 訓練樣本作為已知類標註，回報 10 組隨機種子的平均結果，且所有半監督神經基線均統一替換為相同的 BERT 底座以確保公平比較。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">DeepAligned 在 CLINC（150 類）、BANKING（77 類）、消融與 K 估計上的表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="clinc">CLINC（150 類）</button>
      <button class="w-btn" type="button" data-w-tab="banking">BANKING（77 類）</button>
      <button class="w-btn" type="button" data-w-tab="ablation">質心對齊消融</button>
      <button class="w-btn" type="button" data-w-tab="kpred">未知 K 估計</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="clinc">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned</strong> — NMI 93.89 · ARI 79.75</span><strong>86.49 ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — NMI 90.54 · ARI 65.02</span><strong>74.15 ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CDAC+ — NMI 86.65 · ARI 54.33</span><strong>69.89 ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — NMI 87.72 · ARI 59.92</span><strong>69.66 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-KCL — NMI 86.82 · ARI 58.79</span><strong>68.86 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DAC（無監督）/ PCK-means — NMI 78.40 / 68.70</span><strong>55.94 / 54.61 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DCN / KM / DeepCluster（無監督）— NMI 75.66 / 70.89 / 65.58</span><strong>49.29 / 45.06 / 35.70 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:46%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="banking">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned</strong> — NMI 79.56 · ARI 53.64</span><strong>64.90 ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — NMI 75.68 · ARI 47.43</span><strong>61.14 ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-KCL — NMI 75.21 · ARI 46.72</span><strong>60.15 ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — NMI 76.55 · ARI 44.70</span><strong>56.51 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CDAC+ — NMI 72.25 · ARI 40.97</span><strong>53.83 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>DCN / DEC（無監督）— NMI 67.54 / 67.78</span><strong>41.99 / 41.29 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:61%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>PCK-means / KM / DeepCluster — NMI 48.22 / 54.57 / 41.77</span><strong>32.66 / 29.55 / 20.69 ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:42%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ablation">
    <div class="bar-row"><div class="bar-meta"><span><strong>有預訓練 + 質心對齊</strong> — CLINC ARI 79.75 · BANKING ACC 64.90</span><strong>86.49 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>有預訓練 + 每輪重置 — CLINC ARI 45.67 · BANKING ACC 41.32</span><strong>55.80 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val sage" style="width:62%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>無預訓練 + 質心對齊 — CLINC ARI 14.10 · BANKING ACC 15.42</span><strong>28.63 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val" style="width:32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>無預訓練 + 每輪重置 — CLINC ARI 9.63 · BANKING ACC 13.67</span><strong>23.02 CLINC ACC</strong></div><div class="bar-track"><div class="bar-val muted" style="width:26%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="kpred">
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned（25% / 50% / 75% 已知）</strong>— CLINC (K=150, K′=300)：預測 122 / 130 / 129</span><strong>18.7% / 13.3% / 14.0% 誤差</strong></div><div class="bar-track"><div class="bar-val warm" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>DeepAligned（25% / 50% / 75% 已知）</strong>— BANKING (K=77, K′=154)：預測 66 / 64 / 67</span><strong>14.3% / 16.9% / 13.0% 誤差</strong></div><div class="bar-track"><div class="bar-val sage" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-DTC — CLINC 預測 94 / 131 / 195 · BANKING 預測 37 / 71 / 110</span><strong>37.3% / 12.7% / 30.0% CLINC 誤差</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT-MCL — CLINC 預測 38 / 75 / 112 · BANKING 預測 19 / 38 / 58（坍縮至已知類數）</span><strong>75.0% / 50.0% / 25.3% CLINC 誤差</strong></div><div class="bar-track"><div class="bar-val muted" style="width:34%"></div></div></div>
  </div>
</div>

兩項實證現象格外鮮明。其一，**質心對齊帶來決定性增益**：在完全相同的預訓練初始化下，將 DeepCluster 的隨機重置替換為匈牙利質心對齊，CLINC 準確率即由 `55.80%` 躍升至 `86.49%`（`+30.69`），BANKING 亦自 `41.32%` 跳升至 `64.90%`（`+23.58`）。其二，當已知意圖比例自 75% 下調至 25% 時（圖 3），仰賴已知類監督訊號建構分群目標的 BERT-MCL 與 BERT-DTC 效能驟降，而 DeepAligned 於三項指標上始終保持穩健領先。

<figure class="blog-figure">
  <img src="{{ '/images/blog/deepaligned/clinc_curve.png' | relative_url }}" alt="CLINC 資料集上不同已知類比例（25%、50%、75%）對 NMI、ARI 與 ACC 的影響曲線">
  <figcaption><strong>圖 3：</strong>CLINC 資料集上已知意圖比例（25%、50%、75%）的影響。BERT-MCL 與 BERT-DTC 在已知類縮減時顯著下滑，而 DeepAligned 在 NMI、ARI 與 ACC 上均維持穩定領先。</figcaption>
</figure>

---

## 為何簡潔的對齊偽標籤能勝過複雜啟發式

回顧我們自 [CDAC+](/blog/cdac-zh-tw/) 演進至 DeepAligned 的開放世界意圖發現脈絡，三點建模與實務經驗依然極具參考價值：

- **讓已知標註負責「形塑表徵空間」，而非「主導分群目標」。** 預訓練完成後卸除已知類分類頭，能確保即便僅有 25% 意圖已知，新意圖也不致被強行拉回已知類別。
- **維持偽標籤分類器跨輪次的連續性回報驚人。** 匈牙利質心對齊的計算成本極低，卻能將原本劇烈震盪的自監督偽標籤轉化為 `+23` 至 `+30` 個百分點的準確率躍升。
- **過分群搭配密度剪枝是估計未知 $K$ 的穩健解法。** 自 $$K^{\prime} = 2K$$ 起步並剔除低於均值 $$N / K^{\prime}$$ 的稀疏群集，既避開 BERT-DTC 探針集策略的波動，亦不會如 BERT-MCL 般退化為僅數出已知類，在 77 類與 150 類基準上誤差均維持於 `13%–19%` 之間。

完整 AAAI 2021 論文請見 [AAAI Proceedings](https://ojs.aaai.org/index.php/AAAI/article/view/17689/17496)（[arXiv:2012.08987](https://arxiv.org/abs/2012.08987)），開源程式碼已收錄於開放意圖識別工具包 [TEXTOIR](https://github.com/thuiar/TEXTOIR)。
