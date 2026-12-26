---
layout: post
featured: false
category_key: editing
category_label: "大模型自我演化"
title: "大模型自进化，怎样证明它真的学会了？"
seo_title: "大语言模型自进化综述 · 模型怎样从经验中学习"
subtitle: "学生说「我只想要个提示」，AI 家教改口了。用四个步骤追踪这次经验，看看它能否影响明天的回答。"
card_summary: "学生说「我只想要个提示」，AI 家教改口了。用四个步骤追踪这次经验，看看它能否影响明天的回答。"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2026-12-26 08:55:00 +0800
permalink: /blog/self-evolution-survey-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "arXiv 2024"
read_time: "约 9 分钟"
math: false
cover: /images/blog/self-evolution-survey/cover.jpg
cover_alt: "细密的几何线条舒展开来，长成一片蕨叶，每片小叶又重复着整片叶子的卷曲形状。"
description: "以 AI 家教为例，拆解大语言模型自我演化的四个阶段，比较 STaR 和 Reflexion，并结合 MMEvol、HarnessRL 讨论递归自我改进。"
keywords: ["LLM Self-Evolution", "Recursive Self-Improvement", "Large Language Models", "STaR", "Reflexion", "MMEvol", "HarnessRL", "Ting-En Lin", "大模型自我演化", "递归自我改进", "林廷恩"]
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
  - q: "还需要外部反馈，也算自我演化吗？"
    a: "可以。模型可以自己提出解法，再由用户、测试程序或模拟器提供反馈。分析一个方法时，可以分开看谁产生了经验、谁验证了结果。"
  - q: "如何区分记忆的作用和模型参数的变化？"
    a: "让更新前后的两个模型分别在能读取和不能读取相关记忆的条件下完成同一批新任务。固定提示词和采样预算，就可以分别观察记忆检索、参数更新以及两者共同带来的影响。"
  - q: "什么证据能支持递归自我改进的说法？"
    a: "一种检验方式是从同一个初始模型出发，只改变学习流程的设计方式，再用相同预算和独立任务比较训练结果。连续做几轮，还能看出新流程的优势能否延续。"
related_links:
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl-zh/"
    note: "让任务采样、训练提示和评分标准随策略一起演化。"
  - title: "MMEvol (ACL 2025 Findings)"
    url: "/blog/mmevol-zh/"
    note: "围绕图像生成更难的问题，筛掉凭空捏造的细节。"
  - title: "DAIF (TACL 2025)"
    url: "/blog/daif-zh/"
    note: "根据任务的不确定性选择批评、修改或偏好反馈。"
wechat: "https://mp.weixin.qq.com/s/7uR_sz6vonBzzjpMjTI4SQ"
---

学生问 AI 家教：「`3x + 4 = 19` 这题能给个提示吗？」家教答：「两边同时减去 4，再除以 3，所以 x 等于 5。」

计算完全正确，学生却有些沮丧。「我想自己算出来的。」

家教再试一次。「要让等号左边只剩下含 x 的那一项，你觉得两边可以同时减去多少？」这次像个提示了。**可是到了明天，换一个学生，重新开一段对话，它还会这么教吗？**

我们在综述中把这种利用自身经验持续改进的过程称为**大语言模型的自进化**。它最吸引人的地方在于，老师不用事先为每道题写一份标准教案，模型也有机会从练习中学到东西。困难也藏在这道题里。如果反馈只检查数学答案，第一条回复就能拿满分。模型从哪里知道，自己把题讲得太完整了？

## 三个家教给出了同一句好提示

想象三套系统说出了完全一样的提示。打开它们的记录，才发现背后的原因各不相同。

| 哪一步变了？ | 经验留在哪里？ | 怎么验证？ |
|:--|:--|:--|
| 重新回答了一遍 | 学生的抱怨还在对话中 | 新开一个空白对话 |
| 写下了一条长期记忆 | 系统会查出这个学生想自己解题 | 对同一道题关掉记忆检索 |
| 训练出了一版新模型 | 练习样本改变了模型参数 | 关闭检索，给新旧两版模型完全一样的输入 |

