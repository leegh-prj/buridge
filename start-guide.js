/* 홈 "어디서 시작할까요?" — 질문 2개(집이 있나·무엇이 궁금한가)에 답하면 이미 있는 페이지를 이어 3단계 경로를 보여 준다.
   답은 me.js(buridge-me)에 저장해 정책 모음 "나에게 해당"과 같이 쓴다. #startGuide 자리에 그린다. */
(function () {
  var box = document.getElementById('startGuide');
  if (!box || !window.BuridgeMe) return;
  var GOALS = [['basics', '기초부터 차근차근'], ['buy', '내 집 마련 준비'], ['sub', '청약 도전'], ['news', '뉴스·시장 읽기']];
  var P = {
    lv: ['부동산_레벨테스트_2026.html', '레벨테스트', '15문제로 지금 내 수준 확인'],
    rm: ['부동산_학습로드맵_2026.html', '학습 로드맵', '1층 기초부터 순서대로'],
    gl: ['부동산_개념학습_2026.html', '개념 학습', 'LTV·DSR 같은 용어와 계산'],
    pl: ['부동산_내집마련플래너_2026.html', '내집마련 플래너', '내 소득·자금으로 살 수 있는 집값'],
    po: ['부동산_정책모음_2026.html?me=1#policies', '정책 모음', '내 상황에 해당하는 규칙만 보기'],
    gd: ['부동산_실전가이드_2026.html#basic', '실전 가이드', '단지 고르기부터 계약·잔금까지'],
    sb: ['부동산_청약가이드_2026.html', '청약 가이드', '가점 계산·특별공급 자격'],
    tx: ['부동산_세금가이드_2026.html', '세금 가이드', '취득세·양도세·종부세 계산'],
    ar: ['부동산_기사읽기_2026.html', '기사 읽기 연습', '하루 한 문장, 기사 읽는 법'],
    nw: ['부동산_최신동향_2026.html', '최신 동향', '날짜별 뉴스와 읽는 법'],
    dl: ['부동산_일일학습_2026.html', '오늘의 강의', '매일 아침 2개씩 새 강의']
  };
  function path(me) {
    var g = me.goal, own = me.own, k;
    if (g === 'buy') k = own === 'none' || !own ? ['pl', 'po', 'gd'] : ['po', 'tx', 'gd'];
    else if (g === 'sub') k = own === 'none' || !own ? ['sb', 'po', 'pl'] : ['sb', 'po', 'tx'];
    else if (g === 'news') k = ['ar', 'nw', 'dl'];
    else k = own === 'one' || own === 'multi' ? ['lv', 'rm', 'tx'] : ['lv', 'rm', 'gl'];
    return k.map(function (x) { return P[x]; });
  }
  function chips(list, cur, attr) {
    return list.map(function (x) { return '<button type="button" class="sg-c' + (cur === x[0] ? ' on' : '') + '" data-' + attr + '="' + x[0] + '">' + x[1] + '</button>'; }).join('');
  }
  function draw(edit) {
    var me = BuridgeMe.get(), done = me.goal && me.own && !edit;
    var h = '<div class="sg-hd"><span class="sg-t">어디서 시작할까요?</span>' + (done ? '<button type="button" class="sg-re">다시 고르기</button>' : '<span class="sg-s">두 가지만 고르면 순서를 알려 드려요</span>') + '</div>';
    if (!done) {
      h += '<div class="sg-q"><span class="sg-l">집이 있나요?</span>' + chips(BuridgeMe.OWN, me.own, 'own') + '<button type="button" class="sg-c' + (me.rent ? ' on' : '') + '" data-rent="1">전월세 사는 중</button></div>' +
        '<div class="sg-q"><span class="sg-l">무엇이 궁금한가요?</span>' + chips(GOALS, me.goal, 'goal') + '</div>';
    } else {
      h += '<div class="sg-me">' + BuridgeMe.label(me) + ' · ' + GOALS.filter(function (x) { return x[0] === me.goal; })[0][1] + '</div><ol class="sg-p">' +
        path(me).map(function (x, i) { return '<li><a href="./' + x[0] + '"><span class="sg-n">' + (i + 1) + '</span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></a></li>'; }).join('') + '</ol>';
    }
    box.innerHTML = h;
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('sg-re')) return draw(true);
    var me = BuridgeMe.get();
    if (b.dataset.own) me.own = me.own === b.dataset.own ? '' : b.dataset.own;
    else if (b.dataset.rent) me.rent = !me.rent;
    else if (b.dataset.goal) me.goal = b.dataset.goal;
    BuridgeMe.set(me);
    draw(!(me.own && me.goal));
  });
  draw(false);
})();
