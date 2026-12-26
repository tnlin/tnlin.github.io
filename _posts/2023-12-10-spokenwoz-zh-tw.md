---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "SpokenWOZ：面向口語任務型對話的大規模語音-文本基準"
seo_title: "SpokenWOZ（NeurIPS 2023）：面向口語任務型對話的大規模語音-文本基準"
subtitle: "純文字對話模型在書面 MultiWOZ 屢創新高，面對真實電話卻常被語音辨識雜訊、跨輪自糾與間接推理擊潰。SpokenWOZ 收集 249 小時真人通話與 20.3 萬輪標註對話，揭露當前最優追蹤模型 JGA 僅 25.65% 的巨大落差。"
card_summary: "涵蓋 249 小時真人通話、5,700 段對話與 20.3 萬輪標註的大規模語音-文本任務型對話基準，提出跨輪槽位與推理槽位挑戰，揭示書面模型與零樣本 LLM 在真實口語中的瓶頸。"
date: 2023-12-10 08:50:00 +0800
permalink: /blog/spokenwoz-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2023"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/spokenwoz/cover.jpg
cover_alt: "精密聲學時間網格上對齊的雙通道水彩語音波形，搭配灰藍與陶土色調的節奏刻度"
description: "NeurIPS 2023 Datasets & Benchmarks 論文 SpokenWOZ 研究文章：249 小時真人電話錄音、5,700 段多領域對話、跨輪槽位與推理槽位挑戰，以及語音-文本雙模態對齊基線分析。"
keywords: ["SpokenWOZ", "口語任務型對話", "語音文本基準", "對話狀態追蹤", "跨輪槽位", "WavLM", "NeurIPS 2023", "林廷恩"]
tags: ["口語對話", "語音文本基準", "對話狀態追蹤", "NeurIPS 2023"]
paper_title: "SpokenWOZ: A Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue Agents"
paper_url: "https://arxiv.org/abs/2305.13040"
code_url: "https://spokenwoz.github.io/"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/spokenwoz/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/spokenwoz/"
  - lang: "zh-Hans"
    url: "/blog/spokenwoz-zh/"
  - lang: "zh-Hant"
    url: "/blog/spokenwoz-zh-tw/"
  - lang: "x-default"
    url: "/blog/spokenwoz/"
faqs:
  - q: "與早期口語任務型對話資料集相比，SpokenWOZ 的規模與特色為何？"
    a: "SpokenWOZ 包含 8 個領域、5,700 段真人多輪通話、203,074 輪對話與 249 小時完整音訊（訓練 4,200 / 驗證 500 / 測試 1,000）。相較之下，DSTC2 僅含 1,612 段單領域人機對話，DSTC10 僅 107 段且缺乏原始音訊。"
  - q: "什麼是 SpokenWOZ 提出的跨輪槽位（Cross-turn Slot）與推理槽位（Reasoning Slot）？"
    a: "跨輪槽位指使用者在 profile 領域分多輪報出手機、證件號碼、姓名、電子郵件或車牌等長資訊，且常伴隨局部更正；推理槽位則要求模型從口語間接說法完成時間、數學或語意推理（如由「我、父母與祖父母」推算出 5 人）。"
  - q: "為何書面 MultiWOZ 強基線與零樣本 LLM 在 SpokenWOZ 上大幅滑落？"
    a: "SPACE 在書面 MultiWOZ 可達 57.5% JGA 與 110.95 綜合分，但在 SpokenWOZ 驟降至 22.73% JGA 與 79.84 端到端綜合分。零樣本 InstructGPT-003 在給定標準狀態時策略最佳化 INFORM 達 78.20，端到端卻跌至 25.30，主因在於狀態幻覺與 ASR 雜訊直抄。"
  - q: "導入語音-文本詞級對齊能帶來多少效益？"
    a: "於 SPACE 基礎上融入詞級時間對齊的 WavLM 語音特徵（SPACE+WavLM align），將 JGA 從 22.73% 提升至 25.65%（+2.92），端到端成功率從 50.60% 提升至 52.10%（綜合分 79.84 → 82.32），於普通、推理、ASR 敏感與跨輪四類槽位全面受惠。"
