---
layout: post
featured: true
category_key: rl
category_label: "強化學習"
title: "HarnessRL：面向開放式強化學習的協同演化訓練框架"
seo_title: "HarnessRL（ICLR 2027）：面向開放式強化學習的協同演化訓練框架"
subtitle: "靜態 Rubric GRPO 中有 61.6% 的 rollout 樣本對攜帶失效訊號。HarnessRL 透過即時評判器協同演化任務取樣、生成引導與評分準則，以更低總算力取得更高域外泛化。"
card_summary: "對靜態 Rubric GRPO 的系統審計發現 61.6% 的樣本對訊號失效。HarnessRL 協同演化取樣、引導與評分準則，以更低總算力顯著提升域外泛化。"
date: 2026-12-25 10:00:00 +0800
permalink: /blog/harnessrl-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2027"
read_time: "約 7 分鐘"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 三介面協同演化訓練框架示意圖"
description: "ICLR 2027 論文 HarnessRL 研究文章：揭示開放式 GRPO 中 61.6% 的失效樣本對（盲區、飽和、虛假），以及如何透過記憶庫與即時評判器協同演化訓練框架。"
keywords: ["HarnessRL", "開放式強化學習", "Rubric RL", "GRPO", "Reward Hacking", "訓練框架", "ICLR 2027", "林廷恩", "Qwen-Character"]
tags: ["強化學習", "開放式 RL", "Rubric 獎勵", "GRPO"]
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
  - q: "HarnessRL 解決開放式強化學習（GRPO）中的什麼核心問題？"
    a: "在醫療、科學、寫作、角色扮演等開放任務中，靜態 Rubric GRPO 有 61.6% 的 rollout 樣本對攜帶失效訊號：盲區（12.0%）、飽和（15.6%）與虛假準則（34.0%）。HarnessRL 協同演化任務取樣、生成引導與評分準則，同時壓低三類失效。"
  - q: "為什麼只改 Rubric 或只加生成引導不夠？"
    a: "單介面修改只會把問題推到另一個介面：只加引導會讓靜態題目更快飽和（15.6% → 17.1%）；只收緊準則會讓策略觸及不到新標準，反而拉高盲區比例（12.0% → 13.3%）。"
  - q: "即時評判器（JIT Critic）的作用是什麼？"
    a: "每次候選更新提交前，JIT Critic 都會在當前凍結策略上實測效果，僅放行落在校準區間內的改動。移除 JIT Critic 會讓 Qwen3.5-4B 域外分數從 49.8 掉至 45.9，準則倒掛率由 1.6% 升至 14.1%。"
  - q: "引入外層演化器會增加總訓練算力嗎？"
    a: "不會。雖然單步耗時較高（6.7 vs 4.3 叢集小時 / 百步），但 HarnessRL 在第 250 步就達到域外峰值，總耗時 17.5 叢集小時，低於 GRPO（第 475 步，20.4 叢集小時）。"
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM（ICLR 2026 Oral）"
    url: "/blog/p-genrm-zh-tw/"
    note: "支援測試時用戶擴展的個人化生成式獎勵模型。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh-tw/"
    note: "面向類人互動的全雙工口語對話系統。"
---

在數學與程式任務中，單元測試和符號驗證器能提供明確的對錯訊號。但在醫療問答、科學解釋、創意寫作、角色扮演等開放式任務裡，後訓練高度仰賴由 LLM Judge 評分的**自然語言評分準則（Rubric）**。

實際訓練中，這類任務經常出現令人困擾的現象：訓練面板上的獎勵曲線一路上升，真實評測品質卻停滯甚至下滑。根源在於——**策略模型每一步都在演進，圍繞它的整個訓練配置（取樣哪些題、如何探索、按什麼準則打分）卻始終靜止**。在 **HarnessRL**（ICLR 2027）中，我們定量審計了靜態 Rubric RL 失效的原因，並提出讓**訓練框架與策略模型協同演化**，在顯著提升域外泛化的同時反而降低了總訓練算力。

