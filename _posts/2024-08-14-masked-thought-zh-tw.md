---
layout: post
featured: false
category_key: rl
category_label: "強化學習"
title: "Masked Thought：隨機遮罩部分思維鏈以強化大語言模型數學推理"
seo_title: "Masked Thought（ACL 2024）：隨機遮罩部分思維鏈以強化大語言模型數學推理"
subtitle: "提升大語言模型數學推理往往仰賴昂貴的外部監督——GPT-4 蒸餾、人工標註或大規模拒絕採樣。Masked thought Fine-Tuning（MFT）只需微調幾行 SFT 程式碼，在思維鏈中隨機遮罩部分 token，就能於零額外資料下將 Llama-2-7B 的 GSM8K 推升 +5.5、抗干擾 GSM-IC 推升 +11.2。"
card_summary: "微調時隨機遮罩部分思維鏈 token 以打破短距離相依捷徑，零額外資料媲美 46K RFT 自採樣（GSM8K +5.5、GSM-IC +11.2），並可與 MetaMathQA、MathInstruct 穩定疊加。"
date: 2024-08-14 08:50:00 +0800
permalink: /blog/masked-thought-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2024"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "跨越峽谷的石階與半透明虛線遮罩方塊，金色與陶紅色弧線越過缺口連結遠端推理節點"
description: "ACL 2024 論文 Masked Thought 研究文章：於 SFT 階段隨機遮罩部分思維鏈步驟以打破距離偏置，強化長距離與題幹前提相依性，於 GSM8K、MATH、GSM-IC 及跨領域科學推理皆取得穩定增益。"
keywords: ["Masked Thought", "MFT", "數學推理", "思維鏈", "暴露偏置", "距離偏置", "SFT 正則化", "GSM8K", "ACL 2024", "林廷恩"]
tags: ["數學推理", "思維鏈", "正則化", "ACL 2024"]
paper_title: "Masked Thought: Simply Masking Partial Reasoning Steps Can Improve Mathematical Reasoning Learning of Language Models"
paper_url: "https://arxiv.org/abs/2403.02178"
code_url: "https://github.com/ChangyuChen347/MaskedThought"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/masked-thought/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/masked-thought/"
  - lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
  - lang: "x-default"
    url: "/blog/masked-thought/"
faqs:
  - q: "為何在講究精準的數學推理微調中加入隨機雜訊反而能拉高準確率？"
    a: "標準教師強制 SFT 在訓練期始終餵給模型毫無瑕疵的前綴，容易誘發距離偏置——模型習慣緊抓近處 token 走捷徑而忽略原始題幹。隨機遮罩部分思維鏈 token 會剪斷局部捷徑，迫使模型回歸未遮罩的題幹前提與早期步驟，在 Llama-2-7B 上將 GSM8K 自 41.6 提升至 47.1（+5.5），GSM-IC 自 48.0 躍升至 59.2（+11.2）。"
  - q: "MFT 與 RFT、MetaMathQA、MathInstruct 等資料擴增方法是競爭還是互補？"
    a: "完全互補。零額外資料下，MFT 在 7K GSM8K 上即可追平 46K RFT-100（Llama-2-7B：47.1 vs 47.6），於 Llama-2-13B 更勝過 47K RFT-100（56.2 vs 55.2）；直接套用在擴增語料上後，還能於 RFT-100 再漲 +3.8 至 +5.2，於 MetaMathQA（Llama-2-7B：66.5 升至 69.0）與 MathInstruct（56.2 升至 59.8）持續帶來 +3.5 與 +3.6 的增益。"
  - q: "推理任務上有效的正則化須滿足哪兩條原則？"
    a: "在系統比較 Dropout、NEFTune、Scheduled Sampling 與 MaskedLM 後，我們歸納出兩項關鍵條件：（1）只對目標思維鏈中的部分 token 注入雜訊，切勿擾動全部 token 或題幹本身（全 token 加噪或遮罩題幹會跌落至 30.6–41.3）；（2）被加噪位置須盡量抹除語意殘留（[mask]、隨機詞表替換、全零 Dropout 或高強度雜訊均穩定落在 46.5–47.2）。"
  - q: "實務訓練 MFT 時應如何設定遮罩比例與排程？"
    a: "預設 p = 0.4 即可穩健運作；若欲嘗試較高遮罩率（最高至 0.8），從 0 開始線性預熱（linear warm-up）可避免固定高遮罩造成的崩盤。由於去噪學習需要略多步數，10K 以下資料集建議訓練 10 個 epoch，較大語料則採 5 個 epoch。"
