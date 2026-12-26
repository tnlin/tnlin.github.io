(function () {
  const root = document.documentElement;
  const body = document.body;

  // 1. Theme toggle (light default, respects saved preference)
  const savedTheme = localStorage.getItem('tnlin-theme');
  if (savedTheme) {
    root.setAttribute('data-theme', savedTheme);
  }
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    const updateIcon = () => {
      const dark = root.getAttribute('data-theme') === 'dark';
      toggleBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      toggleBtn.innerHTML = dark
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    };
    updateIcon();
    toggleBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('tnlin-theme', next);
      updateIcon();
    });
  }

  // 2. Site-wide language switcher (EN / 简体中文 / 繁體中文)
  const I18N = {
    en: {
      'nav.about': 'About',
      'nav.blog': 'Blog',
      'nav.publications': 'Publications',
      'hero.eyebrow': 'Research Scientist · Qwen-Character, Alibaba Group',
      'hero.more': 'More',
      'home.featured': 'Featured Research',
      'home.allPosts': 'All posts →',
      'home.pillars': 'Research Pillars',
      'home.allPubs': 'All publications →',
      'home.news': 'Latest News',
      'home.awards': 'Selected Awards',
      'home.service': 'Academic Service',
      'common.blog': 'Blog',
      'blog.title': 'Research Blog',
      'cat.all': 'All',
      'cat.rl': 'Reinforcement Learning',
      'cat.rm': 'Reward Modeling',
      'cat.speech': 'Spoken & Multimodal',
      'cat.editing': 'Evolution & Editing',
      'cat.openworld': 'Open-World NLP',
      'blog.searchPlaceholder': 'Search posts...',
      'pub.title': 'Publications',
      'pub.papers': 'Papers',
      'pub.patents': 'Granted Patents',
      'pub.granted': 'Granted',
      'pub.backTop': '↑ Back to Papers',
      'pub.searchPlaceholder': 'Search title, venue, patent...'
    },
    'zh-Hans': {
      'nav.about': '主页',
      'nav.blog': '博客',
      'nav.publications': '论文与专利',
      'hero.eyebrow': '研究科学家 · 阿里巴巴 Qwen-Character',
      'hero.more': '更多',
      'home.featured': '代表研究博客',
      'home.allPosts': '全部文章 →',
      'home.pillars': '研究方向',
      'home.allPubs': '全部论文 →',
      'home.news': '最新动态',
      'home.awards': '荣誉奖项',
      'home.service': '学术服务',
      'common.blog': '博客',
      'blog.title': '研究博客',
      'cat.all': '全部',
      'cat.rl': '强化学习',
      'cat.rm': '奖励模型',
      'cat.speech': '语音与多模态',
      'cat.editing': '演化与编辑',
      'cat.openworld': '开放世界 NLP',
      'blog.searchPlaceholder': '搜索文章或会议...',
      'pub.title': '论文与专利',
      'pub.papers': '学术论文',
      'pub.patents': '授权专利',
      'pub.granted': '已授权',
      'pub.backTop': '↑ 返回论文',
      'pub.searchPlaceholder': '搜索论文标题、会议或专利号...'
    },
    'zh-Hant': {
      'nav.about': '主頁',
      'nav.blog': '部落格',
      'nav.publications': '論文與專利',
      'hero.eyebrow': '研究科學家 · 阿里巴巴 Qwen-Character',
      'hero.more': '更多',
      'home.featured': '代表研究文章',
      'home.allPosts': '全部文章 →',
      'home.pillars': '研究方向',
      'home.allPubs': '全部論文 →',
      'home.news': '最新動態',
      'home.awards': '榮譽獎項',
      'home.service': '學術服務',
      'common.blog': '部落格',
      'blog.title': '研究部落格',
      'cat.all': '全部',
      'cat.rl': '強化學習',
      'cat.rm': '獎勵模型',
      'cat.speech': '語音與多模態',
      'cat.editing': '演化與編輯',
      'cat.openworld': '開放世界 NLP',
      'blog.searchPlaceholder': '搜尋文章或會議...',
      'pub.title': '論文與專利',
      'pub.papers': '學術論文',
      'pub.patents': '授權專利',
      'pub.granted': '已授權',
      'pub.backTop': '↑ 返回論文',
      'pub.searchPlaceholder': '搜尋論文標題、會議或專利號...'
    }
  };

  const LANG_SHORT = { en: 'EN', 'zh-Hans': '简中', 'zh-Hant': '繁中' };
  const langMenu = document.getElementById('site-lang-menu');
  const langLabel = document.getElementById('site-lang-label');
  const langOpts = document.querySelectorAll('[data-set-lang]');
  const pageLang = body.dataset.pageLang || '';
  let langUrls = null;
  if (body.dataset.langUrls) {
    try { langUrls = JSON.parse(body.dataset.langUrls); } catch (e) {}
  }

  let activeBlogCat = 'all';
  const blogSearch = document.getElementById('blog-search');

  const applyBlogCategoryFilter = () => {
    const cards = document.querySelectorAll('[data-card-cat]');
    if (!cards.length) return;
    const q = blogSearch ? blogSearch.value.trim().toLowerCase() : '';
    cards.forEach((card) => {
      const catMatch = activeBlogCat === 'all' || card.dataset.cardCat === activeBlogCat;
      const textMatch = !q || card.textContent.toLowerCase().includes(q);
      card.classList.toggle('cat-hidden', !catMatch);
      card.classList.toggle('search-hidden', !textMatch);
    });
  };

  if (blogSearch) {
    blogSearch.addEventListener('input', applyBlogCategoryFilter);
  }

  const blogHrefForLang = (slug, lang) => {
    if (lang === 'zh-Hans') return '/blog/' + slug + '-zh/';
    if (lang === 'zh-Hant') return '/blog/' + slug + '-zh-tw/';
    return '/blog/' + slug + '/';
  };

  const applySiteLang = (lang) => {
    const valid = (lang === 'zh-Hans' || lang === 'zh-Hant') ? lang : 'en';
    root.setAttribute('data-site-lang', valid);
    root.setAttribute('lang', valid);
    body.classList.toggle('lang-zh', valid !== 'en');

    if (langLabel) langLabel.textContent = LANG_SHORT[valid];
    langOpts.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-set-lang') === valid);
    });

    const dict = I18N[valid] || I18N.en;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    const searchInput = document.getElementById('pub-search');
    if (searchInput && dict['pub.searchPlaceholder']) {
      searchInput.setAttribute('placeholder', dict['pub.searchPlaceholder']);
    }
    if (blogSearch && dict['blog.searchPlaceholder']) {
      blogSearch.setAttribute('placeholder', dict['blog.searchPlaceholder']);
    }

    document.querySelectorAll('[data-blog-slug]').forEach((a) => {
      a.setAttribute('href', blogHrefForLang(a.getAttribute('data-blog-slug'), valid));
    });

    applyBlogCategoryFilter();
  };

  const initialLang = pageLang || root.getAttribute('data-site-lang') || 'en';
  if (pageLang) {
    localStorage.setItem('tnlin-lang', pageLang);
  }
  applySiteLang(initialLang);

  langOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-set-lang');
      localStorage.setItem('tnlin-lang', target);
      if (langMenu) langMenu.removeAttribute('open');
      if (langUrls && langUrls[target]) {
        if (target !== pageLang) {
          window.location.href = langUrls[target];
        }
        return;
      }
      applySiteLang(target);
    });
  });

  // 3. Reading progress bar (blog posts)
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }

  // 4. Auto-generate Table of Contents + ScrollSpy on blog posts
  const tocList = document.getElementById('toc-list');
  const postContent = document.querySelector('.post-content');
  if (tocList && postContent) {
    const headings = postContent.querySelectorAll('h2, h3');
    const links = [];
    headings.forEach((h, idx) => {
      if (!h.id) h.id = 'sec-' + idx;
      const li = document.createElement('li');
      if (h.tagName === 'H3') li.className = 'toc-h3';
      const a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      li.appendChild(a);
      tocList.appendChild(li);
      links.push({ id: h.id, el: h, a });
    });
    if (links.length === 0) {
      const aside = document.querySelector('.post-toc');
      if (aside) aside.style.display = 'none';
    } else if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((item) => item.a.classList.toggle('active', item.id === entry.target.id));
          }
        });
      }, { rootMargin: '-80px 0px -70% 0px' });
      links.forEach((item) => observer.observe(item.el));
    }
  }

  // 5. BibTeX drawer toggles + one-click Copy
  document.querySelectorAll('[data-bib-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-bib-toggle'));
      if (target) target.classList.toggle('open');
    });
  });

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.getAttribute('data-copy-target'));
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        const orig = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch (e) {
        const range = document.createRange();
        range.selectNodeContents(target);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  });

  // 6. Publications & Patents live search
  const pubSearch = document.getElementById('pub-search');
  const pubItems = document.querySelectorAll('.pub-item');
  const patentItems = document.querySelectorAll('.patent-item');
  const patentsSection = document.getElementById('patents');
  if (pubSearch && (pubItems.length > 0 || patentItems.length > 0)) {
    const applyPubFilter = () => {
      const q = pubSearch.value.trim().toLowerCase();
      pubItems.forEach((item) => {
        const textMatch = !q || item.textContent.toLowerCase().includes(q);
        item.classList.toggle('hidden', !textMatch);
      });
      document.querySelectorAll('.pub-year-group').forEach((grp) => {
        const visible = grp.querySelectorAll('.pub-item:not(.hidden)').length;
        grp.style.display = visible > 0 ? '' : 'none';
      });
      if (patentItems.length > 0) {
        let visPat = 0;
        patentItems.forEach((pat) => {
          const match = !q || pat.textContent.toLowerCase().includes(q);
          pat.classList.toggle('hidden', !match);
          if (match) visPat++;
        });
        if (patentsSection) {
          patentsSection.style.display = visPat > 0 ? '' : 'none';
        }
      }
    };
    pubSearch.addEventListener('input', applyPubFilter);
  }

  // 7. Blog research-category filter (Frontier-Lab topic labels)
  const blogCatBtns = document.querySelectorAll('[data-blog-cat]');
  if (blogCatBtns.length > 0) {
    blogCatBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBlogCat = btn.getAttribute('data-blog-cat');
        blogCatBtns.forEach((b) => b.classList.toggle('active', b === btn));
        applyBlogCategoryFilter();
      });
    });
  }

  // 8. Interactive Distill-style widgets
  document.querySelectorAll('[data-widget]').forEach((widget) => {
    const btns = widget.querySelectorAll('[data-w-tab]');
    const panels = widget.querySelectorAll('[data-w-panel]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-w-tab');
        btns.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-w-panel') === key));
      });
    });
  });

  // 9. Wrap bare markdown tables in responsive .table-wrap
  document.querySelectorAll('.post-content > table').forEach((tbl) => {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    tbl.parentNode.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });

  // 10. Close dropdown menus when clicking outside
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.more-links[open], details.site-lang[open]').forEach((d) => {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });
})();
