/* ============================================
   yuSnip — Docs Page Script (完整版用户文档)
   模糊搜索 · 滚动定位 · 目录高亮 · 子导航 · 阅读进度
   ============================================ */
(function () {
  'use strict';

  var tocItems = document.querySelectorAll('.docs-toc__item');
  var subItems = document.querySelectorAll('.docs-toc__sub');
  var sections = document.querySelectorAll('.doc-section');
  var searchInput = document.getElementById('docsSearch');
  var searchResults = document.getElementById('docsSearchResults');
  var tocNav = document.getElementById('docsToc');
  var sidebar = document.getElementById('docsSidebar');
  var docsNav = document.getElementById('docsNav');
  var progressBar = document.getElementById('docsProgress');
  var topBtn = document.getElementById('docsTop');
  var sidebarLabel = document.querySelector('.docs-sidebar__label');

  var NAV_OFFSET = function () {
    return docsNav.offsetHeight + 20;
  };

  function scrollToEl(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET();
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  /* ====== Scroll Spy — 目录高亮 ====== */
  var spyOffsets = [];
  function calcOffsets() {
    spyOffsets = [];
    sections.forEach(function (sec) {
      spyOffsets.push({
        id: sec.id,
        section: sec.getAttribute('data-section'),
        top: sec.offsetTop
      });
    });
  }
  calcOffsets();
  window.addEventListener('resize', calcOffsets);

  function updateActiveToc() {
    var scrollY = window.scrollY + 110;
    var current = spyOffsets[0] ? spyOffsets[0].section : null;

    for (var i = 0; i < spyOffsets.length; i++) {
      if (scrollY >= spyOffsets[i].top) {
        current = spyOffsets[i].section;
      }
    }

    tocItems.forEach(function (item) {
      if (item.getAttribute('data-section') === current) {
        item.classList.add('--active');
      } else {
        item.classList.remove('--active');
      }
    });
  }
  window.addEventListener('scroll', updateActiveToc, { passive: true });
  updateActiveToc();

  /* ====== 点击目录平滑滚动 ====== */
  tocItems.forEach(function (item) {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      var target = document.getElementById(this.getAttribute('href').replace('#', ''));
      scrollToEl(target);
    });
  });

  /* ====== 点击二级子导航平滑滚动 ====== */
  subItems.forEach(function (item) {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      var target = document.getElementById(this.getAttribute('href').replace('#', ''));
      scrollToEl(target);
    });
  });

  /* ====== 模糊搜索 ====== */
  // 构建搜索索引：章导语 + 三级标题 + 四级标题
  var searchIndex = [];
  sections.forEach(function (sec) {
    var sectionTitle = sec.querySelector('.doc-section__title');
    var sectionName = sectionTitle ? sectionTitle.textContent.trim() : '';
    var sectionNum = sec.querySelector('.doc-section__num');
    var numText = sectionNum ? sectionNum.textContent.trim() : '';

    var bodyEl = sec.querySelector('.doc-section__body') || sec;

    // 1) 章节级条目（用导语作为检索文本）
    var leadEl = bodyEl.querySelector('.doc-intro, .doc-intro-quote, p, blockquote');
    searchIndex.push({
      sectionId: sec.id,
      sectionName: sectionName,
      sectionNum: numText,
      title: sectionName,
      context: leadEl ? leadEl.textContent.trim().substring(0, 220) : '',
      parent: '',
      el: sectionTitle || sec,
      isSection: true
    });

    // 2) 标题级条目（h3 / h4 / 更新日志项）
    var heads = bodyEl.querySelectorAll('.doc-h3, .doc-h4, .changelog-item');
    var lastH3 = '';
    heads.forEach(function (h, i) {
      if (h.classList.contains('changelog-item')) {
        var itemTitleEl = h.querySelector('.changelog-item__title');
        var itemTitle = itemTitleEl ? itemTitleEl.textContent.trim() : '';
        var parentGroup = h.closest('.changelog-group');
        var groupName = parentGroup && parentGroup.querySelector('.changelog-badge span') ? parentGroup.querySelector('.changelog-badge span').textContent.trim() : '';
        var fullText = h.textContent.trim();
        searchIndex.push({
          sectionId: sec.id,
          sectionName: sectionName,
          sectionNum: numText,
          title: itemTitle || (fullText.length > 32 ? fullText.substring(0, 32) + '…' : fullText),
          context: fullText.substring(0, 220),
          parent: groupName ? (sectionName + ' · ' + groupName) : sectionName,
          el: h,
          isSection: false
        });
        return;
      }
      var level = h.classList.contains('doc-h4') ? 4 : 3;
      if (level === 3) lastH3 = h.textContent.trim();

      // 标题之后、下一个标题之前的正文
      var context = '';
      var nextEl = h.nextElementSibling;
      while (nextEl && !nextEl.classList.contains('doc-h3') && !nextEl.classList.contains('doc-h4')) {
        var text = nextEl.textContent.trim();
        if (text) context += text + ' ';
        nextEl = nextEl.nextElementSibling;
      }

      searchIndex.push({
        sectionId: sec.id,
        sectionName: sectionName,
        sectionNum: numText,
        title: h.textContent.trim(),
        context: context.substring(0, 220),
        parent: level === 4 ? lastH3 : '',
        el: h,
        isSection: false
      });
    });
  });

  // 模糊匹配
  function fuzzyMatch(text, query) {
    if (!text) return false;
    text = text.toLowerCase();
    query = query.toLowerCase();
    if (text.indexOf(query) !== -1) return true;
    var qi = 0;
    for (var ti = 0; ti < text.length && qi < query.length; ti++) {
      if (text[ti] === query[qi]) qi++;
    }
    return qi === query.length;
  }

  function highlight(text, query) {
    if (!query) return text;
    var idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx !== -1) {
      return text.substring(0, idx) +
        '<mark>' + text.substring(idx, idx + query.length) + '</mark>' +
        text.substring(idx + query.length);
    }
    return text;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function snippet(context, query) {
    var idx = context.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return '';
    var start = Math.max(0, idx - 32);
    var end = Math.min(context.length, idx + query.length + 72);
    return (start > 0 ? '…' : '') +
      highlight(escapeHtml(context.substring(start, end)), query) +
      (end < context.length ? '…' : '');
  }

  function performSearch(query) {
    query = query.trim();
    if (!query) {
      searchResults.classList.remove('--show');
      searchResults.innerHTML = '';
      tocNav.style.display = '';
      if (sidebarLabel) sidebarLabel.style.display = '';
      return;
    }

    tocNav.style.display = 'none';
    if (sidebarLabel) sidebarLabel.style.display = 'none';

    var results = [];
    searchIndex.forEach(function (item, i) {
      var field = '';
      if (fuzzyMatch(item.title, query)) field = 'title';
      else if (fuzzyMatch(item.parent, query)) field = 'parent';
      else if (fuzzyMatch(item.sectionName, query)) field = 'sectionName';
      else if (fuzzyMatch(item.context, query)) field = 'context';
      if (field) results.push({ i: i, item: item, field: field });
    });

    // 章节级条目优先，其次标题匹配
    results.sort(function (a, b) {
      function rank(r) {
        if (r.field === 'title') return r.item.isSection ? 0 : 1;
        if (r.field === 'parent') return 2;
        if (r.field === 'sectionName') return 3;
        return 4;
      }
      return rank(a) - rank(b);
    });

    var html = '<p class="docs-search-results__label">搜索结果 · ' + results.length + '</p>';

    if (results.length === 0) {
      html += '<div class="docs-search-results__empty">未找到匹配内容</div>';
    } else {
      results.slice(0, 60).forEach(function (r) {
        var item = r.item;
        var titleHtml = item.isSection
          ? '<b>' + escapeHtml(item.sectionNum) + '</b> ' + highlight(escapeHtml(item.title), query)
          : highlight(escapeHtml(item.title), query);

        var contextHtml = '';
        if (r.field === 'context') {
          contextHtml = snippet(item.context, query);
        } else if (r.field === 'parent') {
          contextHtml = '位于：' + highlight(escapeHtml(item.parent), query);
        } else if (!item.isSection) {
          contextHtml = '属于：' + escapeHtml(item.sectionNum) + ' ' + escapeHtml(item.sectionName);
        } else if (r.field === 'sectionName' && item.sectionNum) {
          contextHtml = '第 ' + escapeHtml(item.sectionNum) + ' 章';
        }

        html += '<a class="docs-search-results__item" data-i="' + r.i + '">' +
          '<span>' + titleHtml + '</span>' +
          (contextHtml ? '<span class="docs-search-results__item-context">' + contextHtml + '</span>' : '') +
          '</a>';
      });
      if (results.length > 60) {
        html += '<div class="docs-search-results__empty">仅显示前 60 条，请补充更精确的关键词</div>';
      }
    }

    searchResults.innerHTML = html;
    searchResults.classList.add('--show');

    searchResults.querySelectorAll('.docs-search-results__item').forEach(function (el) {
      el.addEventListener('click', function () {
        var item = searchIndex[parseInt(this.getAttribute('data-i'), 10)];
        if (!item) return;

        scrollToEl(item.el);

        var sec = document.getElementById(item.sectionId);
        if (sec) {
          sec.classList.add('--highlight');
          setTimeout(function () { sec.classList.remove('--highlight'); }, 2000);
        }
        if (item.el && item.el !== sec) {
          item.el.classList.add('--highlight-item');
          setTimeout(function () { item.el.classList.remove('--highlight-item'); }, 2000);
        }

        searchInput.value = '';
        performSearch('');
      });
    });
  }

  if (searchInput) {
    var searchTimer = null;
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      var val = this.value;
      searchTimer = setTimeout(function () { performSearch(val); }, 180);
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
      if (e.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = '';
        performSearch('');
        searchInput.blur();
      }
    });
  }

  /* ====== 侧边栏滚动跟随活跃项 ====== */
  function scrollSidebarToActive() {
    var active = document.querySelector('.docs-toc__item.--active');
    if (active && sidebar) {
      var activeRect = active.getBoundingClientRect();
      var sidebarRect = sidebar.getBoundingClientRect();
      if (activeRect.bottom > sidebarRect.bottom || activeRect.top < sidebarRect.top) {
        sidebar.scrollTop += activeRect.top - sidebarRect.top
          - (sidebar.clientHeight - activeRect.height) / 2;
      }
    }
  }
  var scrollSpyTimer = null;
  window.addEventListener('scroll', function () {
    clearTimeout(scrollSpyTimer);
    scrollSpyTimer = setTimeout(scrollSidebarToActive, 260);
  }, { passive: true });

  /* ====== 阅读进度 + 回到顶部 ====== */
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressBar) progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    if (topBtn) {
      if (window.scrollY > 600) topBtn.classList.add('--show');
      else topBtn.classList.remove('--show');
    }
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ====== 首屏定位到 hash ====== */
  if (window.location.hash) {
    var init = document.getElementById(window.location.hash.replace('#', ''));
    if (init) setTimeout(function () { scrollToEl(init); }, 120);
  }

})();
