---
layout: post
title: "單一獎勵模型無法討好所有人：ICLR 2026 Oral（Top 1%）P-GenRM 如何以 8B 超越 70B 與 OpenAI o3"
seo_title: "P-GenRM（ICLR 2026 Oral, Top 1%）深度解析：個人化生成式獎勵模型與測試時用戶擴展"
subtitle: "傳統 RLHF 將多元偏好平均成平庸回應。P-GenRM 提出首個個人化生成式獎勵模型，動態推導情境畫像與加權評分鏈，並借鑑協同過濾設計雙粒度測試時用戶擴展，讓 8B 模型在速度與準確率上全面領先 70B 與 OpenAI o3。"
date: 2026-12-25 09:10:00 +0800
permalink: /blog/p-genrm-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2026"
honor: "Oral · Top 1%"
read_time: "約 8 分鐘閱讀"
math: true
cover: /images/blog/p-genrm/cover.jpg
cover_alt: "P-GenRM 個人化生成式獎勵模型與用戶原型概念插畫"
description: "ICLR 2026 Oral（Top 1%）論文 P-GenRM 繁體中文圖文解析：深入拆解動態情境畫像評分鏈、三階段強化學習訓練框架與雙粒度測試時用戶擴展，如何讓 8B 模型反超 70B 獎勵模型、OpenAI o3 與冷啟動場景下的 Qwen3-235B-A22B。"
keywords: ["P-GenRM", "個人化獎勵模型", "生成式獎勵模型", "GenRM", "Test-Time Scaling", "測試時擴展", "個人化對齊", "RLHF", "ICLR 2026 Oral", "林廷恩", "Qwen-Character"]
tags: ["生成式獎勵模型", "個人化對齊", "測試時擴展", "RLHF", "ICLR 2026 Oral"]
paper_title: "P-GenRM: Personalized Generative Reward Model with Test-time User-based Scaling"
paper_url: "https://arxiv.org/abs/2602.12116"
openreview_url: "https://openreview.net/forum?id=hXNApWLBZG"
code_url: "https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/Character-GenRM"
hf_url: "https://huggingface.co/Tongyi-ConvAI/P-GenRM-8B-PRISM"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/p-genrm/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/p-genrm-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/p-genrm-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/p-genrm/"
  - lang: "zh-Hans"
    url: "/blog/p-genrm-zh/"
  - lang: "zh-Hant"
    url: "/blog/p-genrm-zh-tw/"
  - lang: "x-default"
    url: "/blog/p-genrm/"
faqs:
  - q: "P-GenRM 與傳統獎勵模型及既有個人化方法最大的差異是什麼？"
    a: "傳統 Bradley-Terry 獎勵模型將所有使用者壓縮成單一偏好；既有個人化模型（如 SynthesizeMe、VPL、PAL）則依賴靜態人設或固定評分維度，無法隨情境改變且冷啟動泛化薄弱。P-GenRM 是首個個人化生成式獎勵模型，能依當下對話情境動態生成個人畫像與加權評分準則，並在推論時期結合個體擴展與相似用戶原型擴展。"
  - q: "什麼是「測試時用戶擴展（Test-time User-based Scaling）」？"
    a: "借鑑推薦系統的協同過濾概念，P-GenRM 離線將跨情境用戶偏好聚類並精煉出 50 個用戶原型（User Prototypes）；推論時期同時聚合「個體層級 m 次平行取樣」與「同原型中 n 位最相似用戶的評分」。在 Chatbot Arena 上，16+8=24 次雙粒度擴展即超越 32 次純個體取樣（75.92% vs. 75.59%）。"
  - q: "面對缺乏歷史資料的新用戶（冷啟動），P-GenRM 表現如何？"
    a: "透過用戶原型遷移，P-GenRM 能將稀疏回饋的新用戶快速對齊至最相近的偏好群體。在完全域外的 LaMP-QA 冷啟動基準上，P-GenRM-8B + (Ind-8, Pro-4) 達到 0.638 Spearman 相關係數，超越 Qwen3-235B-A22B（0.619）與 LLaMA-3.1-70B（0.600）。"
  - q: "測試時擴展會不會讓推論延遲過高？"
    a: "不會。受惠於 vLLM 的前綴 KV Cache 共享，包含用戶歷史的長 Prompt 僅需編碼一次，平行取樣與批次評分開銷極低。P-GenRM-8B + (Ind-16, Pro-8) 跑完 Chatbot Arena 測試集僅需 23 分 05 秒（75.92%），比 70B SOTA（89 分 59 秒，72.05%）快近 4 倍且準確率更高。"
