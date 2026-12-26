---
layout: page
permalink: /blog/
title: "Blog"
description: "Research blog posts on open-ended reinforcement learning, personalized generative reward models, and full-duplex spoken dialogue by Ting-En (Tony) Lin."
---

<header class="page-header">
  <h1 data-i18n="blog.title">Research Blog</h1>
  <p data-lang-block="en">
    Research notes and technical walkthroughs across all peer-reviewed papers — spanning open-ended RL, generative reward modeling, spoken &amp; multimodal dialogue, self-evolution, and open-world NLP.
  </p>
  <p data-lang-block="zh-Hans">
    涵盖全部已录用论文的研究博客与技术拆解——涉及开放式强化学习、生成式奖励模型、语音与多模态交互、模型演化编辑与开放世界自然语言理解。
  </p>
  <p data-lang-block="zh-Hant">
    涵蓋全部已錄用論文的研究部落格與技術解析——橫跨開放式強化學習、生成式獎勵模型、語音與多模態互動、模型演化編輯與開放世界自然語言理解。
  </p>
</header>

<div class="filter-toolbar">
  <div class="filter-tabs" role="tablist" aria-label="Filter posts by research topic">
    <button class="filter-btn active" type="button" data-blog-cat="all" data-i18n="cat.all">All</button>
    <button class="filter-btn" type="button" data-blog-cat="rl" data-i18n="cat.rl">Reinforcement Learning</button>
    <button class="filter-btn" type="button" data-blog-cat="rm" data-i18n="cat.rm">Reward Modeling</button>
    <button class="filter-btn" type="button" data-blog-cat="speech" data-i18n="cat.speech">Spoken &amp; Multimodal</button>
    <button class="filter-btn" type="button" data-blog-cat="editing" data-i18n="cat.editing">Evolution &amp; Editing</button>
    <button class="filter-btn" type="button" data-blog-cat="open-world" data-i18n="cat.openworld">Open-World NLP</button>
  </div>
  <input id="blog-search" class="search-input" type="search" placeholder="Search posts..." aria-label="Search blog posts">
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
        <a class="lang-chip" href="{{ post.paper_url }}" target="_blank" rel="noopener">{% if post.paper_url contains 'arxiv.org' %}arXiv{% else %}Paper{% endif %}</a>
        {% endif %}
        {% if post.code_url %}
        <a class="lang-chip" href="{{ post.code_url }}" target="_blank" rel="noopener">Code</a>
        {% endif %}
      </div>
    </div>
  </article>
  {% endfor %}
</div>
