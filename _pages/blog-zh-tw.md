---
layout: page
last_modified_at: 2026-12-26 12:36:35 +0800
section: blog
permalink: /zh-tw/blog/
lang: zh-Hant
title: 研究部落格
description: 林廷恩的研究部落格，分享大型語言模型自我改進、強化學習與對齊、推理與工具、模型編輯、語音視覺和對話理解背後的實驗。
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
