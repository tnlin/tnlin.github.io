---
layout: page
permalink: /blog/
title: "Blog"
seo_title: "Research Blog · Open-Ended RL, Reward Modeling & Spoken Dialogue"
description: "Research blog posts on open-ended reinforcement learning, personalized generative reward models, and full-duplex spoken dialogue by Ting-En (Tony) Lin."
---

<header class="page-header">
  <h1 data-i18n="blog.title">Research Blog</h1>
  <p data-lang-block="en">
    Research notes and technical walkthroughs on open-ended reinforcement learning, generative reward modeling, and full-duplex spoken dialogue.
  </p>
  <p data-lang-block="zh-Hans">
    面向开放式强化学习、生成式奖励模型与全双工口语对话的研究博客与技术拆解。
  </p>
  <p data-lang-block="zh-Hant">
    面向開放式強化學習、生成式獎勵模型與全雙工口語對話的研究部落格與技術解析。
  </p>
</header>

<div class="filter-toolbar">
  <div class="filter-tabs" role="tablist" aria-label="Filter posts by research topic">
    <button class="filter-btn active" type="button" data-blog-cat="all" data-i18n="cat.all">All</button>
    <button class="filter-btn" type="button" data-blog-cat="rl" data-i18n="cat.rl">Reinforcement Learning</button>
    <button class="filter-btn" type="button" data-blog-cat="rm" data-i18n="cat.rm">Reward Modeling</button>
    <button class="filter-btn" type="button" data-blog-cat="editing" data-i18n="cat.editing">Model Editing</button>
    <button class="filter-btn" type="button" data-blog-cat="speech" data-i18n="cat.speech">Spoken Dialogue</button>
  </div>
</div>

<div class="blog-grid blog-grid--three">
  {% for post in site.posts %}
  <article class="blog-card" data-card-lang="{{ post.lang | default: 'en' }}" data-card-cat="{{ post.category_key | default: 'rl' }}">
    {% if post.cover %}
    <a class="blog-card-cover" href="{{ post.url | relative_url }}">
      <img src="{{ post.cover | relative_url }}" alt="{{ post.cover_alt | default: post.title | escape }}">
    </a>
    {% endif %}
    <div class="blog-card-body">
      <div class="blog-card-meta">
        {% if post.category_label %}<span class="badge badge-category">{{ post.category_label }}</span>{% endif %}
        {% if post.venue %}<span class="badge badge-venue">{{ post.venue }}</span>{% endif %}
        {% if post.honor %}<span class="badge badge-honor">{{ post.honor }}</span>{% endif %}
      </div>
      <h2 class="blog-card-title">
        <a href="{{ post.url | relative_url }}">{{ post.title }}</a>
      </h2>
      <p class="blog-card-desc">{{ post.card_summary | default: post.subtitle }}</p>
      <div class="blog-card-langs">
        <a class="lang-chip active" href="{{ post.url | relative_url }}">
          {% if post.lang == "zh-Hans" %}阅读全文 &rarr;{% elsif post.lang == "zh-Hant" %}閱讀全文 &rarr;{% else %}Read &rarr;{% endif %}
        </a>
        {% if post.paper_url %}
        <a class="lang-chip" href="{{ post.paper_url }}" target="_blank" rel="noopener">arXiv</a>
        {% endif %}
        {% if post.code_url %}
        <a class="lang-chip" href="{{ post.code_url }}" target="_blank" rel="noopener">Code</a>
        {% endif %}
      </div>
    </div>
  </article>
  {% endfor %}
</div>
