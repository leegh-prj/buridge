/* 부릿지 오답노트 — 여러 페이지에서 틀린 객관식 문제를 한곳에 모아 간격을 두고 다시 낸다.
   BuWrong.miss({id, q, o, a, e, src, url})  틀린 문제 담기 (이미 있으면 처음 단계로)
   BuWrong.review(id, ok)                    복습 결과: 맞히면 다음 단계(1일 → 3일 → 7일 → 익힘), 틀리면 1일 뒤
   BuWrong.items() / BuWrong.due()           전체 / 오늘 복습할 문제 (익힌 문제 제외)
   BuWrong.remove(id)
   저장: localStorage 'buridge-wrong' (이 기기에만) */
(function () {
  var KEY = 'buridge-wrong', GAP = [1, 3, 7];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function day(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (n || 0)); return d.getTime(); }
  function strip(s) { return String(s == null ? '' : s); }
  var W = {
    miss: function (it) {
      if (!it || !it.id || !it.o || it.a == null) return;
      var d = load(), old = d[it.id] || {};
      d[it.id] = {
        q: strip(it.q), o: it.o.map(strip), a: it.a, e: strip(it.e), src: strip(it.src), url: it.url || '',
        box: 0, due: day(GAP[0]), added: old.added || Date.now(), n: (old.n || 0) + 1, done: false
      };
      save(d);
      W.toast('오답노트에 담았어요 · ' + GAP[0] + '일 뒤 다시 풀어요');
    },
    review: function (id, ok) {
      var d = load(), it = d[id]; if (!it) return;
      if (ok) { it.box++; if (it.box >= GAP.length) { it.done = true; it.due = 0; } else it.due = day(GAP[it.box]); }
      else { it.box = 0; it.due = day(GAP[0]); it.n = (it.n || 0) + 1; it.done = false; }
      save(d);
    },
    remove: function (id) { var d = load(); delete d[id]; save(d); },
    items: function () { var d = load(); return Object.keys(d).map(function (k) { var x = d[k]; x.id = k; return x; }); },
    due: function () { var t = day(0); return W.items().filter(function (x) { return !x.done && x.due <= t; }); },
    gap: GAP,
    toast: function (msg) {
      if (typeof document === 'undefined') return;
      var el = document.getElementById('bw-toast');
      if (!el) {
        el = document.createElement('a'); el.id = 'bw-toast'; el.href = '부동산_오답노트_2026.html';
        el.style.cssText = 'position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:1200;background:#1E2B44;color:#fff;font-size:.84rem;font-weight:600;padding:9px 14px;border-radius:20px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.18);opacity:0;transition:opacity .2s;white-space:nowrap;font-family:inherit';
        document.body.appendChild(el);
      }
      el.textContent = msg + ' →';
      el.style.opacity = '1'; el.style.pointerEvents = 'auto'; clearTimeout(el._t); el._t = setTimeout(function () { el.style.opacity = '0'; el.style.pointerEvents = 'none'; }, 2600);
    }
  };
  window.BuWrong = W;
})();
