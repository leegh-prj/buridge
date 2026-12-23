/* 손으로 고치는 페이지의 "내용 확인일" — 주간 점검(.claude/weekly-check.md)이 최신 뉴스와 대조한 날을 적는다.
   머리말의 "YYYY.MM.DD 기준" 배지가 있으면 그 날짜를 확인일로 바꾸고, 없으면 제목(h1) 아래에 "내용 확인 YYYY.MM.DD"를 작게 보여 준다.
   날짜는 주간 점검이 고친 곳이 없어도 확인한 날로 바꾼다. */
window.PAGE_CHECKED = {
  '부동산_정책모음_2026.html': '2026-12-23',
  '부동산_경제분석_2026.html': '2026-12-23',
  '부동산_해외분석_2026.html': '2026-12-23',
  '부동산_세금가이드_2026.html': '2026-12-23',
  '부동산_규제지도_2026.html': '2026-12-23',
  '부동산_지도분석_2026.html': '2026-12-23',
  '부동산_청약가이드_2026.html': '2026-12-23',
  '부동산_내집마련플래너_2026.html': '2026-12-23',
  '부동산_실전가이드_2026.html': '2026-12-23',
  '부동산_백서_2026.html': '2026-12-23'
};
(function () {
  var page = decodeURIComponent(location.pathname.split('/').pop() || ''), d = window.PAGE_CHECKED[page];
  if (!d) return;
  function put() {
    if (document.getElementById('page-checked')) return;
    var badge = [].filter.call(document.querySelectorAll('.hd-badge, .date-badge, .hd-tag'), function (e) { return /^\d{4}\.\d{2}\.\d{2} 기준$/.test(e.textContent.trim()); })[0];
    if (badge) {
      if (badge.textContent.trim().slice(0, 10) < d.replace(/-/g, '.')) badge.textContent = d.replace(/-/g, '.') + ' 기준';
      badge.title = '매주 최신 기사와 대조해 확인한 날'; badge.id = 'page-checked';
      return;
    }
    var h = document.querySelector('h1, .hd-title'); if (!h) return;
    var inline = h.tagName === 'SPAN';
    if (inline && innerWidth < 640) return; // 좁은 화면의 한 줄 머리말에는 넣지 않음
    var s = document.createElement(inline ? 'span' : 'div');
    s.id = 'page-checked';
    s.textContent = '내용 확인 ' + d.replace(/-/g, '.') + (inline ? '' : ' · 매주 최신 기사와 대조');
    s.style.cssText = 'font-size:.75rem;font-weight:500;opacity:.7;letter-spacing:0;' + (inline ? 'margin-left:8px;white-space:nowrap;color:#9FB4CC;opacity:1' : 'margin-top:6px');
    h.insertAdjacentElement('afterend', s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
  setTimeout(put, 800); // 제목을 스크립트로 그리는 페이지
})();
