---
layout: post
featured: true
title: "用 HarnessRL 訓練時，回答變好了，分數為什麼反而下降？"
seo_title: "HarnessRL · 開放式強化學習中如何讓訓練規則跟著模型變"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2026-12-25 10:00:00 +0800
permalink: /blog/harnessrl-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2027"
read_time: "約 9 分鐘"
math: false
cover: /images/blog/harnessrl/cover.jpg
cover_alt: "三組同心圓環繞著發光的幾何網路。"
description: "用兩封面試簡訊說明 HarnessRL 如何根據模型表現改善訓練任務、提示與評分標準，以及如何用獨立測試判斷模型是否真的進步。"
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
  note: "拿掉提示後，怎麼判斷模型從回饋中學到了什麼？"
- title: DAIF
  url: /blog/daif-zh-tw/
  note: "什麼情況下，給一則評語比直接改寫更有用？"
- title: STRIDE
  url: /blog/stride-zh-tw/
  note: "驗證模型怎麼幫解題模型判斷該從哪一步重新推理。"
---

假設你請 AI 傳一封面試簡訊給應徵者，交代三件事。明天下午 3 點，到 302 會議室，找林經理。

> **第一版**　請明天下午 3 點來面試。
>
> **第二版**　請明天下午 3 點到 302 會議室面試。

第二版多寫了會議室，應徵者不用再問面試地點。兩版都忘了說到了要找誰。

假如一開始評分只看時間，後來才把地點和聯絡人也算進去，結果會怎樣？

| 評分標準 | 第一版 | 第二版 |
|:--|:--:|:--:|
| 只檢查時間 | 1/1 | 1/1 |
| 檢查時間、地點、聯絡人 | 1/3 | 2/3 |

第一版用舊標準，拿了滿分。第二版用新標準，只拿到三分之二。**簡訊寫得更實用，分數卻降低了。** 把兩封簡訊都按新標準評一次，就看得出模型多做對了一件事。

在這個例子裡，評分有兩個用途。訓練時，模型已經會寫時間了，評分表就該提醒它還漏了什麼。驗收時，我們得用同一套標準，才知道模型有沒有進步。

