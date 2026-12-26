---
layout: post
featured: false
category_key: editing
category_label: "語言模型自我演化"
title: "大模型自我演化，怎樣證明它真的學會了？"
seo_title: "大型語言模型自我演化綜述 · 模型怎樣從經驗中學習"
subtitle: "學生說「我只想要個提示」，AI 家教改口了。用四個步驟追蹤這次經驗，看看它能否影響明天的回答。"
card_summary: "學生說「我只想要個提示」，AI 家教改口了。用四個步驟追蹤這次經驗，看看它能否影響明天的回答。"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2026-12-26 08:50:00 +0800
permalink: /blog/self-evolution-survey-zh-tw/
lang: zh-Hant
lang_label: "繁體中文"
venue: "arXiv 2024"
read_time: "約 9 分鐘"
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
wechat: "https://mp.weixin.qq.com/s/7uR_sz6vonBzzjpMjTI4SQ"
---

學生問 AI 家教：「`3x + 4 = 19` 這題能給個提示嗎？」家教答：「兩邊同時減去 4，再除以 3，所以 x 等於 5。」

計算完全正確，學生卻有些沮喪。「我想自己算出來的。」

家教再試一次。「要讓等號左邊只剩下含 x 的那一項，你覺得兩邊可以同時減去多少？」這次就像提示了。**可是到了明天，換一個學生，重新開一段對話，它還會這麼教嗎？**

我們在綜述中把這種利用自身經驗持續改進的過程稱為**大語言模型的自進化**。它最吸引人的地方在於，老師不用事先為每道題寫一份標準教案，模型也有機會從練習中學到東西。困難也藏在這道題裡。如果反饋只檢查數學答案，第一條回覆就能拿滿分。模型從哪裡知道，自己把題講得太完整了？

## 三個家教給出了同一句好提示

想像三套系統說出了完全一樣的提示。開啟它們的紀錄，才發現背後的原因各不相同。

| 哪一步變了？ | 經驗留在哪裡？ | 怎麼驗證？ |
|:--|:--|:--|
| 重新回答了一遍 | 學生的抱怨還在對話中 | 新開一個空白對話 |
| 寫下了一條長期記憶 | 系統會查出這個學生想自己解題 | 對同一道題關掉記憶檢索 |
| 訓練出了一版新模型 | 練習樣本改變了模型參數 | 關閉檢索，給新舊兩版模型完全一樣的輸入 |

同一個系統裡，三種情況可以同時發生。所以做實驗時，最好一次只改一個條件。如果只有當學生的抱怨還在眼前時，模型才知道要留出思考空間，那麼我們驗證了它能在對話中糾錯。至於對話結束以後，經驗能不能留下來，還得再測。

