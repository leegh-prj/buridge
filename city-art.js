/* 부릿지 도시 — 메뉴마다 하나씩 있는 건물 일러스트와 밤 도시 스카이라인.
   CityArt.building(key)        → 건물 SVG 문자열 (320×120, 좌우로 하늘·원경이 이어져 카드 폭에 맞게 채워짐)
   CityArt.skyline(el, lit)     → el 안에 밤 도시를 그림. 불 켜진 창 수 = lit
   건축 입면도 느낌: 앞면·옆면·지붕 3면 음영, 유리 반사, 원경 실루엣, 차분한 색. */
(function () {
  // 차분한 건축 재료 팔레트 [앞면, 옆면, 윗면]
  var M = {
    stone: ['#EDE6D8', '#D2C6B0', '#F7F2E8'], stone2: ['#E2D8C5', '#C7B99F', '#EFE7D8'],
    navy: ['#2B4166', '#1C2D4B', '#3E5781'], slate: ['#6F8BB1', '#526E94', '#8CA5C6'],
    teal: ['#3E7C77', '#2C5F5B', '#5B9792'], terra: ['#B9735A', '#965A45', '#CF8E75'],
    sand: ['#E2CDA3', '#C7AF83', '#EEDFC0'], plum: ['#665887', '#4C416A', '#8073A2'],
    white: ['#F6F4F0', '#D9D4CB', '#FDFCFA']
  };
  var GOLD = '#C9A45C', INK = '#1E2B44', SAGE = '#93AE90', SAGE2 = '#78967A';
  var I = 'c0', NIGHT = false;
  function u(s) { return 'url(#' + I + s + ')'; }
  function R(x, y, w, h, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function P(d, f, ex) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (ex || '') + '/>'; }
  function L(d, c, w, ex) { return P(d, 'none', ' stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (ex || '')); }
  function C(x, y, rr, f, ex) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="' + f + '"' + (ex || '') + '/>'; }
  // 입체 상자: 앞면 + 빛 그라데이션 + 옆면 + 윗면 (경사 투영, 깊이 d)
  function box(x, y, w, h, d, m) {
    var e = d / 2;
    return P('M' + (x + w) + ' ' + y + ' l' + d + ' ' + (-e) + ' v' + h + ' l' + (-d) + ' ' + e + 'Z', m[1]) +
      P('M' + x + ' ' + y + ' l' + d + ' ' + (-e) + ' h' + w + ' l' + (-d) + ' ' + e + 'Z', m[2]) +
      R(x, y, w, h, m[0]) + R(x, y, w, h, u('f'));
  }
  // 창 격자: 유리(반사) 또는 불 켜진 창, 시드로 고정
  function win(x, y, cols, rows, w, h, gx, gy, seed, rate, frame) {
    var o = '', s = seed || 7; rate = (rate == null ? .2 : rate) + (NIGHT ? .3 : 0);
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      s = (s * 9301 + 49297) % 233280;
      var X = x + i * (w + gx), Y = y + j * (h + gy);
      if (frame) o += R(X - .8, Y - .8, w + 1.6, h + 1.6, frame);
      o += R(X, Y, w, h, s / 233280 < rate ? u('l') : u('g'));
    }
    return o;
  }
  // 커튼월: 유리면 + 멀리언
  function curtain(x, y, w, h, cols, rows) {
    var o = R(x, y, w, h, u('g')), i;
    for (i = 1; i < cols; i++) o += R(x + w * i / cols - .3, y, .6, h, '#fff', ' opacity=".55"');
    for (i = 1; i < rows; i++) o += R(x, y + h * i / rows - .3, w, .6, '#fff', ' opacity=".55"');
    return o;
  }
  function arch(x, y, w, h, f) { var r = w / 2; return P('M' + x + ' ' + (y + h) + ' V' + (y + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + ' V' + (y + h) + 'Z', f); }
  function cypress(x, s) { s = s || 1; return '<ellipse cx="' + x + '" cy="' + (104 - 13 * s) + '" rx="' + 4.2 * s + '" ry="' + 13 * s + '" fill="' + SAGE2 + '"/><ellipse cx="' + (x - 1.2 * s) + '" cy="' + (104 - 14 * s) + '" rx="' + 2.2 * s + '" ry="' + 10 * s + '" fill="' + SAGE + '"/>'; }
  function tree(x, s) { s = s || 1; return R(x - .8 * s, 104 - 9 * s, 1.6 * s, 9 * s, '#8C7A64') + C(x, 104 - 14 * s, 7.5 * s, SAGE2) + C(x - 2.5 * s, 104 - 16 * s, 4.5 * s, SAGE); }
  function steps(x, w) { return R(x, 101, w, 3, '#D8CFBF') + R(x + 3, 98, w - 6, 3, '#E6DFD2'); }
  function shadow(x, w) { return '<ellipse cx="' + x + '" cy="104" rx="' + w + '" ry="4" fill="' + u('s') + '"/>'; }

  var B = {
    // 도서관 — 부동산 백서 (신고전주의 열주와 박공)
    library: function () {
      var o = shadow(160, 80) + box(92, 72, 34, 32, 8, M.stone2) + box(194, 72, 34, 32, 8, M.stone2) +
        win(99, 80, 3, 2, 5, 8, 4, 5, 3, .15, '#F7F2E8') + win(201, 80, 3, 2, 5, 8, 4, 5, 9, .15, '#F7F2E8') +
        box(118, 52, 84, 52, 10, M.stone) + R(124, 56, 72, 39, '#CFC3AC') + R(155, 72, 10, 23, u('l'));
      for (var i = 0; i < 6; i++) {
        var x = 125 + i * 13.2;
        o += R(x, 56, 6, 39, '#FBF8F2') + R(x + 4.2, 56, 1.8, 39, '#000', ' opacity=".07"') + R(x - 1, 54.5, 8, 2, '#E3D9C6') + R(x - 1, 94, 8, 1.6, '#E3D9C6');
      }
      return o + R(115, 47, 90, 7, '#F4EFE5') + R(115, 52, 90, 1, '#D6CBB5') + P('M113 47 L160 29 L207 47 Z', '#F6F1E7') + P('M123 45 L160 33 L197 45 Z', '#E4DAC7') +
        C(160, 40.5, 3.2, GOLD) + steps(116, 88) + cypress(80) + cypress(240);
    },
    // 학교 — 개념 학습 (벽돌 본관과 시계탑)
    school: function () {
      var t = ['#AE6A52', '#8D513D', '#C5856C'];
      return shadow(160, 70) + box(102, 64, 116, 40, 8, M.terra) + R(100, 62, 120, 3, '#EBE1D2') +
        win(109, 71, 4, 2, 6, 9, 5.6, 6, 5, .2, '#F4EEE4') + win(176, 71, 4, 2, 6, 9, 5.6, 6, 13, .2, '#F4EEE4') +
        box(146, 30, 28, 74, 8, t) + R(144, 29, 32, 2.5, '#EBE1D2') +
        P('M144 30 L163 12 L176 30 Z', '#2E3E5C') + P('M176 30 L163 12 L184 26 Z', '#202D45') + L('M163 12 V5', INK, 1.2) + C(163, 5, 1.6, GOLD) +
        C(160, 42, 7.5, '#FBF8F2', ' stroke="' + GOLD + '" stroke-width="1.6"') + L('M160 37 V42 L164 44', INK, 1.3, ' stroke-linecap="round"') +
        win(155, 56, 2, 2, 4, 7, 2, 4, 4, .3, '#F4EEE4') + arch(154, 88, 12, 16, '#2E3E5C') + R(158, 92, 4, 12, u('l')) + tree(88) + tree(236, .9);
    },
    // 연구소 — 심화 학습 (유리 연구동과 천문 돔)
    lab: function () {
      return shadow(160, 75) + box(106, 58, 74, 46, 10, M.white) + curtain(112, 64, 62, 34, 6, 3) +
        R(121, 55, 50, 3, '#C9D0DA') + P('M123 55 A23 23 0 0 1 169 55 Z', u('m')) + P('M143 55 V35 A23 23 0 0 1 149 33 V55 Z', '#2A3A58') +
        box(188, 36, 28, 68, 8, M.teal) + [44, 54, 64, 74, 84].map(function (y) { return R(191, y, 22, 4.5, u('g')); }).join('') +
        R(192, 94, 20, 10, u('l')) + cypress(96, .9) + cypress(232);
    },
    // 시계탑 — 일일 학습 (고딕 첨탑과 아케이드)
    clock: function () {
      var o = shadow(160, 70) + box(96, 80, 44, 24, 8, M.sand) + R(94, 78, 48, 3, INK);
      for (var i = 0; i < 4; i++) o += R(100 + i * 10, 84, 6, 2, i % 2 ? '#F4EEE4' : GOLD);
      o += win(100, 89, 4, 1, 6, 9, 4, 0, 7, .5) + box(176, 76, 50, 28, 8, M.stone);
      for (i = 0; i < 4; i++) o += arch(181 + i * 11.5, 82, 8, 22, '#CFC3AC') + arch(182.5 + i * 11.5, 86, 5, 18, i === 1 ? u('l') : u('g'));
      return o + box(141, 34, 28, 70, 8, M.plum) + R(139, 52, 32, 2.5, '#E9E3F1') +
        P('M139 34 L155 3 L169 34 Z', '#2E3E5C') + P('M169 34 L155 3 L177 30 Z', '#202D45') + C(155, 3, 1.8, GOLD) +
        C(155, 43, 7.2, '#FBF8F2', ' stroke="' + GOLD + '" stroke-width="1.6"') + L('M155 38.5 V43 L158.5 45', INK, 1.3, ' stroke-linecap="round"') +
        arch(150, 60, 10, 16, u('g')) + arch(150, 80, 10, 16, u('l')) + R(138, 102, 34, 2, '#D8CFBF');
    },
    // 증권거래소 — 거시경제 (전광판이 달린 유리 타워)
    exchange: function () {
      return shadow(160, 80) + box(88, 66, 38, 38, 8, M.slate) + win(93, 72, 4, 4, 5, 5, 3.4, 3.6, 3, .2) +
        box(204, 74, 34, 30, 8, M.stone) + win(209, 80, 4, 3, 4.6, 5, 3.2, 3.6, 21, .25, '#F7F2E8') +
        box(128, 20, 68, 84, 12, M.navy) + curtain(133, 46, 58, 52, 8, 7) + R(128, 16, 68, 4, '#3E5781') + L('M162 16 V4', '#8CA5C6', 1.2) + C(162, 4, 1.5, '#E46B5B') +
        R(132, 24, 60, 17, '#0E1A2E', ' rx="1"') + L('M135 31 H189 M135 36 H189', '#fff', .4, ' opacity=".12"') +
        L('M135 37 L143 34 L150 35.5 L158 30 L166 32 L174 28 L182 29.5 L189 27', '#62D49F', 1.4, ' stroke-linejoin="round" stroke-linecap="round"') + C(189, 27, 1.6, '#62D49F') +
        R(150, 94, 24, 10, u('l')) + R(146, 92, 32, 2, GOLD);
    },
    // 단독주택 — 내 집 마련 (모던 박공 주택)
    house: function () {
      var o = shadow(160, 60) + P('M160 42 L170 37 L214 65 L204 70 Z', '#2B3547') + box(122, 68, 76, 36, 10, M.white) +
        P('M124 68 L160 45 L196 68 Z', '#F6F4F0') + P('M116 70 L160 41 L204 70', 'none', ' stroke="#2E3A4F" stroke-width="3.5" stroke-linejoin="round"') +
        R(124, 68, 26, 36, '#B48A60');
      for (var i = 1; i < 6; i++) o += R(124 + i * 4.3, 68, .6, 36, '#8E6A47');
      return o + R(156, 72, 36, 22, u('l')) + L('M168 72 V94 M180 72 V94', '#fff', .8, ' opacity=".7"') + R(154, 94, 40, 2, '#2E3A4F') +
        R(131, 82, 11, 22, '#2E3A4F') + C(139.5, 93, .9, GOLD) + C(160, 58, 3.5, u('g')) +
        R(94, 98, 22, 6, SAGE2, ' rx="3"') + R(204, 98, 26, 6, SAGE2, ' rx="3"') + tree(98, 1.2) + cypress(226, .9);
    },
    // 이삿날 — 실전 가이드 (새 아파트 앞 이삿짐 트럭과 열쇠 표지)
    movein: function () {
      var o = shadow(196, 52) + box(168, 34, 54, 70, 8, M.sand) + win(173, 40, 5, 7, 6, 5.2, 3.6, 3.6, 11, .25, '#fff') +
        R(186, 92, 18, 12, '#2E3A4F') + R(184, 90, 22, 2, INK) + box(222, 58, 24, 46, 6, M.stone2) + win(226, 63, 3, 5, 3.6, 4.4, 2.6, 3, 4, .2);
      o += shadow(108, 40) + R(74, 74, 50, 26, '#F6F4F0') + R(74, 74, 50, 26, u('f')) + R(74, 86, 50, 2, GOLD) +
        P('M124 80 h12 l8 9 v11 h-20 Z', M.navy[0]) + R(127, 82, 8, 6, u('g')) + R(70, 99, 76, 2, INK) +
        C(88, 102, 4.2, INK) + C(88, 102, 1.6, '#C9D2DE') + C(134, 102, 4.2, INK) + C(134, 102, 1.6, '#C9D2DE');
      o += R(150, 92, 10, 10, '#C7A27A') + R(150, 96.5, 10, 1, '#9A7A55') + R(152, 84, 8, 8, '#D6B48C') + R(152, 87.6, 8, .9, '#9A7A55');
      return o + L('M58 104 V70', '#8A93A3', 1.2) + C(58, 66, 6, GOLD) + C(58, 66, 2.4, '#fff') +
        L('M58 72 v10 m0 -4 h3 m-3 4 h3', GOLD, 1.6) + tree(266, 1.1) + cypress(36, .9);
    },
    // 공부방 — 오답노트 (스프링 노트 간판과 체크 표시가 붙은 작은 공부방)
    notebook: function () {
      var o = shadow(160, 62) + box(118, 50, 84, 54, 9, M.terra) + win(124, 70, 6, 3, 7, 6, 4.4, 4.2, 23, .3, '#fff') +
        R(150, 90, 20, 14, '#2E3A4F') + R(148, 88, 24, 2, INK) + P('M114 52 L160 30 L206 52 Z', '#2E3A4F');
      o += R(134, 6, 52, 34, '#FDFCFA', ' rx="2"') + R(134, 6, 52, 34, 'none', ' rx="2" stroke="#C7B99F"');
      for (var i = 0; i < 6; i++) o += C(140 + i * 8, 6, 2, 'none', ' stroke="' + INK + '" stroke-width="1.2"');
      o += L('M141 18 h28 M141 25 h22 M141 32 h26', '#B9C4D2', 1.4) + L('M170 24 l4 4 l8 -9', '#3E7C77', 2.4, ' stroke-linecap="round" stroke-linejoin="round"');
      return o + shadow(236, 26) + box(222, 78, 28, 26, 6, M.stone2) + win(226, 83, 3, 2, 4.2, 5, 3, 3.4, 9, .25) +
        tree(96, 1.1) + cypress(262, .9) + tree(56, .9);
    },
    // 신문 가판대 — 기사 읽기 연습 (줄무늬 차양 아래 신문 진열대, 뒤로 낮은 상가)
    kiosk: function () {
      var o = shadow(208, 44) + box(176, 48, 62, 56, 8, M.stone) + win(182, 56, 5, 3, 7, 6, 4.4, 4.4, 31, .25, '#fff') + R(198, 90, 16, 14, '#2E3A4F');
      o += shadow(132, 40) + R(102, 66, 60, 38, '#2C5F5B') + R(102, 66, 60, 38, u('f'));
      for (var i = 0; i < 6; i++) o += P('M' + (98 + i * 11.3) + ' 58 h11.3 v8 q-5.65 4 -11.3 0 Z', i % 2 ? '#F6F4F0' : '#B9735A');
      o += R(96, 56, 70, 3, INK) + R(108, 72, 48, 18, '#F4EFE5');
      [[110, 74], [126, 74], [142, 74]].forEach(function (p) { o += R(p[0], p[1], 12, 14, '#FDFCFA') + L('M' + (p[0] + 2) + ' ' + (p[1] + 3) + ' h8 M' + (p[0] + 2) + ' ' + (p[1] + 6) + ' h6 M' + (p[0] + 2) + ' ' + (p[1] + 9) + ' h8', '#8A93A3', .9); });
      o += R(108, 92, 48, 12, '#1C2D4B') + R(110, 94, 44, 8, u('g'));
      return o + L('M76 104 V64', '#8A93A3', 1.2) + C(76, 62, 4, GOLD) + tree(262, 1.1) + cypress(48, .9) + tree(290, .8);
    },
    // 다리 — 홈 (부릿지: 도시에서 내 집으로 건너가는 현수교)
    bridge: function () {
      var o = shadow(78, 34) + box(56, 66, 20, 38, 6, M.slate) + win(59, 71, 3, 5, 3.4, 4.2, 2.2, 2.6, 5, .25) +
        box(76, 50, 22, 54, 7, M.navy) + curtain(79, 54, 16, 46, 3, 7) + box(98, 76, 14, 28, 5, M.stone2) + win(100, 80, 2, 3, 3.6, 4, 2.4, 2.8, 8, .3) +
        R(108, 97, 108, 7, '#C9D7E4') + L('M114 100 h14 M140 101.5 h18 M172 100 h16 M196 101.5 h12', '#fff', .8, ' opacity=".8"') +
        R(106, 86, 112, 3.6, '#E9E1D2') + R(106, 89.6, 112, 1.6, '#C7B99F');
      var cab = 'M106 84 Q120 72 134 48 Q162 92 190 48 Q204 72 218 84';
      for (var x = 140; x <= 184; x += 5.5) { var t = (x - 134) / 56, y = (1 - t) * (1 - t) * 48 + 2 * (1 - t) * t * 92 + t * t * 48; o += L('M' + x + ' ' + y.toFixed(1) + ' V86', INK, .5, ' opacity=".35"'); }
      o += L(cab, INK, 1.3, ' opacity=".6" stroke-linejoin="round"');
      [134, 190].forEach(function (px) {
        o += R(px - 3, 46, 6, 58, '#F4EFE5') + R(px + 1.4, 46, 1.6, 58, '#000', ' opacity=".08"') + R(px - 4, 60, 8, 2, '#D6CBB5') + R(px - 4, 44, 8, 3, GOLD);
      });
      return o + shadow(240, 26) + box(226, 80, 26, 24, 7, M.white) + P('M223 81 L239 68 L255 81 Z', '#2E3A4F') + R(231, 86, 7, 7, u('l')) + R(242, 90, 6, 14, '#B48A60') +
        tree(266, 1.1) + cypress(46, .9);
    },
    // 견본주택 — 청약
    model: function () {
      return shadow(160, 78) + L('M92 104 V48 M228 104 V48', '#8A93A3', 1.2) +
        P('M93 50 h11 l-3 6 l3 6 h-11Z', M.terra[0]) + P('M229 50 h11 l-3 6 l3 6 h-11Z', M.slate[0]) +
        box(110, 58, 100, 46, 10, M.white) + curtain(118, 74, 84, 30, 7, 2) + R(106, 68, 108, 4, INK) +
        R(126, 59, 68, 9, INK, ' rx="1"') + '<text x="160" y="66" text-anchor="middle" font-size="6" font-weight="700" letter-spacing="2.5" fill="' + GOLD + '" font-family="Pretendard Variable,sans-serif">견본주택</text>' +
        R(150, 84, 20, 20, u('l')) + R(108, 101, 104, 3, '#D8CFBF');
    },
    // 세무서 — 세금 가이드 (석조 관청과 금색 휘장)
    taxoffice: function () {
      return shadow(160, 75) + box(108, 46, 104, 58, 10, M.navy) + R(104, 44, 112, 4, '#3E5781') +
        win(116, 56, 9, 4, 6, 6.5, 4.2, 4.8, 31, .22) +
        box(140, 30, 40, 14, 6, M.stone) + C(160, 37, 5.5, GOLD) + C(160, 37, 4.2, 'none', ' stroke="#F6E7C3" stroke-width=".6"') +
        '<text x="160" y="39.6" text-anchor="middle" font-size="6.6" font-weight="800" fill="' + INK + '" font-family="Pretendard Variable,sans-serif">₩</text>' +
        R(148, 90, 24, 14, u('l')) + R(144, 88, 32, 2, GOLD) + steps(140, 40) + cypress(94) + cypress(226);
    },
    // 시청 — 정책 모음 (돔과 열주)
    cityhall: function () {
      var o = shadow(160, 80) + box(104, 64, 112, 40, 10, M.stone) + win(110, 72, 3, 2, 6, 8, 4.6, 6, 2, .15, '#F7F2E8') + win(186, 72, 3, 2, 6, 8, 4.6, 6, 8, .15, '#F7F2E8') +
        box(140, 48, 40, 16, 6, M.stone2) + win(145, 52, 5, 1, 4, 7, 3.8, 0, 3, .4) +
        P('M141 48 A19 19 0 0 1 179 48 Z', u('m')) + L('M150 31 Q160 28 170 31', '#fff', .6, ' opacity=".6"') + R(157, 25, 6, 5, '#E2D8C5') + L('M160 25 V14', INK, 1) + P('M160 14 h9 v5 h-9Z', '#C9574A') +
        R(138, 68, 44, 28, '#CFC3AC') + R(155, 78, 10, 18, u('l'));
      for (var i = 0; i < 4; i++) { var x = 140 + i * 12.6; o += R(x, 68, 5, 28, '#FBF8F2') + R(x + 3.5, 68, 1.5, 28, '#000', ' opacity=".07"'); }
      return o + R(136, 64, 48, 4, '#F4EFE5') + steps(132, 56) + tree(90) + tree(232, .9);
    },
    // 관제탑·터미널 — 해외 분석
    airport: function () {
      return shadow(160, 85) + R(82, 84, 156, 20, u('g')) + L('M108 84 V104 M134 84 V104 M186 84 V104 M212 84 V104', '#fff', .6, ' opacity=".6"') +
        P('M76 86 Q160 66 244 86 L240 88 Q160 70 80 88 Z', '#E9EEF4') + P('M76 86 Q160 66 244 86', 'none', ' stroke="#B8C3D2" stroke-width="1"') +
        P('M168 86 L171 34 H181 L184 86 Z', M.stone[0]) + P('M178 34 H181 L184 86 H180Z', '#000', ' opacity=".08"') +
        R(165, 31, 22, 4, M.stone[2]) + P('M161 31 L165 19 H187 L191 31 Z', u('g')) + R(163, 15, 26, 4, INK) + L('M176 15 V5', INK, 1) + C(176, 5, 1.4, '#E46B5B') +
        L('M64 30 C80 26 96 24 110 22', '#fff', 1.2, ' opacity=".8" stroke-linecap="round"') +
        P('M110 22 L126 19 C129 18.5 130 20 127 21 L121 22.5 L113 29 L110 29 L114 23 L108 24 L105 26.5 L103 26.5 L105 23 Z', INK, ' opacity=".8"');
    },
    // 시험장 — 시험 센터 (아치 창 대강당)
    exam: function () {
      var o = shadow(160, 75) + box(108, 52, 104, 52, 10, M.plum);
      for (var i = 0; i < 5; i++) o += arch(117 + i * 18.4, 62, 10, 34, i === 2 ? u('l') : u('g'));
      return o + R(104, 49, 112, 3, '#E9E3F1') + P('M104 49 L160 33 L216 49 Z', '#4C416A') + P('M114 47 L160 36 L206 47 Z', '#5A4E7C') +
        C(160, 42.5, 4.2, GOLD) + L('M157.8 42.6 L159.4 44.2 L162.4 41', '#fff', 1.2, ' stroke-linecap="round" stroke-linejoin="round" fill="none"') +
        steps(136, 48) + cypress(94) + cypress(226);
    },
    // 방송탑 — 글로벌 지표 (언덕 위 전파탑)
    tower: function () {
      return P('M40 104 Q160 66 280 104 Z', SAGE) + P('M90 104 Q170 78 250 104 Z', SAGE2) + shadow(160, 20) +
        P('M156.5 92 L158.4 44 H161.6 L163.5 92 Z', '#ECEFF3') + P('M160 44 H161.6 L163.5 92 H160Z', '#000', ' opacity=".08"') +
        R(150, 40, 20, 6, INK, ' rx="2"') + R(148, 46, 24, 3, GOLD, ' rx="1.5"') + R(152, 49, 16, 4, '#3E5781', ' rx="1.5"') + R(151, 41.5, 18, 2.2, u('l')) +
        L('M160 40 V12', '#9AA6B8', 1.4) + C(160, 11, 1.6, '#E46B5B') +
        L('M152 9 A9 9 0 0 0 152 17 M168 9 A9 9 0 0 1 168 17 M146 5 A15 15 0 0 0 146 21 M174 5 A15 15 0 0 1 174 21', GOLD, 1, ' stroke-linecap="round" opacity=".8"') +
        box(144, 92, 32, 12, 6, M.stone) + win(149, 96, 4, 1, 4, 4, 2.6, 0, 3, .5);
    },
    // 전망 타워 — 지역별 지도 (구릉과 랜드마크 타워)
    observatory: function () {
      return P('M20 104 Q100 76 170 104 Z', SAGE) + P('M140 104 Q220 72 300 104 Z', SAGE2) + shadow(160, 30) +
        box(96, 86, 24, 18, 6, M.sand) + win(100, 90, 3, 2, 4, 4, 3, 3, 4, .3) + box(200, 82, 26, 22, 6, M.slate) + win(204, 86, 3, 3, 4, 4, 3.4, 2.6, 12, .3) +
        P('M150 104 L156 26 L160 12 L164 26 L170 104 Z', u('g')) + P('M160 12 L164 26 L170 104 H160Z', '#1E2B44', ' opacity=".12"') +
        L('M152.5 70 H167.5 M154 50 H166', '#fff', .7, ' opacity=".7"') + R(153.5, 30, 13, 5, INK, ' rx="1"') + R(155, 31.4, 10, 2, u('l')) + L('M160 12 V4', '#9AA6B8', 1);
    },
    // 구청과 지도 핀 — 규제지역 지도
    district: function () {
      return shadow(160, 75) + box(94, 80, 26, 24, 6, M.stone2) + win(98, 85, 3, 2, 4, 5, 3.4, 3.4, 6, .3, '#EFE7D8') +
        box(116, 56, 88, 48, 10, M.teal) + R(112, 54, 96, 3, '#E5EFEE') + win(123, 63, 8, 3, 5.2, 6.5, 4.4, 4.6, 41, .2) + R(152, 90, 16, 14, u('l')) +
        box(208, 84, 22, 20, 6, M.sand) + win(212, 88, 2, 2, 5, 5, 4, 3, 2, .4) +
        '<ellipse cx="160" cy="48" rx="6" ry="1.6" fill="#000" opacity=".15"/>' +
        P('M160 46 C153 37 148.5 32 148.5 26 A11.5 11.5 0 0 1 171.5 26 C171.5 32 167 37 160 46 Z', u('p')) + C(160, 26, 4.2, '#FBF8F2');
    },
    // 공사 중인 빌딩과 타워크레인 — 학습 로드맵·레벨테스트
    crane: function () {
      var o = shadow(150, 70) + box(116, 44, 60, 60, 10, M.stone) + win(122, 66, 6, 4, 5, 5.5, 3.6, 3.6, 19, .35, '#F7F2E8');
      for (var i = 0; i < 4; i++) o += R(116, 44 + i * 5.5, 60, .6, '#B9AD96') ;
      for (i = 0; i < 7; i++) o += R(118 + i * 9.4, 44, .8, 20, '#B9AD96');
      o += R(114, 63, 64, 2, '#C9BDA6') + R(150, 92, 16, 12, u('l'));
      // 크레인: 격자 마스트, 지브, 균형추, 와이어
      o += R(196, 20, 5, 84, GOLD) + P('M196 ' + 20 + ' L201 ' + 20 + ' L201 104 L196 104 Z', 'none', ' stroke="#A8853E" stroke-width=".5"');
      for (i = 0; i < 14; i++) o += L('M196 ' + (24 + i * 6) + ' L201 ' + (27 + i * 6) + ' M201 ' + (24 + i * 6) + ' L196 ' + (27 + i * 6), '#A8853E', .5);
      o += R(146, 18, 76, 3, GOLD) + L('M198.5 18 L198.5 10 M198.5 10 L150 18 M198.5 10 L220 18', '#A8853E', .7) + R(212, 21, 10, 6, '#6B7488') + R(194, 21, 9, 6, INK) +
        L('M162 21 V40', '#6B7488', .6) + R(158, 40, 8, 4, '#C9574A');
      return o + box(94, 88, 20, 16, 5, M.sand) + cypress(236);
    },
    // 신문사 — 최신 동향 (전광판 미디어 타워)
    news: function () {
      return shadow(160, 80) + box(92, 70, 28, 34, 6, M.stone) + win(96, 76, 3, 3, 4, 5, 3.4, 3.4, 8, .3, '#F7F2E8') +
        box(120, 24, 80, 80, 10, M.navy) + R(124, 30, 72, 15, '#0E1A2E', ' rx="1"') +
        '<text x="160" y="40.4" text-anchor="middle" font-size="7" font-weight="700" letter-spacing="1.5" fill="' + GOLD + '" font-family="Pretendard Variable,sans-serif">부동산 뉴스</text>' +
        C(129, 37.5, 1.4, '#E46B5B') + win(126, 52, 9, 5, 5, 5.6, 2.9, 3.4, 51, .3) + R(148, 92, 24, 12, u('l')) + R(144, 90, 32, 2, GOLD) +
        L('M136 20 V8 M184 20 V12', '#9AA6B8', 1.2) + box(204, 78, 30, 26, 6, M.slate) + win(208, 83, 4, 3, 4, 4.6, 2.8, 3, 17, .3);
    }
  };

  var SKY = {
    library: ['#EFE6D6', '#FAF6EF'], school: ['#F1E2D8', '#FBF5F0'], lab: ['#DCEBEA', '#F4F8F8'], clock: ['#E5E1EF', '#F7F5FA'],
    exchange: ['#DCE4F0', '#F3F6FA'], house: ['#F0E6D7', '#FAF7F1'], model: ['#EFE7D6', '#FAF8F2'], taxoffice: ['#DFE4ED', '#F4F6F9'],
    cityhall: ['#DEE6F1', '#F4F7FA'], airport: ['#D9E8EE', '#F3F8FA'], exam: ['#E5E0EE', '#F7F5FA'], tower: ['#DCE4F0', '#F3F6FA'],
    observatory: ['#E0EADF', '#F5F8F3'], notebook: ['#F1E4DA', '#FBF6F1'], kiosk: ['#DDE9E6', '#F4F8F7'], district: ['#DAE9E7', '#F3F8F7'], news: ['#DFE4ED', '#F4F6F9']
  };
  function lg(id, x2, y2, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + stops.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('') + '</linearGradient>';
  }
  // 원경 실루엣 — 두 겹, 시드로 고정
  function backdrop() {
    var o = '', s = 4127, rnd = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    [[.035, 30, 60], [.055, 12, 34]].forEach(function (lay) {
      for (var x = -420; x < 740;) {
        var w = 14 + rnd() * 26, h = lay[1] + rnd() * lay[2];
        o += R(x.toFixed(1), (104 - h).toFixed(1), w.toFixed(1), h.toFixed(1), INK, ' opacity="' + lay[0] + '"');
        x += w + rnd() * 8;
      }
    });
    return o;
  }
  var BACK = backdrop(), BACK_N = BACK.replace(/fill="#1E2B44"/g, 'fill="#9FB4D6"'), uid = 0;
  // night=true: 어두운 테마용 밤 장면(남색 하늘·달빛·불 켜진 창 더 많이)
  function building(key, night) {
    NIGHT = !!night;
    var s = NIGHT ? ['#0F1D36', '#1E3358'] : SKY[key] || ['#E6EAF1', '#F6F8FB'];
    I = 'ca' + (++uid);
    var defs = '<defs>' + lg(I + 'k', 0, 1, [[0, s[0]], [1, s[1]]]) +
      (NIGHT ? lg(I + 'g', 1, 1, [[0, '#2B4166'], [.45, '#3C5680'], [.5, '#5A76A0'], [.56, '#3A547E'], [1, '#2A3F63']])
        : lg(I + 'g', 1, 1, [[0, '#7F9CC0'], [.42, '#B7CBE1'], [.48, '#E3ECF5'], [.56, '#B4C8DF'], [1, '#8EA9C9']])) +
      lg(I + 'l', 0, 1, [[0, '#FFE7B2'], [1, '#EFB45A']]) +
      lg(I + 'f', 1, 0, [[0, '#fff', .16], [.6, '#fff', 0], [1, '#000', .08]]) +
      lg(I + 'm', 1, 0, [[0, '#E9EEF4'], [.45, '#B9C6D6'], [1, '#7F90A8']]) +
      lg(I + 'p', 0, 1, [[0, '#D9785F'], [1, '#B4523F']]) +
      '<radialGradient id="' + I + 's"><stop offset="0" stop-color="#22324F" stop-opacity=".2"/><stop offset="1" stop-color="#22324F" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + I + 'u"><stop offset="0" stop-color="#FFF6E0" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6E0" stop-opacity="0"/></radialGradient></defs>';
    return '<svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMax meet" style="overflow:visible" role="img" aria-hidden="true">' + defs +
      R(-420, -200, 1160, 304, u('k')) + (NIGHT ? C(258, 26, 40, u('u'), ' opacity=".35"') + C(258, 26, 7, '#FFF3C4', ' opacity=".9"') + C(261, 24, 6, '#16294A') : C(258, 26, 46, u('u'))) + (NIGHT ? BACK_N : BACK) +
      R(-420, 104, 1160, 40, NIGHT ? '#18263F' : '#EAE5DC') + R(-420, 104, 1160, 1, NIGHT ? '#2B3D5E' : '#D6CEC0') + (B[key] ? B[key]() : '') +
      (NIGHT ? R(-420, -200, 1160, 344, '#0A1530', ' opacity=".18" pointer-events="none"') : '') + '</svg>';
  }

  // ── 밤 도시: 창문 수가 lit보다 많게 건물을 세우고, 앞에서부터 lit개만 불을 켬
  function skyline(el, lit) {
    var W = 1200, H = 260, s = 20261204, rnd = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    var o = '<defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1D36" stop-opacity="0"/><stop offset="1" stop-color="#16305A"/></linearGradient>' +
      '<linearGradient id="nbld" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>' +
      '<radialGradient id="nmoon"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".35"/><stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/></radialGradient></defs>';
    o += R(0, 0, W, H, 'url(#nsky)');
    o += C(1080, 46, 60, 'url(#nmoon)') + C(1080, 46, 16, '#FFF3C4', ' opacity=".95"') + C(1088, 41, 14, '#13284A');
    for (var k = 0; k < 40; k++) o += C((rnd() * W).toFixed(0), (rnd() * 110).toFixed(0), rnd() < .2 ? 1.4 : .8, '#FFF3C4', ' opacity="' + (.3 + rnd() * .6).toFixed(2) + '"');
    // 원경 실루엣
    for (var fx = -10; fx < W;) { var fw = 30 + rnd() * 50, fh = 70 + rnd() * 120; o += R(fx.toFixed(0), (H - fh).toFixed(0), fw.toFixed(0), fh.toFixed(0), '#1A3360', ' opacity=".55"'); fx += fw + 4; }
    var slots = [], x = -10, bodies = '';
    var tones = ['#152A52', '#1B3260', '#14264A', '#20396B', '#192F5A'];
    while (x < W) {
      var w = 40 + Math.floor(rnd() * 60), h = 60 + Math.floor(rnd() * 150), y = H - h, t = tones[Math.floor(rnd() * tones.length)], kind = rnd();
      // 지붕 모양: 첨탑 / 계단식 / 경사 / 평지붕
      if (kind < .18) bodies += L('M' + (x + w / 2) + ' ' + y + ' v-22', t, 2) + C(x + w / 2, y - 22, 1.6, '#E46B5B');
      else if (kind < .36) bodies += R(x + w * .2, y - 12, w * .6, 12, t) + R(x + w * .2, y - 12, w * .6, 12, 'url(#nbld)');
      else if (kind < .48) bodies += P('M' + x + ' ' + y + ' L' + (x + w) + ' ' + (y - 16) + ' V' + y + 'Z', t);
      bodies += R(x, y, w, h, t) + R(x, y, w, h, 'url(#nbld)') + R(x, y, w, 1.5, '#fff', ' opacity=".08"');
      var cols = Math.max(2, Math.floor((w - 8) / 9)), rows = Math.floor((h - 12) / 12);
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) slots.push([x + 6 + i * 9, y + 8 + j * 12]);
      x += w + 2 + Math.floor(rnd() * 6);
    }
    // 켤 창을 골고루 흩어 고름
    for (var a = slots.length - 1; a > 0; a--) { var b = Math.floor(rnd() * (a + 1)); var tmp = slots[a]; slots[a] = slots[b]; slots[b] = tmp; }
    var winsOut = '';
    slots.forEach(function (sl, n) {
      var on = n < lit;
      winsOut += '<rect x="' + sl[0] + '" y="' + sl[1] + '" width="4" height="6" fill="' + (on ? '#F5B83D' : '#2A4479') + '"' + (on ? ' class="cw' + (n % 7 === 0 ? ' tw' : '') + '" style="--d:' + (n % 50) * 40 + 'ms"' : ' opacity=".7"') + '/>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + o + bodies + winsOut + '</svg>';
  }

  // 페이지 상단 그림 띠: <div class="city-band" data-city="키"></div> 를 자동으로 채움
  function mount(root) {
    if (!document.getElementById('city-art-css')) {
      var st = document.createElement('style'); st.id = 'city-art-css';
      st.textContent = '.city-band{height:120px;overflow:hidden;border-radius:14px;border:1px solid rgba(120,135,160,.22);margin:0 0 20px;background:#F4F6F9}.city-band svg{width:100%;height:100%;display:block}@media(max-width:600px){.city-band{height:100px;border-radius:12px}}';
      document.head.appendChild(st);
    }
    var night = isDark();
    (root || document).querySelectorAll('[data-city]').forEach(function (el) {
      if (el.firstChild && el.getAttribute('data-night') === String(night)) return;
      el.innerHTML = building(el.getAttribute('data-city'), night); el.setAttribute('data-night', String(night));
    });
  }
  // 페이지 배경 밝기로 어두운 테마 판단 — 페이지마다 테마 방식이 달라서 실제 색을 봄
  function isDark() {
    var c = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
    if (!c || (c.length > 3 && +c[3] === 0)) c = getComputedStyle(document.documentElement).backgroundColor.match(/[\d.]+/g);
    if (!c || (c.length > 3 && +c[3] === 0)) return false;
    return (.299 * c[0] + .587 * c[1] + .114 * c[2]) < 110;
  }
  function watch() {
    mount();
    var t, mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { mount(); }, 450); });
    [document.documentElement, document.body].forEach(function (n) { mo.observe(n, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] }); });
    if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', function () { setTimeout(mount, 450); }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  window.CityArt = { building: building, skyline: skyline, mount: mount };
})();
