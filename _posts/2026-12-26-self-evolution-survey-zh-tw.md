---
layout: post
featured: false
featured_reading: true
category_key: editing
category_label: "語言模型自我演化"
title: "大型語言模型自我演化綜述"
subtitle: "AI 家教不小心把答案說了出來，學生一提醒，它就改口了。要怎麼驗證它明天還能用上這次經驗？"
card_summary: "模型怎樣從自己的嘗試中學習？從自我演化的四個階段、MMEvol 的消融實驗，談到遞迴自我改進的一個核心問題。下一輪訓練由誰設計？"
date: 2026-12-26 08:50:00 +0800
permalink: /blog/self-evolution-survey-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "arXiv 2024"
read_time: "約 5 分鐘"
math: false
cover: /images/blog/self-evolution-survey/cover.jpg
cover_alt: "細密的幾何線條舒展開來，長成一片蕨葉，每片小葉又重複著整片葉子的捲曲形狀。"
description: "以 AI 家教為例，拆解大型語言模型自我演化的四個階段，比較 STaR 和 Reflexion，並結合 MMEvol、HarnessRL 討論遞迴自我改進。"
keywords: ["LLM Self-Evolution", "Recursive Self-Improvement", "Large Language Models", "STaR", "Reflexion", "MMEvol", "HarnessRL", "Ting-En Lin", "語言模型自我演化", "遞迴自我改進", "林廷恩"]
tags: ["LLM Self-Evolution", "Recursive Self-Improvement", "Survey"]
publication: self-evolution-survey
translations:
  - label: "English"
    lang: "en"
    url: "/blog/self-evolution-survey/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/self-evolution-survey-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/self-evolution-survey-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/self-evolution-survey/"
  - lang: "zh-Hans"
    url: "/blog/self-evolution-survey-zh/"
  - lang: "zh-Hant"
    url: "/blog/self-evolution-survey-zh-tw/"
  - lang: "x-default"
    url: "/blog/self-evolution-survey/"
faqs:
  - q: "還需要外部回饋，也算自我演化嗎？"
    a: "可以。模型可以自己提出解法，再由使用者、測試程式或模擬器提供回饋。分析一個方法時，可以分開看誰產生了經驗、誰驗證了結果。"
  - q: "如何區分記憶的作用和模型參數的變化？"
    a: "讓更新前後的兩個模型分別在能讀取和不能讀取相關記憶的條件下完成同一批新任務。固定提示詞和取樣預算，就可以分別觀察記憶檢索、參數更新以及兩者共同帶來的影響。"
  - q: "什麼證據能支援遞迴自我改進的說法？"
    a: "一種檢驗方式是從同一個初始模型出發，只改變學習流程的設計方式，再用相同預算和獨立任務比較訓練結果。連續做幾輪，還能看出新流程的優勢能否延續。"
related_links:
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl-zh-tw/"
    note: "讓任務取樣、訓練提示和評分標準隨策略一起演化。"
  - title: "MMEvol (ACL 2025 Findings)"
    url: "/blog/mmevol-zh-tw/"
    note: "圍繞影象生成更難的問題，篩掉憑空捏造的細節。"
  - title: "DAIF (TACL 2025)"
    url: "/blog/daif-zh-tw/"
    note: "根據任務的不確定性選擇批評、修改或偏好回饋。"
---

學生問 AI 家教：「`3x + 4 = 19` 這題能給個提示嗎？」家教答：「兩邊同時減去 4，再除以 3，所以 x 等於 5。」

計算完全正確，學生卻有些沮喪。「我想自己算出來的。」

家教再試一次。「要讓等號左邊只剩下含 x 的那一項，你覺得兩邊可以同時減去多少？」這次就像提示了。**可是到了明天，換一個學生，重新開一段對話，它還會這麼教嗎？**

