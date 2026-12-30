/* 홈 화면 설치(앱처럼 열기)와 오프라인 보기 — sw.js 등록. 모든 페이지가 불러온다.
   설치할 수 있는 브라우저(안드로이드 크롬·삼성 인터넷 등)에서는 홈에 "홈 화면에 추가" 한 줄을 보여 준다(닫으면 30일 동안 안 보임). */
(function () {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  var KEY = 'buridge-install-hide', ev = null;
  function hidden() { try { return Date.now() < +(localStorage.getItem(KEY) || 0); } catch (e) { return false; } }
  addEventListener('beforeinstallprompt', function (e) {
    var anchor = document.getElementById('weeklySummary');
    if (!anchor || hidden()) return;
    e.preventDefault(); ev = e;
    if (document.getElementById('installBar')) return;
    var d = document.createElement('div'); d.id = 'installBar';
    d.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;border:1px solid var(--rule,#D4DCE8);background:var(--sf,#fff);border-radius:10px;padding:10px 14px;margin-bottom:16px;font-size:.85rem;color:var(--ink2,#374F6B)';
    d.innerHTML = '<span style="flex:1;min-width:0">홈 화면에 추가하면 앱처럼 바로 열리고, 이미 본 강의는 인터넷이 약해도 열립니다.</span>' +
      '<button type="button" data-a="go" style="border:0;background:var(--ink,#1A2E44);color:#fff;border-radius:8px;padding:7px 12px;font:inherit;font-size:.82rem;font-weight:600;cursor:pointer">홈 화면에 추가</button>' +
      '<button type="button" data-a="no" style="border:0;background:none;color:var(--ink3,#576E83);font:inherit;font-size:.8rem;cursor:pointer;text-decoration:underline">닫기</button>';
    anchor.insertAdjacentElement('afterend', d);
    d.addEventListener('click', function (x) {
      var a = x.target.getAttribute && x.target.getAttribute('data-a'); if (!a) return;
      if (a === 'go' && ev) { ev.prompt(); ev.userChoice.finally(function () { d.remove(); ev = null; }); }
      if (a === 'no') { try { localStorage.setItem(KEY, String(Date.now() + 30 * 864e5)); } catch (e) {} d.remove(); }
    });
  });
  addEventListener('appinstalled', function () { var d = document.getElementById('installBar'); if (d) d.remove(); });
})();
