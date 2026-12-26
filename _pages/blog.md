---
layout: page
last_modified_at: 2026-12-26 12:10:40 +0800
section: blog
permalink: /blog/
lang: en
title: Research Blog
description: Ting-En Lin writes about experiments in LLM self-improvement, reinforcement learning, model editing, reasoning, multimodal AI and dialogue.
translations:
- label: English
  lang: en
  url: /blog/
- label: 简体中文
  lang: zh-Hans
  url: /zh/blog/
- label: 繁體中文
  lang: zh-Hant
  url: /zh-tw/blog/
hreflangs:
- lang: en
  url: /blog/
- lang: zh-Hans
  url: /zh/blog/
- lang: zh-Hant
  url: /zh-tw/blog/
- lang: x-default
  url: /blog/
---
{% assign lang = page.lang | default: 'en' %}
{% assign ui = site.data.labels[lang] %}
{% include blog.html %}
