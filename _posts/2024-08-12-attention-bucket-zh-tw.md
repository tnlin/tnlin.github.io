---
layout: post
featured: false
title: "Attention Buckets：只移動一筆資料，AI 為什麼就查錯了？"
seo_title: "Attention Buckets：只移動一筆資料，AI 為什麼就查錯了？"
date: 2024-08-12 08:50:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/attention-bucket-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2024"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "同心黃銅與藍鋼光學環帶將波浪狀入射光束匯聚為均勻平行的金色射線"
description: "同一份清單、同一個問題，資料所在的位置卻會影響語言模型能不能答對。Attention Buckets 用幾種方式標記位置，再合併預測，改善長文檢索與工具呼叫。"
keywords: ["Attention Buckets", "RoPE", "旋轉位置編碼", "工具呼叫", "ToolBench", "上下文感知", "RAG", "大型語言模型推論", "ACL 2024", "林廷恩"]
tags: ["工具呼叫", "長上下文", "注意力機制", "ACL 2024"]
publication: attention-bucket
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
  - q: "Attention Buckets 能擴大上下文視窗嗎？"
    a: "實驗測的是模型能不能善用上下文視窗內的資訊。現有結果無法說明模型能否處理更長的輸入。"
  - q: "只用一個 RoPE 基數，效果能接近多個基數的組合嗎？"
    a: "有時可以。Natural Questions 的十篇文件實驗中，單獨用 20,000 這個基數就達到 50.28% 正確率，表 7 中表現最好的七基數組合為 50.31%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh-tw/"
    note: "前兩步算對了，為什麼還要讓模型從頭再試？"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "怎麼根據模型最近犯的錯設計下一輪練習？"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh-tw/"
    note: "同樣兩次知識更新，順序不同，模型記住的內容會改變嗎？"
---

一份清單有 50 筆資料，每筆都有一個編號和對應的數字。請語言模型做一件事，查出指定編號對應的數字。

為了說明這項任務，下面只列三筆，編號和數字都是示意。

| 編號 | 數字 |
|:--|--:|
| K7 | 2 |
| R4 | 120 |
| M9 | 83 |

