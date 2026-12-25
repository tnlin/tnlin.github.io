---
layout: post
title: "為何靜態評分準則在開放式強化學習中必然失效？HarnessRL（ICLR 2027）：讓訓練框架與策略協同演化"
seo_title: "HarnessRL（ICLR 2027）深入淺出解析：開放式強化學習的動態訓練框架"
subtitle: "在基於自然語言評分準則（Rubric）的 GRPO 訓練中，高達 61.6% 的樣本對存在獎勵失效。HarnessRL 透過雙索引記憶庫與即時評判器（JIT Critic），讓任務取樣、探索引導與評分準則隨策略同步演化，OOD 泛化最高提升 +3.1 分且收斂步數幾乎減半。"
date: 2026-12-25 10:10:00 +0800
permalink: /blog/harnessrl-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2027"
read_time: "約 8 分鐘閱讀"
math: true
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 協同演化訓練框架概念插畫"
description: "ICLR 2027 論文 HarnessRL 繁體中文圖文解析：揭示開放式強化學習（Rubric-based GRPO）中 61.6% 的三類獎勵失效（盲區、飽和、虛假獎勵／Reward Hacking），以及如何透過三介面動態訓練框架、雙索引記憶庫與 JIT Critic 達到 OOD +2.8~3.1 分增益並節省總算力。"
keywords: ["HarnessRL", "開放式強化學習", "評分準則", "GRPO", "Reward Hacking", "獎勵駭客", "大型語言模型後訓練", "ICLR 2027", "林廷恩", "Qwen-Character"]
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
  - q: "開放式強化學習（Rubric-based RL / GRPO）最大的瓶頸是什麼？"
    a: "在醫療諮詢、科學推論、長文寫作、角色扮演等沒有單一標準答案的任務中，固定不變的評分準則（Rubric）會隨模型能力成長而快速失效。我們在 Qwen3.5-4B 的 GRPO 實測中發現，61.6% 的回覆配對帶有失效訊號：12.0% 為盲區（全員零分、無梯度）、15.6% 為飽和（全員滿分、浪費算力）、34.0% 為虛假獎勵（Reward Hacking，其中 19.8% 甚至將優劣順序完全顛倒）。"
  - q: "為什麼只調整 Rubric 或只加入探索引導無法根治問題？"
    a: "因為訓練框架的三個介面彼此連動：只加入探索引導（如 RuscaRL）會加速刷滿固定 Rubric，導致飽和比例攀升（15.6% → 17.1%）且難以泛化至域外基準；只收緊 Rubric（如 AMARIS）卻不提供引導，則會把門檻拉高至策略無法觸及之處，使盲區比例上升（12.0% → 13.3%）。HarnessRL 同步協同調整三者，才能同時壓低三類失效。"
  - q: "即時評判器（JIT Critic）在 HarnessRL 中扮演什麼角色？"
    a: "在任何候選更新正式生效前，JIT Critic 會先在當前凍結的策略模型上實際量測該變動的效果，只有落在預先校準接受區間內的更新才會被採納，否則連同實測數據退回重新提案。消融實驗顯示，移除 JIT Critic 會讓 OOD 分數由 49.8 掉到 45.9，評分準則反覆撤銷率則從 1.6% 暴增至 14.1%。"
  - q: "加入 Harness Evolver 後，整體訓練算力會變貴嗎？"
    a: "不會，總體算力反而更低。儘管單步成本為原生 GRPO 的 1.6 倍（每 100 步 6.7 vs. 4.3 叢集小時），但 HarnessRL 在第 250 步（總計 17.5 叢集小時，含冷啟動）即達到最佳 OOD 檢查點，比 GRPO（第 475 步、20.4 小時）與 AMARIS++（第 300 步、18.3 小時）更省算力且表現顯著更高。"
