---
layout: post
featured: false
title: "Why a tie in DPO can still favor one reply"
seo_title: "DPO Survey · What direct preference optimization learns from a tie"
last_modified_at: 2026-12-26 12:10:40 +0800
date: 2026-12-26 08:45:00 +0800
permalink: /blog/dpo-survey/
lang: en
lang_label: "English"
venue: "arXiv 2025"
read_time: "5 min read"
math: false
cover: /images/blog/dpo-survey/cover.jpg
cover_alt: "Teal and orange ribbons emerge from a single point and diverge among the engraved markings of a measuring instrument."
description: "A worked example of Direct Preference Optimization (DPO) shows why a split vote can preserve 3-to-1 odds and how user context changes the training signal."
keywords: ["Direct Preference Optimization", "DPO", "Preference Learning", "LLM Alignment", "Personalization", "Ting-En Lin"]
tags: ["Direct Preference Optimization", "Collective Alignment", "Survey"]
publication: dpo-survey
translations:
  - label: "English"
    lang: "en"
    url: "/blog/dpo-survey/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/dpo-survey-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/dpo-survey-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/dpo-survey/"
  - lang: "zh-Hans"
    url: "/blog/dpo-survey-zh/"
  - lang: "zh-Hant"
    url: "/blog/dpo-survey-zh-tw/"
  - lang: "x-default"
    url: "/blog/dpo-survey/"
faqs:
  - q: "Would collecting more votes resolve the disagreement?"
    a: "More votes can pin down the population average. Predicting what this person wants also requires context that distinguishes the two situations."
  - q: "Does the result depend on the DPO temperature?"
    a: "For this isolated pair, every positive β gives the same optimum under an even split. Changing β does change the gradients during training."
related_links:
  - title: "P-GenRM (ICLR 2026 Oral)"
    url: "/blog/p-genrm/"
    note: "Using a person’s previous choices to infer how to judge a new reply."
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam/"
    note: "How large should the reward gap be for a close call?"
  - title: "RPO (ACL 2025 Findings)"
    url: "/blog/rpo/"
    note: "How two drafts can tie on a checklist while meeting completely different requirements."
---

“Can you help me with 84 ÷ 4?”

**A** gives the answer. “21.”

**B** shows the work. “Split 84 into 80 and 4. Divide each by 4 to get 20 and 1. Add them to get 21.”

A shopper checking a receipt picks A. A parent teaching a child division picks B. Drop those details and the training data contains the same question twice, with one vote each way.

Would [Direct Preference Optimization (DPO)](https://arxiv.org/abs/2305.18290) learn to generate A and B equally often? **It depends on the reference model.**

Two quantities matter here.

* **Generation ratio.** How many times as likely is the model to generate A as B? It can also write other answers.
* **Preference.** Given exactly these two replies, how likely does the model think a person is to choose A?

In standard DPO, the predicted vote depends on how far the generation ratio has moved from the reference model’s ratio. The reference is usually a copy of the model before preference training. An even split asks DPO to predict a 50% chance of a vote for A. Whether the two replies are equally likely to appear is a separate question.

## What does a tie mean?

Suppose the reference model assigns A three times as much probability as B. Keep the two votes fixed and try three candidate models. Which one gets the lowest loss?

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Worked example · β = 1</div>
      <div class="widget-title">Change the generation odds for A versus B</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="equal">1 ∶ 1</button>
      <button class="w-btn" type="button" data-w-tab="reference">3 ∶ 1</button>
      <button class="w-btn" type="button" data-w-tab="strong">9 ∶ 1</button>
    </div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="equal">
      <div class="w-grid-2">
        <div class="w-box"><h4>Predicted vote share for A</h4><p>25%</p></div>
        <div class="w-box"><h4>Mean DPO loss</h4><p>0.837</p></div>
      </div>
      <p>Making the two replies equally likely moves the model toward B relative to the reference.</p>
    </div>
    <div class="w-panel" data-w-panel="reference">
      <div class="w-grid-2">
        <div class="w-box"><h4>Predicted vote share for A</h4><p>50%</p></div>
        <div class="w-box"><h4>Mean DPO loss</h4><p>0.693</p></div>
      </div>
      <p>This is the minimum. The predicted vote is evenly split while A remains three times as likely to be generated.</p>
    </div>
    <div class="w-panel" data-w-panel="strong">
      <div class="w-grid-2">
        <div class="w-box"><h4>Predicted vote share for A</h4><p>75%</p></div>
        <div class="w-box"><h4>Mean DPO loss</h4><p>0.837</p></div>
      </div>
      <p>Now the model overestimates support for A by exactly as much as it underestimated it in the first case.</p>
    </div>
  </div>
</div>

Here’s the calculation. Let *r* be the ratio of the model’s probabilities for the two complete replies, A over B. With β = 1 and reference ratio 3, [Equation 7 of the original paper](https://arxiv.org/pdf/2305.18290#page=4) gives the predicted probability of a vote for A as **q = r / (r + 3)**.

Each vote has equal weight. The average loss is **−½ ln(q(1 − q))**. The product inside the logarithm peaks at q = ½. Solving for *r* gives **3**. The change in log odds relative to the reference is zero. The model can still shift probability to other replies.

This is a calculation for one isolated pair. The numbers come from the loss function. A training run with shared parameters and many other examples can move this ratio.

## Four questions a split vote raises

[Our survey](https://arxiv.org/abs/2503.11701) groups DPO research along four dimensions. For the division problem, each suggests a different question.

1. **Data strategy.** Did we keep the part of the conversation that explains why someone chose a reply?
2. **Learning framework.** Do we train on saved comparisons, or collect fresh judgments on what the current model writes?
3. **Constraint mechanism.** What odds does the reference model already assign? A split vote can preserve a strong starting preference.
4. **Model property.** Could length explain the result? Try two equally short replies that use different teaching strategies.

## Does one method win across starting models?

In [Table II of the survey](https://arxiv.org/html/2503.11701v1#S4), we trained Mistral-7B from two starting checkpoints. Each score below is a mean across six tasks, including instruction following, math and reasoning. These experiments measure overall performance. The division example above isolates a property of the loss.

| Training | Starting from Base | Starting from Instruct |
|:--|--:|--:|
| Supervised fine-tuning | 25.4 | **34.9** |
| DPO | 26.8 | 34.2 |
| ORPO | **31.6** | 32.6 |

ORPO combines supervised learning with an odds-ratio preference objective. It scores highest among these three methods when training starts from Base, but falls below supervised fine-tuning when we start from Instruct. The preference data changed too. For Instruct we generated fresh replies to the UltraFeedback prompts. The difference between columns can’t be attributed to the starting checkpoint alone.

## What did the vote leave out?

For the division example, I’d run a simple test. Add “I’m checking a receipt” or “I’m teaching my daughter” to the same question. Does the model now prefer the short answer in the first setting and the explanation in the second? Repeat with unseen problems, swap the order of the replies and report results separately for each setting.

That’s a practical question for **collective alignment**. A split vote can hide two consistent preferences. [RPO](/blog/rpo/) looks at the requirements each answer met. [P-GenRM](/blog/p-genrm/) looks at which past choices matter for this user now. In the division example, a single sentence about the purpose of the question might be enough.