bibtex: |
  @inproceedings{zhang2026pgenrm,
    title={P-GenRM: Personalized Generative Reward Model with Test-time User-based Scaling},
    author={Zhang, Pinyi and Lin, Ting-En and Wu, Yuchuan and Chen, Jingyang and Wang, Zongqi and Yang, Hua and Xu, Ze and Huang, Fei and Zhang, Kai and Li, Yongbin},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2026},
    note={Oral Presentation (Top 1\%)},
    url={https://arxiv.org/abs/2602.12116}
  }
related_links:
  - title: "HarnessRL（ICLR 2027）繁體中文解析"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的動態協同訓練框架，根治 Rubric RL 中 61.6% 的獎勵失效。"
  - title: "Act-Adaptive Margin / AAM（ACL 2026 Oral, Top 3%）"
    url: "/publications/"
    note: "針對主觀模糊偏好的免標註動態間隔校準獎勵模型。"
  - title: "Qwen-Character 開源程式碼與 Hugging Face 權重"
    url: "https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/Character-GenRM"
    note: "完整開源推論腳本與 P-GenRM-8B 權重。"
---

<div class="tldr-box">
  <div class="tldr-label">核心摘要（TL;DR）</div>
  <p><strong>核心問題：</strong>傳統 RLHF 以單一獎勵模型迎合所有使用者，容易將多元偏好平均化為平庸回應；而既有個人化獎勵模型受限於<strong>（1）靜態偏好規則</strong>（忽略同一人在不同情境下的偏好轉變）與<strong>（2）冷啟動泛化不足</strong>（新用戶回饋稀疏時雜訊極高）。</p>
  <p><strong>提出方法（P-GenRM，ICLR 2026 Oral · Top 1%）：</strong>首個結合<strong>測試時用戶擴展</strong>的<strong>個人化生成式獎勵模型</strong>——先將混合偏好訊號轉譯為情境感知畫像與加權評分準則，再於推論時期融合「個體多次取樣」與「用戶原型內相似用戶偏好」進行雙粒度擴展。</p>
  <p><strong>關鍵成果：</strong>僅 <strong>8B 規模</strong>即在 PersonalRewardBench 全面超越 70B 獎勵模型與 <strong>OpenAI o3</strong>（Chatbot Arena 最高 <strong>75.92%</strong>、PRISM <strong>68.06%</strong>），速度反比 70B 快近 <strong>4 倍</strong>；冷啟動 OOD 基準 LaMP-QA 超越 <strong>Qwen3-235B-A22B</strong>，並可透過 GRPO 將 8B 策略模型訓練至超越 70B/72B 模型。</p>
</div>

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">75.92%</div>
    <div class="kpi-label">Chatbot Arena 個人化準確率（8B + 擴展），領先 70B SOTA +3.87%、o3 +6.78%</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">0.638</div>
    <div class="kpi-label">LaMP-QA 域外冷啟動 Spearman 相關係數，8B 反超 Qwen3-235B-A22B（0.619）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">8B &gt; 72B</div>
    <div class="kpi-label">以 P-GenRM 進行 GRPO 訓練的 Llama-3.1-8B（3.354）顯著超越 Qwen2.5-72B（3.214）</div>
  </div>
