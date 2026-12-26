---
layout: post
featured: false
title: "Masked Thought：題目改了，AI 還會照著舊算式算嗎？"
seo_title: "Masked Thought：題目改了，AI 還會照著舊算式算嗎？"
date: 2024-08-14 08:50:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/masked-thought-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2024"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/masked-thought/cover.jpg
cover_alt: "跨越峽谷的石階與半透明虛線遮罩方塊，金色與陶紅色弧線越過缺口連結遠端推理節點"
description: "題目說吃了五顆蛋，舊草稿上寫著減三。Masked Thought 實驗裡，兩個模型讀完同一份草稿，接著寫出了兩道不同的算式。"
keywords: ["Masked Thought", "MFT", "數學推理", "思維鏈", "暴露偏置", "距離偏置", "SFT 正則化", "GSM8K", "ACL 2024", "林廷恩"]
tags: ["數學推理", "思維鏈", "正則化", "ACL 2024"]
publication: masked-thought
translations:
  - label: "English"
    lang: "en"
    url: "/blog/masked-thought/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/masked-thought/"
  - lang: "zh-Hans"
    url: "/blog/masked-thought-zh/"
  - lang: "zh-Hant"
    url: "/blog/masked-thought-zh-tw/"
  - lang: "x-default"
    url: "/blog/masked-thought/"
faqs:
  - q: "訓練時遮的是哪一部分？"
    a: "遮住的是訓練時給模型看的部分解題步驟。題目和評分用的標準答案都不變。"
  - q: "可以和模型自己生成的解答一起用嗎？"
    a: "可以。表 2 加入模型生成、最終答案正確的解法。在擴充過的樣本上訓練 Llama 2 7B，GSM8K 正確率從 SFT 的 47.6% 提高到 MFT 的 51.4%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh-tw/"
    note: "模型在最後一步算錯了，該重算這一步，還是換個解法？"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "怎麼依照模型的表現調整下一輪練習？"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh-tw/"
    note: "兩個回答不相上下時，獎勵模型給出的分數該相差多少？"
---

原題說，珍妮有 16 顆蛋，早餐吃掉三顆。第一步很好算，剩下 13 顆。

現在把題目裡的「三顆」改成「五顆」，草稿上還留著原來的數字。兩個語言模型看到的內容完全一樣。

> **改過的題目**　珍妮有 16 顆蛋，早餐吃了五顆，還剩幾顆？
>
> **舊草稿的開頭**　`16 − 3`

