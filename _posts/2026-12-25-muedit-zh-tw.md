---
layout: post
featured: false
category_key: editing
category_label: "演化與編輯"
title: "MuEdit：修改語言模型的知識，為什麼順序會影響結果？"
seo_title: "MuEdit：修改語言模型的知識，為什麼順序會影響結果？"
subtitle: "先修正英文問答，再更新中文知識。等五項任務都做完，第一次修改還有效嗎？"
card_summary: "先修正英文問答，再更新中文知識。等五項任務都做完，第一次修改還有效嗎？"
date: 2026-12-25 09:30:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/muedit-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "NeurIPS 2026"
read_time: "約 7 分鐘"
math: false
cover: /images/blog/muedit/cover.jpg
cover_alt: "幾何層疊結構將交錯的知識路徑梳理為平行的無衝突通道"
description: "用一個博物館搬遷的例子理解多任務模型編輯。MuEdit 如何測量知識衝突、安排修改順序，並在五類任務後檢查舊知識是否保留？"
keywords: ["MuEdit", "模型編輯", "知識編輯", "多任務編輯", "零空間投影", "AlphaEdit", "NeurIPS 2026", "林廷恩"]
tags: ["模型編輯", "知識編輯", "多任務", "NeurIPS 2026"]
publication: muedit
translations:
  - label: "English"
    lang: "en"
    url: "/blog/muedit/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/muedit-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/muedit-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/muedit/"
  - lang: "zh-Hans"
    url: "/blog/muedit-zh/"
  - lang: "zh-Hant"
    url: "/blog/muedit-zh-tw/"
  - lang: "x-default"
    url: "/blog/muedit/"
faqs:
  - q: "參考樣本少一些可以嗎？"
    a: "可以。論文表 3 中，每項任務的參考樣本從一萬筆減到 500 筆，ZsRE 原題正確率從 88.45% 降到 84.17%。"
  - q: "22.9 秒能改完整個模型嗎？"
    a: "22.9 秒只計算十項任務的貪婪排序的時間。在論文的實驗環境裡，計算衝突指數另需 323 分鐘。"
related_links:
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "當模型進步時，如何調整它接下來練習的題目？"
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh-tw/"
    note: "讓驗證器指出解題時該從哪一步再試。"
---

假設一家博物館從老街搬到了湖濱路。你改好模型，問它博物館在哪，回答是「湖濱路」。驗收通過。一週後，團隊又更新了一批中文知識，調整了情感分類。再問一次，模型卻把遊客送回了老街。

如果只在每次修改後檢查剛改的那一項，什麼時候才會發現這件事？

