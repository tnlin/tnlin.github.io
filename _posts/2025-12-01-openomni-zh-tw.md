---
layout: post
featured: true
category_key: speech
category_label: "語音與多模態"
title: "OpenOmni：以文字為樞紐的零樣本全模態對齊與即時情感語音合成"
seo_title: "OpenOmni（NeurIPS 2025）：以文字為樞紐的零樣本全模態對齊與即時情感語音合成"
subtitle: "高品質圖像-語音-文字三模態資料稀缺、自回歸語音合成延遲高，開源全模態模型語調也多半生硬平淡。OpenOmni 以大語言模型的文字空間為樞紐實現近零樣本全模態對齊，7B 模型在 OmniBench 超越 7×8B 的 VITA 近 4 分，並於不到 1 秒內合成情感語音。"
card_summary: "以文字為樞紐的兩階段全模態對齊，結合 MoE-CTC 串流語音解碼器與情感 DPO，7B 規模在 OmniBench 超越 VITA 4 分並實現亞秒級情感語音合成。"
last_modified_at: 2026-12-26 10:00:00 +0800
date: 2025-12-01 08:50:00 +0800
permalink: /blog/openomni-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2025"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/openomni/cover.jpg
cover_alt: "半透明多面水晶稜鏡將聲波波形、光學鏡頭光圈與幾何文字平面匯聚為溫暖流動的情感語音波紋"
description: "NeurIPS 2025 論文 OpenOmni 研究文章：以語言為樞紐的近零樣本全模態對齊、MoE-CTC 即時串流語音解碼器與面向自感知情感語音的 CTC-DPO。"
keywords: ["OpenOmni", "全模態大模型", "零樣本對齊", "情感語音合成", "CTC-DPO", "OmniBench", "NeurIPS 2025", "林廷恩"]
tags: ["全模態大模型", "情感語音", "零樣本對齊", "NeurIPS 2025"]
publication: openomni
translations:
  - label: "English"
    lang: "en"
    url: "/blog/openomni/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/openomni-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/openomni-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/openomni/"
  - lang: "zh-Hans"
    url: "/blog/openomni-zh/"
  - lang: "zh-Hant"
    url: "/blog/openomni-zh-tw/"
  - lang: "x-default"
    url: "/blog/openomni/"
faqs:
  - q: "OpenOmni 如何在缺乏大規模三模態資料的情況下實現全模態理解？"
    a: "OpenOmni 以文字作為語意樞紐：先於凍結 LLM 的狀態下完成語音-文字對齊，再透過圖文預訓練與指令微調完成圖像-文字對齊。由於語意相近的語音與文字於隱藏空間高度重合，視覺理解能力得以近零樣本遷移至語音視覺互動。"
  - q: "OpenOmni 參數規模遠小於 VITA，為何在全模態基準反而領先？"
    a: "在 OmniBench 上，OpenOmni（7B，1.7M 指令資料）取得 37.40 綜合分數，領先三模態訓練的 VITA（7×8B，5M 資料，33.45）近 4 分，亦優於 VITA-1.5（33.48）；於 AV-Odyssey 基準更在無音視訊聯合訓練下達 32.8（VITA 為 26.4）。"
  - q: "OpenOmni 如何同時達成亞秒級即時語音合成與情緒表現力？"
    a: "模型採用輕量級串流語音解碼器（Qwen2.5-0.5B-Instruct），搭配文字引導模組（TGM）與 4 專家 MoE 層進行非自回歸 CTC 解碼，不到 1 秒即可生成長達 30 秒語音（較自回歸快 5 倍以上）；再於 EO2S-9K 進行 CTC-DPO，將中英雙語情緒分類準確率平均提升 7.7%（中文 +12.5%，英文 +2.8%）。"
  - q: "OpenOmni 開源了哪些資料集與資源？"
    a: "團隊開源 O2S-300K（基於 MMEvol 與 UltraChat 合成的 8,000 小時中英雙語語音生成資料集）、EO2S-9K（涵蓋九類情緒的多輪情感語音偏好資料集）以及完整訓練程式碼與模型權重。"
related_links:
  - title: "OmniCharacter（ACL 2025）"
    url: "/blog/omnicharacter-zh-tw/"
    note: "基於 OpenOmni 底座建構的沉浸式語音-語言協同角色扮演代理人。"
  - title: "MMEvol（ACL 2025 Findings）"
    url: "/blog/mmevol-zh-tw/"
    note: "為 OpenOmni 圖文指令微調提供高品質資料的多模態指令演化框架。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh-tw/"
    note: "面向自然口語互動的全雙工話輪切換、回饋語與打斷偵測。"
---

把鏡頭對準機場裡密密麻麻的航班資訊看板，開口問一句：「我這班飛機換登機口了嗎？」助手要聽懂問題、看懂螢幕，再把回答說出來。要收集大量同時包含這三種資訊的訓練樣本，成本很高。

