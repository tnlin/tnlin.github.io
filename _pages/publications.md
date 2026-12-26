---
layout: page
last_modified_at: 2026-12-26 12:10:40 +0800
section: publications
permalink: /publications/
lang: en
title: Publications
description: Papers, preprints, a book and patents by Ting-En Lin, with links to code, data, research articles and BibTeX.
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
