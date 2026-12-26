---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "SPECTRA：顯式跨模態對齊的語音-文本對話預訓練"
seo_title: "SPECTRA（ACL 2023）：顯式跨模態對齊的語音-文本對話預訓練"
subtitle: "既有語音-文本預訓練模型照搬圖文預訓練的粗粒度目標，忽略了語音的時序特性與多輪對話脈絡。SPECTRA 於 960 小時真實播客對話上提出詞級時間位置預測（TPP）與四分類跨模態回覆選擇（CRS），橫跨 MSA、ERC、SLU 與 SpokenWOZ DST 全面刷新 SOTA。"
card_summary: "首個面向口語對話理解的語音-文本對話預訓練模型，結合 RoBERTa、WavLM、時間位置預測與跨模態回覆選擇，在 MOSI、MOSEI、IEMOCAP、MIntRec 與 SpokenWOZ 五大基準全面突破。"
date: 2023-07-10 08:50:00 +0800
permalink: /blog/spectra-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2023"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/spectra/cover.jpg
cover_alt: "層疊的灰藍色語音波形透過垂直金色虛線精準錨定至下方綠色文字詞元區間"
description: "ACL 2023 論文 SPECTRA 研究文章：透過詞級時間位置預測（TPP）與跨模態回覆選擇（CRS）實現語音-文本對話預訓練，於 MOSI、MOSEI、IEMOCAP、MIntRec 與 SpokenWOZ 全面達成 SOTA。"
keywords: ["SPECTRA", "語音文本預訓練", "口語對話理解", "時間位置預測", "跨模態對齊", "WavLM", "ACL 2023", "林廷恩"]
tags: ["語音文本預訓練", "口語對話", "跨模態對齊", "ACL 2023"]
paper_title: "SPECTRA: Speech-Text Dialog Pre-training for Spoken Dialog Understanding with Explicit Cross-Modal Alignment"
paper_url: "https://arxiv.org/abs/2305.11579"
code_url: "https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/SPECTRA"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spectra/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spectra/"
  - lang: "zh-Hans"
    url: "/blog/spectra-zh/"
  - lang: "zh-Hant"
    url: "/blog/spectra-zh-tw/"
  - lang: "x-default"
    url: "/blog/spectra/"
faqs:
  - q: "SPECTRA 與 CTAL、ST-BERT 等早期語音-文本預訓練模型有何本質差異？"
    a: "既有模型多將靜態圖文目標直接套用到孤立單句，既忽略了語音細粒度時間對齊，也缺乏多輪脈絡建模。SPECTRA 首次面向多輪口語對話（2–8 輪文字 + 2 輪語音）設計時間位置預測（TPP）與跨模態回覆選擇（CRS）兩大預訓練目標。"
  - q: "時間位置預測（TPP）如何驅動細粒度的語音-文本對齊？"
    a: "針對最近兩輪對話中的每個詞，TPP 運用融合後該詞首尾 token 的隱藏表徵直接回歸其在語音波形中的歸一化起訖時間戳。注意力視覺化證明，該任務迫使融合層在文字詞元與聲學影格之間建立密集跨模態連結。"
  - q: "SPECTRA 在下游口語對話理解基準上的成績如何？"
    a: "於 960 小時 Spotify100K 播客語料預訓練後，SPECTRA 於全部五項基準超越專用 SOTA：MOSI 87.50%（+3.10）、MOSEI 87.34%（+1.14）、IEMOCAP 67.94%（+1.42）、MIntRec 73.48%（+1.32）以及 SpokenWOZ 21.96% JGA（+1.06）。"
  - q: "消融實驗如何驗證 TPP、CRS 與多輪對話歷史的各自貢獻？"
    a: "移除 TPP 會令五項基準全面下滑（MOSI -1.98、MIntRec -1.79、SpokenWOZ -1.09）；移除 CRS 或將文字歷史自 7 輪縮減為 1 輪對多輪對話任務衝擊最大——IEMOCAP 下降 2.00 至 2.96 點，SpokenWOZ JGA 下降 1.51 至 2.18 點。"
