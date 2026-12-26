---
layout: post
featured: false
category_key: rl
category_label: "強化學習"
title: "Attention Buckets：交錯 RoPE 注意力波形以強化大語言模型工具呼叫與上下文感知"
seo_title: "Attention Buckets（ACL 2024）：交錯 RoPE 注意力波形以強化大語言模型工具呼叫"
subtitle: "在長上下文裡稍微移動一段 API 文件的位置，大語言模型就可能突然漏掉工具呼叫。我們將這類脆弱性追溯至 RoPE 注意力波形固有的波峰與波谷震盪，並提出免訓練並行推論方法 Attention Buckets，讓 7B 模型在 ToolBench 超越 GPT-4。"
card_summary: "免訓練並行推論透過互補 RoPE 基數，以一條路徑的注意力波峰填補另一條路徑的波谷盲區，推升 ToolLlama-7B 於 ToolBench（71.3% 通過率 / 71.5% 勝率）超越 GPT-4，並同步強化 RAG 效能。"
date: 2024-08-12 08:50:00 +0800
permalink: /blog/attention-bucket-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2024"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "同心黃銅與藍鋼光學環帶將波浪狀入射光束匯聚為均勻平行的金色射線"
description: "ACL 2024 論文 Attention Buckets 研究文章：解析 RoPE 注意力波形波谷導致的工具呼叫位置盲區，透過搜尋互補 RoPE 基數並於推論期並行融合，使 7B 模型在 ToolBench 超越 GPT-4。"
keywords: ["Attention Buckets", "RoPE", "旋轉位置編碼", "工具呼叫", "ToolBench", "上下文感知", "RAG", "大語言模型推論", "ACL 2024", "林廷恩"]
tags: ["工具呼叫", "長上下文", "注意力機制", "ACL 2024"]
paper_title: "Fortify the Shortest Stave in Attention: Enhancing Context Awareness of Large Language Models for Effective Tool Use"
paper_url: "https://arxiv.org/abs/2312.04455"
code_url: "https://github.com/Fiorina1212/Attention-buckets"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/attention-bucket/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/attention-bucket/"
  - lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
  - lang: "x-default"
    url: "/blog/attention-bucket/"
faqs:
  - q: "為何基於 RoPE 的大語言模型會因文件位置略有變動而漏掉關鍵 API 或事實？"
    a: "在旋轉位置編碼（RoPE）中，softmax 前的注意力分數隨相對距離衰減時，會伴隨波峰與波谷交替的震盪波形。Llama-2-chat-7B 上的受控 UUID 鍵值檢索實驗顯示，將同一目標放在波谷始終遜於相鄰波峰——在 K = 50、基數 30,000 時準確率甚至由 51.8% 驟降至 24.4%。"
  - q: "Attention Buckets 如何在不重新訓練的情況下補強注意力短板？"
    a: "於推論階段，Attention Buckets 將輸入上下文複製成 N 份組成一個 batch 並行前向運算，各副本套用搜尋所得的互補 RoPE 基數，確保一條波形的波谷恰好被另一條波形的波峰覆蓋；每一步解碼再依各路徑最大預測機率經 softmax 正規化後加權融合輸出分布。"
  - q: "Attention Buckets 在工具呼叫與檢索增強生成（RAG）基準上表現如何？"
    a: "於 ToolBench 上，Attention Buckets 將 ToolLlama-7B（DFSDT-Retriever）由 67.3% 通過率 / 63.1% 勝率推升至 71.3% / 71.5%，勝過 GPT-4 + DFSDT（71.1% / 70.4%）；在 ToolAlpaca 上將 7B 與 13B 綜合分分別提升 +5.0（達 65.0）與 +4.0（達 74.0）；在 10 文件 RAG 任務則讓 Llama-2-7B 達 NQ 50.3（+1.8）與 WebQA 53.1（+1.4），超越專用問答模型 FiD-XL。"
  - q: "能否將多組 RoPE 波形直接平均成單次前向推論以節省記憶體？"
    a: "不行。於 ToolBench 實測單路徑平均波形變體（AB_once）時，ToolLlama-7B 會由 67.3% 通過率 / 63.1% 勝率崩跌至 56.0% / 45.3%。保留各並行路徑獨立進行自注意力計算，再於分布層級聚合至關重要，且本文所有實驗均可於單張 A100-80G 上並行執行而不犧牲推論速度。"
