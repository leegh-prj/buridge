/* 부릿지 글씨 크기 조절 — 모든 페이지 왼쪽 아래 "가+" 버튼.
   <script src="font-size.js"></script>                 rem 단위 페이지: 기본 글자 크기를 키움(레이아웃 유지)
   <script src="font-size.js" data-mode="zoom"></script> px 단위 페이지: 화면 전체를 확대
   data-bottom="72" → 페이지 하단 고정 바가 있으면 버튼을 그만큼 위로 올림
   선택한 크기는 localStorage 'buridge-fs'에 저장돼 모든 페이지에 같이 적용됩니다. */
(function () {
  var STEPS = [
    { v: 1, label: '기본' },
    { v: 1.15, label: '크게' },
    { v: 1.3, label: '더 크게' },
    { v: 1.45, label: '아주 크게' }
  ];
  var KEY = 'buridge-fs', TIP = 'buridge-fs-tip';
  var me = document.currentScript || {};
  var mode = (me.getAttribute && me.getAttribute('data-mode')) || 'rem';
  var bottom = +((me.getAttribute && me.getAttribute('data-bottom')) || 0);
  var root = document.documentElement, base = null;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function idx() { var i = +get(KEY); return i >= 0 && i < STEPS.length ? i : 0; }

  function apply(i) {
    var s = STEPS[i].v;
    if (mode === 'zoom') { root.style.zoom = s === 1 ? '' : s; return; }
    if (base === null) { root.style.fontSize = ''; base = parseFloat(getComputedStyle(root).fontSize) || 16; }
    root.style.fontSize = s === 1 ? '' : (base * s) + 'px';
    // 오늘의 뉴스 팝업(news-popup.js)은 px 단위라 따로 확대
    var z = document.getElementById('bfs-z');
    if (!z) { z = document.createElement('style'); z.id = 'bfs-z'; (document.head || root).appendChild(z); }
    z.textContent = s === 1 ? '' : '.bnp-back{zoom:' + s + '}';
  }
  apply(idx());   // 화면이 그려지기 전에 바로 적용 (깜빡임 방지)

  // 가독성: 한국어 낱말이 줄 끝에서 둘로 쪼개지지 않게(긴 숫자·주소는 필요할 때만 끊음)
  // 모바일: 브라우저 글자 자동 확대 끄기, 긴 낱말은 필요할 때만 줄바꿈,
  //         넘치는 것은 잘라 화면이 축소되어 보이지 않게(clip은 sticky 머리말을 깨지 않음)
  (function () {
    var r = document.createElement('style'); r.id = 'bfs-read';
    r.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}body{word-break:keep-all;overflow-wrap:break-word;overflow-x:clip;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}';
    (document.head || root).appendChild(r);
  })();

  var CSS = [
    '.bfs{position:fixed;left:14px;bottom:calc(' + (14 + bottom) + 'px + env(safe-area-inset-bottom,0px));z-index:40;font-family:Pretendard Variable,Pretendard,-apple-system,system-ui,Apple SD Gothic Neo,Malgun Gothic,sans-serif;}',
    '.bfs-btn{display:flex;align-items:center;gap:6px;height:40px;padding:0 13px 0 11px;border-radius:20px;border:1px solid rgba(30,43,68,.16);background:rgba(255,255,255,.94);color:#1E2B44;font-size:14px;font-weight:800;box-shadow:0 2px 8px rgba(12,32,64,.12);cursor:pointer;letter-spacing:-.02em;backdrop-filter:blur(6px);}',
    '.bfs-btn .g1{font-size:12px;opacity:.6}.bfs-btn .g2{font-size:17px;color:#A8843E;margin-left:-3px}',
    '.bfs-btn .t{font-size:13px;font-weight:700;color:#46607C}',
    '.bfs-btn:focus-visible{outline:3px solid #6AA0F0;outline-offset:2px}',
    '.bfs-panel{position:absolute;left:0;bottom:54px;width:min(300px,calc(100vw - 28px));background:#fff;color:#1A2E44;border:1px solid #D8E0EC;border-radius:16px;padding:14px;box-shadow:0 12px 32px rgba(12,32,64,.25);display:none}',
    '.bfs.open .bfs-panel{display:block}',
    '.bfs-h{display:flex;align-items:center;justify-content:space-between;font-size:15px;font-weight:800;margin-bottom:10px}',
    '.bfs-x{border:none;background:none;font-size:20px;line-height:1;color:#576E83;cursor:pointer;padding:4px 6px}',
    '.bfs-row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}',
    '.bfs-o{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:74px;border:2px solid #D8E0EC;border-radius:12px;background:#F7F9FC;color:#1A2E44;cursor:pointer;padding:6px 2px}',
    '.bfs-o b{line-height:1;font-weight:900}',
    '.bfs-o span{font-size:12px;font-weight:700;color:#374F6B;white-space:nowrap}',
    '.bfs-o[aria-pressed="true"]{border-color:#2563EB;background:#EBF1FF}',
    '.bfs-o[aria-pressed="true"] span{color:#2563EB}',
    '.bfs-note{font-size:12px;color:#576E83;margin-top:10px;line-height:1.5}',
    '.bfs-tip{position:absolute;left:0;bottom:56px;width:max-content;max-width:calc(100vw - 28px);background:#F5B83D;color:#3A2600;font-size:14px;font-weight:800;padding:10px 34px 10px 14px;border-radius:12px;box-shadow:0 6px 18px rgba(12,32,64,.25);animation:bfs-pop .35s ease-out}',
    '.bfs-tip::after{content:"";position:absolute;left:22px;bottom:-7px;border:8px solid transparent;border-bottom:0;border-top-color:#F5B83D}',
    '.bfs-tip button{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:none;background:none;font-size:16px;color:#3A2600;cursor:pointer;padding:4px}',
    '@keyframes bfs-pop{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.bfs-tip{animation:none}}',
    '@media print{.bfs{display:none}}'
  ].join('\n');

  function build() {
    if (document.querySelector('.bfs')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var box = document.createElement('div'); box.className = 'bfs';
    box.innerHTML =
      '<div class="bfs-panel" role="dialog" aria-label="글씨 크기"><div class="bfs-h">글씨 크기<button class="bfs-x" type="button" aria-label="닫기">×</button></div>' +
      '<div class="bfs-row">' + STEPS.map(function (s, i) { return '<button class="bfs-o" type="button" data-i="' + i + '"><b style="font-size:' + Math.round(16 * s.v) + 'px">가</b><span>' + s.label + '</span></button>'; }).join('') + '</div>' +
      '<div class="bfs-note">고른 크기는 부릿지 모든 페이지에 똑같이 적용되고, 다음에 와도 유지됩니다.</div></div>' +
      '<button class="bfs-btn" type="button" aria-haspopup="dialog" aria-expanded="false"><span class="g1">가</span><span class="g2">가</span><span class="t">글씨 크기</span></button>';
    document.body.appendChild(box);
    var btn = box.querySelector('.bfs-btn'), opts = box.querySelectorAll('.bfs-o');
    function mark() { var i = idx(); for (var k = 0; k < opts.length; k++) opts[k].setAttribute('aria-pressed', String(k === i)); btn.querySelector('.t').textContent = i ? '글씨 ' + STEPS[i].label : '글씨 크기'; }
    function open(o) { box.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); if (o) hideTip(true); }
    btn.onclick = function () { open(!box.classList.contains('open')); };
    box.querySelector('.bfs-x').onclick = function () { open(false); btn.focus(); };
    for (var k = 0; k < opts.length; k++) opts[k].onclick = function () { set(KEY, this.getAttribute('data-i')); apply(idx()); mark(); };
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) { open(false); btn.focus(); } });
    mark();

    // 처음 온 사람에게 두 번까지 말풍선으로 알려 줌 (글씨를 이미 바꾼 사람은 안 보임)
    var tip = null, seen = +get(TIP) || 0;
    function hideTip(done) { if (tip) { tip.remove(); tip = null; } if (done) set(TIP, '9'); }
    function popupOpen() { var p = document.querySelector('.bnp-back'); return p && p.offsetParent !== null; }
    if (!idx() && seen < 2) {
      var wait = setInterval(function () {   // 오늘의 뉴스 팝업이 닫힌 뒤에 알려 줌
        if (popupOpen()) return;
        clearInterval(wait);
        setTimeout(showTip, 1500);
      }, 800);
    }
    function showTip() {
      if (box.classList.contains('open') || popupOpen() || idx()) return;
      tip = document.createElement('div'); tip.className = 'bfs-tip'; tip.setAttribute('role', 'status');
      tip.innerHTML = '글씨가 작게 보이나요? 여기서 키울 수 있어요<button type="button" aria-label="알림 닫기">×</button>';
      tip.querySelector('button').onclick = function (e) { e.stopPropagation(); hideTip(true); };
      box.appendChild(tip); set(TIP, String(seen + 1));
      setTimeout(function () { hideTip(false); }, 9000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
