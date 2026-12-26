---
layout: post
featured: true
category_key: rl
category_label: "強化學習"
title: "HarnessRL：模型明明答得更好，獎勵怎麼從 100 掉到了 32.8？"
seo_title: "HarnessRL · 開放式強化學習中如何讓訓練規則跟著模型變"
subtitle: "同一道科學題，訓練到一半，評分標準變了。怎麼判斷模型學會了什麼，又該讓它接著練什麼？"
card_summary: "同一道科學題，訓練到一半，評分標準變了。怎麼判斷模型學會了什麼，又該讓它接著練什麼？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2026-12-25 10:00:00 +0800
permalink: /blog/harnessrl-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2027"
read_time: "約 9 分鐘"
math: false
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "HarnessRL 三介面協同演化訓練框架示意圖"
description: "從一道濾紙題追蹤 HarnessRL 如何改變取樣、提示和評分標準，並用獨立評審和域外測試檢驗開放式強化學習的效果。"
keywords: ["HarnessRL", "開放式強化學習", "Rubric RL", "GRPO", "Reward Hacking", "訓練框架", "ICLR 2027", "林廷恩", "Qwen-Character"]
tags: ["強化學習", "開放式 RL", "Rubric 獎勵", "GRPO"]
publication: harnessrl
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
- q: 為什麼不用獨立評審直接當訓練獎勵？
  a: 我們需要一把不隨訓練變化的尺。獨立評審只用於分析，它的排序沒有提供給訓練框架。如果把這套評審也納入最佳化，就得再想辦法驗證模型是否只學會了迎合它。
- q: 推理時還要帶著訓練提示嗎？
  a: 不用。提示只在訓練中臨時提供，評測時移除。這樣才能檢驗離開提示後，模型能否在新問題上獨立完成任務。
- q: 這算遞迴自我改進嗎？
  a: 它讓模型的表現反過來影響下一輪的訓練方法。研究者仍然指定任務範圍、目標和驗證規則，自主選擇長期目標仍是開放問題。
related_links:
- title: 大型語言模型自我演化綜述
  url: /blog/self-evolution-survey-zh-tw/
  note: 學生說「我只想要個提示」，AI 家教改口了。用四個步驟追蹤這次經驗，看看它能否影響明天的回答。
- title: DAIF
  url: /blog/daif-zh-tw/
  note: 同一份草稿，可以給建議、直接改寫，也可以請人從兩個版本中選一個。哪一種回饋最能幫助模型進步？
- title: STRIDE
  url: /blog/stride-zh-tw/
  note: 最後一行的減法算錯了。該讓模型重算這一步，還是回到開頭，換個不用算平方的方法？
---

> 纖維素濾紙有哪些性質，使它適用於分析和臨床檢測？

這是我們從訓練集中抽出的一道科學問答題。只看它的獎勵曲線，訓練到第 130 步似乎就可以停了。那時一組回答的平均獎勵是 **100 分**。又訓練了 130 步，分數掉到 **32.8**。

我們換了個辦法，把回答交給一位看不到訓練評分表的獨立評審，讓它們和同一批固定回答逐一比較。結果剛好反過來，品質分從 **58.1 升到 61.0**。

把這兩個時刻的評分表攤開，事情就說得通了。到第 260 步，訓練系統把先前撤掉的兩項偶聯化學要求重新加了回來。原先答到滿分的水準，現在只能拿到部分分數。

