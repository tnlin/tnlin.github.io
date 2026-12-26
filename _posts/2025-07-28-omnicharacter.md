---
layout: post
featured: false
category_key: speech
category_label: "Spoken & Multimodal"
title: "OmniCharacter gives a voice actor the context behind a line"
seo_title: "OmniCharacter (ACL 2025): Immersive Speech-Language Role-Playing Agents with 289ms Latency"
subtitle: "A character can sound like the right person and still deliver a line all wrong. What information should reach the speech synthesizer?"
card_summary: "A character can sound like the right person and still deliver a line all wrong. What information should reach the speech synthesizer?"
last_modified_at: 2026-12-26 11:29:03 +0800
date: 2025-07-28 09:00:00 +0800
permalink: /blog/omnicharacter/
lang: en
lang_label: "English"
venue: "ACL 2025"
read_time: "6 min read"
math: false
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "Twin sculpted theatrical masks expressing contrasting emotions connected by interwoven vocal waveforms and harmonic arcs"
description: "OmniCharacter gives its speech decoder access to the role and conversation. Five listeners scored the resulting voices on six dimensions, from clarity to immersion."
keywords: ["OmniCharacter", "Role-Playing Agents", "Speech-Language Model", "Character AI", "Voice Persona", "CharacterEval", "ACL 2025", "Ting-En Lin"]
tags: ["Role-Playing Agent", "Speech-Language", "Character AI", "ACL 2025"]
publication: omnicharacter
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
  - q: "Does a high voice similarity score settle this question?"
    a: "The same speaker can sound relieved or annoyed. Voice identity alone cannot distinguish those readings."
  - q: "How fast was the model?"
    a: "Table 8 reports 289 ms for OmniCharacter and 226 ms for LLaMA-Omni under the paper’s test conditions."
related_links:
- title: OpenOmni
  url: /blog/openomni/
  note: A model learns to read a departure board from written questions. Can it find the right gate when a traveler asks aloud?
- title: Act-Adaptive Margin
  url: /blog/aam/
  note: A line of dialogue can win by a hair or because the other reply breaks character entirely. Both comparisons leave the same label in a preference dataset.
- title: P-GenRM
  url: /blog/p-genrm/
  note: You usually compare flights in detail. Your phone is about to die. Can a reward model tell which preference matters now?
---

Try reading this line twice.

> You're late.

The first time, you're a stationmaster with a timetable in hand. The second time, you're that same stationmaster after a missing colleague has walked in alive.

The words can stay the same. The speaker's identity can stay the same. Almost everything you want to hear in the voice has changed.

That is a difficult case for an assistant that sends only the final sentence and a voice sample to a text-to-speech system. Both inputs are identical across the two scenes. **By the time the synthesizer got the line, it had lost the story.**

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/intro.png' | relative_url }}" alt="Comparison between text-based role-playing agents and OmniCharacter showing distinct vocal personas for Zhongli, Kazuha, and Raiden Shogun">
  <figcaption><strong>Fig. 1</strong>　Listen in your head to each character. What could a voice actor infer from the conversation that a synthesizer reading the last sentence would miss?</figcaption>
</figure>

## What would you tell the actor?

Imagine writing two sets of directions for the same line.

| What the actor needs | Routine delay | Unexpected reunion |
|---|---|---|
| Who is speaking? | Stationmaster | Stationmaster |
| What happened? | A shift started late | A missing colleague came home |
| How might the line sound? | Clipped, with stress on “late” | A breath before the words, a softer ending |

These are possible readings of our example. They expose a design choice. A voice sample can tell the synthesizer who is speaking. How do we tell it what just happened without making someone write stage directions for every reply?

## Pass the story along with the line

In **OmniCharacter**, a dialogue model reads the role profile and conversation history, and can also listen to the user through a speech encoder. As it writes a reply, its internal representations contain information about how the reply came about. We give a smaller speech model access to those representations. In effect, the dialogue itself supplies the direction.

Why use two models? A speech unit is a short piece of sound represented as a token. When we asked the same language model to predict both words and speech units directly, it sometimes repeated sounds or produced speech that disagreed with the text. We separated the training objectives while keeping a connection between them.

First, we train a speech adapter and a 7B language model to write replies. Then we train a linear projection and a 0.5B speech model. Each time this smaller model predicts the next speech unit, it can use both the units it has already generated and the projected dialogue states.

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/framework.png' | relative_url }}" alt="Architecture of OmniCharacter showing the Speech-Language Collaborative Model and the two-part Role Speech Decoder">
  <figcaption><strong>Fig. 2</strong>　Trace the two routes into the speech synthesis module. One carries information about the scene. The speaker embedding carries information about whose voice to produce.</figcaption>
