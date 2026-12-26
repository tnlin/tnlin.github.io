---
layout: post
featured: false
category_key: editing
category_label: "Evolution & Editing"
title: "How self-explanation helps a language model follow a change of plans"
seo_title: "How self-explanation helps a language model follow a change of plans"
subtitle: "The traveler says 13:15, then 13:45. Both are departure times. Why does one end up in the arrival field?"
card_summary: "The traveler says 13:15, then 13:45. Both are departure times. Why does one end up in the arrival field?"
date: 2024-05-20 09:00:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/self-explanation/
lang: en
lang_label: "English"
venue: "LREC-COLING 2024"
read_time: "4 min read"
math: false
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "A coiled blue ribbon passing through twin translucent glass prisms onto a faceted terracotta octahedron on a blueprint grid"
description: "Self-explanation prompting improves MultiWOZ dialogue state tracking from 35.93 to 44.44 JGA in our ChatGPT evaluation. A train booking illustrates what changed."
keywords: ["Self-Explanation Prompting", "Dialogue Understanding", "Task-Oriented Dialogue", "MultiWOZ", "STARv2", "Zero-Shot Prompting", "Chain-of-Thought", "LREC-COLING 2024", "Ting-En Lin"]
tags: ["Prompting", "Dialogue Understanding", "Task-Oriented Dialogue", "LREC-COLING 2024"]
publication: self-explanation
translations:
  - label: "English"
    lang: "en"
    url: "/blog/self-explanation/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/self-explanation/"
  - lang: "zh-Hans"
    url: "/blog/self-explanation-zh/"
  - lang: "zh-Hant"
    url: "/blog/self-explanation-zh-tw/"
  - lang: "x-default"
    url: "/blog/self-explanation/"
faqs:
  - q: "What counts as a correct dialogue state?"
    a: "Joint goal accuracy gives credit only if all required values match for that turn. A correct destination and day cannot compensate for assigning the time to the wrong field."
  - q: "Did we need to write examples of good explanations?"
    a: "The zero-shot setup gives the task and the instruction without demonstrations. Producing a turn-by-turn interpretation still takes extra output tokens. Measure latency and cost alongside task accuracy."
related_links:
  - title: "Dial-START"
    url: "/blog/dial-start/"
    note: "Tell when a conversation moves to a different task."
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz/"
    note: "See what changes when a booking happens over the phone."
---

A traveler wants a train out of Cambridge after 13:15. The agent describes the timetable. The traveler then asks for a Thursday train to Birmingham New Street, leaving after **13:45**.

How many time constraints belong in the booking?

