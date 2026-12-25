---
layout: post
title: "從三元輪次控制到端到端全雙工語音大模型：全雙工口語對話四年演進脈絡（2022–2026）"
seo_title: "全雙工口語對話演進綜述（2022–2026）：從 Duplex Conversation (KDD 2022) 到 Moshi 與 OpenOmni"
subtitle: "回顧全雙工語音互動四年演進：2022 年工業界提出的用戶狀態偵測、回饋語與語義打斷三元範式，如何銜接語音文本預訓練（SPECTRA / SpokenWOZ）並與 2024–2026 原生全雙工語音大模型殊途同歸。"
date: 2026-12-25 08:00:00 +0800
permalink: /blog/full-duplex-spoken-dialogue-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "技術演進綜述"
honor: "2022–2026 脈絡"
read_time: "約 7 分鐘閱讀"
math: false
cover: /images/blog/duplex/cover.jpg
cover_alt: "全雙工雙向語音波形概念插畫"
description: "系統回顧全雙工口語對話（Full-Duplex Spoken Dialogue）2022–2026 四年演進：從 KDD 2022 Duplex Conversation 確立的三元輪次控制（線上延遲降低 50%），經 SPECTRA、SpokenWOZ 銜接 Moshi、Freeze-Omni、OpenOmni 與 2026 雙系統語音代理人。"
keywords: ["全雙工語音對話", "Full-Duplex Spoken Dialogue", "Duplex Conversation", "KDD 2022", "輪次偵測", "語義打斷", "SpokenWOZ", "SPECTRA", "OpenOmni", "Moshi", "林廷恩"]
tags: ["全雙工對話", "語音大模型", "輪次控制", "KDD 2022", "技術綜述"]
paper_title: "Duplex Conversation: Towards Human-like Interaction in Spoken Dialogue Systems"
paper_url: "https://arxiv.org/abs/2205.15060"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/full-duplex-spoken-dialogue/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/full-duplex-spoken-dialogue-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/full-duplex-spoken-dialogue/"
  - lang: "zh-Hans"
    url: "/blog/full-duplex-spoken-dialogue-zh/"
  - lang: "zh-Hant"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
  - lang: "x-default"
    url: "/blog/full-duplex-spoken-dialogue/"
faqs:
  - q: "什麼是全雙工口語對話系統（Full-Duplex Spoken Dialogue）？"
    a: "源自通訊工程的全雙工概念，讓人機雙方得以同時傾聽與發話，支援流暢輪次切換、即時回饋語（如「嗯嗯」）、猶豫停頓容忍與抗噪語義打斷。"
  - q: "工業界最早大規模落地的全雙工對話代表作是哪一篇？"
    a: "Duplex Conversation（Lin et al., ACM SIGKDD 2022, arXiv:2205.15060）早於 GPT-4o Voice 與 Moshi 兩年，將全雙工拆解為用戶狀態偵測、回饋語選擇與打斷偵測三大子任務，線上 A/B 實測將回應延遲降低 50%。"
  - q: "在 2026 端到端語音大模型時代，顯式輪次控制為何再度受到重視？"
    a: "純端到端模型易受環境雜訊誤打斷且受限於稀缺全雙工語料；2026 年的可插拔多模態輪次偵測與大小腦雙系統架構，正將顯式狀態控制與端到端語音合成合而為一。"
