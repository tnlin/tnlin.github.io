---
layout: page
last_modified_at: 2026-12-26 12:36:35 +0800
section: blog
permalink: /zh/blog/
lang: zh-Hans
title: 研究博客
description: 林廷恩的研究博客，分享大模型自我改进、强化学习与对齐、推理与工具、模型编辑、语音视觉和对话理解背后的实验。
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