bibtex: |
  @inproceedings{chen2024fortify,
    title={Fortify the Shortest Stave in Attention: Enhancing Context Awareness of Large Language Models for Effective Tool Use},
    author={Chen, Yuhan and Lv, Ang and Lin, Ting-En and Chen, Changyu and Wu, Yuchuan and Huang, Fei and Li, Yongbin and Yan, Rui},
    booktitle={Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2024},
    url={https://arxiv.org/abs/2312.04455}
  }
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh-tw/"
    note: "協同訓練生成式驗證器，以分步自然語言回饋精準定位並糾偏推理錯誤。"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的任務採樣、軌跡引導與評分標準協同演化框架。"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh-tw/"
    note: "解決多任務順序知識編輯中的跨領域零空間衝突。"
---

打造工具呼叫代理（tool-using agent）時，許多工程師都遇過一個令人頭痛的現象：某份 API 規格明明完整寫在提示詞脈絡裡，模型卻偏偏視而不見導致呼叫失敗；只要把同一份規格在上下文中挪動幾百個 token，模型便瞬間正確執行。在 **Fortify the Shortest Stave in Attention**（ACL 2024）中，我們證實這種位置敏感度並非隨機波動，而是旋轉位置編碼（RoPE）所蘊含的**震盪注意力波形**造成的幾何現象。

為了在不重新訓練任何權重的前提下消弭這類位置盲區，我們提出免訓練推論方法 **Attention Buckets**：在推論期透過多組互補的 RoPE 基數並行處理同一段上下文，讓一條波形落入波谷時恰好由另一條波形的波峰補位。在規模最大的真實 API 基準 **ToolBench** 上，Attention Buckets 將 7B 模型（`ToolLlama-7B`）推升至 **71.3% 通過率與 71.5% 勝率**，超越 **GPT-4**（`71.1%` / `70.4%`），並同步在 ToolAlpaca 與開放域 RAG 繳出亮眼增幅。

---

## 位置盲區源自 RoPE 注意力分數的震盪波形

在採用 RoPE 的主流 Transformer（如 Llama、Qwen、Baichuan）裡，位置 $m$ 的查詢向量 $$q_m$$ 與位置 $n$ 的鍵向量 $$k_n$$ 會分別乘上由 $2 \times 2$ 旋轉塊構成的分塊對角矩陣 $$R_{\theta, m}$$，各維度頻率 $$\theta_i = B^{-2i/d}$$ 由旋轉角基數 $B$ 決定（預訓練預設通常為 $$B_{\text{train}} = 10{,}000$$）：

$$(R_{\theta, m} q_m)^\top (R_{\theta, n} k_n) = q_m^\top R_{\theta, n-m} k_n$$

隨著相對距離 $n - m$ 拉大，softmax 之前的注意力內積並非單調平滑下降，而是在長期衰減趨勢上疊加出一條波峰與波谷交錯的**注意力波形**（圖 1c）。我們於 `Llama-2-7B` 重現 JSON UUID 鍵值檢索任務時，發現檢索準確率隨目標位置索引劇烈起伏（圖 1b），背後正與這條波形緊密連動。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/intro.png' | relative_url }}" alt="JSON UUID 鍵值檢索任務示意、Llama-2-7B 隨目標位置大幅起伏的準確率以及 RoPE 震盪注意力波形">
  <figcaption><strong>圖 1：</strong>(a) 合成 JSON UUID 鍵值檢索設定。(b) Llama-2-7B 的檢索準確率隨目標鍵值對位置索引劇烈震盪。(c) softmax 前的 RoPE 注意力分數隨相對距離呈波峰與波谷交替衰減，落入波谷的關鍵資訊特別容易被模型忽略。</figcaption>
</figure>

為嚴謹分離波峰與波谷的影響，我們在 `Llama-2-chat-7B` 上橫跨五種 RoPE 基數（$10{,}000$ 至 $30{,}000$）與兩種上下文長度（$K = 40$ 與 $K = 50$ 組鍵值對），透過精準填補讓完全相同的目標分別落在上下文中點附近的波峰與波谷位置：

- **全部 10 組受測條件中，波峰準確率皆穩定高於波谷。** $K = 40, B = 10{,}000$ 時波峰 `79.8%` vs 波谷 `76.8%`；$K = 50, B = 10{,}000$ 時為 `47.6%` vs `44.0%`；而在 $K = 50, B = 30{,}000$ 下，波谷準確率甚至由 `51.8%` 急墜至 `24.4%`。
- **不存在適用所有長度的單一最佳基數。** 最優基數會隨脈絡長度漂移——$K = 40$ 以 `15,000` 拿下 `96.6%`，而 $K = 50$ 則換成 `20,000`（`82.6%`）。更現實的是，在真實工具呼叫或 RAG 場景中，我們事前無從得知關鍵參數或證據究竟出現在哪個區段。

---

## 推論期交錯互補波形：為木桶補齊最短的木板

正如木桶效應所言，水總是從最短的那塊木板漏出；任何單一 RoPE 基數都在其波形波谷處藏有「短板」。**Attention Buckets** 採取多桶互補策略：推論時將輸入上下文 $\mathcal{C}$ 複製為 $N$ 份組成並行 batch，完全共用凍結的模型參數，只為每條並行路徑配置不同的 RoPE 基數 $$B_j \in \mathcal{B}_c$$（圖 2）。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/architecture.png' | relative_url }}" alt="標準單基數 Transformer 解碼與 Attention Buckets 多 RoPE 基數並行推論與信心度加權融合架構對照">
  <figcaption><strong>圖 2：</strong>(a) 僅使用單一固定 RoPE 基數（B = 10,000）的標準 Transformer 解碼。(b) Attention Buckets 以多組不同 RoPE 基數（例如 10,000、15,000、20,000）並行前向計算 N 份上下文，再依信心度權重融合下一 token 機率分布。</figcaption>
</figure>

當第 $j$ 條並行路徑的波峰恰好照亮當下所需的 API 說明或檢索段落，它在詞表 $V$ 上預測下一個 token 時便展現更高信心。於第 $k$ 個解碼步，Attention Buckets 以各路徑的最大預測機率量化信心度，經 softmax 正規化為權重 $$\alpha_j$$，再對各路徑機率分布 $$p_j$$ 加權求和得出最終分布 $\hat{p}$：

$$\alpha'_j = \max_{v \in V}\, p(\mathcal{R}_k = v \mid \mathcal{C}, B_j, \mathcal{R}_{1:k-1}), \qquad \alpha_j = \frac{e^{\alpha'_j}}{\sum_{i=1}^{N} e^{\alpha'_i}}, \qquad \hat{p} = \sum_{j=1}^{N} \alpha_j\, p_j$$

互補基數集合 $$\mathcal{B}_c$$ 該如何挑選？我們從預訓練基數 $$B_{\text{min}} = B_{\text{train}}$$ 出發定義離散搜尋空間（絕不選用小於 $$B_{\text{train}}$$ 的基數，以避開分布外旋轉角）：

$$\mathcal{B}_s = \left\{ B_i \;\middle|\; B_i = B_{\text{min}} + i \times S,\; i \in \left(0, \frac{B_{\text{max}} - B_{\text{min}}}{S}\right] \right\}$$

搜尋自 $$\mathcal{B}_c = \{B_{\text{train}}\}$$ 起步，進行 $N - 1$ 輪貪婪選擇：每輪計算候選基數於最大上下文長度內之波峰（與波谷）到現有 $$\mathcal{B}_c$$ 波谷（與波峰）的平均位置距離，挑出距離最短、互補性最高的候選者納入集合。如圖 3 所示，搜尋出的組合（如 $$\{1.00, 1.75, 1.80, 1.90, 2.00, 2.50\} \times 10^4$$）讓波峰與波谷在數千個 token 位置間整齊錯位。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/base_selection.png' | relative_url }}" alt="互補 RoPE 基數搜尋將候選波峰對齊現有波谷之示意圖與六組搜尋基數的堆疊注意力波形">
  <figcaption><strong>圖 3：</strong>(a) RoPE 基數搜尋：候選基數 1 的波峰緊密對準 B<sub>c</sub> 的波谷，互補距離明顯優於候選基數 2。(b) 搜尋出的 6 組基數在 1,000–4,000 相對位置上的堆疊波形，波谷呈斜向錯開，確保沒有任何位置淪為全域盲區。</figcaption>
</figure>

---

## ToolBench、ToolAlpaca 與開放域 RAG 實測

我們在三類高度考驗上下文感知的基準上驗證 Attention Buckets：**ToolBench**（涵蓋 `3,451` 項工具、`16,464` 個真實 RapidAPI 端點與六組跨指令/工具/類目評測）、**ToolAlpaca**（7B 與 13B 模擬工具執行環境）以及 **開放域問答 RAG**（`NaturalQuestions` 3,610 題與 `WebQA` 2,032 題，各搭配 10 篇 DPR 檢索文件）。所有實驗均能於單張 NVIDIA A100-80G GPU 上執行，受惠於 batch 並行化，記憶體充足時不拖慢推論延遲。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">Attention Buckets 於 ToolBench、推論基線對照、ToolAlpaca 與 RAG 之表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="tb">ToolBench（通過率 / 勝率）</button>
      <button class="w-btn" type="button" data-w-tab="inf">推論期方法比較</button>
      <button class="w-btn" type="button" data-w-tab="ta">ToolAlpaca 7B &amp; 13B</button>
      <button class="w-btn" type="button" data-w-tab="rag">RAG（NQ &amp; WebQA）</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="tb">
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolLlama-7B + Attention Buckets（DFSDT-Retriever）</strong> — I2-Inst 84.0/78.0 · I3-Inst 勝率 <strong>89.0</strong></span><strong>71.3 通過 / 71.5 勝率</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GPT-4（DFSDT） — I3-Inst 71.0 / 84.0</span><strong>71.1 通過 / 70.4 勝率</strong></div><div class="bar-track"><div class="bar-val" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolLlama-7B + Attention Buckets（DFSDT）</strong> — 對比基線 66.7 / 60.0</span><strong>68.0 通過 / 69.2 勝率</strong></div><div class="bar-track"><div class="bar-val sage" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama-7B（DFSDT-Retriever）基線</span><strong>67.3 通過 / 63.1 勝率</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT（DFSDT）</span><strong>64.8 通過 / 64.3 勝率</strong></div><div class="bar-track"><div class="bar-val muted" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Text-Davinci-003（DFSDT）/ Claude-2（DFSDT）</span><strong>43.1 / 22.6 通過</strong></div><div class="bar-track"><div class="bar-val muted" style="width:52%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="inf">
    <div class="bar-row"><div class="bar-meta"><span><strong>+ Attention Buckets（AB）</strong> — ToolLlama-DFSDT-Retriever · +4.0 通過 / +8.4 勝率</span><strong>71.3 通過 / 71.5 勝率</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>+ Universal Self-Consistency（USC）</span><strong>68.1 通過 / 65.9 勝率</strong></div><div class="bar-track"><div class="bar-val" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>+ Attention Sorting（ASort）</span><strong>67.8 通過 / 64.6 勝率</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>原始 ToolLlama-DFSDT-Retriever</span><strong>67.3 通過 / 63.1 勝率</strong></div><div class="bar-track"><div class="bar-val muted" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>+ AB<sub>once</sub>（單路徑平均波形）</span><strong>56.0 通過 / 45.3 勝率</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ta">
    <div class="bar-row"><div class="bar-meta"><span>GPT-3.5 — Procedure 77.0 · Response 85.0</span><strong>75.0 綜合</strong></div><div class="bar-track"><div class="bar-val" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolAlpaca-13B + Attention Buckets</strong> — Procedure 75.0 · Response 78.0</span><strong>74.0 (+4.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca-13B 基線 — Procedure 70.0 · Response 73.0</span><strong>70.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>ToolAlpaca-7B + Attention Buckets</strong> — Procedure 69.0 · Response 73.0</span><strong>65.0 (+5.0)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca-7B 基線 — Procedure 63.0 · Response 69.0</span><strong>60.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="rag">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-2-7B + Attention Buckets</strong> — 10 篇 DPR 文件 · NQ <strong>50.3 (+1.8)</strong></span><strong>WebQA 53.1 (+1.4)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B + Attention Sorting（ASort） — NQ 48.9</span><strong>WebQA 52.1</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B 基線 — NQ 48.5</span><strong>WebQA 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-2-7B + Universal Self-Consistency（USC） — NQ 47.6</span><strong>WebQA 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>FiD-XL（3B，專用 ODQA 模型） — NQ 50.1</span><strong>WebQA 50.8</strong></div><div class="bar-track"><div class="bar-val sage" style="width:84%"></div></div></div>
  </div>
</div>

四項消融進一步釐清了方法生效的本質：

- **與各類代理推理框架正交相容。** 在 ToolBench 上，Attention Buckets 無論接在 `ReACT`（`29.0/47.0 → 31.3/50.3`）、`DFSDT`（`66.7/60.0 → 68.0/69.2`）或 `DFSDT-Retriever`（`67.3/63.1 → 71.3/71.5`）之下皆全面進步，跨工具集合的 `I3-Inst.` 勝率更由 `73.0%` 躍升至 `89.0%`。
- **無法壓縮成單次平均波形。** 將 $N$ 條波形直接平均為單次前向運算（$$\text{AB}_{\text{once}}$$）會使 ToolBench 掉到 `56.0%` 通過率 / `45.3%` 勝率，遠遜原模型——證明每條分支必須先維持完整旋轉位置幾何，再於機率分布層級做信心度融合。
- **效能提升源自真正的位置互補，而非押中單一幸運基數。** 於 NQ（10 篇文件）消融中，搜尋所得的四組基數（$$\mathcal{B}_{c1}\text{–}\mathcal{B}_{c4}$$，`50.22%–50.31%`）全數勝過預設單基數 `{1.00}`（`48.56%`）與等差數列基數（$$\mathcal{B}_{A.S.1}$$ `50.19%`、$$\mathcal{B}_{A.S.2}$$ `49.89%`）。更關鍵的是，單獨執行僅 `49.58%` 的 $B = 2.25 \times 10^4$ 加入 $$\mathcal{B}_{c3}$$（`50.22%`）後，仍能將整體推至 **50.31%**（$$\mathcal{B}_{c4}$$），直接驗證了補谷互補效應。
- **免微調跨足 RAG 與模擬工具基準。** 零額外訓練下，Attention Buckets 讓 `Llama-2-7B` 於 NQ（`50.3` vs `50.1`）與 WebQA（`53.1` vs `50.8`）雙雙超越專用問答模型 `FiD-XL`，並將 `ToolAlpaca-13B`（`74.0`）拉近至與 `GPT-3.5`（`75.0`）僅差 1 分。

---

## 在推論階段喚醒大語言模型的潛在上下文感知力

Attention Buckets 傳達了一項令人振奮的工程啟示：許多看似「不會推理」或「工具幻覺」的失誤，其實源於凍結權重內部可於推論期修補的**位置感知盲點**。

- **擴張參數量前先檢視位置編碼幾何。** RoPE 震盪波形必然在長工具清單或多文件 RAG 裡留下波谷；從位置編碼層補齊短板，足以讓 7B 開源模型於 ToolBench 比肩甚至勝過閉源旗艦。
- **基數搜尋應以預訓練基數為下界，並以波峰對齊波谷為目標。** 限制 $$B_{\text{min}} = B_{\text{train}}$$ 可避免分布外旋轉角，而峰谷對齊貪婪搜尋亦穩定優於均勻等差切分。
- **與既有 Agent 與 RAG 管線即插即用。** 由於全程僅運作於解碼時的機率融合階段，Attention Buckets 能直接疊加於 ReACT、DFSDT 樹搜尋、API 檢索器與各類 RAG 系統之上。

完整 ACL 2024 論文請見 [arXiv:2312.04455](https://arxiv.org/abs/2312.04455)，程式碼已開源於 [github.com/Fiorina1212/Attention-buckets](https://github.com/Fiorina1212/Attention-buckets)。
