// 다크 모드 전환 (기본은 기기 설정, 버튼을 누르면 고른 값을 기억)
function isDark() {
  var t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
function syncTheme() {
  var dark = isDark();
  document.querySelectorAll('.theme-btn .t').forEach(function (el) {
    el.setAttribute('data-ko', dark ? '라이트' : '다크');
    el.setAttribute('data-en', dark ? 'Light' : 'Dark');
    el.textContent = el.getAttribute(document.documentElement.lang === 'en' ? 'data-en' : 'data-ko');
  });
  document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', dark ? '#0d1117' : '#ffffff'); });
}
(function () {
  document.querySelectorAll('.theme-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('site-theme', next); } catch (e) {}
      syncTheme();
    });
  });
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', syncTheme);
  }
})();

// 언어 전환 (한국어 / English)
var SITE_LANG = 'ko';
(function () {
  var root = document.documentElement;
  var nodes = document.querySelectorAll('.t');
  nodes.forEach(function (el) { el.setAttribute('data-ko', el.innerHTML); });
  syncTheme();
  function apply(lang) {
    SITE_LANG = lang;
    nodes.forEach(function (el) { el.innerHTML = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-ko'); });
    root.lang = lang;
    var t = root.getAttribute('data-title-' + lang); if (t) document.title = t;
    root.classList.toggle('is-en', lang === 'en');
    try { localStorage.setItem('site-lang', lang); } catch (e) {}
    syncTheme();
  }
  var saved = null;
  try { saved = localStorage.getItem('site-lang'); } catch (e) {}
  var start = saved || ((navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en');
  apply(start);
  syncTheme();
  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () { apply(SITE_LANG === 'en' ? 'ko' : 'en'); });
  });
})();

// 복사 버튼 (이메일 · 문의 양식)
(function () {
  var L = { ko: ['복사됨', '복사 실패'], en: ['Copied', 'Failed'] };
  function fallback(text) {
    var t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t); return ok;
  }
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    var label = btn.querySelector('.t');
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy-' + SITE_LANG) || btn.getAttribute('data-copy');
      function done(ok) {
        if (label) label.textContent = L[SITE_LANG][ok ? 0 : 1];
        btn.classList.toggle('done', ok);
        setTimeout(function () {
          if (label) label.innerHTML = label.getAttribute(SITE_LANG === 'en' ? 'data-en' : 'data-ko');
          btn.classList.remove('done');
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback(text)); });
      } else { done(fallback(text)); }
    });
  });
})();

// 작은 화면 목차 (☰ 버튼으로 열고 닫기)
(function () {
  var side = document.querySelector('.sidebar');
  var bar = document.querySelector('.topbar-in');
  if (!side || !bar) return;
  side.classList.add('drawer');
  if (!side.id) side.id = 'site-sidebar';
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'side-toggle';
  btn.setAttribute('aria-label', 'Open menu');
  btn.setAttribute('aria-controls', side.id);
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  bar.insertBefore(btn, bar.firstChild);
  bar.classList.add('has-toggle');
  var close = document.createElement('button');
  close.type = 'button'; close.className = 'side-close';
  close.setAttribute('aria-label', 'Close menu');
  close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  side.insertBefore(close, side.firstChild);
  var dim = document.createElement('div');
  dim.className = 'side-backdrop';
  document.body.appendChild(dim);
  function set(open) {
    document.body.classList.toggle('side-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { set(!document.body.classList.contains('side-open')); });
  close.addEventListener('click', function () { set(false); });
  dim.addEventListener('click', function () { set(false); });
  side.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();
