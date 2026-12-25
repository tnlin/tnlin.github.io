---
layout: post
title: "為何靜態評分準則在開放式強化學習中必然失效？HarnessRL（ICLR 2027）：讓訓練框架與策略協同演化"
seo_title: "HarnessRL（ICLR 2027）圖文交互解析：開放式強化學習的動態訓練框架"
subtitle: "在基於自然語言評分準則（Rubric）的 GRPO 訓練中，高達 61.6% 的樣本配對存在獎勵失效。HarnessRL 透過雙索引記憶與即時評判器（JIT Critic），讓任務取樣、探索引導與評分準則隨策略協同演化。"
date: 2026-12-25 10:00:00 +0800
permalink: /blog/harnessrl-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2027"
read_time: "約 6 分鐘閱讀"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 協同演化訓練框架概念插畫"
description: "ICLR 2027 論文 HarnessRL 繁體中文圖文互動解析：透過動態演示與互動圖解剖析開放式 GRPO 中 61.6% 的三類獎勵失效，以及如何以三介面動態訓練框架與 JIT Critic 達到 OOD +3.1 分增益且節省總算力。"
keywords: ["HarnessRL", "開放式強化學習", "評分準則", "GRPO", "Reward Hacking", "大型語言模型後訓練", "ICLR 2027", "林廷恩", "Qwen-Character"]
tags: ["開放式強化學習", "評分準則", "GRPO", "Reward Hacking", "ICLR 2027"]
paper_title: "HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL"
paper_url: "https://arxiv.org/abs/2610.26426"
code_url: "https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/harnessrl/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/harnessrl-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/harnessrl-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/harnessrl/"
  - lang: "zh-Hans"
    url: "/blog/harnessrl-zh/"
  - lang: "zh-Hant"
    url: "/blog/harnessrl-zh-tw/"
  - lang: "x-default"
    url: "/blog/harnessrl/"
faqs:
  - q: "開放式強化學習（Rubric-based GRPO）最大的瓶頸是什麼？"
    a: "在醫療、科學、寫作與角色扮演等無單一標準答案的任務中，固定評分準則會隨策略成長快速失效。實測顯示 61.6% 的回覆配對帶有失效訊號（12.0% 盲區、15.6% 飽和、34.0% 虛假獎勵，含 19.8% 排序完全顛倒）。"
  - q: "為何單點修補評分準則或只加入探索引導不夠？"
    a: "三個介面高度連動：只加引導（RuscaRL）會推高飽和比例（15.6% → 17.1%）；只收緊準則（AMARIS）則會推高盲區比例（12.0% → 13.3%）。HarnessRL 聯動調整三介面，同時壓低三類失效。"
  - q: "即時評判器（JIT Critic）的作用是什麼？"
    a: "在任何候選更新生效前先於當前凍結策略上實測效果，僅當落入校準接受帶時才採納。移除後 OOD 分數由 49.8 掉至 45.9，準則反覆撤銷率由 1.6% 暴升至 14.1%。"
  - q: "整體訓練算力會更貴嗎？"
    a: "不會，反而更省。雖單步為 GRPO 的 1.6 倍，但第 250 步（總計 17.5 叢集小時）即達最佳 OOD，低於 GRPO 的 475 步（20.4 小時）。"
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM（ICLR 2026 Oral, Top 1%）圖文解析"
    url: "/blog/p-genrm-zh-tw/"
    note: "首個具備測試時用戶擴展的個人化生成式獎勵模型，8B 全面超越 70B 與 OpenAI o3。"
  - title: "全雙工語音對話四年演進脈絡（2022–2026）"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
    note: "從 KDD 2022 三元輪次控制架構到端到端全雙工語音大模型的系統回顧。"
