---
layout: page
last_modified_at: 2026-12-26 11:50:07 +0800
section: home
permalink: /
lang: en
title: Ting-En Lin
description: Ting-En Lin (林廷恩) studies recursive self-improvement in large language models (LLMs), collective alignment, and multimodal dialogue at Qwen-Character, Alibaba Group.
redirect_from:
- /about/
- /about.html
- /cv/
translations:
- label: English
  lang: en
  url: /
- label: 简体中文
  lang: zh-Hans
  url: /zh/
- label: 繁體中文
  lang: zh-Hant
  url: /zh-tw/
hreflangs:
- lang: en
  url: /
- lang: zh-Hans
  url: /zh/
- lang: zh-Hant
  url: /zh-tw/
- lang: x-default
  url: /
---
{% assign lang = page.lang | default: 'en' %}
{% assign ui = site.data.labels[lang] %}
{% include home.html %}
