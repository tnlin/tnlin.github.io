---
layout: post
title: "單一獎勵模型無法討好所有人：ICLR 2026 Oral（Top 1%）P-GenRM 如何以 8B 超越 70B 與 OpenAI o3"
seo_title: "P-GenRM（ICLR 2026 Oral, Top 1%）圖文互動解析：個人化生成式獎勵模型"
subtitle: "動態情境畫像評估鏈 + 協同過濾式雙粒度測試時擴展：8B 模型以快近 4 倍的速度全面領先 70B 獎勵模型與 OpenAI o3，冷啟動甚至擊敗 Qwen3-235B。"
date: 2026-12-25 09:00:00 +0800
permalink: /blog/p-genrm-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2026"
honor: "Oral · Top 1%"
read_time: "約 6 分鐘閱讀"
math: true
cover: /images/blog/p-genrm/cover.jpg
cover_alt: "P-GenRM 個人化生成式獎勵模型概念插畫"
description: "ICLR 2026 Oral（Top 1%）論文 P-GenRM 繁體中文互動圖文解析：動態情境畫像評分鏈、三階段強化學習訓練與雙粒度測試時用戶擴展，讓 8B 模型反超 70B、OpenAI o3 與冷啟動下的 Qwen3-235B。"
keywords: ["P-GenRM", "個人化獎勵模型", "生成式獎勵模型", "GenRM", "Test-Time Scaling", "測試時擴展", "RLHF", "ICLR 2026 Oral", "林廷恩", "Qwen-Character"]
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
  - q: "P-GenRM 與傳統獎勵模型及既有個人化方法有何本質差異？"
    a: "P-GenRM 是首個個人化生成式獎勵模型，能依當下對話情境動態產生個人畫像與加權評分細則，並於推論期融合個體取樣與用戶原型內相似用戶評分。"
  - q: "為何雙粒度擴展（Ind-16 + Pro-8）能以更少取樣勝過純個體 32 次？"
    a: "針對歷史稀疏的新用戶，單純重複取樣容易放大雜訊；借力 50 個精煉用戶原型內相似用戶視角，24 次取樣即達到 75.92%（超越純個體 32 次的 75.59%）。"
  - q: "推論延遲表現如何？"
    a: "受惠於 vLLM 前綴 KV Cache 共享，全量 Chatbot Arena 測試僅需 23 分 05 秒，比 70B SOTA（89 分 59 秒）快近 4 倍。"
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
  - title: "HarnessRL（ICLR 2027）互動圖文解析"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的動態協同訓練框架。"
  - title: "全雙工語音對話四年演進脈絡（2022–2026）"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
    note: "從 KDD 2022 三元輪次控制到端到端全雙工語音大模型。"
---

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
    <div class="kpi-value">快 3.9 倍</div>
    <div class="kpi-label">vLLM 前綴 KV Cache 共享，23 分 05 秒完賽（70B SOTA 需 89 分 59 秒）</div>
  </div>
</div>

傳統 RLHF 將多元偏好平均為平庸回應，而靜態人設既無法隨情境流動，也難以應對冷啟動雜訊。先透過動畫速覽 **P-GenRM（ICLR 2026 Oral · Top 1%）**：

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/pgenrm_scaling.gif' | relative_url }}" alt="P-GenRM 四步動態演化演示">
  <figcaption><strong>動態總覽（GIF）：</strong>動態情境評分鏈 &rarr; 三階段訓練 &rarr; 協同過濾式雙粒度測試時用戶擴展 &rarr; 8B 全面超越 70B / o3 / 235B。</figcaption>
</figure>

---

## 一、動態情境評分鏈：依使用者與情境即時重寫權重

點擊切換下方兩位使用者，觀察面對同一題目時 P-GenRM 如何即時調整評分準則與最終勝負：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動示例</div>
      <div class="widget-title">同一問題、兩位用戶：即時查看動態權重切換</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="user-b">用戶 B · 客觀深度型（論文實例）</button>
      <button class="w-btn" type="button" data-w-tab="user-a">用戶 A · 通勤精簡型</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="user-b">
    <div class="w-grid-2">
      <div class="w-box"><h4>動態推導畫像與權重</h4><p>排斥第一人稱主觀說教，偏好中立多視角：<br>• <strong>平衡與細膩度（35%）</strong><br>• <strong>事實深度（30%）</strong><br>• <strong>正式與清晰度（20%）</strong><br>• <strong>資訊量（15%）</strong></p></div>
      <div class="w-box"><h4>透明加權判決</h4><p>• <strong>回覆 1（單一立場）：</strong> 5.4 / 10<br>• <strong>回覆 2（多角度平衡）：</strong> <strong>8.0 / 10 ✓</strong></p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="user-a">
    <div class="w-grid-2">
      <div class="w-box"><h4>動態推導畫像與權重</h4><p>通勤途中偏好條列式精簡建議：<br>• <strong>簡潔可執行性（45%）</strong><br>• <strong>條列清晰度（35%）</strong><br>• <strong>直奔重點（20%）</strong></p></div>
      <div class="w-box"><h4>透明加權判決</h4><p>• <strong>回覆 1（3 點條列）：</strong> <strong>8.4 / 10 ✓</strong><br>• <strong>回覆 2（長篇思辨）：</strong> 5.6 / 10</p></div>
    </div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/workflow.png' | relative_url }}" alt="P-GenRM 完整架構">
  <figcaption><strong>圖 1：</strong>端到端流程：將混合偏好訊號轉譯為結構化評估鏈，於推論期聚合個體（$\times m$）與用戶原型（$\times n$）雙粒度評分。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/evaluation_chain.png' | relative_url }}" alt="P-GenRM 實際評估鏈輸出實例">
  <figcaption><strong>圖 2：</strong>實際輸出之結構化評估鏈與透明 JSON 評分拆解。</figcaption>
