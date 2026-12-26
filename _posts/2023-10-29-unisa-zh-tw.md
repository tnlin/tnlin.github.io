---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "UniSA：統一多模態情感分析的生成式框架"
seo_title: "UniSA（ACM MM 2023）：統一多模態情感分析的生成式框架"
subtitle: "屬性級情感、多模態強度回歸、對話情緒辨識與評論極性分類長期各自為政。UniSA 以單一 141M 參數的多模態 BART 生成框架統一四大主任務，建立 12 資料集基準 SAEval，並於低資源下游任務顯著超越 T5。"
card_summary: "透過任務特定提示、模態遮罩訓練、資料集嵌入與兩階段情感預訓練，以單一 141M 參數多模態生成模型統一 ABSA、MSA、ERC 與評論分析，並於 SAEval 與少樣本遷移展現泛化能力。"
date: 2023-10-29 08:50:00 +0800
permalink: /blog/unisa-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACM MM 2023"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/unisa/cover.jpg
cover_alt: "由鼠尾草綠、赭黃與陶土紅水彩象限構成的精密幾何羅盤玫瑰，象徵多模態情感方向的統一"
description: "ACM MM 2023 論文 UniSA 研究文章：以任務特定提示、模態遮罩訓練與兩階段情感預訓練統一 ABSA、MSA、ERC 與評論分析，以及 12 個資料集構成的 SAEval 評測基準。"
keywords: ["UniSA", "SAEval", "多模態情感分析", "對話情緒辨識", "屬性級情感分析", "統一生成式框架", "ACM MM 2023", "林廷恩"]
tags: ["多模態情感分析", "統一生成式模型", "情緒辨識", "ACM MM 2023"]
paper_title: "UniSA: Unified Generative Framework for Sentiment Analysis"
paper_url: "https://arxiv.org/abs/2309.01339"
code_url: "https://github.com/dawn0815/UniSA"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/unisa/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/unisa-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/unisa-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/unisa/"
  - lang: "zh-Hans"
    url: "/blog/unisa-zh/"
  - lang: "zh-Hant"
    url: "/blog/unisa-zh-tw/"
  - lang: "x-default"
    url: "/blog/unisa/"
faqs:
  - q: "UniSA 統一了哪些情感分析子任務？SAEval 基準包含哪些內容？"
    a: "UniSA 將廣義情感分析重整為四大主任務——屬性級情感分析（ABSA）、多模態情感分析（MSA）、對話情緒辨識（ERC）與評論分析（CA），並將 12 個公開資料集統一封裝為標準化字典格式基準 SAEval。"
  - q: "UniSA 如何同時克服格式異質、模態缺失與資料集主觀偏差三大挑戰？"
    a: "於單流多模態 BART-base（141M 參數）骨幹上，UniSA 結合三項設計：以任務特定提示統一輸入輸出格式；以模態遮罩訓練於四種以文字為錨點的模態組合強化跨模態強健性；以單熱資料集嵌入隔離不同語料的標註偏差。"
  - q: "兩階段情感預訓練為 UniSA 帶來多少提升？"
    a: "導入兩階段預訓練（階段一粗粒度極性與對比學習、階段二跨任務情緒預測）後，MOSI 的 ACC-7 自 38.92% 躍升至 48.54%（ACC-2 自 77.11% 升至 84.11%，MAE 自 0.9989 降至 0.7422），SemEval-14 自 73.61% 升至 82.61%（+9.00），EmoWOZ 達 90.52% WF1（勝過 ContextBert +10.82）。"
  - q: "統一情感模型在少樣本下游任務上的遷移表現如何？"
    a: "在每類 150 筆樣本的少樣本設定下，UniSA 於 Twitter Emotion 達 65.98 MF1（高於 T5-base 的 59.56），Twitter Emoji 近乎翻倍（14.82 vs 7.58），Hateval（49.61 vs 47.94）與 Sarcasmania（99.78 vs 99.31）亦全面領先。"