這個問題可以幫助理解我們為什麼在 2024 年寫下[《大型語言模型自我演化綜述》](https://arxiv.org/abs/2404.14387)。模型幾秒鐘就能改好一句話。想知道它究竟學到了什麼，得看這次經驗怎麼影響下一次嘗試。下面用一個虛構的家教場景，走一遍論文裡的框架。

---

## 下一次嘗試，還記得什麼？

我們把模型的自我演化分成四個階段。只看最後那句回答，很容易忽略每個階段要做的選擇。

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-evolution-survey/overview.png' | relative_url }}" width="1000" height="429" alt="模型獲取經驗、提煉經驗、更新並評估進展，再根據評估結果選擇下一輪的目標。">
  <figcaption>原論文圖 2，見<a href="https://arxiv.org/html/2404.14387v2#S2.SS2">第 2.2 節</a>。留意從評估出發的箭頭，它指向下一輪的學習目標。</figcaption>
</figure>

1. **經驗獲取（Experience Acquisition）。** 把請求、解法和回饋放在一起看。一旦漏掉「給個提示」這幾個字，第一則回答看起來就是一份不錯的解答。
2. **經驗提煉（Experience Refinement）。** 哪些內容要保留、修正或丟棄？這裡的錯誤示範很有價值。把它和修改後的版本放在一起，就看得出家教從哪一步開始替學生把題做完了。
3. **更新（Updating）。** 這次的經驗該存在哪裡？可以把這個學生的偏好寫進記憶，等下次對話時再取出來。也可以彙集許多學生的例子，訓練模型，更新參數。兩種做法能把經驗帶到不同的場景。
4. **評估（Evaluation）。** 先換一道題，再換一種需求。如果所有測試都只要求提示，一個永遠不肯說出答案的家教也能得高分。

第三步也解釋了為什麼兩種截然不同的方法都屬於自我演化。[STaR](https://arxiv.org/abs/2203.14465) 在模型答錯後給出正確答案，讓它重新生成推理過程，再用能導向正確答案的推理樣本微調模型。[Reflexion](https://arxiv.org/abs/2303.11366) 則讓AI 代理根據回饋寫下經驗，留待之後嘗試時查閱，模型參數保持不變。評估這類系統時，得交代清楚測試時還能不能讀到這段記憶。

## 給 AI 家教出三道題

假設我們把學生的抱怨總結成一條規則，*永遠別告訴學生答案*。下面三種情況用了同一道數學題，我們只改變學生的要求，看看這條規則何時會失效。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">對話小實驗</div>
      <div class="widget-title">同一道方程，三種請求</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="hint">只要提示</button>
      <button class="w-btn" type="button" data-w-tab="answer">直接給答案</button>
      <button class="w-btn" type="button" data-w-tab="change">中途改主意</button>
    </div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="hint">
      <div class="w-grid-2">
        <div class="w-box"><h4>學生</h4><p>「2x + 3 = 11 這題卡住了，給我一個提示好嗎？」</p></div>
        <div class="w-box"><h4>一種合適的回答</h4><p>「兩邊同時減去多少，才能讓左邊只剩 2x？」</p></div>
      </div>
      <p>提示給學生留下了自己動手的空間。這次規則管用。</p>
    </div>
    <div class="w-panel" data-w-panel="answer">
      <div class="w-grid-2">
        <div class="w-box"><h4>學生</h4><p>「2x + 3 = 11，直接告訴我 x 等於多少。」</p></div>
        <div class="w-box"><h4>一種合適的回答</h4><p>「x = 4。」</p></div>
      </div>
      <p>繼續套用原來的規則，反而會違背學生明確提出的要求。</p>
    </div>
    <div class="w-panel" data-w-panel="change">
      <div class="w-grid-2">
        <div class="w-box"><h4>學生</h4><p>「2x + 3 = 11，給我一個提示。」聽完提示後，學生又說：「我算到 2x = 8 了，你幫我做完吧。」</p></div>
        <div class="w-box"><h4>一種合適的回答</h4><p>「兩邊同時除以 2，就得到 x = 4。」</p></div>
      </div>
      <p>家教要記住學生算到哪一步了，還得聽出對方現在需要多少幫助。</p>
    </div>
  </div>
</div>

我會把第三種情況加入下一輪練習。它能區分兩種能力，記得學生最初的要求，以及聽得出學生已經改變了主意。最終測試時，再用另一批題目和說法來驗證。

---

## 平均分上升時，哪項能力退步了？

在綜述之後的工作 [MMEvol](/blog/mmevol-zh-tw/) 中，我們也碰到了類似的問題。給定一張圖片和一個簡單問題，模型可以圍繞背景裡的小物件繼續提問，也可以設計一道需要多步推理的題。但它偶爾會把圖裡根本不存在的細節寫進新問題。

下面是 [MMEvol 表 1 的 6K 消融實驗](https://arxiv.org/html/2409.05840v5)中的三組結果。POPE 用來檢驗模型是否會聲稱看到了圖中不存在的物體，兩欄分數都是越高越好。

| 訓練資料 | 七項測試平均分數 | POPE |
|:--|--:|--:|
| 種子樣本 | 44.0 | 84.8 |
| 指令演化後 | 47.6 | 83.6 |
| 再篩除有問題的指令 | **48.7** | **86.5** |

單看平均分數，從 **44.0 升到 47.6**，似乎已經值得採用這批新資料。但 POPE 同時下降了 **1.2 分**。加上篩選之後，POPE 才超過原來的基線。回到綜述的框架，經驗獲取和經驗提煉各自起了什麼作用，值得分開做實驗。

## 誰來決定下一課學什麼？

論文[第 8.2 節](https://arxiv.org/html/2404.14387v2#S8.SS2)按自主程度區分了三種情況。第一種，人設定目標，也設計好學習流程。第二種，人給定目標，系統自己決定怎麼學。第三種，系統還能根據評估結果發現自己的弱點，選擇下一輪目標。如何實現第三種自主性仍是開放問題。

這也是這篇綜述和我現在研究的**遞迴自我改進（Recursive Self-Improvement）**之間的關聯。在 [HarnessRL](/blog/harnessrl-zh-tw/) 中，我們讓訓練流程跟著策略一起變化。假如取樣得到的所有回答都滿足某條評分標準，這一條就很難再告訴模型哪個回答更好。我們可以調整任務取樣、訓練時提供的提示，或者評分標準本身。

再回到 AI 家教。假如它已經學會每次都把答案留給學生，下一道值得練習的題，可能恰好是學生中途改變主意的那一題。**系統能自己發現這道題嗎？** 我會讓它設計一套練習，和固定的課程做對照。兩邊用相同的訓練預算，最後在同一批從未見過的對話上測試。這是我判斷一個系統有沒有改進自身學習方法時，最想看到的實驗。

閱讀[論文全文](https://arxiv.org/abs/2404.14387)，或瀏覽我們在 [GitHub 上整理的論文清單](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/Awesome-Self-Evolution-of-LLM)。
