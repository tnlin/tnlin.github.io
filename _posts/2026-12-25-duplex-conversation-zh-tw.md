---
layout: post
featured: true
category_key: speech
category_label: "口語對話"
title: "Duplex Conversation：面向類人互動的全雙工口語對話系統"
seo_title: "Duplex Conversation（KDD 2022）：面向類人互動的全雙工口語對話系統"
subtitle: "為什麼傳統語音助手總像「對講機」？將全雙工口語互動拆解為用戶狀態偵測、回饋語選擇與打斷偵測三個多模態子任務，於真實電話客服將線上回應延遲降低 50%。"
card_summary: "將全雙工口語互動形式化為多模態用戶狀態偵測、回饋語選擇與打斷偵測三項子任務，於工業級電話客服線上 A/B 實驗中將回應延遲降低 50%。"
date: 2026-12-25 08:00:00 +0800
permalink: /blog/duplex-conversation-zh-tw/
redirect_from:
  - /blog/full-duplex-spoken-dialogue-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "KDD 2022"
read_time: "約 7 分鐘"
math: false
cover: /images/blog/duplex/cover.jpg
cover_alt: "雙通道重疊語音波形，示意全雙工同時聽與說"
description: "KDD 2022 論文 Duplex Conversation 研究文章：將全雙工口語對話拆解為用戶狀態偵測、回饋語選擇與打斷偵測，並結合多模態資料增強與半監督學習將線上回應延遲降低 50%。"
keywords: ["Duplex Conversation", "全雙工口語對話", "輪次控制", "打斷偵測", "Barge-in", "Backchannel", "KDD 2022", "林廷恩"]
tags: ["口語對話", "全雙工", "輪次控制", "打斷偵測"]
paper_title: "Duplex Conversation: Towards Human-like Interaction in Spoken Dialogue Systems"
paper_url: "https://arxiv.org/abs/2205.15060"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/duplex-conversation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/duplex-conversation/"
  - lang: "zh-Hans"
    url: "/blog/duplex-conversation-zh/"
  - lang: "zh-Hant"
    url: "/blog/duplex-conversation-zh-tw/"
  - lang: "x-default"
    url: "/blog/duplex-conversation/"
faqs:
  - q: "全雙工口語對話與傳統半雙工語音助手的本質差異是什麼？"
    a: "半雙工系統仰賴固定靜音計時器嚴格交替「聽」與「說」；全雙工系統能同時聽與說，於重疊語音流中動態處理輪次切換、即時回饋語、猶豫等待與抗噪語意打斷。"
  - q: "Duplex Conversation（KDD 2022）定義了哪三個核心子任務？"
    a: "用戶狀態偵測（判斷輪次結束、繼續說話或猶豫停頓）、回饋語選擇（於恰當時機輸出「嗯」「好的」等回應）與打斷偵測（區分真實打斷與環境雜訊或禮貌附和）。"
  - q: "系統如何在線上將回應延遲降低 50%？"
    a: "在阿里智慧客服線上 A/B 實驗中，透過於 200ms 短停頓（IPU）節點執行 10ms 級 Duplex 模型並觸發 40ms 快取回饋語 TTS，端對端感知延遲由 1,400ms 降至 700ms。"
  - q: "為何聲學與文本雙模態融合如此關鍵？"
    a: "單模態在真實通話中皆存在盲區：用戶狀態偵測中純文本 F1 為 62.31、純聲學為 58.14，融合後躍升至 77.06（加上下文、多模態增強與半監督達 85.08）；打斷偵測 F1 則由純文本 47.73 / 純聲學 76.32 提升至 88.67。"