我們有兩類更容易收集的資料。語音逐字稿把聲音和文字配在一起，圖片描述把畫面和文字配在一起。**能不能靠共同的文字，讓模型把聽到的問題和看到的畫面關聯起來？**

在 **OpenOmni** 中，我們從語音語言模型出發，加入圖文任務訓練，再用串流語音解碼器把回答說出來，並訓練它表達情緒。機場場景用來說明問題。下面的實驗分別檢驗多模態理解和語音生成。

---

## 以語言為樞紐的近零樣本全模態對齊

傳統全模態訓練往往假設必須收集大量圖像-語音-文字三元組 $$\mathcal{D}_{\text{o}} = \{(\mathbf{x}^{\text{v}}_i, \mathbf{x}^{\text{s}}_i, \mathbf{x}^{\text{t}}_i)\}_{i=1}^{K}$$。然而實務上，成對的語音-文字資料 $$\mathcal{D}_{\text{s-t}}$$ 與圖文資料 $$\mathcal{D}_{\text{v-t}}$$ 無論規模或品質都遠勝三模態語料。

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/overview.png' | relative_url }}" alt="OpenOmni 核心設計總覽：文字樞紐漸進式對齊、文字與語音平行生成以及直接情感語音偏好最佳化">
  <figcaption><strong>圖 1：</strong>OpenOmni 核心設計。（a）以文字為樞紐，令圖文對齊與語音對齊近零樣本泛化至語音視覺推理；（b）實現文字與離散語音單元的平行生成；（c）透過情感 DPO 使語音韻律自然契合對話語境。</figcaption>
</figure>

OpenOmni 以 **Qwen2.5-7B-Instruct** 為主幹，分別整合 **CLIP-ViT-L**（$$h_{\text{v}}$$）與 **Whisper-large-v3**（$$h_{\text{s}}$$），將全模態對齊拆分為兩個漸進階段：

1. **語音-文字對齊（40 GPU 小時，凍結 LLM）：** 將音訊特徵 $$h_{\text{s}}(\mathbf{x}^{\text{s}})$$ 取代對應文字輸入 LLM，於 WeNetSpeech、LibriSpeech、AIShell-4 與 O2S-300K 短回覆片段組成的 8,000 小時雙語資料上訓練語言建模目標：
   $$\mathcal{L}_{\text{s-t}}(\phi, \mathcal{D}_{\text{s-t}}) = -\sum_{i=1}^{M} \log p_{\phi}\!\left(\mathbf{x}^{\text{t}}_i \mid h_{\text{s}}(\mathbf{x}^{\text{s}}_i)\right)$$
   由於語音與文字天生具有明確的時間對應關係，凍結 LLM 即可低成本把語音表徵錨定在文字流形上，且不損及既有語言能力。
2. **圖像-文字對齊（80 + 500 GPU 小時）：** 先凍結 LLM 於 LLaVA-Pretrain-595K 預訓練視覺投影層（$$\mathcal{L}_{\text{v-t}}$$），接著解凍 LLM 在精煉的 1.7M 混合指令集（**MMEvol** 與 O2S-300K）上進行指令微調：
   $$\mathcal{L}^{\text{I}}_{\text{v-t}}(\theta, \mathcal{D}^{\text{I}}_{\text{v-t}}) = -\sum_{i=1}^{L} \log p_{\theta}\!\left(\mathbf{x}^{\text{t,a}}_i \mid h_{\text{v}}(\mathbf{x}^{\text{v}}_i), f_{\text{LLM}}(\mathbf{x}^{\text{t,q}}_i)\right)$$

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/framework.png' | relative_url }}" alt="OpenOmni 三階段漸進式訓練流程：語音-文字對齊、圖像-文字對齊與文字引導語音生成">
  <figcaption><strong>圖 2：</strong>漸進式三階段訓練框架。相較聯合訓練所需的 90GB × 8 記憶體，分階段策略將峰值顯存壓低至 40GB × 8，同時維持同等甚至更佳的全模態效能。</figcaption>
</figure>

一旦語音與圖像都錨定到同一文字語意空間，即使視覺指令微調期間完全沒看過語音提問，模型面對「圖像 $$\mathbf{x}^{\text{v}}$$ + 語音提問 $$\mathbf{x}^{\text{s,q}}$$」仍能展現出色的近零樣本跨模態推理能力。

---

## 亞秒級串流語音解碼與自感知情感 DPO

為了省去外掛 TTS 的延遲開銷，OpenOmni 凍結 7B 全模態主幹，掛載輕量化 **Qwen2.5-0.5B-Instruct** 語音解碼器，並於 MMEvol 與 UltraChat 合成的 8,000 小時雙語資料集 **O2S-300K** 上訓練。兩項關鍵設計確保平行語音生成又快又穩：