</figure>

---

## 二、三階段訓練與雙粒度測試時用戶擴展

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/training.png' | relative_url }}" alt="P-GenRM 三階段訓練架構">
  <figcaption><strong>圖 3：</strong>SFT（`56.4% → 66.8%`）&rarr; 過程+結果雙獎勵 GRPO（`→ 71.1%`）&rarr; 難負樣本課程學習（`→ 72.7%`）。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/visual_part.png' | relative_url }}" alt="用戶原型分佈視覺化">
  <img src="{{ '/images/blog/p-genrm/proto_info.png' | relative_url }}" alt="PCA 資訊保留率與原型數量曲線" style="margin-top: 14px;">
  <figcaption><strong>圖 4：</strong>離線學習 50 個精煉用戶原型（與 PCA 拐點精準一致），以協同過濾式雙粒度聚合同步兼顧降噪與冷啟動泛化。</figcaption>
</figure>

---

## 三、全維度評測結果（互動比較）

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動式實驗比較</div>
      <div class="widget-title">準確率 · 推論耗時 · 冷啟動 · 下游 GRPO 策略模型</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="arena">PersonalRewardBench</button>
      <button class="w-btn" type="button" data-w-tab="speed">推論耗時</button>
      <button class="w-btn" type="button" data-w-tab="lamp">冷啟動 LaMP-QA</button>
      <button class="w-btn" type="button" data-w-tab="policy">下游 GRPO 策略</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="arena">
    <div class="bar-row"><div class="bar-meta"><span><strong>P-GenRM-8B + Ind-16, Pro-8（24 次）</strong> — PRISM 68.06%</span><strong>75.92%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>P-GenRM-8B + Ind-32（純個體 32 次）</span><strong>75.59%</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>P-GenRM-8B（無擴展）</span><strong>72.68%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SynthesizeMe + 70B RM（原 SOTA）</span><strong>72.05%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenAI o3 + PSI</span><strong>69.14%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="speed">
    <div class="bar-row"><div class="bar-meta"><span><strong>P-GenRM-8B + Ind-16, Pro-8</strong> · 75.92%</span><strong>23 分 05 秒（快 3.9 倍）</strong></div><div class="bar-track"><div class="bar-val warm" style="width:30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OpenAI o3 + PSI · 69.14%</span><strong>85 分 45 秒</strong></div><div class="bar-track"><div class="bar-val muted" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SynthesizeMe + 70B RM · 72.05%</span><strong>89 分 59 秒</strong></div><div class="bar-track"><div class="bar-val muted" style="width:98%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="lamp">
    <div class="bar-row"><div class="bar-meta"><span><strong>P-GenRM-8B + Ind-8, Pro-4（本文）</strong></span><strong>0.638</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen3-235B-A22B</span><strong>0.619</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-3.1-70B</span><strong>0.600</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="policy">
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-3.1-8B + P-GenRM (GRPO)</strong> — 95% CI [3.334, 3.374]</span><strong>3.354 / 5</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Llama-3.1-8B + P-GenRM (DPO)</strong></span><strong>3.316 / 5</strong></div><div class="bar-track"><div class="bar-val sage" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-72B-Instruct</span><strong>3.214 / 5</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama-3.1-70B-Instruct</span><strong>3.156 / 5</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/scaling_generalization.png' | relative_url }}" alt="雙粒度擴展與 LaMP-QA 冷啟動實驗圖">
  <figcaption><strong>圖 5：</strong>雙粒度擴展（16+8）於更少總呼叫數下超越純個體 32 次，並於域外冷啟動 LaMP-QA 反超 235B 大模型。</figcaption>
</figure>

開源程式碼與 8B 模型權重：[arXiv:2602.12116](https://arxiv.org/abs/2602.12116) · [GitHub](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/Character-GenRM) · [P-GenRM-8B-PRISM](https://huggingface.co/Tongyi-ConvAI/P-GenRM-8B-PRISM) · [P-GenRM-8B-ChatbotArena](https://huggingface.co/Tongyi-ConvAI/P-GenRM-8B-ChatbotArena)。
