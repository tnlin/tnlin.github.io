---
layout: post
featured: true
title: "P-GenRM 怎麼判斷你比較喜歡哪種回答？"
seo_title: "P-GenRM · 個人化獎勵模型如何評分"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2026-12-25 09:00:00 +0800
permalink: /blog/p-genrm-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2026"
honor: "Oral"
read_time: "約 10 分鐘"
math: false
cover: /images/blog/p-genrm/cover.jpg
cover_alt: "幾組節點發出的光線穿過稜鏡，折射成不同顏色的光束。"
description: "P-GenRM 如何用對話歷史生成評分標準，再結合相似使用者的偏好做個人化判斷。對照 Chatbot Arena、PRISM 和 LaMP-QA 上的收益與例外。"
keywords: ["P-GenRM", "個人化獎勵模型", "生成式獎勵模型", "GenRM", "Test-Time Scaling", "測試時擴展", "RLHF", "ICLR 2026 Oral", "林廷恩", "Qwen-Character"]
tags: ["獎勵模型", "個人化對齊", "測試時擴展", "RLHF"]
publication: p-genrm
translations:
  - label: "English"
    lang: "en"
    url: "/blog/p-genrm/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/p-genrm-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/p-genrm-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/p-genrm/"
  - lang: "zh-Hans"
    url: "/blog/p-genrm-zh/"
  - lang: "zh-Hant"
    url: "/blog/p-genrm-zh-tw/"
  - lang: "x-default"
    url: "/blog/p-genrm/"
faqs:
- q: 這是給使用者生成回答的模型嗎？
  a: 這裡主要研究獎勵模型。給定候選回答，它判斷某位使用者更可能喜歡哪一個。這種反饋也可以用來訓練真正與使用者對話的模型。
- q: 新使用者一定需要三筆紀錄嗎？
  a: 三筆是論文冷啟動實驗中的設定，不是通用門檻。完全沒有歷史時，系統無法從個人紀錄推斷偏好。目前請求裡明確寫出的要求尤其重要。
- q: 24 份評分就要發 24 次請求嗎？
  a: 評分樣本數與實際請求數不同。多次取樣可以並行，還可以複用相同字首的計算。延遲要按硬體、批次大小和實現實測。
related_links:
- title: Act-Adaptive Margin
  url: /blog/aam-zh-tw/
  note: "兩個回覆難分高下時，獎勵分數該差多少？"
- title: DPO 綜述
  url: /blog/dpo-survey-zh-tw/
  note: "使用者的選擇各占一半，模型怎麼還會偏向其中一方？"
- title: RPO
  url: /blog/rpo-zh-tw/
  note: "兩個回答各自滿足一項要求，改寫指令可以讓兩者都派上用場。"
wechat: "https://mp.weixin.qq.com/s/HYtUrbaehA2tyx_qRiAJuQ"
---

你問 AI：「可以推薦幾首歌嗎？」

> **A**　試試陳綺貞的《旅行的意義》和五月天的《溫柔》。
>
> **B**　你想在工作時聽點安靜的，還是跑步時聽點有節奏的？

A 給了歌名，馬上就能聽。B 先問用途，有機會推薦得更準。只想隨手放首歌時，我會選 A。要幫週末的長跑挑歌，我可能更喜歡 B。

如果我沒說自己要去跑步，助理當然無從得知。假設它只看得到這句話和我過去做過的幾次選擇。**對這個人來說，哪個回答應該得更高的分數？**

