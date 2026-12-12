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

    syncToggle(btn, currentTheme());

    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      storeTheme(next);
      syncToggle(btn, next);
      syncThemeMeta(next);
    });

    var mql = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (event) {
      if (getStoredTheme()) return;
      var mode = event.matches ? 'dark' : 'light';
      root.setAttribute('data-theme', mode);
      syncToggle(btn, mode);
      syncThemeMeta(mode);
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
      btn.textContent = '复制';

      toolbar.appendChild(label);
      toolbar.appendChild(btn);
      figure.insertBefore(toolbar, figure.firstChild);

      btn.addEventListener('click', function () {
        copyText(extractCode(figure)).then(function () {
          btn.textContent = '已复制';
          btn.classList.add('is-copied');
          window.setTimeout(function () {
            btn.textContent = '复制';
            btn.classList.remove('is-copied');
          }, 1800);
        }).catch(function () {
          btn.textContent = '复制失败';
          window.setTimeout(function () {
            btn.textContent = '复制';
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
    Array.prototype.forEach.call(images, function (img) {
      img.loading = 'lazy';
      img.decoding = 'async';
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
