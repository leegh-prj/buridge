/* 부릿지 레벨테스트 공유 카드 — Lv.0(빈 땅) → Lv.10(도시)으로 자라나는 그림 카드.
   BuridgeCard.render(container, d)   d = { lv 0-10, correct, total, chips:[[label,value]] }
   BuridgeCard.friend(container, onStart)  공유 링크로 들어온 친구 결과를 보여 줌
   BuridgeCard.art(lv, size)  레벨 그림(SVG 문자열) — city-art.js와 같은 건축 일러스트 그림체 */
(function () {
  // sky: 카드 배경·그림 하늘, ink: 글자색, ac: 레벨 배지 색, ai: 배지 글자색
  var TIERS = [
    { name: '빈 땅의 부린이', line: '아직은 빈 땅이지만 오늘 첫 삽을 뜨면 됩니다. 1층 기본 용어부터 시작해요.', sky: ['#E4E9DF', '#F7F5EE'], ink: '#1E2B44', ac: '#5E7F62' },
    { name: '텐트 친 첫 탐험가', line: '용어가 귀에 들어오기 시작했어요. 집 사는 순서만 익히면 바로 집 한 채!', sky: ['#E9E3D6', '#F9F6EF'], ink: '#1E2B44', ac: '#A8644C' },
    { name: '원룸 입주 새내기', line: '기본기는 갖췄어요. 대출과 금리를 알면 더 넓은 집으로 이사 갈 수 있어요.', sky: ['#E3E6EC', '#F8F6F1'], ink: '#1E2B44', ac: '#2E3E5C' },
    { name: '마당 있는 임장러', line: '발로 뛰며 보는 눈이 생겼어요. LTV·DSR 계산이 다음 관문입니다.', sky: ['#DEE8E2', '#F5F8F3'], ink: '#1E2B44', ac: '#3E7C77' },
    { name: '대출 계산하는 빌라 건축가', line: '대출 한도를 스스로 계산하는 단계. 세금까지 챙기면 아파트로 점프!', sky: ['#EDE1D7', '#FBF6F1'], ink: '#1E2B44', ac: '#965A45' },
    { name: '세금까지 챙기는 아파트 주민', line: '살 때·가질 때·팔 때 세금이 보여요. 이제 전세와 청약 전략을 쌓을 차례.', sky: ['#D9E2EE', '#F3F6FA'], ink: '#1E2B44', ac: '#2B4166' },
    { name: '청약 전략 짜는 단지 설계자', line: '전월세·청약까지 꿰고 있어요. 지표로 시장 온도를 재면 한 단계 위!', sky: ['#D6E6E4', '#F3F8F7'], ink: '#1E2B44', ac: '#2C5F5B' },
    { name: '시장 읽는 타워 크레인', line: '매물·거래량·심리지수로 흐름을 읽어요. 정책의 이유까지 알면 고수 입성.', sky: ['#E9E0CC', '#F8F3E8'], ink: '#1E2B44', ac: '#8A6A2E' },
    { name: '정책 꿰뚫는 스카이라인 플래너', line: '규제와 공급의 큰 그림이 보여요. 정비사업·가치평가가 마지막 퍼즐.', sky: ['#36426A', '#C99A80'], ink: '#FFFFFF', ac: '#C9A45C', ai: '#1E2B44' },
    { name: '정비사업 아는 신도시 개발자', line: '재건축 분담금부터 거시경제까지. 이제 주변 사람에게 설명해 줄 수 있어요.', sky: ['#14223F', '#33416A'], ink: '#FFFFFF', ac: '#C9A45C', ai: '#1E2B44' },
    { name: '도시를 설계하는 부동산 마스터', line: '기초부터 펜트하우스까지 완공! 불 꺼진 창이 거의 없는 도시를 세웠어요.', sky: ['#0C1730', '#26304F'], ink: '#FFFFFF', ac: '#C9A45C', ai: '#1E2B44' }
  ];
  var SITE = 'buridge.vercel.app';
  var FONT = "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

  // ── 레벨 그림 (200×200). 경사 투영 입체 상자·유리 반사·원경 실루엣 — city-art.js와 같은 재료 팔레트
  var M = {
    stone: ['#EDE6D8', '#D2C6B0', '#F7F2E8'], stone2: ['#E2D8C5', '#C7B99F', '#EFE7D8'],
    navy: ['#2B4166', '#1C2D4B', '#3E5781'], slate: ['#6F8BB1', '#526E94', '#8CA5C6'],
    teal: ['#3E7C77', '#2C5F5B', '#5B9792'], terra: ['#B9735A', '#965A45', '#CF8E75'],
    sand: ['#E2CDA3', '#C7AF83', '#EEDFC0'], white: ['#F6F4F0', '#D9D4CB', '#FDFCFA'],
    // 밤 재료
    n1: ['#22365A', '#172742', '#2F4570'], n2: ['#2B4068', '#1D2E4F', '#3A5280'], n3: ['#1D2F4F', '#14223C', '#2A3E62']
  };
  var GOLD = '#C9A45C', GOLD2 = '#A8853E', INK = '#1E2B44', SAGE = '#93AE90', SAGE2 = '#78967A';
  var HZ = 160, G = 172, I = 'b', uid = 0;   // HZ 지평선, G 건물 바닥선, I 그림마다 다른 id 접두어
  function u(s) { return 'url(#' + I + s + ')'; }
  function R(x, y, w, h, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function P(d, f, ex) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (ex || '') + '/>'; }
  function L(d, c, w, ex) { return P(d, 'none', ' stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (ex || '')); }
  function C(x, y, r, f, ex) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  // 입체 상자: 바닥선 G에 서는 높이 h, 깊이 d
  function box(x, w, h, d, m) {
    var y = G - h, e = d / 2;
    return P('M' + (x + w) + ' ' + y + ' l' + d + ' ' + (-e) + ' v' + h + ' l' + (-d) + ' ' + e + 'Z', m[1]) +
      P('M' + x + ' ' + y + ' l' + d + ' ' + (-e) + ' h' + w + ' l' + (-d) + ' ' + e + 'Z', m[2]) +
      R(x, y, w, h, m[0]) + R(x, y, w, h, u('f'));
  }
  // 박공지붕 집: 벽 상자 + 앞 박공 + 오른쪽 지붕면
  function gable(x, w, h, d, m, roof, rh) {
    var y = G - h, e = d / 2, c = x + w / 2;
    return P('M' + (x + w) + ' ' + y + ' l' + d + ' ' + (-e) + ' v' + h + ' l' + (-d) + ' ' + e + 'Z', m[1]) +
      R(x, y, w, h, m[0]) + P('M' + x + ' ' + y + ' L' + c + ' ' + (y - rh) + ' L' + (x + w) + ' ' + y + 'Z', m[0]) + R(x, y, w, h, u('f')) +
      P('M' + c + ' ' + (y - rh) + ' l' + d + ' ' + (-e) + ' L' + (x + w + d) + ' ' + (y - e) + ' L' + (x + w) + ' ' + y + 'Z', roof) +
      P('M' + (x - 3) + ' ' + (y + 2) + ' L' + c + ' ' + (y - rh - 1) + ' L' + (x + w + 3) + ' ' + (y + 2), 'none', ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"');
  }
  // 창 격자: 유리(반사) 또는 불 켜진 창
  function win(x, y, cols, rows, w, h, gx, gy, R0, rate, frame, dark) {
    var o = '';
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var X = +(x + i * (w + gx)).toFixed(1), Y = +(y + j * (h + gy)).toFixed(1);
      if (frame) o += R(+(X - .8).toFixed(1), +(Y - .8).toFixed(1), +(w + 1.6).toFixed(1), +(h + 1.6).toFixed(1), frame);
      o += R(X, Y, +w.toFixed(1), +h.toFixed(1), R0() < rate ? u('l') : u(dark ? 'd' : 'g'));
    }
    return o;
  }
  // 건물 앞면(x, 바닥 G, 폭 w, 높이 h) 안에 창 격자를 고르게 배치
  function grid(x, w, h, top, cols, rows, R0, rate, frame, dark) {
    var y = G - h + top, H = h - top - 10, cw = (w - 6) / cols, ch = H / rows;
    return win(x + 3 + cw * .2, y + ch * .18, cols, rows, cw * .6, ch * .6, cw * .4, ch * .4, R0, rate, frame, dark);
  }
  // 커튼월: 유리면 + 멀리언
  function curtain(x, y, w, h, cols, rows, op) {
    var o = R(x, y, w, h, u('g')), i;
    for (i = 1; i < cols; i++) o += R(+(x + w * i / cols - .3).toFixed(1), y, .6, h, '#fff', ' opacity="' + (op || .5) + '"');
    for (i = 1; i < rows; i++) o += R(x, +(y + h * i / rows - .3).toFixed(1), w, .6, '#fff', ' opacity="' + (op || .5) + '"');
    return o;
  }
  function cypress(x, s) { s = s || 1; return '<ellipse cx="' + x + '" cy="' + (G - 16 * s) + '" rx="' + 5 * s + '" ry="' + 16 * s + '" fill="' + SAGE2 + '"/><ellipse cx="' + (x - 1.4 * s) + '" cy="' + (G - 17 * s) + '" rx="' + 2.6 * s + '" ry="' + 12 * s + '" fill="' + SAGE + '"/>'; }
  function tree(x, s) { s = s || 1; return R(x - s, G - 11 * s, 2 * s, 11 * s, '#8C7A64') + C(x, G - 17 * s, 9 * s, SAGE2) + C(x - 3 * s, G - 19.5 * s, 5.4 * s, SAGE); }
  function shadow(x, w) { return '<ellipse cx="' + x + '" cy="' + G + '" rx="' + w + '" ry="5" fill="' + u('s') + '"/>'; }
  function hills() { return P('M-30 ' + HZ + ' Q45 124 125 ' + HZ + 'Z', SAGE, ' opacity=".55"') + P('M80 ' + HZ + ' Q160 132 240 ' + HZ + 'Z', SAGE2, ' opacity=".45"'); }
  // 원경 실루엣 두 겹
  function backdrop(seed, col, ops, hmin, hvar) {
    var r = rnd(seed), o = '';
    ops.forEach(function (op, k) {
      for (var x = -6; x < 206;) {
        var w = 9 + r() * 16, h = hmin[k] + r() * hvar[k];
        o += R(x.toFixed(1), (HZ - h).toFixed(1), w.toFixed(1), h.toFixed(1), col, ' opacity="' + op + '"');
        x += w + r() * 5;
      }
    });
    return o;
  }
  function lg(id, x2, y2, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + stops.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('') + '</linearGradient>';
  }

  var SCENE = [
    // Lv.0 빈 땅 — 측량 말뚝과 깃발이 꽂힌 필지
    function () {
      var o = hills() + P('M36 192 L128 192 L160 174 L68 174 Z', '#D9C7A2') +
        P('M36 192 L128 192 L160 174 L68 174 Z', 'none', ' stroke="' + GOLD2 + '" stroke-width="1.3" stroke-dasharray="4 3"');
      [[36, 192], [128, 192], [160, 174]].forEach(function (p) { o += R(p[0] - 1.2, p[1] - 9, 2.4, 9, '#8C7A64') + R(p[0] - 1.8, p[1] - 10.5, 3.6, 2.2, GOLD); });
      return o + L('M68 174 V112', INK, 1.8) + P('M69 113 L96 121 L69 129 Z', GOLD) + P('M69 121 L96 121 L69 129 Z', GOLD2) +
        L('M104 184 V174', SAGE2, 1.6) + P('M104 177 Q94 175 93 167 Q102 168 104 177Z', SAGE2) + P('M104 175 Q113 171 114 163 Q105 165 104 175Z', SAGE) +
        cypress(178, 1.1);
    },
    // Lv.1 텐트 — 첫 탐험
    function () {
      return hills() + shadow(98, 46) + P('M112 172 L84 116 L110 103 L138 159 Z', M.terra[0]) + P('M112 172 L84 116 L110 103 L138 159 Z', u('f')) +
        P('M56 172 L84 116 L112 172 Z', M.sand[0]) + P('M84 116 L112 172 L100 172 Z', M.sand[1], ' opacity=".55"') +
        P('M84 136 L73 172 L95 172 Z', '#3B3A4A') + P('M84 136 L95 172 L101 172 Z', M.sand[2]) + L('M84 116 L110 103', M.terra[1], 1.6) +
        L('M84 116 V96', INK, 1.4) + P('M85 96 L100 100.5 L85 105 Z', GOLD) + L('M56 172 L42 178 M138 159 L152 168', '#8C7A64', .9) +
        C(150, 176, 5, u('u')) + C(150, 176, 2, '#F3C26B') + tree(28, 1.1) + cypress(176, 1.15);
    },
    // Lv.2 작은 집 — 원룸
    function () {
      return hills() + shadow(102, 44) + gable(74, 46, 40, 18, M.stone, '#34476B', 24) +
        R(82, G - 22, 10, 22, '#2E3A4F') + C(89.5, G - 11, .9, GOLD) + R(99, G - 30, 14, 11, '#F7F2E8') + R(100, G - 29, 12, 9, u('l')) + L('M106 ' + (G - 29) + ' V' + (G - 20), '#F7F2E8', .8) +
        C(97, G - 51, 3.4, u('g'), ' stroke="#F7F2E8" stroke-width="1"') + R(118, G - 8, 22, 8, SAGE2, ' rx="4"') + tree(40, 1.15) + cypress(164, 1.1);
    },
    // Lv.3 마당 있는 집 — 목재·유리 박공 주택과 울타리
    function () {
      var o = hills() + '<ellipse cx="100" cy="182" rx="92" ry="12" fill="' + SAGE + '" opacity=".45"/>' + shadow(102, 54) + gable(54, 74, 46, 20, M.white, '#2E3A4F', 28) + R(54, G - 46, 26, 46, '#B48A60');
      for (var i = 1; i < 6; i++) o += R(54 + i * 4.3, G - 46, .6, 46, '#8E6A47');
      o += R(86, G - 40, 36, 24, u('g')) + L('M98 ' + (G - 40) + ' V' + (G - 16) + ' M110 ' + (G - 40) + ' V' + (G - 16), '#fff', .8, ' opacity=".7"') + R(84, G - 16, 40, 2, '#2E3A4F') +
        R(61, G - 24, 11, 24, '#2E3A4F') + C(69.5, G - 12, .9, GOLD) + R(88, G - 13, 30, 13, u('l')) + C(91, G - 56, 3.6, u('g'));
      o += tree(26, 1.3) + cypress(172, 1.2) + L('M6 186 H196', '#C7B99F', 1.6);
      for (i = 8; i < 196; i += 9) o += R(i - 1, 179, 2, 12, '#D2C6B0');
      return o;
    },
    // Lv.4 빌라 — 벽돌 4층
    function (r) {
      return shadow(100, 64) + gable(22, 40, 32, 14, M.stone, '#34476B', 18) + R(32, G - 18, 8, 18, '#2E3A4F') + R(46, G - 22, 10, 8, u('g')) +
        box(76, 56, 88, 16, M.terra) + R(74, G - 90, 60, 3.5, '#EBE1D2') + grid(76, 56, 88, 6, 3, 4, r, .2, '#F4EEE4') +
        R(96, G - 15, 16, 15, u('l')) + R(93, G - 17, 22, 2.2, INK) + cypress(160, 1.15) + tree(182, 1);
    },
    // Lv.5 아파트 — 고층 주거동
    function (r) {
      return shadow(100, 72) + box(18, 36, 56, 12, M.terra) + grid(18, 36, 56, 5, 2, 3, r, .2, '#F4EEE4') +
        box(66, 54, 130, 18, M.stone) + R(64, G - 134, 58, 4.5, '#2E3E5C') + grid(66, 54, 130, 8, 4, 11, r, .15, '#F7F2E8') +
        R(86, G - 14, 14, 14, u('l')) + R(83, G - 16, 20, 2, INK) + cypress(150, 1.25) + tree(176, 1.1);
    },
    // Lv.6 단지 — 높이가 다른 세 동
    function (r) {
      return shadow(100, 90) + box(10, 40, 98, 12, M.sand) + R(8, G - 101, 44, 3, '#EEDFC0') + grid(10, 40, 98, 7, 3, 8, r, .15, '#F7F2E8') +
        box(64, 46, 132, 14, M.stone) + R(62, G - 136, 50, 4.5, '#2E3E5C') + grid(64, 46, 132, 8, 3, 11, r, .15, '#F7F2E8') +
        box(124, 42, 112, 12, M.slate) + R(122, G - 115, 46, 3, '#8CA5C6') + grid(124, 42, 112, 7, 3, 9, r, .15, '#E7EDF5') +
        tree(58, .8) + tree(118, .8) + cypress(184, 1.1);
    },
    // Lv.7 타워크레인 — 올라가는 건물
    function (r) {
      var o = shadow(96, 84) + box(12, 42, 104, 12, M.stone2) + R(10, G - 107, 46, 3, '#2E3E5C') + grid(12, 42, 104, 7, 3, 9, r, .2, '#EFE7D8') +
        box(70, 54, 66, 12, M.stone) + grid(70, 54, 66, 6, 4, 5, r, .25, '#F7F2E8') + R(68, G - 68, 58, 3, '#C9BDA6');
      [70, 88, 106, 123].forEach(function (x) { o += R(x, G - 104, 1.6, 36, '#B9AD96'); });
      [G - 104, G - 92, G - 80].forEach(function (y) { o += R(70, y, 55, 1.4, '#B9AD96'); });
      o += L('M124 ' + (G - 104) + ' l12 -6 v36', '#B9AD96', 1.2);
      // 크레인: 격자 마스트, 지브, 균형추, 와이어
      o += R(148, 32, 6, G - 32, GOLD);
      for (var i = 0; i < 22; i++) o += L('M148 ' + (36 + i * 6) + ' L154 ' + (39 + i * 6) + ' M154 ' + (36 + i * 6) + ' L148 ' + (39 + i * 6), GOLD2, .6);
      return o + R(68, 28, 124, 4, GOLD) + L('M151 28 V16 M151 16 L72 28 M151 16 L190 28', GOLD2, .9) + R(174, 32, 16, 8, '#6B7488') + R(144, 32, 12, 8, INK) +
        L('M98 32 V58', '#6B7488', .8) + R(91, 58, 14, 6, '#B4523F') + cypress(184, 1.1);
    },
    // Lv.8 스카이라인 — 해 질 녘 유리 타워
    function (r) {
      return box(6, 34, 82, 10, M.stone2) + grid(6, 34, 82, 6, 3, 7, r, .45, '#EFE7D8') +
        box(46, 40, 134, 12, M.navy) + curtain(50, G - 128, 32, 120, 4, 12) +
        box(96, 34, 104, 10, M.teal) + grid(96, 34, 104, 6, 3, 9, r, .5, null) +
        box(138, 40, 150, 12, M.navy) + curtain(142, G - 144, 32, 136, 4, 14) + L('M158 ' + (G - 156) + ' V' + (G - 172), '#C3CCDA', 1.4) + C(158, G - 172, 1.8, '#E46B5B') +
        box(184, 30, 66, 8, M.slate) + R(0, G, 200, 1, '#000', ' opacity=".15"');
    },
    // Lv.9 신도시 — 강변 타워와 아치교, 밤
    function (r) {
      var o = '';
      [[4, 28, 76, 'n3'], [36, 34, 120, 'n2'], [76, 30, 92, 'n1'], [110, 38, 140, 'n2'], [152, 30, 104, 'n1'], [186, 26, 70, 'n3']].forEach(function (b) {
        o += box(b[0], b[1], b[2], 10, M[b[3]]) + grid(b[0], b[1], b[2], 6, b[1] > 32 ? 3 : 2, Math.round(b[2] / 12), r, .5, null, 1);
      });
      o += R(0, G, 200, 4, '#24365A') + R(0, G + 4, 200, 30, '#101C33');
      for (var i = 0; i < 18; i++) o += R((r() * 190).toFixed(0), (G + 7 + r() * 18).toFixed(0), (4 + r() * 10).toFixed(0), 1.2, GOLD, ' opacity="' + (.2 + r() * .3).toFixed(2) + '"');
      o += P('M-4 186 Q100 128 204 186', 'none', ' stroke="' + GOLD + '" stroke-width="3"');
      for (i = 1; i < 12; i++) { var x = i * 17, y = 186 - (1 - Math.pow((x - 100) / 104, 2)) * 29; o += L('M' + x + ' ' + y.toFixed(1) + ' V188', GOLD2, .8); }
      return o + R(-2, 186, 204, 4, '#2F4570') + R(-2, 190, 204, 1.4, GOLD2);
    },
    // Lv.10 도시 — 금빛 첨탑 랜드마크와 불 켜진 마천루, 밤
    function (r) {
      var o = '';
      [[2, 26, 92, 'n3'], [26, 30, 128, 'n2'], [58, 28, 104, 'n1']].forEach(function (b) { o += box(b[0], b[1], b[2], 10, M[b[3]]) + grid(b[0], b[1], b[2], 6, 2, Math.round(b[2] / 11), r, .82, null, 1); });
      o += box(132, 30, 136, 10, M.n2) + grid(132, 30, 136, 6, 2, 12, r, .82, null, 1) + box(164, 36, 100, 10, M.n1) + grid(164, 36, 100, 6, 3, 9, r, .82, null, 1);
      // 랜드마크: 세 단으로 좁아지는 타워 + 금빛 왕관과 첨탑
      o += box(86, 44, 124, 14, M.n1) + grid(86, 44, 124, 6, 3, 11, r, .85, null, 1) +
        P('M92 ' + (G - 124) + ' h32 l8 -4 h-32Z', M.n2[2]) + R(92, G - 152, 32, 28, M.n2[0]) + P('M124 ' + (G - 152) + ' l8 -4 v28 l-8 4Z', M.n2[1]) + R(92, G - 152, 32, 28, u('f')) +
        win(96, G - 148, 4, 3, 4, 5, 3, 3.4, r, .9, null, 1) +
        R(90, G - 155, 36, 3.5, GOLD) + P('M100 ' + (G - 155) + ' L108 ' + (G - 176) + ' L116 ' + (G - 155) + 'Z', GOLD) + P('M108 ' + (G - 176) + ' L116 ' + (G - 155) + ' L120 ' + (G - 157) + 'Z', GOLD2) +
        L('M108 ' + (G - 176) + ' V' + (G - 190), '#E9D4A6', 1.4) + C(108, G - 190, 1.8, '#FFE7B2');
      return o + R(0, G, 200, 30, '#111D35') + R(0, G, 200, 1.2, GOLD2, ' opacity=".7"');
    }
  ];

  function art(lv, size) {
    var T = TIERS[lv], night = lv >= 9, dusk = lv === 8, r = rnd(lv * 97 + 13);
    I = 'bc' + lv + '_' + (++uid);   // 한 페이지에 그림이 여러 개여도 id가 겹치지 않게
    G = night ? 160 : 172;
    var glass = dusk ? [[0, '#5D6C98'], [.42, '#A99BB8'], [.5, '#F0C7A4'], [.58, '#A796B4'], [1, '#67739E']]
      : [[0, '#7F9CC0'], [.42, '#B7CBE1'], [.48, '#E3ECF5'], [.56, '#B4C8DF'], [1, '#8EA9C9']];
    var defs = '<defs>' + lg(I + 'k', 0, 1, [[0, T.sky[0]], [1, T.sky[1]]]) + lg(I + 'g', 1, 1, glass) +
      lg(I + 'l', 0, 1, [[0, '#FFE7B2'], [1, '#EFB45A']]) + lg(I + 'd', 0, 1, [[0, '#2E4470'], [1, '#1E3053']]) +
      lg(I + 'f', 1, 0, [[0, '#fff', .16], [.6, '#fff', 0], [1, '#000', .1]]) +
      '<radialGradient id="' + I + 's"><stop offset="0" stop-color="#22324F" stop-opacity=".22"/><stop offset="1" stop-color="#22324F" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + I + 'u"><stop offset="0" stop-color="' + (night ? '#FFF3C4' : '#FFF6E0') + '" stop-opacity="' + (night ? .35 : .95) + '"/><stop offset="1" stop-color="#FFF6E0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + I + 'h" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#F2B98A" stop-opacity=".55"/><stop offset="1" stop-color="#F2B98A" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + I + 'c"><rect width="200" height="200" rx="26"/></clipPath></defs>';
    var g = R(0, 0, 200, 200, u('k'));
    if (night) {
      g += C(178, 30, 28, u('u')) + C(178, 30, 9, '#FFF3C4') + C(183, 26.5, 8, T.sky[0]);
      var sr = rnd(77);
      for (var k = 0; k < 16; k++) g += C((sr() * 200).toFixed(0), (6 + sr() * 70).toFixed(0), sr() < .25 ? 1 : .6, '#FFF3C4', ' opacity="' + (.35 + sr() * .5).toFixed(2) + '"');
      g += R(0, 90, 200, 80, u('h'), ' opacity=".5"') + backdrop(lv * 31 + 5, '#2A3F66', [.55, .85], [40, 18], [70, 40]);
    } else if (dusk) {
      g += R(0, 60, 200, 110, u('h')) + C(120, 150, 16, '#F6D2A8', ' opacity=".85"') + backdrop(lv * 31 + 5, '#2B3352', [.35, .55], [40, 16], [60, 34]);
    } else {
      g += C(154, 48, 44, u('u')) + backdrop(lv * 31 + 5, INK, lv < 4 ? [.03, .05] : [.05, .08], lv < 4 ? [14, 6] : [30, 12], lv < 4 ? [26, 16] : [56, 32]);
    }
    if (!night) g += R(0, HZ, 200, 40, dusk ? '#4A4B66' : '#E6E0D3') + R(0, HZ, 200, 1, dusk ? '#5E5C78' : '#D3CAB9');
    g += SCENE[lv](r);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="' + size + '" height="' + size + '" role="img" aria-label="Lv.' + lv + ' ' + T.name + '">' + defs +
      '<g clip-path="url(#' + I + 'c)">' + g + '</g></svg>';
  }

  var CSS = [
    '.bc-wrap{margin:0 0 1.2rem;}',
    '.bc{position:relative;overflow:hidden;max-width:400px;margin:0 auto;border-radius:22px;padding:22px 22px 18px;text-align:center;color:var(--bc-ink);background:linear-gradient(165deg,var(--bc-g1),var(--bc-g2));box-shadow:0 14px 34px rgba(12,32,64,.16);border:1px solid rgba(30,43,68,.1);font-family:' + FONT + ';}',
    '.bc>*{position:relative;z-index:1;}',
    '.bc-top{font-size:.75rem;font-weight:700;letter-spacing:.08em;opacity:.7;}',
    '.bc-q{font-size:1rem;font-weight:600;margin-top:.3rem;opacity:.85;}',
    '.bc-art{margin:.6rem auto 0;width:210px;height:210px;border-radius:26px;box-shadow:0 8px 22px rgba(0,0,0,.15);animation:bc-up .7s ease-out both;}',
    '@keyframes bc-up{from{transform:translateY(14px) scale(.96);opacity:0}to{transform:none;opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.bc-art{animation:none;}}',
    '.bc-lv{display:inline-block;margin-top:.8rem;padding:.2rem .95rem;border-radius:999px;background:var(--bc-ac);color:var(--bc-ai);font-size:1.15rem;font-weight:800;letter-spacing:.02em;}',
    '.bc-name{font-size:1.55rem;font-weight:800;letter-spacing:-.03em;line-height:1.3;margin-top:.4rem;word-break:keep-all;}',
    '.bc-line{margin:.55rem auto .8rem;max-width:310px;font-size:.95rem;line-height:1.6;word-break:keep-all;opacity:.88;}',
    '.bc-chips{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;}',
    '.bc-chips span{background:rgba(255,255,255,.8);color:#1A2E44;border-radius:999px;padding:.3rem .75rem;font-size:.86rem;font-weight:700;}',
    '.bc-chips b{font-weight:500;opacity:.6;margin-right:.3rem;}',
    '.bc-foot{margin-top:.8rem;font-size:.75rem;opacity:.65;}',
    '.bc-btns{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin-top:1rem;}',
    '.bc-btns button{font:inherit;font-weight:700;font-size:.92rem;border-radius:999px;padding:.65rem 1.15rem;cursor:pointer;border:1px solid var(--rule,#D8E0EC);background:var(--sf,#fff);color:var(--ink,#1A2E44);}',
    '.bc-btns button.main{background:#FEE500;border-color:#FEE500;color:#191919;}',
    '.bc-msg{text-align:center;min-height:1.2em;margin:.5rem 0 0;font-size:.88rem;color:var(--ink2,#374F6B);}',
    '.bc-vs{display:flex;align-items:center;gap:.75rem;max-width:400px;margin:.9rem auto 0;padding:.75rem 1rem;border-radius:16px;background:var(--sf,#fff);border:1px solid var(--rule,#D8E0EC);font-size:.92rem;line-height:1.5;text-align:left;word-break:keep-all;}',
    '.bc-vs .pair{display:flex;gap:4px;flex:none;}',
    '.bc-vs .pair span{width:40px;height:40px;display:block;}',
    '.bc-vs b{font-weight:800;}',
    '.bc-friend{display:flex;gap:.9rem;align-items:center;border-radius:18px;padding:.9rem 1.1rem;margin:0 0 1rem;color:var(--bc-ink);background:linear-gradient(160deg,var(--bc-g1),var(--bc-g2));border:1px solid rgba(30,43,68,.1);font-family:' + FONT + ';}',
    '.bc-friend .mini{flex:none;width:84px;height:84px;}',
    '.bc-friend p{margin:0;}',
    '.bc-friend .k{font-size:.82rem;opacity:.8;}',
    '.bc-friend .n{font-size:1.15rem;font-weight:800;line-height:1.35;word-break:keep-all;}',
    '.bc-friend button{margin-top:.45rem;font:inherit;font-size:.9rem;font-weight:700;border:0;border-radius:999px;padding:.45rem 1rem;background:var(--bc-ac);color:var(--bc-ai);cursor:pointer;}'
  ].join('\n');
  function setup() {
    if (document.getElementById('bc-css')) return;
    var s = document.createElement('style'); s.id = 'bc-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function vars(n, T) { n.style.setProperty('--bc-g1', T.sky[0]); n.style.setProperty('--bc-g2', T.sky[1]); n.style.setProperty('--bc-ink', T.ink); n.style.setProperty('--bc-ac', T.ac); n.style.setProperty('--bc-ai', T.ai || '#fff'); }

  // 결과는 링크에 담겨 전달: ?r=<base64url(json)>
  function encode(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decode(s) { try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
  function shareUrl(d) { return location.origin + location.pathname + '?r=' + encode({ l: d.lv, c: d.correct, t: d.total }); }
  function ss(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null'); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  // ── 저장·공유용 PNG (1080×1350, 인스타 세로 비율)
  function wrapText(x, text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function draw(d, done) {
    var T = TIERS[d.lv], W = 1080, H = 1350;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // 가는 금색 테두리 액자
    x.strokeStyle = 'rgba(201,164,92,.55)'; x.lineWidth = 3; rr(x, 28, 28, W - 56, H - 56, 30); x.stroke();
    var img = new Image();
    img.onload = function () {
      var F = FONT; x.textAlign = 'center'; x.fillStyle = T.ink;
      x.globalAlpha = .7; x.font = '700 30px ' + F; x.fillText('BuRIDGE  ·  부동산 레벨테스트', W / 2, 108); x.globalAlpha = 1;
      x.globalAlpha = .85; x.font = '600 48px ' + F; x.fillText('나의 부동산 레벨은', W / 2, 178); x.globalAlpha = 1;
      x.save(); x.shadowColor = 'rgba(0,0,0,.2)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.drawImage(img, W / 2 - 250, 214, 500, 500); x.restore();
      x.font = '800 58px ' + F; var lt = 'Lv.' + d.lv, lw = x.measureText(lt).width + 84;
      x.fillStyle = T.ac; rr(x, W / 2 - lw / 2, 754, lw, 92, 46); x.fill(); x.fillStyle = T.ai || '#fff'; x.fillText(lt, W / 2, 820);
      x.fillStyle = T.ink; var size = 84; x.font = '800 ' + size + 'px ' + F; while (x.measureText(T.name).width > 960 && size > 52) { size -= 4; x.font = '800 ' + size + 'px ' + F; }
      x.fillText(T.name, W / 2, 944);
      x.font = '500 38px ' + F; x.globalAlpha = .88;
      wrapText(x, T.line, 860).forEach(function (l, i) { x.fillText(l, W / 2, 1016 + i * 54); }); x.globalAlpha = 1;
      x.font = '700 34px ' + F;
      var chips = d.chips.map(function (cp) { return cp[0] + '  ' + cp[1]; });
      var cw = chips.map(function (t) { return x.measureText(t).width + 60; }), gap = 18;
      var tot = cw.reduce(function (a, b) { return a + b; }, 0) + (chips.length - 1) * gap;
      if (tot > 1000) { x.font = '700 29px ' + F; cw = chips.map(function (t) { return x.measureText(t).width + 50; }); gap = 14; tot = cw.reduce(function (a, b) { return a + b; }, 0) + (chips.length - 1) * gap; }
      var cx = W / 2 - tot / 2;
      chips.forEach(function (t, i) { x.fillStyle = 'rgba(255,255,255,0.85)'; rr(x, cx, 1142, cw[i], 68, 34); x.fill(); x.fillStyle = '#1A2E44'; x.fillText(t, cx + cw[i] / 2, 1188); cx += cw[i] + gap; });
      x.fillStyle = T.ink; x.globalAlpha = .7; x.font = '600 32px ' + F; x.fillText('#부릿지  #부동산레벨테스트  #Lv' + d.lv, W / 2, 1254);
      x.globalAlpha = .55; x.font = '500 28px ' + F; x.fillText(SITE, W / 2, 1296); x.globalAlpha = 1;
      done(c);
    };
    img.onerror = function () { done(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art(d.lv, 500));
  }
  function withFont(fn, text) {
    if (!document.fonts || !document.fonts.load) return fn();
    var fam = '"Pretendard Variable"';
    Promise.all(['800 40px ' + fam, '700 40px ' + fam, '500 40px ' + fam].map(function (f) { return document.fonts.load(f, text); })).then(fn, fn);
  }
  function copy(text, ok, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, legacy); } else legacy();
    function legacy() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) {} t.remove(); (r ? ok : fail)(); }
  }

  function render(container, d) {
    setup();
    var T = TIERS[d.lv], url = shareUrl(d);
    var text = '나의 부동산 레벨은 Lv.' + d.lv + ' ' + T.name + '! (' + d.total + '문제 중 ' + d.correct + '개 정답) 너는 몇 레벨이야?';
    var wrapEl = h('div', 'bc-wrap'), card = h('div', 'bc'); vars(card, T);
    card.appendChild(h('div', 'bc-top', 'BuRIDGE 부동산 레벨테스트'));
    card.appendChild(h('div', 'bc-q', '나의 부동산 레벨은'));
    var a = h('div', 'bc-art'); a.innerHTML = art(d.lv, 210); card.appendChild(a);
    card.appendChild(h('div', 'bc-lv', 'Lv.' + d.lv));
    card.appendChild(h('div', 'bc-name', T.name));
    card.appendChild(h('p', 'bc-line', T.line));
    var chips = h('div', 'bc-chips');
    d.chips.forEach(function (c) { var s = h('span'); s.appendChild(h('b', null, c[0])); s.appendChild(document.createTextNode(c[1])); chips.appendChild(s); });
    card.appendChild(chips);
    card.appendChild(h('div', 'bc-foot', '#부릿지 #부동산레벨테스트 · ' + SITE));
    wrapEl.appendChild(card);
    var msg = h('p', 'bc-msg'); msg.setAttribute('aria-live', 'polite');
    var btns = h('div', 'bc-btns');
    var bSave = h('button', 'main', '이미지 저장'), bShare = h('button', null, '공유하기'), bCopy = h('button', null, '링크 복사');
    [bSave, bShare, bCopy].forEach(function (b) { b.type = 'button'; btns.appendChild(b); });
    var fname = 'buridge-level-' + d.lv + '.png';
    bSave.onclick = function () {
      msg.textContent = '이미지를 만드는 중…';
      withFont(function () {
        draw(d, function (c) {
          if (!c) { msg.textContent = '이미지를 만들지 못했어요. 화면을 캡처해 공유해 주세요.'; return; }
          c.toBlob(function (blob) {
            var file = window.File ? new File([blob], fname, { type: 'image/png' }) : null;
            var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            if (touch && file && navigator.canShare && navigator.canShare({ files: [file] })) {
              navigator.share({ files: [file], text: text + ' ' + url }).then(function () { msg.textContent = '공유했어요!'; }, function () { msg.textContent = ''; });
              return;
            }
            var l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = fname; document.body.appendChild(l); l.click(); l.remove();
            setTimeout(function () { URL.revokeObjectURL(l.href); }, 4000);
            msg.textContent = '저장했어요! 스토리나 피드에 올려 보세요.';
          }, 'image/png');
        });
      }, 'BuRIDGE 부동산 레벨테스트 나의 레벨은 Lv.0123456789 ' + T.name + T.line + d.chips.join(' ') + '#부릿지' + SITE);
    };
    bShare.onclick = function () {
      if (navigator.share) { navigator.share({ title: '부릿지 부동산 레벨테스트', text: text, url: url }).catch(function () {}); return; }
      copy(text + ' ' + url, function () { msg.textContent = '결과 문구와 링크를 복사했어요. 카톡·DM에 붙여 넣으세요.'; }, function () { msg.textContent = url; });
    };
    bCopy.onclick = function () { copy(url, function () { msg.textContent = '링크를 복사했어요. 친구가 열면 내 결과와 비교할 수 있어요.'; }, function () { msg.textContent = url; }); };
    wrapEl.appendChild(btns); wrapEl.appendChild(msg);
    var f = ss('buridge.friend');
    if (f && TIERS[f.l]) {
      // 친구 비교: 친구 그림 · 내 그림을 나란히
      var vs = h('div', 'bc-vs'), pair = h('div', 'pair');
      [f.l, d.lv].forEach(function (l) { var s = h('span'); s.innerHTML = art(l, 40); pair.appendChild(s); });
      var tx = h('div');
      tx.appendChild(document.createTextNode('친구는 '));
      tx.appendChild(h('b', null, 'Lv.' + f.l + ' ' + TIERS[f.l].name));
      tx.appendChild(document.createTextNode(', 나는 '));
      tx.appendChild(h('b', null, 'Lv.' + d.lv + ' ' + T.name));
      tx.appendChild(document.createTextNode('. ' + (d.lv > f.l ? '이번엔 내가 한 수 위예요.' : d.lv < f.l ? '조금만 더 하면 따라잡아요.' : '우리 레벨이 똑같아요.')));
      vs.appendChild(pair); vs.appendChild(tx);
      wrapEl.appendChild(vs);
    }
    container.appendChild(wrapEl);
    return wrapEl;
  }

  function friend(container, onStart) {
    var q = null; try { q = new URLSearchParams(location.search).get('r'); } catch (e) {}
    var f = q ? decode(q) : null;
    if (f && TIERS[f.l]) ss('buridge.friend', f); else f = ss('buridge.friend');
    if (!f || !TIERS[f.l]) return null;
    setup();
    var T = TIERS[f.l], box = h('div', 'bc-friend'); vars(box, T);
    var mini = h('div', 'mini'); mini.innerHTML = art(f.l, 84); box.appendChild(mini);
    var tx = h('div');
    tx.appendChild(h('p', 'k', '친구의 결과가 도착했어요'));
    tx.appendChild(h('p', 'n', 'Lv.' + f.l + ' ' + T.name));
    if (f.t) tx.appendChild(h('p', 'k', f.t + '문제 중 ' + f.c + '개 정답'));
    var b = h('button', null, '나도 해보고 비교하기'); b.type = 'button'; b.onclick = onStart; tx.appendChild(b);
    box.appendChild(tx);
    container.insertBefore(box, container.firstChild);
    return f;
  }

  window.BuridgeCard = { render: render, friend: friend, art: art, png: draw, TIERS: TIERS };
})();