---

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">+3.1 分</div>
    <div class="kpi-label">Qwen3.5-9B OOD 超越最強基線 AMARIS++（超越 GRPO +5.9 分）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">17.5 小時</div>
    <div class="kpi-label">第 250 步即達最佳 OOD，總叢集小時低於 GRPO 的 20.4 小時（475 步）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">1.6%</div>
    <div class="kpi-label">評分準則反覆撤銷率（移除記憶與評判器時達 22.3%）</div>
  </div>
</div>

在醫療、科學、寫作與角色扮演等**開放式強化學習**任務中，策略模型每一步都在演化，靜態評分準則（Rubric）與固定取樣配置卻原地踏步。先透過下方動畫一眼掌握 **HarnessRL（ICLR 2027）** 的完整運作閉環：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/harnessrl_loop.gif' | relative_url }}" alt="HarnessRL 五步動態演化演示">
  <figcaption><strong>動態總覽（GIF）：</strong>從診斷靜態 GRPO 中 61.6% 的獎勵失效，到三介面動態訓練框架與 JIT Critic 實測把關的完整流程。</figcaption>
</figure>

---

## 一、靜態 Rubric-GRPO 中 61.6% 的失效診斷

以不看 Rubric 的更強 Oracle 裁判（Claude Sonnet 5，與人類共識 Kendall's $\tau = 0.82$）檢視 500 步 GRPO 訓練，可見訓練分數持續走高，真實品質卻於第 200 步見頂衰退：

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三類獎勵失效：盲區、飽和、虛假獎勵">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="三類失效佔比與訓練獎勵背離真實品質曲線">
  </div>
  <figcaption><strong>圖 1：</strong>左圖呈現裁判評分 $S$ 與真實排序 $Q$ 的三種失配；右圖顯示 61.6% 的配對失效（12.0% 盲區、15.6% 飽和、34.0% 虛假，含 19.8% 完全顛倒）。</figcaption>
</figure>

點擊下方按鈕查看三類失效的對應機制：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動診斷圖解</div>
      <div class="widget-title">三類獎勵失效與 HarnessRL 精準介面路由</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="spurious">虛假獎勵 (34.0%)</button>
      <button class="w-btn" type="button" data-w-tab="saturated">任務飽和 (15.6%)</button>
      <button class="w-btn" type="button" data-w-tab="blind">探索盲區 (12.0%)</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="spurious">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效症狀</h4><p>準則雖能拉開分數，但 19.8% 配對被<strong>排反</strong>——模型學會靠開頭客套讚美或結尾宣稱達標刷高分。</p></div>
      <div class="w-box"><h4>單點修補副作用</h4><p>僅收緊準則卻無引導（AMARIS）會將門檻推離探索範圍，使<strong>盲區反升</strong>（12.0% &rarr; 13.3%）。</p></div>
      <div class="w-box"><h4>HarnessRL &rarr; 評分準則 ($c_t$)</h4><p>執行結構化改寫並鎖定錨點，JIT Critic 要求修正必須實質<strong>壓低</strong>被刷高的舊組分數（$\Delta_c \in [3.1, 28.0]$）。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="saturated">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效症狀</h4><p>組內全數過關（$S = [\checkmark,\checkmark,\checkmark,\checkmark]$），零變異數導致無有效梯度且浪費算力。</p></div>
      <div class="w-box"><h4>單點修補副作用</h4><p>僅加入探索引導（RuscaRL）會加速刷滿舊準則，使<strong>飽和攀升</strong>（15.6% &rarr; 17.1%）。</p></div>
      <div class="w-box"><h4>HarnessRL &rarr; 任務取樣 ($p_t$)</h4><p>分級調降取樣權重並搭配重要性取樣修正 $u_t = 1/(Np_t^i)$，維持原始目標無偏。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="blind">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效症狀</h4><p>組內全數零分（$S = [\times,\times,\times,\times]$），策略自身取樣無法觸及目標行為。</p></div>
      <div class="w-box"><h4>單點修補副作用</h4><p>常駐引導會使模型過擬合訓練提示，域外（OOD）幾乎無法遷移。</p></div>
      <div class="w-box"><h4>HarnessRL &rarr; 探索引導 ($g_t$)</h4><p>動態掛載 <code>&lt;criterion&gt;</code> / <code>&lt;reference&gt;</code> / <code>&lt;critique&gt;</code>，經 JIT Critic 驗證（$\Delta_g \in [10.2, 28.0]$），掌握後主動撤除。</p></div>
    </div>
  </div>
