(function () {
  const root = document.documentElement;

  // Theme toggle (light default, respects saved preference)
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    const updateIcon = () => {
      const dark = root.getAttribute('data-theme') === 'dark';
      toggleBtn.setAttribute('aria-pressed', String(dark));
      toggleBtn.innerHTML = dark
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    };
    updateIcon();
    toggleBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('tnlin-theme', next); } catch (_) {}
      updateIcon();
    });
  }

  // Filter the current language's static index. Topic URLs can be bookmarked.
  const search = document.querySelector('#blog-search, #pub-search');
  if (search) {
    const filters = Array.from(document.querySelectorAll('[data-blog-cat]'));
    const items = Array.from(document.querySelectorAll('[data-card-cat], .pub-item, .patent-item'));
    const groups = document.querySelectorAll('.pub-year-group, #patents');
    const normalized = (s) => s.normalize('NFKC').toLowerCase().replace(/[‐‑–—-]/g, '');
    const index = items.map(el => normalized(el.textContent + ' ' + (el.dataset.search || '')));
    const empty = document.getElementById('empty-search');
    const intro = document.getElementById('blog-intro');
    const languageLinks = document.querySelectorAll('.site-lang-opt');
    const requested = new URL(location.href).searchParams.get('topic');
    const crossListed = items.filter(item => item.dataset.also);
    const current = filters.find(btn => btn.dataset.blogCat === requested ||
      (requested && btn.dataset.aliases?.split(' ').includes(requested)));
    let active = current?.dataset.blogCat || 'all';
    // Existing links to the open-intent archive should still show those papers.
    let legacySearch = current && requested === 'open-world';
    if (legacySearch) search.value = 'open-world';

    function setTopic(url, key) {
      if (key === 'all') url.searchParams.delete('topic');
      else url.searchParams.set('topic', key);
      return url;
    }
    function syncTopic() {
      if (!filters.length) return;
      const selected = filters.find(btn => btn.dataset.blogCat === active);
      if (intro) intro.textContent = selected.dataset.intro;
      // Show just one topic per card. A cross-listed post keeps the active filter.
      crossListed.forEach(item => {
        const [main, extra] = item.querySelectorAll('.badge-category');
        main.hidden = item.dataset.also === active;
        extra.hidden = !main.hidden;
      });
      languageLinks.forEach(link => {
        const url = setTopic(new URL(link.href), legacySearch ? 'open-world' : active);
        link.href = url.pathname + url.search;
      });
    }
    function apply() {
      const words = normalized(search.value).trim().split(/\s+/);
      let count = 0;
      items.forEach((item, i) => {
        const match = active === 'all' || item.dataset.cardCat === active || item.dataset.also === active;
        // Require a whole word for RSI so "immersive" doesn't match it.
        item.hidden = !match || !words.every(word =>
          word === 'rsi' ? /\brsi\b/.test(index[i]) : index[i].includes(word)
        );
        if (!item.hidden) count++;
      });
      groups.forEach(group => {
        group.hidden = !group.querySelector('.pub-item:not([hidden]), .patent-item:not([hidden])');
      });
      filters.forEach(btn => {
        const on = btn.dataset.blogCat === active;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
      empty.hidden = count !== 0;
    }
    function chooseTopic(key) {
      if (legacySearch) {
        search.value = '';
        legacySearch = false;
      }
      active = key;
      history.replaceState(null, '', setTopic(new URL(location.href), key));
      syncTopic();
      apply();
    }
    filters.forEach(btn => btn.addEventListener('click', () => chooseTopic(btn.dataset.blogCat)));
    search.addEventListener('input', () => {
      legacySearch = false;
      apply();
    });
    document.getElementById('clear-search').addEventListener('click', () => {
      search.value = '';
      chooseTopic('all');
      search.focus();
    });
    syncTopic();
    apply();
  }

  // Reading progress bar (blog posts)
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }

  // Auto-generate Table of Contents + ScrollSpy on blog posts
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
    const mobileToc = document.querySelector('.mobile-toc');
    if (mobileToc && links.length) {
      const list = tocList.cloneNode(true);
      list.removeAttribute('id');
      mobileToc.appendChild(list);
      mobileToc.hidden = false;
      list.addEventListener('click', e => {
        if (e.target.closest('a')) mobileToc.open = false;
      });
    }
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

  // One native dialog per article. Keep the inline figures in the HTML.
  const viewer = document.querySelector('.figure-viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    const scroll = viewer.querySelector('.figure-scroll');
    const size = viewer.querySelector('[data-expand]');
    const image = document.createElement('img');
    scroll.appendChild(image);
    function changeSize(expanded) {
      scroll.classList.toggle('original', expanded);
      size.textContent = expanded ? size.dataset.fit : size.dataset.expand;
      size.setAttribute('aria-pressed', String(expanded));
      scroll.scrollTop = scroll.scrollLeft = 0;
    }
    size.addEventListener('click', () => changeSize(!scroll.classList.contains('original')));
    viewer.addEventListener('click', e => {
      if (e.target === viewer) viewer.close();
    });
    document.querySelectorAll('.post-content figure img').forEach(img => {
      if (img.closest('a,button,picture')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'figure-zoom';
      button.setAttribute('aria-haspopup', 'dialog');
      button.title = viewer.getAttribute('aria-label');
      button.setAttribute('aria-label', button.title + ' · ' + img.alt);
      img.before(button);
      button.appendChild(img);
      // Keep the zoom control off the artwork so it never hides an axis label.
      const figure = img.closest('figure');
      const caption = figure.querySelector('figcaption');
      if (caption && figure.querySelectorAll('img').length === 1) {
        const zoom = document.createElement('button');
        zoom.type = 'button';
        zoom.className = 'caption-zoom';
        zoom.setAttribute('aria-label', button.title);
        zoom.setAttribute('aria-haspopup', 'dialog');
        zoom.title = button.title;
        zoom.textContent = '⤢';
        zoom.addEventListener('click', () => button.click());
        caption.prepend(zoom);
      }
      button.addEventListener('click', () => {
        const aspect = img.naturalWidth / img.naturalHeight || img.width / img.height || 1;
        viewer.style.setProperty('--image-ratio', aspect);
        image.alt = img.alt;
        image.src = img.currentSrc || img.src;
        changeSize(false);
        viewer.showModal();
      });
    });
  }

  // BibTeX drawer toggles + one-click Copy
  document.querySelectorAll('[data-bib-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-bib-toggle'));
      if (target) btn.setAttribute('aria-expanded', String(target.classList.toggle('open')));
    });
  });

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.getAttribute('data-copy-target'));
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        const orig = btn.textContent;
        btn.textContent = btn.dataset.copied || 'Copied';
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

  // Interactive Distill-style widgets
  document.querySelectorAll('[data-widget]').forEach((widget) => {
    widget.classList.add('interactive');
    const btns = widget.querySelectorAll('[data-w-tab]');
    const panels = widget.querySelectorAll('[data-w-panel]');
    btns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-w-tab');
        btns.forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-w-panel') === key));
      });
    });
  });

  // Wrap bare markdown tables in responsive .table-wrap
  document.querySelectorAll('.post-content > table').forEach((tbl) => {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    tbl.parentNode.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.more-links[open], .site-lang[open]').forEach(el => {
      el.open = false;
      el.querySelector('summary').focus();
    });
  });

  // Close dropdown menus when clicking outside
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.more-links[open], details.site-lang[open]').forEach((d) => {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });
})();
