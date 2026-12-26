---
layout: post
featured: false
category_key: editing
category_label: "演化與編輯"
title: "MMEvol：以多模態指令演化突破視覺語言模型的資料品質瓶頸"
seo_title: "MMEvol（ACL 2025 Findings）：面向多模態大模型的迭代式視覺指令演化與淘汰"
subtitle: "視覺語言模型的架構微調邊際收益日漸遞減，而常規圖文指令資料卻普遍形式單一、推理淺層、偏重前景主物體。MMEvol 自 SEED-163K 出發，沿細粒度感知、認知推理鏈與互動多樣性三路協同演化並嚴格淘汰幻覺樣本，在 13 項基準上帶來 +3.1 至 +4.0 分躍升。"
card_summary: "三輪結構化多模態指令演化（細粒度感知、視覺推理鏈、互動多樣性）結合指令淘汰機制，僅憑 1.6M 指令資料即在 13 項基準將開源 MLLM 推升至 62.4。"
date: 2025-07-24 08:50:00 +0800
permalink: /blog/mmevol-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2025 Findings"
read_time: "約 6 分鐘"
math: false
cover: /images/blog/mmevol/cover.jpg
cover_alt: "費波那契鸚鵡螺螺旋從植物透鏡般的視覺晶格逐步演化為精密多面體推理結構"
description: "ACL 2025 Findings 論文 MMEvol 研究文章：融合細粒度感知演化、認知推理演化、互動演化與指令淘汰的多模態 Evol-Instruct 框架，在 13 項視覺語言基準全面領先。"
keywords: ["MMEvol", "多模態大模型", "Evol-Instruct", "視覺指令微調", "視覺幻覺", "SEED-163K", "ACL 2025 Findings", "林廷恩"]
tags: ["多模態大模型", "Evol-Instruct", "自我演化", "ACL 2025 Findings"]
paper_title: "MMEvol: Empowering Multimodal Large Language Models with Evol-Instruct"
paper_url: "https://arxiv.org/abs/2409.05840"
hf_url: "https://huggingface.co/datasets/Tongyi-ConvAI/MMEvol"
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
  - q: "為何不能把純文字 Evol-Instruct 直接套用到圖文指令資料上？"
    a: "視覺指令必須嚴格受限於影像真實內容。無約束的文字式改寫極易脫離圖像、陷入淺層複述，甚至憑空捏造不存在的物件，反而擴大模型的視覺幻覺。"
  - q: "MMEvol 的三條演化方向與指令淘汰機制分別扮演什麼角色？"
    a: "每輪演化依均衡比例於細粒度感知演化（挖掘被忽略的長尾小物件）、認知推理演化（拉長多步視覺操作鏈）與互動演化（拓展非預定義任務格式）間選取，再透過指令淘汰剔除計數錯誤與幻覺分支。"
  - q: "指令淘汰（Instruction Elimination）對抑制幻覺有多關鍵？"
    a: "在 6K 規模七基準消融中，疊加三條演化路徑但關閉淘汰時，平均分雖由 44.0 升至 47.6（+3.8），POPE 抗幻覺得分卻滑落 1.2 分（84.8→83.6）；啟用淘汰後 POPE 反升至 86.5（+1.7），均分進一步達 48.7（+4.7）。"
  - q: "以 MMEvol 訓練的模型與更龐大資料集的開源 MLLM 相比表現如何？"
    a: "在標準 LLaVA-NeXT 架構下僅使用 0.6M 預訓練與 1.6M 指令微調資料，MMEvol-8B 於 13 項基準均分達 60.0（較種子基線 56.9 提升 +3.1，勝過 7M 資料的 Cambrian-1-8B 57.1 與 570M 預訓練的 MiniCPM-V2.5-8B 59.6），MMEvol-Qwen2-7B 更達 62.4（+4.0）。"
