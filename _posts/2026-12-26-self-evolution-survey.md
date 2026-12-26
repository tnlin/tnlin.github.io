---
layout: post
featured: false
category_key: editing
category_label: "LLM Self-Evolution"
title: "LLM self-evolution: What survives the next conversation?"
seo_title: "LLM Self-Evolution Survey · How models learn from experience"
subtitle: "An AI tutor learns to offer a hint. What survives when the chat ends, the student changes and the next lesson begins?"
card_summary: "An AI tutor learns to offer a hint. What survives when the chat ends, the student changes and the next lesson begins?"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2026-12-26 09:00:00 +0800
permalink: /blog/self-evolution-survey/
lang: en
lang_label: "English"
venue: "arXiv 2024"
read_time: "8 min read"
math: false
cover: /images/blog/self-evolution-survey/cover.jpg
cover_alt: "A network of fine lines unfurls into a fern whose curling leaflets echo the shape of the entire frond."
description: "A four-stage framework for LLM self-evolution, with STaR, Reflexion, an interactive tutoring example, and a look at recursive self-improvement through MMEvol and HarnessRL."
keywords: ["LLM Self-Evolution", "Recursive Self-Improvement", "Large Language Models", "STaR", "Reflexion", "MMEvol", "HarnessRL", "Ting-En Lin"]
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
  - q: "Can a model learn from its own experience if it still needs outside feedback?"
    a: "Yes. A model can generate its own attempts while a user, a test suite, or a simulator supplies evidence about what worked. Identify who generates the experience and who checks it separately."
  - q: "How would you tell memory from a change in the model’s weights?"
    a: "Compare the original and updated checkpoints on the same unseen tasks, each with and without access to the relevant memory. Keep the prompts and sampling budget fixed. This separates gains from retrieval, gains from training, and their interaction."
  - q: "What would count as evidence for recursive self-improvement?"
    a: "One useful test is to freeze the starting model, vary who designs the learning procedure, and compare the resulting models on independent tasks at equal cost. Repeating this over several rounds tests whether the improved procedure continues to help."
related_links:
  - title: "HarnessRL (ICLR 2027)"
    url: "/blog/harnessrl/"
    note: "How task sampling, guidance, and rubrics change as a policy learns."
  - title: "MMEvol (ACL 2025 Findings)"
    url: "/blog/mmevol/"
    note: "Generating harder questions about an image and filtering out invented details."
  - title: "DAIF (TACL 2025)"
    url: "/blog/daif/"
    note: "Choosing between critiques, revisions, and preferences based on task uncertainty."
wechat: "https://mp.weixin.qq.com/s/7uR_sz6vonBzzjpMjTI4SQ"
---

A student asks an AI tutor for a hint on `3x + 4 = 19`. The tutor replies, “Subtract four from both sides, then divide by three. The answer is five.”

The arithmetic is right. The student is frustrated. “I wanted to work it out myself.”

On its second try the tutor asks, “What could you subtract from both sides to leave the term with x on its own?” That is a much better hint. **What will the tutor do tomorrow, in a fresh conversation with a different student?**

In our survey, we call this broader process **LLM self-evolution**. A model attempts a task, gets evidence about how it went, and uses that experience to change what it does on a future attempt. One attraction is the chance to learn from practice even when no teacher has written an ideal answer for every problem. The catch is easy to see here. A grader that checks only the arithmetic would have marked the first reply as perfect.

## Three tutors give the same good hint

Imagine running three copies of that conversation. All three tutors now give a useful hint. We look inside each one and discover three different explanations.

| What changed? | Where did the lesson go? | A test that could expose it |
|:--|:--|:--|
| A second attempt | The complaint is still in the conversation | Start an empty chat |
| A persistent note | The tutor retrieves the student’s preference | Disable retrieval on the same question |
| An updated model | Practice examples changed the weights | Compare the two checkpoints with identical inputs and retrieval disabled |

These mechanisms can work together. The point of each test is to change one thing at a time. If a model performs well only while the complaint is in view, we have evidence for correction within a conversation. We still have no evidence that the lesson survives the conversation.

