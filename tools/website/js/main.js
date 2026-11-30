/* ============================================
   yuSnip — main.js
   滚动渐入 · 铅笔线条动画 · 导航 · Loader
   ============================================ */
(function () {
  'use strict';

  /* ====== Loader ====== */
  window.addEventListener('load', function () {
    var loader = document.getElementById('loader');
    if (loader) {
      setTimeout(function () { loader.classList.add('--off'); }, 400);
    }
  });

  /* ====== Reveal on Scroll ====== */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('--in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('--in'); });
  }

  /* ====== Pencil Line Draw Animation ====== */
  var pencilLines = document.querySelectorAll('.pencil-line');
  if ('IntersectionObserver' in window) {
    var pencilIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('--draw');
          pencilIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -40px 0px' });
    pencilLines.forEach(function (el) { pencilIO.observe(el); });
  } else {
    pencilLines.forEach(function (el) { el.classList.add('--draw'); });
  }

  /* ====== Nav scrolled state ====== */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (window.scrollY > 40) { nav.classList.add('--scrolled'); }
    else { nav.classList.remove('--scrolled'); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ====== Mobile nav toggle ====== */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      navToggle.classList.toggle('--open');
      navLinks.classList.toggle('--open');
    });
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.classList.remove('--open');
        navLinks.classList.remove('--open');
      });
    });
  }

  /* ====== Smooth scroll ====== */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      if (this.hasAttribute('data-notify')) return;
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        var offset = nav.offsetHeight + 20;
        var top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ====== Toast 提示（下载按钮等） ====== */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('--show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('--show'); }, 2600);
  }
  document.querySelectorAll('[data-notify]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      showToast(this.getAttribute('data-notify') || '暂未发布，敬请期待');
    });
  });

  /* ====== Mock capture toolbar interaction ====== */
  document.querySelectorAll('.mock-capture__t').forEach(function (t) {
    t.addEventListener('mouseenter', function () {
      document.querySelectorAll('.mock-capture__t').forEach(function (el) { el.classList.remove('mock-capture__t--on'); });
      this.classList.add('mock-capture__t--on');
    });
  });

  /* ====== Mock annotate tool interaction ====== */
  document.querySelectorAll('.mock-annotate__tool').forEach(function (t) {
    t.addEventListener('mouseenter', function () {
      document.querySelectorAll('.mock-annotate__tool').forEach(function (el) { el.classList.remove('mock-annotate__tool--on'); });
      this.classList.add('mock-annotate__tool--on');
    });
  });

  /* ====== Hero nav items click → scroll ====== */
  var heroNavMap = ['overview', 'features', 'design', 'download'];
  document.querySelectorAll('.hero__nav-item').forEach(function (item, i) {
    item.addEventListener('click', function () {
      var target = document.getElementById(heroNavMap[i]);
      if (target) {
        var offset = nav.offsetHeight + 20;
        var top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ====== Hero 首屏：终端逐行敲完 → 截图层破开窗口 ======
     台词是真命令真代码，一行对一处软件仓库里的真件（写死在 index.html，关 JS 也读得到全文）：
       dotnet restore -r win-x64 ／ dotnet publish -c Release -p:Platform=x64   02_构建工具/CompileStandalone.ps1:307、283-299
       internal const double OverlayGap = 10;                                   Windows/CaptureWindow.axaml.cs:56
       ToolbarButtonInfo[] Buttons                                              Core/ToolbarRegistry.cs:77
       CaptureWindow.axaml.cs ／ ColorPickerWindow.axaml.cs                     ScreenCaptureTool/Windows/ 下的真文件名
       WS_EX_TRANSPARENT                                                        Services/CaptureSession.cs:597（Win32 公开常量）
       yuSnip.exe -r "yuSnip.screenShot('Ocr');"                                docs/scripting.md §7.3（本来就公开的 CLI）
     只取公开那一层：没有绝对路径与用户名、没有服务器与域名、没有任何密钥、没有防破解那侧的东西。
     两条栏的条高 44／一档 36／自然宽 801、那两个缝 12 与 62，逐值出处都写在 style.css 首屏那段注释里。 */
  (function () {
    var sec = document.getElementById('hero');
    var cap = sec && sec.querySelector('[data-cap]');
    if (!cap) return;

    var staticHero = window.matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)');
    var stage = sec.querySelector('.stage');
    var bar = cap.querySelector('.ui-mock__toolbar');
    var obar = cap.querySelector('.ui-mock__optionsbar');
    var lines = Array.prototype.slice.call(sec.querySelectorAll('[data-term] .tl'));

    /* 保留 HTML 的完整文本，桌面演示开始时再清空并逐字显示。 */
    lines.forEach(function (ln) {
      var say = ln.querySelector('.say');
      if (say) ln._full = say.textContent;
    });

    /* 选区 = 窗口四周各外扩 14（14 抄 .ui-mock__bar 的横向内边距）。
       量 .stage 不量 .term：后者在升起那一拍带 translateY(16px)，量到的是位移中的位置。
       填完字还要再量一次：窄一档最长行会折成两行、窗口跟着高 32px，先量后填会让最后几行露在紫框外面。 */
    function layout() {
      var c = cap.getBoundingClientRect(), s = stage.getBoundingClientRect(), pad = 14;
      var selL = Math.round(s.left - c.left) - pad, selW = Math.round(s.width) + pad * 2,
          selT = Math.round(s.top - c.top) - pad, selH = Math.round(s.height) + pad * 2;
      cap.style.setProperty('--sl', selL + 'px');
      cap.style.setProperty('--st', selT + 'px');
      cap.style.setProperty('--sw', selW + 'px');
      cap.style.setProperty('--sh', selH + 'px');
      placeBars(selL, selW);
    }

    /* 按软件那条律摆位：图标条右缘钉住选区右外沿（targetRight :619-621），越界只夹位不缩条（ClampBarX :674-675），
       参数条中心对准激活那格的中心（:660-662）。只有视口本身比这条栏还窄（手机那一档）才轮到整条等比缩。
       中心全程用最终几何算、不量 rect：选区在 snip 那一拍正从 0 长到 700 多，量到的是动画中间帧。
       末尾减 bl：条的 left 对着选区的**内边距盒**起算，上面全程用的是边框盒（外沿）。 */
    function placeBars(selL, selW) {
      if (!bar.offsetWidth) return;
      var w = bar.offsetWidth, ts = Math.min(1, (cap.clientWidth - 24) / w),
          hi = cap.clientWidth - 12, right = selL + selW,
          left = right - w * ts, dx = left < 12 ? 12 - left : 0;
      if (right + dx > hi) dx = hi - right;
      cap.style.setProperty('--ts', ts.toFixed(3));
      cap.style.setProperty('--tbx', Math.round(dx) + 'px');
      var on = bar.querySelector('.ui-mock__t--on');
      if (!on) return;
      var bl = parseFloat(getComputedStyle(bar.offsetParent).borderLeftWidth) || 0,
          center = left + dx + (on.offsetLeft + on.offsetWidth / 2) * ts,
          half = obar.offsetWidth * ts / 2;
      cap.style.setProperty('--ocx', Math.round(Math.max(12 + half, Math.min(hi - half, center)) - selL - bl) + 'px');
    }

    function revealAll() {
      lines.forEach(function (ln) {
        ln.classList.add('on');
        var say = ln.querySelector('.say');
        if (say) say.textContent = ln._full || '';
      });
      void sec.offsetWidth;   /* 落字之后再量窗口 */
      layout();
      sec.classList.add('s-raise', 's-aim', 's-snip', 's-tool');
    }

    var timers = [];
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }

    function play() {
      timers.forEach(clearTimeout);
      timers = [];
      if (staticHero.matches) { revealAll(); return; }
      sec.classList.remove('s-raise', 's-aim', 's-snip', 's-tool');
      lines.forEach(function (ln) {
        ln.classList.remove('on');
        var say = ln.querySelector('.say');
        if (say) say.textContent = '';
      });
      layout();

      at(60, function () { sec.classList.add('s-raise'); });

      var t = 640;                                    /* 0.64s 起逐行敲 */
      lines.forEach(function (ln) {
        var txt = ln._full;
        if (txt === undefined) {                                   /* 光标行不打字：这一拍亮出提示符+光标，再留 .7s 白算"惊喜"前的留白 */
          at(t, function () { ln.classList.add('on'); });
          t += 700;
          return;
        }
        var per = ln.classList.contains('agt') ? 15 : 12;   /* 人说与命令 12ms/字，Agent 回话 15ms/字 */
        at(t, function () {
          ln.classList.add('on');
          var say = ln.querySelector('.say'), i = 0;
          (function tick() {
            say.textContent = txt.slice(0, ++i);
            if (i < txt.length) at(per, tick);
          })();
        });
        t += txt.length * per + (ln.classList.contains('agt') ? 220 : 140);
      });

      at(t - 700, function () { sec.classList.add('s-aim'); });
      at(t + 120, function () { layout(); sec.classList.add('s-snip'); });   /* 破开：光标走到右下角，紫框拖满窗口 */
      at(t + 1070, function () { sec.classList.add('s-tool'); });            /* 两条栏滑入 + 取色块 + 补一笔 */
      at(t + 4870, play);                                                    /* 停 3.8s 复位重播；要只播一次就删这一行 */
    }

    /* 等网络字体到齐再开跑：JetBrains Mono 没到之前用的是回退等宽，窄一档 → 最长行不折 → 选区按矮的那版定死，
       字体一到行一折，终端下面几行就露在紫框外面（1024 档实测差 68px）。
       字体走 CDN，国内可能很慢甚至不通，所以最迟 1.2s 也得起，否则首屏一片空白。 */
    var booted = false;
    function boot() {
      if (booted) return;
      booted = true;
      play();
      staticHero.addEventListener('change', play);
      addEventListener('resize', layout);
    }
    if (staticHero.matches) boot();
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve())
      .then(function () { boot(); layout(); });
    setTimeout(boot, 1200);
  })();

})();