- **文字引導模組（TGM）：** 透過交叉注意力融合 LLM 隱藏狀態與回覆文字特徵，同時加速自回歸（AR，GLM4-Voice 16K 詞表）與非自回歸（NAR，CosyVoice 6K 詞表）兩種解碼模式的收斂。
- **MoE 穩定化的 CTC 解碼：** 以單一 FFN 訓練雙語非自回歸 CTC 語音解碼極易崩潰（WeNetSpeech Test_Net CER 高達 `113.6`，LibriSpeech test-clean WER 高達 `87.8`）。改採 **4 專家混合專家（MoE）模組**後，中英變長序列的訓練衝突大幅消弭（CER 降至 `6.4`、WER 降至 `3.8`），讓 NAR 模式於 **1 秒內即可生成長達 30 秒語音**，較自回歸方案提速 **5 倍以上**：

$$\mathcal{L}_{\text{CTC}}(\psi, \mathcal{D}^{\text{I}}_{\text{o-s}}) = -\log \sum_{\mathbf{A} \in \Delta(\mathbf{x}^{\text{u,a}})} \prod_{i} p_{\psi}\!\left(\mathrm{x}^{\text{u,a}}_i \mid \mathbf{o}\right)$$

<figure class="blog-figure">
  <img src="{{ '/images/blog/openomni/decoder.png' | relative_url }}" alt="OpenOmni 語音解碼器內部結構：文字引導模組 TGM、四專家門控 MoE、上採樣與多層 Transformer 搭配 CTC 損失">
  <figcaption><strong>圖 3：</strong>串流語音解碼器內部架構。隱藏狀態經由 TGM、4 專家門控 MoE、上採樣與多層 Transformer，以端到端 CTC 損失直接預測離散語音單元。</figcaption>
</figure>

進一步地，我們依據普拉奇克情緒輪建構涵蓋九類情緒的雙語多輪情感語音偏好資料集 **EO2S-9K**：將貼合對話語境的情感條件語音設為優選樣本 $$\mathbf{y}_{\text{w}}$$，無條件中性語音設為劣選樣本 $$\mathbf{y}_{\text{l}}$$。僅需 **8 GPU 小時**的 **CTC-DPO** 微調，語音解碼策略 $$\pi_{\ast}$$ 即可依據對話上下文自發切換喜怒哀樂，完全不需額外控制模組：

$$\mathcal{L}_{\text{CTC-DPO}} = -\mathbb{E}_{(\mathbf{x}, \mathbf{y}_{\text{w}}, \mathbf{y}_{\text{l}})} \left[ \log \sigma\!\left(\beta \log \frac{\pi_{\ast}(\mathbf{y}_{\text{w}} \mid \mathbf{x})}{\pi_{\text{ref}}(\mathbf{y}_{\text{w}} \mid \mathbf{x})} - \beta \log \frac{\pi_{\ast}(\mathbf{y}_{\text{l}} \mid \mathbf{x})}{\pi_{\text{ref}}(\mathbf{y}_{\text{l}} \mid \mathbf{x})}\right) \right]$$

---

## 全模態、視覺語言與雙語情感語音實測