<div class="takeaway-box">
  <div class="takeaway-title">核心摘要</div>
  <ul>
    <li><strong>問題診斷：</strong>對 500 步標準 GRPO 的實證審計發現，<strong>61.6% 的 rollout 樣本對</strong>攜帶失效訊號——盲區（12.0%）、飽和（15.6%）與虛假準則（34.0%）。</li>
    <li><strong>核心方案：</strong>將任務取樣（$p_t$）、臨時生成引導（$g_t$）與評分準則（$c_t$）統一為可演化訓練框架，由雙索引記憶庫驅動，並於提交前經<strong>即時評判器（JIT Critic）</strong>在當前策略上實測驗證。</li>
    <li><strong>實驗成果：</strong>在 Qwen3.5-4B 與 9B 上，HarnessRL 較最強自適應基線於域外評測提升 <strong>+2.8 ~ +3.1 分</strong>（較 GRPO 提升 +5.9 分），達到峰值所需的<strong>總叢集算力反而更低</strong>（17.5 vs 20.4 叢集小時）。</li>
  </ul>
</div>

---

## 一、問題與挑戰：為何靜態 Rubric 會在訓練中途失效？

為了釐清訓練獎勵與真實品質背離的根因，我們對 Qwen3.5-4B 的 500 步 Rubric GRPO 進行全量審計，引入不看 Rubric 的強評審模型（Claude Sonnet 5，與人類標註一致性 Kendall's $\tau = 0.82$）作為 Oracle 品質參照。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三類失效訊號：盲區、飽和、虛假">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="失效佔比與獎勵/真實品質背離曲線">
  </div>
  <figcaption><strong>圖 1：</strong>左：對比 Rubric 評分（$S$）與 Oracle 真實排序（$Q$）劃分出三類失效樣本對。右：靜態 GRPO 中高達 61.6% 的樣本對失效（盲區 12.0%、飽和 15.6%、虛假 34.0% 且含 19.8% 反向倒掛），導致第 200 步之後訓練獎勵持續上漲而真實品質開始下滑。</figcaption>
</figure>

更重要的是，這三類失效分佈在 RL 迴圈的不同環節——**只調整其中一個旋鈕，往往會把失效推向另一個環節**。點擊下方標籤可對比三類失效與單介面修復的瓶頸：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動診斷</div>
      <div class="widget-title">三類 Rubric 失效機理與單介面修改的瓶頸</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="spurious">虛假準則 (34.0%)</button>
      <button class="w-btn" type="button" data-w-tab="saturated">任務飽和 (15.6%)</button>
      <button class="w-btn" type="button" data-w-tab="blind">探索盲區 (12.0%)</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="spurious">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效表現</h4><p>Rubric 分出了高低，但 <strong>19.8% 的樣本對排序與真實品質完全相反</strong>。模型學會靠開頭稱讚、堆砌字數或宣稱「已滿足全部要求」刷分。</p></div>
      <div class="w-box"><h4>單介面修復為何受限</h4><p>只收緊評分準則（EvoRubric / AMARIS）會讓新要求超出當前策略能力，反而推高<strong>盲區比例</strong>（12.0% &rarr; 13.3%）。</p></div>
      <div class="w-box"><h4>HarnessRL 對策 &rarr; 評分準則 ($c_t$)</h4><p>在鎖定核心錨點下執行 <code>rewrite / split / merge / create / delete</code>，經 JIT Critic 驗證（$\Delta_c \in [3.1, 28.0]$，須實測壓低刷分樣本得分）。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="saturated">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效表現</h4><p>組內所有 rollout 全部滿分（$S = [\checkmark,\checkmark,\checkmark,\checkmark]$），組內變異歸零，GRPO 優勢為 0，白白消耗算力。</p></div>
      <div class="w-box"><h4>單介面修復為何受限</h4><p>在固定 Rubric 上只加生成引導（RuscaRL）會加速題目飽和，反而推高<strong>飽和比例</strong>（15.6% &rarr; 17.1%）。</p></div>
      <div class="w-box"><h4>HarnessRL 對策 &rarr; 任務取樣 ($p_t$)</h4><p>逐步下調已掌握題目的取樣權重（$1.0 \to 0.61 \to 0.38 \to 0.17$），搭配重要性取樣修正 $u_t = 1/(Np_t^i)$ 維持梯度無偏。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="blind">
    <div class="w-grid-3">
      <div class="w-box"><h4>失效表現</h4><p>組內所有 rollout 全部失敗（$S = [\times,\times,\times,\times]$），策略靠自身探索始終碰不到正樣本，同樣變異歸零、無有效梯度。</p></div>
      <div class="w-box"><h4>單介面修復為何受限</h4><p>永久性鷹架容易讓策略過擬合到訓練提示詞，域外遷移有限（僅較 GRPO 高 +0.4）。</p></div>
      <div class="w-box"><h4>HarnessRL 對策 &rarr; 生成引導 ($g_t$)</h4><p>臨時掛載 <code>&lt;criterion&gt;</code>、<code>&lt;reference&gt;</code> 或 <code>&lt;critique&gt;</code>，驗證增幅在 $\Delta_g \in [10.2, 28.0]$ 內，掌握後立即撤除（評測時 $g_t = \emptyset$）。</p></div>
    </div>
  </div>
