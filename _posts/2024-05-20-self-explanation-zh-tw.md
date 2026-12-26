---
layout: post
featured: false
category_key: editing
category_label: "演化與編輯"
title: "Self-Explanation Prompting：以逐句自解釋激發大語言模型多輪對話理解"
seo_title: "Self-Explanation Prompting（LREC-COLING 2024）：以逐句自解釋提升大語言模型多輪對話理解"
subtitle: "零樣本思維鏈（CoT）在簡短數學題上表現亮眼，卻在多輪對話 MultiWOZ 2.1 上讓 GPT-3.5-Turbo 驟降 8.29 分。只要引導模型在作答前先逐句解釋每輪對話，零樣本效能便橫掃六大對話基準，並於其中五項勝過 4-shot 範例提示。"
card_summary: "任務無關的零樣本逐句自解釋提示將 GPT-3.5-Turbo 於 MultiWOZ 2.1 推至 44.44（+8.51）、STARv2 推至 63.66（+11.78），六大對話基準全勝零樣本基線並於五項超越 4-shot。"
date: 2024-05-20 08:50:00 +0800
permalink: /blog/self-explanation-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "LREC-COLING 2024"
read_time: "約 5 分鐘"
math: true
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "蜿蜒藍色緞帶穿過兩枚半透明玻璃稜鏡，在藍圖網格上聚焦投射為稜角分明的陶紅八面體"
description: "LREC-COLING 2024 論文 Self-Explanation Prompting 研究文章：剖析思維鏈在長多輪對話上失靈的結構原因，以零樣本逐句自解釋顯著強化 MultiWOZ 2.1、STARv2、SGD、SpokenWOZ、MELD 與 MuTual 表現。"
keywords: ["Self-Explanation Prompting", "自解釋提示", "對話理解", "任務型對話", "MultiWOZ", "STARv2", "零樣本提示", "思維鏈", "LREC-COLING 2024", "林廷恩"]
tags: ["提示工程", "對話理解", "任務型對話", "LREC-COLING 2024"]
paper_title: "Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models"
paper_url: "https://arxiv.org/abs/2309.12940"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/self-explanation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/self-explanation/"
  - lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
  - lang: "x-default"
    url: "/blog/self-explanation/"
faqs:
  - q: "為何零樣本思維鏈（CoT）在多輪任務型對話上反而拉低準確率？"
    a: "數學推理題的上下文極短（MultiArith 平均 16.6 token、GSM8K 平均 33.6 token），答案需靠模型內部多步演算推導；反之多輪對話常跨越上千 token（SGD 平均 940.9 token、MultiWOZ 1,229.7 token），答案搜尋空間錨定在外部對話脈絡中。套用「一步一步思考」的 CoT 會令 GPT-3.5-Turbo 在 MultiWOZ 2.1 自 35.93 跌落至 27.64。"
  - q: "Self-Explanation 提示實際上如何運作？"
    a: "它採用任務無關的零樣本模板（C:[C]. Q:[Q]. A:[A]），指示模型在作答前先逐句剖析對話、為每一輪話語寫出解釋，再依據解釋完成下游任務。此舉能將零散口語轉化為清楚的意圖與狀態更新抽象，無需任何少樣本範例或針對資料集重訓檢索器。"
  - q: "Self-Explanation 於六大對話基準對比零樣本與 4-shot 基線的成效為何？"
    a: "在 GPT-3.5-Turbo 上，Self-Explanation 於全數六個基準拿下零樣本最高分，並在其中五項超越 4-shot 上下文學習：MultiWOZ 2.1 達 44.44（較 Vanilla +8.51、較 4-shot +2.84）、STARv2 達 63.66（較 Vanilla +11.78、較 4-shot +10.73）、SGD 21.81、SpokenWOZ 14.89、MELD 61.71、MuTual 71.58；結合 GPT-4 更推進至 50.97、70.27、25.75、25.94、63.51 與 91.87。"
  - q: "此方法在哪些任務收益最顯著，限制又在何處？"
    a: "高度依賴結構化狀態與流程規範的任務型對話（STARv2 下一步動作預測與 MultiWOZ 2.1 對話狀態追蹤）增幅最為顯著；而在情緒辨識（MELD）與回覆選擇（MuTual）上進步相對溫和，因為語意層面的逐句解釋仍不足以涵蓋所有細膩的情感線索。"