bibtex: |
  @inproceedings{lin2022duplex,
    title={Duplex Conversation: Towards Human-Like Interaction in Spoken Dialogue Systems},
    author={Lin, Ting-En and Wu, Yuchuan and Huang, Fei and Si, Luo and Sun, Jian and Li, Yongbin},
    booktitle={Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining (KDD)},
    pages={3299--3308},
    year={2022},
    doi={10.1145/3534678.3539095},
    url={https://arxiv.org/abs/2205.15060}
  }
related_links:
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的協同演化訓練框架。"
  - title: "P-GenRM（ICLR 2026 Oral）"
    url: "/blog/p-genrm-zh-tw/"
    note: "支援測試時用戶擴展的個人化生成式獎勵模型。"
---

和傳統語音助手通話時，那種生硬的「機械感」幾乎每個人都體驗過：說完話得等一兩秒冷場；稍微停頓一下查訂單編號，機器人就急著插話；真想打斷它時，它又自顧自把整段唸完。

根源不在對話理解本身，而在通訊模式。傳統語音系統採**半雙工（Half-Duplex）**機制——像對講機一樣同一時間只能有一方發言。在 **Duplex Conversation**（KDD 2022）中，我們設計並於阿里智慧電話客服大規模落地工業級**全雙工（Full-Duplex）**口語對話框架，實現同時聽與說，並於線上 A/B 實驗將感知回應延遲降低 **50%**。

<div class="takeaway-box">
  <div class="takeaway-title">核心摘要</div>
  <ul>
    <li><strong>問題挑戰：</strong>固定 VAD 靜音門檻在「低延遲」與「不誤搶話」之間陷入兩難，規則式打斷在真實電話背景雜訊下誤觸發極高。</li>
    <li><strong>核心方案：</strong>將全雙工互動拆解為三個耦合的多模態子任務——<strong>用戶狀態偵測</strong>、<strong>回饋語選擇</strong>與<strong>打斷偵測</strong>，結合多模態 Mixup 資料增強與半監督學習訓練輕量級模型。</li>
    <li><strong>落地成果：</strong>用戶狀態偵測達 <strong>91.05% 準確率 / 85.08 F1</strong>，打斷偵測達 <strong>88.67 F1</strong>，回饋語人工正確率 <strong>91.2%</strong>；線上端對端感知延遲由 <strong>1,400ms 降至 700ms（−50%）</strong>。</li>
  </ul>
</div>

---

## 一、問題與挑戰：半雙工為何破壞口語體驗？

借用通訊領域概念，口語互動分為單工、半雙工與全雙工三種模式。真實人類通話天生是**全雙工**的：雙方聲音持續重疊，穿插即時附和（「嗯」「好的」）、思考停頓與中途修正。

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/example_1.png' | relative_url }}" alt="單工單向廣播">
    <img src="{{ '/images/blog/duplex/example_2.png' | relative_url }}" alt="半雙工對講機輪流發言">
    <img src="{{ '/images/blog/duplex/example_3.png' | relative_url }}" alt="全雙工同時聽與說">
  </div>
  <figcaption><strong>圖 1：</strong>單工（單向播報）、半雙工（嚴格輪流）與全雙工（同時聽與說）。自然通話中，回饋語、狀態切換與打斷持續交織於雙通道重疊語音流上。</figcaption>
</figure>

在真實電話客服場景中，傳統半雙工架構面臨兩大瓶頸：
- **VAD 靜音門檻的兩難：** 靜音門檻設短（如 500ms），用戶稍作停頓就會被誤判說完而遭搶話；設長（如 1.5–3 秒），每輪對話都顯得遲鈍。
- **雜訊下的打斷失靈：** 單靠音量能量或 ASR 字數的啟發式打斷，無法區分用戶真要插話（「等等，地址改一下」）、禮貌附和（「嗯嗯」），或是背景電視聲。

---

## 二、思考與方案：三元多模態子任務 + 半監督融合建模

與其在固定 VAD 計時器上修補，Duplex Conversation 在串流語音與 ASR 文本上建立**三個緊密協同的多模態子任務**：

1. **用戶狀態偵測（User State Detection）：** 在 800ms VAD 靜音節點判斷用戶處於*輪次結束（Turn-Switch）*、*繼續說話（Turn-Keep）*或*猶豫停頓（Hesitation）*。
2. **回饋語選擇（Backchannel Selection）：** 透過多標籤軟標籤分類，在 200ms 短停頓（IPU）或用戶猶豫時選出自然恰當的回應（「嗯」「好的」「您慢慢看」）。
3. **打斷偵測（Barge-in Detection）：** 當系統播報期間出現重疊語音時，綜合判斷是否為有效語意打斷，決定立刻停播或忽略背景雜訊。

點擊下方狀態查看系統於 200ms / 800ms / 3000ms 時間節點的決策邏輯：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動式輪次狀態機</div>
      <div class="widget-title">200ms IPU、800ms VAD 與 3000ms 逾時節點決策流</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">輪次結束</button>
      <button class="w-btn" type="button" data-w-tab="keep">繼續說話</button>
      <button class="w-btn" type="button" data-w-tab="hesitation">猶豫停頓</button>
      <button class="w-btn" type="button" data-w-tab="bargein">語意打斷</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>多模態觀測訊號</h4><p>語調自然下沉且文本語意已完整（例如：「幫我查一下退款進度」）。</p></div>
      <div class="w-box"><h4>系統動作</h4><p><strong>200ms IPU：</strong>先給出輕量回饋語（「好的」）。<br><strong>800ms VAD：</strong>立即判定 End-of-Turn，觸發主對話引擎，避免苦等 3 秒逾時。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>多模態觀測訊號</h4><p>語調未落或句法未完結（例如：「我昨天買了一件衣服，但是……」）。</p></div>
      <div class="w-box"><h4>系統動作</h4><p><strong>200ms &amp; 800ms：</strong>保持靜默傾聽、絕不搶話。<br><strong>800–3000ms：</strong>持續拼接後續 ASR 辨識片段，直到語句結束或 3 秒逾時。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitation">
    <div class="w-grid-2">
      <div class="w-box"><h4>多模態觀測訊號</h4><p>出現拖音、語氣詞或查詢資訊線索（例如：「稍等，我翻一下物流單號……」）。</p></div>
      <div class="w-box"><h4>系統動作</h4><p><strong>800ms VAD：</strong>主動輸出安撫型回饋語（「好的您慢慢找」），同時保留話語權並持續拼接後續語音。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>多模態觀測訊號</h4><p>機器人播報期間偵測到用戶語音，模型融合聲學韻律、ASR 文本、對話上下文與打斷時序特徵。</p></div>
      <div class="w-box"><h4>系統動作</h4><p><strong>真實打斷：</strong>立即清空 TTS 播報緩衝並回應新需求。<br><strong>雜訊 / 附和：</strong>攔截誤打斷，維持當前回覆流暢播完。</p></div>
    </div>
  </div>
</div>

<figure class="blog-figure">
  <div style="display:flex;flex-direction:column;gap:10px;">
    <img src="{{ '/images/blog/duplex/ability_2.png' | relative_url }}" alt="傾聽中的即時回饋語">
    <img src="{{ '/images/blog/duplex/ability_4.png' | relative_url }}" alt="猶豫停頓時的耐心引導">
    <img src="{{ '/images/blog/duplex/ability_6.png' | relative_url }}" alt="抗背景雜訊的語意打斷">
  </div>
  <figcaption><strong>圖 2：</strong>Duplex Conversation 在真實通話中支撐的三類典型互動體驗：邊聽邊回應、猶豫時不搶話與抗噪語意打斷。</figcaption>
</figure>

### 多模態融合、Mixup 資料增強與半監督學習

真實電話錄音信道雜訊高且人工標註昂貴。我們的建模架構結合三項關鍵設計（圖 3）：

- **輕量多模態融合：** 聯合編碼原始聲學特徵、串流 ASR 文本與上輪系統回覆（打斷偵測額外引入打斷時刻特徵），線上單次推論耗時控制在 **10ms** 以內。
- **多模態資料增強（MDA）：** 於成對的聲學與文本特徵表示上執行 Mixup，強化雜訊環境下的泛化穩健度。
- **半監督學習（SSL）：** 充分運用線上大量無標註通話資料，以高信心偽標籤迭代訓練，顯著拉高用戶狀態與打斷偵測 F1。

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="規則打斷在真實電話中的誤觸發歸因">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="多模態融合 + Mixup 資料增強 + 半監督學習架構">
  </div>
  <figcaption><strong>圖 3：</strong>左：真實通話中規則式打斷的誤差分佈，背景雜訊與非打斷附和構成主要誤觸發來源。右：融合聲學與文本編碼器的多模態半監督架構。</figcaption>
</figure>

---

## 三、實驗與落地成果：離線躍升與線上 50% 延遲下降

在全部三個子任務中，聲學與文本雙模態融合皆大幅領先單模態；疊加對話上下文、多模態資料增強（MDA）與半監督學習（SSL）後效果持續提升：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">用戶狀態偵測、打斷偵測與回饋語選擇消融進展</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="usd">用戶狀態 (F1 / Acc)</button>
      <button class="w-btn" type="button" data-w-tab="bi">打斷偵測 (F1)</button>
      <button class="w-btn" type="button" data-w-tab="bc">回饋語選擇 (正確率)</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="usd">
    <div class="bar-row"><div class="bar-meta"><span><strong>完整模型（聲學 + 文本 + 上下文 + MDA + SSL）</strong> — Acc 91.05%</span><strong>85.08 F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲學 + 文本 + SSL — Acc 88.77%</span><strong>82.73 F1</strong></div><div class="bar-track"><div class="bar-val" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲學 + 文本 + MDA — Acc 88.32%</span><strong>79.92 F1</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲學 + 文本融合 — Acc 86.47%</span><strong>77.06 F1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:74%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>僅文本編碼器 — Acc 76.39%</span><strong>62.31 F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:45%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>僅聲學編碼器 — Acc 79.47%</span><strong>58.14 F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:38%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="bi">
    <div class="bar-row"><div class="bar-meta"><span><strong>完整模型（+ 時序 + 上下文 + MDA + SSL）</strong> — P 91.27 / R 86.21</span><strong>88.67 F1</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲學 + 文本 + SSL — P 89.26 / R 83.20</span><strong>86.12 F1</strong></div><div class="bar-track"><div class="bar-val" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲學 + 文本 + MDA — P 89.91 / R 78.70</span><strong>83.93 F1</strong></div><div class="bar-track"><div class="bar-val" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲學 + 文本 + 上下文 — P 89.95 / R 76.60</span><strong>82.74 F1</strong></div><div class="bar-track"><div class="bar-val" style="width:81%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>聲學 + 文本融合 — P 89.38 / R 70.01</span><strong>78.52 F1</strong></div><div class="bar-track"><div class="bar-val sage" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>僅聲學 / 僅文本</span><strong>76.32 / 47.73 F1</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="bc">
    <div class="bar-row"><div class="bar-meta"><span><strong>多標籤 + 軟標籤</strong> — Hamming Loss 10.53（越低越好）</span><strong>91.2%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>多標籤分類 — Hamming Loss 11.04</span><strong>90.1%</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>單標籤分類 — Hamming Loss 21.94</span><strong>84.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>加權隨機基線 — Hamming Loss 23.74</span><strong>77.6%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:55%"></div></div></div>
  </div>
</div>

### 線上 A/B 延遲拆解（阿里智慧客服）

在真實生產環境中，以 200ms IPU 快速回饋迴路（10ms 模型推論 + 40ms 快取 TTS）取代 800ms 乾等，將用戶感知的端對端回應延遲整整砍半：

| 鏈路環節 | 傳統半雙工（無回饋語） | Duplex Conversation（全雙工回饋） |
| :--- | :---: | :---: |
| 音訊串流連線與上傳至 ASR | 100 ms | 100 ms |
| ASR 串流辨識耗時 | 150 ms | 150 ms |
| 靜音等待門檻（VAD vs IPU） | 800 ms | **200 ms** |
| VAD 觸發延遲 | 100 ms | 100 ms |
| 主對話引擎 vs Duplex 模型 | 50 ms | **10 ms** |
| TTS 合成（常規 vs 快取回饋語） | 100 ms | **40 ms** |
| 音訊串流回傳與播放 | 100 ms | 100 ms |
| **用戶感知總延遲** | **1,400 ms** | **700 ms（−50%）** |

---

## 四、核心啟發與工程經驗（Takeaways）

把全雙工對話系統推上百萬級線上電話後，我們總結出四條至今依然適用的關鍵經驗：

1. **聲學與文本在輪次控制上高度互補，缺一不可。** 聲學韻律承載語調下降、喘息與猶豫，文本承載句法完整性；雙模態融合在用戶狀態偵測上較純文本提升近 +15 F1，較純聲學提升近 +19 F1。
2. **線上 ASR 延遲會帶來隱蔽的「訓練—推論對齊偏移」。** 離線資料中語音與文本完美對齊，而線上串流 ASR 天生滯後原始音訊 100–250ms；必須在訓練與服務階段顯式處理時間視窗對齊。
3. **全雙工既是模型問題，也是串流中介軟體問題。** 10ms 級別的輕模型必須搭配音訊串流調度、TTS 毫秒級打斷清空與 ASR 片段拼接，才能真正兌現低延遲。
4. **核心互動原語的生命力遠超單一模型架構。** 即使語音互動已從級聯管線演進到端對端全雙工語音大模型，我們在 2022 年形式化的三項原語——*用戶狀態判斷*、*即時回饋語*與*抗噪語意打斷*——依然是決定語音代理人是否自然的關鍵。

完整實驗與工程細節請參閱[論文原文（arXiv:2205.15060）](https://arxiv.org/abs/2205.15060)或 [ACM KDD 2022 論文集](https://doi.org/10.1145/3534678.3539095)。