bibtex: |
  @inproceedings{lin2022duplex,
    title={Duplex Conversation: Towards Human-like Interaction in Spoken Dialogue Systems},
    author={Lin, Ting-En and Wu, Yuchuan and Huang, Fei and Si, Luo and Sun, Jian and Li, Yongbin},
    booktitle={Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining (KDD)},
    pages={3299--3308},
    year={2022},
    doi={10.1145/3534678.3539209},
    url={https://arxiv.org/abs/2205.15060}
  }
related_links:
  - title: "HarnessRL（ICLR 2027）—— 開放式強化學習動態協同訓練框架"
    url: "/blog/harnessrl-zh-tw/"
    note: "團隊近期於開放式強化學習領域的代表作。"
  - title: "P-GenRM（ICLR 2026 Oral, Top 1%）—— 個人化生成式獎勵模型"
    url: "/blog/p-genrm-zh-tw/"
    note: "動態畫像評估鏈與雙粒度測試時用戶擴展。"
---

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">2022.05</div>
    <div class="kpi-label">Duplex Conversation（KDD 2022）於語音大模型前兩年形式化全雙工三元架構</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">-50% 延遲</div>
    <div class="kpi-label">阿里智慧客服線上 A/B 實測，平均回應延遲直接減半</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">三大原語</div>
    <div class="kpi-label">用戶狀態偵測、回饋語與語義打斷，至今仍是 2026 語音代理人核心</div>
  </div>
</div>

隨著 2024–2026 年 GPT-4o Voice、Moshi、Freeze-Omni、Qwen-Omni、Seeduplex 與 GPT-Live 相繼問世，全雙工語音互動迅速成為多模態 AI 的焦點。回望 **2022 年 5 月**我們於 [Duplex Conversation (KDD 2022)](https://arxiv.org/abs/2205.15060) 提出的工業界全雙工架構，底層模型雖從級聯模組演進至原生全模態大模型，但支撐自然對話的三個核心原語始終一脈相承。

<figure class="blog-figure">
  <img src="{{ '/images/blog/duplex/duplex_evolution.gif' | relative_url }}" alt="2022-2026 全雙工口語對話三階段動態演進圖">
  <figcaption><strong>演進總覽（GIF）：</strong>從 2022 模組化三元全雙工控制，經 2023 語音文本對齊預訓練與真實基準，邁向 2024–2026 原生全模態與雙系統全雙工語音代理人。</figcaption>
</figure>

---

## 一、單工、半雙工與全雙工波形對照

<figure class="blog-figure">
  <div class="figure-triple">
    <div><img src="{{ '/images/blog/duplex/example_1.png' | relative_url }}" alt="單工通訊波形"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(a) 單工：</strong>單向播報。</p></div>
    <div><img src="{{ '/images/blog/duplex/example_2.png' | relative_url }}" alt="半雙工通訊波形"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(b) 半雙工：</strong>輪流發話、靜默等待。</p></div>
    <div><img src="{{ '/images/blog/duplex/example_3.png' | relative_url }}" alt="全雙工雙聲道即時互動波形"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(c) 全雙工：</strong>同步傾聽、回饋與打斷。</p></div>
  </div>
  <figcaption><strong>圖 1（Lin et al., KDD 2022）：</strong>全雙工對話要求系統在重疊音訊流中同步處理用戶狀態、回饋語與語義打斷。</figcaption>
</figure>

---

## 二、2022 三元子任務互動狀態機

點擊下方按鈕觀察 800ms VAD 靜音節點上的四類即時決策：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">互動式輪次狀態機</div>
      <div class="widget-title">800ms 停頓節點上的四類全雙工即時決策</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">輪次切換</button>
      <button class="w-btn" type="button" data-w-tab="keep">繼續傾聽</button>
      <button class="w-btn" type="button" data-w-tab="hesitate">猶豫回饋</button>
      <button class="w-btn" type="button" data-w-tab="bargein">語義打斷</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch"><div class="w-grid-2"><div class="w-box"><h4>聲學 + 語義訊號</h4><p>語調收尾且語義完整，判定用戶已表達完畢。</p></div><div class="w-box"><h4>系統動作</h4><p><strong>立即結束輪次並回覆</strong>，免除 3000ms 靜默等待，線上延遲降低 <strong>50%</strong>。</p></div></div></div>
  <div class="w-panel" data-w-panel="keep"><div class="w-grid-2"><div class="w-box"><h4>聲學 + 語義訊號</h4><p>句法未完且聲調未降，用戶僅在思考或查閱資料。</p></div><div class="w-box"><h4>系統動作</h4><p><strong>靜默保留發話權</strong>並拼接後續語句，避免過早搶話。</p></div></div></div>
  <div class="w-panel" data-w-panel="hesitate"><div class="w-grid-2"><div class="w-box"><h4>聲學 + 語義訊號</h4><p>出現明顯猶豫停頓，需要確認對方仍在聆聽。</p></div><div class="w-box"><h4>系統動作</h4><p><strong>Backchannel Selection：</strong>插入輕量回饋語（「嗯嗯」），引導用戶自然說完。</p></div></div></div>
  <div class="w-panel" data-w-panel="bargein"><div class="w-grid-2"><div class="w-box"><h4>播報期間訊號</h4><p>單靠音量與時長規則極易被雜訊或禮貌附和誤觸。</p></div><div class="w-box"><h4>系統動作</h4><p><strong>多模態語義打斷偵測：</strong>精準停播真實插話並過濾環境雜訊。</p></div></div></div>
</div>

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="純規則打斷誤報分析">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="半監督多模態資料增強融合模型">
  </div>
  <figcaption><strong>圖 2：</strong>以多模態 Mixup 資料增強搭配無標註線上語音半監督訓練，顯著降低電話雜訊下的誤打斷率。</figcaption>
</figure>

---

## 三、四年架構總覽（2022–2026）

<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>階段</th>
      <th>代表工作</th>
      <th>輪次與打斷機制</th>
      <th>特點與權衡</th>
    </tr>
  </thead>
  <tbody>
    <tr class="highlight-row"><td><strong>2022 · 模組化工業全雙工</strong></td><td><strong>Duplex Conversation (KDD'22)</strong></td><td>聲文融合三元分類器（狀態 + 回饋語 + 打斷）</td><td>抗噪可控、線上延遲 -50%；仰賴級聯 ASR/TTS</td></tr>
    <tr><td><strong>2023 · 聲文預訓練與基準</strong></td><td><strong>SPECTRA (ACL'23)</strong> · <strong>SpokenWOZ (NeurIPS'23)</strong></td><td>顯式時序跨模態對齊 + 249 小時真實口語基準</td><td>保留副語言韻律並建立真實口語評測標準</td></tr>
    <tr><td><strong>2024–2025 · 原生全模態</strong></td><td>Moshi · Freeze-Omni · <strong>OpenOmni (NeurIPS'25)</strong> · <strong>OmniCharacter (ACL'25)</strong></td><td>雙聲道 Token 流隱式輪次建模與情感語音合成</td><td>極低延遲與豐富情感；全雙工訓練語料稀缺</td></tr>
    <tr><td><strong>2026 · 雙系統與可插拔全雙工</strong></td><td>Easy Turn (ICASSP'26) · Seeduplex · PersonaPlex · GPT-Live</td><td>快速聲文輪次控制器 + 深度推論／全模態基座</td><td>融合顯式輪次穩定度與原生語音流暢度</td></tr>
  </tbody>
</table>
</div>

雖然我近期的研究重心已轉向**開放式強化學習與生成式獎勵建模**（[P-GenRM](/blog/p-genrm-zh-tw/)、[HarnessRL](/blog/harnessrl-zh-tw/)），但 2022 年建立的三元輪次原語至今仍在新一代全雙工語音代理人中持續發揮作用。