模型只能接著寫，不能擦掉前面的草稿。在[論文圖 5](https://aclanthology.org/2024.acl-long.320.pdf#page=8) 的實驗裡，兩個模型都在後面重新列了一遍算式。這裡把原題縮短到第一步，看看它們各自寫了什麼。

| 訓練方式 | 模型接著寫出的算式 |
|---|---|
| 用完整解答訓練 | `16 − 3 = 13` |
| Masked Thought | `16 − 5 = 11` |

兩個模型的減法都算對了。**只有第二個用了新題目裡的數字。**

## 看著正確解答學習，為什麼還會算錯？

一般監督式微調（SFT）會讓模型看到題目和已經寫好的正確步驟，請它預測接下來該寫什麼。只要看到「16 − 5 =」，模型連早餐那句話都不用讀，就能接著寫「11」。

採用 Masked Thought 微調（MFT）時，我們有時會遮住算式的一部分，或替換其中幾個符號。題目和評分用的標準答案都不變。

| 訓練方式 | 預測結果前看到的算式 | 目標 |
|:--|:--|:--|
| 一般 SFT | 16 − 5 = | 11 |
| 一種遮蓋方式 | 16 − `[mask]` = | 11 |

算式裡少了「五」，題目裡還找得到。表格裡的 `[mask]` 示範如何遮住一個數字。實際訓練時，模型會把文字切成稱為「詞元」的小片段。在約七千筆樣本的 GSM8K 實驗裡，我們用**隨機詞元**替換選中的片段。實際作答時不用再遮。

## 怎樣判斷模型參考了哪個數字？

我們改動一個數字，觀察模型對後面數字的預測會不會跟著變。假如題目裡早餐吃掉的蛋從三顆變成五顆，答案就該變。如果只改草稿，正確答案應該維持不變。

<figure class="blog-figure">
  <img width="853" height="535" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/question_dependency.webp' | relative_url }}" alt="模型對題目中數字的依賴隨距離的變化。紅色代表 MFT，藍色代表 SFT。">
  <figcaption>改動題目中的一個數字，再看解題過程中後面的數字會不會跟著變。橫軸是兩個數字相隔的詞元數。在 300 道 GSM8K 題目中，間隔超過 100 個詞元的幾組裡，MFT 受題目影響的次數較多。</figcaption>
</figure>

當然，一段證明遮得太多，認真讀題也未必能把它補回來。實驗中，我們讓替換或遮蓋的比例從零逐漸增加。GSM8K 的目標比例是 40%。公式更密集的 MATH 則根據模型選用 10% 或 20%。

<figure class="blog-figure">
  <img width="987" height="663" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/mask_rate.webp' | relative_url }}" alt="Llama-2-7B 於 GSM8K 上不同遮罩比例下固定遮罩、線性預熱遮罩與 SFT 基線之準確率曲線">
  <figcaption>目標遮蔽比例較高時，逐步提高遮蔽比例的模型，比一開始就採用目標比例的模型答得更準。</figcaption>
</figure>

## 題目裡混進無關資訊，會怎樣？

用同一批 GSM8K 樣本訓練 Llama 2 7B，在 GSM8K 測試集上，**SFT 的正確率是 41.6%，MFT 是 47.1%**。GSM-IC 在另一組應用題裡加入無關資訊，改用 MFT 後，正確率從 **48.0% 提高到 59.2%**。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">數學題正確率</div>
      <div class="widget-title">改變訓練資料或測試條件</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="main">兩個基礎模型</button>
      <button class="w-btn" type="button" data-w-tab="rft">增加解法</button>
      <button class="w-btn" type="button" data-w-tab="gsmic">干擾資訊</button>
      <button class="w-btn" type="button" data-w-tab="reg">拿什麼替換？</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="main">
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · MFT</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:47.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral 7B · SFT</span><strong>60.9%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60.9%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Mistral 7B · MFT</span><strong>64.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:64%"></div></div></div>
    <p>兩個模型都使用 GSM8K 的訓練集和測試集，見表 1。</p>
  </div>
  <div class="w-panel" data-w-panel="rft">
    <div class="bar-row"><div class="bar-meta"><span>GSM8K · SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K · MFT</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:47.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K-RFT-100 · SFT</span><strong>47.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:47.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GSM8K-RFT-100 · MFT</span><strong>51.4%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:51.4%"></div></div></div>
    <p>Llama 2 7B 在 GSM8K 上的表現。取樣並篩選額外解法後，訓練樣本從約七千筆增加到約 4.6 萬筆。</p>
  </div>
  <div class="w-panel" data-w-panel="gsmic">
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · SFT</span><strong>48.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 7B · MFT</span><strong>59.2%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:59.2%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 13B · SFT</span><strong>58.8%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Llama 2 13B · MFT</span><strong>69.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:69.1%"></div></div></div>
    <p>用 GSM8K 訓練後在 GSM-IC 上測試，7B 和 13B 模型分別提高了 11.2 和 10.3 個百分點。</p>
  </div>
  <div class="w-panel" data-w-panel="reg">
    <div class="bar-row"><div class="bar-meta"><span>SFT</span><strong>41.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:41.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MFT · 遮蓋符號</span><strong>46.7%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:46.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MFT · 隨機詞元</span><strong>47.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:47.1%"></div></div></div>
    <p>表 5 比較在 Llama 2 7B 上擾動解答詞元的不同做法。兩種替換方式在這次實驗裡都提高了 GSM8K 正確率。</p>
  </div>
</div>

這些數字裡有一筆容易忽略的成本。[論文附錄 C](https://aclanthology.org/2024.acl-long.320.pdf#page=18) 記錄了 GSM8K 的訓練輪數。一般 SFT 訓練三輪，MFT 訓練十輪。用的還是那些題，但訓練時間更長。要看同樣訓練步數下的進展，可以參考下圖用 Mistral 7B 和 MathInstruct 做的另一組實驗。

<figure class="blog-figure">
  <img width="955" height="666" loading="lazy" decoding="async" src="{{ '/images/blog/masked-thought/trend.webp' | relative_url }}" alt="Mistral-7B 於 MathInstruct 微調期間 SFT 與 MFT 隨訓練步數變化之 GSM8K 準確率曲線">
  <figcaption>橫軸是 Mistral 7B 在 MathInstruct 上訓練的步數，縱軸是 GSM8K 正確率。兩條曲線的高度差反映了相同步數下兩種方法的表現差距。</figcaption>
</figure>

## 模型因此學會更難的數學了嗎？

只用 GSM8K 訓練後，同一個 Llama 模型在難度較高的 MATH 測試上，正確率從 SFT 的 4.5% 變成 MFT 的 4.4%。這組結果看不出它在高難度數學上有所進步。

早餐題能測出一項更具體的能力。只改題目裡吃掉的蛋數，答案應該跟著變。只把草稿裡的數字抄錯，答案應該維持不變。模型兩次減法都算對，還是可能通不過這項測試。
