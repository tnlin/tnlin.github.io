---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "UniMSE：統一多模態情感分析與對話情緒識別的知識共享框架"
seo_title: "UniMSE（EMNLP 2022）：統一多模態情感分析與對話情緒識別的知識共享框架"
subtitle: "情感與情緒在語言、聲學與面部線索上深度同源，但 MSA 與 ERC 長期各自建模。UniMSE 從特徵、通用標籤、T5 預訓練模態融合與跨模態對比學習全面統一兩大任務，在 MOSI、MOSEI、MELD 與 IEMOCAP 全部指標刷新 SOTA。"
card_summary: "透過 SimCSE 補全的通用標籤（UL）、嵌入 T5 的預訓練模態融合層（PMF）與跨模態對比學習（CL），首次以生成式框架統一 MSA 與 ERC，於四大基準全指標登頂。"
date: 2022-12-08 08:50:00 +0800
permalink: /blog/unimse-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "EMNLP 2022"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/unimse/cover.jpg
cover_alt: "灰藍、鼠尾草綠與陶土紅三道水彩模態波流穿過金色同心融合透鏡匯聚為統一諧波"
description: "EMNLP 2022 論文 UniMSE 研究文章：以通用標籤、嵌入 T5 的預訓練模態融合（PMF）與跨模態對比學習統一多模態情感分析（MSA）與對話情緒辨識（ERC）。"
keywords: ["UniMSE", "多模態情感分析", "對話情緒辨識", "通用標籤", "預訓練模態融合", "對比學習", "EMNLP 2022", "林廷恩"]
tags: ["多模態情感分析", "情緒辨識", "知識共享", "EMNLP 2022"]
paper_title: "UniMSE: Towards Unified Multimodal Sentiment Analysis and Emotion Recognition"
paper_url: "https://aclanthology.org/2022.emnlp-main.534/"
code_url: "https://github.com/lemei/unimse"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/unimse/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/unimse-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/unimse-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/unimse/"
  - lang: "zh-Hans"
    url: "/blog/unimse-zh/"
  - lang: "zh-Hant"
    url: "/blog/unimse-zh-tw/"
  - lang: "x-default"
    url: "/blog/unimse/"
faqs:
  - q: "為何應該將多模態情感分析（MSA）與對話情緒辨識（ERC）聯合建模？"
    a: "心理學指出，情緒是短時間內的即時情感反應，情感則是較長週期形成並延續的傾向——這也直接反映於資料統計（ERC 影片平均 3.7 秒，MSA 平均 7.3 秒，近乎兩倍）。但二者在詞彙、韻律與表情線索上高度互補，聯合建模能達成雙向監督遷移。"
  - q: "UniMSE 如何統一連續的情感強度分數與離散的情緒類別？"
    a: "UniMSE 將每筆樣本轉化為統一的生成式通用標籤三元組 {極性, 強度, 情緒}（如 'positive, 1.6, joy'）。缺失欄位透過 SimCSE 於同極性集合中檢索跨任務語意最相近的樣本自動補全（在 80 筆 MOSI 抽樣人工檢視中準確率約 90%）。"
  - q: "什麼是 UniMSE 提出的預訓練模態融合（PMF）？"
    a: "不同於僅在文字編碼器末端做簡單拼接，PMF 將輕量級轉接器式模態融合層直接嵌入 T5-Base 最後三層 Transformer 的前饋層之後，使聲學與視覺訊號能與多層級句法及語意表徵深度互動。"
  - q: "UniMSE 在 MOSI、MOSEI、MELD 與 IEMOCAP 四大基準上表現如何？"
    a: "UniMSE 於四個基準的所有指標全面刷新 SOTA：MOSI 0.691 MAE / 48.68% ACC-7 / 85.85/86.9% ACC-2；MOSEI 0.523 MAE / 54.39% ACC-7 / 85.86/87.50% ACC-2；MELD 65.09% ACC / 65.51% WF1；IEMOCAP 70.56% ACC / 70.66% WF1（領先 MM-DFN +2.48 WF1）。"