bibtex: |
  @inproceedings{yu2023spectra,
    title={Speech-Text Dialog Pre-training for Spoken Dialog Understanding with Explicit Cross-Modal Alignment},
    author={Yu, Tianshu and Gao, Haoyu and Lin, Ting-En and Yang, Min and Wu, Yuchuan and Ma, Wentao and Wang, Chao and Huang, Fei and Li, Yongbin},
    booktitle={Proceedings of the 61st Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2023},
    url={https://arxiv.org/abs/2305.11579}
  }
related_links:
  - title: "SpokenWOZ（NeurIPS 2023）"
    url: "/blog/spokenwoz-zh-tw/"
    note: "涵蓋 249 小時真人通話的語音-文本任務型對話基準，SPECTRA 在其狀態追蹤任務刷新基線。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh-tw/"
    note: "面向真實語音通話的全雙工輪轉控制、回饋語選擇與插話偵測工業框架。"
  - title: "UniMSE（EMNLP 2022）"
    url: "/blog/unimse-zh-tw/"
    note: "橫跨 MOSI、MOSEI、MELD 與 IEMOCAP 的統一多模態情感與對話情緒辨識框架。"
---

真正聽懂一段口語對話，仰賴兩類難以僅靠單模態編碼器捕捉的訊號：**緊扣每個字詞的聲學韻律**，以及**貫穿前幾輪的對話脈絡**。同一句 *「That's Tommy. He's lead organizer, total badass.」*，單看逐字稿極易誤判為「讚美（Praise）」，搭配平淡客觀的語氣才知道說話者其實只是在「告知（Inform）」。

然而，過往的語音-文本預訓練模型多半沿襲圖文預訓練的粗粒度遮罩或句級對比目標：既無視語音本質上的**時間序列結構**、難以學出詞級跨模態對齊，又僅針對孤立單句訓練、丟失多輪對話裡的省略與指代。在 **SPECTRA**（ACL 2023）中，我們提出首個通用的**語音-文本對話預訓練模型**，以顯式詞級時間對齊與跨模態多輪建模全面強化口語對話理解。

---

## 兼顧語音時序對齊與多輪對話脈絡

圖 1 呈現 SPECTRA 的輸入架構。每筆訓練樣本結合最多 **$k+1$ 輪文字**（最多 $k=7$ 輪對話歷史＋當前輪）與**最近 2 輪原始語音波形**——文字端保留長程對話記憶，語音端則聚焦最近兩輪以維持序列計算效率。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/example.png' | relative_url }}" alt="SPECTRA 預訓練示意：於多輪語音-文本對話執行詞級時間對齊與跨模態遮罩建模">
  <figcaption><strong>圖 1：</strong>SPECTRA 預訓練範式。於多輪文字脈絡與成對語音波形上同步學習顯式詞級時間對齊與語境依賴，單一模型即可遷移至 MSA、ERC、SLU 與 DST 四類下游任務。</figcaption>
</figure>

為兼顧真實對話場景並與既往 960 小時語音預訓練工作公平比較，我們取用真實播客語料 **Spotify100K** 的前 **960 小時**音訊與含詞級時間戳的轉寫，將音訊切分為最長 10 秒的 **356,380 輪對話**，進而建構 **350,784 筆多輪訓練樣本**（每筆涵蓋 2–8 輪文字與 2 輪語音）。

---

## 雙編碼融合架構、時間位置預測與跨模態回覆選擇

SPECTRA 以一層精巧的**模態融合模組**串接兩大單模態骨幹：

- **文字編碼器：** 12 層 Transformer，自 **RoBERTa-base** 初始化（$$d_h = 768$$），以 `</s>` 串接多輪文字，並透過可學習分段嵌入區分當前話語與先前脈絡。
- **語音編碼器：** 12 層 Transformer，自 **WavLM-base+** 初始化；前端配置 **8 層時序卷積**（在 WavLM 原 7 層卷積後新增 1 層 512 通道、卷積核 5、步幅 5 的卷積），將語音壓縮為約 200ms 涵蓋、100ms 步幅的聲學詞元，並將最近兩輪語音串接為 $$[\text{CLS}]\, f_{i-1}\, [\text{SEP}]\, f_i$$。
- **模態融合模組：** 單層自注意力 Transformer，為拼接後的文字與語音表徵加上可學習模態嵌入 $$\mathbf{e}_{m,0}$$ 與 $$\mathbf{e}_{m,1}$$，產出聯合跨模態表徵。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/architecture.png' | relative_url }}" alt="SPECTRA 整體架構圖：文字編碼器、語音編碼器、模態融合層以及時間位置預測與四分類跨模態回覆選擇任務">
  <figcaption><strong>圖 2：</strong>SPECTRA 架構總覽。左側為兩大核心預訓練任務：回歸 [0, 1] 詞級起訖時間的時間位置預測（TPP）與四分類跨模態回覆選擇（CRS）；右側為雙編碼器與聯合融合層的四目標協同最佳化。</figcaption>
</figure>

在標準的**跨模態遮罩語言建模（$$\mathcal{L}_{\text{CMLM}}$$，15% 動態遮罩）**與**跨模態遮罩聲學建模（$$\mathcal{L}_{\text{CMAM}}$$，連續影格遮罩＋MAE 損失）**之外，SPECTRA 設計了兩項專為口語對話打造的預訓練目標：

1. **時間位置預測（Temporal Position Prediction，TPP）：** 針對最近兩輪中每個詞 $$\mathbf{w}_{ij}$$ 及其波形起訖時間 $$(s_{ij}, e_{ij})$$，取融合後該詞首尾 token 的表徵 $$\mathbf{h}_{s_{ij}}, \mathbf{h}_{e_{ij}}$$，回歸經最大音訊長度 $$L_a$$ 歸一化至 $$[0, 1]$$ 的起訖時刻：
   $$\mathcal{L}_{\text{TPP}}(\mathbf{w}_{ij}) = \frac{1}{2}\!\left[\left(\mathbf{W}_{\text{start}}\mathbf{h}_{s_{ij}} - \frac{s_{ij}}{L_a}\right)^2 + \left(\mathbf{W}_{\text{end}}\mathbf{h}_{e_{ij}} - \frac{e_{ij}}{L_a}\right)^2\right]$$
   文字詞元若不精準對照聲學影格，便無法推估自身落在音訊的第幾秒——此設計強迫融合層建立細粒度的跨模態注意力。
2. **跨模態回覆選擇（Cross-modal Response Selection，CRS）：** 將純文字對話的回覆選擇推廣至雙模態，針對當前輪建構四類情境——（0）真實配對正例、（1）僅隨機替換文字、（2）僅隨機替換語音、（3）文字與語音同時替換——於句首 `<s>` 表徵上執行四分類交叉熵損失 $$\mathcal{L}_{\text{CRS}}$$。

四項目標於 8 張 A100 GPU 聯合預訓練 100 輪：

$$\mathcal{L} = \alpha \mathcal{L}_{\text{TPP}} + \mathcal{L}_{\text{CRS}} + \mathcal{L}_{\text{CMLM}} + \mathcal{L}_{\text{CMAM}}$$

---

## 橫跨四大口語對話任務與五大基準的全面突破

我們將同一組 SPECTRA 預訓練權重微調至**四類口語對話任務、五個公開基準**：多模態情感分析（**MOSI**、**MOSEI**）、對話情緒辨識（**IEMOCAP** 六分類）、口語意圖理解（**MIntRec** 二十分類）及口語對話狀態追蹤（**SpokenWOZ**）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">下游任務與消融對比</div>
      <div class="widget-title">SPECTRA 在五大口語對話基準對比專用 SOTA、預訓練基線與消融設定</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="sota">對比歷史 SOTA</button>
      <button class="w-btn" type="button" data-w-tab="pretrain">對比預訓練基線</button>
      <button class="w-btn" type="button" data-w-tab="ablation">預訓練目標與歷史消融</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="sota">
    <div class="bar-row"><div class="bar-meta"><span><strong>MOSI（MSA，Acc<sub>2</sub>）</strong> — SPECTRA 對比 MIB SOTA 84.40</span><strong>87.50 (+3.10)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MOSEI（MSA，Acc<sub>2</sub>）</strong> — SPECTRA 對比 BBFN SOTA 86.20</span><strong>87.34 (+1.14)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MIntRec（SLU，Acc<sub>20</sub>）</strong> — SPECTRA 對比 MAG-BERT SOTA 72.16</span><strong>73.48 (+1.32)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>IEMOCAP（ERC，六分類 Acc）</strong> — SPECTRA 對比 M2FNET SOTA 66.52</span><strong>67.94 (+1.42)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:75%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SpokenWOZ（DST，JGA）</strong> — SPECTRA 對比 SPACE+WavLM+TripPy 20.90</span><strong>21.96 (+1.06)</strong></div><div class="bar-track"><div class="bar-val" style="width:52%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="pretrain">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPECTRA（960h）</strong> — MOSI 87.50 · MOSEI 87.34 · IEMOCAP 67.94 · MIntRec 73.48</span><strong>21.96 SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>RoBERTa（純文字）— MOSI 85.67 · MOSEI 85.88 · IEMOCAP 64.53 · MIntRec 71.24</span><strong>20.76 SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>CTAL（960h 語音-文本）— MOSI 72.56 · MOSEI 80.77 · IEMOCAP 55.12 · MIntRec 53.26</span><strong>15.79 SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WavLM（純語音）— MOSI 65.85 · MOSEI 77.90 · IEMOCAP 46.90 · MIntRec 16.63</span><strong>— SpokenWOZ</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ablation">
    <div class="bar-row"><div class="bar-meta"><span><strong>完整 SPECTRA（960h，7 輪歷史）</strong> — MOSI 87.50 · MIntRec 73.48 · SpokenWOZ 21.96</span><strong>67.94 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除 TPP（設定 c）— MOSI 85.52 (-1.98) · MIntRec 71.69 (-1.79) · SpokenWOZ 20.87</span><strong>66.15 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>縮減至 360h 資料（設定 b）— MOSI 85.98 · MIntRec 72.36 · SpokenWOZ 20.34</span><strong>66.01 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>移除 CRS（設定 d）— MOSI 87.35 · MIntRec 72.58 · SpokenWOZ 20.45 (-1.51)</span><strong>65.94 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val sage" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>僅保留 1 輪歷史（設定 e）— MOSI 87.20 · MIntRec 73.03 · SpokenWOZ 19.78 (-2.18)</span><strong>64.98 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>無多模態預訓練（設定 a）— MOSI 82.16 · MIntRec 69.21 · SpokenWOZ 17.59</span><strong>33.17 IEMOCAP</strong></div><div class="bar-track"><div class="bar-val muted" style="width:42%"></div></div></div>
  </div>
</div>

視覺化 SPECTRA 融合層全部 12 個自注意力頭，清楚說明 TPP 為何能帶來決定性差異：在 TPP 驅動下，文字 token 與聲學影格之間編織出密集的跨模態橋梁（圖 3）；移除 TPP 後，兩模態則幾乎各自孤立、互不關聯——導致 MIntRec 測試案例 *「I am going to sit in traffic for 45 minutes and return this.」*（真實意圖 `Leave`）與 *「That's Tommy. He's lead organizer, total badass.」*（真實意圖 `Inform`）因忽略語氣線索而被誤判為 `Complain` 與 `Praise`。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spectra/align_spectra.png' | relative_url }}" alt="SPECTRA 模態融合層全部 12 個注意力頭的自注意力視覺化，展現文字與語音間豐富的跨模態互動">
  <figcaption><strong>圖 3：</strong>MIntRec 測試樣本於 SPECTRA 融合層 12 個注意力頭的自注意力權重視覺化。時間位置預測催生出密集的跨模態連結，使模型得以運用聲學韻律修正僅憑文字容易誤判的意圖。</figcaption>
</figure>

---

## 顯式時序對齊對語音基礎模型的啟發

SPECTRA 的系統消融為多模態語音-語言模型提煉出三條清晰原則：

- **缺乏跨模態預訓練的直接拼接極易崩潰。** 在單模態 RoBERTa＋WavLM 上隨機初始化融合層（`設定 a`），MOSI 大幅下滑 `5.34` 點，IEMOCAP 更從 `67.94%` 塌陷至 `33.17%`。
- **詞級時間對齊是喚醒跨模態注意力的關鍵。** 移除 `TPP` 會造成五項基準全面退步（MOSI `-1.98`、MIntRec `-1.79`、SpokenWOZ `-1.09`），且融合層注意力明顯退化為雙模態各自封閉。
- **多輪預訓練目標精準補強真實對話場景。** 移除 `CRS` 或把歷史輪數從 7 輪壓縮為 1 輪，對單句為主的 MOSI/MOSEI 影響有限，卻對多輪基準 IEMOCAP（`-2.00` / `-2.96`）與 SpokenWOZ（`-1.51` / `-2.18`）造成顯著損失。

完整 ACL 2023 論文請見 [arXiv:2305.11579](https://arxiv.org/abs/2305.11579)，預訓練權重與程式碼開源於 [github.com/AlibabaResearch/DAMO-ConvAI/tree/main/SPECTRA](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/SPECTRA)。