</div>

---

## 二、三介面協同框架、雙索引記憶與 JIT Critic

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 系統總覽">
  <figcaption><strong>圖 2：</strong>透過雙索引記憶庫（時間索引過濾雜訊；語義索引提供 58% 跨任務參考樣本，將採納率由 44% 提升至 71%）驅動歸因—提案—即時評判閉環。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="HarnessRL 單步運作與 JIT Critic 駁回重試流程">
  <figcaption><strong>圖 3：</strong>寫作任務單步閉環實例。JIT Critic 拒絕第一輪過強引導（$\Delta_g = +31.7$）與無效準則改動（$\Delta_c = -0.4$），第二輪校準通過後生效，使準則撤銷率從 <strong>22.3%</strong> 降至 <strong>1.6%</strong>。</figcaption>
</figure>

---

## 三、五領域評測與算力效率（互動比較）

於醫療、科學、寫作、角色扮演與指令遵循五大領域及五項獨立 OOD 基準（**MedQA、GPQA-Diamond、WritingBench、RoleBench、IFBench**）之實測結果：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動式實驗比較</div>
      <div class="widget-title">HarnessRL vs. 各動態基線（Qwen3.5-4B / 9B）</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="9b-ood">Qwen3.5-9B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="9b-id">Qwen3.5-9B · 域內</button>
      <button class="w-btn" type="button" data-w-tab="4b-ood">Qwen3.5-4B · OOD</button>
      <button class="w-btn" type="button" data-w-tab="4b-id">Qwen3.5-4B · 域內</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="9b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong> — 醫療 58.9 · 科學 41.6 · 寫作 78.3 · 角色 63.9 · 指令 43.6</span><strong>57.3 (+3.1)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++（無 JIT Critic）</span><strong>54.2</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>53.8 / 53.5</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL</span><strong>52.0 / 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>51.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="9b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong></span><strong>69.5 (+2.9)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>66.6</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>66.0 / 65.9</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>63.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="4b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong> — 醫療 46.5 · 科學 35.4 · 寫作 73.0 · 角色 56.6 · 指令 37.5</span><strong>49.8 (+2.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>47.0</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>46.5 / 46.2</strong></div><div class="bar-track"><div class="bar-val" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>43.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="4b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL（本文）</strong></span><strong>64.5 (+3.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>61.5</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / RuscaRL</span><strong>60.9 / 60.8</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>57.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="三類獎勵失效演化對比">
  <figcaption><strong>圖 4：</strong>HarnessRL 唯一同時壓低盲區（10.5%）、飽和（13.4%）與虛假獎勵（27.2%），使獎勵與 Oracle 一致性從 38.4% 升至 48.9%。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="訓練叢集算力效率前沿">
  <figcaption><strong>圖 5：</strong>HarnessRL 於第 250 步（總計 17.5 叢集小時）即達最佳 OOD，比 GRPO（475 步、20.4 小時）花更少總算力卻領先 +5.9 分。</figcaption>
</figure>

---

## 四、單一任務全程演化軌跡

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="纖維素濾紙科學題目 500 步動態演化追蹤">
  <figcaption><strong>圖 6：</strong>Step 260 收緊漏洞準則後，組內訓練分數由 100 驟降至 32.8，而 <strong>Oracle 真實品質穩步攀升（58.1 &rarr; 61.0）</strong>。</figcaption>
</figure>

完整論文請見 [arXiv:2610.26426](https://arxiv.org/abs/2610.26426)，開源專案請見 [Tongyi-ConvAI/Qwen-Character/HarnessRL](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL)。
