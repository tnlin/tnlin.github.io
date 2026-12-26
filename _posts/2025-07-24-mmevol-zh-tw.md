---
layout: post
featured: false
title: "MMEvol：六盞燈，模型怎麼數錯兩次卻答對了？"
seo_title: "MMEvol：六盞燈，模型怎麼數錯兩次卻答對了？"
date: 2025-07-24 08:50:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/mmevol-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2025 Findings"
read_time: "約 8 分鐘"
math: false
cover: /images/blog/mmevol/cover.jpg
cover_alt: "費波那契鸚鵡螺螺旋從植物透鏡般的視覺晶格逐步演化為精密多面體推理結構"
description: "MMEvol 如何從 16.3 萬筆種子樣本生成 44.7 萬筆圖文指令？從數燈、辨認旗幟和讀招牌三個例子，理解資料演化與篩選對多模態模型的影響。"
keywords: ["MMEvol", "多模態大模型", "Evol-Instruct", "視覺指令微調", "視覺幻覺", "SEED-163K", "ACL 2025 Findings", "林廷恩"]
tags: ["多模態大模型", "Evol-Instruct", "自我演化", "ACL 2025 Findings"]
publication: mmevol
translations:
  - label: "English"
    lang: "en"
    url: "/blog/mmevol/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/mmevol-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/mmevol-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/mmevol/"
  - lang: "zh-Hans"
    url: "/blog/mmevol-zh/"
  - lang: "zh-Hant"
    url: "/blog/mmevol-zh-tw/"
  - lang: "x-default"
    url: "/blog/mmevol/"
faqs:
  - q: "44.7 萬筆樣本就有 44.7 萬張新照片嗎？"
    a: "這裡統計的是圖文指令的筆數。同一張圖片可以用來出好幾道題。"
  - q: "篩選後每一項都提高了嗎？"
    a: "沒有。用 6,000 筆樣本做實驗時，平均分數提高了，MME 認知部分卻從 40.1 略降到 39.9。"
related_links:
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh-tw/"
    note: "用看圖問答訓練過的模型，能聽懂同一個問題並用語音回答嗎？"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh-tw/"
    note: "下次更新模型時，上次修正的知識還能保留嗎？"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "根據模型還會犯哪些錯，決定下一輪出什麼題。"
wechat: "https://mp.weixin.qq.com/s/BD43ImiKw7kQ2MfoDFwxJg"
---

