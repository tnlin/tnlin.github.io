---
layout: page
last_modified_at: 2026-12-26 11:29:03 +0800
section: blog
permalink: /blog/
lang: en
title: Research Blog
description: How do language models learn from experience, handle conflicting preferences, and hold a conversation? Explore the methods, evidence, and open questions behind our papers.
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