bibtex: |
  @inproceedings{hu2022unimse,
    title={UniMSE: Towards Unified Multimodal Sentiment Analysis and Emotion Recognition},
    author={Hu, Guimin and Lin, Ting-En and Zhao, Yi and Lu, Guangming and Wu, Yuchuan and Li, Yongbin},
    booktitle={Proceedings of the 2022 Conference on Empirical Methods in Natural Language Processing (EMNLP)},
    year={2022},
    url={https://aclanthology.org/2022.emnlp-main.534/}
  }
related_links:
  - title: "UniSA（ACM MM 2023）"
    url: "/blog/unisa-zh-tw/"
    note: "將 UniMSE 的統一理念進一步延伸至 ABSA、MSA、ERC 與評論分析及 12 資料集基準 SAEval。"
  - title: "SPECTRA（ACL 2023）"
    url: "/blog/spectra-zh-tw/"
    note: "具備詞級顯式時間對齊的語音-文本對話預訓練模型，橫跨 MOSI、MOSEI、IEMOCAP 與 SpokenWOZ。"
  - title: "ECTG（ICASSP 2023）"
    url: "/blog/ectg-zh-tw/"
    note: "建模輪次間情緒成因轉移圖以強化共情對話生成。"
---

多模態情感分析（**MSA**）與對話情緒辨識（**ERC**）指向人類情感理解的一體兩面：前者於影音片段預測連續的情感極性與強度（自 `-3` 至 `+3`），後者則於多輪對話中判別離散情緒類別（如喜悅、憤怒、悲傷、沮喪）。

心理學早已指出兩者的差異與關聯：**情緒（Emotion）** 是短時間觸發的即時反應，**情感（Sentiment）** 則是較長週期累積並維持的態度傾向——這項定義甚至清晰呈現在資料集的影片長度上：MSA 片段平均長 **7.3 秒**（MOSI 4.2 秒、MOSEI 7.6 秒），幾乎是 ERC 片段平均 **3.7 秒**（MELD 3.2 秒、IEMOCAP 4.6 秒）的兩倍。然而落實到語氣起伏、臉部神情與用詞選擇上，強烈負向情感與憤怒情緒本就高度同源。在 **UniMSE**（EMNLP 2022）中，我們提出首個以生成式範式自**特徵、標籤與模型架構**全面統一 MSA 與 ERC 的知識共享框架，在四大主流基準全指標刷新 SOTA。

---

## 串聯連續情感強度與離散對話情緒

將 MSA 與 ERC 拆開訓練白白浪費了雙向互補訊號：MOSI 僅有連續強度分數、缺乏離散情緒，MELD 與 IEMOCAP 僅有情緒類別、缺乏情感強度。如圖 1 所示，MELD 中憤怒的 *「Get out!」* 與 MOSI 強度 `-2.5` 的強負向片段於多模態空間裡緊密相鄰；IEMOCAP 喜悅的 *「I got married」* 亦與 `+1.6` 的正向 MSA 樣本自然對齊。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unimse/unified.png' | relative_url }}" alt="MELD、MOSI、MOSEI 與 IEMOCAP 情感與情緒樣本共享統一多模態嵌入與標籤空間示意">
  <figcaption><strong>圖 1：</strong>情感與情緒共享語言、聲學與臉部線索。運用同極性語意相似度對齊，MSA 與 ERC 樣本得以彼此補齊缺失維度並投影至同一嵌入空間。</figcaption>
</figure>

為於免額外人工標註下統一標籤空間，UniMSE 設計了**通用標籤（Universal Label，UL）**：每筆樣本的生成目標統一為三元組 $$y_i = \{y_i^p,\; y_i^r,\; y_i^c\}$$，依序涵蓋情感極性（`positive` / `negative` / `neutral`）、連續強度 $$y_i^r \in [-3, +3]$$ 與離散情緒類別 $$y_i^c$$（如 `positive, 1.6, joy`）。

針對缺少情緒類別的 MSA 樣本或缺少強度分數的 ERC 樣本，我們先依極性分群，再以 **SimCSE** 文字語意相似度於互補任務檢索最相近的樣本補全缺失項（圖 2）。抽樣 80 筆 MOSI 樣本進行人工檢驗，自動補全標籤的準確率達約 **90%**。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unimse/universal_label.png' | relative_url }}" alt="通用標籤生成流程：於同極性集合中為 MSA 樣本 m2 檢索最相近的 ERC 樣本 e1 以補全情緒類別 joy">
  <figcaption><strong>圖 2：</strong>離線通用標籤補全流程。在同一情感極性集合內，標註為 <code>positive, 1.6</code> 的 MSA 樣本 <em>m<sub>2</sub></em> 從語意最相近的 ERC 樣本 <em>e<sub>1</sub></em> 繼承情緒標籤 <code>joy</code>，構成完整目標 <code>UL = positive, 1.6, joy</code>。</figcaption>
</figure>

---

## 統一影音特徵、T5 預訓練模態融合與跨模態對比學習

除了標籤割裂，過去 MSA 與 ERC 社群連底層影音特徵萃取器也彼此不一。UniMSE 首次於四大資料集採用**完全統一的輸入與特徵管線**：文字端拼接目標話語 $$u_i$$ 與前後各 2 輪脈絡（$$[u_{i-2}, u_{i-1}, u_i, u_{i+1}, u_{i+2}]$$），以二值分段 ID 區辨當前句；音訊端統一以 `librosa` 萃取梅爾頻譜送入聲學 LSTM（`A-sLSTM`，64 維）；影像端統一取影格經 VGGFace 與 AFEW 預訓練之 **EfficientNet** 萃取臉部特徵送入視覺 LSTM（`V-sLSTM`，64 維）。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unimse/architecture.png' | relative_url }}" alt="UniMSE 架構總覽：通用標籤標準化、統一聲學與視覺 LSTM、嵌入 T5 的預訓練模態融合層與樣本內外對比學習">
  <figcaption><strong>圖 3：</strong>UniMSE 整體架構。統一的聲學與視覺序列透過預訓練模態融合層（PMF）直接注入 T5-Base 最後三層 Transformer，並搭配跨模態對比學習最佳化表徵，最後由解碼器自回歸產出通用標籤。</figcaption>
</figure>

兩項關鍵機制充分釋放 **T5-Base**（768 維）的多模態感知能力：

- **預訓練模態融合（Pre-trained Modality Fusion，PMF）：** 不再將 T5 僅當作靜態文字編碼器做末端拼接，而是將輕量級轉接器式的 PMF 層直接插入 T5 編碼器與解碼器的**最後 3 層 Transformer** 前饋子層之後。將前一層融合表徵 $$F_i^{(j-1)}$$ 與聲學、視覺序列 $$X_i^a, X_i^v$$ 拼接後經降維－升維門控映射回原維度，讓非語言線索深度融入 T5 內部多層級的句法與語意知識：
  $$F_i^{d} = \sigma\!\big(W_d F_i + b_d\big), \qquad F_i^{u} = W_u F_i^{d} + b_u, \qquad F_i^{(j)} = W\!\big(F_i^{u} \odot F_i^{(j-1)}\big)$$
- **跨模態對比學習（Inter-Modality Contrastive Learning，CL）：** 於 T5 編碼器最後 3 層同步施加對比損失（權重 $\alpha = 0.5, \beta = 0.5$）。先經一維時序卷積對齊長度獲得 $$\hat{X}_i^a, \hat{X}_i^v, \hat{F}_i^{(j)}$$，以文字主導的融合向量 $$\hat{F}_i^{(j)}$$ 為錨點，拉近同筆樣本的聲學／視覺檢視、推遠批次內其餘 $K$ 筆異樣本檢視：
  $$\mathcal{L}_{ta,j} = -\log\frac{\exp\!\big(\hat{F}_i^{(j)} \hat{X}_i^a\big)}{\exp\!\big(\hat{F}_i^{(j)} \hat{X}_i^a\big) + \sum_{k=1}^{K}\exp\!\big(\hat{F}_i^{(j)} \hat{X}_k^a\big)}$$
  文字－視覺分支 $$\mathcal{L}_{tv,j}$$ 形式對稱。

---

## 於 MOSI、MOSEI、MELD 與 IEMOCAP 全指標登頂

於 **MOSI**（2,199 筆）、**MOSEI**（22,856 筆）、**MELD**（13,707 筆）與 **IEMOCAP**（7,532 筆）四大基準的合併訓練集聯合訓練後，單一 UniMSE 模型在**四個資料集的全部指標全面刷新 SOTA**。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">四大基準全面評測</div>
      <div class="widget-title">UniMSE 在 MSA（MOSI、MOSEI）、ERC（MELD、IEMOCAP）與跨任務消融的表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="msa">MSA（MOSI 與 MOSEI）</button>
      <button class="w-btn" type="button" data-w-tab="erc">ERC（MELD 與 IEMOCAP）</button>
      <button class="w-btn" type="button" data-w-tab="abl">MOSI 消融分析</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="msa">
    <div class="bar-row"><div class="bar-meta"><span><strong>UniMSE（MOSI）</strong> — MAE <strong>0.691</strong> · Corr <strong>0.809</strong> · ACC-7 <strong>48.68</strong> · F1 85.83/86.42</span><strong>85.85 / 86.9 ACC-2</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMIM（MOSI 前 SOTA）— MAE 0.700 · Corr 0.800 · ACC-7 46.65</span><strong>84.14 / 86.06 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MAG-BERT / Self-MM（MOSI）— MAE 0.712 / 0.713 · Corr 0.796 / 0.798</span><strong>84.20 / 84.00 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>UniMSE（MOSEI）</strong> — MAE <strong>0.523</strong> · Corr <strong>0.773</strong> · ACC-7 <strong>54.39</strong> · F1 85.79/87.46</span><strong>85.86 / 87.50 ACC-2</strong></div><div class="bar-track"><div class="bar-val sage" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMIM（MOSEI 前 SOTA）— MAE 0.526 · Corr 0.772 · ACC-7 54.24</span><strong>82.24 / 85.97 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Self-MM / MISA（MOSEI）— MAE 0.530 / 0.568 · Corr 0.765 / 0.717</span><strong>82.81 / 82.59 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:83%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="erc">
    <div class="bar-row"><div class="bar-meta"><span><strong>UniMSE（IEMOCAP）</strong> — ACC <strong>70.56</strong>（領先 MM-DFN +2.35）</span><strong>70.66 WF1 (+2.48)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MM-DFN / DAG-ERC（IEMOCAP 前 SOTA）— MM-DFN ACC 68.21</span><strong>68.18 / 68.03 WF1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>COGMEN / Psychological / CoG-BART（IEMOCAP）</span><strong>67.63 / 66.96 / 66.18</strong></div><div class="bar-track"><div class="bar-val muted" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>UniMSE（MELD）</strong> — ACC <strong>65.09</strong>（領先 MM-DFN 62.49 +2.60）</span><strong>65.51 WF1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>TODKAT / COSMIC / Psychological（MELD 純文字強基線）</span><strong>65.47 / 65.21 / 65.18</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MM-DFN / MMGCN（MELD 多模態基線）</span><strong>59.46 / 58.65 WF1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="abl">
    <div class="bar-row"><div class="bar-meta"><span><strong>完整 UniMSE（MOSI）</strong> — MAE 0.691 · Corr 0.809 · F1 85.83/86.42</span><strong>85.85 / 86.9 ACC-2</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除對比學習（CL）— MAE 0.713 · Corr 0.795</span><strong>85.28 / 86.59 ACC-2</strong></div><div class="bar-track"><div class="bar-val sage" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除 PMF（無 T5 層內融合）— MAE 0.722 · Corr 0.785</span><strong>85.13 / 86.59 ACC-2</strong></div><div class="bar-track"><div class="bar-val" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除 IEMOCAP（移除 ERC 語料）— MAE 0.718 · Corr 0.784</span><strong>84.11 / 85.88 ACC-2</strong></div><div class="bar-track"><div class="bar-val" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除 MELD（移除 ERC 語料）— MAE 0.722 · Corr 0.776</span><strong>84.05 / 84.96 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除 A、V（僅文字）— MAE 0.721 · Corr 0.780</span><strong>83.72 / 85.11 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除 MOSEI — MAE 0.775 · Corr 0.727</span><strong>80.68 / 81.22 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>
</div>

---

## 情感與情緒於統一表徵空間中雙向賦能

MOSI 上的完整消融直接證實了跨任務情感知識共享的實質回報：

- **移除對話情緒資料集，情感回歸準確度立刻下滑。** 拿掉 `IEMOCAP` 或 `MELD` 會使 MOSI 的 MAE 自 `0.691` 惡化至 `0.718` 與 `0.722`，ACC-2 下跌近兩個百分點（`85.85%` → `84.11%` / `84.05%`），證明離散情緒監督能確實回饋至連續情感強度預測。
- **層內多模態融合與跨模態對比相輔相成。** 移除嵌入 T5 的 `PMF` 會令 MAE 升至 `0.722`（Corr `0.809` → `0.785`），移除跨模態 `CL` 亦升至 `0.713`——多層級語意融合與判別式對比約束形成正向協同。
- **聲學與視覺訊號各自帶來明確增益。** 移除音訊（`w/o A`）比移除影像（`w/o V`）對 MOSI 影響更顯著（ACC-2 `83.82%` vs `84.37%`），兩者同時拿掉更降至 `83.72%`（MAE `0.721`）。

完整 EMNLP 2022 論文請見 [ACL Anthology](https://aclanthology.org/2022.emnlp-main.534/)（[arXiv:2211.11256](https://arxiv.org/abs/2211.11256)），開源程式碼發佈於 [github.com/lemei/unimse](https://github.com/lemei/unimse)。
