---
layout: page
permalink: /publications/
title: "Publications"
seo_title: "Publications & Patents · Open-Ended RL, Reward Models & Spoken Dialogue"
description: "Complete list of top-venue publications (ICLR, NeurIPS, ACL, EMNLP, KDD, TACL, AAAI, SIGIR) and granted patents by Ting-En (Tony) Lin on Open-Ended RL, Generative Reward Models, Full-Duplex Spoken Dialogue, and LLM Self-Evolution, with BibTeX and open-source code."
---

<header class="page-header">
  <h1 data-i18n="pub.title">Publications</h1>
  <p data-lang-block="en">
    Selected peer-reviewed papers across ICLR, NeurIPS, ACL, EMNLP, KDD, TACL, and AAAI.
    For complete citation metrics, see <a href="{{ site.author.googlescholar }}" target="_blank" rel="noopener">Google Scholar</a> or <a href="{{ site.author.orcid }}" target="_blank" rel="noopener">ORCID</a>. (* denotes equal contribution)
  </p>
  <p data-lang-block="zh-Hans">
    发表于 ICLR、NeurIPS、ACL、EMNLP、KDD、TACL、AAAI 等顶会与期刊的代表性论文及授权专利。完整引用数据请见 <a href="{{ site.author.googlescholar }}" target="_blank" rel="noopener">Google Scholar</a> 或 <a href="{{ site.author.orcid }}" target="_blank" rel="noopener">ORCID</a>。（* 表示同等贡献）
  </p>
  <p data-lang-block="zh-Hant">
    發表於 ICLR、NeurIPS、ACL、EMNLP、KDD、TACL、AAAI 等頂會與期刊的代表性論文及授權專利。完整引用數據請見 <a href="{{ site.author.googlescholar }}" target="_blank" rel="noopener">Google Scholar</a> 或 <a href="{{ site.author.orcid }}" target="_blank" rel="noopener">ORCID</a>。（* 表示同等貢獻）
  </p>
</header>

<div class="pub-jump-row">
  <div class="pub-jump-links">
    <a class="active" href="#papers"><span data-i18n="pub.papers">Papers</span> ({{ site.data.publications.papers | size }})</a>
    <a href="#patents"><span data-i18n="pub.patents">Granted Patents</span> ({{ site.data.publications.patents | size }})</a>
  </div>
  <input id="pub-search" class="search-input" type="search" placeholder="Search title, venue, patent..." aria-label="Search publications and patents">
</div>

<div id="papers">
{% assign years = site.data.publications.papers | map: "year" | uniq %}
{% for yr in years %}
<section class="pub-year-group">
  <h2 class="pub-year-heading">{{ yr }}</h2>
  {% for pub in site.data.publications.papers %}
    {% if pub.year == yr %}
    <article class="pub-item">
      <div class="pub-badges">
        <span class="badge badge-venue">{{ pub.venue }}</span>
        {% if pub.honor %}<span class="badge badge-honor">{{ pub.honor }}</span>{% endif %}
        {% if pub.note %}<span class="badge badge-lang">{{ pub.note }}</span>{% endif %}
      </div>
      <h3 class="pub-title">
        <a href="{{ pub.paper_url }}" target="_blank" rel="noopener">{{ pub.title }}</a>
      </h3>
      <p class="pub-authors">{{ pub.authors }}</p>
      {% if pub.tldr %}<p class="pub-tldr">{{ pub.tldr }}</p>{% endif %}
      <div class="pub-actions">
        <a class="action-chip" href="{{ pub.paper_url }}" target="_blank" rel="noopener">Paper</a>
        {% if pub.arxiv_url %}<a class="action-chip" href="{{ pub.arxiv_url }}" target="_blank" rel="noopener">arXiv</a>{% endif %}
        {% if pub.openreview_url %}<a class="action-chip" href="{{ pub.openreview_url }}" target="_blank" rel="noopener">OpenReview</a>{% endif %}
        {% if pub.code_url %}<a class="action-chip" href="{{ pub.code_url }}" target="_blank" rel="noopener">Code</a>{% endif %}
        {% if pub.hf_url %}<a class="action-chip" href="{{ pub.hf_url }}" target="_blank" rel="noopener">Hugging Face</a>{% endif %}
        {% if pub.blog_url %}<a class="action-chip blog-cta" href="{{ pub.blog_url | relative_url }}"{% if pub.blog_slug %} data-blog-slug="{{ pub.blog_slug }}"{% endif %} data-i18n="common.blog">Blog</a>{% endif %}
        {% if pub.bibtex %}<button class="action-chip" type="button" data-bib-toggle="bib-{{ pub.id }}">BibTeX</button>{% endif %}
      </div>
      {% if pub.bibtex %}
      <div id="bib-{{ pub.id }}" class="bibtex-drawer">
        <button class="copy-btn" type="button" data-copy-target="code-{{ pub.id }}">Copy</button>
        <pre id="code-{{ pub.id }}">{{ pub.bibtex | strip }}</pre>
      </div>
      {% endif %}
    </article>
    {% endif %}
  {% endfor %}
</section>
{% endfor %}
</div>

<section id="patents" class="section-block" aria-labelledby="patents-heading">
  <div class="section-head">
    <h2 id="patents-heading" class="section-title"><span data-i18n="pub.patents">Granted Patents</span> ({{ site.data.publications.patents | size }})</h2>
    <a class="section-more" href="#papers" data-i18n="pub.backTop">&uarr; Back to Papers</a>
  </div>
  <ul class="patent-list">
    {% for pat in site.data.publications.patents %}
    <li class="patent-item">
      <div class="patent-meta">
        <a class="patent-num" href="{{ pat.url }}" target="_blank" rel="noopener">{{ pat.number }}</a>
        <span class="patent-year">{{ pat.year }} · <span data-i18n="pub.granted">Granted</span></span>
      </div>
      <div class="patent-body">
        <a class="patent-title" href="{{ pat.url }}" target="_blank" rel="noopener">{{ pat.title }}</a>
        <div class="patent-inventors">{{ pat.inventors }}</div>
      </div>
    </li>
    {% endfor %}
  </ul>
</section>
