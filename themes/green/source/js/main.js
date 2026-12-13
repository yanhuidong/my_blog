/**
 * Green 主题交互
 * 主题切换、移动菜单、目录高亮、阅读进度、代码复制、表格滚动、返回顶部。
 * 无依赖，所有滚动监听统一用 requestAnimationFrame 合并。
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var THEME_KEY = 'green-theme';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function storeTheme(mode) {
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch (e) {
      /* 无法持久化时只影响本次会话 */
    }
  }

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncThemeMeta(mode) {
    var meta = doc.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#171819' : '#FAFAF8');
  }

  function syncToggle(btn, mode) {
    if (!btn) return;
    var dark = mode === 'dark';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
    btn.setAttribute('title', dark ? '切换到浅色模式' : '切换到深色模式');
  }

  function initThemeToggle() {
    var btn = doc.getElementById('theme-toggle');
    if (!btn) return;

    var selectedTheme = currentTheme();
    var transition = null;

    syncToggle(btn, selectedTheme);

    function applyTheme() {
      root.setAttribute('data-theme', selectedTheme);
      syncToggle(btn, selectedTheme);
      syncThemeMeta(selectedTheme);
    }

    function clearTransition() {
      root.classList.remove('theme-transition');
      root.style.removeProperty('--theme-reveal-x');
      root.style.removeProperty('--theme-reveal-y');
      root.style.removeProperty('--theme-reveal-radius');
    }

    btn.addEventListener('click', function () {
      // 以最新选择为准，避免连续点击时尚未更新的画面导致主题错乱。
      selectedTheme = selectedTheme === 'dark' ? 'light' : 'dark';
      storeTheme(selectedTheme);
      if (transition) transition.skipTransition();

      if (!doc.startViewTransition || reduceMotion.matches) {
        transition = null;
        applyTheme();
        clearTransition();
        return;
      }

      var rect = btn.getBoundingClientRect();
      var x = rect.left + rect.width / 2;
      var y = rect.top + rect.height / 2;
      var radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.style.setProperty('--theme-reveal-x', x + 'px');
      root.style.setProperty('--theme-reveal-y', y + 'px');
      root.style.setProperty('--theme-reveal-radius', Math.ceil(radius) + 'px');
      root.classList.add('theme-transition');

      try {
        var active = doc.startViewTransition(applyTheme);
        transition = active;
        // 跳过动画会拒绝 ready，主题更新仍由浏览器正常执行。
        active.ready.catch(function () {});
        var finish = function () {
          if (transition !== active) return;
          transition = null;
          applyTheme();
          clearTransition();
        };
        active.finished.then(finish, finish);
      } catch (e) {
        transition = null;
        applyTheme();
        clearTransition();
      }
    });

    doc.addEventListener('click', function (event) {
      if (!transition || event.target !== root) return;
      var rect = btn.getBoundingClientRect();
      // 整页快照期间可能只命中根节点，按按钮实际位置保留连续点击。
      if (event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom) {
        btn.focus({ preventScroll: true });
        btn.click();
      }
    });

    var mql = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (event) {
      if (getStoredTheme()) return;
      var mode = event.matches ? 'dark' : 'light';
      selectedTheme = mode;
      applyTheme();
    };

    if (mql.addEventListener) mql.addEventListener('change', onChange);
    else if (mql.addListener) mql.addListener(onChange);
  }

  function initMobileMenu() {
    var toggle = doc.getElementById('menu-toggle');
    var menu = doc.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    function setOpen(open, returnFocus) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      if (open) {
        var first = menu.querySelector('a');
        if (first) first.focus();
      } else if (returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(menu.hidden, false);
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false, false);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) setOpen(false, true);
    });

    doc.addEventListener('click', function (event) {
      if (menu.hidden) return;
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false, false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && !menu.hidden) setOpen(false, false);
    });
  }

  function initReadingProgress() {
    if (!doc.body.classList.contains('is-post')) return;
    var article = doc.querySelector('.post');
    var bar = doc.getElementById('reading-progress-bar');
    if (!article || !bar) return;

    return function update() {
      var total = article.offsetHeight - window.innerHeight;
      var scrolled = window.scrollY - article.offsetTop;
      var ratio = total > 0 ? Math.min(1, Math.max(0, scrolled / total)) : 0;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
  }

  function initToc() {
    var links = Array.prototype.slice.call(doc.querySelectorAll('.post-toc-body a[href^="#"]'));
    if (!links.length) return;

    var byId = {};
    var targets = [];

    links.forEach(function (link) {
      var id = decodeURIComponent(link.getAttribute('href').slice(1));
      var target = doc.getElementById(id);
      if (!target) return;
      if (!byId[id]) {
        byId[id] = [];
        targets.push({ id: id, target: target });
      }
      byId[id].push(link);
    });

    if (!targets.length) return;

    targets.sort(function (a, b) {
      return a.target.getBoundingClientRect().top - b.target.getBoundingClientRect().top;
    });

    var activeId = null;

    return function update() {
      var marker = 96;
      var current = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].target.getBoundingClientRect().top <= marker) current = targets[i];
        else break;
      }
      if (!current || current.id === activeId) return;
      activeId = current.id;

      Object.keys(byId).forEach(function (id) {
        byId[id].forEach(function (link) {
          link.classList.toggle('is-active', id === activeId);
        });
      });
    };
  }

  function initBackToTop() {
    var btn = doc.getElementById('back-to-top');
    if (!btn) return;

    function update() {
      btn.classList.toggle('is-visible', window.scrollY > 600);
    }

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });

    return update;
  }

  function extractCode(figure) {
    var codeCell = figure.querySelector('td.code');
    if (codeCell) {
      var lines = codeCell.querySelectorAll('.line');
      if (lines.length) {
        return Array.prototype.map.call(lines, function (line) {
          return line.textContent;
        }).join('\n').replace(/\s+$/, '');
      }
      var pre = codeCell.querySelector('pre') || codeCell;
      return pre.textContent.replace(/\s+$/, '');
    }
    var fallback = figure.querySelector('pre');
    return fallback ? fallback.textContent.replace(/\s+$/, '') : '';
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = doc.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-9999px';
      doc.body.appendChild(area);
      area.select();
      try {
        doc.execCommand('copy') ? resolve() : reject(new Error('copy failed'));
      } catch (e) {
        reject(e);
      } finally {
        doc.body.removeChild(area);
      }
    });
  }

  var COPY_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  var CHECK_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  function setCopyButton(btn, icon, text) {
    btn.innerHTML = icon + '<span>' + text + '</span>';
  }

  function initCodeCopy() {
    var figures = doc.querySelectorAll('.post-body figure.highlight');
    Array.prototype.forEach.call(figures, function (figure) {
      if (figure.querySelector('.code-toolbar')) return;

      var lang = 'code';
      Array.prototype.forEach.call(figure.classList, function (name) {
        if (name !== 'highlight' && name !== 'figure') lang = name;
      });

      var toolbar = doc.createElement('div');
      toolbar.className = 'code-toolbar';

      var label = doc.createElement('span');
      label.className = 'code-lang';
      label.textContent = lang;

      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy';
      btn.setAttribute('aria-label', '复制代码');
      setCopyButton(btn, COPY_ICON, '复制');

      toolbar.appendChild(label);
      toolbar.appendChild(btn);
      figure.insertBefore(toolbar, figure.firstChild);

      var resetTimer = null;
      btn.addEventListener('click', function () {
        window.clearTimeout(resetTimer);
        copyText(extractCode(figure)).then(function () {
          setCopyButton(btn, CHECK_ICON, '已复制');
          btn.classList.add('is-copied');
          resetTimer = window.setTimeout(function () {
            setCopyButton(btn, COPY_ICON, '复制');
            btn.classList.remove('is-copied');
          }, 1800);
        }).catch(function () {
          setCopyButton(btn, COPY_ICON, '复制失败');
          resetTimer = window.setTimeout(function () {
            setCopyButton(btn, COPY_ICON, '复制');
          }, 1800);
        });
      });
    });
  }

  function initTables() {
    var tables = doc.querySelectorAll('.post-body table');
    Array.prototype.forEach.call(tables, function (table) {
      if (table.closest('figure.highlight')) return;
      if (table.parentElement && table.parentElement.classList.contains('table-wrap')) return;
      var wrap = doc.createElement('div');
      wrap.className = 'table-wrap';
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
  }

  function initImages() {
    var images = doc.querySelectorAll('.post-body img');
    if (!images.length) return;

    var overlay = null;
    var preview = null;
    var closeBtn = null;
    var lastFocused = null;

    function closeLightbox() {
      if (!overlay || overlay.hidden) return;
      overlay.hidden = true;
      preview.removeAttribute('src');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus({ preventScroll: true });
      }
      lastFocused = null;
    }

    function ensureLightbox() {
      if (overlay) return;
      overlay = doc.createElement('div');
      overlay.className = 'lightbox';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', '放大查看图片');
      overlay.hidden = true;

      preview = doc.createElement('img');
      preview.className = 'lightbox-img';
      preview.alt = '';

      closeBtn = doc.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'lightbox-close';
      closeBtn.setAttribute('aria-label', '关闭图片预览');
      closeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

      overlay.appendChild(preview);
      overlay.appendChild(closeBtn);
      doc.body.appendChild(overlay);

      overlay.addEventListener('click', function (event) {
        if (event.target === overlay) closeLightbox();
      });
      closeBtn.addEventListener('click', closeLightbox);
      doc.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !overlay.hidden) closeLightbox();
      });
    }

    Array.prototype.forEach.call(images, function (img) {
      img.loading = 'lazy';
      img.decoding = 'async';
      if (img.closest('a')) return;
      img.addEventListener('click', function () {
        ensureLightbox();
        lastFocused = doc.activeElement;
        preview.src = img.currentSrc || img.src;
        preview.alt = img.alt || '';
        overlay.hidden = false;
        closeBtn.focus();
      });
    });
  }

  function initScroll() {
    var progress = initReadingProgress();
    var toc = initToc();
    var backToTop = initBackToTop();
    var queued = false;

    function run() {
      queued = false;
      if (progress) progress();
      if (toc) toc();
      if (backToTop) backToTop();
    }

    function schedule() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(run);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    run();
  }

  function init() {
    initThemeToggle();
    initMobileMenu();
    initCodeCopy();
    initTables();
    initImages();
    initScroll();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
