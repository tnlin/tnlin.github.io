---
layout: page
permalink: /publications/
title: "Publications"
seo_title: "Publications & Patents · Open-Ended RL, Reward Models & Full-Duplex AI"
description: "Complete list of top-venue publications (ICLR, NeurIPS, ACL, EMNLP, KDD, TACL, AAAI, SIGIR) and granted patents by Ting-En (Tony) Lin on Open-Ended RL, Generative Reward Models, Full-Duplex Spoken Dialogue, and LLM Self-Evolution, with BibTeX and open-source code."
---

<header class="page-header">
  <h1>Publications</h1>
  <p>
    Selected peer-reviewed papers across ICLR, NeurIPS, ACL, EMNLP, KDD, TACL, and AAAI.
    For complete citation metrics, see <a href="{{ site.author.googlescholar }}" target="_blank" rel="noopener">Google Scholar</a> or <a href="{{ site.author.orcid }}" target="_blank" rel="noopener">ORCID</a>. (* denotes equal contribution)
  </p>
</header>

<div class="pub-jump-row">
  <div class="pub-jump-links">
    <a class="active" href="#papers">Papers ({{ site.data.publications.papers | size }})</a>
    <a href="#patents">Granted Patents ({{ site.data.publications.patents | size }})</a>
  </div>
  <input id="pub-search" class="search-input" type="search" placeholder="Search title, venue, keyword..." aria-label="Search publications">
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
        {% if pub.blog_url %}<a class="action-chip blog-cta" href="{{ pub.blog_url | relative_url }}">Blog (EN)</a>{% endif %}
        {% if pub.blog_zh_url %}<a class="action-chip blog-cta" href="{{ pub.blog_zh_url | relative_url }}">中文解读</a>{% endif %}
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
    <h2 id="patents-heading" class="section-title">Granted Patents ({{ site.data.publications.patents | size }})</h2>
    <a class="section-more" href="#papers">&uarr; Back to Papers</a>
  </div>
  <ul class="news-list">
    {% for pat in site.data.publications.patents %}
    <li class="news-item patent-item">
      <span class="news-date">{{ pat.year }} · Granted</span>
      <span class="news-text"><strong><a href="{{ pat.url }}" target="_blank" rel="noopener">{{ pat.number }} {{ pat.title }}</a></strong><br>{{ pat.inventors }}</span>
    </li>
    {% endfor %}
  </ul>
</section>
