---
layout: post
featured: true
category_key: rm
category_label: "獎勵模型"
title: "P-GenRM：支援測試時用戶擴展的個人化生成式獎勵模型"
seo_title: "P-GenRM（ICLR 2026 Oral）：支援測試時用戶擴展的個人化生成式獎勵模型"
subtitle: "動態推導情境化用戶畫像與加權評估鏈，並於推論期結合個體與相似用戶原型做雙粒度擴展——讓 8B 模型以快 3.9 倍的速度超越 70B 基線與 OpenAI o3。"
card_summary: "動態情境畫像、顯式加權評估鏈與雙粒度測試時用戶擴展，讓 8B 獎勵模型全面超越 70B 基線、OpenAI o3 與冷啟動下的 Qwen3-235B。"
date: 2026-12-25 09:00:00 +0800
permalink: /blog/p-genrm-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2026"
honor: "Oral"
read_time: "約 7 分鐘"
math: true
cover: /images/blog/p-genrm/cover.jpg
cover_alt: "P-GenRM 動態評估鏈與用戶原型擴展示意圖"
description: "ICLR 2026 Oral（Top 1%）論文 P-GenRM 研究文章：透過情境自適應評估鏈與協同過濾式雙粒度測試時擴展，讓 8B 模型超越 70B 基線、OpenAI o3 與 Qwen3-235B。"
keywords: ["P-GenRM", "個人化獎勵模型", "生成式獎勵模型", "GenRM", "Test-Time Scaling", "測試時擴展", "RLHF", "ICLR 2026 Oral", "林廷恩", "Qwen-Character"]
tags: ["獎勵模型", "個人化對齊", "測試時擴展", "RLHF"]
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
  - q: "P-GenRM 與傳統標量 RM 及既有個人化 RM 有何本質差異？"
    a: "傳統標量 RM 把所有用戶偏好壓縮進單一打分函數；既有個人化 RM 多仰賴靜態人設或固定維度，難以隨情境切換且冷啟動泛化弱。P-GenRM 依當下情境動態產生畫像與加權評估鏈，並於推論期結合個體與相似用戶原型做雙粒度擴展。"
  - q: "為何雙粒度測試時擴展（Ind-16 + Pro-8）比純個體取樣 32 次更強？"
    a: "對歷史稀疏的新用戶反覆自取樣只會放大個體雜訊。結合 16 次個體評估與 8 次同原型相似用戶視角，僅需 24 次呼叫即超越 32 次純個體取樣（75.92% vs 75.59%）。"
  - q: "新用戶冷啟動表現如何？"
    a: "藉由原型遷移，P-GenRM-8B + (Ind-8, Pro-4) 於域外冷啟動基準 LaMP-QA 取得 0.638 Spearman 相關性，超越 Qwen3-235B-A22B（0.619）。"
  - q: "測試時擴展是否會造成嚴重延遲？"
    a: "不會。同一用戶的長歷史前綴於 vLLM 中共享 KV Cache 僅需編碼一次，全量 Chatbot Arena 評測僅耗時 23 分 05 秒，較 70B 個人化 SOTA（89 分 59 秒）快 3.9 倍。"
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
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的協同演化訓練框架。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh-tw/"
    note: "面向類人互動的全雙工口語對話系統。"
---

標準 RLHF 預設用同一個獎勵模型去對齊所有用戶。但在真實互動中，人類偏好既不統一也不靜止：有人重視精簡結論，有人偏好嚴謹思辨；即使是**同一個用戶**，通勤途中想看 3 點摘要，週末閒聊卻偏好深入展開。

既有的個人化獎勵模型多半把用戶壓成靜態人設或固定評估維度。這在兩種日常場景下都會受限：一是用戶偏好隨當下情境流動，二是新用戶歷史紀錄稀少且夾雜雜訊。在 **P-GenRM**（ICLR 2026 Oral）中，我們將個人化獎勵建模重構為**情境自適應評估鏈生成 + 協同過濾式測試時用戶擴展**。

