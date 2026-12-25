(function () {
  // 1. Theme toggle (light default, respects saved preference)
  const root = document.documentElement;
  const saved = localStorage.getItem('tnlin-theme');
  if (saved) {
    root.setAttribute('data-theme', saved);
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

  // 2. Reading progress bar (blog posts)
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }

  // 3. Auto-generate Table of Contents + ScrollSpy on blog posts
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

  // 4. BibTeX drawer toggles + one-click Copy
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
        btn.textContent = 'Copied!';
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

  // 5. Publications & Patents live search
  const pubFilterBtns = document.querySelectorAll('[data-pub-filter]');
  const pubSearch = document.getElementById('pub-search');
  const pubItems = document.querySelectorAll('.pub-item');
  const patentItems = document.querySelectorAll('.patent-item');
  const patentsSection = document.getElementById('patents');
  if (pubItems.length > 0 || patentItems.length > 0) {
    let activeCat = 'all';
    const applyPubFilter = () => {
      const q = (pubSearch ? pubSearch.value : '').trim().toLowerCase();
      pubItems.forEach((item) => {
        const catMatch = activeCat === 'all' || item.dataset.category === activeCat;
        const textMatch = !q || item.textContent.toLowerCase().includes(q);
        item.classList.toggle('hidden', !(catMatch && textMatch));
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
    pubFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-pub-filter');
        pubFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        applyPubFilter();
      });
    });
    if (pubSearch) {
      pubSearch.addEventListener('input', applyPubFilter);
    }
  }

  // 6. Blog language filter
  const blogFilterBtns = document.querySelectorAll('[data-blog-lang]');
  const blogCards = document.querySelectorAll('[data-card-lang]');
  if (blogFilterBtns.length > 0 && blogCards.length > 0) {
    blogFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-blog-lang');
        blogFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        blogCards.forEach((card) => {
          card.style.display = (lang === 'all' || card.dataset.cardLang === lang) ? '' : 'none';
        });
      });
    });
  }

  // 7. Interactive Distill / ICLR Blog Track widgets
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

  // 8. Wrap bare markdown tables in responsive .table-wrap
  document.querySelectorAll('.post-content > table').forEach((tbl) => {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    tbl.parentNode.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });

  // 9. Close "More" dropdown when clicking outside
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.more-links[open]').forEach((d) => {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });
})();
