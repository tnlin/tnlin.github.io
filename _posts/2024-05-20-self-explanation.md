---
layout: post
featured: false
title: "When a traveler changes plans, can ChatGPT update the right field?"
seo_title: "When a traveler changes plans, can ChatGPT update the right field?"
date: 2024-05-20 09:00:00 +0800
last_modified_at: 2026-12-26 12:36:35 +0800
permalink: /blog/self-explanation/
lang: en
lang_label: "English"
venue: "LREC-COLING 2024"
read_time: "4 min read"
math: false
cover: /images/blog/self-explanation/cover.jpg
cover_alt: "A coiled blue ribbon passing through twin translucent glass prisms onto a faceted terracotta octahedron on a blueprint grid"
description: "A traveler changes the departure time. ChatGPT adds an arrival time. We tested whether explaining each turn helps the model track a booking on MultiWOZ."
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
  - q: "Does 44.44% mean that many bookings succeeded?"
    a: "No. We checked the model’s record after each turn of a conversation. A single booking can involve several turns, and the benchmark doesn’t issue tickets."
  - q: "Does the prompt need examples of good explanations?"
    a: "In the zero-shot setup we provided only the task and the instruction. Explaining each turn still uses extra output tokens, which can add to both cost and response time."
related_links:
  - title: "Dial-START"
    url: "/blog/dial-start/"
    note: "When a traveler switches from finding a train to looking for a hotel."
  - title: "SpokenWOZ"
    url: "/blog/spokenwoz/"
    note: "What makes it harder to follow a booking over the phone."
---

A traveler wants to leave half an hour later. The booking assistant adds an arrival time. How did a simple change of plans turn into an extra requirement?

Here’s the exchange from [our LREC-COLING paper](https://aclanthology.org/2024.lrec-main.1269.pdf), shortened to the part about timing. The traveler first asks for a train leaving after 1:15 p.m. After hearing the options, they ask to **leave after 1:45 p.m.**

- **What the model recorded** — Leave after 1:15. Arrive after 1:45.
- **What the traveler asked for** — Leave after 1:45. No arrival time specified.

<figure class="blog-figure">
  <img width="2555" height="1347" loading="lazy" decoding="async" src="{{ '/images/blog/self-explanation/example.webp' | relative_url }}" alt="A train booking example in which an earlier departure constraint is replaced with a later one.">
  <figcaption><strong>Figure 1</strong> · The top answer keeps both times. The bottom answer updates the departure field and leaves the arrival field empty.</figcaption>
</figure>

Both numbers came straight from the conversation. To get the booking right, the model had to work out that the second time **replaced** the first.

## Ask what each speaker changed

We tried a small change to the instructions. Before asking ChatGPT to fill in the form, we asked it to explain each turn of the conversation. We call this *self-explanation prompting*.

For a booking assistant, you might phrase it this way.

> Briefly explain what each speaker added, confirmed or changed. Fill in the booking with the traveler’s current requirements. Leave anything they haven’t specified blank.

The agent’s list of trains describes what’s available. The traveler’s last message changes when they can leave. Once that distinction is explicit, there’s only one field to update.

## How often did ChatGPT get the whole form right?

On the MultiWOZ 2.1 benchmark, we checked the model’s record after each turn. A turn counted as correct only if **every field matched**, including any that should have stayed empty. This measure is called joint goal accuracy (JGA).

ChatGPT got **35.93%** of turns right when answering directly and **44.44%** when it explained each turn. In Table 4 we also tried asking it to understand the conversation first (**36.52%**) or summarize it (**40.98%**). A summary can preserve both times while leaving out the fact that one replaced the other.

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
<p>MultiWOZ checks all the fields. STARv2 asks what the assistant should do next, such as asking for a missing date, and reports weighted F1.</p>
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
<p>Four examples work slightly better than self-explanation for choosing a reply on MuTual. Self-explanation leads on MELD’s emotion recognition task.</p>
</div>
</div>

## A different model, a different result

On MuTual, asking Llama 2-70B-Chat to explain each turn reduced accuracy from **56.09% to 45.26%**. The ChatGPT results also come with a caveat. We used temperature 0 for direct answers and 1 for self-explanation to encourage more varied explanations. Since both the prompt and the sampling settings changed, we can’t attribute the full difference to the wording alone.

Even the strongest result here left more than half the MultiWOZ turns with at least one wrong field. Before issuing a ticket, I’d still show the traveler the final details for confirmation.

For a follow-up test, I’d keep the model settings fixed and change just the traveler’s last request. “Leave half an hour later” should replace the old departure time. “I also need to arrive by 6 p.m.” should keep the departure time and add a new requirement. That difference is what I’d want the booking assistant to catch.