This is the question we brought to [our 2024 survey on LLM self-evolution](https://arxiv.org/abs/2404.14387). A useful way to read the literature is to follow one experience all the way into the next attempt. The tutoring example is invented. The stages below come from the survey.

## Follow one mistake through the loop

Think of the student’s complaint as raw material. Turning it into a useful lesson takes four decisions.

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-evolution-survey/overview.png' | relative_url }}" width="1000" height="429" alt="The model acquires experience, refines it, updates, and evaluates its progress. The evaluation informs the next objective.">
  <figcaption>Figure 2 from <a href="https://arxiv.org/html/2404.14387v2#S2.SS2">our survey</a>. Follow the arrow out of evaluation. Its destination is the objective for the next round.</figcaption>
</figure>

1. **Experience acquisition.** Keep the request, the attempted solution, and the feedback together. Strip out the request for a hint and the first reply looks like a perfectly good worked solution.
2. **Experience refinement.** Decide what to keep, correct, or discard. Here the failed answer is valuable. Paired with the revision, it shows exactly where helpful guidance crossed into giving away the answer.
3. **Updating.** Decide where the lesson lives. A tutor might retrieve a note about this student, or a training run might use examples from many students to update the model’s weights. These choices support different kinds of generalization.
4. **Evaluation.** Try a new problem. Then change what the student wants. A tutor that always withholds the answer will look excellent if every test asks for a hint.

The distinction in step three explains why two methods can both count as self-evolution. [STaR](https://arxiv.org/abs/2203.14465) gives the model the correct answer after a failed attempt, asks it to produce a new rationale, and fine-tunes on reasoning that leads to correct answers. [Reflexion](https://arxiv.org/abs/2303.11366) lets an agent write down a lesson from feedback and recall it on a later trial. Its weights stay fixed. For a memory-based system, it matters whether that memory will still be available at test time.

## What makes a mistake useful training data?

Say the tutor has a thousand old lessons and an hour to practice. The survey separates three decisions that often get lumped together as “generate more data.”

* **Choose the task.** We could select an existing conversation where a student asked for a hint. We could also generate a new one where a student changes their mind. The former preserves what people actually say. The latter lets us practice a rare turn on purpose.
* **Choose what counts as feedback.** A calculator can verify that the solution is five. A student can tell us whether the tutor spoiled the exercise. Asking the calculator twice will never answer the second question.
* **Choose what to do with a failure.** Filtering keeps a good hint and discards the spoiler. Correction turns the spoiler into a draft to revise. If the tutor never produced a useful hint, filtering alone leaves no example to learn from.

These choices interact. Suppose we keep only lessons where the student says “Thanks.” Some students thank the teacher after seeing a full solution. We would be training for polite endings, with little evidence that the student got to do the work. Can we design a test that catches that mistake?

## A small test for a tutor

Suppose we distilled the student’s complaint into one rule, *never reveal the answer*. Try that rule on three versions of the same problem. The arithmetic stays fixed so we can isolate which instruction the tutor followed.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Dialogue experiment</div>
      <div class="widget-title">One equation, three requests</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="hint">A hint</button>
      <button class="w-btn" type="button" data-w-tab="answer">A direct answer</button>
      <button class="w-btn" type="button" data-w-tab="change">A change of mind</button>
    </div>
  </div>
  <div aria-live="polite">
    <div class="w-panel active" data-w-panel="hint">
      <div class="w-grid-2">
        <div class="w-box"><h4>Student</h4><p>“I’m stuck on 2x + 3 = 11. Can you give me one hint?”</p></div>
        <div class="w-box"><h4>One good reply</h4><p>“What could you subtract from both sides to get 2x on its own?”</p></div>
      </div>
      <p>A useful hint leaves the student a step to do. The rule works here.</p>
    </div>
    <div class="w-panel" data-w-panel="answer">
      <div class="w-grid-2">
        <div class="w-box"><h4>Student</h4><p>“For 2x + 3 = 11, just tell me the value of x.”</p></div>
        <div class="w-box"><h4>One good reply</h4><p>“x = 4.”</p></div>
      </div>
      <p>The same rule would now block the answer the student explicitly requested.</p>
    </div>
    <div class="w-panel" data-w-panel="change">
      <div class="w-grid-2">
        <div class="w-box"><h4>Student</h4><p>“One hint for 2x + 3 = 11, please.” After the hint, the student adds, “I got 2x = 8. Can you finish it for me?”</p></div>
        <div class="w-box"><h4>One good reply</h4><p>“Divide both sides by 2. That gives you x = 4.”</p></div>
      </div>
      <p>The tutor has to keep the intermediate result and update its understanding of how much help the student wants.</p>
    </div>
  </div>
</div>

The third case is the one I would add to the next round of practice. It separates a model that remembers the initial request from one that can also recognize when the request has changed. I would reserve different problems and phrasings for the final test.

---

## When the average hides a regression

We ran into a related problem in [MMEvol](/blog/mmevol/), a later project on visual instruction data. Starting from a question about an image, we generated more demanding questions. A new question might ask about a small object in the background or require several steps of reasoning. It could also introduce a detail that the image did not support.

Here are three rows from our [6K ablation, Table 1](https://arxiv.org/html/2409.05840v5). POPE tests whether a model hallucinates objects. Higher is better in both columns.

| Training data | Mean across 7 benchmarks | POPE |
|:--|--:|--:|
| Seed examples | 44.0 | 84.8 |
| Evolved instructions | 47.6 | 83.6 |
| Evolved instructions after filtering | **48.7** | **86.5** |

If we had tracked only the average, the increase from **44.0 to 47.6** would have looked like a clear win. POPE fell by **1.2 points**. Filtering the evolved data brought POPE back above the baseline. In the language of the survey, acquisition and refinement deserve separate experiments.

## Who gets to choose the next lesson?

At this point someone still has to notice the model’s blind spot. A tutor can generate a thousand new equations and never discover that the student might change their mind. More practice on one kind of mistake will not reveal the other one.

[Section 8.2 of the survey](https://arxiv.org/html/2404.14387v2#S8.SS2) separates levels of autonomy. Applied to this example, they look like this.

* A teacher picks the goal and writes the exercises. The model practices giving one hint at a time.
* A teacher sets the goal. The system selects the exercises and decides when to remove the scaffolding.
* The system notices that a good first hint can still lead to a bad conversation. It proposes a new objective, recognizing when the student wants a different kind of help.

That third step remains a research question. In [HarnessRL](/blog/harnessrl/), a later project, we let the policy’s behavior change the selection of tasks, the guidance and the grading rules within a goal set by people. The advantage of that narrower question is that we can test it. We remove the hints, hold the test fixed and compare models trained with the same compute.

For the tutor I would go one step further. Give two systems the same set of past conversations. Hand one the original practice schedule and let the other design tomorrow’s lesson. Keep the final test hidden, including the conversations where students change their minds. **Which system discovers that those are the examples worth practicing?**

The [survey reading list](https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/Awesome-Self-Evolution-of-LLM) is organized around the steps that separate that question from a better second answer.
