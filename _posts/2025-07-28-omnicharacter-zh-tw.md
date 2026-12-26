---
layout: post
featured: false
category_key: speech
category_label: "語音與多模態"
title: "OmniCharacter：面向沉浸式角色扮演的語音-語言協同互動模型"
seo_title: "OmniCharacter（ACL 2025）：289ms 低延遲沉浸式語音-語言角色扮演代理人"
subtitle: "純文字角色扮演代理人只能模仿角色「說什麼」，卻抹去他們「怎麼說」。OmniCharacter 將語音-語言協同理解、角色語音解碼器與 10K 多輪語料 OmniCharacter-10K 結合，於 289ms 延遲下呈現性格與聲線高度統一的沉浸式互動。"
card_summary: "結合語音-語言協同大模型、角色語音解碼器與 OmniCharacter-10K（20 角色、10,072 段多輪對話、375 小時音訊），CharacterEval 達 3.221 且語音回應低至 289ms。"
date: 2025-07-28 08:50:00 +0800
permalink: /blog/omnicharacter-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "ACL 2025"
read_time: "約 6 分鐘"
math: true
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "兩具雕刻感戲劇面具展現悲喜神態，由交織的聲波波形與諧波弧線彼此相連"
description: "ACL 2025 論文 OmniCharacter 研究文章：面向沉浸式角色扮演的語音-語言協同模型、角色語音解碼器（SpeechLLM + OT-CFM + HiFi-GAN）以及 OmniCharacter-10K 資料集。"
keywords: ["OmniCharacter", "角色扮演代理人", "語音語言模型", "角色聲線", "CharacterEval", "ACL 2025", "林廷恩"]
tags: ["角色扮演代理人", "語音語言模型", "Character AI", "ACL 2025"]
paper_title: "OmniCharacter: Towards Immersive Role-Playing Agents with Seamless Speech-Language Personality Interaction"
paper_url: "https://arxiv.org/abs/2505.20277"
hf_url: "https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/omnicharacter/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/omnicharacter/"
  - lang: "zh-Hans"
    url: "/blog/omnicharacter-zh/"
  - lang: "zh-Hant"
    url: "/blog/omnicharacter-zh-tw/"
  - lang: "x-default"
    url: "/blog/omnicharacter/"
faqs:
  - q: "為何純文字角色扮演代理人或通用語音大模型難以帶來真正的沉浸感？"
    a: "純文字角色扮演遺失了音色、停頓與情緒張力等副語言線索，而 LLaMA-Omni 等通用語音模型僅使用單一固定助手聲線，會直接破壞角色身分。"
  - q: "OmniCharacter 如何在避免重複語音 token 或語意漂移的情況下生成角色專屬語音？"
    a: "模型不讓 7B 主幹直接同時預測文字與語音 token，而是採解耦設計：先由 Qwen2.5-7B-Instruct 完成語音-語言協同理解，再經線性投影驅動輕量化 SpeechLLM（Qwen2.5-0.5B-Instruct）預測 16K 離散語音單元，最後結合角色說話人嵌入透過 OT-CFM 與 HiFi-GAN 合成波形。"
  - q: "OmniCharacter 的回應速度與語音沉浸感表現如何？"
    a: "OmniCharacter 的語音回應延遲低至 289ms，快於 GPT-4o（320ms）且支援 20 位特色角色聲線；於 OmniCharacter-10K 五位專家人工評估中，沉浸感達 8.52/10、情感表現達 6.23/10，遠勝 LLaMA-Omni（4.68 / 3.44）。"
  - q: "加入語音模態聯合訓練是否會拖累純文字角色扮演能力？"
    a: "恰恰相反，語音訓練帶來正向增益。在涵蓋未見角色的純文字基準 CharacterEval 上，OmniCharacter 綜合得分 3.221（人工評估 3.26），優於去除音訊的消融版本（3.206 / 3.11），並超越 GPT-4（3.006）、MiniMax（3.134）與 BC-NPC-Turbo（3.169）。"