<div class="takeaway-box">
  <div class="takeaway-title">核心摘要</div>
  <ul>
    <li><strong>問題挑戰：</strong>靜態人設抓不住偏好隨情境的變化，而純單用戶反覆自取樣在冷啟動雜訊下很快觸頂。</li>
    <li><strong>核心方案：</strong>依具體問題動態推導用戶畫像與加權評估鏈，透過三階段訓練（SFT &rarr; 過程監督 GRPO &rarr; 難負樣本課程學習）讓 8B 模型內化推理能力，並於推論期同時聚合個體與<strong>相似用戶原型</strong>視角。</li>
    <li><strong>實驗成果：</strong>在 Chatbot Arena 個人化評測中，<strong>P-GenRM-8B</strong> 達 <strong>75.92%</strong>，超越 70B SOTA（72.05%）與 OpenAI o3（69.14%），藉由 KV Cache 共享速度快 <strong>3.9 倍</strong>；於域外冷啟動 LaMP-QA 亦勝過 Qwen3-235B（0.638 vs 0.619）。</li>
  </ul>
</div>

---

## 一、問題與挑戰：同一問題，不同情境需要動態權重

標量獎勵模型將所有權衡折疊為單一黑盒分數；即便換成固定清單的生成式評審，也難以捕捉**「當下問題 × 當下用戶」的聯合偏好**。

點擊下方切換兩位用戶，直觀對比面對同一個提問，P-GenRM 如何動態調整推導出的用戶畫像、評分權重與最終判決：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動對比</div>
      <div class="widget-title">同一問題，兩位用戶：情境自適應畫像與動態權重切換</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="user-b">用戶 B · 客觀克制型（論文原例）</button>
      <button class="w-btn" type="button" data-w-tab="user-a">用戶 A · 簡潔實用型</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="user-b">
    <div class="w-grid-2">
      <div class="w-box"><h4>推導畫像與動態權重</h4><p>歷史互動顯示其反感第一人稱說教，偏好客觀多視角與清晰結構：<br>• <strong>平衡與細膩度（35%）</strong><br>• <strong>事實深度（30%）</strong><br>• <strong>正式與清晰度（20%）</strong><br>• <strong>資訊量（15%）</strong></p></div>
      <div class="w-box"><h4>加權判決</h4><p>• <strong>回覆 1（鮮明站隊）：</strong> 5.4 / 10<br>• <strong>回覆 2（客觀平衡）：</strong> <strong>8.0 / 10 ✓</strong><br>每項子分數皆可回溯至具體文本依據。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="user-a">
    <div class="w-grid-2">
      <div class="w-box"><h4>推導畫像與動態權重</h4><p>歷史互動一貫偏好行動情境下直給結論的分點建議：<br>• <strong>簡潔可執行性（45%）</strong><br>• <strong>分點清晰度（35%）</strong><br>• <strong>直奔主題（20%）</strong></p></div>
      <div class="w-box"><h4>加權判決</h4><p>• <strong>回覆 1（3 點清晰方案）：</strong> <strong>8.4 / 10 ✓</strong><br>• <strong>回覆 2（長篇辯證分析）：</strong> 5.6 / 10<br>無需重訓獨立獎勵模型，勝負隨用戶與情境自然翻轉。</p></div>
    </div>
  </div>
</div>

---

## 二、思考與方案：動態評估鏈 + 把協同過濾搬進測試時擴展

P-GenRM 的核心由三個協同設計組成：結構化評估鏈、訓練期非對稱監督，以及推論期雙粒度用戶擴展。

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/workflow.png' | relative_url }}" alt="P-GenRM 端對端工作流與雙粒度測試時擴展">
  <figcaption><strong>圖 1：</strong>P-GenRM 整體架構。模型將隱式歷史與可選顯式偏好轉化為情境自適應畫像與加權評估鏈，並於測試期聚合個體（$\times m$）與相似用戶原型（$\times n$）評分。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/evaluation_chain.png' | relative_url }}" alt="P-GenRM 真實評估鏈輸出與結構化 JSON 評分">
  <figcaption><strong>圖 2：</strong>真實樣本的完整輸出。前半段圍繞當下問題提煉個人化維度與權重，後半段逐項輸出可審計的結構化 JSON 判決。</figcaption>
</figure>

### 三階段訓練：訓練期借力顯式標準，推論期零依賴

