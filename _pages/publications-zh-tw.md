---
layout: page
last_modified_at: 2026-12-26 12:10:40 +0800
section: publications
permalink: /zh-tw/publications/
lang: zh-Hant
title: 論文與專利
description: 林廷恩的論文、預印本、專書與已核准專利，附程式碼、資料、研究文章與 BibTeX 引用。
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
