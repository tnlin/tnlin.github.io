---
layout: post
featured: true
category_key: rm
category_label: "獎勵模型"
title: "P-GenRM 如何判斷你這一次想要什麼？"
seo_title: "P-GenRM · 個人化獎勵模型如何評分"
subtitle: "你平常買機票總要貨比三家。今天手機只剩 1% 的電，助理還該列一張比較表給你嗎？"
card_summary: "你平常買機票總要貨比三家。今天手機只剩 1% 的電，助理還該列一張比較表給你嗎？"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2026-12-25 09:00:00 +0800
permalink: /blog/p-genrm-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ICLR 2026"
honor: "Oral"
read_time: "約 10 分鐘"
math: false
cover: /images/blog/p-genrm/cover.jpg
cover_alt: "P-GenRM 動態評估鏈與用戶原型擴展示意圖"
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
  note: 兩句台詞，一句稍微傳神些。再換一組，其中一個角色連自己的身分都忘了。兩次選擇在訓練資料裡卻長得一樣。
- title: DPO 綜述
  url: /blog/dpo-survey-zh-tw/
  note: 兩位使用者的選擇剛好相反。用一個 3 比 1 的例子，算清參考模型在直接偏好最佳化中扮演的角色。
- title: RPO
  url: /blog/rpo-zh-tw/
  note: 一句通知，必須寫時間，不能寫地點。兩份候選稿各違反了一條要求。把它們都扔掉以前，試著換一下題目。
wechat: "https://mp.weixin.qq.com/s/HYtUrbaehA2tyx_qRiAJuQ"
---

你和朋友約好晚上七點在機場附近吃飯。助手查到兩個航班。A 便宜 400 元，19:40 落地。B 貴一些，17:30 落地。你問「幫我選一下？」

> **回答一**　A 省 400 元，19:40 到。B 早到 2 小時 10 分，17:30 到。想省錢選 A，想趕上晚飯選 B。
>
> **回答二**　選 B。A 落地時晚飯已經開始了。

哪個回答更好？假如你在家裡和朋友商量預算，第一個回答幫你把代價算清楚了。要是你剛說「手機快沒電了，幫我選一班」，第二個回答更有用。

現在再告訴你，前三次訂票時，你都選了有詳細比較的回答。這項資訊這次還有多大幫助？

