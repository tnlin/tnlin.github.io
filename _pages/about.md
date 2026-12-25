---
layout: page
permalink: /
title: "Ting-En (Tony) Lin"
seo_title: "Ting-En (Tony) Lin (林廷恩) · Research Scientist | RL, Reward Models & Full-Duplex AI"
description: "Ting-En (Tony) Lin (林廷恩) is a Research Scientist at Qwen-Character, Alibaba Group, focusing on Open-Ended RL (HarnessRL, ICLR 2027), Personalized Generative Reward Models (P-GenRM, ICLR 2026 Oral), Subjective Reward Modeling (AAM, ACL 2026 Oral), and Full-Duplex Spoken Dialogue (Duplex Conversation, KDD 2022; OpenOmni, NeurIPS 2025)."
redirect_from:
  - /about/
  - /about.html
  - /cv/
---

<section class="hero">
  <img class="hero-avatar" src="{{ '/images/profile-TonyLin-2019.jpg' | relative_url }}" alt="Ting-En (Tony) Lin portrait">
  <div>
    <p class="hero-eyebrow">Research Scientist · Qwen-Character, Alibaba Group</p>
    <h1 class="hero-title">Ting-En (Tony) Lin <span class="zh-sub">林廷恩</span></h1>
    <p class="hero-bio">
      I am a Research Scientist at <a href="https://qwen.ai/" target="_blank" rel="noopener"><strong>Qwen-Character, Alibaba Group</strong></a>.
      My research spans <strong>Open-Ended Reinforcement Learning</strong>, <strong>Personalized &amp; Generative Reward Modeling</strong>, <strong>Full-Duplex Spoken Dialogue</strong>, and <strong>Multimodal Character AI</strong>.
      Previously, I received my MPhil in Computer Science and Technology from <a href="https://www.tsinghua.edu.cn/en/" target="_blank" rel="noopener">Tsinghua University</a> (advised by Prof. <a href="https://thuiar.github.io/" target="_blank" rel="noopener">Hua Xu</a>) and my B.S. in Electrical and Computer Engineering from National Chiao Tung University (NCTU / NYCU).
    </p>
    <div class="hero-links">
      <a class="link-pill primary" href="{{ '/blog/' | relative_url }}">Research Blog</a>
      <a class="link-pill" href="{{ '/publications/' | relative_url }}">Publications</a>
      <a class="link-pill" href="{{ site.author.googlescholar }}" target="_blank" rel="noopener">Google Scholar</a>
      <a class="link-pill" href="https://github.com/{{ site.author.github }}" target="_blank" rel="noopener">GitHub</a>
      <a class="link-pill" href="{{ site.author.huggingface }}" target="_blank" rel="noopener">Hugging Face</a>
      <a class="link-pill" href="{{ site.author.orcid }}" target="_blank" rel="noopener">ORCID</a>
      <a class="link-pill" href="https://twitter.com/{{ site.author.twitter }}" target="_blank" rel="noopener">X / Twitter</a>
      <a class="link-pill" href="mailto:{{ site.author.email }}">Email</a>
    </div>
    <div class="affil-strip" aria-label="Affiliations">
      <img src="{{ '/images/logo-Tongyi.png' | relative_url }}" alt="Tongyi Lab / Qwen">
      <img src="{{ '/images/logo-alibaba.jpg' | relative_url }}" alt="Alibaba Group">
      <img src="{{ '/images/logo-thu.jpg' | relative_url }}" alt="Tsinghua University">
      <img src="{{ '/images/logo-nctu.png' | relative_url }}" alt="National Chiao Tung University">
    </div>
  </div>
</section>

