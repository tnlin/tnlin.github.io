---
layout: post
featured: false
category_key: rl
category_label: "強化學習"
title: "STRIDE：面向大模型推理的可學習分步語言回饋"
seo_title: "STRIDE（NeurIPS 2026）：面向大模型推理的可學習分步語言回饋"
subtitle: "標量獎勵只能告訴推理模型「20 步證明最後答錯了」，卻說不清錯在哪一步、為何出錯。STRIDE 將生成式驗證器與策略交替協同訓練，定位首個出錯步驟並以自然語言回饋引導軌跡糾偏。"
card_summary: "將過程監督由低頻寬標量獎勵升級為可協同訓練的分步語言回饋，於同算力下讓 Qwen2.5-7B 數學推理均分領先 GRPO +14.1 分、域外推理領先 +7.3 分。"
date: 2026-12-25 09:15:00 +0800
permalink: /blog/stride-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2026"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/stride/cover.jpg
cover_alt: "半透明推理節點在幾何圓弧引導下逐步修正回到最優路徑"
description: "NeurIPS 2026 論文 STRIDE 研究文章：以 9:3:1 交替週期協同訓練策略模型與生成式驗證器，以分步語言回饋取代標量過程獎勵實現軌跡糾偏。"
keywords: ["STRIDE", "大模型推理", "分步語言回饋", "RLVR", "GRPO", "過程監督", "生成式驗證器", "NeurIPS 2026", "林廷恩"]
tags: ["強化學習", "大模型推理", "過程監督", "NeurIPS 2026"]
paper_title: "STRIDE: Learnable Stepwise Language Feedback for LLM Reasoning"
paper_url: "https://arxiv.org/abs/2605.18851"
code_url: "https://github.com/pipixiaqishi1/STRIDE"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/stride/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/stride-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/stride-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/stride/"
  - lang: "zh-Hans"
    url: "/blog/stride-zh/"
  - lang: "zh-Hant"
    url: "/blog/stride-zh-tw/"
  - lang: "x-default"
    url: "/blog/stride/"
faqs:
  - q: "為何標量過程獎勵在複雜多步推理上仍然容易觸頂？"
    a: "單一標量（如 r = 0.2）會把截然不同的錯誤混為一談——算術符號寫反與跳步邏輯漏洞拿到的數值懲罰完全相同，策略只能靠盲目試錯重新摸索。"
  - q: "STRIDE 無需人工分步標註，如何協同訓練生成器與驗證器？"
    a: "STRIDE 採 9:3:1 三階段交替週期：階段一以結果獎勵 GRPO 訓練策略模型；階段二僅依最終對錯訓練生成式驗證器，使其學會將結果訊號拆解為逐步驟的自然語言診斷；階段三在首個出錯步之前多點截斷失敗軌跡，以語言批評作為上下文觸發完成糾偏。"
  - q: "STRIDE 的提升是否僅來自多花訓練算力？"
    a: "不是。在嚴格對齊的 40 GPU 小時（8×H20）預算下，增加 GRPO 步數（74.4）或擴大批次（75.2）在 MATH-500 上幾乎無增益，標量協同訓練 TANGO 達 81.4，而 STRIDE 達 84.6。"
  - q: "STRIDE 能否與推論時擴展（Best-of-N + PRM）疊加？"
    a: "可以。STRIDE 單次取樣 pass@1（84.6）即超越 GRPO + 16 路 BoN + PRM（79.6）；疊加 8 路 BoN + PRM 後 MATH-500 進一步升至 88.2。"
