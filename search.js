/* 부릿지 통합 검색 — 모든 페이지 오른쪽 아래 "검색" 버튼, 단축키 / 또는 Ctrl+K
   <script src="search.js"></script>                 페이지 하단 고정 바가 있으면 data-bottom="64"
   강의·용어·정책·뉴스·페이지를 한 번에 찾습니다. 색인(search-index.js)은 검색창을 처음 열 때 불러옵니다.
   다른 스크립트에서 열기: BuridgeSearch.open('DSR') */
(function () {
  if (window.BuridgeSearch) return;
  var me = document.currentScript || {};
  var bottom = +((me.getAttribute && me.getAttribute('data-bottom')) || 0);
  var base = (me.src || '').replace(/[^\/]*$/, '');
  var RKEY = 'buridge-search-recent';
  var TYPES = [
    ['all', '전체'], ['lesson', '강의'], ['term', '용어'], ['policy', '정책'], ['news', '뉴스'], ['page', '페이지']
  ];
  var TAG = { lesson: '강의', term: '용어', policy: '정책', news: '뉴스', page: '페이지' };
  var BONUS = { term: 10, page: 8, policy: 6, lesson: 4, news: 0 };
  var SUGGEST = ['DSR', '전세가율', '청약 가점', '토지거래허가', '양도세', '종부세', '재건축', 'LTV', '기준금리', '보금자리론', '생애최초', '전세사기'];
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().replace(/[\s·・\-—–_,.'"“”‘’()\[\]]+/g, ''); }
  function cho(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i) - 0xAC00; o += c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : s[i]; }
    return o;
  }
  function isCho(s) { return /^[ㄱ-ㅎ]+$/.test(s); }

  var CSS = [
    '.bsr-btn{position:fixed;right:14px;bottom:calc(' + (14 + bottom) + 'px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;align-items:center;gap:7px;height:40px;padding:0 15px 0 12px;border-radius:20px;border:1px solid rgba(30,43,68,.16);background:rgba(255,255,255,.94);color:#1E2B44;backdrop-filter:blur(6px);font:800 14px/1 Pretendard Variable,Pretendard,-apple-system,system-ui,Apple SD Gothic Neo,Malgun Gothic,sans-serif;letter-spacing:-.02em;box-shadow:0 2px 8px rgba(12,32,64,.12);cursor:pointer}',
    '.bsr-btn svg{width:17px;height:17px;stroke:#A8843E}',
    '.bsr-btn:focus-visible{outline:3px solid #6AA0F0;outline-offset:2px}',
    '.bsr{position:fixed;inset:0;z-index:10001;display:none;background:rgba(6,14,28,.5);padding:7vh 16px 16px;font-family:Pretendard Variable,Pretendard,-apple-system,system-ui,Apple SD Gothic Neo,Malgun Gothic,sans-serif;letter-spacing:-.01em}',
    '.bsr.open{display:block}',
    '.bsr-box{--bg:#fff;--sf:#F5F7FB;--ink:#16263D;--ink2:#46607C;--rule:#DCE3EE;--hi:#FFF1C9;--sel:#EEF3FB;max-width:680px;margin:0 auto;background:var(--bg);color:var(--ink);border-radius:18px;box-shadow:0 24px 60px rgba(6,14,28,.35);display:flex;flex-direction:column;max-height:86vh;overflow:hidden}',
    '.bsr.dark .bsr-box{--bg:#111C2E;--sf:#18263C;--ink:#E7EDF6;--ink2:#9DB0C8;--rule:#2A3B55;--hi:#5A4618;--sel:#1D2E48}',
    '.bsr-top{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--rule)}',
    '.bsr-top svg{width:22px;height:22px;flex:none;stroke:#C9A45C}',
    '.bsr-in{flex:1;min-width:0;border:none;outline:none;background:none;color:var(--ink);font-weight:600;font-size:1.1rem;line-height:1.4;font-family:inherit;padding:6px 0}',
    '.bsr-in::placeholder{color:var(--ink2);font-weight:500}',
    '.bsr-x{flex:none;border:1px solid var(--rule);background:var(--sf);color:var(--ink2);border-radius:8px;font-weight:700;font-size:.8rem;line-height:1;font-family:inherit;padding:8px 10px;cursor:pointer}',
    '.bsr-chips{display:flex;gap:6px;padding:10px 16px;border-bottom:1px solid var(--rule);overflow-x:auto;scrollbar-width:none}',
    '.bsr-chips::-webkit-scrollbar{display:none}',
    '.bsr-chip{flex:none;border:1px solid var(--rule);background:var(--bg);color:var(--ink2);border-radius:999px;font-weight:700;font-size:.8rem;line-height:1;font-family:inherit;padding:8px 12px;cursor:pointer;white-space:nowrap}',
    '.bsr-chip b{font-weight:600;opacity:.75;margin-left:3px}',
    '.bsr-chip.on{background:#0C2040;border-color:#0C2040;color:#fff}',
    '.bsr.dark .bsr-chip.on{background:#C9A45C;border-color:#C9A45C;color:#111C2E}',
    '.bsr-list{overflow-y:auto;padding:6px 8px 10px;flex:1;-webkit-overflow-scrolling:touch}',
    '.bsr-it{display:block;text-decoration:none;color:inherit;padding:11px 12px;border-radius:12px;cursor:pointer}',
    '.bsr-it.sel,.bsr-it:hover{background:var(--sel)}',
    '.bsr-h{display:flex;align-items:flex-start;gap:8px}',
    '.bsr-tag{flex:none;font-size:.72rem;font-weight:800;padding:4px 7px;border-radius:6px;margin-top:1px;line-height:1}',
    '.t-lesson{background:#E3EDFB;color:#1F4E8C}.t-term{background:#E4F3EC;color:#1E6B47}.t-policy{background:#F6EBDD;color:#8A5418}.t-news{background:#F3E6EE;color:#80305C}.t-page{background:#E8E6F5;color:#4A3F8F}',
    '.bsr.dark .t-lesson{background:#1D3557;color:#A9C8F2}.bsr.dark .t-term{background:#173B2C;color:#9ED8B9}.bsr.dark .t-policy{background:#43301A;color:#EDC48F}.bsr.dark .t-news{background:#432238;color:#EAB2D0}.bsr.dark .t-page{background:#2B2750;color:#C3BCF0}',
    '.bsr-tt{font-size:.98rem;font-weight:700;line-height:1.45;word-break:keep-all}',
    '.bsr-sub{font-size:.82rem;color:var(--ink2);line-height:1.5;margin:3px 0 0 0;word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.bsr mark{background:var(--hi);color:inherit;border-radius:3px;padding:0 1px}',
    '.bsr-sec{font-size:.78rem;font-weight:800;color:var(--ink2);padding:12px 12px 6px}',
    '.bsr-sug{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 6px}',
    '.bsr-sug button{border:1px solid var(--rule);background:var(--sf);color:var(--ink);border-radius:999px;font-weight:600;font-size:.85rem;line-height:1;font-family:inherit;padding:9px 13px;cursor:pointer}',
    '.bsr-empty{padding:28px 16px;text-align:center;color:var(--ink2);font-size:.9rem;line-height:1.7}',
    '.bsr-more{display:block;width:calc(100% - 24px);margin:6px 12px;border:1px solid var(--rule);background:var(--sf);color:var(--ink);border-radius:10px;font-weight:700;font-size:.85rem;line-height:1;font-family:inherit;padding:11px;cursor:pointer}',
    '.bsr-foot{display:flex;justify-content:space-between;gap:10px;padding:9px 16px;border-top:1px solid var(--rule);font-size:.75rem;color:var(--ink2)}',
    '@media (max-width:600px){.bsr{padding:0}.bsr-box{max-height:100vh;height:100%;border-radius:0}.bsr-foot .k{display:none}.bsr-btn .t{display:none}.bsr-btn{padding:0 13px}}',
    '@media print{.bsr-btn,.bsr{display:none!important}}'
  ].join('\n');
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';

  var data = null, loading = false, wrap, input, chips, list, btn;
  var type = 'all', results = [], shown = 0, sel = -1, lastFocus = null;

  function load(cb) {
    if (data) return cb();
    if (window.BURIDGE_SEARCH) { prep(); return cb(); }
    if (loading) return;
    loading = true;
    var s = document.createElement('script');
    s.src = base + 'search-index.js';
    s.onload = function () { loading = false; prep(); cb(); };
    s.onerror = function () { loading = false; list.innerHTML = '<div class="bsr-empty">검색 자료를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 다시 열어 주세요.</div>'; };
    document.head.appendChild(s);
  }
  function prep() {
    var it = (window.BURIDGE_SEARCH || {}).items || [];
    data = it.map(function (x, i) {
      return { type: x[0], title: x[1], sub: x[2], href: x[3], t: norm(x[1]), s: norm(x[2]), k: norm(x[4]), c: cho(x[1].replace(/\s/g, '')), i: i };
    });
  }

  function search(q) {
    var toks = q.trim().split(/\s+/).map(norm).filter(Boolean);
    if (!toks.length) return [];
    var full = norm(q), out = [];
    for (var n = 0; n < data.length; n++) {
      var d = data[n], sc = 0, ok = true;
      for (var j = 0; j < toks.length; j++) {
        var w = toks[j], p = d.t.indexOf(w);
        if (p === 0) sc += 40;
        else if (p > 0) sc += 24;
        else if (isCho(w) && d.c.indexOf(w) >= 0) sc += 20;
        else if (d.k.indexOf(w) >= 0) sc += 12;
        else if (d.s.indexOf(w) >= 0) sc += 6;
        else { ok = false; break; }
      }
      if (!ok) continue;
      if (d.t === full) sc += 60;
      if (sc >= 24) sc += BONUS[d.type] || 0;
      if (d.type === 'news' || d.type === 'lesson') sc += d.type === 'news' ? -d.i / 2000 : d.i / 2000; // 뉴스는 최신, 강의는 새 강의 조금 앞으로
      out.push({ d: d, sc: sc });
    }
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out.map(function (o) { return o.d; });
  }

  function mark(text, q) {
    var toks = q.trim().split(/\s+/).filter(function (w) { return w && !isCho(w); });
    var h = esc(text);
    if (!toks.length) return h;
    var re = new RegExp('(' + toks.map(function (w) { return esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    return h.replace(re, '<mark>$1</mark>');
  }

  function row(d, q, idx) {
    return '<a class="bsr-it" href="' + esc(base + d.href) + '" data-i="' + idx + '"><div class="bsr-h"><span class="bsr-tag t-' + d.type + '">' + TAG[d.type] + '</span><div style="min-width:0"><div class="bsr-tt">' + mark(d.title, q) + '</div>' +
      (d.sub ? '<div class="bsr-sub">' + mark(d.sub, q) + '</div>' : '') + '</div></div></a>';
  }

  function recent() { try { return JSON.parse(get(RKEY) || '[]').slice(0, 6); } catch (e) { return []; } }
  function remember(q) {
    q = q.trim(); if (!q) return;
    var r = recent().filter(function (x) { return x !== q; }); r.unshift(q); set(RKEY, JSON.stringify(r.slice(0, 6)));
  }

  function render() {
    var q = input.value;
    sel = -1;
    if (!data) { list.innerHTML = '<div class="bsr-empty">검색 자료를 불러오는 중…</div>'; return; }
    if (!q.trim()) {
      chips.style.display = 'none';
      var r = recent(), n = (window.BURIDGE_SEARCH || {}).n || {};
      var pill = function (w) { return '<button type="button" data-q="' + esc(w) + '">' + esc(w) + '</button>'; };
      list.innerHTML = (r.length ? '<div class="bsr-sec">최근 검색</div><div class="bsr-sug">' + r.map(pill).join('') + '</div>' : '') +
        '<div class="bsr-sec">많이 찾는 말</div><div class="bsr-sug">' + SUGGEST.map(pill).join('') + '</div>' +
        '<div class="bsr-empty">강의 ' + (n.lesson || 0) + '개 · 용어 ' + (n.term || 0) + '개 · 정책 ' + (n.policy || 0) + '개 · 뉴스 ' + (n.news || 0) + '건 · 페이지 ' + (n.page || 0) + '개에서 찾습니다.<br>띄어쓰기는 달라도 되고, 초성(예: ㅈㅅㄱㅇ)으로도 찾을 수 있어요.</div>';
      return;
    }
    var all = search(q), cnt = { all: all.length };
    all.forEach(function (d) { cnt[d.type] = (cnt[d.type] || 0) + 1; });
    chips.style.display = '';
    chips.innerHTML = TYPES.map(function (t) {
      return '<button type="button" class="bsr-chip' + (type === t[0] ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '<b>' + (cnt[t[0]] || 0) + '</b></button>';
    }).join('');
    results = type === 'all' ? all : all.filter(function (d) { return d.type === type; });
    shown = 0;
    list.innerHTML = '';
    if (!results.length) {
      list.innerHTML = '<div class="bsr-empty">\'' + esc(q) + '\'' + (type === 'all' ? '' : ' — ' + TAG[type]) + '에서 찾은 결과가 없습니다.<br>더 짧은 낱말로 찾거나 다른 분류를 눌러 보세요.</div>';
      return;
    }
    more();
  }
  function more() {
    var q = input.value, next = results.slice(shown, shown + 40), html = '';
    next.forEach(function (d, k) { html += row(d, q, shown + k); });
    var old = list.querySelector('.bsr-more'); if (old) old.remove();
    list.insertAdjacentHTML('beforeend', html);
    shown += next.length;
    if (shown < results.length) list.insertAdjacentHTML('beforeend', '<button type="button" class="bsr-more">결과 더 보기 (' + (results.length - shown) + '개 남음)</button>');
  }
  function move(dir) {
    var its = list.querySelectorAll('.bsr-it'); if (!its.length) return;
    if (its[sel]) its[sel].classList.remove('sel');
    sel = (sel + dir + its.length) % its.length;
    its[sel].classList.add('sel');
    its[sel].scrollIntoView({ block: 'nearest' });
  }

  function dark() {
    var el = document.body, c;
    while (el) {
      c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (c && (c.length < 4 || +c[3] > 0)) return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 110;
      el = el.parentElement;
    }
    return false;
  }

  function open(q) {
    build();
    lastFocus = document.activeElement;
    wrap.classList.toggle('dark', dark());
    wrap.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    if (typeof q === 'string') input.value = q;
    type = 'all';
    render();
    load(render);
    setTimeout(function () { input.focus(); input.select(); }, 0);
  }
  function close() {
    if (!wrap || !wrap.classList.contains('open')) return;
    remember(input.value);
    wrap.classList.remove('open');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function build() {
    if (wrap) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    wrap = document.createElement('div'); wrap.className = 'bsr';
    wrap.innerHTML = '<div class="bsr-box" role="dialog" aria-modal="true" aria-label="부릿지 검색">' +
      '<div class="bsr-top">' + ICON + '<input class="bsr-in" type="search" enterkeyhint="search" autocomplete="off" placeholder="강의·용어·정책·뉴스 검색 (예: DSR, 전세가율)" aria-label="검색어"><button type="button" class="bsr-x">닫기</button></div>' +
      '<div class="bsr-chips" role="tablist"></div><div class="bsr-list"></div>' +
      '<div class="bsr-foot"><span>부릿지 전체 검색</span><span class="k">↑↓ 이동 · Enter 열기 · Esc 닫기</span></div></div>';
    document.body.appendChild(wrap);
    input = wrap.querySelector('.bsr-in'); chips = wrap.querySelector('.bsr-chips'); list = wrap.querySelector('.bsr-list');
    var tmr;
    input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(function () { type = 'all'; render(); }, 80); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        var its = list.querySelectorAll('.bsr-it'), t = its[sel >= 0 ? sel : 0];
        if (t) { remember(input.value); location.href = t.href; }
      }
    });
    wrap.querySelector('.bsr-x').onclick = close;
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) return close();
      var c = e.target.closest('.bsr-chip'); if (c) { type = c.getAttribute('data-t'); render(); input.focus(); return; }
      var s = e.target.closest('[data-q]'); if (s) { input.value = s.getAttribute('data-q'); render(); input.focus(); return; }
      if (e.target.closest('.bsr-more')) { more(); return; }
      var a = e.target.closest('.bsr-it');
      if (a) {
        remember(input.value);
        // 같은 페이지 안의 #이동이면 창을 닫아 줌
        if (a.pathname === location.pathname && a.search === location.search && a.hash) close();
      }
    });
  }

  function addButton() {
    if (document.querySelector('.bsr-btn')) return;
    build();
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'bsr-btn'; btn.setAttribute('aria-label', '부릿지 전체 검색 (단축키 /)');
    btn.innerHTML = ICON + '<span class="t">검색</span>';
    btn.onclick = function () { open(); };
    document.body.appendChild(btn);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') return close();
    var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); open(); }
    else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); }
  });

  window.BuridgeSearch = { open: open, close: close };
  if (document.body) addButton(); else document.addEventListener('DOMContentLoaded', addButton);
})();