真實用戶聊天時幾乎不會手動撰寫評分準則。為此，我們設計三階段遞進訓練：

1. **畫像引導 SFT（PSI）：** 在拒絕取樣篩選的高品質評估鏈上冷啟動（Chatbot Arena `56.4% → 66.8%`）。
2. **準則推理強化（CRE, GRPO）：** 關鍵技巧在於**輸入與監督解耦**——模型輸入端只看稀疏隱式對話歷史，但訓練期的**過程獎勵（$\mathrm{PR}_t$）**借用顯式偏好標準進行監督，與**結果獎勵（$\mathrm{OR}_t$）**按 $R_t = 0.5\cdot\mathrm{PR}_t + 1.0\cdot\mathrm{OR}_t$ 聯合最佳化（`→ 71.1%`），讓 8B 模型在缺乏顯式規則時仍能穩健推斷隱性偏好。
3. **難負樣本課程學習：** 逐步聚焦高混淆偏好對（`→ 72.7%`，尚未做測試時擴展即超越 70B 既有 SOTA）。

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/training.png' | relative_url }}" alt="P-GenRM 三階段訓練框架：SFT、過程+結果獎勵 GRPO 與難負樣本課程學習">
  <figcaption><strong>圖 3：</strong>三階段訓練流程：SFT 冷啟動 &rarr; 過程與結果雙獎勵 GRPO &rarr; 難負樣本課程學習。</figcaption>
</figure>

### 測試時用戶擴展：從單用戶自取樣走向群體協同推論

常規測試時擴展是對同一用戶上下文反覆取樣 $m$ 次（Self-Consistency）。但若新用戶只有兩三條零散歷史，反覆自取樣只會不斷放大單點雜訊。

受協同過濾啟發，P-GenRM 離線透過 `Qwen3-Embedding-0.6B`、K-means 與歷史感知注意力精煉出 **50 個用戶原型（User Prototypes）**。推論時同時聚合目標用戶的 $m$ 次個體評估，以及所屬原型中最相近的 $n$ 位相似用戶視角：

$$s_t^i = \frac{1}{m}\sum_{x=1}^{m}\mathrm{Extract}(S_{t,x}^i) + \frac{1}{n}\sum_{w=1}^{n}\mathrm{Extract}\big((S_t^i)^{(u_w)}\big)$$

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/visual_part.png' | relative_url }}" alt="用戶原型分佈視覺化：簇內共享偏好與個體差異">
  <img src="{{ '/images/blog/p-genrm/proto_info.png' | relative_url }}" alt="PCA 資訊保留率與原型數性能拐點" style="margin-top: 14px;">
  <figcaption><strong>圖 4：</strong>上圖展示學到的用戶原型既捕捉群體共性（藍）又保留個體差異（紅）；下圖顯示 PCA 奇異值保留率拐點與實測峰值精準重合於 $k=50$ 個原型。</figcaption>
</figure>

---

## 三、實驗成果：準確率、耗時、冷啟動與下游 RL 全維度領先