bibtex: |
  @inproceedings{gao2024self,
    title={Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models},
    author={Gao, Haoyu and Lin, Ting-En and Li, Hangyu and Yang, Min and Wu, Yuchuan and Ma, Wentao and Li, Yongbin},
    booktitle={Proceedings of LREC-COLING 2024},
    year={2024},
    url={https://arxiv.org/abs/2309.12940}
  }
related_links:
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh-tw/"
    note: "語音對話系統中的全雙工輪次切換、回饋語選擇與插話偵測。"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh-tw/"
    note: "解決多任務順序知識編輯中的跨領域零空間衝突。"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh-tw/"
    note: "面向主觀對話偏好歧義的免標註動態獎勵邊界校準。"
---

在一題國小數學應用題後方補上一句 *「Let's think step by step」*，大語言模型的答對率立刻大幅躍進。但將同一套零樣本思維鏈（CoT）搬到多輪訂房或訂票對話 **MultiWOZ 2.1** 上，結果卻反其道而行：GPT-3.5-Turbo 的聯合目標準確率（JGA）不進反退，由 **35.93 陡降至 27.64**。

在 **Self-Explanation Prompting Improves Dialogue Understanding in Large Language Models**（LREC-COLING 2024）中，我們釐清推理導向提示為何在長多輪對話中水土不服，並受認知心理學啟發提出極簡零樣本策略：**Self-Explanation（自解釋）提示**。只要要求模型在作答前**先逐句解釋對話中的每一輪話語**，零樣本表現便於全部六個對話理解基準勝過 Vanilla、Zero-shot CoT 與 Plan-and-Solve，且無需耗用任何範例視窗，即在五個基準上超越 4-shot 上下文學習。

---

## 為何推理導向提示在多輪對話容易失準

任意語言任務都能拆解成兩塊：脈絡 $\mathcal{C}$ 與問題 $\mathcal{Q}$。順著這組結構對照數學推理與多輪對話理解，兩者的核心瓶頸截然不同：

- **推理任務著重「內部推演」，輸入脈絡極短。** 如 `MultiArith`（平均僅 **16.6 token**）與 `GSM8K`（**33.6 token**），題幹凝練簡短，最終數字並未直接出現在 $\mathcal{C}$ 中，答案搜尋空間位於模型內部的多步運算——這正是 CoT 與 Plan-and-Solve 大顯身手的舞台。
- **對話理解著重「外部脈絡」，輸入長度動輒上千。** 在 `SGD`（平均 **940.9 token**）與 `MultiWOZ`（**1,229.7 token**）等多輪任務型對話（TOD）資料集上，脈絡長度高達數學題的 35 至 70 倍。關鍵答案（如出發時間、改口後的目的地或下一步系統動作）原本就散落在使用者與系統來回交錯的對話裡，真正考驗的是精準細膩的語境掌握，而非繁複數值運算。

少樣本上下文學習（ICL）在此同樣顯得笨重：單筆多輪對話加上槽位定義已相當冗長，硬塞四組範例很容易擠爆視窗，且在 `SGD` 與 `MELD` 上 4-shot 甚至低於零樣本 Vanilla。至於 text-to-SQL 等特化做法，不僅得替每個資料集重訓範例檢索器，也難以套用到下一步動作預測等流程型任務。

---

## 以逐句自解釋建立對話理解鷹架

認知心理學經典研究（Chi et al., 1989）指出：學習者面對資訊量龐大的陌生文本時，主動向自己**逐段解釋（self-explanation）**能大幅增進對核心脈絡的掌握。我們將這項原則化作任務無關的零樣本模板 `C:[C]. Q:[Q]. A:[A]`，核心指令 `[A]` 簡明直接：

> *「Before you answer, first analyze the dialogue utterance by utterance, give every utterance an explanation. Then answer the questions based on your explanation.」*

搭配單純的貪婪解碼，模型在交出最終答案前必須先逐輪剖析對話。這種「先顯式詮釋、再執行任務」的步驟，會將零碎口語自動抽象為明確的說話者意圖、槽位邊界與條件更新，顯著減少遺漏與張冠李戴。

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-explanation/example.png' | relative_url }}" alt="MultiWOZ 火車訂票多輪對話中 Vanilla 提示與 Self-Explanation 自解釋提示之輸入輸出對照">
  <figcaption><strong>圖 1：</strong>MultiWOZ 火車訂票範例。上方：未先進行解釋時，模型將使用者修正後的出發時間（「leave after 13:45」）誤判為 <code>train-arriveby</code>，同時殘留舊的 <code>train-leaveat: after 13:15</code>；下方：逐句自解釋明確指出第 3 輪更新了第 1 輪的出發條件，進而輸出完全正確的對話狀態。</figcaption>
</figure>

相較於 Vanilla、籠統的 *「先理解（Understand）」* 或粗略的 *「先摘要（Summary）」* 觸發句，MultiWOZ 錯例分析顯示逐句自解釋能穩定化解三類高頻失誤：

1. **時間條件混淆：** 面對 *"I need to get to Michaelhouse cafe by 12:45"*，Vanilla 誤填為出發時間 `taxi-leaveat: 12:45`，Self-Explanation 精準辨識 *"by"* 對應抵達上限 `taxi-arriveby: 12:45`。
2. **關鍵槽位漏抓：** 面對 *"I am leaving Cambridge at 12:00 on Sunday, can you please tell me the travel time on that ride?"*，Vanilla 漏掉出發站（`train-departure: None`），Self-Explanation 完整保留 `train-departure: cambridge`。
3. **說話角色與任務邊界混淆：** 使用者僅詢問 *"attraction downing college"*，系統補充 *"Yes, it's on Regent Street in the centre of town"*；Vanilla 誤把系統提供的資訊寫成使用者篩選條件 `attraction-area: centre`，Self-Explanation 則清楚區隔角色，僅保留 `attraction-name: downing college`。

---

## 六大對話理解基準實測

我們在橫跨**三大對話任務類型、共六個資料集**上以 `gpt-3.5-turbo` 展開驗證，並進一步搭配 **GPT-4** 檢驗在更強底座上的延伸效果：

- **聲明式任務型對話（對話狀態追蹤，指標 JGA）：** `MultiWOZ 2.1`（7 領域、35 槽位、逾 1 萬段對話）、`SGD`（16 領域、逾 1.6 萬段對話）以及口語多模態資料集 `SpokenWOZ`（8 領域、5.7k 段對話、35 槽位）。
- **流程式任務型對話（下一步動作預測，指標 Weighted F1）：** `STARv2`（13 領域、24 項有向流程圖對話任務）。
- **對話情緒辨識（ERC）與回覆選擇（RS）：** `MELD`（取材自影集《六人行》逾 1 萬句情緒標註）與 `MuTual`（8k 段多輪聽力理解對話）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">Self-Explanation 於六大對話理解基準之表現（GPT-3.5-Turbo 與 GPT-4）</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="core">MultiWOZ 2.1 與 STARv2</button>
      <button class="w-btn" type="button" data-w-tab="dst">SGD 與 SpokenWOZ（DST）</button>
      <button class="w-btn" type="button" data-w-tab="erc">MELD（ERC）與 MuTual（RS）</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="core">
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation + GPT-4</strong> — MultiWOZ 2.1 JGA <strong>50.97</strong></span><strong>STARv2 70.27 F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation（GPT-3.5-Turbo）</strong> — MultiWOZ <strong>44.44 (+8.51)</strong> · 零樣本</span><strong>STARv2 63.66 (+11.78)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Plan-and-Solve（零樣本） — MultiWOZ 39.19</span><strong>STARv2 56.74</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla + 4-Shots（上下文學習） — MultiWOZ 41.60</span><strong>STARv2 52.93</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla（零樣本） — MultiWOZ 35.93</span><strong>STARv2 51.88</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>零樣本 Chain-of-Thought — MultiWOZ 27.64（較 Vanilla -8.29）</span><strong>STARv2 51.85</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="dst">
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation + GPT-4</strong> — SGD <strong>25.75</strong> · SpokenWOZ <strong>25.94</strong></span><strong>25.85 均分 JGA</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation（GPT-3.5-Turbo）</strong> — SGD <strong>21.81</strong> · SpokenWOZ <strong>14.89</strong></span><strong>18.35 均分 JGA</strong></div><div class="bar-track"><div class="bar-val sage" style="width:76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Plan-and-Solve — SGD 21.11 · SpokenWOZ 14.50</span><strong>17.81 均分 JGA</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>零樣本 Chain-of-Thought — SGD 19.69 · SpokenWOZ 13.26</span><strong>16.48 均分 JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla（零樣本） — SGD 18.96 · SpokenWOZ 13.75</span><strong>16.36 均分 JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla + 4-Shots — SGD 17.34 · SpokenWOZ 14.13</span><strong>15.74 均分 JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:61%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="erc">
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation + GPT-4</strong> — MELD <strong>63.51</strong> · MuTual <strong>91.87</strong></span><strong>91.87 MuTual</strong></div><div class="bar-track"><div class="bar-val warm" style="width:98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla + 4-Shots（GPT-3.5-Turbo） — MELD 55.09 (-4.05) · MuTual <strong>72.51</strong></span><strong>72.51 MuTual</strong></div><div class="bar-track"><div class="bar-val" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>Self-Explanation（GPT-3.5-Turbo）</strong> — MELD <strong>61.71</strong> · MuTual 71.58（零樣本最佳）</span><strong>71.58 MuTual</strong></div><div class="bar-track"><div class="bar-val sage" style="width:77%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>零樣本 Chain-of-Thought — MELD 61.48 · MuTual 70.61</span><strong>70.61 MuTual</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Plan-and-Solve — MELD 58.38 · MuTual 69.77</span><strong>69.77 MuTual</strong></div><div class="bar-track"><div class="bar-val muted" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Vanilla（零樣本） — MELD 59.14 · MuTual 68.97</span><strong>68.97 MuTual</strong></div><div class="bar-track"><div class="bar-val muted" style="width:69%"></div></div></div>
  </div>
</div>

六大資料集的實證趨勢相當清楚：

- **全數六個基準零樣本奪冠。** 在 `gpt-3.5-turbo` 上，Self-Explanation 全面勝過 Vanilla、Zero-shot CoT 與 Plan-and-Solve，於結構化任務型對話的領先幅度尤為可觀（`STARv2` 勝過 Vanilla `+11.78`、勝過 CoT `+11.81`；`MultiWOZ 2.1` 勝過 Vanilla `+8.51`、勝過 CoT `+16.80`）。
- **零範例預算，於五項超越 4-shot ICL。** Self-Explanation 在六個基準中的五項擊敗 `Vanilla + 4-shots`（`MultiWOZ 2.1` `44.44` vs `41.60`、`STARv2` `63.66` vs `52.93`、`SGD` `21.81` vs `17.34`、`SpokenWOZ` `14.89` vs `14.13`、`MELD` `61.71` vs `55.09`），並在 `MuTual` 緊追 4-shot（`71.58` vs `72.51`）。
- **清楚的適用邊界。** 只要任務勝負取決於細部語意狀態與流程規範追蹤（`STARv2`、`MultiWOZ 2.1`、`SGD`、`SpokenWOZ`），逐句自解釋便能釋放最大紅利；而在側重語氣情緒的 `MELD` 上增幅較溫和，反映字面語意解釋尚無法囊括所有情感線索。換用更強的 **GPT-4** 後，所有基準表現再上層樓（MultiWOZ `50.97`、STARv2 `70.27`、SpokenWOZ `25.94`、MuTual `91.87`）。

---

## 讓提示鷹架對齊任務的答案搜尋空間

Self-Explanation Prompting 為對話系統與代理應用的提示工程帶來三點歷久彌新的啟發：

- **區分「推理瓶頸」與「理解瓶頸」。** 通用分步推理提示預設輸入簡短、難點在內部演算；面對冗長多輪對話時，強制逐輪語意對齊才能壓制狀態漂移，於核心 TOD 基準領先 CoT 達 `+11.8` 至 `+16.8` 分。
- **解釋粒度決定細節保留度。** 明確要求模型針對**每一輪話語獨立解釋**，能把中途改口、時間條件與說話角色切分乾淨，避免高層摘要悄悄漏掉關鍵細節。
- **零樣本理解鷹架具備跨任務、跨底座的可移植性。** 無需挑選範例或重訓檢索器，同一條精煉指令即可直接覆蓋聲明式狀態追蹤、流程式動作預測、情緒辨識與回覆選擇，並隨模型能力提升持續放大成效。

完整 LREC-COLING 2024 論文請見 [arXiv:2309.12940](https://arxiv.org/abs/2309.12940)。
