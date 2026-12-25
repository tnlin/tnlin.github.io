---
layout: page
permalink: /blog/
title: "Research Blog"
seo_title: "Research Blog · Open-Ended RL, Reward Models & Conversational AI"
description: "Accessible, illustrated deep-dives into our ICLR, NeurIPS, ACL, and KDD papers in English, Simplified Chinese (简体中文), and Traditional Chinese (繁體中文) — starting with HarnessRL (ICLR 2027) and P-GenRM (ICLR 2026 Oral)."
---

<header class="page-header">
  <h1>Research Blog</h1>
  <p>
    Accessible, visual walkthroughs of our research on open-ended reinforcement learning, personalized generative reward models, and full-duplex conversational AI — written in <strong>English</strong> alongside <strong>简体中文</strong> and <strong>繁體中文</strong> editions.
  </p>
</header>

<div class="filter-toolbar">
  <div class="filter-tabs" role="tablist" aria-label="Filter blog posts by language">
    <button class="filter-btn active" type="button" data-blog-lang="all">All Editions</button>
    <button class="filter-btn" type="button" data-blog-lang="en">English (Primary)</button>
    <button class="filter-btn" type="button" data-blog-lang="zh-Hans">简体中文</button>
    <button class="filter-btn" type="button" data-blog-lang="zh-Hant">繁體中文</button>
  </div>
</div>

<div class="blog-grid blog-grid--three">
  {% for post in site.posts %}
  <article class="blog-card" data-card-lang="{{ post.lang | default: 'en' }}">
    {% if post.cover %}
    <a class="blog-card-cover" href="{{ post.url | relative_url }}">
      <img src="{{ post.cover | relative_url }}" alt="{{ post.cover_alt | default: post.title | escape }}">
    </a>
    {% endif %}
    <div class="blog-card-body">
      <div class="blog-card-meta">
        {% if post.venue %}<span class="badge badge-venue">{{ post.venue }}</span>{% endif %}
        {% if post.honor %}<span class="badge badge-honor">{{ post.honor }}</span>{% endif %}
        <span class="badge badge-lang">{{ post.lang_label | default: "English" }}</span>
      </div>
      <h2 class="blog-card-title">
        <a href="{{ post.url | relative_url }}">{{ post.title }}</a>
      </h2>
      <p class="blog-card-desc">{{ post.description }}</p>
      <div class="blog-card-langs">
        <a class="lang-chip active" href="{{ post.url | relative_url }}">
          {% if post.lang == "zh-Hans" %}阅读全文 &rarr;{% elsif post.lang == "zh-Hant" %}閱讀全文 &rarr;{% else %}Read Deep-Dive &rarr;{% endif %}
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