bibtex: |
  @inproceedings{zhang2026stride,
    title={STRIDE: Learnable Stepwise Language Feedback for LLM Reasoning},
    author={Zhang, Junjie and Ma, Guozheng and Liu, Shunyu and Hu, Zetian and Jing, Yongcheng and Lin, Ting-En and Li, Yongbin and Tao, Dacheng},
    booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
    year={2026},
    url={https://arxiv.org/abs/2605.18851}
  }
related_links:
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的協同演化訓練框架。"
  - title: "P-GenRM（ICLR 2026 Oral）"
    url: "/blog/p-genrm-zh-tw/"
    note: "支援測試時用戶擴展的個人化生成式獎勵模型。"
---

基於可驗證獎勵的強化學習（RLVR）大幅提升了大模型的數學與程式推理能力，但結果式 RL 很快會撞上一道熟悉的牆：當一段 20 步推導最終算錯，策略模型只收到一個冷冰冰的 `0`。即便引入步驟級過程獎勵模型（PRM），每個錯誤仍被壓縮成低頻寬標量——無論是移項加減號寫反（`2x + 5 = 13 ⇒ 2x = 18`），還是毫無根據的邏輯跳步（`2x + 5 = 13 ⇒ x = 3`），模型看到的都是同一個 `r = 0.2`。

在 **STRIDE**（NeurIPS 2026）中，我們將過程監督由一維標量升級為**可學習的分步語言回饋**。驗證器不再只是站在場邊打分的裁判，而是與策略模型協同演化，定位推理鏈中首個出錯位置，並以自然語言批評直接引導模型重走正確路徑。

---

## 為何標量獎勵在多步推理上容易觸頂

結果式 GRPO 只能把最終對錯分攤至整條長鏈條；即便是與標量驗證器協同訓練（如 TANGO），標量分依然存在明顯資訊瓶頸——它只告訴模型「這一步不好」，卻說不出*哪裡算錯*、*漏了哪條邏輯*。

點擊切換下方兩種錯誤，直觀對比標量獎勵與自然語言回饋的資訊頻寬差距：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">回饋資訊頻寬對比</div>
      <div class="widget-title">標量過程獎勵 vs STRIDE 分步自然語言批評</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="arith">算術符號錯誤</button>
      <button class="w-btn" type="button" data-w-tab="logic">邏輯跳步錯誤</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="arith">
    <div class="w-grid-2">
      <div class="w-box"><h4>標量過程獎勵</h4><p>步驟：<code>2x + 5 = 13 ⇒ 2x = 18</code><br>回饋：<strong>r = 0.2（低分）</strong><br>只能籠統壓低對應 token 機率，無法區分算術失誤與思路方向錯誤。</p></div>
      <div class="w-box"><h4>STRIDE 分步語言批評</h4><p><em>「移項加法逆元誤用：該步錯誤地將 5 加到等式右側，而非相減。」</em><br>為策略於出錯步 $t^{\ast}$ 之前重新生成提供精準上下文糾偏指令。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="logic">
    <div class="w-grid-2">
      <div class="w-box"><h4>標量過程獎勵</h4><p>步驟：<code>2x + 5 = 13 ⇒ x = 3</code><br>回饋：<strong>r = 0.2（低分）</strong><br>與算術錯誤拿到完全相同數值，抹平了不同推理缺陷的本質差異。</p></div>
      <div class="w-box"><h4>STRIDE 分步語言批評</h4><p><em>「缺失中間推導步驟：應得 x = 4，直接跳至 x = 3 既缺乏邏輯依據，數值也不正確。」</em><br>明確引導模型補全中間代數推導，而非憑直覺猜測。</p></div>
    </div>
  </div>
</div>

---

## 策略、驗證器與分步糾偏的交替協同訓練

STRIDE 以 **9 : 3 : 1** 的節奏交替執行三個階段，協同最佳化**生成器** $$G_\theta$$ 與**生成式驗證器** $$V_\phi$$，且全程**不需任何人工步驟級標註**：

<figure class="blog-figure">
  <img src="{{ '/images/blog/stride/framework.png' | relative_url }}" alt="STRIDE 三階段交替框架：基礎 GRPO、生成式驗證器 RLVR 與引導軌跡重走">
  <figcaption><strong>圖 1：</strong>STRIDE 三階段交替協同框架。基礎策略最佳化（階段一）、結果監督的生成式驗證器訓練（階段二）與基於多點錨點的語言引導軌跡糾偏（階段三）按 9:3:1 節奏穩定推進。</figcaption>
</figure>

- **基礎策略最佳化（階段一，佔 9/13）：** 以標準結果式 GRPO 夯實生成連貫推理鏈的基本能力。
- **生成式驗證器最佳化（階段二，佔 3/13）：** 同樣僅依賴最終答案正誤（$$\hat{c}_O = c_O^{\ast}$$）跑 RLVR，讓驗證器 $$V_\phi$$ 學會將結果訊號拆解為逐步驟的自然語言診斷 $$(v_1, \dots, v_T) = V_\phi(x, y)$$，精準定位首個出錯步 $t^{\ast}$。
- **引導軌跡糾偏（階段三，佔 1/13）：** 挑出生成器答錯且驗證器準確抓錯的樣本，於 $[1, t^{\ast}]$ 範圍進行**多點錨點截斷**，將語言批評 $$v_{t^{\ast}}$$ 作為上下文觸發訊號，於純糾偏分佈上專攻錯題修復——於 MATH-500 上，單點糾偏將分數由 **74.6** 推至 **78.5**，而多點錨點 + 語言回饋進一步推升至 **84.6**。

---

## 同算力下大幅超越 GRPO 與標量協同訓練

我們在 **Qwen2.5-7B** 與 **Llama-3.1-8B** 上系統評測五個數學推理基準（**MATH-500**、**AIME 2024**、**AIME 2025**、**AMC 2023**、**OlympiadBench**）與四個域外通用推理基準（**BGQA**、**CRUXEval**、**StrategyQA**、**TableBench**）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">STRIDE 對比 GRPO、標量協同訓練 TANGO 與同算力基線</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="math">Qwen2.5-7B · 數學五項</button>
      <button class="w-btn" type="button" data-w-tab="ood">Qwen2.5-7B · 域外四項</button>
      <button class="w-btn" type="button" data-w-tab="compute">40h 同算力對比</button>
      <button class="w-btn" type="button" data-w-tab="infer">疊加推論時擴展</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="math">
    <div class="bar-row"><div class="bar-meta"><span><strong>STRIDE（本文）</strong> — MATH500 84.6 · AIME24 26.7 · AIME25 23.3 · AMC23 75.0 · Olym 46.1</span><strong>51.1 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>TANGO（標量協同訓練） — MATH500 81.4 · AIME24 20.0 · AIME25 20.0 · AMC23 65.0</span><strong>46.1 均分</strong></div><div class="bar-track"><div class="bar-val" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Eurus-2-7B-PRIME — MATH500 80.4 · AIME24 26.7 · AIME25 13.3 · AMC23 60.0</span><strong>44.8 均分</strong></div><div class="bar-track"><div class="bar-val sage" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（結果式 RLVR） — MATH500 74.6 · AIME24 13.3 · AIME25 10.0 · AMC23 50.0</span><strong>37.0 均分</strong></div><div class="bar-track"><div class="bar-val muted" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-SFT 基座</span><strong>25.8 均分</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>STRIDE（本文）</strong> — BGQA 66.8 · CRUXEval 57.0 · StrategyQA 92.0 · TableBench 43.8</span><strong>64.9 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>TANGO（標量協同訓練） — BGQA 60.5 · CRUXEval 51.4 · StrategyQA 90.0 · TableBench 42.3</span><strong>61.1 均分</strong></div><div class="bar-track"><div class="bar-val" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（結果式 RLVR） — BGQA 55.3 · CRUXEval 48.8 · StrategyQA 88.1 · TableBench 38.2</span><strong>57.6 均分</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-SFT 基座</span><strong>52.8 均分</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="compute">
    <div class="bar-row"><div class="bar-meta"><span><strong>STRIDE</strong> · 40 GPU 小時（8×H20，200 步）</span><strong>84.6 MATH-500</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>TANGO · 40 GPU 小時（200 步）</span><strong>81.4 MATH-500</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（更大批次） · 40 GPU 小時（200 步）</span><strong>75.2 MATH-500</strong></div><div class="bar-track"><div class="bar-val muted" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>標準 GRPO · 32 GPU 小時（200 步）</span><strong>74.6 MATH-500</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（更多步數） · 40 GPU 小時（250 步）</span><strong>74.4 MATH-500</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="infer">
    <div class="bar-row"><div class="bar-meta"><span><strong>STRIDE + BoN(8) + PRM</strong> · 推論 8 條軌跡</span><strong>88.2 MATH-500</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>STRIDE (pass@1)</strong> · 單條軌跡（已勝 GRPO 16 路取樣）</span><strong>84.6 MATH-500</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO + BoN(16) + PRM · 16 條軌跡</span><strong>79.6 MATH-500</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO + BoN(8) + PRM · 8 條軌跡</span><strong>78.2 MATH-500</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO (pass@1) · 單條軌跡</span><strong>74.6 MATH-500</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58%"></div></div></div>
  </div>
</div>

同算力對照尤其明顯：將 GRPO 延長至 250 步或加大批次以對齊 40 小時 GPU 預算，MATH-500 仍停留在 **74.4–75.2**；而將相同預算投入協同語言驗證與軌跡糾偏，成績躍升至 **84.6**。在 **Llama-3.1-8B** 上亦然：數學均分由 GRPO 的 **32.3** 升至 **36.0**，域外推理均分由 **52.3** 升至 **54.2**。

---

## 讓驗證從「事後打分」走向「過程糾偏」

STRIDE 揭示了推理模型後訓練中三條值得關注的規律：

- **自然語言回饋是比標量獎勵高得多的資訊通道。** 即使驗證器本身僅以最終對錯訓練，讓它用自然語言指出錯因也能釋放出標量 PRM 難以企及的糾錯效率。
- **多點錨點與錯誤定位同樣重要。** 僅在出錯點 $t^{\ast}$ 截斷（MATH-500 `78.5`）往往修補不了上游埋下的錯誤假設；於 $[1, t^{\ast}]$ 多點取樣錨點並結合語言回饋，才把糾偏成功率由 `1.2%` 拉升至 `6.8%`，推動總分達 `84.6`。
- **訓練期語言引導與推論時搜尋正交疊加。** STRIDE 將更穩健的推理習慣直接內化進策略權重，單次取樣即超越 GRPO 的 16 路搜尋，再疊加 8 路 BoN + PRM 更進一步推高至 `88.2`。

完整演算法細節與案例請參閱[論文原文（arXiv:2605.18851）](https://arxiv.org/abs/2605.18851)與[開源程式碼](https://github.com/pipixiaqishi1/STRIDE)。
