---
layout: post
featured: false
category_key: editing
category_label: "演化與編輯"
title: "MMEvol：燈的總數答對了，為什麼還要刪掉這道題？"
seo_title: "MMEvol：燈的總數答對了，為什麼還要刪掉這道題？"
subtitle: "模型數對了六盞燈，解釋時卻把壁燈和吊燈的數量弄反了。怎麼讓看圖問答更有挑戰，又不把錯誤教給下一個模型？"
card_summary: "模型數對了六盞燈，解釋時卻把壁燈和吊燈的數量弄反了。怎麼讓看圖問答更有挑戰，又不把錯誤教給下一個模型？"
date: 2025-07-24 08:50:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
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
    a: "這裡統計的是演化出的圖文指令樣本。同一張種子影像可以產生多個指令。"
  - q: "篩選後每一項都提高了嗎？"
    a: "在 6,000 筆樣本的實驗中，平均分提高的同時，MME 認知部分從 40.1 略降到 39.9。所以還要逐項看成績。"
related_links:
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh-tw/"
    note: "把模型看到的內容、說出的話和說話的語氣聯繫起來。"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh-tw/"
    note: "調整模型編輯的順序，哪些知識能保留下來？"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "當模型進步時，如何調整它接下來練習的題目？"
wechat: "https://mp.weixin.qq.com/s/BD43ImiKw7kQ2MfoDFwxJg"
---

下圖這間公寓裡有幾盞燈？模型回答「六盞」。如果你負責審核這筆訓練資料，會留下它嗎？

再請模型說說看，它是怎麼數的。

> 三盞壁燈、兩盞吊燈、一盞檯燈。總共六盞。

仔細看，牆上只有**兩盞**壁燈，廚房裡有**三盞**吊燈。兩個錯誤剛好抵銷了。光看最後那個「六」，這份解答就能通過審核。