bibtex: |
  @inproceedings{luo2025mmevol,
    title={MMEvol: Empowering Multimodal Large Language Models with Evol-Instruct},
    author={Luo, Run and Zhang, Haonan and Chen, Longze and Lin, Ting-En and Liu, Xiong and Wu, Yuchuan and Yang, Min and Wang, Minzheng and Zeng, Pengpeng and Gao, Lianli and Shen, Heng Tao and Li, Yunshui and Xia, Xiaobo and Huang, Fei and Song, Jingkuan and Li, Yongbin},
    booktitle={Findings of the Association for Computational Linguistics: ACL 2025},
    year={2025},
    url={https://arxiv.org/abs/2409.05840}
  }
related_links:
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh-tw/"
    note: "直接採用 MMEvol 演化語料完成高效圖文指令微調的全模態大模型。"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh-tw/"
    note: "面向跨領域順序多工模型編輯的知識衝突化解方法。"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh-tw/"
    note: "面向開放式強化學習的任務採樣、引導與評分標準協同演化。"
---

當多模態大語言模型（MLLM）逐步收斂至「視覺編碼器 + 投影層 + LLM」的經典架構後，單純修改模型結構的效益愈發有限，真正的瓶頸轉移到**圖文指令資料品質**。既有視覺指令語料普遍受困於三項短板：**指令形式單一**（受制於固定問答模板）、**推理鏈淺層**（缺乏多步視覺操作脈絡）、**對齊粒度粗糙**（聚焦前景顯眼目標，忽略長尾小物件而誘發幻覺）。

文字領域的 `Evol-Instruct` 曾大幅推升 LLM 能力，但直接照搬到圖文資料往往適得其反——不受影像約束的多輪改寫很快會滋生「看圖編故事」的幻覺。在 **MMEvol**（ACL 2025 Findings）中，我們自精選的 **SEED-163K** 出發，提出一套視覺約束下的**三路迭代演化 + 嚴格指令淘汰**典範，於 13 項視覺語言基準僅憑 `1.6M` 精煉指令資料即取得 **+3.1**（Llama3-8B）至 **+4.0**（Qwen2-7B）的平均躍升。

---

## 視覺約束下的三路演化與幻覺淘汰

MMEvol 從 LLaVA-Instruct、ShareGPT4V 與 Cambrian-1 科學圖表資料中整理出 163K 唯一影像種子集 **SEED-163K**，並為每筆樣本顯式標準化四個結構欄位：**視覺物件域**（錨定影像中真實物件以抑制幻覺）、**九類原子能力域**（5 項視覺中心能力：定位、指代、計算、OCR、存在判斷；4 項語言中心能力：關係描述、場景理解、行為預測、世界知識關聯）、**視覺操作鏈域**與**指令格式域**。

<figure class="blog-figure">
  <img src="{{ '/images/blog/mmevol/overview.png' | relative_url }}" alt="MMEvol 三輪演化與淘汰總覽：呈現認知推理演化、互動演化與細粒度感知演化分支，以及淘汰計數錯誤與幻覺樣本的過程">
  <figcaption><strong>圖 1：</strong>由單筆種子問答（「圖中有幾盞燈？」）出發的三輪 MMEvol 演化與淘汰。藍、橘、綠路徑分別開展複雜推理、視角轉換與細粒度細節，同時指令淘汰精準剪除第 1 輪數燈錯誤與第 2 輪憑空捏造的「一杯牛奶」幻覺。</figcaption>
</figure>

每輪演化以均衡的 `1/3` 機率隨機擇一執行三條正交演化路徑（消融證實均衡配比勝過任何偏置比例），接著立即執行**指令淘汰（I-Elim）**評估演化增益並剔除失敗樣本：

- **細粒度感知演化（FP-Evol）：** 主動挖掘影像裡被忽略的次要與長尾小物件，打破「只問前景大目標」的慣性，明顯拉平 200 類視覺物件的長尾分佈。

<figure class="blog-figure">
  <img src="{{ '/images/blog/mmevol/fpe.png' | relative_url }}" alt="細粒度感知演化提示與案例：由數前景九個人演化為辨識遠方三面旗幟的數量與顏色">
  <figcaption><strong>圖 2：</strong>細粒度感知演化將平淡的前景人數統計（「圖中有幾個人？」）轉化為聚焦遠景長尾目標的精細追問——精準辨識遠處三面藍、黃、紅旗幟。</figcaption>
</figure>

- **認知推理演化（CR-Evol）：** 透過組合多項視覺原子操作函式拉長推理步數，使淺層辨識升級為多跳視覺推論。

<figure class="blog-figure">
  <img src="{{ '/images/blog/mmevol/cre.png' | relative_url }}" alt="認知推理演化提示與案例：透過交叉比對兩塊招牌上的局部字元推論出被遮擋的店名">
  <figcaption><strong>圖 3：</strong>認知推理演化把單步招牌 OCR 改造成多步邏輯推理：藉由兩塊路牌上重複出現的「254」與殘缺詞「LORS」，逐步推斷豎牌上方模糊字樣應為「HAPPY HARRY'S」。</figcaption>
</figure>

- **互動演化（I-Evol）：** 跳脫制式問答框限，自動生成第一人稱視角描述、空間位置比較與創意推理等非預定義任務格式。

在 30K 抽樣診斷中，三輪演化使單筆指令平均增加 **+0.68 項原子能力**、視覺操作推理鏈平均延長 **+0.86 步**。五位專家對 30 組多場景樣本的人工覆核驗證了極高準確率：FP-Evol **89.3%**、I-Evol **88.7%**、CR-Evol **92.0%**，指令淘汰準確率更達 **94.5%**。

---

## 13 項視覺語言基準與核心消融實測

我們於標準 **LLaVA-NeXT** 架構（`CLIP-ViT-L` + 線性投影層，底座分別為 `Llama3-8B-Instruct` 與 `Qwen2-7B-Instruct`）採用 `0.6M` 預訓練（LLaVA-Pretrain-595K）與 `1.6M` 指令微調混合集，在 **13 項視覺語言基準**上與種子基線及更大資料規模的開源模型正面對決。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">MMEvol 在 13 項視覺語言基準與核心演化消融中的表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="avg13">13 項基準總均分</button>
      <button class="w-btn" type="button" data-w-tab="skills">推理與抗幻覺細項</button>
      <button class="w-btn" type="button" data-w-tab="ablate">演化與淘汰消融（6K）</button>
      <button class="w-btn" type="button" data-w-tab="method">方法與教師模型（3K）</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="avg13">
    <div class="bar-row"><div class="bar-meta"><span><strong>MMEvol-Qwen2-7B</strong>（0.6M PT / 1.6M IT）— 較種子基線（58.4）提升 +4.0</span><strong>62.4 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MMEvol-8B（Llama3）</strong>（0.6M PT / 1.6M IT）— 較種子基線（56.9）提升 +3.1</span><strong>60.0 均分</strong></div><div class="bar-track"><div class="bar-val sage" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MiniCPM-V2.5-8B（570M PT / 9.1M IT，權重開源）</span><strong>59.6 均分</strong></div><div class="bar-track"><div class="bar-val" style="width:91%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaVA-NeXT*-Qwen2-7B（種子基線，1.1M IT）</span><strong>58.4 均分</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Cambrian-1-13B / Cambrian-1-8B（2.5M PT / 7.0M IT）</span><strong>57.5 / 57.1 均分</strong></div><div class="bar-track"><div class="bar-val muted" style="width:85%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaVA-NeXT*-8B（種子）/ LLaVA-NeXT-8B / VILA-1.5-13B（50.5M PT）</span><strong>56.9 / 54.8 / 54.6</strong></div><div class="bar-track"><div class="bar-val muted" style="width:81%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="skills">
    <div class="bar-row"><div class="bar-meta"><span><strong>MMSInst（視覺推理）</strong> — MMEvol-Qwen2-7B <strong>41.8</strong> · MMEvol-8B <strong>32.3</strong> vs Cambrian-1-8B 28.3 · MiniCPM-V2.5 28.2</span><strong>41.8 / 32.3</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MIA（開放域指令遵循）</strong> — MMEvol-8B <strong>78.8</strong> · MMEvol-Qwen2-7B <strong>77.6</strong> vs MiniCPM-V2.5 76.3 · Cambrian-1-8B 68.7</span><strong>78.8 / 77.6</strong></div><div class="bar-track"><div class="bar-val sage" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>HallBench（抗幻覺）</strong> — MMEvol-Qwen2-7B <strong>64.1</strong> · MMEvol-8B <strong>62.3</strong> vs MiniCPM-V2.5 59.2 · Cambrian-1-8B 47.8</span><strong>64.1 / 62.3</strong></div><div class="bar-track"><div class="bar-val" style="width:90%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MME-Cognition 與 MathVista-M</strong> — MMEvol-Qwen2-7B <strong>55.8 / 52.4</strong> vs 種子 44.6 / 49.3 · Cambrian-1-8B 41.1 / 47.0</span><strong>55.8 / 52.4</strong></div><div class="bar-track"><div class="bar-val" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>POPE 與 BLINK</strong> — MMEvol-Qwen2-7B <strong>87.8 / 47.7</strong> vs 種子 86.4 / 44.7 · Cambrian-1-8B 86.4 / 44.9</span><strong>87.8 / 47.7</strong></div><div class="bar-track"><div class="bar-val muted" style="width:84%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="ablate">
    <div class="bar-row"><div class="bar-meta"><span><strong>完整 MMEvol（FP + I + CR + 淘汰）</strong> — POPE <strong>86.5 (+1.7)</strong> · RWQA <strong>55.3 (+11.8)</strong> · MMStar 40.3</span><strong>48.7 (+4.7)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>FP + I + CR（無指令淘汰）— RWQA 54.4 · MME-C 40.1 · <em>POPE 跌至 83.6 (-1.2)</em></span><strong>47.6 (+3.8)</strong></div><div class="bar-track"><div class="bar-val sage" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>僅 FP + I-Evol — MMStar 38.2 · RWQA 48.9 · POPE 83.8</span><strong>45.8 (+1.8)</strong></div><div class="bar-track"><div class="bar-val" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>僅 FP-Evol — MMStar 37.3 · RWQA 46.7 · POPE 85.0</span><strong>44.9 (+0.9)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:79%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>種子資料基線（6K）— MMStar 36.5 · RWQA 43.5 · POPE 84.8</span><strong>44.0</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="method">
    <div class="bar-row"><div class="bar-meta"><span><strong>MMEvol（Qwen2-VL-72B 教師，3K）</strong> — MMStar <strong>39.1</strong> · AI2D <strong>57.8</strong> · HallBench <strong>46.4</strong></span><strong>41.2 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:96%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>MMEvol（GPT-4o-mini，3K，1/3 : 1/3 : 1/3）</strong> — RWQA <strong>53.2</strong> · AI2D 55.1 · MMStar 37.9</span><strong>40.5 均分</strong></div><div class="bar-track"><div class="bar-val sage" style="width:93%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MMEvol 偏置比例（2/3 CR / 2/3 FP / 2/3 I）</span><strong>40.0 / 39.8 / 39.2</strong></div><div class="bar-track"><div class="bar-val muted" style="width:89%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>MIMIC-IT 基線（3K）— RWQA 34.5 · AI2D 47.6 · MMStar 32.1</span><strong>34.1 均分 (-6.4)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:68%"></div></div></div>
  </div>
</div>

---

## 高品質多模態資料演化的三條實務法則

MMEvol 的系統消融為合成視覺語言資料留下三條經得起複現的經驗：

- **只演化不淘汰，會以幻覺換取分數。** 三路演化雖讓 7 項基準均分大漲 `+3.8`，卻因混入失敗樣本讓 POPE 下滑 `-1.2`；補上 `指令淘汰` 後，POPE 反升 `+1.7`（`86.5`），總均分再推進 `+1.1`（`48.7`）。
- **多維均衡演化勝過單點強化。** 感知、推理與互動 `1/3 : 1/3 : 1/3` 均分採樣勝過所有偏置設定（`40.5` vs `39.2–40.0`），並於同為 3K 資料量下領先 `MIMIC-IT` 達 `+6.4` 分。
- **高密度演化語料能以小博大。** 僅憑 `0.6M` 預訓練與 `1.6M` 微調資料，`MMEvol-8B`（`60.0`）與 `MMEvol-Qwen2-7B`（`62.4`）即全面超越 `Cambrian-1`（`7.0M` IT）與 `MiniCPM-V2.5`（`570M` PT / `9.1M` IT）——同一批精煉資料也成為後續 **OpenOmni** 視覺指令微調的核心支柱。

歡迎閱讀 ACL 2025 Findings 完整論文 [arXiv:2409.05840](https://arxiv.org/abs/2409.05840)，或至 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/MMEvol) 下載演化資料集。