bibtex: |
  @inproceedings{chen2024masked,
    title={Masked Thought: Simply Masking Partial Reasoning Steps Can Improve Mathematical Reasoning Learning of Language Models},
    author={Chen, Changyu and Wang, Xiting and Lin, Ting-En and Lv, Ang and Wu, Yuchuan and Gao, Xin and Wen, Ji-Rong and Yan, Rui and Li, Yongbin},
    booktitle={Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2024},
    url={https://arxiv.org/abs/2403.02178}
  }
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh-tw/"
    note: "協同訓練生成式驗證器，以分步自然語言回饋精準糾偏推理軌跡。"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的任務採樣、軌跡引導與評分標準協同演化框架。"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh-tw/"
    note: "面向主觀偏好歧義的免標註動態獎勵邊界校準。"
---

多步數學推理幾乎沒有容錯空間：一個細微的算術失誤或遺漏條件，就足以讓整條推導鏈骨牌般崩解。因此，主流強化推理的方法多半把力氣花在取得更昂貴、更乾淨的監督訊號——人工細部標註、透過 GPT-4（`MathInstruct`）或 GPT-3.5-Turbo（`MetaMathQA`）蒸餾解題軌跡，或者大規模拒絕採樣（`RFT`）。

在 **Masked Thought**（ACL 2024）中，我們反其道而行：不依賴任何外部強模型或新增樣本，而是主動在訓練期對思維鏈輸入端注入**離散雜訊**。只需在標準監督微調（SFT）中改動幾行程式碼，**Masked thought Fine-Tuning（MFT）** 便會隨機遮罩推理步驟裡的部分 token，同時仍以未變動的真實解答作為預測目標。單靠原始 7K GSM8K 微調 Llama-2-7B，MFT 就將 GSM8K 準確率由 **41.6 推升至 47.1（+5.5）**，並在夾雜干擾語句的 **GSM-IC** 上由 **48.0 躍升至 59.2（+11.2）**——不額外產生任何一條訓練資料，表現便直追 46K 規模的自採樣 RFT 流程。

---

## 教師強制訓練如何悄悄養出「短視捷徑」

對講求精確推導的思維鏈加入雜訊，為何反而越學越準？關鍵出在標準 SFT 誘發的**距離偏置（distance bias）**——即暴露偏置（exposure bias）於多步推理場景的具體體現。

在 SFT 訓練下，模型讀到的每一個前置思維鏈 token 都是無懈可擊的標準解答。由於 Transformer 允許序列中任意兩個 token 直接互動，模型很快便學會偷懶的捷徑：直接抓取緊鄰前幾步的算式與字句往下推，而不必時時回頭核對原始題幹與早期前提。然而一旦進入推論階段，前文全由模型自行生成；只要近處幾步出現輕微改寫、漏條件或小算錯，過度依賴局部線索的模型便會沿著錯誤慣性一路偏離。

為了量化這種相依結構的轉變，我們依序擾動序列中的數字 token，觀察後續哪些 token 的輸出隨之變動。如圖 1 所示，標準 SFT 的相依 token 對高度集中在 `10–100` token 的短距離區間；改用 MFT 後，短距離相依顯著下降，而 `100–200` 與 `200–400` token 的長距離相依明顯增加，同時思維鏈對原始題幹的依賴度全面抬升。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/dist.png' | relative_url }}" alt="SFT 與 MFT 於思維鏈內部不同距離區間之相依 token 對數量比較長條圖">
  <figcaption><strong>圖 1：</strong>思維鏈內部數字 token 對的相依距離分布。標準 SFT 明顯偏向近距離相依（10–100 token），而 MFT 則將重心轉往更長距離的相依關係（100–400 token），並同步強化與原始題幹前提的連結。</figcaption>
</figure>

一項簡單的前綴竄改測試讓差異更直觀：針對第一步應為 `16 - 3 = 13` 的題目，當我們刻意將前綴改寫為 `"16 eggs/day - n eggs/day"`（$n \in \{0,\dots,9\}$）時，標準 SFT 有 **90%** 的機率順著遭竄改的局部前綴往下算（僅 `0.1` 忠於題幹 `16 - 3`）；相對地，採隨機詞表遮罩的 MFT（`m = 0, r = 1`）完全不受近端干擾誤導，堅守原始題幹前提 `16 - 3` 的比例高達 **100%**（`1.0`）。

---

## 統一的 Token 雜訊視角與兩條正則化原則

MFT 維持與標準 SFT 幾乎一致的訓練流程：監督標籤仍為完整的真實解答 $$w^{gt}$$，且題幹部分絕不遮罩（推論時題目條件本身無誤），僅對目標思維鏈的部分輸入 token 施加擾動：

$$\mathcal{L}_{\text{MFT}} = -\sum_{t=1}^{T} \log p\big(w_t^{gt} \mid w_{1:t-1}^{s}\big)$$

$$w_i^{s} = \begin{cases} f(w_i^{gt}, n_i), & \text{if } M_i = 1 \\ w_i^{gt}, & \text{otherwise} \end{cases}, \qquad M_i \sim \text{Bernoulli}(p), \qquad n_i \sim \mathcal{N}$$

將 Dropout、NEFTune、Scheduled Sampling 與 MaskedLM 納入同一套雜訊注入框架，於 Llama-2-7B / GSM8K（固定序列加噪機率 $p = 0.4$）展開消融後，我們歸納出左右推理正則化成敗的**兩條核心原則**：

1. **只對部分推理步驟加噪——切勿擾動全部 token，也不可遮罩題幹。** 若對所有位置全面加噪（$$M_i = 1$$），Dropout（`32.9–40.3`）與 NEFTune（`40.6–41.3`，$\alpha = 100$ 時更崩落至 `1.8`）皆低於 `41.6` 的 SFT 基線；若遮罩題幹來源 token，準確率同樣急墜（$p = 0.2$ 時 `36.3`，$p = 0.6$ 時 `30.6`）。
2. **盡可能抹除被加噪位置的語意提示。** 當擾動限定於目標思維鏈的部分 token 後，關鍵在於該位置是否徹底失去局部語意線索，而非特定雜訊分布。溫和擾動幾乎毫無助益（局部 Dropout $q = 0.1$ 僅 `39.0`；低溫 Scheduled Sampling $\tau = 0.1$ 為 `41.7`）；一旦語意清空到位，各種方法便不約而同收斂至相近高點：`[mask]` 替換達 `46.7`、隨機詞表替換達 `47.1`、整維歸零 Dropout（$q = 1$）達 `46.5`、高尺度 NEFTune（$\alpha = 1{,}000$）達 `47.2`、高溫 Scheduled Sampling（$\tau = 100$）達 `47.1`。

透過在訓練期隨機剪枝 Transformer 的推理相依圖，MFT 封堵了局部樣式比對的捷徑，迫使每一步推導都主動回頭整合題幹與早期步驟的可靠依據。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/mask_rate.png' | relative_url }}" alt="Llama-2-7B 於 GSM8K 上不同遮罩比例下固定遮罩、線性預熱遮罩與 SFT 基線之準確率曲線">
  <figcaption><strong>圖 2：</strong>Llama-2-7B（GSM8K）對遮罩比例的敏感度分析。固定遮罩率在 0.2–0.6 之間表現穩健，但推高至 0.8 時會劇烈崩跌；加入自 0 開始的線性預熱（warm-up）後，即使遮罩率達 0.8 仍穩定維持於 0.46–0.47。</figcaption>
</figure>

---

## 五大語料、雙底座模型與抗干擾基準全面實測

我們橫跨原始人工標註（`GSM8K`、`MATH`）、自採樣擴增（`GSM8K-RFT-100`、`GSM8K-RFT-U33`）與大模型蒸餾（GPT-4 CoT + PoT 建構的 `MathInstruct`、GPT-3.5-Turbo 建構的 `MetaMathQA`）共**五個訓練資料集**，在 **Llama-2（7B / 13B）** 與 **Mistral-7B** 上進行系統驗證，主表皆為三次隨機種子的零樣本平均結果。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">MFT 於五大數學語料、RFT 協同、抗干擾 GSM-IC 與雜訊消融之表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="main">五大語料 GSM8K &amp; MATH</button>
      <button class="w-btn" type="button" data-w-tab="rft">零額外資料 vs. RFT 協同</button>
      <button class="w-btn" type="button" data-w-tab="gsmic">抗干擾能力（GSM-IC）</button>
      <button class="w-btn" type="button" data-w-tab="reg">雜訊設計原則消融</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="main">
    <div class="bar-row"><div class="bar-meta"><span><strong>Mistral-7B · MetaMathQA (395K) — MFT</strong>（MATH 29.0 vs. SFT 28.2）</span><strong>79.5 (+1.5)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral-7B · MetaMathQA (395K) — SFT</span><strong>78.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Mistral-7B · MathInstruct (262K) — MFT</strong>（MATH <strong>41.0</strong> vs. SFT 39.6）</span><strong>77.0 (+2.1)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral-7B · MathInstruct (262K) — SFT</span><strong>74.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MetaMathQA (395K) — MFT</strong>（MATH 20.8 vs. SFT 19.8）</span><strong>69.0 (+3.5)</strong></div><div class="bar-track"><div class="bar-val" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MathInstruct (262K) — MFT</strong>（MATH 30.4 vs. SFT 28.8）</span><strong>59.8 (+3.6)</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · GSM8K (7K) — MFT</strong>（對比 SFT 41.6）</span><strong>47.1 (+5.5)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:57%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="rft">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · RFT-100 (47K) + MFT</strong> — GSM8K</span><strong>60.4 (+5.2)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · GSM8K (7K) + MFT</strong> — 零新增資料勝過 47K RFT SFT</span><strong>56.2 (+3.5)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · RFT-100 (47K) + SFT（7K SFT 為 52.7）</span><strong>55.2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · RFT-100 (46K) + MFT</strong> — GSM8K</span><strong>51.4 (+3.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · RFT-100 (46K) + SFT</span><strong>47.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · GSM8K (7K) + MFT</strong> — 零新增資料追平 46K RFT</span><strong>47.1 (+5.5)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · GSM8K (7K) + SFT 基線</span><strong>41.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="gsmic">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-13B · MFT</strong> — GSM-IC（58K 含干擾題）· GSM8K 56.2</span><strong>69.1 (+10.3)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · RFT-100 — GSM-IC · GSM8K 55.2</span><strong>63.3 (+4.5)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-13B · SFT — GSM-IC · GSM8K 52.7</span><strong>58.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B · MFT</strong> — GSM-IC · GSM8K 47.1</span><strong>59.2 (+11.2)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · RFT-100 — GSM-IC · GSM8K 47.6</span><strong>52.2 (+4.2)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B · SFT — GSM-IC · GSM8K 41.6</span><strong>48.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:55%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="reg">
    <div class="bar-row"><div class="bar-meta"><span><strong>局部思維鏈 NEFTune（α = 1000, p = 0.4）</strong> — 徹底抹除局部語意</span><strong>47.2 (+5.6)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MFT MaskedLM（m = 0, r = 1 隨機詞 / m = 1, r = 0 [mask]）</strong></span><strong>47.1 / 46.7</strong></div><div class="bar-track"><div class="bar-val sage" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>局部 Scheduled Sampling（τ = 100）/ 局部 Dropout（q = 1）</span><strong>47.1 / 46.5</strong></div><div class="bar-track"><div class="bar-val" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>標準 SFT 基線（Llama-2-7B，GSM8K）</span><strong>41.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>全 Token NEFTune（α = 5）/ 全 Token Dropout（q = 0.5）</span><strong>41.3 / 39.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>遮罩源題幹 Token（Dropout q = 1, p = 0.2 / 0.6）</span><strong>36.3 / 30.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:52%"></div></div></div>
  </div>
</div>

除主表分數外，還有三項值得留意的細部觀察：

- **樣本效率同步提高，而非單純仰賴更長訓練。** 在 `Mistral-7B + MathInstruct` 上對齊相同訓練步數（圖 3），MFT 從第 500 步一路領先 SFT 至第 5,000 步，展現更佳的樣本效率與更高上限，且對涵蓋程式推導（Program-of-Thought）的資料同樣有效。
- **面對干擾資訊時展現壓倒性韌性。** 在塞入無關干擾句的 **GSM-IC**（58K 題）上，MFT 於 Llama-2-7B 與 13B 分別暴衝 **+11.2**（`48.0 → 59.2`）與 **+10.3**（`58.8 → 69.1`），大幅甩開仰賴數萬筆自採樣軌跡的 RFT-100（僅 `+4.2` / `+4.5`）。更紮實的題幹相依性，在雜訊真實環境中回饋尤為顯著。
- **中間步驟更紮實，且精準對應推理結構。** 透過 GPT-4 抽檢 200 題 GSM8K 的分步正確性，MFT 將步驟準確率由 `0.516` 提升至 `0.540`，且未抬高「過程有誤卻矇對答案」的偽陽性（`3` vs `2`）。於涵蓋物理、生物、化學等跨領域科學推理基準（`MMLU-S`、`GPQA`、`ARC`、`BBH`）上，搭配多元指令集（`MathInstruct`）可將 Mistral-7B 均分由 `49.1` 推至 **51.6（+2.5）**、Llama-2-7B 由 `40.0` 推至 **40.9（+0.9）**；反之，單一改寫資料（`MetaMathQA` + Mistral-7B：`51.4 → 50.1`）與非推理對話集（`Alpaca`：`23.00` vs `23.00`）亦佐證 MFT 並非靠拉長回覆取巧，而是專精於高相依結構的推理學習。

<figure class="blog-figure">
  <img src="{{ '/images/blog/masked-thought/trend.png' | relative_url }}" alt="Mistral-7B 於 MathInstruct 微調期間 SFT 與 MFT 隨訓練步數變化之 GSM8K 準確率曲線">
  <figcaption><strong>圖 3：</strong>Mistral-7B 於 MathInstruct（MAmmoTH）隨訓練步數演進的 GSM8K 準確率。MFT 在整條優化軌跡上持續領先 SFT，兼具更高的樣本效率與更高的收斂天花板。</figcaption>
</figure>

---

## 面向推理模型微調的實務啟示

Masked Thought 點出一個常被低估的訓練現象：標準教師強制之所以在推理微調上留下大片未開發空間，往往只是因為局部捷徑過於垂手可得。

- **遮罩思維鏈，保持題幹原樣。** 維持題目本身清晰無噪，僅對約 40% 的思維鏈輸入 token 隨機遮罩（高遮罩率搭配線性預熱），幾乎零實作門檻即可於各式數學資料集上穩定換取 `+1.5` 至 `+5.5` 的增益。
- **把正則化與資料擴增當作雙引擎而非二選一。** 零新增資料時 MFT 即足以媲美甚至超越 46K–47K 的 RFT-100，疊加在 RFT、MetaMathQA 或 MathInstruct 上仍能額外再添 `+1.5` 至 `+5.2` 的實質進展。
- **從相依結構檢視正則化效果。** 評測多步推理模型時，單看乾淨基準容易掩蓋短視過擬合；納入長距離前提相依診斷與抗干擾測試（如 `GSM-IC`），能更早看清模型究竟是真正讀懂題目，還是只在順著前文慣性接龍。

完整 ACL 2024 論文請見 [arXiv:2403.02178](https://arxiv.org/abs/2403.02178)，程式碼已開源於 [github.com/ChangyuChen347/MaskedThought](https://github.com/ChangyuChen347/MaskedThought)。