bibtex: |
  @inproceedings{li2023unisa,
    title={UniSA: Unified Generative Framework for Sentiment Analysis},
    author={Li, Zaijing and Lin, Ting-En and Wu, Yuchuan and Liu, Meng and Tang, Fengxiao and Zhao, Ming and Li, Yongbin},
    booktitle={Proceedings of the 31st ACM International Conference on Multimedia (ACM MM)},
    year={2023},
    url={https://arxiv.org/abs/2309.01339}
  }
related_links:
  - title: "UniMSE（EMNLP 2022）"
    url: "/blog/unimse-zh-tw/"
    note: "前期以通用標籤與 T5 模態融合統一 MSA 與 ERC 的多模態情感知識共享框架。"
  - title: "SPECTRA（ACL 2023）"
    url: "/blog/spectra-zh-tw/"
    note: "具備顯式詞級時間對齊的語音-文本對話預訓練模型，橫跨 MSA、ERC、SLU 與 DST。"
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh-tw/"
    note: "跨語言零樣本全模態對齊與即時情感語音合成開源大模型。"
---

情感分析領域長期分化成彼此孤立的專項賽道：屬性級情感模型專注單句觀點抽取，多模態情感模型在影音上進行連續強度回歸，對話情緒模型追蹤說話者脈絡，評論分類器處理長篇文字極性。儘管四者皆在解讀同一套人類情感機制，卻各自維護互不相容的模型架構、輸出頭與資料管線。

承接我們前期在 **UniMSE** 打通 MSA 與 ERC 的經驗，**UniSA**（ACM MM 2023）進一步探問：*能否以單一精巧的生成式模型，統一文字、音訊與影像上的所有情感分析主任務，並將通用情感知識遷移至低資源下游場景？*

---

## 重構情感任務版圖與 SAEval 基準

我們依據與人類核心情緒表達的關聯度，將廣義情感分析劃分為**四大主任務**——**屬性級情感分析（ABSA）**、**多模態情感分析（MSA）**、**對話情緒辨識（ERC）**與**評論分析（CA）**——以及仇恨偵測、反諷、幽默、表情符號預測等**下游任務**。圍繞四大主任務，我們將 12 個公開資料集統一封裝為字典格式的標準評測基準 **SAEval**，兼顧純文字語料（SemEval-14/16、DailyDialog、EmoryNLP、EmoWOZ、SST-2、IMDB 及僅供預訓練的 3,700 萬筆 Amazon Review）與影音多模態語料（MOSI、MOSEI、IEMOCAP、MELD）。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/taxonomy.png' | relative_url }}" alt="情感分析子任務分類架構：四大主任務與下游任務及其輸入輸出範例">
  <figcaption><strong>圖 1：</strong>UniSA 提出的情感分析任務體系。四大主任務（ABSA、CA、ERC、MSA）直接刻畫跨模態與多輪脈絡下的人類情緒狀態；下游任務（仇恨、反諷、幽默、表情預測等）則建立於這層共享情感基礎之上。</figcaption>
</figure>

將 12 個資料集納入單一模型，必須同時直面三大技術難關：

1. **格式異質：** 單句連續分數（MOSI/MOSEI 的 -3 至 +3）、多輪說話者分類（IEMOCAP/MELD/EmoWOZ）、屬性-極性生成（SemEval）與長影評分類（IMDB 平均 233 詞）各自擁有迥異的輸入結構與輸出空間。
2. **模態對齊與缺失：** 文字資料充裕而高品質多模態標註稀缺，真實情境下也常遭遇缺少音訊或影像的狀況。
3. **資料集主觀偏差：** 情感判斷本具主觀性，不同資料集的標註規範與標註員尺度差異極大，直接混合訓練極易互相干擾。

---

## 任務特定提示、模態遮罩與兩階段情感預訓練

UniSA 採用**單流多模態生成式 Transformer** 架構。在對比 GPT2-medium（341M）、T5-base（221M）與 BART-base（141M）三款骨幹後，我們發現僅 **141M 參數的 BART-base** 在延伸至多模態時表現最佳，因而選為主幹；視覺與聲學特徵分別由預訓練 MobileNet 與 `librosa` filterbank 萃取（隱藏維度 64，搭配 768 維文字嵌入共同編碼）。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/architecture.png' | relative_url }}" alt="UniSA 單流多模態 Transformer 編解碼架構，整合任務特定提示、資料集嵌入與對比學習">
  <figcaption><strong>圖 2：</strong>UniSA 整體架構。統一格式化的多模態序列加上位置嵌入與單熱資料集嵌入後輸入單流多模態編碼器，結合對比學習目標與自回歸解碼器產出情感預測。</figcaption>
</figure>

四項設計協同化解上述瓶頸：

- **任務特定提示（Task-Specific Prompt）：** 透過統一模板 $L = \{Z, Y, X\}$ 將所有子任務轉為序列生成——串聯任務／資料集／說話者識別符 $Z$、該資料集專屬的候選答案集 $Y$ 以及多模態輸入流 $X$（音訊、影像、文字與對話脈絡）。
- **模態遮罩訓練（Modal Mask Training）：** 針對多模態資料有限與推論期模態缺損問題，在訓練階段隨機遮罩非文字模態，建構四種以文字為錨點的組合——$$\{I_i^t,\; I_i^t + I_i^a,\; I_i^t + I_i^v,\; I_i^t + I_i^a + I_i^v\}$$——成倍擴充多模態樣本多樣性，並強化缺模態情境的穩健度。
- **資料集嵌入（Dataset Embedding）：** 將資料集編號轉為單熱嵌入疊加至編碼器輸入，讓模型保留跨任務共通情感知識的同時，區辨不同資料集的標註風格。
- **兩階段情感預訓練與任務均衡採樣：**
  - *階段一（粗粒度情感感知）：* 善用情緒的極性不變性，將同極性查詢配對組合，聯合最佳化 **50% 遮罩率的遮罩上下文建模（MCM）**、**情感極性預測（SPP）** 與 **粗粒度標籤對比學習（CCL）**：
    $$\mathcal{L}_{\text{stage1}} = \mathcal{L}_{\text{MCM}} + \mathcal{L}_{\text{SPP}} + \mathcal{L}_{\text{CCL}}$$
  - *階段二（細粒度跨任務感知）：* 搭配 MCM 與 **跨任務情緒預測（CEP）**，依編碼表徵群聚距離為每筆樣本指派其餘三類主任務的最近鄰偽標籤，串聯四大任務的細粒度情緒空間：
    $$\mathcal{L}_{\text{stage2}} = \mathcal{L}_{\text{MCM}} + \mathcal{L}_{\text{CEP}}$$
  - 聯合微調階段採**任務均衡採樣（Task-Average Sampling）**，每步自各任務池抽取等量樣本，避免大型語料淹沒小型多模態基準。

<figure class="blog-figure">
  <img src="{{ '/images/blog/unisa/prompt.png' | relative_url }}" alt="UniSA 任務特定提示於 IEMOCAP 對話情緒辨識的實例構造">
  <figcaption><strong>圖 3：</strong>IEMOCAP 對話樣本的任務特定提示範例。提示序列將任務／語料／說話者標記、候選情緒詞表以及音訊、影像、當前話語與對話歷史整合為單一生成輸入。</figcaption>
</figure>

---

## SAEval 全任務實測、消融與少樣本遷移

我們以單一 141M 參數模型（`UniSA-BART` 及其預訓練版本）在 SAEval 主任務上對照各資料集專用 SOTA，於 MOSI/MOSEI/MELD/IEMOCAP 逐項消融核心模組，並在 5 個未見下游任務檢驗少樣本遷移（每類 150 筆樣本）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">SAEval 與遷移實測</div>
      <div class="widget-title">UniSA（141M）在主任務統一評測、組件消融與少樣本下游任務的表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="saeval">SAEval 主任務</button>
      <button class="w-btn" type="button" data-w-tab="ablation">MOSI 組件消融</button>
      <button class="w-btn" type="button" data-w-tab="fewshot">少樣本下游遷移</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="saeval">
    <div class="bar-row"><div class="bar-meta"><span><strong>EmoWOZ（ERC，WF1）</strong> — 預訓練 UniSA-BART 對比 ContextBert SOTA 79.7</span><strong>90.52 (+10.82)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>IMDB / SST-2（CA，WA）</strong> — UniSA-BART（141M）對比 XLNet 96.21 / T5-11B 97.5</span><strong>93.35 / 91.85</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MOSEI（MSA，ACC-2）</strong> — UniSA-BART 85.57 / 預訓練 84.93 對比 UniMSE 85.86</span><strong>85.57</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MOSI（MSA，ACC-2 / ACC-7）</strong> — 預訓練（MAE 0.7422）對比 UniMSE 85.85 / 48.68</span><strong>84.11 / 48.54</strong></div><div class="bar-track"><div class="bar-val" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SemEval-14 / 16（ABSA，WA）</strong> — 預訓練（較無預訓練 +9.0 / +4.2）對比 InstructABSA 88.37 / 94.02</span><strong>82.61 / 80.35</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>IEMOCAP / MELD（ERC，WF1）</strong> — UniSA-BART 65.21 / 預訓練 62.22 對比 EmoCaps 71.77 / SPCL 67.25</span><strong>65.21 / 62.22</strong></div><div class="bar-track"><div class="bar-val muted" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>DailyDialog（ERC，MF1）</strong> — 預訓練 UniSA-BART 對比 CoMPM SOTA 60.34</span><strong>59.24</strong></div><div class="bar-track"><div class="bar-val muted" style="width:59%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ablation">
    <div class="bar-row"><div class="bar-meta"><span><strong>S+P+F+T1+T2（完整預訓練 UniSA）</strong> — MAE 0.7422 · ACC-7 48.54</span><strong>84.11 ACC-2</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>S+P+F+T2（僅階段二預訓練）— MAE 0.9441 · ACC-7 37.17 · IEMOCAP WF1 64.67</span><strong>78.71 ACC-2</strong></div><div class="bar-track"><div class="bar-val sage" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>S+P+F+T1（僅階段一預訓練）— MAE 0.8527 · ACC-7 42.85 · MOSEI ACC-2 85.81</span><strong>78.42 ACC-2</strong></div><div class="bar-track"><div class="bar-val" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>S+P+F（+ 模態遮罩訓練）— MAE 0.9439 · MELD WF1 64.19</span><strong>74.63 ACC-2</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>S+P（+ 任務特定提示）— MAE 1.06 · MELD WF1 59.49</span><strong>69.67 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>S（僅單流編碼 + 任務標記）— MAE 1.79 · MELD WF1 31.37</span><strong>44.75 ACC-2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="fewshot">
    <div class="bar-row"><div class="bar-meta"><span><strong>Sarcasmania（300 筆樣本）</strong> — UniSA 99.78 對比 T5-base 99.31 MF1</span><strong>99.78 (+0.47)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Twitter Emotion（597 筆樣本）</strong> — UniSA 65.98 對比 T5-base 59.56（全量 SOTA 76.1）</span><strong>65.98 (+6.42)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Twitter Sentiment（450 筆樣本）</strong> — UniSA 64.17 對比 T5-base 66.13（全量 SOTA 72.07）</span><strong>64.17</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Hateval（300 筆樣本）</strong> — UniSA 49.61 對比 T5-base 47.94（全量 SOTA 65.10）</span><strong>49.61 (+1.67)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Twitter Emoji（3k / 45k 筆樣本）</strong> — UniSA 14.82 對比 T5-base 7.58（全量 SOTA 32.20）</span><strong>14.82 (+7.24)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:46%"></div></div></div>
  </div>
</div>

---

## 限制統一情感模型的真正天花板

UniSA 以單一 141M 模型涵蓋 11 個評測資料集，於 EmoWOZ 大勝 `ContextBert` **+10.82 WF1**，並在少樣本 Twitter Emoji 幾乎達 T5-base 的兩倍；同時它也揭示兩項關鍵洞見：

- **提示設計、模態遮罩與兩階段預訓練環環相扣。** 在 MOSI 上，加入任務特定提示即將 ACC-2 自 `44.75%` 推升至 `69.67%`；模態遮罩讓 MELD WF1 達 `64.19%`、MOSI ACC-2 達 `74.63%`；完整兩階段預訓練更將 MOSI ACC-7 由 `38.92%` 拉升至 `48.54%`（逼近專用模型 `UniMSE` 的 `48.68%`），並帶動 SemEval-14 成長 `+9.00` WA。
- **跨資料集的主觀標註偏差才是統一建模的核心限制。** 論文表 6 將同一批測試語句置於不同資料集的標註規範下交叉驗證：IEMOCAP 在自身體系下準確率為 `64.30%`，切換至 MELD 體系驟降至 `37.36%`，切換至 EmoryNLP 更僅剩 `20.34%`；MELD 切換至 EmoryNLP 後亦從 `62.29%` 跌至 `37.31%`。比起單純擴增模型規模，如何調和跨語料的主觀標註分歧，才是通往通用情感智慧的關鍵。

完整 ACM MM 2023 論文請見 [arXiv:2309.01339](https://arxiv.org/abs/2309.01339)，模型程式碼與 SAEval 基準分別開源於 [github.com/dawn0815/UniSA](https://github.com/dawn0815/UniSA) 與 [github.com/dawn0815/SAEval-Benchmark](https://github.com/dawn0815/SAEval-Benchmark)。