我們在全模態基準（**OmniBench**、**AV-Odyssey**）、八項視覺語言基準、雙語語音辨識與合成（**AIShell-2**、**LibriSpeech**）以及由 Emotion2Vec 評估的情感語音測試集（**EO2S-9K**）上進行完整實測。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">OpenOmni 在全模態理解、視覺語言、情感語音與語音收發上的表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="omni">OmniBench 與 AV-Odyssey</button>
      <button class="w-btn" type="button" data-w-tab="vlm">視覺語言基準（開源）</button>
      <button class="w-btn" type="button" data-w-tab="emo">情感語音（EO2S-9K）</button>
      <button class="w-btn" type="button" data-w-tab="speech">雙語 S2T / T2S（↓）</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="omni">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni（7B）</strong> — 故事描述 45.65 · 環境理解 48.23 · AV-Odyssey <strong>32.8</strong></span><strong>37.40 OmniBench</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5（7B）— 三模態聯合訓練</span><strong>33.48 OmniBench</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA（7×8B，5M 資料）— 環境 43.97 · AV-Odyssey 26.4</span><strong>33.45 OmniBench</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Baichuan-Omni（7B，8M 指令資料）</span><strong>33.25 OmniBench</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UnifiedIO2-XLarge（3.2B）— 實體辨識 31.75</span><strong>29.16 OmniBench</strong></div><div class="bar-track"><div class="bar-val muted" style="width:75%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Video-SALMONN（13B）/ AnyGPT（7B）— AV-Odyssey（AnyGPT）26.1</span><strong>26.53 / 7.01</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="vlm">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni（7B，1.7M IT，支援語音收發）</strong> — MMB-CN <strong>76.4</strong> · MMStar <strong>52.3</strong> · MathVista <strong>52.7</strong></span><strong>76.2 MMB / 46.7 MMMU</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol（7B，1.5M IT，無語音）— MMB-CN 74.3 · MMStar 51.6 · MathVista 52.4</span><strong>74.6 MMB / 45.1 MMMU</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA（7×8B，5M IT，支援語音）— MMB-CN 71.4 · HallBench 39.7 · MathVista 44.9</span><strong>74.7 MMB / 45.3 MMMU</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Cambrian-1（8B，7M IT，無語音）— MMStar 50.7 · HallBench 34.3 · MathVista 47.0</span><strong>64.2 RWQA / 41.8 MMMU</strong></div><div class="bar-track"><div class="bar-val muted" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Baichuan-Omni（7B，8M IT，權重開源）— MMB-CN 74.9 · MathVista 51.9</span><strong>76.2 MMB / 47.3 MMMU</strong></div><div class="bar-track"><div class="bar-val" style="width:94%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="emo">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni + CTC-DPO（中文）</strong> — 悲傷 90.7 · 恐懼 78.4 · 憤怒 96.6 · 中性 97.1</span><strong>70.4% (+12.5%)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni 基礎版（中文）— 悲傷 60.2 · 恐懼 54.8 · 憤怒 89.7 · 中性 92.3</span><strong>57.9%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni + CTC-DPO（英文）</strong> — 開心 60.6 · 悲傷 77.3 · 驚訝 13.9 · 中性 94.6</span><strong>65.4% (+2.8%)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:87%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenOmni 基礎版（英文）— 開心 57.5 · 悲傷 75.6 · 驚訝 7.5 · 中性 91.9</span><strong>62.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:83%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="speech">
    <div class="bar-row"><div class="bar-meta"><span><strong>OpenOmni（7B）</strong> — LibriSpeech clean S2T <strong>3.1</strong> / T2S <strong>2.6</strong> · other <strong>4.1</strong> / <strong>5.6</strong> · AIShell-2 Dev <strong>6.8</strong> / <strong>7.3</strong></span><strong>3.1 / 2.6 WER ↓</strong></div><div class="bar-track"><div class="bar-val warm" style="width:28%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA-1.5（7B）— LibriSpeech clean S2T 3.4 · test-other S2T 7.5</span><strong>3.4 S2T WER ↓</strong></div><div class="bar-track"><div class="bar-val" style="width:36%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EMOVA（7B）— LibriSpeech clean S2T 4.0 / T2S 3.4 · AIShell-2 Dev 10.3 / 7.9</span><strong>4.0 / 3.4 WER ↓</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>VITA（7×8B）— LibriSpeech clean S2T 8.1 · test-other S2T 18.4</span><strong>8.1 S2T WER ↓</strong></div><div class="bar-track"><div class="bar-val muted" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AnyGPT（13B）— LibriSpeech clean S2T 8.5</span><strong>8.5 S2T WER ↓</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
  </div>
</div>

---

## 建構開源全模態模型的實務啟發

OpenOmni 驗證了一條在有限算力與資料預算下打造高效能全模態系統的務實路徑：

- **解耦的雙模態漸進對齊比硬湊三模態資料更有效率。** 以語言為樞紐依序完成語音-文字與圖像-文字對齊，7B 模型全程僅需 `664` GPU 小時（8 × A100-80G），就能在 OmniBench（`37.40` vs `33.45`）與 AV-Odyssey（`32.8` vs `26.4`）全面超越 7×8B 的三模態基線 VITA。
- **MoE 路由是穩定雙語非自回歸 CTC 語音解碼的關鍵。** 單一 FFN 在中英混合長短句下難以收斂（WER/CER 均超過 `87`），擴展至 4 專家後便能穩定支撐亞秒級平行語音合成（LibriSpeech clean T2S WER `2.6`）。
- **直接偏好最佳化同樣適用於離散語音單元。** 僅於 `EO2S-9K` 訓練 8 GPU 小時的 CTC-DPO，便能在不增加推論成本的前提下將情緒準確率平均拉升 `7.7%`（中文提升 `12.5%`，悲傷語調準確率由 `60.2%` 躍升至 `90.7%`）。

### 如何解讀這些結果

這裡的近零樣本指的是經過語音和文字、影像和文字的配對訓練之後，模型能跨模態遷移能力。訓練時模型接觸過語音和影像。另外，語音合成延遲只佔使用者等待回答時間的一部分。

歡迎閱讀 NeurIPS 2025 完整論文 [arXiv:2501.04561](https://arxiv.org/abs/2501.04561)，瀏覽開源程式碼 [GitHub](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/OpenOmni)，或至 [Hugging Face](https://huggingface.co/Tongyi-ConvAI/OpenOmni) 下載模型權重與資料集。