**當模型和試卷一起變化，怎樣知道模型到底有沒有進步？** 這也是我們做 [HarnessRL](https://arxiv.org/abs/2610.26426) 想回答的問題。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-case-trace.png' | relative_url }}" alt="單一科學任務 500 步取樣權重、生成引導與評分準則協同演化軌跡">
  <figcaption>先看圖中間的兩條曲線，再對照下方的修改紀錄。第 130 到 260 步之間，訓練標準變了。獨立評審始終使用同一組參照回答。這是單題紀錄，不能代表整個測試集。</figcaption>
</figure>

## 一道題拿滿分以後，還能教會模型什麼？

開放式寫作、科學解釋或角色對話，很難像程式一樣跑一遍測試就判對錯。常見做法是把要求寫成一張評分表（rubric），逐項判斷，再加權求和。GRPO 讓模型對同一道題生成多個回答，利用它們在組內的分數差，增加高分回答的生成機率。

這裡有個容易忽略的前提。**高分和低分之間，得有值得模型學習的差別。** 設想兩段回答都提到了濾紙的吸水性，只有一段解釋了液體為什麼能沿纖維移動。如果打分只看有沒有出現「吸水」這個詞，這條標準就區分不了兩段解釋。

我們檢查了 Qwen3.5-4B 使用固定評分表訓練 500 步後的情況。每題生成 8 個回答，組成 28 對。訓練評分表給每對回答排一次序，獨立評審再從科學正確性、推理品質等角度給出自己的排序。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">第 500 步 · 固定評分表</div><div class="widget-title">隨機抽一對回答，會遇到哪種情況？</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">低分打平 12.0%</button><button type="button" class="w-btn" data-w-tab="t1">高分打平 15.6%</button><button type="button" class="w-btn" data-w-tab="t2">分出高低卻不一致 34.0%</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>評分表看到的</h4><p>兩個回答同分，且都低於 50 分。</p></div><div class="w-box"><h4>模型缺的是什麼？</h4><p>可能連正確做法都沒試出來。暫時提醒它該解釋哪一步，再看能否產生有差異的回答。</p></div></div><p>論文把這類配對稱為盲區。這裡統計的是兩個回答打平，整組仍可能有其他分數。</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>評分表看到的</h4><p>兩個回答同分，且至少拿到 50 分。</p></div><div class="w-box"><h4>還要反覆練嗎？</h4><p>若多個批次都已掌握，降低這道題的抽樣頻率，把預算留給別的題。</p></div></div><p>這類配對被記作飽和。越早給足提示，越可能提前碰到這種情況。</p></div>
<div class="w-panel" data-w-panel="t2"><div class="w-grid-2"><div class="w-box"><h4>評分表看到的</h4><p>分數不同，獨立評審卻判為平手或給出了相反順序。</p></div><div class="w-box"><h4>分差可信嗎？</h4><p>重看評分表到底在獎勵什麼。關鍵詞齊全的回答也可能把因果關係說反。</p></div></div><p>全部配對中有 19.8% 的順序完全相反，已經包含在 34.0% 內。</p></div>
  </div>
</div>

三項相加是 **61.6%**。這個數字說的是訓練末期，在這套比較方法下，有多少回答對缺少可靠的排序訊號。把它解釋成「六成回答都錯了」就會誤判問題。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/harnessrl/fig-cards.png' | relative_url }}" alt="三類失效訊號：盲區、飽和、虛假">
    <img src="{{ '/images/blog/harnessrl/fig-curves.png' | relative_url }}" alt="失效佔比與獎勵/真實品質背離曲線">
  </div>
  <figcaption>左圖把打分與獨立排序並排放在一起。右圖裡，模型繼續拿到更高的訓練獎勵，獨立評審卻未必更喜歡它的回答。</figcaption>
</figure>

## 模型在學，誰來改下一輪練習？

回到這張濾紙。沿著訓練紀錄往下讀，可以看到三個決定先後變得重要。

1. **第 30 步，改評分標準。** 寬泛的化學描述難以區分好壞。系統把它拆成更具體的檢查項，分別看羥基數量和偶聯反應。
2. **第 55 步，改作答時能看到的提示。** 新要求很明確，可這一組回答裡沒有一個說出反應名稱。繼續扣分也示範不了該怎麼答。系統臨時給出相關標準和參考材料。
3. **第 130 步，改抽題頻率。** 模型已經能滿足目標要求，系統撤掉提示，降低這道題的權重。到第 260 步又暴露出遺漏，任務便有了新的練習價值。

我們把**練哪道題、給什麼提示、按什麼打分**這三件事合稱為訓練框架（harness）。內層照常更新模型參數。外層讀取這一組回答及逐項得分，參考這道題以前的紀錄和類似題目的經驗，再決定改哪裡。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/motivation.png' | relative_url }}" alt="HarnessRL 系統架構：內層 RL 迴圈與外層演化器">
  <figcaption>順著內層走一圈，能看到一次普通的策略更新。外層多問了一件事，下一輪還該用同樣的方法出題和打分嗎？</figcaption>
</figure>

## 改錯了評分表，比不改更麻煩

假設系統給出一條几乎把答案寫完的提示，分數自然會漲。要是模型下一輪仍得靠它，訓練就很難留下有用的能力。

因此，外層提出的修改先要經過一次小對照實驗。即時評判器（JIT Critic）固定目前模型，試用新提示，看它是否提供了適量幫助。若改的是評分表，就用新舊兩張表給**同一批已有回答**重新打分，檢查先前靠投機拿高分的回答是否還佔便宜。這樣能把修改本身的影響單獨拿出來看。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/pipeline-elegant.png' | relative_url }}" alt="單步演化實錄：JIT Critic 駁回第 1 輪提案並於第 2 輪校準放行">
  <figcaption>換一道寫作題看這個過程。第一輪的提示讓分數一下漲了 31.7 分，超過設定的上限。系統退回修改，第二輪才採納。這裡的邊界來自實驗校準。</figcaption>
</figure>

去掉這一步，4B 模型在域外測試上的平均分從 49.8 降到 45.9。另一個值得看的數字是最後 100 步裡，系統有多常推翻自己剛做過的評分修改。保留評判器時是 **1.6%**，去掉後是 **14.1%**。

## 離開這張試卷，模型還能答得更好嗎？

我們撤掉提示，使用五套獨立測試，涵蓋醫療、科學、寫作、角色扮演和指令遵循。下表比較各方法表現最好的檢查點，分數越高越好。

| 訓練方法 | 4B 域外均分 | 9B 域外均分 |
|:--|--:|--:|
| 固定評分表 GRPO | 43.9 | 51.4 |
| AMARIS++ | 47.0 | 54.2 |
| **HarnessRL** | **49.8** | **57.3** |

AMARIS++ 也會修改這三項設定。因此，和它對比，比只看固定評分表更能說明額外的驗證與記憶設計有沒有用。下方可以切換模型規模，看看平均數後面究竟是哪些任務在變化。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">五項域外測試 · 表 2</div><div class="widget-title">各領域的分數如何變化？</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">Qwen3.5-4B</button><button type="button" class="w-btn" data-w-tab="t1">Qwen3.5-9B</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>AMARIS++ · 47.0</h4><p>醫療 44.1，科學 32.3，寫作 70.6，角色 54.0，指令 34.1。</p></div><div class="w-box"><h4>HarnessRL · 49.8</h4><p>醫療 46.5，科學 35.4，寫作 73.0，角色 56.6，指令 37.5。</p></div></div><p>五項分數均上升，指令遵循的差距最大，為 3.4 分。</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>AMARIS++ · 54.2</h4><p>醫療 56.0，科學 38.4，寫作 75.2，角色 61.2，指令 40.1。</p></div><div class="w-box"><h4>HarnessRL · 57.3</h4><p>醫療 58.9，科學 41.6，寫作 78.3，角色 63.9，指令 43.6。</p></div></div><p>9B 的平均差距為 3.1 分。五項任務的評分方式各異，適合在同一任務內比較。</p></div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-signal-classes.png' | relative_url }}" alt="500 步訓練過程中盲區、飽和與虛假樣本對比例變化">
  <figcaption>再看最初的診斷。4B 模型的三類問題分別降至 10.5%、13.4% 和 27.2%。能與獨立評審排序一致的配對從 38.4% 增至 48.9%，仍有過半配對沒有給出一致訊號。</figcaption>
</figure>

## 如果只能訓練 17.5 小時

驗證並不便宜。在論文的 4B 叢集配置下，每 100 步，固定評分表用 4.3 小時，HarnessRL 要用 6.7 小時。只看吞吐量，後者明顯吃虧。

但給兩邊相同的 **17.5 個叢集小時**，固定評分表跑到了 400 步，域外均分 43.8。HarnessRL 跑了 250 步，已經達到 49.8。即使允許固定評分表繼續跑到自己的最佳檢查點，也要花 20.4 小時，得到 43.9。

<figure class="blog-figure">
  <img src="{{ '/images/blog/harnessrl/fig-efficiency.png' | relative_url }}" alt="單步耗時構成與達到最佳 OOD 檢查點的總叢集算力對比">
  <figcaption>左邊拆開每一步的成本，右邊比較達到最佳檢查點所需的總時間。換硬體、模型或驗證頻率時，兩個數字都要重新測量。</figcaption>
</figure>

回頭看那次從 100 掉到 32.8 的訓練獎勵，最值得保留的其實是**舊回答和舊評分表**。先讓同一批迴答接受兩張表的檢查，再把新舊模型放到同一套獨立測試裡比較。這樣，下一次看到曲線急轉彎，就知道該檢查訓練方法，還是檢查模型本身。

這也是 [遞迴自我改進](/blog/self-evolution-survey-zh-tw/) 裡我最關心的一步。讓系統提出新的訓練辦法以後，還要給它一種發現自己改錯了的辦法。