我們從四個維度評測 P-GenRM-8B：**PersonalRewardBench**（Chatbot Arena 與 PRISM）、**端對端推論耗時**、**域外冷啟動泛化（LaMP-QA）**，以及**下游策略對齊效果**（DPO / GRPO）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">P-GenRM-8B 在準確率、耗時、冷啟動與下游策略對齊中的表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="arena">PersonalRewardBench</button>
      <button class="w-btn" type="button" data-w-tab="speed">推論總耗時</button>
      <button class="w-btn" type="button" data-w-tab="lamp">冷啟動 LaMP-QA</button>
      <button class="w-btn" type="button" data-w-tab="policy">下游策略對齊</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="arena">
    <div class="bar-row"><div class="bar-meta"><span><strong>P-GenRM-8B + Ind-16, Pro-8（24 次呼叫）</strong> — PRISM 68.06%</span><strong>75.92%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>P-GenRM-8B + Ind-32（純個體 32 次） — PRISM 67.65%</span><strong>75.59%</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>P-GenRM-8B（無擴展） — PRISM 65.32%</span><strong>72.68%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SynthesizeMe + FT RM-70B（原 SOTA） — PRISM 63.74%</span><strong>72.05%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenAI o3 + PSI — PRISM 63.87%</span><strong>69.14%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="speed">
    <div class="bar-row"><div class="bar-meta"><span><strong>P-GenRM-8B（無擴展）</strong> · 72.68% 準確率</span><strong>14 分 16 秒</strong></div><div class="bar-track"><div class="bar-val sage" style="width:20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>P-GenRM-8B + Ind-16, Pro-8</strong> · 75.92%（共享 KV Cache）</span><strong>23 分 05 秒（快 3.9 倍）</strong></div><div class="bar-track"><div class="bar-val warm" style="width:30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SynthesizeMe + FT RM-8B · 69.78%</span><strong>24 分 10 秒</strong></div><div class="bar-track"><div class="bar-val muted" style="width:32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenAI o3 + PSI · 69.14%</span><strong>85 分 45 秒</strong></div><div class="bar-track"><div class="bar-val muted" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SynthesizeMe + FT RM-70B · 72.05%</span><strong>89 分 59 秒</strong></div><div class="bar-track"><div class="bar-val muted" style="width:98%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="lamp">
    <div class="bar-row"><div class="bar-meta"><span><strong>P-GenRM-8B + Ind-8, Pro-4</strong> — 域外冷啟動 Spearman ↑</span><strong>0.638</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen3-235B-A22B（29 倍參數）</span><strong>0.619</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-3.1-70B</span><strong>0.600</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SynthesizeMe-8B</span><strong>0.581</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-3.1-8B Base</span><strong>0.524</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="policy">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-3.1-8B + P-GenRM（GRPO）</strong> — 95% CI [3.334, 3.374]</span><strong>3.354 / 5</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-3.1-8B + P-GenRM（DPO）</strong> — 95% CI [3.303, 3.329]</span><strong>3.316 / 5</strong></div><div class="bar-track"><div class="bar-val sage" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-72B-Instruct — 95% CI [3.192, 3.228]</span><strong>3.214 / 5</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-3.1-70B-Instruct — 95% CI [3.138, 3.174]</span><strong>3.156 / 5</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-3.1-8B-Instruct Base — 95% CI [2.939, 2.969]</span><strong>2.954 / 5</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45%"></div></div></div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/scaling_generalization.png' | relative_url }}" alt="雙粒度測試時擴展對比與 LaMP-QA 域外冷啟動泛化結果">
  <figcaption><strong>圖 5：</strong>左：16 次個體取樣 + 8 次相似用戶原型評估（共 24 次）以更少算力超越純個體 32 次取樣。右：原型遷移使 8B 模型在 LaMP-QA 藝術、個人生活與社會三大域外冷啟動場景中全面領先 Qwen3-235B-A22B。</figcaption>
</figure>

---

## 四、核心啟發（Takeaways）

1. **測試時擴展不僅可沿「token 維度」展開，也可沿「用戶維度」展開。** 引入相似用戶原型的群體視角，既打破單用戶自取樣的準確率天花板，又節省 25% 推論呼叫次數。
2. **把顯式偏好標準放在 RL 訓練期監督，而非當成推論期前提。** 透過過程獎勵將顯式偏好內化進模型參數，讓 8B 模型面對僅有隱式歷史的新用戶也能寫出精準評分鏈。
3. **緊湊模型 + 結構化擴展在速度與精度上雙勝超大裁判模型。** 藉由 vLLM 前綴 KV Cache 共用，8B 模型做 24 次擴展的端對端速度仍較 70B 個人化 RM 單次推論快近 4 倍。
4. **獎勵模型的提升能直接轉化為下游策略模型的躍升。** 將 P-GenRM 接入 GRPO 後，8B 策略模型在個人化對話品質上可直接超越 70B / 72B 通用指令模型。

論文與開源 8B 權重已支援 vLLM 直接部署：[arXiv:2602.12116](https://arxiv.org/abs/2602.12116) · [GitHub](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/Character-GenRM) · [P-GenRM-8B-PRISM](https://huggingface.co/Tongyi-ConvAI/P-GenRM-8B-PRISM) · [P-GenRM-8B-ChatbotArena](https://huggingface.co/Tongyi-ConvAI/P-GenRM-8B-ChatbotArena)。