這正是 [P-GenRM](https://arxiv.org/abs/2602.12116) 想解決的難題。獎勵模型得從歷史裡讀出這個人通常在意什麼，也得知道**哪一條歷史偏好對眼前的選擇還有用**。

## 先寫評分細則，再給回答打分

想像老師在作文上只寫了「80 分」。你不知道下次該改哪裡。換成一句「讀到最後一行，我才知道你推薦哪班飛機」，你立刻知道可以把結論提到開頭。

這就是我們讓 P-GenRM 生成一條**評分鏈**的原因。拿訂票這件事來說，評分分三步。

1. **推斷此刻的偏好。** 這位旅客平時很在意價格，但現在手機快沒電了，晚上七點還得赴約。
2. **寫出帶權重的評分細則。** 這次要讓人看完就能做決定。至於省多少錢，可以少花一點篇幅。
3. **逐項評分。** 兩個回答在每一項上做得如何？寫下理由，分別給分，再按權重算出總分。

這樣就能分清兩類錯誤。推薦了 A，可能是看錯了落地時間。手機快關機了還列出五欄表格，則可能是航班資訊全對，卻把使用者眼下最在意的事排到了最後。

把這張評分表用到剛才的兩個回答上。兩個回覆都說清楚了哪班能趕上晚飯。剩下兩個維度，一是能否看清取捨，二是能否立即行動。假設第一個回答在這兩項上分別得 5 分和 3 分，第二個回答得 2 分和 5 分。切換情境，只改權重。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div><div class="widget-eyebrow">教學算例 · 滿分 5 分</div><div class="widget-title">同一對回答，誰應該排在前面？</div></div>
    <div class="widget-controls"><button type="button" class="w-btn active" data-w-tab="t0">一起規劃</button><button type="button" class="w-btn" data-w-tab="t1">手機快沒電</button></div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="t0"><div class="w-grid-2"><div class="w-box"><h4>回答一 · 4.4</h4><p>看清取捨佔 70%，立即行動佔 30%。5 × 0.7 + 3 × 0.3 = 4.4。</p></div><div class="w-box"><h4>回答二 · 2.9</h4><p>2 × 0.7 + 5 × 0.3 = 2.9。旅客還在考慮能否改約晚飯，400 元的差價值得保留。</p></div></div><p>歷史裡的詳細比較偏好在這一次派上了用場。</p></div>
<div class="w-panel" data-w-panel="t1"><div class="w-grid-2"><div class="w-box"><h4>回答一 · 3.4</h4><p>看清取捨佔 20%，立即行動佔 80%。5 × 0.2 + 3 × 0.8 = 3.4。</p></div><div class="w-box"><h4>回答二 · 4.4</h4><p>2 × 0.2 + 5 × 0.8 = 4.4。這一次，直接點出唯一來得及的航班更重要。</p></div></div><p>兩個回答一字未改，排名卻翻了過來。分數和權重都是示意值。</p></div>
  </div>
</div>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/workflow.png' | relative_url }}" alt="P-GenRM 端對端工作流與雙粒度測試時擴展">
  <figcaption>順著圖中的一條路徑看。模型先挑出和目前問題有關的偏好，寫成評分標準，再給兩個回答打分。換了問題，標準也可以改變。</figcaption>
</figure>

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/evaluation_chain.png' | relative_url }}" alt="P-GenRM 真實評估鏈輸出與結構化 JSON 評分">
  <figcaption>論文裡的真實輸出。先看上半部分選了哪些維度，再看下半部分怎麼給分。即使最終選對了，也可能把權重給錯了理由。</figcaption>
</figure>

## 使用者沒填過評分表，模型怎麼學？

訂票的人很少會說「這一次請給行動效率 80% 的權重」。訓練時我們能拿到更完整的偏好資訊，真正使用時卻常常只剩下幾段對話。怎樣把這些提示一步步撤掉？

**第一步，讓模型看完整的評分示範。** 使用者說過「我喜歡簡短的回答」，這是明確給出的偏好。連續三次選了帶價格對比的答案，這是從行為裡讀出來的線索。監督微調時，我們把這些線索和對應的偏好描述、評分細則、打分過程一起教給模型。

**第二步，藏起一部分線索。** 進入強化學習後，模型只能根據有限的歷史推斷偏好。負責批改的程式仍能看到事先留出的標準，既檢查模型有沒有找對重點，也檢查它最後有沒有選中使用者喜歡的回答。這樣，即使模型碰巧選對，也有機會發現它的理由有問題。

**第三步，多練容易看走眼的題。** 一個航班能趕上晚飯，另一個明顯來不及，這種錯誤容易識別。開頭那兩個回覆都把時間算對了，才真正考驗判斷力。我們逐漸提高這類難例的比例，同時撤掉對中間過程的獎勵，讓模型根據最終選擇繼續學習。

論文表 3 給出了一個直觀的對照。在 Chatbot Arena 個人化評測上，8B 模型選中使用者偏好回答的比例，從第一步的 **66.76%** 提高到第二步的 **71.07%**，三步走完達到 **72.68%**。作為參照，表 1 中採用 SynthesizeMe 的 70B 微調獎勵模型得到 **72.05%**。兩個結果很接近，值得關注的是小模型藉助怎樣的訓練追上了大模型。

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/training.png' | relative_url }}" alt="P-GenRM 三階段訓練框架：SFT、過程+結果獎勵 GRPO 與難負樣本課程學習">
  <figcaption>讀這張圖時，留意哪些資訊只出現在訓練獎勵中。上線評分時，模型不需要使用者事先填好一張標準表。</figcaption>
</figure>

## 只有三筆紀錄，多想幾次能補上缺的資訊嗎？

讓模型圍繞同一份歷史獨立評 16 次，可以減小某一次讀錯的影響。可如果三筆紀錄全是提前一個月訂票的經歷，模型讀多少遍，都看不到這個人趕時間時做過什麼。

於是我們把一部分計算預算留給另一個問題。**在類似場景裡，偏好相近的人是怎麼選的？**

離線階段，系統把歷史偏好表示為向量，先做分群，再根據實際選擇調整各組的代表向量，論文稱為「使用者原型」。測試時先找最近的原型，再從該組找相近使用者。模型借用他們的偏好來評價目前候選回答。個人評分和相似使用者評分分別取平均，再把兩組均值相加。

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/visual_part.png' | relative_url }}" alt="用戶原型分佈視覺化：簇內共享偏好與個體差異">
  <img src="{{ '/images/blog/p-genrm/proto_info.png' | relative_url }}" alt="PCA 資訊保留率與原型數性能拐點" style="margin-top: 14px;">
  <figcaption>上圖展示偏好的共同部分和個體差異。下圖比較原型數的影響。作者在這套資料中選了 50 個原型，換到別的使用者群需要重新驗證。</figcaption>
</figure>

下面的數字來自 PersonalRewardBench，表示模型選中使用者實際偏好回答的比例。切換取樣方案時，尤其留意最後一組。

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

最值得注意的是最後一組。兩組分數已經各自求過平均。多加八位使用者不會讓群體評分的係數翻倍，卻會改變進入平均值的那批人。檢索範圍擴大後，後來加入的人可能沒那麼像你。要確認這個原因，還得把相似度與人數分開做實驗。

## 平均領先，在哪些人身上會失手？

論文還在 LaMP-QA 上做了冷啟動測試。每位使用者只提供三筆紀錄，比較模型與參考排序的吻合程度。這裡使用的是 Spearman 相關係數，參照排序由三個模型根據評分標準生成，和上一節的真人二選一準確率不同。

| 模型 | 藝術娛樂 | 個人生活 | 社會文化 | 均值 |
|:--|--:|--:|--:|--:|
| Qwen3-235B-A22B | **0.600** | 0.657 | 0.600 | 0.619 |
| P-GenRM-8B，個人 8 + 相似使用者 4 | 0.543 | **0.714** | **0.657** | **0.638** |

<figure class="blog-figure">
  <img src="{{ '/images/blog/p-genrm/scaling_generalization.png' | relative_url }}" alt="雙粒度測試時擴展對比與 LaMP-QA 域外冷啟動泛化結果">
  <figcaption>左圖比較如何分配評分預算。右圖請單獨看藝術娛樂這一列，整體平均的優勢並沒有延伸到每個領域。</figcaption>
</figure>

## 評委更準了，助手也會答得更好嗎？

前面的實驗裡，兩個回覆都已經寫好了。可旅客真正需要的，是助手一開口就能提出合適的建議。於是我們讓 P-GenRM 去訓練負責寫回答的 Llama 3.1 8B Instruct。

用 [DPO](/blog/dpo-survey-zh-tw/) 時，評委先從兩個回答裡選出更合適的一個，助手再學習這些偏好對。用 GRPO 時，助手每次寫出一組新回答，評委逐條打分，助手比較組內的相對得分，學習哪些回答更受歡迎。

這一次，**期末考換了評委**。我們請 GPT-4o、Claude Sonnet 4 和 Gemini 2.5 Pro 根據回答對使用者偏好的契合程度打 1 到 5 分。五次獨立實驗中，原模型平均 **2.954** 分，經過 DPO 訓練後是 **3.316** 分，經過 GRPO 訓練後是 **3.354** 分（[附錄 A.12，表 14](https://arxiv.org/html/2602.12116v1)）。

這說明在另外三位模型評委看來，助手自己寫的回答也更貼近使用者了。旅客本人會不會滿意，還得請旅客來判斷。

如果把這套系統用回訂票助手，我會留出一類專門的測試。歷史上喜歡詳細表格的人，這一次明確要求只給結論。還有一組平常偏好簡短回答的人，這次卻想看完整的比較表。兩組都能跟上，才有理由相信模型聽懂了「這一次」。
