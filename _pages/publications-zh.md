---
layout: page
last_modified_at: 2026-12-26 11:29:03 +0800
section: publications
permalink: /zh/publications/
lang: zh-Hans
title: 论文与专利
description: 林廷恩的论文、预印本、专著与授权专利。查找大模型自我演化、强化学习、偏好对齐和多模态对话的论文解读、代码、数据与 BibTeX 引用。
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