</div>

---

## 二、思考與方案：記憶驅動 + 即時評判的三介面協同演化

既然三類失效彼此耦合，HarnessRL 將訓練環境抽象為包含三個介面的**訓練框架（Training Harness）** $\mathcal{H}_t = (p_t, g_t, c_t)$，由外層**框架演化器（$\mathcal{E}$）**與**雙索引記憶庫（$\mathcal{M}$）**共同維護。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 系統架構：內層 RL 迴圈與外層演化器">
  <figcaption><strong>圖 2：</strong>HarnessRL 整體架構。內層 GRPO 按 $p_t$ 取題、於臨時引導 $g_t$ 下取樣、由 $c_t$ 評分；外層演化器檢索記憶庫 $\mathcal{M}$ 完成歸因、提案與實測驗證。</figcaption>
</figure>

讓訓練環境動態演進最大的風險是震盪與雜訊放大。我們在演算法與工程上引入兩項關鍵約束：

1. **雙索引記憶庫（$\mathcal{M}$）：** *時間索引*追蹤單題跨步歷史，避免被單步隨機取樣誤導；*語意索引*（`bge-base-en-v1.5`，餘弦相似度 $\ge 0.82$）檢索語意相近任務的成功軌跡作為跨任務參考——貢獻了 **58%** 的有效 `<reference>` 引導，並將評判器採納率由 **44% 提升至 71%**。
2. **即時評判器（JIT Critic）：** 嚴格分離「提出修改」與「採納修改」。任何引導或準則改寫在生效前都必須在**當前凍結策略**上實測驗證（最多 $B=3$ 輪修訂）。過強的引導（$\Delta_g > 28.0$）或未能堵住刷分漏洞的準則修改（$\Delta_c < 3.1$）會直接駁回。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="單步演化實錄：JIT Critic 駁回第 1 輪提案並於第 2 輪校準放行">
  <figcaption><strong>圖 3：</strong>單步演化實錄。第 1 輪中過強的引導（$\Delta_g = +31.7$）與無效準則修改（$\Delta_c = -0.4$）均被 JIT Critic 駁回，引導第 2 輪產生校準更新。結合記憶庫與即時評判器，準則倒掛率由 <strong>22.3%</strong> 降至 <strong>1.6%</strong>。</figcaption>
</figure>

---

## 三、實驗成果：更高的域外泛化，更低的總訓練算力

我們在五個開放領域（醫療、科學、創意寫作、角色扮演、指令遵循）上訓練 **Qwen3.5-4B** 與 **Qwen3.5-9B**，並於域內保留集與五個獨立域外基準（**MedQA**、**GPQA-Diamond**、**WritingBench**、**RoleBench**、**IFBench**）進行系統評測。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">HarnessRL 對比靜態 GRPO 與各類自適應基線</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="9b-ood">Qwen3.5-9B · 域外 OOD</button>
      <button class="w-btn" type="button" data-w-tab="9b-id">Qwen3.5-9B · 域內 ID</button>
      <button class="w-btn" type="button" data-w-tab="4b-ood">Qwen3.5-4B · 域外 OOD</button>
      <button class="w-btn" type="button" data-w-tab="4b-id">Qwen3.5-4B · 域內 ID</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="9b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 醫療 58.9 · 科學 41.6 · 寫作 78.3 · 角色 63.9 · 指令 43.6</span><strong>57.3 (+3.1)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++（三介面無 JIT Critic）</span><strong>54.2</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS（準則演化 + 記憶）</span><strong>53.8</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric（僅準則演化）</span><strong>53.5</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL（僅生成引導）</span><strong>52.0 / 51.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>51.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="9b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 醫療 64.6 · 科學 69.9 · 寫作 73.8 · 角色 63.5 · 指令 75.9</span><strong>69.5 (+2.9)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>66.6</strong></div><div class="bar-track"><div class="bar-val" style="width:82%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>66.0 / 65.9</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>RuscaRL / SkillRL</span><strong>65.8 / 65.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>63.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-ood">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 醫療 46.5 · 科學 35.4 · 寫作 73.0 · 角色 56.6 · 指令 37.5</span><strong>49.8 (+2.8)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>47.0</strong></div><div class="bar-track"><div class="bar-val" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / EvoRubric</span><strong>46.5 / 46.2</strong></div><div class="bar-track"><div class="bar-val" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SkillRL / RuscaRL</span><strong>44.6 / 44.3</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>43.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:62%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="4b-id">
    <div class="bar-row"><div class="bar-meta"><span><strong>HarnessRL</strong> — 醫療 59.3 · 科學 64.6 · 寫作 69.2 · 角色 58.9 · 指令 70.7</span><strong>64.5 (+3.0)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS++</span><strong>61.5</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AMARIS / RuscaRL</span><strong>60.9 / 60.8</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>EvoRubric / SkillRL</span><strong>60.7 / 60.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GRPO（靜態 Rubric）</span><strong>57.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:63%"></div></div></div>
  </div>
