---
layout: page
last_modified_at: 2026-12-26 12:10:40 +0800
section: home
permalink: /zh/
lang: zh-Hans
title: 林廷恩 · Ting-En Lin
description: 林廷恩，阿里巴巴 Qwen-Character 研究科学家。研究大语言模型（LLM）的递归自我改进、群体偏好对齐与多模态对话，代表工作包括 HarnessRL、P-GenRM 和 OpenOmni。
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