我們在 [HarnessRL](https://arxiv.org/abs/2610.26426) 裡把這兩件事分開。訓練系統根據模型的表現，調整下一輪練什麼、給什麼提示、怎麼評分。最後拿掉提示，用五套沒練過的題目驗收。與固定評分標準的做法相比，40 億參數模型的平均分從 **43.9 提高到 49.8**。

## 每封簡訊都拿滿分，模型還能學到什麼？

在強化學習裡，訓練時給的分數叫作「獎勵」。一種常用的訓練方法叫 GRPO。它讓模型針對同一個問題寫出幾個回答，再根據分數高低，讓模型下次更容易寫出得分高的那一類。

如果每封簡訊都寫對了時間，第一行的評分標準就會給它們相同的分數。模型無從得知，多寫一個會議室有什麼好處。換成第二行，寫出地點的版本得分更高，我們也能一眼看出，接下來還得練習寫清楚聯絡人。

實際訓練時，這類情況有多常見？我們用固定評分表訓練 Qwen3.5-4B，到了第 500 步，每道題取 8 個回答，兩兩配成 **28 對**。每對回答先按訓練分數排序，再由獨立評審根據任務要求判斷哪個更好。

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
    <img width="2544" height="667" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-cards.webp' | relative_url }}" alt="三類失效訊號：盲區、飽和、虛假">
    <img width="2554" height="983" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-curves.webp' | relative_url }}" alt="失效佔比與獎勵/真實品質背離曲線">
  </div>
  <figcaption>同一組回答，訓練評分表和獨立評審給出的排序經常不同（左）。訓練獎勵還在上升時，獨立評審給出的品質分數已經開始下降（右）。</figcaption>
</figure>

## 模型進步以後，下一輪怎麼教？

以面試簡訊來說，發現評分漏掉地點，可以補一項標準。補完以後，如果模型寫十次還是十次都漏，就給它一句提示。等它不靠提示也能寫完整，就少練這道題。

我們把**怎麼評分、給什麼提示、選哪些題目**合稱為訓練框架（harness）。論文裡記錄了系統在一道科學題上怎麼做這三個決定。題目要求解釋一種材料為什麼適合做實驗檢測。

1. **改評分標準。** 第 30 步，系統把一項籠統的要求拆成兩項可以具體檢查的要求，其中一項要寫出某種化學反應的名稱。
2. **給臨時提示。** 第 55 步，整組回答都沒寫出反應名稱。每個回答都扣分，模型依然看不到一次正確示範。系統於是給了提示和參考資料。
3. **減少重複練習。** 第 130 步，模型達到要求。系統拿掉提示，也降低了再抽到這道題的機率。

到了第 260 步，評分表重新加回了先前刪掉的兩項要求。這道題的平均訓練獎勵從 **100 降到 32.8**。獨立評審把前後兩批回答分別和同一組參考答案比較，給的品質分數卻從 **58.1 升到 61.0**。這是開頭那種現象在實際訓練中的一次紀錄。

<figure class="blog-figure">
  <img width="2564" height="1257" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-case-trace.webp' | relative_url }}" alt="單一科學任務 500 步取樣權重、生成引導與評分準則協同演化軌跡">
  <figcaption>從第 130 步到第 260 步，這道科學題的評分標準變了。獨立評審始終用同一組回答作為參照。圖中兩條曲線都只反映這一道題的表現。</figcaption>
</figure>

<figure class="blog-figure">
  <img width="2555" height="1620" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/motivation.webp' | relative_url }}" alt="HarnessRL 系統架構：內層 RL 迴圈與外層演化器">
  <figcaption>內層更新模型參數。外層根據最新一批回答，調整下一輪的選題、提示和評分標準。</figcaption>
</figure>

## 怎麼判斷一則提示是否幫得太多？

「請在結尾加上『到了請找林經理』。」這樣的提示幾乎給出了答案。換成「應徵者到了以後知道要找誰嗎？」模型還得自己從原始訊息裡找到名字。我們想知道，後一種提示能不能幫它把簡訊寫完整。

因此，外層提出的修改先要經過一次小對照實驗。即時評判器（JIT Critic）固定目前模型，試用新提示，看它是否提供了適量幫助。若改的是評分表，就用新舊兩張表給**同一批已有回答**重新打分，檢查先前靠投機拿高分的回答是否還佔便宜。這樣能把修改本身的影響單獨拿出來看。

<figure class="blog-figure">
  <img width="2548" height="2017" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/pipeline-elegant.webp' | relative_url }}" alt="單步演化實錄：JIT Critic 駁回第 1 輪提案並於第 2 輪校準放行">
  <figcaption>在這道寫作題上，第一版提示讓分數提高了 31.7 分，超過實驗校準時設定的上限。評判器退回這則提示，第二版才通過。</figcaption>
</figure>

去掉這一步，4B 模型在域外測試上的平均分從 49.8 降到 45.9。另一個值得看的數字是最後 100 步裡，系統有多常推翻自己剛做過的評分修改。保留評判器時是 **1.6%**，去掉後是 **14.1%**。

## 拿掉提示，換一批新題目，效果還能保留嗎？

我們撤掉提示，使用五套獨立測試，涵蓋醫療、科學、寫作、角色扮演和指令遵循。下表比較各方法表現最好的檢查點，分數越高越好。

| 訓練方法 | 4B 域外均分 | 9B 域外均分 |
|:--|--:|--:|
| 固定評分表 GRPO | 43.9 | 51.4 |
| AMARIS++ | 47.0 | 54.2 |
| **HarnessRL** | **49.8** | **57.3** |

AMARIS++ 也會調整選題、提示和評分標準。與它比較，可以估計驗證改動、記住過去實驗結果這兩項設計合起來有多大幫助。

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
  <img width="2554" height="715" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-signal-classes.webp' | relative_url }}" alt="500 步訓練過程中盲區、飽和與虛假樣本對比例變化">
  <figcaption>4B 模型的三類問題分別降至 10.5%、13.4% 和 27.2%。與獨立評審排序一致的配對從 38.4% 增至 48.9%，仍然不到一半。</figcaption>
</figure>

## 如果只能訓練 17.5 小時

驗證並不便宜。在論文的 4B 叢集配置下，每 100 步，固定評分表用 4.3 小時，HarnessRL 要用 6.7 小時。只看吞吐量，後者明顯吃虧。

但給兩邊相同的 **17.5 個叢集小時**，固定評分表跑到了 400 步，域外均分 43.8。HarnessRL 跑了 250 步，已經達到 49.8。即使允許固定評分表繼續跑到自己的最佳檢查點，也要花 20.4 小時，得到 43.9。

<figure class="blog-figure">
  <img width="2557" height="896" loading="lazy" decoding="async" src="{{ '/images/blog/harnessrl/fig-efficiency.webp' | relative_url }}" alt="單步耗時構成與達到最佳 OOD 檢查點的總叢集算力對比">
  <figcaption>左邊拆開每一步的成本，右邊比較達到最佳檢查點所需的總時間。換硬體、模型或驗證頻率時，兩個數字都要重新測量。</figcaption>
</figure>

回到面試簡訊，我會做兩次檢查。先拿同樣兩封簡訊換一張評分表，看多寫了會議室的那封能不能勝出。再固定評分標準，讓訓練前後的模型各寫一則校園參觀通知。沒人提醒時，它能主動寫清楚集合地點和帶隊老師嗎？

這也是 [遞迴自我改進](/blog/self-evolution-survey-zh-tw/) 裡我最關心的一步。讓系統提出新的訓練辦法以後，還要給它一種發現自己改錯了的辦法。