做 [MuEdit](https://arxiv.org/abs/2611.14910) 時，我們在**同一個模型**上連續修改五類任務，等全部改完，再回頭逐項驗收。先做一個簡單的實驗，編輯演算法保持原樣，只換任務順序。結果在 Llama 3 8B 上，AlphaEdit 答對英文知識原題的比例從 **30.09% 提高到 55.06%**。

## 下一次修改還有多少餘地？

博物館搬家是個假設的例子。我們可以給它設計三道驗收題。

- 重問原題，模型能說出新地址嗎？
- 換個問法，「我搭計程車去博物館，要跟司機說在哪裡下車？」還能得到湖濱路這個答案嗎？
- 問同在老街的**圖書館**。模型有沒有把圖書館也搬走？

論文把這三項分別稱為**特異性、泛化性和局部性**。第三題說明了修改模型時為什麼要加約束。我們希望更新博物館的地址，同時儘量保留模型回答其他問題的能力。

一種做法是給模型看一批參考輸入，記錄某一層處理這些輸入時的內部表示，把它們逐欄排成矩陣 K。假設這層權重的變化量是 Δ，只要滿足 **ΔK = 0**，這一層的線性變換在這些參考向量上的輸出就保持不變。滿足條件的更新方向構成一個「零空間」。它能保護我們蒐集到的表示，至於圖書館的各種問法能否答對，仍得實測。

<figure class="blog-figure">
  <img src="{{ '/images/blog/muedit/architecture.png' | relative_url }}" alt="MuEdit 整體流程：衝突指數計算、衝突感知排序與低秩零空間投影">
  <figcaption>先看兩塊區域重疊的部分，再看更新箭頭。若想同時保護兩組參考表示，更新方向就得落在交集裡。</figcaption>
</figure>

看一個簡化的數字範例。保護第一項任務後，還有六個獨立方向可以調整。單獨保護第二項任務後，還有四個。如果同時滿足兩項要求的方向只剩一個，相當於原本較小的四維空間損失了三維。這一層的**衝突指數**就是 **1 − 1/4 = 0.75**。把各編輯層的指數取平均，就能估計兩項任務放在一起會損失多少調整空間。0.75 並不意味著模型會忘掉 75% 的事實。

## 交集沒變，為什麼順序有用？

固定所有矩陣，換個順序求交集，最後得到的空間確實相同。但權重是一步一步改的。在還剩六個方向時做一次修改，和等到只剩一個方向才動手，得到的權重可能不同。後面的每一次修改都從這個新位置出發。

**事先知道全部任務時**，我們找出相鄰任務衝突指數之和最小的排列，稱為 Best Order（BO）。這裡最佳化的是幾何指標，最終答題分數還得另測。

**任務陸續到來時**，Greedy Order（GO）把新任務插到一份清單中，儘量減小它與相鄰任務的衝突。這份清單用來決定本次編輯要保護哪些任務。預設視窗大小為三，包括目前的任務和它前面的至多兩項。直接在現有模型上修改即可，不用把之前的操作重做一遍。

如果兩個任務之間的衝突仍然異常高，MuEdit 會找出其中與其他任務整體衝突更大的那個，保留它的參考矩陣裡最主要的方向，捨去一部分較弱的方向。新修改有了更多餘地，原有保護也隨之減弱。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/muedit/rank_reduction.png' | relative_url }}" alt="自適應低秩壓縮對編輯擬合與舊知識保持的平衡">
    <img src="{{ '/images/blog/muedit/low_reference.png' | relative_url }}" alt="少量參考樣本下 MuEdit 的穩健性">
  </div>
  <figcaption>第一張圖中，矩陣的秩減少 15% 到 30% 時表現變化不大，超過 45% 後下降更明顯。第二張圖展示參考輸入很少時，估計出來的任務衝突是什麼樣子。</figcaption>
</figure>

## 五類任務都改完，再回頭考第一題

主實驗每項任務用 500 筆樣本做編輯，另用一萬筆未標記的樣本建立保護矩陣。五項任務涵蓋英文知識、中文知識、安全行為、閱讀理解和情感分類。先比較下方兩筆 AlphaEdit 的結果，從中分辨順序的影響。再固定 BO，比較不同方法。資料見[論文表 1、2、6 和 13](https://arxiv.org/html/2611.14910v1)。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">連續編輯</div>
      <div class="widget-title">完成最後一項任務之後</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="llama-zsre">Llama 3 · ZsRE</button>
      <button class="w-btn" type="button" data-w-tab="llama-other">Llama 3 · SQuAD</button>
      <button class="w-btn" type="button" data-w-tab="qwen">Qwen2.5 · ZsRE</button>
      <button class="w-btn" type="button" data-w-tab="cost">十項任務的開銷</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="llama-zsre">
    <div class="bar-row"><div class="bar-meta"><span>AlphaEdit · DO</span><strong>30.09%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:30.09%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AlphaEdit · BO</span><strong>55.06%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:55.06%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AnyEdit · BO</span><strong>70.98%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70.98%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MuEdit · DO</span><strong>81.97%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:81.97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MuEdit · GO</span><strong>87.28%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:87.28%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MuEdit · BO</span><strong>88.45%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:88.45%"></div></div></div>
    <p>Llama 3 8B 的原題正確率。DO 表示預設順序。再看 CKnowEdit 中文原題，採用 BO 的 AnyEdit 與 MuEdit 分別得 68.82% 和 85.05%。</p>
  </div>
  <div class="w-panel" data-w-panel="llama-other">
    <div class="bar-row"><div class="bar-meta"><span>AlphaEdit · BO</span><strong>70.16%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70.16%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AnyEdit · BO</span><strong>71.66%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71.66%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MuEdit · GO</span><strong>74.42%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:74.42%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MuEdit · BO</span><strong>74.79%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:74.79%"></div></div></div>
    <p>圖中為 SQuAD 閱讀理解正確率。SST-2 情感分類上的差距更小，採用 BO 的 AnyEdit 和 MuEdit 分別為 87.98% 和 88.38%。</p>
  </div>
  <div class="w-panel" data-w-panel="qwen">
    <div class="bar-row"><div class="bar-meta"><span>AlphaEdit · BO</span><strong>57.76%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:57.76%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>AnyEdit · BO</span><strong>71.42%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:71.42%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MuEdit · DO</span><strong>81.99%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:81.99%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MuEdit · BO</span><strong>88.62%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:88.62%"></div></div></div>
    <p>附錄表 13 報告了 Qwen2.5-7B 在四個資料集上的表現。這裡展示 ZsRE 原題正確率。</p>
  </div>
  <div class="w-panel" data-w-panel="cost">
    <div class="w-grid-2">
      <div class="w-box"><h4>Best Order</h4><p>排序耗時 <strong>5,502.7 分鐘</strong><br>前處理所需記憶體 1,364.2 GB</p></div>
      <div class="w-box"><h4>Greedy Order</h4><p>排序耗時 <strong>22.9 秒</strong><br>前處理所需記憶體 224.8 GB</p></div>
    </div>
    <p>兩種排序時間都未計入額外計算衝突指數的 323 分鐘。</p>
  </div>
</div>

同樣採用 BO，MuEdit 在 ZsRE 編輯原題上的正確率是 **88.45%**，AnyEdit 是 **70.98%**。換個問法，分別是 84.52% 和 67.99%。再看那道「圖書館在哪」對應的指標。MuEdit 在無關問題上的局部性得分是 **63.21%**。即使這欄得分最高，也還有不少需要檢查的誤改。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/muedit/opendomain.png' | relative_url }}" alt="多任務編輯後的開放域能力保持">
    <img src="{{ '/images/blog/muedit/gsm8k.png' | relative_url }}" alt="GSM8K 數學推理上對比八種編輯與多任務學習基線">
  </div>
  <figcaption>除了編輯過的原題，還要看兩類結果。先沿曲線觀察任務增加後原有能力保留了多少，再比較不同方法解答 GSM8K 數學題的表現。</figcaption>
</figure>

## 每次更新後，我會再問這三題

我會把博物館原題、換個說法的題目和圖書館問題放在一起，每次修改後都跑一遍。原題答錯，說明修改沒能保留下來。只有圖書館答錯，則值得檢查保護條件是否放得太寬。如果只報最新一項任務的成績，這兩種問題都可能漏掉。