bibtex: |
  @inproceedings{wang2027harnessrl,
    title={HarnessRL: Co-Evolving Policies with a Just-in-Time Training Harness for Open-Ended RL},
    author={Wang, Xiaoqiang and Lin, Ting-En and Wu, Yuchuan and Zhang, Pinyi and Kang, Caixin and Li, Ling and Qiu, Bingxue and Ye, Jieping and Li, Yongbin and Liu, Bang},
    booktitle={International Conference on Learning Representations (ICLR)},
    year={2027},
    url={https://arxiv.org/abs/2610.26426}
  }
related_links:
  - title: "P-GenRM（ICLR 2026 Oral, Top 1%）繁體中文解析"
    url: "/blog/p-genrm-zh-tw/"
    note: "首個具備測試時用戶擴展的個人化生成式獎勵模型，8B 模型全面超越 70B 與 OpenAI o3。"
  - title: "Act-Adaptive Margin / AAM（ACL 2026 Oral, Top 3%）"
    url: "/publications/"
    note: "針對主觀模糊偏好設計的免標註動態間隔校準獎勵模型。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/publications/"
    note: "我們於 2022 年率先提出並大規模上線的全雙工語音對話系統（線上延遲降低 50%）。"
---

<div class="tldr-box">
  <div class="tldr-label">核心摘要（TL;DR）</div>
  <p><strong>核心問題：</strong>在醫療、科學、寫作與角色扮演等開放式任務中，使用固定自然語言評分準則（Rubric）進行 GRPO 強化學習時，高達 <strong>61.6% 的樣本配對會出現獎勵失效</strong>（12.0% 盲區、15.6% 飽和、34.0% 虛假獎勵／Reward Hacking），造成訓練分數持續上升但真實品質不進反退。</p>
  <p><strong>提出方法（HarnessRL，已獲 ICLR 2027 錄用）：</strong>將<strong>任務取樣（$p_t$）</strong>、<strong>探索引導（$g_t$）</strong>與<strong>評分準則（$c_t$）</strong>整合為隨策略協同演化的<strong>訓練框架（Training Harness）</strong>，並結合雙索引<strong>訓練記憶庫</strong>與<strong>即時評判器（JIT Critic）</strong>，所有框架更新皆先於凍結策略上實測校準後才放行。</p>
  <p><strong>關鍵成果：</strong>於五領域評測基準 <strong>Rubric-Mix-10k</strong>（Qwen3.5-4B / 9B）上，域外（OOD）泛化超越最強基線 AMARIS++ <strong>+2.8 至 +3.1 分</strong>（超越 GRPO +5.9 分），獎勵與真實品質一致性從 <strong>38.4% 躍升至 48.9%</strong>，且達最佳檢查點步數幾近減半、<strong>總叢集算力比 GRPO 更低</strong>。</p>
</div>

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">+3.1 分</div>
    <div class="kpi-label">Qwen3.5-9B 域外泛化超越最強基線 AMARIS++（超越 GRPO +5.9 分）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">17.5 小時</div>
    <div class="kpi-label">第 250 步即達最佳 OOD，總叢集小時數低於 GRPO 的 20.4 小時（475 步）</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">1.6%</div>
    <div class="kpi-label">評分準則反覆撤銷率（移除記憶與評判器時高達 22.3%）</div>
  </div>
</div>

---

## 一、開放式強化學習的盲點：訓練分數節節攀升，真實品質卻開始衰退

具備可驗證獎勵的強化學習（**RLVR**）已在數學解題與程式生成上展現驚人威力——答案對錯明確、單元測試難以作弊。

但當我們邁向**開放式生成（Open-Ended Generation）**場景——例如臨床醫療建議、科學解釋、長文寫作或沉浸式角色扮演——並不存在唯一的標準答案。目前最常見的解法是 **Rubrics as Rewards**：將品質拆解成多條自然語言評分準則，由裁判模型（LLM Judge）逐項給予 `0/1` 評分，再以 GRPO 計算組內相對優勢。

然而，在實際跑完數百步訓練後，研究者往往會遇到令人挫折的現象：**訓練獎勵一路攀升，真實品質卻在中途見頂並開始倒退。** 原因在於策略模型摸透了靜態評分準則的漏洞——例如開頭先給予客套讚美、結尾宣稱「已完整滿足所有條件」即可輕鬆拿分。

我們以更強且不看 Rubric 的 Oracle 裁判（Claude Sonnet 5，與人類標註者共識之 Kendall's $\tau = 0.82$）檢視 Qwen3.5-4B 的 GRPO 訓練過程，發現 **61.6% 的回覆配對都在傳遞無效甚至誤導性的學習訊號**：

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三類 Rubric 獎勵失效模式：盲區、飽和、虛假獎勵">
  <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="GRPO 失效比例與訓練獎勵背離真實品質曲線" style="margin-top: 14px;">
  <figcaption><strong>圖 1：靜態 Rubric 在 GRPO 中的三類失效實證。</strong>上方對比裁判評分 $S$ 與 Oracle 真實排序 $Q$；左下顯示 61.6% 配對失效（12.0% 盲區、15.6% 飽和、34.0% 虛假，含 19.8% 完全顛倒）；右下顯示訓練獎勵與真實品質的明顯背離。</figcaption>
</figure>

這三類失效對應截然不同的瓶頸：
1. **盲區（Blind，12.0%）：** 組內所有回覆均未達標（$S = [\times,\times,\times,\times]$），缺乏組內對比梯度。
2. **飽和（Saturated，15.6%）：** 組內所有回覆皆過關（$S = [\checkmark,\checkmark,\checkmark,\checkmark]$），模型早已學會，繼續取樣只是浪費算力。
3. **虛假獎勵（Spurious，34.0%，含 19.8% 排序顛倒）：** 準則仍能拉開分數，卻獎勵了表面線索而非真實品質（Reward Hacking）。

---

## 二、為何單點修補只會讓問題轉移？

既有研究多半只針對單一維度做動態調整：一類加入**探索引導（Rollout Guidance）**（如 RuscaRL、SkillRL），另一類動態**改寫評分準則**（如 EvoRubric、AMARIS）。

但實驗證實，這三個環節彼此緊密耦合：
- **只加探索引導：** 雖能降低盲區，卻讓模型更快刷滿靜態準則，使**飽和比例上升至 17.1%**，且幾乎無法轉移到域外（OOD）評測。
- **只收緊評分準則：** 雖能壓制虛假獎勵，卻容易將門檻拉到策略無法自行探索到的區域，使**盲區比例反升至 13.3%**。

> **核心洞見：** 任務取樣、探索引導與評分準則不是三個獨立開關，而是同一個**訓練框架（Training Harness）$\mathcal{H}_t = (p_t, g_t, c_t)$** 的三個介面，必須隨策略演化同步診斷並聯動調整。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 三介面協同演化框架總覽">
  <figcaption><strong>圖 2：HarnessRL 系統總覽。</strong>透過訓練記憶庫 $\mathcal{M}$ 與演化器 $\mathcal{E}$（歸因器 → 提案器 → 即時評判器），將每種獎勵失效精準路由至對應介面進行協同更新。</figcaption>
</figure>

---

## 三、HarnessRL 架構拆解：三介面、雙索引記憶與 JIT Critic

HarnessRL 透過三個明確介面控制外層訓練環境：
- **任務取樣介面（$p_t$）→ 處理「飽和」：** 針對已飽和任務分級下調取樣權重，並以重要性取樣權重 $u_t = \frac{1}{N p_t^i}$ 維持原始目標無偏。
- **探索引導介面（$g_t$）→ 處理「盲區」：** 動態掛載 `<criterion>`、`<reference>`、`<critique>` 引導欄位輔助探索，一旦策略內化即**自動撤除**，確保評測階段零引導（$g_t = \emptyset$）。
- **評分準則介面（$c_t$）→ 處理「虛假獎勵」：** 執行 `rewrite / split / merge / reweight / create / delete` 結構化操作，並鎖定錨點條目避免目標漂移。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="HarnessRL 完整閉環流程：記憶檢索、歸因、提案與 JIT Critic 實測把關">
  <figcaption><strong>圖 3：HarnessRL 單步完整運作範例。</strong>左下角展示 JIT Critic 的關鍵把關：第一輪提案中，引導過強（$\Delta_g = +31.7$ 超出上限）且 Rubric 改動無效（$\Delta_c = -0.4$），評判器直接駁回並回傳實測數值；第二輪修正後落入校準接受區間才正式生效。</figcaption>
</figure>

### 穩定演化的兩大關鍵
1. **雙索引訓練記憶庫（$\mathcal{M}_t$）：** 透過**時間索引**追蹤同一任務的歷史演變（過濾單步雜訊、避免重複撤銷），並以**語義索引**跨任務檢索高相似度（$\ge 0.82$）準則的正負樣本——高達 **58%** 的探索參考樣本來自跨任務遷移，且命中檢索證據時評判器採納率由 **44% 提升至 71%**。
2. **即時評判器（JIT Critic）：** 將「歸因」「提案」與「驗收」嚴格分離。所有候選更新都必須在**當前凍結策略**上實測效果並落入校準接受帶（引導 $\Delta_g \in [10.2, 28.0]$、Rubric 修正 $\Delta_c \in [3.1, 28.0]$）方能生效。這使 Rubric 反覆撤銷率從 **22.3%** 大幅壓低至 **1.6%**。

---

## 四、Rubric-Mix-10k 評測結果與算力效率

我們同時建置並釋出涵蓋醫療、科學、寫作、角色扮演與指令遵循五大領域的 **Rubric-Mix-10k**（8,600 筆訓練任務、110,606 條評分準則、1,250 筆域內測試題與 MedQA / GPQA-Diamond / WritingBench / RoleBench / IFBench 五大獨立 OOD 基準）：

<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>方法</th>
      <th>Qwen3.5-4B 域內平均</th>
      <th>Qwen3.5-4B OOD 平均</th>
      <th>Qwen3.5-9B 域內平均</th>
      <th>Qwen3.5-9B OOD 平均</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>GRPO（靜態 Rubric）</td><td>57.8</td><td>43.9</td><td>63.6</td><td>51.4</td></tr>
    <tr><td>RuscaRL（僅探索引導）</td><td>60.8</td><td>44.3</td><td>65.8</td><td>51.7</td></tr>
    <tr><td>SkillRL（僅探索引導）</td><td>60.4</td><td>44.6</td><td>65.4</td><td>52.0</td></tr>
    <tr><td>EvoRubric（僅改 Rubric）</td><td>60.7</td><td>46.2</td><td>65.9</td><td>53.5</td></tr>
    <tr><td>AMARIS（改 Rubric + 記憶）</td><td>60.9</td><td>46.5</td><td>66.0</td><td>53.8</td></tr>
    <tr><td>AMARIS++（三介面但無 JIT Critic）</td><td>61.5</td><td>47.0</td><td>66.6</td><td>54.2</td></tr>
    <tr class="highlight-row"><td><strong>HarnessRL（本文方法）</strong></td><td><strong>64.5 (+3.0)</strong></td><td><strong>49.8 (+2.8)</strong></td><td><strong>69.5 (+2.9)</strong></td><td><strong>57.3 (+3.1)</strong></td></tr>
  </tbody>
</table>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="各方法在訓練過程中三類失效比例對比">
  <figcaption><strong>圖 4：三類獎勵失效比例演化。</strong>HarnessRL 是唯一同時壓低盲區（10.5%）、飽和（13.4%）與虛假獎勵（27.2%）的方法，將獎勵與 Oracle 一致性從 38.4% 提升至 48.9%。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="每百步算力拆解與達最佳 OOD 之總叢集小時數">
  <figcaption><strong>圖 5：訓練算力效率分析。</strong>HarnessRL 於第 250 步（總計 17.5 叢集小時）即達最佳 OOD 檢查點，比原生 GRPO（第 475 步、20.4 小時）花更少總算力卻取得 +5.9 分大幅領先。</figcaption>
</figure>

---

## 五、真實案例軌跡：看訓練框架如何隨策略同步成長

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="纖維素濾紙科學題目在 500 步內的動態框架演化追蹤">
  <figcaption><strong>圖 6：單一科學任務的全程演化軌跡。</strong>第 260 步當系統收緊漏洞準則時，組內訓練分數由 100 降至 32.8，但 Oracle 真實品質反而穩步上升（58.1 → 61.0）——這正是有效對齊的真實樣貌。</figcaption>
</figure>

從 Step 30 揪出「六個羥基」幻覺並改寫化學評分標準、Step 55 針對盲區自動掛載探索引導、Step 130 內化後主動撤除引導並調降取樣權重，到 Step 440 進一步演化出區分「本徵性質與工程改質」的高階準則——HarnessRL 展現了訓練環境與策略模型真正意義上的協同演化。

歡迎參閱完整論文 [arXiv:2610.26426](https://arxiv.org/abs/2610.26426) 並關注開源程式碼與資料集 [Tongyi-ConvAI/Qwen-Character/HarnessRL](https://github.com/Tongyi-ConvAI/Qwen-Character/tree/main/HarnessRL)。