**R4** 對應哪個數字？無論這筆資料放在哪裡，答案都是 **120**。但在[論文的查表實驗](https://aclanthology.org/2024.acl-long.601/)裡，我們只在清單中間附近移動了要查的資料，模型的正確率就從 **47.6% 降到 44.0%**。

## 為什麼有些位置比較容易查錯？

實驗採用隨機編號，讓模型很難靠記憶作答。我們固定問題和輸入總長度，只調整要查的那筆資料的位置。這樣就能觀察，資訊放在哪裡，對模型能不能找對答案有多大影響。

<figure class="blog-figure">
  <img width="2533" height="1170" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/intro.webp' | relative_url }}" alt="JSON UUID 鍵值檢索任務示意、Llama-2-7B 隨目標位置大幅起伏的準確率以及 RoPE 震盪注意力波形">
  <figcaption>中圖是實際測得的查表正確率。位置很接近，正確率也可能不同。右圖用簡化的計算估計位置對模型注意力的影響。</figcaption>
</figure>

要答對剛才的問題，模型得把提問裡的「R4」和清單裡出現的「R4」連起來。兩處文字相隔多遠，會影響這個連結。

許多語言模型用一種叫 **RoPE** 的方法來表示這段距離。其中有個設定叫「基數」。調整它，模型原本容易忽略的位置可能就變得比較容易找。

剛才 50 筆資料的實驗中，正確率從 47.6% 降到 44.0%，用的是預設基數 10,000。改成 20,000，對應的兩次測試分別是 **82.6% 和 80.4%**。清單換成 40 筆時，表現最好的基數卻是 15,000。使用者下一次會傳來多長的內容，我們很難事先知道。

## 能讓幾種設定互相補足嗎？

**Attention Buckets** 讓同一個模型用幾個不同的基數，平行處理相同的文字。每一路都預測接下來要寫的一小段文字，稱為「詞元」。我們合併這些預測，選出一個詞元，所有分支都接著它往下寫。

<figure class="blog-figure">
  <img width="2183" height="1338" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/architecture.webp' | relative_url }}" alt="標準單基數 Transformer 解碼與 Attention Buckets 多 RoPE 基數並行推論與信心度加權融合架構對照">
  <figcaption>每一步都先合併各路預測，再選出一個詞元，接在每份輸入的最後。</figcaption>
</figure>

回到編號 R4。為了方便試算，假設下一步只能選 2 或 120，兩者各占一個詞元。以下是兩路預測的示意值。

| 預測 | 選 2 的機率 | 選 120 的機率 |
|:--|--:|--:|
| 第一路 | 60% | 40% |
| 第二路 | 10% | 90% |

第二路對自己的選擇更有把握，合併時權重稍高。最後選 **120** 的機率約為 **69%**。實際產生回答時，每一步都要合併整個詞彙表的預測。

<details class="faq-item">
  <summary>69% 怎麼算？幾個基數怎麼選？</summary>
  <div class="faq-answer">分別取兩路預測中最高的機率 0.60 和 0.90，用 softmax 函數將它們換算成約 43% 和 57% 的權重。選 120 的機率約為 0.43 × 40% + 0.57 × 90%。<br><br>旋轉位置編碼（RoPE）在模型比較兩處文字之前，把向量的座標兩兩配對，依不同速度旋轉。在某些距離上，各組的作用互相加強，換個距離又會部分抵銷。我們把查詢向量和鍵向量的分量都設成 1，為每個基數算出一條簡化曲線，再找出波峰和波谷能互補的組合。ToolBench 實驗用了六個基數，範圍從 10,000 到 25,000。</div>
</details>

<figure class="blog-figure">
  <img width="2479" height="1005" loading="lazy" decoding="async" src="{{ '/images/blog/attention-bucket/base_selection.webp' | relative_url }}" alt="互補 RoPE 基數搜尋將候選波峰對齊現有波谷之示意圖與六組搜尋基數的堆疊注意力波形">
  <figcaption>每條曲線對應一個 RoPE 基數。在相同距離上，一條曲線的波峰可以彌補另一條曲線的波谷。</figcaption>
</figure>

## 查表更準，能幫 AI 用好工具嗎？

AI 呼叫工具時，也得從一長串說明中找到需要的那一條，才能選對功能、填對參數。我們想知道，合併多路預測能讓它完成更多任務嗎？

在 ToolBench 上，我們固定 7B 的 ToolLlama 模型、搜尋方式和工具檢索器。加入 Attention Buckets 後，**任務通過率從 67.3% 提高到 71.3%**。另一個指標「勝率」是 71.5%，代表評審在它和 ChatGPT-ReAct 的回答之間，選擇它的回答的比例。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">工具呼叫與檢索</div>
      <div class="widget-title">在相同測試條件下比較</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="tb">ToolBench · 通過率</button>
      <button class="w-btn" type="button" data-w-tab="inf">解碼方法</button>
      <button class="w-btn" type="button" data-w-tab="ta">ToolAlpaca</button>
      <button class="w-btn" type="button" data-w-tab="rag">十篇文件</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="tb">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT</span><strong>66.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT + AB</span><strong>68.0%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever + AB</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>AB 指 Attention Buckets。啟用檢索器時，和 ChatGPT-ReAct 比較的勝率從 63.1% 提高到 71.5%。</p>
  </div>
  <div class="w-panel" data-w-panel="inf">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>先平均曲線</span><strong>56.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:56%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Sorting</span><strong>67.8%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Universal Self-Consistency</span><strong>68.1%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Buckets</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>在相同檢索器下的 ToolBench 通過率。Universal Self-Consistency 先生成多份完整回答，再從中選擇一份。</p>
  </div>
  <div class="w-panel" data-w-panel="ta">
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B</span><strong>60.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B + AB</span><strong>65.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B</span><strong>70.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B + AB</span><strong>74.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:74%"></div></div></div>
    <p>附錄 E 的模擬工具環境，圖中採用整體成績。</p>
  </div>
  <div class="w-panel" data-w-panel="rag">
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · Llama 2 7B</span><strong>48.5%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48.5%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · + AB</span><strong>50.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:50.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · Llama 2 7B</span><strong>51.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:51.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · + AB</span><strong>53.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:53.1%"></div></div></div>
    <p>每題提供十篇檢索到的文件，Natural Questions 的正確率提高了 1.8 個百分點，WebQA 提高了 1.4 個百分點。</p>
  </div>
</div>

能不能先把位置曲線取平均，再讓模型只算一次，省下平行運算的成本？[論文表 3](https://aclanthology.org/2024.acl-long.601.pdf#page=8) 裡，這樣做的通過率降到了 56.0%。在這組實驗中，先讓模型用不同基數分別處理輸入，再合併預測，效果比較好。

## 什麼時候值得多算幾遍？

每多算一路，都需要額外的記憶體和運算資源。如果每一路都認定 R4 對應 2，合併預測也找不回 120。

實際應用時，我會先用同一個問題測試幾個不同的位置。如果換個位置就容易查錯，再比較兩種做法的成本和效果。一種是用 Attention Buckets，另一種是先找出最相關的幾筆資料，縮短模型要讀的清單。
