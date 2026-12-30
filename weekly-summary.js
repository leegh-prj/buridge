/* 홈 "이번 주 꼭 알 것 5가지" — 주간 점검(.claude/weekly-check.md 4-1)이 매주 일요일 그 주 강의·뉴스 중 사실 확인을 거친 내용으로 바꾼다.
   필드: range(기간 표시), items[{t: 한두 문장(확인된 사실만, <b> 가능), link, label}](정확히 5개), next(다음 주 볼 일정 한 줄, 없으면 '') */
window.WEEKLY_SUMMARY = {
  range: '2026.12.24 ~ 12.30',
  items: [
    { t: '<b>1월 1일부터</b> 1주택자 전세대출 보증비율이 수도권·규제지역 80%→70%, 그 외 90%→80%로 내려가고, 집을 두고 다른 곳에 전세로 사는 1주택자는 전세대출 신규·연장이 원칙적으로 막힙니다. <b>무주택자는 그대로</b>입니다.', link: '부동산_일일학습_2026.html?lesson=264', label: '264강' },
    { t: '다주택자 양도세 중과가 <b>2027.1.1 이후 파는 집부터</b> 한시로 줄어듭니다(2주택 +5%p, 3주택 이상 +10%p).', link: '부동산_정책모음_2026.html?p=13', label: '정책 모음' },
    { t: '서울 아파트값은 부동산원 기준 <b>4주 연속 하락</b>(12월 3주 -0.11%)했고, KB 12월 월간도 +0.22%로 크게 둔화했습니다. 반면 서울 전세는 계속 올랐습니다.', link: '부동산_일일학습_2026.html?lesson=268', label: '268강' },
    { t: '11월 은행 주담대 금리는 <b>4.96%</b>로 0.02%p 내려 7개월 만에 하락했습니다. 고정형은 내리고(5.01%) 변동형은 올랐습니다(4.91%).', link: '부동산_일일학습_2026.html?lesson=272', label: '272강' },
    { t: '버팀목 전세대출 대상 보증금 기준이 수도권 3억→<b>4억 원</b>으로 오르지만(12.22 발표), 빌릴 수 있는 <b>한도는 1억2,000만 원 그대로</b>입니다. 시행일은 아직 발표되지 않았습니다.', link: '부동산_일일학습_2026.html?lesson=271', label: '271강' }
  ],
  next: '1.1 전세대출·양도세 새 규칙 시행 · 1.14 한국은행 금통위(기준금리 3.25%)'
};
(function () {
  var box = document.getElementById('weeklySummary'), W = window.WEEKLY_SUMMARY;
  if (!box || !W || !W.items) return;
  function draw() {
    box.innerHTML = '<div class="ws-hd"><span class="ws-t">이번 주 꼭 알 것 5가지</span><span class="ws-s">' + W.range + '</span></div><ol>' +
      W.items.map(function (x) { return '<li>' + x.t + (x.link ? ' <a href="./' + x.link + '">' + (x.label || '보기') + ' →</a>' : '') + '</li>'; }).join('') + '</ol>' +
      (W.next ? '<div class="ws-s" style="margin-top:6px">다음 주: ' + W.next + '</div>' : '');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
})();
