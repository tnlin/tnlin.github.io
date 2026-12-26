---
layout: post
featured: false
category_key: rl
category_label: "強化學習"
title: "Attention Buckets：工具說明換了位置，模型怎麼就用錯了？"
seo_title: "Attention Buckets：工具說明換了位置，模型怎麼就用錯了？"
subtitle: "工具要求填分鐘，模型卻照抄了小時數。先別急著改寫提示，試著把說明單位的那一行移個位置。"
card_summary: "工具要求填分鐘，模型卻照抄了小時數。先別急著改寫提示，試著把說明單位的那一行移個位置。"
date: 2024-08-12 08:50:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/attention-bucket-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2024"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "同心黃銅與藍鋼光學環帶將波浪狀入射光束匯聚為均勻平行的金色射線"
description: "看一個把小時填進分鐘參數的例子。Attention Buckets 在推論時組合多組 RoPE 位置編碼，檢查長上下文檢索與 ToolBench 工具呼叫的變化。"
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
  - q: "這種方法能把最大輸入長度變長嗎？"
    a: "這些實驗關注模型能否用好已經放進輸入的線索。要驗證能否擴展上下文視窗，還需要另外設計測試。"
  - q: "只挑一個好基數夠用嗎？"
    a: "有時可以。Natural Questions 的十篇文件實驗中，單獨用 20,000 這個基數就達到 50.28% 正確率，表 7 中表現最好的七基數組合為 50.31%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh-tw/"
    note: "讓驗證器指出解題時該從哪一步再試。"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "當模型進步時，如何調整它接下來練習的題目？"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh-tw/"
    note: "調整模型編輯的順序，哪些知識能保留下來？"
---

「幫我訂兩小時的會議室。」助手選對了工具，在預約長度欄位填了 **2**。工具說明裡有一句「預約長度以分鐘為單位」。人還沒坐齊，預約就結束了。

這是個假設的例子。單位寫在說明裡，小時換算成分鐘也不難。我會先把寫明單位的那行字挪幾個位置。如果模型一會兒填 2，一會兒填 120，就值得檢查它會不會因為資訊放的位置不同，漏掉關鍵條件。

## 題目不變，只移動線索

在這篇 [ACL 論文](https://aclanthology.org/2024.acl-long.601/)裡，我們把問題簡化成查表。給模型一串隨機編號和對應的值，指定一個編號，讓它查出對應的值。隨機編號讓模型很難靠記憶答題。再用填充符把兩次輸入的總長度對齊，就能單獨改變目標所在的位置。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/intro.png' | relative_url }}" alt="JSON UUID 鍵值檢索任務示意、Llama-2-7B 隨目標位置大幅起伏的準確率以及 RoPE 震盪注意力波形">
  <figcaption>中圖是目標放在不同位置時的檢索正確率，右圖是簡化計算得到的 RoPE 曲線。先根據右圖選測試位置，再檢查模型實際能查到什麼。</figcaption>
</figure>

為什麼相隔很近的兩個位置，效果會有差別？許多語言模型用**旋轉位置編碼（RoPE）**表示位置。在比較查詢向量和鍵向量之前，模型把座標兩兩配對，按不同速度旋轉。兩個詞元隔得越遠，各組座標就會積累不同的角度差。在某些距離上，各組的貢獻相互加強，換個距離卻可能部分抵消。

為了單獨觀察位置的影響，我們把查詢和鍵向量的分量都設成 1，推導出一條簡化曲線。真實注意力還受輸入內容影響。這條曲線給我們提供了值得測試的位置。

我們把目標從靠近輸入中間的一個波峰移到附近的波谷。放入 50 對編號和值，RoPE 基數設為預設的 10,000 時，檢索正確率從 **47.6% 降到 44.0%**。把基數換成 20,000，兩個位置分別是 **82.6% 和 80.4%**。可當輸入只有 40 對時，表現最好的卻是 15,000。真實請求長短不一，該選哪一個？

## 同一段輸入，用幾種方式表示距離

**Attention Buckets** 讓同一套權重同時讀幾遍相同的輸入。每一路使用不同的 RoPE 基數，改變座標旋轉的速度。各路看到的已生成內容完全一樣，對下一個詞元的預測卻可能不同。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/architecture.png' | relative_url }}" alt="標準單基數 Transformer 解碼與 Attention Buckets 多 RoPE 基數並行推論與信心度加權融合架構對照">
  <figcaption>沿右側幾路箭頭找到預測合併的位置。每一步只選出一個詞元，再把它加到每一路的輸入最後。</figcaption>
</figure>

為了方便計算，假設下一步只有兩個候選，2 和 120，各佔一個詞元。第一路給 2 的機率是 60%，給 120 的機率是 40%。第二路分別給了 10% 和 90%。

取出各路最高機率 0.60 和 0.90，對這兩個數做 softmax，得到的權重約為 43% 和 57%。按權重合併，**120** 的機率約為 **69%**。實際解碼時，每一步都會對整個詞表做這樣的合併。

基數也有挑選方法。從訓練時用的基數出發，再找一個新設定，讓它的波峰儘量靠近既有設定的波谷。ToolBench 實驗最後選了六個基數，最小 10,000，最大 25,000。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/base_selection.png' | relative_url }}" alt="互補 RoPE 基數搜尋將候選波峰對齊現有波谷之示意圖與六組搜尋基數的堆疊注意力波形">
  <figcaption>在多條曲線上選定同一個橫座標，從上往下看。某一行的波谷，可能靠近另一行的波峰。搜尋基數時就希望多找到這樣的組合。</figcaption>
</figure>

## 真正辦成的事多了嗎？

在 ToolBench 上，固定 7B 的 ToolLlama 模型、搜尋方式和 API 檢索器，加入 Attention Buckets 後，**任務通過率從 67.3% 升到 71.3%**。通過率統計使用者要求有沒有完成。另一個指標「勝率」則請評審把解法和 ChatGPT-ReAct 的回答放在一起比較。這裡的 71.5% 勝率只針對這個比較對象。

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
    <p>AB 指 Attention Buckets。帶檢索器時，另一個指標，即與 ChatGPT-ReAct 比較的勝率，從 63.1% 升到 71.5%。</p>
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
    <p>每題提供十篇檢索到的文件，回答正確率分別提高了 1.8 和 1.4 個百分點。</p>
  </div>
</div>

[論文表 3](https://aclanthology.org/2024.acl-long.601.pdf#page=8) 有一組很有用的對照。先把位置曲線平均，再讓模型只跑一次，通過率降到了 56.0%。讓模型分別讀完，再合併預測，在這次實驗中差別很大。

## 什麼時候值得多算幾遍？

模型權重維持不變，多路計算仍然要占用顯示卡記憶體和算力。模型也會很有把握地犯錯。假如每一路都認定工具要填小時，平均之後照樣會錯。

回到會議室助手，我會先做位置測試，記錄實際預約了多久，統計單位出錯的頻率。然後給多路解碼找個便宜得多的對照組，直接把單位寫進參數名稱，比如 `duration_minutes`。如果換了許多工具，都反覆出現這種對位置敏感的問題，多付一筆推論成本才更有說服力。
