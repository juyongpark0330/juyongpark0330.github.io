/* IE Field Kit — shared behaviour for document pages.
   Theme toggle (same storage key as the calculators) and EN/한국어 switching.
   English is the text in the HTML; Korean comes from the page's own
   <script type="application/json" id="i18n-kr"> block. No network calls. */
(function () {
  'use strict';

  var THEME_KEY = 'iekit.theme.v1';
  var LANG_KEY = 'iekit.doclang.v1';
  var STATE_KEY = 'iekit.state.v1'; /* language chosen on the calculator page */

  var BASE_KR = {
    'brand.tag': '산업공학 엔지니어를 위한 현장 계산기',
    'lang.label': '언어',
    'nav.calc': '계산기',
    'nav.guides': '가이드',
    'nav.games': '게임',
    'nav.about': '소개',
    'nav.privacy': '개인정보',
    'nav.contact': '문의',
    'theme.toDark': '어두운 테마로 전환',
    'theme.toLight': '밝은 테마로 전환',
    'foot.note': '회원가입도, 추적도 없습니다. 계산은 브라우저 안에서만 이루어지고, 저장한 결과는 이 기기에 남습니다.',
    'foot.about': '소개',
    'foot.privacy': '개인정보 처리방침',
    'foot.contact': '문의',
    'foot.guides': '가이드',
    'foot.games': '게임',
    'foot.chajazak': '차자작 앱',
    'foot.rights': '© 2026 IE Field Kit · 현장에서 쓴 도구 · 콘텐츠 © @Marin78826'
  };

  var root = document.documentElement;
  var dict = {};
  var nodes = [];
  var ariaNodes = [];

  function readStore(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function writeStore(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function initialLang() {
    var l = readStore(LANG_KEY);
    if (l !== 'en' && l !== 'kr') {
      try {
        var s = JSON.parse(readStore(STATE_KEY) || 'null');
        if (s && (s.lang === 'en' || s.lang === 'kr')) l = s.lang;
      } catch (e) {}
    }
    return (l === 'kr') ? 'kr' : 'en';
  }

  function syncThemeLabel() {
    var btn = document.getElementById('theme-btn');
    if (!btn) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    var lang = root.getAttribute('data-lang');
    var key = dark ? 'theme.toLight' : 'theme.toDark';
    var en = dark ? 'Switch to light theme' : 'Switch to dark theme';
    var label = (lang === 'kr' && dict[key]) ? dict[key] : en;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function apply(lang) {
    root.setAttribute('lang', lang === 'kr' ? 'ko' : 'en');
    root.setAttribute('data-lang', lang);

    nodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      var kr = dict[k];
      var next = (lang === 'kr' && kr != null) ? kr : n.__en;
      if (n.innerHTML !== next) n.innerHTML = next;
    });

    ariaNodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n-aria');
      var value = (lang === 'kr' && dict[k] != null) ? dict[k] : n.__enAria;
      n.setAttribute('aria-label', value);
    });

    var title = root.getAttribute('data-title-' + lang);
    if (title) document.title = title;
    var md = document.querySelector('meta[name="description"]');
    if (md) {
      var d = md.getAttribute('data-desc-' + lang);
      if (d) md.setAttribute('content', d);
    }

    Array.prototype.forEach.call(document.querySelectorAll('.langbtn'), function (b) {
      var on = b.getAttribute('data-lang') === lang;
      if (on) b.classList.add('on'); else b.classList.remove('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    syncThemeLabel();
    writeStore(LANG_KEY, lang);
  }

  function setLang(lang) {
    if (lang !== 'en' && lang !== 'kr') return;
    apply(lang);
  }

  function toggleTheme() {
    var next = (root.getAttribute('data-theme') === 'dark') ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    writeStore(THEME_KEY, next);
    syncThemeLabel();
  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (n) {
      if (n.__en !== undefined) return;
      n.__en = n.innerHTML;
      nodes.push(n);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (n) {
      if (n.__enAria !== undefined) return;
      n.__enAria = n.getAttribute('aria-label') || '';
      ariaNodes.push(n);
    });

    var block = document.getElementById('i18n-kr');
    if (block) {
      try {
        var page = JSON.parse(block.textContent);
        dict = Object.assign({}, BASE_KR, page);
      } catch (e) { dict = Object.assign({}, BASE_KR); }
    } else {
      dict = Object.assign({}, BASE_KR);
    }

    apply(initialLang());

    var themeBtn = document.getElementById('theme-btn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    Array.prototype.forEach.call(document.querySelectorAll('.langbtn'), function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