這也是讀[《大語言模型自我演化綜述》](https://arxiv.org/abs/2404.14387)的一種方法。面對一個新方法，拿一次具體經歷，從它產生的那一刻追到下一次嘗試。家教的故事是為幫助理解而設計的，下面四個階段來自我們 2024 年的綜述。

## 跟著一次錯誤走完四個階段

學生的一句抱怨只是原始材料。要讓這段經歷真的影響下一次回答，中間還有四個決定。

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-evolution-survey/overview.png' | relative_url }}" width="1000" height="429" alt="模型累積經驗、提煉經驗、更新並評估進展，再根據評估結果選擇下一輪的目標。">
  <figcaption>原論文圖 2，見<a href="https://arxiv.org/html/2404.14387v2#S2.SS2">第 2.2 節</a>。留意從評估出發的箭頭，它指向下一輪的學習目標。</figcaption>
</figure>

1. **經驗獲取（Experience Acquisition）。** 把請求、解法和回饋放在一起看。一旦漏掉「給個提示」這幾個字，第一則回答看起來就是一份不錯的解答。
2. **經驗提煉（Experience Refinement）。** 哪些內容要保留、修正或丟棄？這裡的錯誤示範很有價值。把它和修改後的版本放在一起，就看得出家教從哪一步開始替學生把題做完了。
3. **更新（Updating）。** 這次的經驗該存在哪裡？可以把這個學生的偏好寫進記憶，等下次對話時再取出來。也可以彙集許多學生的例子，訓練模型，更新參數。兩種做法能把經驗帶到不同的場景。
4. **評估（Evaluation）。** 先換一道題，再換一種需求。如果所有測試都只要求提示，一個永遠不肯說出答案的家教也能得高分。

第三步也解釋了為什麼兩種截然不同的方法都屬於自我演化。[STaR](https://arxiv.org/abs/2203.14465) 在模型答錯後給出正確答案，讓它重新生成推理過程，再用能導向正確答案的推理樣本微調模型。[Reflexion](https://arxiv.org/abs/2303.11366) 則讓AI 代理根據回饋寫下經驗，留待之後嘗試時查閱，模型參數保持不變。評估這類系統時，得交代清楚測試時還能不能讀到這段記憶。

## 一千段舊對話，哪些值得拿來練習？

假設家教存了一千段課堂紀錄，今晚只有一小時備課。說一句「再生成些資料」很容易，真正動手時，綜述裡有三處選擇會直接改變結果。

* **從哪裡找題？** 可以從舊對話中挑出學生只想要提示的片段，也可以自己設計一段學生中途改主意的對話。前者保留了真人的說法，後者可以專門練習平時很少碰到的情況。
* **誰來判斷好壞？** 計算器能驗證答案是不是 5。學生能告訴你，家教有沒有提前把答案說破。讓計算器多算十遍，也回答不了第二個問題。
* **做錯的題怎麼辦？** 一種做法是過濾，只留下合格的提示。另一種是糾正，把原來那份完整解答當作草稿，請模型改寫。如果十次嘗試全都說出了答案，光靠過濾，這道題最後就沒有任何樣本可學了。

這三個決定還會互相影響。假如篩選時只保留學生最後說了「謝謝」的對話呢？老師直接給出答案，學生也可能禮貌地說謝謝。訓練到最後，家教或許很擅長讓對話愉快結束。學生有沒有機會自己解題，卻依然不知道。怎樣設計一組測試，把這兩件事分開？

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

## 誰來決定明天練什麼？

到這裡還有一個細節。是誰先發現學生會中途改主意的？家教完全可以自己出一千道新方程，卻一次也沒想過讓學生在第二輪改口。只在第一類問題上加練，第二類問題可能始終不會出現。

[綜述第 8.2 節](https://arxiv.org/html/2404.14387v2#S8.SS2)按自主程度做了區分。放回課堂裡，差別就很直觀。

* 老師定目標，也寫好習題。模型反覆練習每次只給一個提示。
* 老師定目標。系統決定挑哪些題練，什麼時候撤掉提示。
* 系統發現第一句答得好，整段對話仍可能失敗。它自己提出下一個目標，學會識別學生什麼時候需要另一種幫助。

第三步仍然是一個研究問題。在後來的 [HarnessRL](/blog/harnessrl-zh-tw/) 中，我們先把範圍縮小。在人給定的目標下，讓模型的表現反過來改變抽題、引導和評分方式。這一步的好處是可以直接驗證。撤掉提示、固定試卷，再給兩個系統同樣的訓練預算，比較各自學到了什麼。

如果把這個問題還給 AI 家教，我會再往前走一步。給兩套系統看同樣一批過去的對話。一套沿用原來的課程，另一套自己設計明天的練習。最終測試先保密，尤其是那些學生會中途改主意的對話。**哪套系統能自己發現，這才是下一節課值得練的題？**

我們把相關研究整理成了[論文清單](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/Awesome-Self-Evolution-of-LLM)。讀一篇新工作時，可以順手記下它改進的是上面哪一步。