這就是個人化獎勵模型要做的事。[P-GenRM](https://arxiv.org/abs/2602.12116) 先判斷這個人此刻在意什麼，再按這些標準比較回答。在 Chatbot Arena 個人化評測上，80 億參數的模型有 **72.68%** 的選擇和使用者一致。參考偏好相近的其他使用者後，其中一組實驗達到 **75.92%**。

## 過去的選擇能告訴我們什麼？

推薦音樂的提問來自論文。下面兩段紀錄和上面的回答都是為了解釋方法而寫的例子。保持問題和回答不變，只換兩個人的歷史紀錄。

<div class="distill-widget" data-widget>
  <div class="widget-header"><div class="widget-title">換個人，答案會不同嗎？</div><div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="t0">第一位聽眾</button>
<button type="button" class="w-btn" data-w-tab="t1">第二位聽眾</button>
</div></div><div aria-live="polite">
<div class="w-panel active" data-w-panel="t0"><p>上次請助理推薦電影和書時，這個人兩次都選了直接列出片名或書名的回答，跳過了追問。</p><p><strong>較可能的選擇 · A</strong>　A 直接給了兩首可以試聽的歌。</p></div>
<div class="w-panel" data-w-panel="t1"><p>這個人選過先問電影類型的回覆，找餐廳時也比較喜歡助理先問預算。</p><p><strong>較可能的選擇 · B</strong>　B 先問聽歌的場合，比較符合這個人過去的選擇。</p></div>
</div></div>

同一個人換個問題，評分標準也會變。論文圖 6 和圖 7 記錄了模型對同一位使用者兩次提問的分析。推薦音樂時，模型重視具體的歌名和選擇的多樣性。談到一個人該為自己的行為負多少責任時，模型會看回答有沒有考慮不同觀點。

P-GenRM 會寫下這些標準，給每一項分配權重，再逐項評分。如果最後選錯了，我們可以分開檢查。它有沒有理解使用者的需求？依照這些標準，它給兩個回答的分數合理嗎？

<figure class="blog-figure">
  <img width="2674" height="1241" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/workflow.webp' | relative_url }}" alt="P-GenRM 端對端工作流與雙粒度測試時擴展">
  <figcaption>P-GenRM 會根據眼前的問題判斷哪些偏好值得參考。同一個人過去的選擇，面對不同問題時可以產生不同的評分標準。</figcaption>
</figure>

<details class="source-examples">
<summary>查看論文中同一位使用者的兩份評分標準</summary>
<figure class="blog-figure">
  <img width="2792" height="1417" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/fig6.webp' | relative_url }}" alt="推薦音樂時各項評分標準與權重">
  <figcaption>圖 6。模型給「具體而有幫助」的權重是 30%。</figcaption>
</figure>
<figure class="blog-figure">
  <img width="2792" height="1657" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/fig7.webp' | relative_url }}" alt="同一位使用者討論道德責任時，模型新增了考慮不同觀點的評分標準。">
  <figcaption>圖 7。討論道德責任時，模型給「探討不同觀點」的權重是 15%。</figcaption>
</figure>
</details>

## 使用者沒填過評分表，模型怎麼學？

聽眾可能會說「直接給我兩首歌」，卻很少有人會告訴模型，多樣性應該占幾分。訓練時，我們分三步讓模型學會自己推論。

**第一步，看評分示範。** 我們把使用者明確說過的要求和實際做過的選擇放在一起，再示範怎麼從中歸納偏好、訂定評分標準、比較回答。這個階段用的是監督式微調。

**第二步，藏起一部分線索。** 進入強化學習後，模型只能根據有限的歷史推斷偏好。負責批改的程式仍能看到事先留出的標準，既檢查模型有沒有找對重點，也檢查它最後有沒有選中使用者喜歡的回答。這樣，即使模型碰巧選對，也有機會發現它的理由有問題。

**第三步，多練難分高下的題目。** 捏造一首不存在的歌，錯誤很容易發現。開頭兩個回答都說得通，選起來才難。訓練後期我們提高這類題目的比例，逐漸拿掉中間步驟的獎勵，只根據最後的選擇給分。

論文表 3 給出了一個直觀的對照。在 Chatbot Arena 個人化評測上，8B 模型選中使用者偏好回答的比例，從第一步的 **66.76%** 提高到第二步的 **71.07%**，三步走完達到 **72.68%**。作為參照，表 1 中採用 SynthesizeMe 的 70B 微調獎勵模型得到 **72.05%**。兩個結果很接近，值得關注的是小模型藉助怎樣的訓練追上了大模型。

<figure class="blog-figure">
  <img width="3419" height="1511" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/training.webp' | relative_url }}" alt="P-GenRM 三階段訓練框架：SFT、過程+結果獎勵 GRPO 與難負樣本課程學習">
  <figcaption>訓練時，我們用額外資訊評估模型給出的理由。實際使用時，模型要從當下的問題和使用者過去的選擇推論評分標準。</figcaption>
</figure>

## 只有三筆紀錄，多想幾次能補上缺的資訊嗎？

假如僅有的三筆紀錄都是選書，讓模型獨立判斷 16 次或許能減少偶然失誤。可是這個人挑歌時也有同樣的偏好嗎？重看選書紀錄，很難補上這項資訊。

於是我們把一部分計算預算留給另一個問題。**在類似場景裡，偏好相近的人是怎麼選的？**

離線階段，系統把歷史偏好表示為向量，先做分群，再根據實際選擇調整各組的代表向量，論文稱為「使用者原型」。測試時先找最近的原型，再從該組找相近使用者。模型借用他們的偏好來評價目前候選回答。個人評分和相似使用者評分分別取平均，再把兩組均值相加。

<figure class="blog-figure">
  <img width="2562" height="922" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/visual_part.webp' | relative_url }}" alt="用戶原型分佈視覺化：簇內共享偏好與個體差異">
  <img width="2541" height="557" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/proto_info.webp' | relative_url }}" alt="PCA 資訊保留率與原型數性能拐點" >
  <figcaption>同一組使用者的偏好仍有差異（上）。我們根據下圖的實驗結果選了 50 個原型，換一批使用者可能需要重新選擇。</figcaption>
</figure>

我們在 PersonalRewardBench 的 Chatbot Arena 和 PRISM 兩組資料中，統計 P-GenRM 和使用者選中同一個回答的比例。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">P-GenRM-8B · 論文表 2</div><div class="widget-title">多參考一些人，總會更準嗎？</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">單次判斷</button><button type="button" class="w-btn" data-w-tab="t1">個人 32 次</button><button type="button" class="w-btn" data-w-tab="t2">個人 16 + 相似使用者 8</button><button type="button" class="w-btn" data-w-tab="t3">個人 16 + 相似使用者 16</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>Chatbot Arena</h4><p>72.68%</p></div><div class="w-box"><h4>PRISM</h4><p>65.32%</p></div></div><p>只參考目標使用者。這是衡量額外計算是否值得的起點。</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>Chatbot Arena</h4><p>75.59%</p></div><div class="w-box"><h4>PRISM</h4><p>67.65%</p></div></div><p>圍繞同一位使用者反覆評分，兩個資料集上都有改善。</p></div>
<div class="w-panel" data-w-panel="t2"><div class="w-grid-2"><div class="w-box"><h4>Chatbot Arena</h4><p>75.92%</p></div><div class="w-box"><h4>PRISM</h4><p>68.06%</p></div></div><p>24 份評分的均值略高於個人 32 次。兩項差距都不到半個百分點，不能據此斷言每次都能贏。</p></div>
<div class="w-panel" data-w-panel="t3"><div class="w-grid-2"><div class="w-box"><h4>Chatbot Arena</h4><p>72.59%</p></div><div class="w-box"><h4>PRISM</h4><p>64.61%</p></div></div><p>保持個人取樣次數不變，再加入八位相似使用者，準確率反而下降了。</p></div>
  </div>
</div>

把個人評分次數固定在 16 次，參考人數從 8 人增加到 16 人，Chatbot Arena 的準確率從 **75.92% 降到 72.59%**，PRISM 從 **68.06% 降到 64.61%**。個人和群體評分各自取平均，兩者的權重沒變，變的是**哪些人參與了評分**。後加入的八個人可能和目標使用者沒那麼相似。要驗證這個推測，還得把相似度和人數分開做實驗。

## 哪些問題上，個人化評分反而落後了？

論文還在 LaMP-QA 上做了冷啟動測試。每位使用者只提供三筆紀錄，比較模型與參考排序的吻合程度。這裡使用的是 Spearman 相關係數，參照排序由三個模型根據評分標準生成，和上一節的真人二選一準確率不同。

| 模型 | 藝術娛樂 | 個人生活 | 社會文化 | 均值 |
|:--|--:|--:|--:|--:|
| Qwen3-235B-A22B | **0.600** | 0.657 | 0.600 | 0.619 |
| P-GenRM-8B，個人 8 + 相似使用者 4 | 0.543 | **0.714** | **0.657** | **0.638** |

<details class="source-examples">
<summary>查看論文表 2 和表 5 的完整比較</summary>
<figure class="blog-figure">
  <img width="1422" height="1063" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/tbl2.webp' | relative_url }}" alt="表 2。兩組個人化評測的準確率及標準誤。">
  <figcaption>表 2。Ind 是根據本人紀錄評分的次數，Pro 是參考相似使用者評分的次數。</figcaption>
</figure>
<figure class="blog-figure">
  <img width="1276" height="577" loading="lazy" decoding="async" src="{{ '/images/blog/p-genrm/tbl5.webp' | relative_url }}" alt="表 5。每位使用者提供三筆紀錄時，六個模型在各領域的排名相關係數。">
  <figcaption>表 5。藝術娛樂領域由 Qwen3-235B-A22B 領先。三個領域取平均，P-GenRM 得分最高。</figcaption>
</figure>
</details>

## 評委更準了，助手也會答得更好嗎？

前面只測試了二選一。用這些判斷來訓練助理，它自己寫的回答也會更合適嗎？我們用 P-GenRM 訓練了 Llama 3.1 8B Instruct。

用 [DPO](/blog/dpo-survey-zh-tw/) 時，評委先從兩個回答裡選出更合適的一個，助手再學習這些偏好對。用 GRPO 時，助手每次寫出一組新回答，評委逐條打分，助手比較組內的相對得分，學習哪些回答更受歡迎。

最後，我們請 GPT-4o、Claude Sonnet 4 和 Gemini 2.5 Pro 根據回答對使用者偏好的契合程度打 1 到 5 分。五次獨立實驗中，原模型平均 **2.954** 分，經過 DPO 訓練後是 **3.316** 分，經過 GRPO 訓練後是 **3.354** 分（[附錄 A.12，表 14](https://arxiv.org/html/2602.12116v1)）。

這三組分數來自模型評審。要知道使用者本人是否也覺得回覆更合適，下一步可以請提供偏好紀錄的使用者親自比較這些回答。

我還想另外測一種情況。平常喜歡助理先問清楚的人，今天說「我馬上要出門，直接給我兩首歌」。這一次，助理能不能乾脆地給他兩個歌名？