Just one. The second request replaces the first. In an example from [our LREC-COLING paper](https://aclanthology.org/2024.lrec-main.1269.pdf), the model dutifully recorded both times. It kept 13:15 as the departure constraint and invented an arrival constraint for 13:45. Every number in the answer appeared in the conversation. The booking was still wrong.

<figure class="blog-figure">
  <img src="{{ '/images/blog/self-explanation/example.png' | relative_url }}" alt="A train booking example in which an earlier departure constraint is replaced with a later one.">
  <figcaption><strong>Figure 1</strong> · In the upper answer, 13:45 appears under arrival. In the lower one, it replaces 13:15 under departure. The traveler never requested an arrival time.</figcaption>
</figure>

The mistake is easy to miss if you check only whether the model found the right facts. **It found both times. It missed the relationship between them.** That suggested a different way to ask the question.

## Give the model a specific reading task

When you read a conversation, you keep track of what each person has done with each turn. One person made a request. The other offered a schedule. The first person then revised their request. That last verb, **revised**, tells you what to do with the earlier time.

Self-explanation prompting asks a language model to interpret each utterance before answering. To try it on a booking, you can adapt the instruction like this.

> For each turn, briefly state what the speaker added, confirmed or changed. Then fill in the current booking details. Leave unspecified fields empty.

For the traveler, the timetable describes available trains. The later departure time updates a preference. The distinction gives the model a reason to replace an entry and leave the arrival field empty.

## Would any extra reading step help?

On MultiWOZ 2.1, direct answers got the entire state right **35.93%** of the time. Asking the model to understand the dialogue first produced **36.52%**. Asking for a summary reached **40.98%**. Interpreting each utterance reached **44.44%**. These are the published results in Table 4. A summary can compress a long booking, but it might also compress away the moment someone changed their mind.

<div class="distill-widget" data-widget>
<div class="widget-header">
<div class="widget-title">Six dialogue tests with ChatGPT</div>
<div class="widget-controls">
<button type="button" class="w-btn active" data-w-tab="core">Booking and next action</button>
<button type="button" class="w-btn" data-w-tab="dst">More state tracking</button>
<button type="button" class="w-btn" data-w-tab="erc">Emotion and reply</button>
</div>
</div>
<div class="w-panel active" data-w-panel="core">
<div class="table-wrap"><table aria-label="Booking and next action"><thead><tr><th scope="col">Prompt</th><th scope="col">MultiWOZ · JGA</th><th scope="col">STARv2 · F1</th></tr></thead><tbody>
<tr><th scope="row">Direct</th><td>35.93</td><td>51.88</td></tr>
<tr><th scope="row">Zero-shot CoT</th><td>27.45</td><td>51.85</td></tr>
<tr><th scope="row">Four examples</th><td>40.38</td><td>52.39</td></tr>
<tr class="highlight-row"><th scope="row">Self-explanation</th><td>44.44</td><td>63.66</td></tr>
</tbody></table></div>
<p>The first column checks the whole dialogue state. STARv2 asks the model to predict the next action and reports weighted F1.</p>
</div>
<div class="w-panel" data-w-panel="dst">
<div class="table-wrap"><table aria-label="More state tracking"><thead><tr><th scope="col">Prompt</th><th scope="col">SGD · JGA</th><th scope="col">SpokenWOZ · JGA</th></tr></thead><tbody>
<tr><th scope="row">Direct</th><td>18.96</td><td>13.75</td></tr>
<tr><th scope="row">Zero-shot CoT</th><td>19.69</td><td>13.26</td></tr>
<tr><th scope="row">Four examples</th><td>17.34</td><td>14.13</td></tr>
<tr class="highlight-row"><th scope="row">Self-explanation</th><td>21.81</td><td>14.89</td></tr>
</tbody></table></div>
<p>On SpokenWOZ, the gap between direct answers and self-explanation narrows to 1.14 points.</p>
</div>
<div class="w-panel" data-w-panel="erc">
<div class="table-wrap"><table aria-label="Emotion and reply"><thead><tr><th scope="col">Accuracy</th><th scope="col">MELD</th><th scope="col">MuTual</th></tr></thead><tbody>
<tr><th scope="row">Direct</th><td>59.14</td><td>68.97</td></tr>
<tr><th scope="row">Zero-shot CoT</th><td>61.48</td><td>70.61</td></tr>
<tr><th scope="row">Four examples</th><td>55.09</td><td>72.51</td></tr>
<tr class="highlight-row"><th scope="row">Self-explanation</th><td>61.71</td><td>71.58</td></tr>
</tbody></table></div>
<p>On MuTual, choosing the best reply works slightly better with four examples. The order reverses on emotion recognition in MELD.</p>
</div>
</div>

## When an explanation costs more than it buys

There are two reasons to test this on your own model. First, on MuTual, Llama 2-70B-Chat dropped from **56.09% to 45.26%** when asked for self-explanations. Second, our ChatGPT experiments used temperature 0 for prompting without explanations and 1 for self-explanation. The higher temperature allows more variation in the output, so that comparison changes the sampling setting along with the instruction. We cannot attribute the full difference to wording alone.

For a booking assistant, the result is a reason to test explanations first on changes of plan. Even with the better prompt, the model got fewer than half of the complete MultiWOZ states right. A real reservation still needs a check of the final details.

A useful next test is to hold the decoding settings fixed and change one line in the dialogue. Try “leave after 13:45” and then “arrive by 13:45.” A system that follows the revision should replace the old departure constraint in the first case and keep it alongside a new arrival deadline in the second. This small change tests whether the model treats the new time as a correction or a second constraint.
