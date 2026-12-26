---
layout: post
featured: false
title: "How OmniCharacter uses the conversation to decide how a line should sound"
seo_title: "OmniCharacter · How context shapes a character’s voice"
last_modified_at: 2026-12-26 12:36:35 +0800
date: 2025-07-28 09:00:00 +0800
permalink: /blog/omnicharacter/
lang: en
lang_label: "English"
venue: "ACL 2025"
read_time: "6 min read"
math: false
cover: /images/blog/omnicharacter/cover.jpg
cover_alt: "Twin sculpted theatrical masks expressing contrasting emotions connected by interwoven vocal waveforms and harmonic arcs"
description: "OmniCharacter gives its speech model access to a character’s profile and dialogue history. Five experts rated immersion and how well each reply fit the conversation."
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
  - q: "Does matching a character’s voice guarantee a good performance?"
    a: "You can recognize a friend’s voice whether they whisper or shout. To judge which delivery makes sense, you also need to know what happened in the conversation."
  - q: "How long did a voice response take?"
    a: "Table 8 reports 289 ms for OmniCharacter and 226 ms for LLaMA-Omni under the paper’s test conditions."
related_links:
- title: OpenOmni
  url: /blog/openomni/
  note: "OpenOmni supplied the starting weights for our speech and language models. How did it learn to speak?"
- title: Act-Adaptive Margin
  url: /blog/aam/
  note: "Two replies might both fit a character. How much should a reward model learn from a close vote?"
- title: P-GenRM
  url: /blog/p-genrm/
  note: "Some people like a playful reply. Others want a direct answer. Can a model learn the difference from their earlier choices?"
---

Ask a voice assistant to wish your friend a happy birthday. The first time, you tell it, “Everyone’s here. Let’s shout it together on three!”

The second time, you say, “The baby just fell asleep. Keep your voice down.”

Both times the dialogue model writes exactly the right reply.

> Happy birthday!

If the synthesizer gets just those two words and a sample of the character’s voice, its inputs are identical. **The one instruction that should change how the line sounds is in the previous turn.**

<figure class="blog-figure">
  <img width="2551" height="2262" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/intro.webp' | relative_url }}" alt="Comparison between text-based role-playing agents and OmniCharacter showing distinct vocal personas for Zhongli, Kazuha, and Raiden Shogun">
  <figcaption><strong>Fig. 1</strong>　A transcript preserves the line. The spoken versions also carry the characters’ rhythm, emphasis and tone.</figcaption>
</figure>

## Let the speech model hear about the sleeping baby

The dialogue model already knows about the baby. It reads the character profile, follows the conversation and uses a speech encoder to process the user’s voice. As it writes “Happy birthday,” it produces a series of internal representations called *hidden states*.

**OmniCharacter passes those hidden states to a smaller speech model.** The written words can stay the same while the states that accompany them change with the conversation.

Why use two models? A speech unit is a short piece of sound represented as a token. When we asked the same language model to predict both words and speech units directly, it sometimes repeated sounds or produced speech that disagreed with the text. We separated the training objectives while keeping a connection between them.

First, we train a speech adapter and a 7B language model to write replies. Then we train a linear projection and a 0.5B speech model. Each time this smaller model predicts the next speech unit, it can use both the units it has already generated and the projected dialogue states.

<figure class="blog-figure">
  <img width="2542" height="1135" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/framework.webp' | relative_url }}" alt="Architecture of OmniCharacter showing the Speech-Language Collaborative Model and the two-part Role Speech Decoder">
  <figcaption><strong>Fig. 2</strong>　The projected dialogue states carry information from earlier turns. A separate speaker embedding helps preserve the character’s voice.</figcaption>
</figure>

Finally, a conditional flow matching model turns the speech units, context, and a speaker embedding into a **mel spectrogram**, a picture of how energy at different frequencies changes over time. A vocoder turns that picture into a waveform.

In our birthday example we can keep the speaker embedding fixed. That leaves the speech model free to change the delivery while still sounding like the same person. Whether it actually lowers its voice is something we’d have to test.

## Where do we get conversations long enough to learn from?

The request to be quiet could come several turns before the birthday greeting. We needed training examples in which characters have time to develop a conversation. We gave two language models different character profiles and let them talk. A speech synthesizer trained on multiple characters’ recordings voiced the exchanges. We then checked the quality of the generated text and audio.

<figure class="blog-figure">
  <img width="2545" height="990" loading="lazy" decoding="async" src="{{ '/images/blog/omnicharacter/data.webp' | relative_url }}" alt="OmniCharacter-10K four-step data construction pipeline and dataset statistics">
  <figcaption><strong>Fig. 3</strong>　We generated conversations from character profiles, synthesized the voices and checked the resulting dialogue pairs.</figcaption>
</figure>

OmniCharacter-10K contains 9,672 training conversations and 400 test conversations, averaging 15 turns. The same 20 characters appear in both splits. That makes the test useful for measuring new interactions with familiar characters. A new character's voice is a different challenge.

## What did the listeners hear?

Five experts rated the generated speech on six dimensions, each from 1 to 10. **Immersion** asks how convincingly the voice draws you into the scene. OmniCharacter averaged **8.52**. **Appropriateness** asks how well the reply fits the conversation and what the user wanted. The average there was **5.63**.

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">Results</div>
      <div class="widget-title">How convincing was the voice? How well did the reply fit?</div>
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
    <p>The same five experts rated how well each reply fit the context and the user’s intent, out of 10 (Table 5).</p>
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

Compared with LLaMA-Omni, the gain was 3.84 points for immersion and 0.85 for appropriateness. The small panel and differences between the two systems make it hard to say how much of either gain came from the extra context.

We also trained a version without audio. On CharacterEval, a benchmark of **written** replies to characters outside the training set, the overall scores were 3.206 without audio and 3.221 with it. A text benchmark cannot tell us which performance a listener would choose.

The birthday greeting is an illustration. To test it directly, I’d ask the model to say “Happy birthday” in the same character’s voice after each of the two instructions. I’d play the recordings in random order and ask listeners which one came after the warning about the sleeping baby. Then I’d repeat the test with the dialogue history hidden from the speech model. How much harder does the choice get?

Read the full ACL 2025 paper on [arXiv:2505.20277](https://arxiv.org/abs/2505.20277) or explore the **OmniCharacter-10K** dataset on [Hugging Face](https://huggingface.co/datasets/Tongyi-ConvAI/OmniCharacter).