</figure>

Finally, a conditional flow matching model turns the speech units, context, and a speaker embedding into a **mel spectrogram**, a picture of how energy at different frequencies changes over time. A vocoder turns that picture into a waveform.

Go back to the stationmaster. We can keep the speaker embedding fixed while the dialogue states change from the first scene to the second. The model now has access to the missing cue. Whether it actually expresses relief is a question for a listener.

## What if the key detail came ten turns ago?

Relief might only make sense because of a promise made ten turns ago. To create training examples with that kind of history, we gave two language models separate profiles and had them talk. We synthesized speech for those exchanges using a multi-speaker system trained with character recordings, then checked the generated material.

<figure class="blog-figure">
  <img src="{{ '/images/blog/omnicharacter/data.png' | relative_url }}" alt="OmniCharacter-10K four-step data construction pipeline and dataset statistics">
  <figcaption><strong>Fig. 3</strong>　Read the stages from profile creation to quality checks. The dialogue and its performance are generated in separate steps, so both can introduce errors.</figcaption>
</figure>

OmniCharacter-10K contains 9,672 training conversations and 400 test conversations, averaging 15 turns. The same 20 characters appear in both splits. That makes the test useful for measuring new interactions with familiar characters. A new character's voice is a different challenge.

## What did the listeners hear?

Five experts scored generated speech on six dimensions from 1 to 10. Start with **Immersion**, then try **Fit**. Immersion asks whether the voice draws you into the role. Appropriateness asks whether the performance suits the moment. On the same test, the model scored 8.52 for immersion and 5.63 for appropriateness. A voice can draw a listener in while still landing awkwardly in a particular scene.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Read the results</div>
      <div class="widget-title">One voice, several ways to judge it</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="human">Immersion</button>
      <button class="w-btn" type="button" data-w-tab="fit">Fit</button>
      <button class="w-btn" type="button" data-w-tab="speechif">Style</button>
      <button class="w-btn" type="button" data-w-tab="ceval">CharacterEval</button>
      <button class="w-btn" type="button" data-w-tab="social">SocialBench</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="human">
    <p>Five expert listeners, 1–10 scale (Table 5).</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>8.52</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:85.20%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>4.68</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:46.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>3.64</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:36.40%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="fit">
    <p>Appropriateness, same panel and scale (Table 5).</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>5.63</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:56.30%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>4.78</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>4.23</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:42.30%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="speechif">
    <p>Speech-to-speech instruction following, style judged by ChatGPT (Table 4).</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>2.55</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:51.00%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>LLaMA-Omni</span><strong>2.38</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:47.60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>SpeechGPT</span><strong>1.85</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:37.00%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="ceval">
    <p>Overall written role-play score (Table 2).</p>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>3.221</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:64.42%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Without audio</span><strong>3.206</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:64.12%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen2.5-7B-Instruct</span><strong>2.804</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:56.08%"></div></div></div>
  </div>
  <div class="w-panel" data-w-panel="social">
    <p>Overall SocialBench score (Table 3).</p>
    <div class="bar-row"><div class="bar-meta"><span>Qwen-14B-Chat</span><strong>62.80</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:62.80%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>OmniCharacter</span><strong>58.53</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val warm" style="width:58.53%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Qwen-7B-Chat</span><strong>56.93</strong></div><div class="bar-track" aria-hidden="true"><div class="bar-val" style="width:56.93%"></div></div></div>
  </div>
</div>

The difference from LLaMA-Omni on immersion was 3.84 points. On appropriateness it was only 0.85. Those numbers come from a small expert panel. And the models differ in more ways than the information sent to the decoder.

A separate comparison stripped audio out of training and evaluated **written** replies on CharacterEval, whose characters differ from the training set. The overall score moved from 3.206 without audio to 3.221 with it. The two tests use different characters and scoring scales. For someone building a voice assistant, the practical point is to include a listening test even when a text benchmark looks encouraging.

Here's the listening test I'd try next. Keep the actor, line, and volume fixed. Play both readings to listeners who know the two backstories, without telling them which is which. Can they match each recording to its scene? That would reveal whether the story survived the trip through the synthesizer.

Read the full ACL 2025 paper on [arXiv:2505.20277](https://arxiv.org/abs/2505.20277) or explore the **OmniCharacter-10K** dataset on [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter).
