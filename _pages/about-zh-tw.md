---
layout: page
last_modified_at: 2026-12-26 12:10:40 +0800
section: home
permalink: /zh-tw/
lang: zh-Hant
title: 林廷恩 · Ting-En Lin
description: 林廷恩，阿里巴巴 Qwen-Character 研究科學家。研究大型語言模型（LLM）的遞迴自我改進、群體偏好對齊與多模態對話，代表作包括 HarnessRL、P-GenRM 和 OpenOmni。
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