同一个系统里，三种情况可以同时发生。所以做实验时，最好一次只改一个条件。如果只有当学生的抱怨还在眼前时，模型才知道要留出思考空间，那么我们验证了它能在对话中纠错。至于对话结束以后，经验能不能留下来，还得再测。

这也是读[《大语言模型自我演化综述》](https://arxiv.org/abs/2404.14387)的一种方法。面对一个新方法，拿一次具体经历，从它产生的那一刻追到下一次尝试。家教的故事是为帮助理解而设计的，下面四个阶段来自我们 2024 年的综述。

## 跟着一次错误走完四个阶段

学生的一句抱怨只是原始材料。要让这段经历真的影响下一次回答，中间还有四个决定。

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-evolution-survey/overview.png' | relative_url }}" width="1000" height="429" alt="模型获取经验、提炼经验、更新并评估进展，再根据评估结果选择下一轮的目标。">
  <figcaption>原论文图 2，见<a href="https://arxiv.org/html/2404.14387v2#S2.SS2">第 2.2 节</a>。留意从评估出发的箭头，它指向下一轮的学习目标。</figcaption>
</figure>

1. **经验获取（Experience Acquisition）。** 把请求、解法和反馈放在一起看。一旦漏掉「给个提示」这几个字，第一条回答看上去就是一份不错的解答。
2. **经验提炼（Experience Refinement）。** 哪些内容要保留、修正或丢弃？这里的错误示范很有价值。把它和修改后的版本放在一起，就看得出家教从哪一步开始替学生把题做完了。
3. **更新（Updating）。** 这条经验该存在哪里？可以把这个学生的偏好写进记忆，等下次对话时再取出来。也可以汇集许多学生的例子，训练模型，更新参数。两种做法能把经验带到不同的场景。
4. **评估（Evaluation）。** 先换一道题，再换一种需求。如果所有测试都只要求提示，一个永远不肯说出答案的家教也能得高分。

第三步也解释了为什么两种截然不同的方法都属于自我演化。[STaR](https://arxiv.org/abs/2203.14465) 在模型答错后给出正确答案，让它重新生成推理过程，再用能导向正确答案的推理样本微调模型。[Reflexion](https://arxiv.org/abs/2303.11366) 则让智能体根据反馈写下经验，留待之后尝试时查阅，模型参数保持不变。评估这类系统时，得交代清楚测试时还能不能读到这段记忆。

## 一千段旧对话，哪些值得拿来练习？

假设家教存了一千段课堂记录，今晚只有一小时备课。说一句「再生成些数据」很容易，真正动手时，综述里有三处选择会直接改变结果。

* **从哪里找题？** 可以从旧对话中挑出学生只想要提示的片段，也可以自己设计一段学生中途改主意的对话。前者保留了真人的说法，后者可以专门练习平时很少碰到的情况。
* **谁来判断好坏？** 计算器能验证答案是不是 5。学生能告诉你，家教有没有提前把答案说破。让计算器多算十遍，也回答不了第二个问题。
* **做错的题怎么办？** 一种做法是过滤，只留下合格的提示。另一种是纠正，把原来那份完整解答当作草稿，请模型改写。如果十次尝试全都说出了答案，光靠过滤，这道题最后就没有任何样本可学了。

这三个决定还会互相影响。假如筛选时只保留学生最后说了「谢谢」的对话呢？老师直接给出答案，学生也可能礼貌地说谢谢。训练到最后，家教或许很擅长让对话愉快结束。学生有没有机会自己解题，却依然不知道。怎样设计一组测试，把这两件事分开？

## 给 AI 家教出三道题

假设我们把学生的抱怨总结成一条规则，*永远别告诉学生答案*。下面三种情况用了同一道数学题，我们只改变学生的要求，看看这条规则什么时候会失效。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">对话小实验</div>
      <div class="widget-title">同一道方程，三种请求</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="hint">只要提示</button>
      <button class="w-btn" type="button" data-w-tab="answer">直接给答案</button>
      <button class="w-btn" type="button" data-w-tab="change">中途改主意</button>
    </div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="hint">
      <div class="w-grid-2">
        <div class="w-box"><h4>学生</h4><p>「2x + 3 = 11 这题卡住了，给我一个提示好吗？」</p></div>
        <div class="w-box"><h4>一种合适的回答</h4><p>「两边同时减去多少，才能让左边只剩 2x？」</p></div>
      </div>
      <p>提示给学生留下了自己动手的空间。这次规则管用。</p>
    </div>
    <div class="w-panel" data-w-panel="answer">
      <div class="w-grid-2">
        <div class="w-box"><h4>学生</h4><p>「2x + 3 = 11，直接告诉我 x 等于多少。」</p></div>
        <div class="w-box"><h4>一种合适的回答</h4><p>「x = 4。」</p></div>
      </div>
      <p>继续套用原来的规则，反而会违背学生明确提出的要求。</p>
    </div>
    <div class="w-panel" data-w-panel="change">
      <div class="w-grid-2">
        <div class="w-box"><h4>学生</h4><p>「2x + 3 = 11，给我一个提示。」听完提示后，学生又说：「我算到 2x = 8 了，你帮我做完吧。」</p></div>
        <div class="w-box"><h4>一种合适的回答</h4><p>「两边同时除以 2，就得到 x = 4。」</p></div>
      </div>
      <p>家教要记住学生算到哪一步了，还得听出对方现在需要多少帮助。</p>
    </div>
  </div>
</div>

我会把第三种情况加入下一轮练习。它能区分两种能力，记得学生最初的要求，以及听得出学生已经改变了主意。最终测试时，再用另一批题目和说法来验证。

---

## 平均分上升时，哪项能力退步了？

在综述之后的工作 [MMEvol](/blog/mmevol-zh/) 中，我们也碰到了类似的问题。给定一张图片和一个简单问题，模型可以围绕背景里的小物件继续提问，也可以设计一道需要多步推理的题。但它偶尔会把图里根本不存在的细节写进新问题。

下面是 [MMEvol 表 1 的 6K 消融实验](https://arxiv.org/html/2409.05840v5)中的三组结果。POPE 用来检验模型是否会声称看到了图中不存在的物体，两列得分都是越高越好。

| 训练数据 | 七项基准均分 | POPE |
|:--|--:|--:|
| 种子样本 | 44.0 | 84.8 |
| 指令演化后 | 47.6 | 83.6 |
| 再筛除有问题的指令 | **48.7** | **86.5** |

单看均分，从 **44.0 升到 47.6**，似乎已经值得采用这批新数据。可 POPE 同时下降了 **1.2 分**。加上筛选之后，POPE 才超过原来的基线。回到综述的框架，经验获取和经验提炼各自起了什么作用，值得分开做实验。

## 谁来决定明天练什么？

到这里还有一个细节。是谁先发现学生会中途改主意的？家教完全可以自己出一千道新方程，却一次也没想过让学生在第二轮改口。只在第一类问题上加练，第二类问题可能始终不会出现。

[综述第 8.2 节](https://arxiv.org/html/2404.14387v2#S8.SS2)按自主程度做了区分。放回课堂里，差别就很直观。

* 老师定目标，也写好习题。模型反复练习每次只给一个提示。
* 老师定目标。系统决定挑哪些题练，什么时候撤掉提示。
* 系统发现第一句答得好，整段对话仍可能失败。它自己提出下一个目标，学会识别学生什么时候需要另一种帮助。

第三步仍然是一个研究问题。在后来的 [HarnessRL](/blog/harnessrl-zh/) 中，我们先把范围缩小。在人给定的目标下，让模型的表现反过来改变抽题、引导和评分方式。这一步的好处是可以直接验证。撤掉提示、固定试卷，再给两个系统同样的训练预算，比较各自学到了什么。

如果把这个问题还给 AI 家教，我会再往前走一步。给两套系统看同样一批过去的对话。一套沿用原来的课程，另一套自己设计明天的练习。最终测试先保密，尤其是那些学生会中途改主意的对话。**哪套系统能自己发现，这才是下一节课值得练的题？**

我们把相关研究整理成了[论文清单](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/Awesome-Self-Evolution-of-LLM)。读一篇新工作时，可以顺手记下它改进的是上面哪一步。
