---
layout: page
last_modified_at: 2026-12-26 11:29:03 +0800
section: publications
permalink: /publications/
lang: en
title: Publications
description: Ting-En Lin’s papers, code, datasets, and BibTeX on recursive self-improvement, reinforcement learning, alignment, and multimodal dialogue.
translations:
- label: English
  lang: en
  url: /publications/
- label: 简体中文
  lang: zh-Hans
  url: /zh/publications/
- label: 繁體中文
  lang: zh-Hant
  url: /zh-tw/publications/
hreflangs:
- lang: en
  url: /publications/
- lang: zh-Hans
  url: /zh/publications/
- lang: zh-Hant
  url: /zh-tw/publications/
- lang: x-default
  url: /publications/
---
{% assign lang = page.lang | default: 'en' %}
{% assign ui = site.data.labels[lang] %}
{% include publications.html %}