</div>

---

## 一、為何單一獎勵模型難以真正「因人而異」？

在開放式對話中，偏好高度主觀：同一位使用者開車途中期待條列式簡短回覆，週末閒談時卻偏好富有哲學思辨與細節的長文。傳統 RLHF 將多數人偏好平均為單一標量，而既有個人化獎勵模型（如 VPL、PAL、SynthesizeMe）仍將偏好壓縮成靜態向量或固定人設，難以隨對話情境動態調整，且面對互動紀錄稀少的新用戶（冷啟動）時極易過擬合雜訊。

---

## 二、P-GenRM 核心機制：動態評分鏈 + 三階段訓練

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/workflow.png' | relative_url }}" alt="P-GenRM 整體流程：動態偏好建模、結構化評估鏈與雙粒度測試時用戶擴展">
  <figcaption><strong>圖 1：P-GenRM 工作流程總覽。</strong>由隱式互動歷史與可選顯式準則出發，先推導情境化用戶畫像與加權評分細則，再於推論階段進行個體級（×m）與用戶原型級（×n）雙粒度擴展聚合。</figcaption>
</figure>

P-GenRM 將評分轉化為透明可讀的**結構化評估鏈（Structured Evaluation Chain）**，能於開放偏好空間中自由推導如「平衡與細膩度」「事實深度」「正式清晰度」等客製化指標並附上明確權重（見圖 2）：

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/evaluation_chain.png' | relative_url }}" alt="P-GenRM 生成動態個人化評估鏈與逐項評分實例">
  <figcaption><strong>圖 2：P-GenRM 實際輸出之評估鏈範例。</strong>模型精準捕捉用戶對中立客觀表述的偏好，動態配置 35% / 30% / 20% / 15% 權重並產出可解釋的 5.4 vs. 8.0 判決。</figcaption>
</figure>

為了讓 8B 模型在缺乏顯式偏好標註時仍具備頂尖推理能力，P-GenRM 採用**三階段訓練管線**（圖 3）：
1. **畫像引導評分誘導（PSI, SFT）：** 以拒絕取樣過濾之高品質評估鏈進行監督微調，建立結構化評分基礎。
2. **準則導向推理強化（CRE, GRPO）：** 將顯式偏好作為**訓練期監督訊號**（而非推論期依賴），透過結合過程獎勵 $\mathrm{PR}_t$（$\alpha=0.5$）與結果獎勵 $\mathrm{OR}_t$（$\beta=1.0$）的 GRPO 強化隱式偏好推論。
3. **難負樣本感知課程學習（CL）：** 逐步提高高難度混淆樣本比例並關閉過程獎勵，強化主觀邊界上的穩健度。

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/training.png' | relative_url }}" alt="P-GenRM 三階段訓練架構">
  <figcaption><strong>圖 3：P-GenRM 三階段遞進訓練架構。</strong>消融實驗證實 SFT、過程與結果雙獎勵 RL、以及難負樣本課程學習皆不可或缺。</figcaption>
</figure>

---

## 三、雙粒度測試時用戶擴展：借力相似用戶破解冷啟動

