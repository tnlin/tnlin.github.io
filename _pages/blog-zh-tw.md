---
layout: page
last_modified_at: 2026-12-26 11:29:03 +0800
section: blog
permalink: /zh-tw/blog/
lang: zh-Hant
title: 研究部落格
description: 語言模型如何從經驗中學習、處理偏好衝突，又如何與人自然對話？從具體例子出發，讀懂論文裡的方法、實驗與開放問題。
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
