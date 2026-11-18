// 스크롤하면 섹션이 아래에서 올라오게
(function () {
  var items = document.querySelectorAll('.reveal');
  function showAll() { items.forEach(function (el) { el.classList.add('show'); }); }
  if (!('IntersectionObserver' in window)) { showAll(); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  items.forEach(function (el) { io.observe(el); });
  // 혹시 감지가 안 되는 환경이면 3초 뒤 전부 보이게
  setTimeout(showAll, 3000);
})();

// 언어 전환 (한국어 / English)
var SITE_LANG = 'ko';
(function () {
  var root = document.documentElement;
  var nodes = document.querySelectorAll('.t');
  nodes.forEach(function (el) { el.setAttribute('data-ko', el.innerHTML); });
  function apply(lang) {
    SITE_LANG = lang;
    nodes.forEach(function (el) { el.innerHTML = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-ko'); });
    root.lang = lang;
    var t = root.getAttribute('data-title-' + lang); if (t) document.title = t;
    root.classList.toggle('is-en', lang === 'en');
    try { localStorage.setItem('site-lang', lang); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('site-lang'); } catch (e) {}
  var start = saved || ((navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en');
  apply(start);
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