單純重複對同一用戶取樣（Self-Consistency）在歷史資料稀疏時容易放大雜訊。P-GenRM 借鑑推薦系統的**協同過濾**思想：
- **離線學習 50 個用戶原型（User Prototypes）：** 以 `Qwen3-Embedding-0.6B` 進行 K-means 分群（PCA 資訊保留率拐點為 $k=50$，見圖 5），再經**歷史感知注意力原型精煉**優化為具備判別力的群體先驗。
- **線上雙粒度聚合：** 同步聚合當前用戶的 $m$ 套個體評分方案與同原型中 $n$ 位最相似用戶的偏好視角：
  $$s_t^i = \frac{1}{m}\sum_{x=1}^{m}\mathrm{Extract}(S_{t,x}^i) + \frac{1}{n}\sum_{w=1}^{n}\mathrm{Extract}\big((S_t^i)^{(u_w)}\big)$$

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/visual_part.png' | relative_url }}" alt="用戶與原型叢集分佈及群體偏好視覺化">
  <figcaption><strong>圖 4：用戶原型分佈視覺化。</strong>同群用戶共享核心偏好（藍色）同時保有個人差異（紅色），不同群體之間界線鮮明。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/proto_info.png' | relative_url }}" alt="PCA 變異數保留率與不同原型數量之效能曲線">
  <figcaption><strong>圖 5：原型數量 $k=50$ 的理論與實證一致。</strong>PCA 變異數保留率拐點與實測效能峰值皆精準落於 50 個原型。</figcaption>
</figure>

---

## 四、主要評測結果：8B 兼顧極致效能、低延遲與冷啟動泛化

<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>獎勵模型</th>
      <th>Chatbot Arena-Personalized</th>
      <th>PRISM-Personalized</th>
      <th>端到端推論耗時（Arena）</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>OpenAI o3（預設 / +PSI）</td><td>64.47% / 69.14%</td><td>56.34% / 63.87%</td><td>01:25:45 (o3+PSI)</td></tr>
    <tr><td>SynthesizeMe + FT RM (8B)</td><td>69.78%</td><td>62.84%</td><td>00:24:10</td></tr>
    <tr><td>SynthesizeMe + FT RM (70B · 原 SOTA)</td><td>72.05%</td><td>63.74%</td><td>01:29:59</td></tr>
    <tr><td><strong>P-GenRM (8B, 無擴展)</strong></td><td><strong>72.68%</strong></td><td><strong>65.32%</strong></td><td><strong>00:14:16</strong></td></tr>
    <tr><td>P-GenRM (8B) + Ind-32</td><td>75.59%</td><td>67.65%</td><td>—</td></tr>
    <tr class="highlight-row"><td><strong>P-GenRM (8B) + Ind-16, Pro-8（本文）</strong></td><td><strong>75.92% (+3.87%)</strong></td><td><strong>68.06% (+4.32%)</strong></td><td><strong>00:23:05（快 70B 近 4 倍）</strong></td></tr>
  </tbody>
</table>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/scaling_generalization.png' | relative_url }}" alt="測試時擴展與 LaMP-QA 冷啟動實驗對比">
  <figcaption><strong>圖 6：</strong>雙粒度擴展以更少總樣本（16+8）擊敗純個體 32 次取樣；在域外冷啟動 LaMP-QA 上，P-GenRM-8B（<strong>0.638</strong>）甚至超越 <strong>Qwen3-235B-A22B（0.619）</strong>。</figcaption>
</figure>

在下游策略模型對齊實驗中，以 P-GenRM-8B 驅動 **DPO（3.316）** 與 **GRPO（3.354）** 訓練出的 `Llama-3.1-8B-Instruct`，在 GPT-4o、Claude-Sonnet-4 與 Gemini-2.5-Pro 三裁判盲測中顯著超越 `Llama-3.1-70B-Instruct`（3.156）與 `Qwen2.5-72B-Instruct`（3.214），且 95% 信賴區間完全無重疊。

---

## 五、開源資源

- **論文：** [arXiv:2602.12116](https://arxiv.org/abs/2602.12116) · [OpenReview (ICLR 2026 Oral)](https://openreview.net/forum?id=hXNApWLBZG)
- **程式碼：** [Tongyi-ConvAI/Qwen-Character/Character-GenRM](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/Character-GenRM)
- **開源模型：** [P-GenRM-8B-PRISM](https://huggingface.co/Tongyi-ConvAI/P-GenRM-8B-PRISM) · [P-GenRM-8B-ChatbotArena](https://huggingface.co/Tongyi-ConvAI/P-GenRM-8B-ChatbotArena)