<section class="section-block" aria-labelledby="pillars-heading">
  <div class="section-head">
    <h2 id="pillars-heading" class="section-title">Research Pillars</h2>
    <a class="section-more" href="{{ '/publications/' | relative_url }}">All publications &rarr;</a>
  </div>
  <div class="pillars-grid">
    <div class="pillar-card">
      <span class="pillar-num">01 · RL &amp; Reward Modeling</span>
      <h3>Open-Ended RL &amp; Generative Reward Models</h3>
      <p>Moving post-training beyond static verifiers: co-evolving RL training harnesses, personalized generative reward models with test-time user scaling, and dynamic margin calibration for subjective alignment.</p>
      <div class="pillar-papers">
        <strong>Key works:</strong> <a href="{{ '/blog/harnessrl/' | relative_url }}">HarnessRL</a> (ICLR'27), <a href="{{ '/blog/p-genrm/' | relative_url }}">P-GenRM</a> (ICLR'26 Oral, Top 1%), AAM (ACL'26 Oral, Top 3%), STRIDE (NeurIPS'26), DAIF (TACL'25).
      </div>
    </div>

    <div class="pillar-card">
      <span class="pillar-num">02 · Full-Duplex &amp; Omnimodal AI</span>
      <h3>Full-Duplex Spoken Dialogue &amp; Character AI</h3>
      <p>Pioneered industrial full-duplex spoken dialogue in 2022 — formalizing user state detection, backchanneling, and barge-in handling (-50% latency) — evolving into speech-text pre-training, benchmarks, and emotional omnimodal LLMs.</p>
      <div class="pillar-papers">
        <strong>Lineage:</strong> <a href="https://arxiv.org/abs/2205.15060" target="_blank" rel="noopener">Duplex Conversation</a> (KDD'22) &rarr; SPECTRA (ACL'23) &rarr; SpokenWOZ (NeurIPS'23) &rarr; OpenOmni (NeurIPS'25) &rarr; OmniCharacter (ACL'25).
      </div>
    </div>

    <div class="pillar-card">
      <span class="pillar-num">03 · Self-Evolution &amp; Open-World NLP</span>
      <h3>LLM Self-Evolution &amp; Knowledge Editing</h3>
      <p>Enabling models to autonomously evolve data and capabilities, resolve inter-domain knowledge conflicts during multi-task editing, and detect/discover unknown intents in open-world dialogue.</p>
      <div class="pillar-papers">
        <strong>Key works:</strong> Self-Evolution Survey (2024), MuEdit (NeurIPS'26), MMEvol (ACL'25), Masked Thought (ACL'24), DeepUnk / CDAC+ / ADB (ACL'19, AAAI'20–21).
      </div>
    </div>
  </div>
</section>

<section class="section-block" aria-labelledby="featured-blog-heading">
  <div class="section-head">
    <h2 id="featured-blog-heading" class="section-title">Featured Research Deep-Dives</h2>
    <a class="section-more" href="{{ '/blog/' | relative_url }}">View all posts &rarr;</a>
  </div>
  <div class="blog-grid">
    <article class="blog-card">
      <a class="blog-card-cover" href="{{ '/blog/harnessrl/' | relative_url }}">
        <img src="{{ '/images/blog/harnessrl/cover.jpg' | relative_url }}" alt="HarnessRL editorial illustration">
      </a>
      <div class="blog-card-body">
        <div class="blog-card-meta">
          <span class="badge badge-venue">ICLR 2027</span>
          <span class="badge badge-gain">+3.1 OOD · ~2× Faster</span>
        </div>
        <h3 class="blog-card-title">
          <a href="{{ '/blog/harnessrl/' | relative_url }}">Why Static Rubrics Fail in Open-Ended RL — And How HarnessRL Co-Evolves the Training Harness</a>
        </h3>
        <p class="blog-card-desc">
          61.6% of rollout pairs in rubric-based GRPO fail via blind, saturated, or spurious rewards. HarnessRL co-evolves task sampling, rollout guidance, and rubrics via memory + a Just-in-Time Critic.
        </p>
        <div class="blog-card-langs">
          <a class="lang-chip active" href="{{ '/blog/harnessrl/' | relative_url }}">English</a>
          <a class="lang-chip" href="{{ '/blog/harnessrl-zh/' | relative_url }}">简体中文</a>
          <a class="lang-chip" href="{{ '/blog/harnessrl-zh-tw/' | relative_url }}">繁體中文</a>
        </div>
      </div>
    </article>

    <article class="blog-card">
      <a class="blog-card-cover" href="{{ '/blog/p-genrm/' | relative_url }}">
        <img src="{{ '/images/blog/p-genrm/cover.jpg' | relative_url }}" alt="P-GenRM editorial illustration">
      </a>
      <div class="blog-card-body">
        <div class="blog-card-meta">
          <span class="badge badge-venue">ICLR 2026</span>
          <span class="badge badge-honor">Oral · Top 1%</span>
          <span class="badge badge-gain">8B Beats 70B &amp; o3</span>
        </div>
        <h3 class="blog-card-title">
          <a href="{{ '/blog/p-genrm/' | relative_url }}">One Reward Model Cannot Fit All: P-GenRM &amp; Test-Time User-Based Scaling</a>
        </h3>
        <p class="blog-card-desc">
          The first personalized generative reward model turning hybrid user signals into dynamic personas &amp; rubrics, plus collaborative-filtering-inspired user prototype scaling for cold-start users.
        </p>
        <div class="blog-card-langs">
          <a class="lang-chip active" href="{{ '/blog/p-genrm/' | relative_url }}">English</a>
          <a class="lang-chip" href="{{ '/blog/p-genrm-zh/' | relative_url }}">简体中文</a>
          <a class="lang-chip" href="{{ '/blog/p-genrm-zh-tw/' | relative_url }}">繁體中文</a>
        </div>
      </div>
    </article>
  </div>
</section>

<section class="section-block" aria-labelledby="news-heading">
  <div class="section-head">
    <h2 id="news-heading" class="section-title">Latest News</h2>
  </div>
  <ul class="news-list">
    <li class="news-item">
      <span class="news-date">Dec 2026</span>
      <span class="news-text"><strong><a href="https://arxiv.org/abs/2610.26426" target="_blank" rel="noopener">HarnessRL</a></strong> — co-evolving task sampling, rollout guidance, and rubrics for open-ended RL — is accepted at <strong>ICLR 2027</strong>! Read our <a href="{{ '/blog/harnessrl/' | relative_url }}">English</a> / <a href="{{ '/blog/harnessrl-zh/' | relative_url }}">简体中文</a> / <a href="{{ '/blog/harnessrl-zh-tw/' | relative_url }}">繁體中文</a> deep-dive.</span>
    </li>
    <li class="news-item">
      <span class="news-date">Sep 2026</span>
      <span class="news-text">Two papers — <strong><a href="https://arxiv.org/abs/2611.14910" target="_blank" rel="noopener">MuEdit</a></strong> (multi-task knowledge editing) and <strong><a href="https://arxiv.org/abs/2605.18851" target="_blank" rel="noopener">STRIDE</a></strong> (learnable stepwise feedback for LLM reasoning) — are accepted at <strong>NeurIPS 2026</strong>!</span>
    </li>
    <li class="news-item">
      <span class="news-date">May 2026</span>
      <span class="news-text"><strong><a href="https://aclanthology.org/2026.acl-long.710/" target="_blank" rel="noopener">Act-Adaptive Margin (AAM)</a></strong> on dynamically calibrating reward models for subjective ambiguity is accepted as an <strong>Oral (Top 3%)</strong> at <strong>ACL 2026</strong>!</span>
    </li>
    <li class="news-item">
      <span class="news-date">Jan 2026</span>
      <span class="news-text"><strong><a href="https://arxiv.org/abs/2602.12116" target="_blank" rel="noopener">P-GenRM</a></strong>, the first personalized generative reward model with test-time user-based scaling, is accepted as an <strong>Oral (Top 1%)</strong> at <strong>ICLR 2026</strong>! Read our <a href="{{ '/blog/p-genrm/' | relative_url }}">English</a> / <a href="{{ '/blog/p-genrm-zh/' | relative_url }}">简体中文</a> / <a href="{{ '/blog/p-genrm-zh-tw/' | relative_url }}">繁體中文</a> blog post.</span>
    </li>
    <li class="news-item">
      <span class="news-date">Oct 2025</span>
      <span class="news-text"><strong><a href="https://help.aliyun.com/zh/model-studio/role-play" target="_blank" rel="noopener">Qwen-Character</a></strong>, our model for immersive role-playing, emotional support, and plot advancement, is publicly available on Alibaba Cloud!</span>
    </li>
    <li class="news-item">
      <span class="news-date">Sep 2025</span>
      <span class="news-text"><strong><a href="https://arxiv.org/abs/2501.04561" target="_blank" rel="noopener">OpenOmni</a></strong> (zero-shot omnimodal alignment with self-aware emotional speech synthesis) is accepted at <strong>NeurIPS 2025</strong>!</span>
    </li>
    <li class="news-item">
      <span class="news-date">May 2025</span>
      <span class="news-text">Three papers — <strong><a href="https://arxiv.org/abs/2505.20277" target="_blank" rel="noopener">OmniCharacter</a></strong>, <strong><a href="https://arxiv.org/abs/2505.22172" target="_blank" rel="noopener">RPO</a></strong>, and <strong><a href="https://arxiv.org/abs/2409.05840" target="_blank" rel="noopener">MMEvol</a></strong> — are accepted to <strong>ACL 2025</strong>!</span>
    </li>
    <li class="news-item">
      <span class="news-date">Oct 2024</span>
      <span class="news-text"><strong><a href="https://direct.mit.edu/tacl/article/doi/10.1162/tacl_a_00746/128938" target="_blank" rel="noopener">DAIF</a></strong> (Diverse AI Feedback for LLM alignment) is accepted to <strong>TACL 2025</strong>.</span>
    </li>
    <li class="news-item">
      <span class="news-date">Apr 2024</span>
      <span class="news-text">Released <strong><a href="https://arxiv.org/abs/2404.14387" target="_blank" rel="noopener">A Survey on Self-Evolution of Large Language Models</a></strong>; two papers (<strong>Attention Bucket</strong> &amp; <strong>Masked Thought</strong>) accepted at <strong>ACL 2024</strong>.</span>
    </li>
    <li class="news-item">
      <span class="news-date">2023</span>
      <span class="news-text"><strong>SpokenWOZ</strong> (NeurIPS'23), <strong>UniSA</strong> (ACM MM'23), <strong>SPECTRA</strong> (ACL'23), <strong>Dial-Start</strong> (SIGIR'23), <strong>ECTG</strong> (ICASSP'23), and <strong><a href="https://tingwu.aliyun.com/" target="_blank" rel="noopener">Tongyi Tingwu</a></strong> public launch.</span>
    </li>
    <li class="news-item">
      <span class="news-date">2019–2022</span>
      <span class="news-text"><strong>UniMSE</strong> (EMNLP'22), <strong><a href="https://arxiv.org/abs/2205.15060" target="_blank" rel="noopener">Duplex Conversation</a></strong> (KDD'22 — early industrial full-duplex spoken dialogue system), <strong>DeepAligned &amp; ADB</strong> (AAAI'21), <strong>CDAC+</strong> (AAAI'20), <strong>DeepUnk</strong> (ACL'19).</span>
    </li>
  </ul>
</section>

<section class="section-block" aria-labelledby="honors-heading">
  <div class="info-grid">
    <div>
      <h2 id="honors-heading" class="section-title" style="margin-bottom: 16px;">Selected Awards</h2>
      <ul class="compact-list">
        <li><strong>Outstanding Dissertation and Graduate Award (Top 5%)</strong>, Tsinghua University, 2020.</li>
        <li><strong>Special Prize Scholarship for Overseas Students (Top 2%)</strong>, Ministry of Education, 2018 &amp; 2019.</li>
        <li><strong>Outstanding Contribution Award (Top 1%)</strong>, National Chiao Tung University, 2016.</li>
        <li><strong>Winner</strong>, Booking.com Hackathon, Taipei, 2017.</li>
      </ul>
    </div>
    <div>
      <h2 class="section-title" style="margin-bottom: 16px;">Academic Service</h2>
      <ul class="compact-list">
        <li><strong>NLP</strong>: Area / Reviewer for ACL, EMNLP, NAACL, ARR (2021–present)</li>
        <li><strong>AI &amp; ML</strong>: Reviewer for NeurIPS, ICLR, ICML, AAAI, COLM (2021–present)</li>
        <li><strong>Data Mining</strong>: Reviewer for KDD, WSDM (2022–present)</li>
        <li><strong>Journals</strong>: TKDE, TMM, Neural Networks, ICASSP, IJCAI</li>
      </ul>
    </div>
  </div>

  <div class="hiring-box">
    <strong>We Are Hiring! (Qwen-Character, Alibaba Group)</strong> — We are actively recruiting research scientists and research interns working on open-ended RL, generative reward modeling, social intelligence, and multimodal character AI. Feel free to reach out via <a href="mailto:{{ site.author.email }}">email</a>.
  </div>
</section>