在 [MMEvol](https://aclanthology.org/2025.findings-acl.1009/) 裡，我們想讓多模態大型語言模型反覆利用同一張照片，自己出題、寫答案，當作訓練下一個模型的教材。數燈這個例子點出了其中的難處。**多問一句「怎麼數的」，就多了三處得回頭看圖核對的細節。**

<figure class="blog-figure">
  <img src="{{ '/images/blog/mmevol/overview.png' | relative_url }}" alt="MMEvol 三輪演化與淘汰總覽：呈現認知推理演化、互動演化與細粒度感知演化分支，以及淘汰計數錯誤與幻覺樣本的過程">
  <figcaption>從底部往上看。第一輪被淘汰的解答把兩類燈的數量寫反了，第二輪被淘汰的故事添了一杯牛奶。沿著綠色方框，可以看到哪些樣本還能用來出新題。</figcaption>
</figure>

## 一張球賽照片，能出幾種題目？

假設你手上有一張[籃球賽的照片](https://arxiv.org/html/2409.05840v5/evo_example_base_prompt.png)。原本的題目是「有幾位球員穿橘色球衣？」答案是三位。請模型把問題改得更豐富一些，論文裡用簡單提示得到的結果，大意是「圖中穿著橘色球衣的有多少人？」

再蒐集一萬筆這樣的改寫，模型練習的還是數人頭。反過來，假如要它盡量提高難度，問「這次投籃拿了幾分」，照片裡球都還沒出手，誰也不知道答案。**題目可以任意改，照片卻停在同一秒。**

我們換了個方式請模型出題。每次從三個方向隨機抽一個，讓新題目用上先前忽略的細節，或換一種互動方式，或多幾個步驟才能從畫面找出答案。切換下方三輪改寫，看看這張照片能提供哪些線索。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">論文圖 11 · 題目摘要</div><div class="widget-title">從數球衣到判斷場上局勢</div></div>
    <div class="widget-controls">
      <button type="button" class="w-btn active" data-w-tab="court1">第一輪 · 感知</button>
      <button type="button" class="w-btn" data-w-tab="court2">第二輪 · 互動</button>
      <button type="button" class="w-btn" data-w-tab="court3">第三輪 · 推理</button>
    </div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="court1"><p><strong>穿橘色 8 號球衣的球員在做什麼？</strong></p><p>先根據顏色和背號找到這位球員，再看他的手、腳和球的位置。他雙手持球，已經跳起來，準備投籃。原本只要數出三個人，根本用不著看清楚背號。</p></div>
    <div class="w-panel" data-w-panel="court2"><p><strong>寫一首短詩，呈現這場比賽此刻的氣氛。</strong></p><p>可以把 8 號球員躍起、球還握在手裡的瞬間寫進詩裡。原本的任務是找出一個標準答案，現在得選出能傳達緊張感的細節。</p></div>
    <div class="w-panel" data-w-panel="court3"><p><strong>穿哪個顏色球衣的隊伍比較有機會贏？</strong></p><p>論文範例讀出計分板上的 71 比 55，再嘗試把隊名和藍色球衣上的字樣配對。如果 71 分確實屬於藍隊，就有理由看好藍隊。隊名看不清楚時，這個判斷也得有所保留。</p></div>
  </div>
</div>

這只是其中一次實際的演化順序。第三輪最難的地方是確認哪個分數屬於哪支球隊。即使看清楚比數，也未必知道誰領先，更不能把比賽中的領先寫成最後的勝負。

## 怎麼讓模型把題目和畫面連起來？

我們從 LLaVA-Instruct、ShareGPT4V 等來源蒐集圖文資料，補充科學問答和圖表等任務，整理出 **16.3 萬張不同的圖片**。要讓模型反覆看圖出題，得先告訴它，怎樣才算真的換了一道題目。

因此，每道題都要記錄用到哪些物件、需要哪些能力、看圖時要做哪些操作，以及使用者期待什麼形式的回答。以球賽為例，「讀數字」是一種能力，「找到計分板、讀出兩隊分數，再核對隊名」才是一連串可以逐步檢查的操作。

這樣做也能看出訓練資料裡哪些東西老是被忽略。下圖前景的九個人很顯眼。先別看放大圖，試著找找看，遠處有幾面旗子？各是什麼顏色？

<figure class="blog-figure">
  <img src="{{ '/images/blog/mmevol/fpe.png' | relative_url }}" alt="細粒度感知演化提示與案例：由數前景九個人演化為辨識遠方三面旗幟的數量與顏色">
  <figcaption>看左上角的紅框。放大才容易認出三面旗子，分別是藍色、黃色和紅色。要回答原本有幾個人的問題，完全可以略過這個角落。</figcaption>
</figure>

如果每張街景都只問人和車，模型就很少練習辨認這些小物件。這是**細粒度感知演化**想補足的地方。到了下一張街景，我們又請模型把不同位置的線索串起來，這就是**認知推理演化**。一塊招牌被擋住了一部分，旁邊另一塊招牌能幫我們補出哪些字？

<figure class="blog-figure">
  <img src="{{ '/images/blog/mmevol/cre.png' | relative_url }}" alt="認知推理演化提示與案例：透過交叉比對兩塊招牌上的局部字元推測被遮擋的店名">
  <figcaption>先找重複出現的 254 和 LORS。這些線索可以支持對殘缺文字的推測。再看招牌頂部的店名，你會發現證據弱得多。</figcaption>
</figure>

**互動演化**讓模型練習寫詩、說故事等不同的任務。這裡有個微妙的分際。寫一個人回家的故事，當然可以虛構人物。可是一旦把「她喝了一杯牛奶」當成照片裡的事實，下一輪就可以接著問「那杯牛奶放在哪裡？」每句話都接得上，最初那杯牛奶卻從沒在照片裡出現。

所以每輪改寫後，模型還要對照新舊題目評分。新題目有增加實用的細節嗎？圖裡找得到支持這段解釋的證據嗎？通過篩選的樣本才有機會進入下一輪。論文附錄裡，五位專家抽查了 30 張圖片的 450 組改寫，篩選判斷的準確率約為 94%。這也提醒我們，篩選本身仍會出錯。

## 題目變難了，模型看得更準嗎？

先看題目。我們隨機抽出 3 萬筆種子樣本，比較演化前後的標註。平均每題多用到 0.68 項基本能力，視覺推理過程也多了 0.86 步。再看答題的模型，結論就有點不同了。

在 6,000 筆樣本的實驗裡，三種演化方式都用上後，七項測試的平均分數從 44.0 提高到 47.6。但專門測試「圖裡到底有沒有這個物件」的 **POPE** 反而從 84.8 降到 83.6。加入篩選後，平均分數提高到 **48.7**，POPE 回升到 **86.5**。切換下方兩個標示 6K 的頁籤，可以看到兩者的走勢從哪裡開始分歧。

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
    <p>請在相同語言模型下比較。這裡的 LLaVA-NeXT 對應表 4 中用種子資料訓練、帶星號的兩列。</p>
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
    <p>各列依序加入新的處理步驟。比較最後兩列，可以看到這組實驗中篩選的效果。</p>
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

如果讓我為下一輪留一道題目，我會留下「請依位置分組，分別數出每種燈有幾盞，再算總數」，刪掉那份分錯組的解答。審核時，可以在照片裡一一指出兩盞壁燈、三盞吊燈和一盞檯燈。

現在看一筆演化後的資料，我最想問的是，題目改寫以後，答題的人得多看圖裡哪個地方？能把它指出來，下一輪就多了值得學習、也能查證的新東西。
