/* "틀린 곳 알려주기" — 모든 페이지 맨 아래 작은 링크 + 강의·뉴스 카드별 링크(.report-link, data-where).
   보내면 /api/report → GitHub 이슈(라벨 '신고'). 데일리 사실 확인·주간 점검이 확인 후 고치고 닫는다.
   글을 드래그해 고른 채로 열면 그 문장이 "해당 문장"에 미리 들어간다. */
(function () {
  if (window.BuridgeReport) return;
  var css = '.report-row{text-align:right;margin-top:10px}' +
    '.report-link{background:none;border:0;padding:4px 0;font:inherit;font-size:.75rem;color:#8A94A6;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.report-link:hover{color:#4A5568}' +
    '.nc .report-link{display:block;margin:6px 0 0 auto}' +
    '#rp-foot{text-align:center;padding:18px 16px 26px}' +
    '#rp-bg{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10050;display:flex;align-items:flex-end;justify-content:center}' +
    '@media(min-width:640px){#rp-bg{align-items:center}}' +
    '#rp-box{background:#fff;color:#1A202C;width:100%;max-width:480px;border-radius:16px 16px 0 0;padding:20px 18px 18px;box-sizing:border-box;max-height:92dvh;overflow:auto;font-size:.9rem;line-height:1.55}' +
    '@media(min-width:640px){#rp-box{border-radius:14px}}' +
    '#rp-box h3{margin:0 0 4px;font-size:1.05rem}' +
    '#rp-box .rp-s{color:#64748B;font-size:.8rem;margin:0 0 12px}' +
    '#rp-box label{display:block;font-size:.8rem;font-weight:600;margin:10px 0 4px;color:#334155}' +
    '#rp-box textarea,#rp-box input[type=text]{width:100%;box-sizing:border-box;border:1px solid #CBD5E1;border-radius:8px;padding:9px 10px;font:inherit;font-size:.9rem;background:#fff;color:#1A202C}' +
    '#rp-box textarea{min-height:92px;resize:vertical}' +
    '#rp-box .rp-q{min-height:56px}' +
    '#rp-box .rp-n{font-size:.75rem;color:#94A3B8;margin-top:8px}' +
    '#rp-box .rp-b{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}' +
    '#rp-box button.rp-go,#rp-box button.rp-x{border-radius:8px;padding:9px 16px;font:inherit;font-size:.88rem;font-weight:600;cursor:pointer;border:1px solid #CBD5E1;background:#fff;color:#334155}' +
    '#rp-box button.rp-go{background:#1E3A5F;border-color:#1E3A5F;color:#fff}' +
    '#rp-box button:disabled{opacity:.5}' +
    '#rp-box .rp-m{font-size:.82rem;margin-top:10px;color:#B91C1C}' +
    '#rp-box .rp-ok{color:#166534}' +
    '#rp-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var page = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function open(where, quote) {
    if (document.getElementById('rp-bg')) return;
    var sel = quote || String(window.getSelection ? window.getSelection() : '').trim().slice(0, 400);
    var bg = document.createElement('div'); bg.id = 'rp-bg';
    bg.innerHTML = '<div id="rp-box" role="dialog" aria-modal="true" aria-labelledby="rp-t">' +
      '<h3 id="rp-t">틀린 곳 알려주기</h3><p class="rp-s">숫자·날짜·규칙이 틀렸거나 바뀐 것을 알려 주세요. 확인되면 고칩니다(보통 하루 안).</p>' +
      '<label for="rp-w">어디인가요</label><input type="text" id="rp-w" maxlength="120" value="' + esc(where || document.title.split(' — ')[0]) + '">' +
      '<label for="rp-q">해당 문장 (선택)</label><textarea id="rp-q" class="rp-q" maxlength="400" placeholder="틀린 문장을 붙여 넣어 주세요">' + esc(sel) + '</textarea>' +
      '<label for="rp-msg">무엇이 틀렸나요</label><textarea id="rp-msg" maxlength="1000" placeholder="예: 기준금리가 3.00%로 나오는데 11.26에 3.25%로 올랐어요. (출처가 있으면 함께 적어 주세요)"></textarea>' +
      '<input type="text" id="rp-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="rp-n">보낸 내용은 공개 게시판(GitHub)에 저장됩니다. 이름·연락처 같은 개인정보는 쓰지 마세요.</p>' +
      '<div class="rp-m" id="rp-m" role="status"></div>' +
      '<div class="rp-b"><button type="button" class="rp-x">닫기</button><button type="button" class="rp-go">보내기</button></div></div>';
    document.body.appendChild(bg);
    var msg = bg.querySelector('#rp-msg'), m = bg.querySelector('#rp-m'), go = bg.querySelector('.rp-go');
    function close() { bg.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
    bg.querySelector('.rp-x').onclick = close;
    setTimeout(function () { msg.focus(); }, 50);
    go.onclick = function () {
      var text = msg.value.trim();
      if (text.length < 4) { m.textContent = '무엇이 틀렸는지 조금 더 적어 주세요.'; msg.focus(); return; }
      go.disabled = true; m.className = 'rp-m'; m.textContent = '보내는 중…';
      fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: page, where: bg.querySelector('#rp-w').value, quote: bg.querySelector('#rp-q').value, msg: text, hp: bg.querySelector('#rp-hp').value }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
        .then(function (x) {
          if (x.ok) {
            m.className = 'rp-m rp-ok'; m.textContent = '고맙습니다. 확인한 뒤 고치겠습니다.';
            go.style.display = 'none'; bg.querySelector('.rp-x').textContent = '닫기';
          } else { go.disabled = false; m.textContent = (x.j && x.j.error) || '보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.'; }
        })
        .catch(function () { go.disabled = false; m.textContent = '인터넷 연결을 확인한 뒤 다시 시도해 주세요.'; });
    };
  }
  window.BuridgeReport = { open: open };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.report-link');
    if (!b) return;
    e.preventDefault();
    open(b.getAttribute('data-where') || '', '');
  });

  function setup() {
    // 최신동향 뉴스 카드마다 작은 링크
    if (/최신동향/.test(page)) {
      [].forEach.call(document.querySelectorAll('.nc'), function (c) {
        if (c.querySelector('.report-link')) return;
        var date = '';
        var prev = c; while (prev && !date) { prev = prev.previousElementSibling || prev.parentElement; if (prev && prev.classList && prev.classList.contains('sh')) date = (prev.querySelector('.sh-date') || {}).textContent || ''; if (prev === document.body) break; }
        var t = (c.querySelector('.nc-ttl') || {}).textContent || '';
        var b = document.createElement('button'); b.type = 'button'; b.className = 'report-link'; b.textContent = '틀린 곳 알려주기';
        b.setAttribute('data-where', ('최신동향 ' + date + ' · ' + t).replace(/\s+/g, ' ').trim().slice(0, 120));
        c.appendChild(b);
      });
    }
    // 모든 페이지 맨 아래
    if (!document.getElementById('rp-foot')) {
      var f = document.createElement('div'); f.id = 'rp-foot';
      f.innerHTML = '<button type="button" class="report-link" data-where="">이 페이지에서 틀린 곳 알려주기</button>';
      document.body.appendChild(f);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
