---
layout: post
featured: false
title: "Why DPO can favor one answer after a tied vote"
seo_title: "Why DPO can favor one answer after a tied vote"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2026-12-26 08:45:00 +0800
permalink: /blog/dpo-survey/
lang: en
lang_label: "English"
venue: "arXiv 2025"
read_time: "5 min read"
math: false
cover: /images/blog/dpo-survey/cover.jpg
cover_alt: "Teal and orange ribbons emerge from a single point and diverge among the engraved markings of a measuring instrument."
description: "One person wants to split a bill. Another wants to teach division. Our DPO survey explains why a tied vote can preserve a three-to-one generation ratio."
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
    a: "More votes can estimate how often people want a short answer on average. They still won’t tell us whether this person is splitting a bill or explaining division to a child."
  - q: "What happens if we change β in the calculation?"
    a: "For this isolated pair, every positive β gives the same optimum under an even split. Changing β does change the gradients during training."
related_links:
  - title: "P-GenRM (ICLR 2026 Oral)"
    url: "/blog/p-genrm/"
    note: "How a person’s previous choices help an assistant judge what they want now."
  - title: "Act-Adaptive Margin (ACL 2026 Oral)"
    url: "/blog/aam/"
    note: "Both hot drinks fit the request. Iced coffee breaks it. How far apart should their scores be?"
  - title: "RPO (ACL 2025 Findings)"
    url: "/blog/rpo/"
    note: "Two breakfast ideas miss different requirements. RPO can turn both into training examples."
---

Four friends split an $84 dinner bill. One of them asks an assistant, “What’s 84 ÷ 4?” A parent helping a child with division types exactly the same question.

Here are two correct replies.

> **A**　“21.”

> **B**　“Split 84 into 80 and 4. Share 80 equally among four people. Each gets 20. Split the remaining 4 and each gets 1 more. That makes 21.”

At the restaurant, A tells everyone what to pay. The parent chooses B because it shows the child how the division works. Without that context, our training data contains two copies of the same question, one vote for A and one for B.

If we train on those two votes, should the assistant start writing each reply equally often?

## A tie can leave the starting odds intact

[Direct Preference Optimization (DPO)](https://arxiv.org/abs/2305.18290) learns from comparisons between replies. Its starting point is a *reference model*, usually a copy of the model before preference training. Suppose this reference is already **three times as likely to write A as B**.

A vote for A pushes its probability up relative to B. A vote for B pushes the other way. DPO measures those changes against the starting ratio. When the two votes have equal weight and we consider just this pair, they balance at the starting ratio of **3 to 1**.

That leaves us with two different numbers. DPO predicts a **50%** chance that someone comparing these replies will choose A. The model is still **three times as likely** to write A as B when it answers on its own.

## What if we make both answers equally likely?

Keep the votes and the reference model fixed. Change how likely the trained model is to write the short answer A relative to the explanation B. A lower loss means its prediction fits the votes better. Other replies are possible too. We’re comparing only these two.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Worked example · β = 1</div>
      <div class="widget-title">How likely is the short answer compared with the explanation?</div>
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
      <p>At 1 to 1, the short answer has lost ground relative to its starting point. DPO predicts that just 25% of voters would choose it, below the observed 50%.</p>
    </div>
    <div class="w-panel" data-w-panel="reference">
      <div class="w-grid-2">
        <div class="w-box"><h4>Predicted vote share for A</h4><p>50%</p></div>
        <div class="w-box"><h4>Mean DPO loss</h4><p>0.693</p></div>
      </div>
      <p>The ratio stays at 3 to 1. The predicted vote share matches the 50% we observed, and the loss is lowest.</p>
    </div>
    <div class="w-panel" data-w-panel="strong">
      <div class="w-grid-2">
        <div class="w-box"><h4>Predicted vote share for A</h4><p>75%</p></div>
        <div class="w-box"><h4>Mean DPO loss</h4><p>0.837</p></div>
      </div>
      <p>At 9 to 1, the short answer has gained ground. DPO predicts 75% of the votes for A, overshooting by the same amount.</p>
    </div>
  </div>
</div>

<details class="faq-item">
  <summary>Why 3 to 1 gives the lowest loss</summary>
  <div class="faq-answer">Let <em>r</em> be the probability of generating the complete reply A divided by that of generating B. The reference ratio is 3. With β = 1, <a href="https://arxiv.org/pdf/2305.18290#page=4">Equation 7 in the original DPO paper</a> gives the predicted probability of a vote for A as <strong>q = r / (r + 3)</strong>.<br><br>The two votes have equal weight. The average loss is <strong>−½ ln(q(1 − q))</strong>. The product inside the logarithm is largest when q = ½, so the loss is smallest there. Solving r / (r + 3) = ½ gives <strong>r = 3</strong>. The model can still assign probability to other replies.</div>
</details>

These values come from the DPO formula for one isolated pair. A real model learns from many comparisons at once. Because those examples share the same model parameters, other votes can move this ratio.

## Four choices hiding behind one vote

[Our survey](https://arxiv.org/abs/2503.11701) organizes research on DPO around four decisions. The dinner bill illustrates each one.

1. **Data strategy.** Do we keep the sentence explaining that the user needs to split a bill?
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

I’d give the same model two versions of the question.

> “Four of us are splitting an $84 bill. What’s 84 ÷ 4?”
>
> “I’m teaching my child division. What’s 84 ÷ 4?”

Does it get straight to the amount per person in the first case and show the steps in the second? To test whether the pattern holds, I’d repeat the comparison on fresh problems, swap the order of the replies and report the results separately for each setting.

That’s a practical question for **collective alignment**. A split vote can hide two consistent preferences. [RPO](/blog/rpo/) looks at the requirements each answer met. [P-GenRM](/blog/p-genrm/) looks at which past choices matter for this user now. In the division example, a single sentence about the purpose of the question might be enough.