bibtex: |
  @inproceedings{zhang2025omnicharacter,
    title={OmniCharacter: Towards Immersive Role-Playing Agents with Seamless Speech-Language Personality Interaction},
    author={Zhang, Haonan and Luo, Run and Liu, Xiong and Wu, Yuchuan and Lin, Ting-En and Zeng, Pengpeng and Qu, Qiang and Fang, Feiteng and Yang, Min and Gao, Lianli and Song, Jingkuan and Huang, Fei and Li, Yongbin},
    booktitle={Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (ACL)},
    year={2025},
    url={https://arxiv.org/abs/2505.20277}
  }
related_links:
  - title: "OpenOmni（NeurIPS 2025）"
    url: "/blog/openomni-zh-tw/"
    note: "為 OmniCharacter 提供語音-語言預訓練初始化的開源全模態底座。"
  - title: "Act-Adaptive Margin（ACL 2026 Oral）"
    url: "/blog/aam-zh-tw/"
    note: "面向多輪角色扮演主觀偏好歧義的動態獎勵邊界校準。"
  - title: "Duplex Conversation（KDD 2022）"
    url: "/blog/duplex-conversation-zh-tw/"
    note: "口語對話系統中的全雙工話輪切換、回饋語與打斷偵測。"
---

角色扮演代理人（RPA）早已能在文字對話框中維妙維肖地模仿人物口吻，但只要互動停留在無聲的文字裡，角色的生命力總會少了一半。面對同一句傾訴，鍾離會先沉穩停頓再低聲寬慰，雷電將軍則會以凌厲威嚴的語氣發號施令——括號裡的`(嚴肅)`或`(停頓)`僅能蒼白示意，真正能讓聽者身歷其境的，是**音色、語速、停頓與情緒起伏**。

在 **OmniCharacter**（ACL 2025）中，我們將角色扮演推進至**無縫語音-語言人格互動**階段：結合語音-語言協同大模型、專屬的**角色語音解碼器**，以及涵蓋 20 位角色、10,072 段多輪對話與 135K 語音回覆的 **OmniCharacter-10K** 資料集，OmniCharacter 以低至 **289ms** 的端到端回應延遲（快於 GPT-4o 的 `320ms`）同時維繫角色人設與獨特聲線，在文字與語音基準上全面領先既有方案。

---

## 讓聲線人設真正走進對話閉環

把純文字角色模型硬接外部 TTS 不只會疊加延遲、切斷上下文韻律，而 SpeechGPT、LLaMA-Omni 等通用語音大模型往往僅能發出千篇一律的通用聲線，瞬間破壞沉浸體驗。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/intro.png' | relative_url }}" alt="純文字角色扮演與 OmniCharacter 語音人設對比：呈現鍾離、萬葉與雷電將軍截然不同的聲線風格與情緒張力">
  <figcaption><strong>圖 1：</strong>（a）純文字 RPA 難以顯式傳達音色風格、停頓與情緒細節；（b）OmniCharacter 將聲線人設直接融入對話生成，於多元角色間自然切換語氣與情感。</figcaption>
</figure>

OmniCharacter 將多輪上下文重新定義為 $$U_n = [X_1, Y_1, \dots, X_n]$$，讓每一輪使用者輸入 $$X_i$$ 皆可自由切換**純語音**（$$X_i^{S}$$）、**純文字**（$$X_i^{T}$$）或**語音+文字**（$$X_i^{S+T}$$），並協同輸出語意一致的文字回覆（$$Y_n^{T}$$）與角色專屬語音（$$Y_n^{S}$$）。

---

## 語音-語言協同建模與角色語音解碼器

OmniCharacter 由 **OpenOmni** 初始化核心語音-語言權重，並將語意理解與聲學合成解耦為兩個協同模組，避免多工訓練彼此拉扯：

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/framework.png' | relative_url }}" alt="OmniCharacter 整體架構：語音-語言協同模型與包含 SpeechLLM 及 OT-CFM 的角色語音解碼器">
  <figcaption><strong>圖 2：</strong>OmniCharacter 架構總覽。下方由 Whisper-large-v3、幀下採樣配接器與 Qwen2.5-7B-Instruct 融合角色檔案、對話歷史與語音查詢；上方角色語音解碼器結合 0.5B SpeechLLM、條件注入 OT-CFM 與 HiFi-GAN 生成高保真角色語音。</figcaption>
</figure>

1. **語音-語言協同模型：** **Whisper-large-v3** 將第 $n$ 輪語音 $$X_n^{S}$$ 編碼為幀序列 $$M_n^{S}$$，語音配接器每 $k$ 幀串接降採樣為緊湊序列 $$Z_{n,i}^{S}$$，再經投影 $$\tau$$ 對齊至 **Qwen2.5-7B-Instruct** 嵌入空間：
   $$Z_{n,i}^{S} = M_{n, k \cdot i}^{S} \oplus M_{n, k \cdot i + 1}^{S} \oplus \dots \oplus M_{n, k \cdot i + k - 1}^{S}, \qquad E_n^{S} = \tau(Z_n^{S})$$
   再與角色檔案 $P$、對話脈絡 $$U_n$$ 及文字提問 $$X_n^{T}$$ 串接，透過自回歸語言損失 $$\mathcal{L}_{\text{language}}$$ 統一建模。
2. **角色脈絡引導的語音單元預測：** 若直接讓 7B 主幹同時預測文字 token $$O^{T}$$ 與語音 token $$O^{S}$$，訓練極不穩定，易引發重複語音與語意幻覺。OmniCharacter 將 LLM 隱藏表徵 $H$ 經線性層 $\phi$ 映射至輕量化 **SpeechLLM**（**Qwen2.5-0.5B-Instruct**），專職自回歸預測 GLM-4-Voice 的 16K 離散語音單元：
   $$O_m^{S} \sim \text{SpeechLLM}\!\left(O_m^{S} \mid O_{1:m-1}^{S}, \phi(H)\right)$$
3. **角色感知語音合成：** 透過**最佳傳輸條件流匹配（OT-CFM）**融合脈絡表徵 $H$、角色說話人嵌入 $v$ 與離散語音單元 $$O^{S}$$，自初始梅爾譜 $$p_0$$ 生成帶有角色音色與情緒的梅爾頻譜，再由 **HiFi-GAN** 聲碼器還原為連續波形 $$Y_n^{S}$$：
   $$Y_n^{S} = \text{HiFi-GAN}\!\left(\text{OT-CFM}(p_0 \mid H, v, O^{S})\right)$$

兩階段訓練（8 × A100，3 個 epoch）先以 $$\mathcal{L}_{\text{language}}$$ 微調配接器與 7B LLM，再僅訓練線性層與 0.5B SpeechLLM（$$\mathcal{L}_{\text{speech}}$$），並沿用 GLM-4-Voice 預訓練聲學合成權重。

---

## 建構 OmniCharacter-10K 角色語音資料集

為填補語音-語言角色扮演資料空缺，我們自《原神》精選 **20 位中英雙語角色**（10 位中文、10 位英文），建構涵蓋 **10,072 段多輪對話**（訓練 `9,672` / 測試 `400`，平均 `15` 輪，逾 `80%` 對話超過 10 輪）、**135K 條語音回覆**、總計 **375.14 小時**音訊（訓練 `360.3h` + 測試 `14.84h`）的 **OmniCharacter-10K** 資料集。

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/data.png' | relative_url }}" alt="OmniCharacter-10K 四步資料建構流程與資料集統計特性">
  <figcaption><strong>圖 3：</strong>OmniCharacter-10K 建構流程：（1）LLM 擴充並人工審核的角色檔案，（2）雙模型角色扮演動態多輪對話生成，（3）以 40K 配音種子訓練的多說話人 VITS 與使用者端 CosyVoice 語音合成，（4）文字與聲學雙重品管。</figcaption>
</figure>

每筆樣本都經過嚴格篩選：文字端僅保留逾 3 輪的規範 `ABAB` 對話，並清除「我是一個樂於助人的 AI 助手」等出戲語句；語音端以 **Whisper-large-v3** 剔除 `WER > 10` 的樣本，並以 **WavLLM** 過濾與參考聲線餘弦相似度低於 `0.8` 的合成音訊。

---

## 角色扮演基準、專家語音評估與低延遲實測

我們在未見角色的文字基準（**CharacterEval**、**SocialBench**）、語音指令遵循（**OmniCharacter-10K** S2TIF / S2SIF）、五位專家聽感評分、通用語音辨識與端到端延遲上完整評估 OmniCharacter。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">實驗結果對比</div>
      <div class="widget-title">OmniCharacter 在角色扮演、語音指令遵循、專家聽感與回應延遲上的表現</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="ceval">CharacterEval（未見角色）</button>
      <button class="w-btn" type="button" data-w-tab="speechif">OmniCharacter-10K 語音遵循</button>
      <button class="w-btn" type="button" data-w-tab="human">專家語音評估（1–10 分）</button>
      <button class="w-btn" type="button" data-w-tab="social">SocialBench 與回應延遲</button>
    </div>
  </div>

  <div class="w-panel active" data-w-panel="ceval">
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter（7B）</strong> — 一致性 2.941 · 對話 3.516 · 吸引力 3.206 · 人工評估 <strong>3.26</strong></span><strong>3.221</strong></div><div class="bar-track"><div class="bar-val warm" style="width:97%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter（無音訊消融）— 一致性 2.928 · 對話 3.522 · 吸引力 3.168 · 人工 3.11</span><strong>3.206</strong></div><div class="bar-track"><div class="bar-val sage" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>BC-NPC-Turbo（閉源角色模型）— 一致性 2.764 · 對話 3.798 · 吸引力 2.946</span><strong>3.169</strong></div><div class="bar-track"><div class="bar-val" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-Instruct†（純文字微調）/ MiniMax — 3.138 / 3.134</span><strong>3.138 / 3.134</strong></div><div class="bar-track"><div class="bar-val muted" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>InternLM-20B / Baichuan2-13B — 3.123 / 3.116</span><strong>3.123 / 3.116</strong></div><div class="bar-track"><div class="bar-val muted" style="width:86%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>GPT-4 / Qwen2.5-7B-Instruct（原始底座，人工 2.99）</span><strong>3.006 / 2.804</strong></div><div class="bar-track"><div class="bar-val muted" style="width:74%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="speechif">
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter</strong> — S2TIF 內容 <strong>3.89</strong> · 風格 <strong>4.18</strong>（GPT-4o 1–5 分）</span><strong>4.04 S2TIF 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:95%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>OmniCharacter</strong> — S2SIF 內容 <strong>2.64</strong> · 風格 <strong>2.55</strong>（GPT-4o 1–5 分）</span><strong>2.60 S2SIF 均分</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni — S2TIF 內容 2.46 · 風格 2.71 · S2SIF 2.26 / 2.38</span><strong>2.59 / 2.32</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT — S2TIF 內容 1.25 · 風格 1.28 · S2SIF 1.79 / 1.85</span><strong>1.27 / 1.82</strong></div><div class="bar-track"><div class="bar-val muted" style="width:36%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="human">
    <div class="bar-row"><div class="bar-meta"><span><strong>沉浸感（Immersion）</strong> — OmniCharacter <strong>8.52</strong> vs LLaMA-Omni 4.68 vs SpeechGPT 3.64</span><strong>8.52 / 10 (+3.84)</strong></div><div class="bar-track"><div class="bar-val warm" style="width:94%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>流暢度與清晰度</strong> — OmniCharacter <strong>7.97 / 7.88</strong> vs LLaMA-Omni 6.88 / 6.69</span><strong>7.97 / 7.88</strong></div><div class="bar-track"><div class="bar-val sage" style="width:88%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>聲線一致性</strong> — OmniCharacter <strong>6.84</strong> vs LLaMA-Omni 4.27 vs SpeechGPT 3.86</span><strong>6.84 / 10 (+2.57)</strong></div><div class="bar-track"><div class="bar-val" style="width:78%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>情感表現力</strong> — OmniCharacter <strong>6.23</strong> vs LLaMA-Omni 3.44 vs SpeechGPT 3.75</span><strong>6.23 / 10 (+2.79)</strong></div><div class="bar-track"><div class="bar-val" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>語境得體度</strong> — OmniCharacter <strong>5.63</strong> vs LLaMA-Omni 4.78 vs SpeechGPT 4.23</span><strong>5.63 / 10 (+0.85)</strong></div><div class="bar-track"><div class="bar-val muted" style="width:64%"></div></div></div>
  </div>

  <div class="w-panel" data-w-panel="social">
    <div class="bar-row"><div class="bar-meta"><span><strong>SocialBench（7B 級）：OmniCharacter</strong> — 情境理解 <strong>58.03</strong> · 長程記憶 <strong>57.86</strong> · 風格 <strong>70.93</strong></span><strong>58.53 均分</strong></div><div class="bar-track"><div class="bar-val warm" style="width:92%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SocialBench：Qwen-7B-Chat / LLaMA-2-70B-Chat / Mistral-7B</span><strong>56.93 / 48.83 / 41.96</strong></div><div class="bar-track"><div class="bar-val muted" style="width:84%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span><strong>語音回應延遲：OmniCharacter</strong> — 支援 20 位角色專屬聲線（快於 GPT-4o）</span><strong>289 ms</strong></div><div class="bar-track"><div class="bar-val sage" style="width:72%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>語音回應延遲：GPT-4o / LLaMA-Omni（僅單一通用女聲）</span><strong>320 ms / 226 ms</strong></div><div class="bar-track"><div class="bar-val muted" style="width:80%"></div></div></div>
  </div>
</div>

---

## 音訊模態如何反哺角色理解與互動體驗

除了為角色賦予鮮活聲線，OmniCharacter 的實證結果也帶來三點面向多模態互動代理人的關鍵觀察：

- **語音協同訓練能反哺純文字角色扮演表現。** 在測試角色完全未見過的 CharacterEval 上，完整版 OmniCharacter（自動評估 `3.221` / 人工 `3.26`）穩定勝過無音訊消融版（`3.206` / `3.11`），並以 7B 規模超越 `InternLM-20B`（`3.123`）與 `GPT-4`（`3.006`）。
- **解耦式 SpeechLLM 預測兼顧語意與通用語音效能。** 將 `0.5B` SpeechLLM 掛載於 `7B` 語意隱藏狀態之上，既避免重複語音單元幻覺，亦於 LibriSpeech test-other 維持 `4.23` WER（略優於 `Whisper-large-v3` 的 `4.53` 與 `Qwen2-Audio` 的 `4.50`）。
- **個人化角色音色無須犧牲即時互動速度。** 高區辨度角色說話人嵌入結合 OT-CFM + HiFi-GAN，於 20 位角色間取得 `8.52/10` 的專家沉浸感評分，並以 `289ms` 回應速度跑在 `GPT-4o`（`320ms`）前面。

歡迎閱讀 ACL 2025 完整論文 [arXiv:2505.20277](https://arxiv.org/abs/2505.20277)，或至 [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter) 探索 **OmniCharacter-10K** 資料集。
