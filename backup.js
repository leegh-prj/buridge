/* 내 기록 옮기기 — 이 기기 브라우저에 저장된 학습 기록(오답노트·진도·시험 점수·체크리스트 등)을
   파일이나 코드로 내보내고, 다른 기기에서 불러온다. 서버·로그인 없음.
   <div id="backup"></div>가 있는 페이지에서 카드를 그린다. */
(function () {
  var EXTRA = ['reEduState', 'done_2026', 'done_2026_pct', 'xth'];
  var SKIP = ['buridge-news-hide-date', 'buridge-news-closed', 'buridge-fs-tip', 'buridge-search-recent'];
  var PRE = 'BRG1:';
  function mine(k) { return (k.indexOf('buridge-') === 0 || EXTRA.indexOf(k) >= 0) && SKIP.indexOf(k) < 0; }
  function dump() {
    var o = {};
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (mine(k)) o[k] = localStorage.getItem(k); } } catch (e) {}
    return o;
  }
  function enc(o) { return PRE + btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, at: new Date().toISOString(), data: o })))); }
  function dec(s) {
    s = String(s).trim();
    if (s.charAt(0) === '{') return JSON.parse(s);
    if (s.indexOf(PRE) !== 0) throw new Error('code');
    return JSON.parse(decodeURIComponent(escape(atob(s.slice(PRE.length).replace(/\s+/g, '')))));
  }
  function summary(o) {
    var w = 0, d = 0, t = 0;
    try { w = (JSON.parse(o['buridge-wrong'] || '[]') || []).length; } catch (e) {}
    try { var s = JSON.parse(o.reEduState || '{}'); d = Object.keys(s.done || {}).length; } catch (e) {}
    try { t = Object.keys(JSON.parse(o.done_2026 || '{}')).length; } catch (e) {}
    var parts = ['기록 ' + Object.keys(o).length + '종'];
    if (w) parts.push('오답노트 ' + w + '문제');
    if (d) parts.push('일일학습 ' + d + '강');
    if (t) parts.push('시험 ' + t + '회');
    return parts.join(' · ');
  }
  function restore(p, msg) {
    var o = p && p.data;
    if (!o || typeof o !== 'object') { msg('기록을 읽지 못했습니다. 코드나 파일을 다시 확인해 주세요.'); return; }
    var ks = Object.keys(o).filter(mine);
    if (!ks.length) { msg('불러올 기록이 없습니다.'); return; }
    if (!confirm('이 기기의 기록을 불러온 기록으로 바꿉니다.\n(' + summary(o) + (p.at ? ', ' + p.at.slice(0, 10) + ' 저장' : '') + ')\n계속할까요?')) return;
    try { ks.forEach(function (k) { localStorage.setItem(k, o[k]); }); } catch (e) { msg('저장 공간이 부족해 불러오지 못했습니다.'); return; }
    msg('불러왔습니다. 화면을 새로 고칩니다.');
    setTimeout(function () { location.reload(); }, 800);
  }

  var box = document.getElementById('backup');
  if (!box) return;
  var css = document.createElement('style');
  css.textContent = '#backup .bk-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '#backup .bk-row button,#backup .bk-file{border:1px solid var(--border2);background:var(--surface);border-radius:8px;padding:8px 12px;font-size:.84rem;font-weight:700;color:var(--t1);cursor:pointer}' +
    '#backup textarea{width:100%;box-sizing:border-box;min-height:70px;border:1px solid var(--border2);border-radius:8px;padding:8px;font-size:.78rem;background:var(--surface);color:var(--t1);word-break:break-all}' +
    '#backup .bk-msg{font-size:.84rem;color:var(--t2);min-height:1.2em;margin-top:6px}#backup h3{font-size:.92rem;margin:16px 0 4px}';
  document.head.appendChild(css);
  box.innerHTML = '<h2>내 기록 옮기기</h2>' +
    '<p class="muted">기록은 이 기기의 브라우저에만 있습니다. 휴대폰을 바꾸거나 PC와 함께 쓰려면 여기서 내보내고 다른 기기에서 불러오세요. <span id="bk-sum"></span></p>' +
    '<h3>내보내기</h3><div class="bk-row"><button id="bk-dl">파일로 저장</button><button id="bk-cp">코드 복사</button></div>' +
    '<h3>불러오기</h3><div class="bk-row"><label class="bk-file">파일 고르기<input type="file" id="bk-f" accept=".json,application/json,text/plain" hidden></label></div>' +
    '<textarea id="bk-t" placeholder="복사한 코드를 여기에 붙여 넣으세요 (BRG1:로 시작)"></textarea>' +
    '<div class="bk-row"><button id="bk-in">코드로 불러오기</button></div><div class="bk-msg" id="bk-m"></div>';
  var $ = function (id) { return document.getElementById(id); };
  function msg(s) { $('bk-m').textContent = s; }
  $('bk-sum').textContent = '지금 이 기기: ' + summary(dump()) + '.';
  $('bk-dl').onclick = function () {
    var d = new Date(), name = 'buridge-기록-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
    var url = URL.createObjectURL(new Blob([JSON.stringify({ v: 1, at: d.toISOString(), data: dump() })], { type: 'application/json' }));
    var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    msg('파일을 저장했습니다. 다른 기기에서 "파일 고르기"로 불러오세요.');
  };
  $('bk-cp').onclick = function () {
    var c = enc(dump());
    function done() { msg('코드를 복사했습니다(' + c.length.toLocaleString() + '자). 메신저 등으로 보내 다른 기기에서 붙여 넣으세요.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(done, function () { $('bk-t').value = c; $('bk-t').select(); msg('아래 칸의 코드를 직접 복사해 주세요.'); });
    else { $('bk-t').value = c; $('bk-t').select(); msg('아래 칸의 코드를 직접 복사해 주세요.'); }
  };
  $('bk-in').onclick = function () {
    var v = $('bk-t').value; if (!v.trim()) { msg('코드를 먼저 붙여 넣어 주세요.'); return; }
    try { restore(dec(v), msg); } catch (e) { msg('코드를 읽지 못했습니다. 처음부터 끝까지 빠짐없이 붙여 넣었는지 확인해 주세요.'); }
  };
  $('bk-f').onchange = function () {
    var f = this.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () { try { restore(dec(r.result), msg); } catch (e) { msg('파일을 읽지 못했습니다. 부릿지에서 저장한 파일인지 확인해 주세요.'); } };
    r.readAsText(f); this.value = '';
  };
})();