模型看了一張公寓照片，數出**六盞燈**。總數答對了。[MMEvol 論文](https://aclanthology.org/2025.findings-acl.1009/)圖 1 裡，它給的解釋可以簡寫成這樣。

> 三盞壁燈、兩盞吊燈、一盞檯燈。

照片裡其實是**兩盞壁燈、三盞吊燈**。兩處都數錯了，加起來卻剛好是對的。

當時，我們正用模型產生看圖問答，拿來訓練另一個 AI。光核對最後那個「六」，這筆資料就能通過審核。接下來學習的模型，會把這份錯誤的解釋當成標準答案。

<figure class="blog-figure">
  <img width="2557" height="2321" loading="lazy" decoding="async" src="{{ '/images/blog/mmevol/overview.webp' | relative_url }}" alt="MMEvol 三輪演化與淘汰總覽：呈現認知推理演化、互動演化與細粒度感知演化分支，以及淘汰計數錯誤與幻覺樣本的過程">
  <figcaption>綠色方框標出每輪篩選後留下的樣本。第一輪淘汰的解答把兩種燈的數量寫反了，第二輪淘汰的故事憑空多出一杯牛奶。</figcaption>
</figure>

## 一張球賽照片，能出幾種題目？

看這張[籃球賽的照片](https://arxiv.org/html/2409.05840v5/evo_example_base_prompt.png)。原題問「有幾位球員穿橘色球衣？」答案是三位。我們只請模型改寫題目，得到的結果大意是「圖中穿著橘色球衣的有多少人？」

換個說法，模型練習的還是數出同樣的三個人。但只顧著提高難度，也容易問出「這球進了嗎」這種沒辦法回答的問題。照片裡，球還在球員手上。

我們給出題模型三種選擇。可以換個細節來問、換一種回答形式，也可以讓答題的人把幾個線索串起來推理。每一輪隨機選一種。以下是論文裡這張球賽照片經歷的三輪改寫。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">論文圖 11 · 題目摘要與解讀</div><div class="widget-title">一張籃球賽照片，三種任務</div></div>
    <div class="widget-controls">
      <button type="button" class="w-btn active" data-w-tab="court1">第一輪 · 找細節</button>
      <button type="button" class="w-btn" data-w-tab="court2">第二輪 · 寫短詩</button>
      <button type="button" class="w-btn" data-w-tab="court3">第三輪 · 串起線索</button>
    </div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="court1"><p><strong>穿橘色 8 號球衣的球員在做什麼？</strong></p><p>先根據顏色和背號找到這位球員，再看他的手、腳和球的位置。他雙手持球，已經跳起來，準備投籃。原本只要數出三個人，根本用不著看清楚背號。</p></div>
    <div class="w-panel" data-w-panel="court2"><p><strong>寫一首短詩，呈現這場比賽此刻的氣氛。</strong></p><p>可以把 8 號球員躍起、球還握在手裡的瞬間寫進詩裡。原本的任務是找出一個標準答案，現在得選出能傳達緊張感的細節。</p></div>
    <div class="w-panel" data-w-panel="court3"><p><strong>穿哪個顏色球衣的隊伍比較有機會贏？</strong></p><p>論文範例讀出計分板上的 71 比 55，再嘗試把隊名和藍色球衣上的字樣配對。如果 71 分確實屬於藍隊，就有理由看好藍隊。隊名看不清楚時，這個判斷也得有所保留。</p></div>
  </div>
</div>

第三題問的是預測。比數和球衣上的字樣可以回到照片裡核對，最後誰贏了卻無從得知。

## 怎麼讓模型把題目和畫面連起來？

我們從 LLaVA-Instruct、ShareGPT4V 等來源蒐集圖文資料，補充科學問答和圖表等任務，整理出 **16.3 萬張不同的圖片**。要讓模型反覆看圖出題，得先告訴它，怎樣才算真的換了一道題目。

因此，每道題都要記錄用到哪些物件、需要哪些能力、看圖時要做哪些操作，以及使用者期待什麼形式的回答。以球賽為例，「讀數字」是一種能力，「找到計分板、讀出兩隊分數，再核對隊名」才是一連串可以逐步檢查的操作。

把這些記錄放在一起，就能看出哪些物件很少出現在題目裡。下圖的原題只問前景有幾個人，改寫後問的是遠處有幾面旗子，各是什麼顏色。

<figure class="blog-figure">
  <img width="2572" height="845" loading="lazy" decoding="async" src="{{ '/images/blog/mmevol/fpe.webp' | relative_url }}" alt="細粒度感知演化提示與案例：由數前景九個人演化為辨識遠方三面旗幟的數量與顏色">
  <figcaption>數出前景的九個人時，很容易忽略紅框裡的三面旗子。放大後能辨認出藍、黃、紅三種顏色。</figcaption>
</figure>

問旗子，考的是模型能不能看清楚小物件。下一題還得把不同位置的線索串起來。招牌被擋住了一部分，能不能靠旁邊另一塊招牌補出缺的字？

<figure class="blog-figure">
  <img width="2561" height="1037" loading="lazy" decoding="async" src="{{ '/images/blog/mmevol/cre.webp' | relative_url }}" alt="認知推理演化提示與案例：透過交叉比對兩塊招牌上的局部字元推測被遮擋的店名">
  <figcaption>兩塊招牌上都看得到 254 和 LORS，可以據此推測部分缺字。至於頂端的店名，現有線索還不足以確認。</figcaption>
</figure>

寫詩、說故事又有另一個難處。作者可以虛構細節，下一輪出題時卻不能把它當成照片裡的事實。以開頭的公寓照片為例，模型寫的故事裡多了一杯牛奶。假如下輪接著問「她把牛奶放在哪裡」，從照片裡根本找不到答案。

因此，每輪改寫後，我們讓模型比較新舊題目，還要檢查答案能不能從圖裡找到依據。通過篩選的樣本才有機會用來出下一道題。五位專家抽查了 30 張圖的 450 組改寫，發現約 94% 的篩選判斷是正確的。

## 題目變難了，模型看得更準嗎？

先看題目。我們隨機抽出 3 萬筆種子樣本，比較演化前後的標註。平均每題多用到 0.68 項基本能力，視覺推理過程也多了 0.86 步。再看答題的模型，結論就有點不同了。

在 6,000 筆樣本的實驗裡，三種演化方式都用上後，七項測試的平均分數從 44.0 提高到 47.6。但專門測試「圖裡到底有沒有這個物件」的 **POPE** 反而從 84.8 降到 83.6。加入篩選後，平均分數提高到 **48.7**，POPE 回升到 **86.5**。這組 6K 實驗裡，篩選前的平均分數掩蓋了模型在判斷物件是否存在時的退步。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">MMEvol 實驗</div>
      <div class="widget-title">選擇一組實驗</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="avg13">13 項平均分</button>
      <button class="w-btn" type="button" data-w-tab="skills">6K · 物體幻覺</button>
      <button class="w-btn" type="button" data-w-tab="ablate">6K · 七項平均分</button>
      <button class="w-btn" type="button" data-w-tab="method">3K · 出題模型</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="avg13">
    <div class="bar-row"><div class="bar-meta"><span>LLaVA-NeXT · Llama 3 8B</span><strong>56.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:56.9%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol · Llama 3 8B</span><strong>60.0</strong></div><div class="bar-track"><div class="bar-val warm" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaVA-NeXT · Qwen2 7B</span><strong>58.4</strong></div><div class="bar-track"><div class="bar-val muted" style="width:58.4%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol · Qwen2 7B</span><strong>62.4</strong></div><div class="bar-track"><div class="bar-val warm" style="width:62.4%"></div></div></div>
    <p>每組比較都使用同一個語言模型。LLaVA-NeXT 的結果來自表 4 中標有星號的兩列，訓練時使用了種子資料。</p>
  </div>
  <div class="w-panel" data-w-panel="skills">
    <div class="bar-row"><div class="bar-meta"><span>種子資料</span><strong>84.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:84.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>演化後</span><strong>83.6</strong></div><div class="bar-track"><div class="bar-val sage" style="width:83.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>演化並篩選後</span><strong>86.5</strong></div><div class="bar-track"><div class="bar-val warm" style="width:86.5%"></div></div></div>
    <p>POPE 得分越高，模型判斷物體是否存在的能力越強。在演化之後加上篩選，這項得分提高了 2.9 分。</p>
  </div>
  <div class="w-panel" data-w-panel="ablate">
    <div class="bar-row"><div class="bar-meta"><span>種子資料</span><strong>44.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:44%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>調整關注對象</span><strong>44.9</strong></div><div class="bar-track"><div class="bar-val muted" style="width:44.9%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>再改變互動方式</span><strong>45.8</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>再增加推理步驟</span><strong>47.6</strong></div><div class="bar-track"><div class="bar-val sage" style="width:47.6%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>演化並篩選後</span><strong>48.7</strong></div><div class="bar-track"><div class="bar-val warm" style="width:48.7%"></div></div></div>
    <p>每一列都比上一列多一個步驟。最後兩列的差別只在於有沒有篩選改寫後的樣本。</p>
  </div>
  <div class="w-panel" data-w-panel="method">
    <div class="bar-row"><div class="bar-meta"><span>MIMIC-IT</span><strong>34.1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:34.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol · GPT-4o mini</span><strong>40.5</strong></div><div class="bar-track"><div class="bar-val sage" style="width:40.5%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol · Qwen2-VL-72B</span><strong>41.2</strong></div><div class="bar-track"><div class="bar-val warm" style="width:41.2%"></div></div></div>
    <p>見附錄表 8、9。3K 實驗用 HallusionBench 替換了 POPE，平均分對應的測試項目和 6K 實驗不同。</p>
  </div>
</div>

三輪演化一共得到約 **44.7 萬筆圖文指令**。我們把這些指令和其他資料混合，訓練兩個版本的 LLaVA-NeXT。[論文表 4](https://arxiv.org/html/2409.05840v5) 中，13 項測試的平均分數在 Llama 3 8B 上從 56.9 提高到 60.0，在 Qwen2 7B 上從 58.4 提高到 62.4。兩組實驗的指令總量都從約 110 萬筆增加到 160 萬筆，資料的內容和數量都變了。

作為參考，Cambrian-1-8B 用了約 700 萬筆指令，平均分數為 57.1。MMEvol-8B 用了不到四分之一的指令，平均高出 2.9 分。兩個系統的預訓練資料和模型設計也有差異。想知道篩選本身發揮了多少作用，前面那組 6K 實驗更有說服力。

## 回到那六盞燈

數燈這個例子裡，值得保留的是「壁燈、吊燈和檯燈各有幾盞」這個追問。刪掉原本的錯誤解釋，對照照片重新核對，就能得到正確答案。

> 兩盞壁燈、三盞吊燈、一盞檯燈。共六盞。

總數沒變。這一次，讀者能在圖裡一一指出答案提到的每盞燈。