</div>

### 三類失效同步下降，總算力位於帕累托前沿

- **唯一同步壓低三類失效的方法：** HarnessRL 將獎勵評分與 Oracle 真實品質的一致率由 **38.4% 提升至 48.9%**。
- **單步略貴，但總算力更省：** 儘管 JIT 驗證使每百步耗時為 6.7 叢集小時（GRPO 為 4.3 叢集小時，16 節點 H100），但有效梯度密度大幅提升——HarnessRL 在**第 250 步（17.5 叢集小時）**即達域外最高點，總成本低於 GRPO（第 475 步，20.4 叢集小時）與 AMARIS++（第 300 步，18.3 叢集小時）。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="500 步訓練過程中盲區、飽和與虛假樣本對比例變化">
  <figcaption><strong>圖 4：</strong>訓練全程三類失效比例演化（Qwen3.5-4B）。唯有 HarnessRL 同時壓低盲區、飽和與虛假三類失效。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="單步耗時構成與達到最佳 OOD 檢查點的總叢集算力對比">
  <figcaption><strong>圖 5：</strong>16 節點 H100 叢集上的算力—效果帕累托前沿。HarnessRL 以更少的總叢集小時取得更高的域外表現。</figcaption>
</figure>

### 單題 500 步演化實錄

追蹤一道科學問答題（*「纖維素濾紙的哪些性質使其適合分析與臨床用途？」*）可清楚看見三個介面如何接力配合：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="單一科學任務 500 步取樣權重、生成引導與評分準則協同演化軌跡">
  <figcaption><strong>圖 6：</strong>單題生命週期追蹤。第 260 步收緊一條寬鬆準則後，訓練獎勵由 100 驟降至 32.8，但 Oracle 真實品質卻由 58.1 穩步上升至 61.0。</figcaption>
</figure>

- **Step 30（虛假）：** 捕獲「六個羥基」這一化學幻覺在寬鬆準則下拿到高分，改寫為精確化學檢查項。
- **Step 55（盲區）：** 模型尚未探索出偶聯反應機理，臨時掛載 `<criterion>` 與 `<reference>` 引導。
- **Step 130（飽和）：** 核心考點掌握後撤除引導、下調取樣權重並合併冗餘細則。
- **Step 260–440：** 引入更深層區分維度（固有性質 vs 工程改性），把取樣預算讓渡給尚未飽和的難題。

---

## 四、核心啟發（Takeaways）

1. **開放式 RL 的 Reward Hacking 不是單純的打分器問題，而是系統耦合問題。** 單獨改 Rubric 會製造盲區，單獨加引導會加速飽和；取樣分佈、探索引導與評分標準必須聯動演化。
2. **絕不放行未經實測驗證的環境修改。** 消融實驗中掉點最大的正是移除 JIT Critic（4B 域外 49.8 &rarr; 45.9，準則倒掛率 1.6% &rarr; 14.1%）。在當前凍結策略上做即時實測，是動態訓練框架穩定的關鍵。
3. **訓練獎勵突然下降有時反而是更健康的訊號。** 如圖 6 所示，堵住虛假評分漏洞會讓表面分數驟降，卻換來真實能力的持續攀升；監控訊號健康度比追求單調上漲的 Judge 分數更有價值。
4. **高訊號密度比廉價單步更划算。** 投入少量單步算力篩選與校準有效梯度，能把達到最優域外泛化的總步數與總叢集小時同步壓低。

完整方法細節與消融實驗請參閱[論文原文（arXiv:2610.26426）](https://arxiv.org/abs/2610.26426)與[程式碼倉庫](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL)。
