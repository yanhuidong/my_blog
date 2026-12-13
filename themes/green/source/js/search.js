/**
 * 搜索页
 * 读取构建时生成的 /search.json，在浏览器内过滤，不依赖外部服务。
 */
(function () {
  'use strict';

  var input = document.getElementById('search-input');
  var status = document.getElementById('search-status');
  var results = document.getElementById('search-results');
  if (!input || !status || !results) return;

  var indexUrl = input.getAttribute('data-index');
  var root = document.body.getAttribute('data-root') || '/';
  var cache = null;
  var request = null;
  var timer = null;

  function loadIndex() {
    if (cache) return Promise.resolve(cache);
    if (request) return request;
    request = fetch(indexUrl, { credentials: 'same-origin' })
      .then(function (response) {
        if (!response.ok) throw new Error('index ' + response.status);
        return response.json();
      })
      .then(function (data) {
        cache = Array.isArray(data) ? data : [];
        return cache;
      })
      .catch(function (error) {
        request = null;
        throw error;
      });
    return request;
  }

  function normalize(text) {
    return String(text || '').toLowerCase();
  }

  function getTerms(query) {
    var seen = {};
    return normalize(query).split(/\s+/).filter(function (term) {
      if (!term || seen[term]) return false;
      seen[term] = true;
      return true;
    });
  }

  function appendHighlighted(el, text, terms) {
    var source = String(text || '');
    var lower = source.toLowerCase();
    var ranges = [];

    terms.forEach(function (term) {
      var from = 0;
      while (term && from < lower.length) {
        var at = lower.indexOf(term, from);
        if (at === -1) break;
        ranges.push([at, at + term.length]);
        from = at + term.length;
      }
    });

    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    ranges.forEach(function (range) {
      var last = merged[merged.length - 1];
      if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
      else merged.push([range[0], range[1]]);
    });

    var pos = 0;
    merged.forEach(function (range) {
      if (range[0] > pos) el.appendChild(document.createTextNode(source.slice(pos, range[0])));
      var mark = document.createElement('mark');
      mark.textContent = source.slice(range[0], range[1]);
      el.appendChild(mark);
      pos = range[1];
    });
    if (pos < source.length) el.appendChild(document.createTextNode(source.slice(pos)));
  }

  function snippet(post, terms) {
    // 优先展示手写摘要，没有摘要时保留正文片段作为搜索上下文
    var text = post.description || post.content || '';
    if (!text) return '';
    var lower = text.toLowerCase();
    var at = -1;
    terms.forEach(function (term) {
      var found = lower.indexOf(term);
      if (found !== -1 && (at === -1 || found < at)) at = found;
    });
    var start = at > 40 ? at - 40 : 0;
    var piece = text.slice(start, start + 140).trim();
    return (start > 0 ? '…' : '') + piece + (start + 140 < text.length ? '…' : '');
  }

  function makeResult(post, terms) {
    var li = document.createElement('li');
    li.className = 'post-item';

    var link = document.createElement('a');
    link.className = 'post-item-link';
    link.href = root + String(post.path || '').replace(/^\/+/, '');

    var time = document.createElement('time');
    time.className = 'post-item-date';
    time.dateTime = post.date || '';
    time.textContent = post.date || '';
    link.appendChild(time);

    var main = document.createElement('div');
    main.className = 'post-item-main';

    var title = document.createElement('h3');
    title.className = 'post-item-title';
    appendHighlighted(title, post.title || '无标题', terms);
    main.appendChild(title);

    var desc = document.createElement('p');
    desc.className = 'post-item-excerpt';
    appendHighlighted(desc, snippet(post, terms), terms);
    main.appendChild(desc);

    if (post.tags && post.tags.length) {
      var meta = document.createElement('div');
      meta.className = 'post-item-meta';
      var tags = document.createElement('span');
      tags.className = 'post-item-tags';
      tags.textContent = post.tags.join(' · ');
      meta.appendChild(tags);
      main.appendChild(meta);
    }

    link.appendChild(main);
    li.appendChild(link);
    return li;
  }

  function clearResults() {
    while (results.firstChild) results.removeChild(results.firstChild);
  }

  function updateUrl(query) {
    if (!window.history || !window.history.replaceState) return;
    var url = window.location.pathname + (query ? '?q=' + encodeURIComponent(query) : '');
    window.history.replaceState(null, '', url);
  }

  function search() {
    var query = input.value.trim();
    updateUrl(query);
    clearResults();

    if (!query) {
      status.textContent = '输入关键词开始搜索';
      return;
    }

    status.textContent = '正在加载索引…';

    loadIndex().then(function (posts) {
      if (input.value.trim() !== query) return;

      var terms = getTerms(query);
      if (!terms.length) {
        status.textContent = '输入关键词开始搜索';
        return;
      }

      var matches = [];

      posts.forEach(function (post) {
        var title = normalize(post.title);
        var description = normalize(post.description);
        var content = normalize(post.content);
        var tags = normalize((post.tags || []).join(' '));
        var haystack = title + ' ' + tags + ' ' + description + ' ' + content;
        var matched = 0;
        var score = 0;

        terms.forEach(function (term) {
          if (haystack.indexOf(term) === -1) return;
          matched++;
          if (title.indexOf(term) !== -1) score += 6;
          if (tags.indexOf(term) !== -1) score += 3;
          if (description.indexOf(term) !== -1) score += 2;
          if (content.indexOf(term) !== -1) score += 1;
        });

        if (matched === terms.length) matches.push({ post: post, score: score });
      });

      matches.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return String(b.post.date || '').localeCompare(String(a.post.date || ''));
      });

      if (!matches.length) {
        status.textContent = '没有找到匹配的文章';
        return;
      }

      var visible = matches.slice(0, 30);
      visible.forEach(function (item) {
        results.appendChild(makeResult(item.post, terms));
      });

      status.textContent = '找到 ' + matches.length + ' 篇文章' + (matches.length > visible.length ? '，显示前 30 篇' : '');
    }).catch(function () {
      status.textContent = '搜索索引加载失败，请刷新页面重试';
    });
  }

  input.addEventListener('input', function () {
    window.clearTimeout(timer);
    timer = window.setTimeout(search, 140);
  });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      input.value = '';
      clearResults();
      status.textContent = '输入关键词开始搜索';
      updateUrl('');
    }
  });

  document.addEventListener('keydown', function (event) {
    var tag = (event.target.tagName || '').toLowerCase();
    if (event.key === '/' && tag !== 'input' && tag !== 'textarea') {
      event.preventDefault();
      input.focus();
    }
  });

  var params = new URLSearchParams(window.location.search);
  var initial = params.get('q');
  if (initial) {
    input.value = initial;
    search();
  }
})();
