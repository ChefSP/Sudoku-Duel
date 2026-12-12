/* Sudoku Duel – language engine.
   Polish is the source language. When English is active, every Polish text that appears on the page
   (static HTML, texts inserted by scripts, attributes, alert/confirm/prompt, share texts, canvas texts)
   is translated with the dictionary from i18n-en.js. */
(function () {
  'use strict';
  var KEY = 'sd_lang';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var path = location.pathname.replace(/\/+$/, '');
  if (path === '/en') { set('en'); try { history.replaceState(null, '', '/' + location.search + location.hash); } catch (e) {} }
  else if (path === '/pl') { set('pl'); try { history.replaceState(null, '', '/' + location.search + location.hash); } catch (e) {} }

  var saved = get();
  var nav = (navigator.language || 'pl').toLowerCase();
  var lang = saved === 'en' || saved === 'pl' ? saved : (nav.indexOf('pl') === 0 ? 'pl' : 'en');
  window.LANG = lang;
  window.setLang = function (l) { set(l === 'en' ? 'en' : 'pl'); location.reload(); };
  document.documentElement.lang = lang;
  if (lang !== 'en') { window.tr = function (s) { return s; }; return; }

  var DICT = window.I18N_EN || {};
  var BLOCKS = window.I18N_BLOCKS || {};
  var keys = Object.keys(DICT).filter(function (k) { return k; }).sort(function (a, b) { return b.length - a.length; });
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  var L = /\p{L}/u;
  var parts = keys.map(function (k) {
    return (L.test(k.charAt(0)) ? '(?<!\\p{L})' : '') + esc(k) + (L.test(k.charAt(k.length - 1)) ? '(?!\\p{L})' : '');
  });
  var RE = parts.length ? new RegExp(parts.join('|'), 'gu') : null;
  var cache = new Map();

  function tr(s) {
    if (typeof s !== 'string' || !s || !RE) return s;
    var c = cache.get(s);
    if (c !== undefined) return c;
    var out;
    var t = s.trim();
    if (t && DICT[t] !== undefined) out = s.replace(t, function () { return DICT[t]; });
    else out = s.replace(RE, function (m) { return DICT[m] !== undefined ? DICT[m] : m; });
    if (cache.size > 4000) cache.clear();
    cache.set(s, out);
    return out;
  }
  window.tr = tr;

  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 0 };
  var done = new WeakMap();
  var HREFS = { '/regulamin.html': '/terms.html', '/prywatnosc.html': '/privacy.html', '/lekcje': '/en/lessons' };

  function text(n) {
    var v = n.nodeValue;
    if (done.get(n) === v) return;
    var o = tr(v);
    if (o !== v) n.nodeValue = o;
    done.set(n, o);
  }
  function attrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (v) { var o = tr(v); if (o !== v) el.setAttribute(a, o); }
    }
    var h = el.getAttribute('href');
    if (h) {
      var base = h.split('?')[0].split('#')[0];
      if (HREFS[base]) el.setAttribute('href', HREFS[base] + h.slice(base.length));
      else if (base.indexOf('/lekcje/') === 0) el.setAttribute('href', '/en' + h.replace('/lekcje/', '/lessons/'));
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!(root.parentNode && SKIP[root.parentNode.nodeName])) text(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      if (SKIP[root.nodeName] || root.hasAttribute('data-noi18n')) return;
      var b = root.getAttribute('data-blk');
      if (b && BLOCKS[b] && root.getAttribute('data-blk-done') !== '1') { root.innerHTML = BLOCKS[b]; root.setAttribute('data-blk-done', '1'); }
      attrs(root);
    }
    var c = root.firstChild;
    while (c) { var nx = c.nextSibling; walk(c); c = nx; }
  }

  function start() {
    walk(document.documentElement);
    document.title = tr(document.title);
    var md = document.querySelector('meta[name=description]');
    if (md) md.setAttribute('content', tr(md.getAttribute('content') || ''));
  }
  var mo = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === 'characterData') { if (!(m.target.parentNode && SKIP[m.target.parentNode.nodeName])) text(m.target); }
      else if (m.type === 'attributes') { if (m.target.nodeType === 1) attrs(m.target); }
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['href']) });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  // dialogs and sharing
  ['alert', 'confirm', 'prompt'].forEach(function (f) {
    var orig = window[f].bind(window);
    window[f] = function (msg, def) { return orig(tr(String(msg == null ? '' : msg)), def); };
  });
  if (navigator.share) {
    var os = navigator.share.bind(navigator);
    navigator.share = function (d) {
      if (d) { d = Object.assign({}, d); if (d.title) d.title = tr(d.title); if (d.text) d.text = tr(d.text); }
      return os(d);
    };
  }
  if (window.CanvasRenderingContext2D) {
    var ft = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (s) { arguments[0] = tr(String(s)); return ft.apply(this, arguments); };
  }
  // dates and numbers in English format
  ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'].forEach(function (f) {
    var o = Date.prototype[f];
    Date.prototype[f] = function (loc, opt) { if (loc === 'pl-PL' || loc === 'pl' || loc === undefined) loc = 'en-GB'; return o.call(this, loc, opt); };
  });
})();