bibtex: |
  @inproceedings{si2023spokenwoz,
    title={SpokenWOZ: A Large-Scale Speech-Text Benchmark for Spoken Task-Oriented Dialogue Agents},
    author={Si, Shuzheng and Ma, Wentao and Gao, Haoyu and Wu, Yuchuan and Lin, Ting-En and Dai, Yinpei and Li, Hangyu and Yan, Rui and Huang, Fei and Li, Yongbin},
    booktitle={Advances in Neural Information Processing Systems (NeurIPS) Datasets and Benchmarks},
    year={2023},
    url={https://arxiv.org/abs/2305.13040}
  }
related_links:
  - title: "SPECTRA（ACL 2023）"
    url: "/blog/spectra-zh-tw/"
    note: "顯式詞級時間對齊的語音-文本對話預訓練模型，並直接於 SpokenWOZ 驗證成效。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh-tw/"
    note: "面向真實電話客服的工業級全雙工輪轉控制、回饋語選擇與插話偵測框架。"
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh-tw/"
    note: "跨語言零樣本全模態對齊與即時情感語音合成開源大模型。"
---

多年來，MultiWOZ 等主流任務型對話（TOD）基準幾乎皆由群眾外包人員在網頁端「打字」建構而成。這套流程讓資料規模快速擴張，卻也遮蔽了打造真實語音助理時最棘手的現實：**人類開口說話的方式與打字截然不同**。

撥通客服電話時，使用者會停頓猶豫、隨口應一聲 *「hmm」* 回饋語、分三四輪慢慢報完一串證件號碼、隔了兩輪才回頭更正其中一位數字，而自動語音辨識（ASR）還會順帶引入各種同音錯字。過往的口語 TOD 資料集不是規模太小（ATIS 僅 41 段、DSTC10 僅 107 段），就是侷限於單領域人機互動（DSTC2 為 1,612 段），甚至完全缺乏真人通話音訊。在 **SpokenWOZ**（NeurIPS 2023 Datasets & Benchmarks）中，我們以 **5,700 段真人電話對話、203,074 輪互動、249 小時雙模態音訊** 填補這道鴻溝。

---

## 將 Wizard-of-Oz 搬進真實電話線

SpokenWOZ 承襲 MultiWOZ 全部 7 個領域（餐廳、飯店、景點、計程車、火車、醫院、警局），並新增第 8 個領域 **profile（個人資料）**，還原客服於確認預訂時蒐集姓名、電話、證件號碼、電子郵件與車牌號碼的真實情境。

我們未採朗讀書面劇本的合成方式，而是歷時逾 8 個月，建置配套線上查詢資料庫，組織真實語音通話蒐集。從 **1,520** 名報名者中透過任務完成度與語音自然度資格測驗，僅篩選出 **250 名合格參與者**（通過率 16.4%），橫跨南非（45.61% 對話）、中國（36.84%）、加拿大（8.77%）與新加坡（8.77%）四個國家，確保口音與表達習慣具足夠多樣性。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/construction.png' | relative_url }}" alt="SpokenWOZ 雙階段建構與品管流程：電話音訊採集與對話狀態標註">
  <figcaption><strong>圖 1：</strong>SpokenWOZ 建構流程。上半部透過即時語音通話與線上資料庫採集真人音訊並執行品質把關；下半部由 15 位受訓三週的標註員對照音訊與 ASR 轉寫標註對話狀態與動作，經規則腳本、全面複檢與 10% 隨機抽檢把關（輪級準確率逾 97%）。</figcaption>
</figure>

兩項關鍵設計使 SpokenWOZ 同時適用於抗噪對話建模與雙模態語音研究：

- **保留使用者端真實 ASR 雜訊與詞級時間戳：** 客服回覆由標註員對照音訊整理為乾淨文字，而使用者話語刻意保留真實商用 ASR 的轉寫輸出與詞級起訖時間——呈現的是 *「lavelle lodge」*（實為 *「lovell lodge」*）、*「bangkok cutting」*（實為 *「bangkok city」*）等真實聲學誤辨，而非人工模擬的錯別字。
- **三層嚴格品質控管：** 15 名通過全對資格考的標註員同步檢視音訊與轉寫，標註乾淨的對話狀態與動作（新增口語專屬動作 `backchannel`）；凡於 10% 隨機抽檢中輪級準確率低於 **97%** 之批次一律退回重審（相較書面 MultiWOZ 逾 40% 輪次存在待修標註）。

對照書面 MultiWOZ（8,438 段對話、115,424 輪），SpokenWOZ 以 5,700 段對話產出**近兩倍的對話輪數**（203,074 輪，平均每段 **35.5 輪**、每輪約 **11.2 個詞**），鮮明展現真實口語「短話語、多往返」的互動節奏。

---

## 跨輪槽位、口語推理與語音-文本對齊基線

深入檢視 249 小時通話後我們發現，ASR 錯誤僅是挑戰的一半。口語本質上採**逐詞增量式**生成，催生了書面資料集罕見的兩大任務難題：

- **跨輪槽位偵測（Cross-turn Slot）：** 在 `profile` 領域的 5 個槽位（電話、證件號碼、姓名、電子郵件、車牌號碼）中，使用者幾乎不會一次唸完長字串，而是分段報出（如 *「5 2 5 8」* → *「5 7 6 3」* → *「7 5 2 5」*）並於後續輪次微調局部數字（*「I'm sorry, 7 5 to 4」*，將 `525857637525` 局部更新為 `525857637524`）。模型必須兼具跨輪累積與精準局部編修能力。
- **推理槽位偵測（Reasoning Slot）：** 日常口語充斥間接說法，涵蓋**時間推理**（*「今天週五……我們明天到」* → `Bookday = Saturday`）、**數學推理**（*「我、父母與祖父母」* → `5` 人）與**語意推理**（*「供應壽司」* → `Restaurant-Type = Japanese`）。

當 ASR 漏字或誤辨專有名詞時，純文字模型無計可施。我們因此在預訓練對話模型 **SPACE** 上結合 **WavLM** 語音編碼器，建構 **SPACE+WavLM align**：運用 SpokenWOZ 提供的詞級時間戳，將使用者端文字詞嵌入與對應區段的 WavLM 語音特徵逐詞對齊相加，再統一輸入解碼器生成對話狀態與系統回覆。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/architecture.png' | relative_url }}" alt="SPACE+WavLM align 雙模態架構圖：以詞級時間對齊融合 SPACE 文字嵌入與 WavLM 語音嵌入">
  <figcaption><strong>圖 2：</strong><strong>SPACE+WavLM align</strong> 模型架構。沿用 SPACE 完整對話脈絡的文字輸入格式，同時將使用者話語的 WavLM 語音表徵依詞級時間戳對齊疊加至文字嵌入，完成雙模態狀態追蹤與回覆生成。</figcaption>
</figure>

---

## 強基線與大模型於真實口語下的全面考驗

我們在**對話狀態追蹤（JGA）**、**策略最佳化（給定標準狀態與資料庫）**及**端到端建模（INFORM、SUCCESS、BLEU 與綜合分 `Comb = (INFORM + SUCCESS) × 0.5 + BLEU`）**三項任務上，系統評測純文字模型（`BERT+TripPy`、`UBAR`、`GALAXY`、`SPACE`）、雙模態模型（`SPACE+WavLM+TripPy`、`SPACE+WavLM`、`SPACE+WavLM align`）以及零樣本大模型（`ChatGPT` 與 `InstructGPT-003`）。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">基準評測結果</div>
      <div class="widget-title">SpokenWOZ 評測對比：對話狀態追蹤、端到端建模與策略最佳化</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="dst">狀態追蹤 (JGA)</button>
      <button class="w-btn" type="button" data-w-tab="e2e">端到端建模 (Comb)</button>
      <button class="w-btn" type="button" data-w-tab="policy">策略最佳化 (Comb)</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="dst">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — 去除跨輪槽位：28.15%</span><strong>25.65% JGA</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — 去除跨輪槽位：27.34%</span><strong>24.09% JGA</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE（純文字；書面 MultiWOZ 為 57.5%）— 去跨輪：26.99%</span><strong>22.73% JGA</strong></div><div class="bar-track"><div class="bar-val" style="width:83%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — 去除跨輪槽位：23.51%</span><strong>20.54% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:75%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE+WavLM+TripPy（抽取式 + 音訊）— 去跨輪：20.90%</span><strong>18.71% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BERT+TripPy — 去除跨輪槽位：15.58%</span><strong>14.78% JGA</strong></div><div class="bar-track"><div class="bar-val muted" style="width:54%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003 / ChatGPT（零樣本）— 去跨輪：16.49% / 16.30%</span><strong>14.15% / 13.75%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:51%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="e2e">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — INFORM 68.30 · SUCCESS 52.10 · BLEU 22.12</span><strong>82.32 Comb</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — INFORM 67.20 · SUCCESS 51.30 · BLEU 21.46</span><strong>80.71 Comb</strong></div><div class="bar-track"><div class="bar-val sage" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE（純文字；書面 MultiWOZ 為 110.95）— INFORM 66.40 · SUCCESS 50.60</span><strong>79.84 Comb</strong></div><div class="bar-track"><div class="bar-val" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GALAXY — INFORM 65.80 · SUCCESS 38.50 · BLEU 20.10</span><strong>72.25 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — INFORM 60.20 · SUCCESS 47.40 · BLEU 9.90</span><strong>63.70 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003（零樣本）— INFORM 25.30 · SUCCESS 18.50 · BLEU 6.13</span><strong>28.03 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:32%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT（零樣本）— INFORM 23.40 · SUCCESS 13.80 · BLEU 3.59</span><strong>22.19 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:25%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="policy">
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM align</strong> — INFORM 77.20 · SUCCESS 59.20 · BLEU 19.81</span><strong>88.01 Comb</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>SPACE+WavLM</strong> — INFORM 76.80 · SUCCESS 58.40 · BLEU 18.54</span><strong>86.14 Comb</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SPACE — INFORM 76.00 · SUCCESS 57.60 · BLEU 18.72</span><strong>85.52 Comb</strong></div><div class="bar-track"><div class="bar-val" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InstructGPT-003（給定標準狀態）— INFORM 78.20 · SUCCESS 56.90 · BLEU 7.72</span><strong>75.27 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GALAXY — INFORM 70.60 · SUCCESS 42.20 · BLEU 16.52</span><strong>72.92 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>UBAR — INFORM 62.50 · SUCCESS 48.10 · BLEU 9.69</span><strong>64.99 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ChatGPT（給定標準狀態）— INFORM 73.40 · SUCCESS 39.50 · BLEU 4.58</span><strong>61.03 Comb</strong></div><div class="bar-track"><div class="bar-val muted" style="width:65%"></div></div></div>
  </div>
</div>

為進一步拆解失分根源，我們提出 **MAMS Acc（宏平均提及槽位準確率）**，將 36 個追蹤槽位劃分為普通槽位、推理槽位、ASR 敏感槽位（餐廳／飯店／景點名稱）與跨輪槽位四類進行細部診斷。

<figure class="blog-figure">
  <img src="{{ '/images/blog/spokenwoz/acc.png' | relative_url }}" alt="SPACE、SPACE+WavLM 與 SPACE+WavLM align 於四類槽位上的 MAMS Acc 對比柱狀圖">
  <figcaption><strong>圖 3：</strong>四類槽位的 MAMS Acc 細部診斷。普通與推理槽位準確率可達 60%–80%，然而 ASR 敏感專名（約 24%–29%）與跨輪槽位（約 18%–21%）成為主要瓶頸；加入詞級對齊語音後，四類槽位均呈現穩定增益。</figcaption>
</figure>

---

## 面向真實口語對話系統的四點啟發

從監督式追蹤模型、雙模態基線到零樣本大模型的完整實測，SpokenWOZ 帶來四點明確的工程與研究啟發：

- **書面基準大幅高估了模型於真實語音場景的成熟度。** 同一個 `SPACE` 模型在書面 MultiWOZ 上取得 `57.5%` JGA 與 `110.95` 綜合分，移至 SpokenWOZ 卻跌至 `22.73%` JGA 與 `79.84` 綜合分；即便最強的雙模態對齊基線，端到端任務成功率（SUCCESS）仍只有 `52.1%`。
- **詞級語音-文本對齊顯著勝過純文字串接。** 單純拼接 WavLM 特徵即可將 JGA 由 `22.73%` 推升至 `24.09%`，加入詞級時間對齊（`SPACE+WavLM align`）進一步達 `25.65%`，並能憑藉聲學線索將 ASR 誤辨的 *「work worth house」* 修正回 *「warkworth house」*。
- **生成式追蹤比抽取式方法更契合真實口語。** 跨輪組合值、隱含推算數字與 ASR 雜訊詞多半未以完整片段存在於轉寫文本裡，因此生成式模型（`UBAR` `20.54%`、`SPACE` `22.73%`）全面領先仰賴複製機制的 `TripPy` 系列（`14.78%`–`18.71%`）。
- **對話狀態追蹤正是純文字大模型的關鍵瓶頸。** 只要提供準確對話狀態，`InstructGPT-003` 於策略最佳化的 INFORM 可達 `78.20`（SUCCESS `56.90`）；一旦要求其直接自含噪轉寫執行端到端追蹤，槽位幻覺與盲目照抄 ASR 錯字會讓 INFORM 驟降至 `25.30`（SUCCESS `18.50`）。

完整 NeurIPS 2023 論文請見 [arXiv:2305.13040](https://arxiv.org/abs/2305.13040)，資料集、程式碼與排行榜發佈於 [spokenwoz.github.io](https://spokenwoz.github.io/)。
