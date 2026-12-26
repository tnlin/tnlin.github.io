---
layout: page
last_modified_at: 2026-12-26 11:29:03 +0800
section: blog
permalink: /zh/blog/
lang: zh-Hans
title: 研究博客
description: 语言模型如何从经验中学习、处理偏好冲突，又如何与人自然对话？从具体例子出发，读懂论文里的方法、实验与开放问题。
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
