/* 부릿지 도시 — 메뉴마다 하나씩 있는 건물 일러스트와 밤 도시 스카이라인.
   CityArt.building(key)        → 건물 SVG 문자열 (120×90)
   CityArt.skyline(el, lit)     → el 안에 밤 도시를 그림. 불 켜진 창 수 = lit
   모든 그림이 같은 팔레트·같은 선 규칙을 써서 한 도시처럼 보이게 합니다. */
(function () {
  var C = {
    ink: '#1F2E57', roof: '#33437A', brick: '#D9735B', brick2: '#C2604A', teal: '#2F9C95', teal2: '#247F79',
    blue: '#4C78E0', blue2: '#3A62C4', purple: '#7D63D1', purple2: '#6650B8', sand: '#E7C27D', sand2: '#D3AA60',
    cream: '#F6EBD9', cream2: '#E6D6BD', glass: '#BFD6F2', lit: '#F5B83D', dark: '#DCE5F2', tree: '#4CA857', tree2: '#3B8E47', white: '#FFFFFF'
  };
  function r(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '"/>'; }
  function p(d, f, extra) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (extra || '') + '/>'; }
  // 창문 격자: 켜진 창은 시드로 고정해 매번 같은 그림
  function wins(x, y, cols, rows, w, h, gx, gy, seed, rate) {
    var o = '', s = seed || 7; rate = rate == null ? .55 : rate;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      s = (s * 9301 + 49297) % 233280;
      o += r(x + i * (w + gx), y + j * (h + gy), w, h, s / 233280 < rate ? C.lit : C.dark, 1);
    }
    return o;
  }
  function tree(x, s) { s = s || 1; return r(x - 1.5 * s, 86 - 10 * s, 3 * s, 10 * s, '#8A5A2B') + '<circle cx="' + x + '" cy="' + (86 - 14 * s) + '" r="' + 7 * s + '" fill="' + C.tree + '"/><circle cx="' + (x + 3 * s) + '" cy="' + (86 - 11 * s) + '" r="' + 4.5 * s + '" fill="' + C.tree2 + '"/>'; }
  var GROUND = r(0, 86, 120, 4, '#C9D6EA');

  var B = {
    // 도서관 — 부동산 백서
    library: r(22, 46, 76, 40, C.cream) + p('M16 46 L60 24 L104 46 Z', C.roof) + r(20, 44, 80, 4, C.cream2) +
      [28, 42, 56, 70, 84].map(function (x) { return r(x, 50, 6, 32, C.white) + r(x - 1, 50, 8, 2, C.cream2); }).join('') +
      r(18, 82, 84, 4, C.cream2) + '<circle cx="60" cy="37" r="4.5" fill="' + C.lit + '"/>' + tree(8, .9) + tree(112, .9),
    // 학교 — 개념 학습
    school: r(14, 50, 92, 36, C.brick) + r(46, 30, 28, 56, C.brick2) + p('M44 30 L60 18 L76 30 Z', C.roof) +
      '<circle cx="60" cy="40" r="6" fill="' + C.white + '"/>' + p('M60 36 V40 H63', 'none', ' stroke="' + C.ink + '" stroke-width="1.5" stroke-linecap="round"') +
      wins(19, 56, 4, 2, 5, 6, 1.6, 0, 3) + wins(81, 56, 4, 2, 5, 6, 1.6, 0, 11) + r(54, 70, 12, 16, C.ink, 1) +
      p('M60 18 V8', 'none', ' stroke="' + C.ink + '" stroke-width="1.4"') + p('M60 8 L70 11 L60 14 Z', C.lit),
    // 연구소 — 심화 학습
    lab: r(30, 34, 46, 52, C.teal) + r(76, 54, 26, 32, C.teal2) + p('M36 34 A17 17 0 0 1 70 34 Z', C.glass) + r(52, 18, 3, 10, C.ink) +
      p('M53 17 L66 10', 'none', ' stroke="' + C.ink + '" stroke-width="2.4" stroke-linecap="round"') +
      wins(35, 41, 4, 4, 6, 6, 4, 4, 5, .6) + wins(80, 59, 3, 3, 4, 4, 3, 4, 9) + tree(16, 1),
    // 시계탑·신문 가판대 — 일일 학습
    clock: r(46, 22, 28, 64, C.purple) + p('M42 22 L60 6 L78 22 Z', C.roof) + '<circle cx="60" cy="36" r="9" fill="' + C.white + '" stroke="' + C.purple2 + '" stroke-width="2"/>' +
      p('M60 30 V36 L64 39', 'none', ' stroke="' + C.ink + '" stroke-width="1.8" stroke-linecap="round"') + wins(51, 52, 3, 3, 4, 5, 3, 4, 13, .7) +
      r(10, 62, 30, 24, C.cream) + p('M8 62 H42 L38 54 H12 Z', C.brick) + r(14, 68, 22, 10, C.white) + p('M17 71 H33 M17 74 H29', 'none', ' stroke="' + C.dark + '" stroke-width="1.5"') +
      r(84, 60, 26, 26, C.sand) + wins(88, 65, 3, 2, 4, 5, 3, 4, 2),
    // 증권거래소 — 거시경제
    exchange: r(26, 20, 68, 66, C.blue) + r(26, 28, 68, 14, C.ink) + p('M30 38 L42 34 L50 36 L60 30 L70 33 L80 29 L90 31', 'none', ' stroke="#5DE08A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"') +
      wins(31, 48, 6, 4, 6, 5, 4.4, 3.5, 17, .6) + r(10, 66, 16, 20, C.blue2) + r(94, 58, 18, 28, C.blue2) + wins(97, 62, 2, 3, 4, 4, 4, 3, 4),
    // 단독주택 — 내 집 마련
    house: r(30, 52, 54, 34, C.cream) + p('M24 54 L57 28 L90 54 Z', C.brick) + r(72, 32, 7, 14, C.brick2) +
      r(37, 60, 12, 10, C.lit, 1) + r(64, 60, 12, 10, C.lit, 1) + r(51, 66, 11, 20, C.ink, 1) + '<circle cx="59.5" cy="77" r="1" fill="' + C.lit + '"/>' +
      tree(14, 1.1) + tree(102, .9) + p('M4 80 H22 M92 80 H116', 'none', ' stroke="' + C.sand2 + '" stroke-width="2"'),
    // 모델하우스 — 청약
    model: r(22, 40, 76, 46, C.sand) + r(22, 36, 76, 6, C.sand2) + wins(28, 48, 6, 2, 8, 9, 3.6, 5, 21, .8) + r(52, 72, 16, 14, C.ink, 1) +
      r(30, 22, 60, 12, C.brick, 2) + '<text x="60" y="31" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" font-family="Pretendard Variable,sans-serif">분양 중</text>' +
      p('M12 86 V48', 'none', ' stroke="' + C.ink + '" stroke-width="1.2"') + '<circle cx="12" cy="44" r="6" fill="' + C.brick + '"/>' + p('M108 86 V52', 'none', ' stroke="' + C.ink + '" stroke-width="1.2"') + '<circle cx="108" cy="48" r="6" fill="' + C.blue + '"/>',
    // 세무서 — 세금 가이드
    taxoffice: r(20, 40, 80, 46, C.ink) + r(16, 36, 88, 6, C.roof) + wins(27, 48, 6, 3, 7, 6, 5.6, 4, 31, .55) +
      r(44, 16, 32, 18, C.white, 3) + '<text x="60" y="29" text-anchor="middle" font-size="12" font-weight="900" fill="' + C.ink + '" font-family="Pretendard Variable,sans-serif">₩</text>' +
      r(52, 74, 16, 12, C.lit, 1) + p('M86 36 V22', 'none', ' stroke="' + C.ink + '" stroke-width="1.2"') + p('M86 22 H96 V28 H86', C.brick),
    // 시청 — 정책 모음
    cityhall: r(18, 48, 84, 38, C.cream) + r(42, 34, 36, 14, C.cream2) + p('M44 34 A16 16 0 0 1 76 34 Z', C.blue) + r(58, 12, 4, 8, C.ink) +
      [24, 34, 82, 92].map(function (x) { return r(x, 54, 5, 26, C.white); }).join('') + r(46, 56, 28, 30, C.white) + r(53, 66, 14, 20, C.ink, 1) + wins(48, 38, 3, 1, 5, 5, 6, 0, 3, .9),
    // 관제탑·비행기 — 해외 분석
    airport: r(50, 30, 12, 56, C.cream2) + p('M42 30 L46 18 H66 L70 30 Z', C.teal) + r(46, 20, 20, 6, C.glass) + r(16, 66, 88, 20, C.white) + p('M16 66 L28 58 H92 L104 66 Z', C.teal2) + wins(22, 71, 10, 1, 6, 6, 2.4, 0, 8, .7) +
      p('M84 18 L104 14 L108 16 L92 22 L100 30 L96 31 L86 24 L78 26 Z', C.blue),
    // 시험장 — 시험 센터
    exam: r(22, 42, 76, 44, C.purple) + p('M18 44 L60 26 L102 44 Z', C.roof) + r(40, 48, 40, 22, C.white, 2) +
      p('M48 59 L56 65 L72 52', 'none', ' stroke="#2BA36A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"') + wins(27, 50, 1, 3, 7, 6, 0, 3, 2) + wins(86, 50, 1, 3, 7, 6, 0, 3, 6) + r(54, 74, 12, 12, C.ink, 1),
    // 방송탑 — 글로벌 지표
    tower: p('M60 14 L48 86 H72 Z', C.blue) + p('M52 60 H68 M54 44 H66 M56 30 H64', 'none', ' stroke="' + C.white + '" stroke-width="2"') + '<circle cx="60" cy="12" r="3" fill="' + C.lit + '"/>' +
      p('M50 6 A14 14 0 0 0 50 18 M70 6 A14 14 0 0 1 70 18 M44 2 A22 22 0 0 0 44 22 M76 2 A22 22 0 0 1 76 22', 'none', ' stroke="' + C.lit + '" stroke-width="2" stroke-linecap="round"') +
      r(12, 62, 24, 24, C.teal) + wins(16, 67, 3, 2, 4, 5, 3, 4, 5) + r(84, 56, 24, 30, C.sand) + wins(88, 61, 3, 3, 4, 4, 3, 4, 12),
    // 전망대 — 지역별 지도
    observatory: r(57, 30, 6, 56, C.white) + r(48, 22, 24, 10, C.brick, 3) + r(52, 24, 16, 4, C.lit) + r(58, 8, 4, 14, C.ink) +
      p('M20 86 Q40 58 60 86', C.tree) + p('M50 86 Q78 54 106 86', C.tree2) + r(10, 70, 18, 16, C.cream) + wins(13, 74, 2, 2, 4, 4, 4, 3, 1) + r(92, 66, 20, 20, C.blue) + wins(95, 70, 3, 2, 3.5, 4, 2.5, 3, 9),
    // 구청·핀 — 규제지역 지도
    district: r(24, 44, 72, 42, C.teal) + r(20, 40, 80, 6, C.teal2) + wins(30, 52, 6, 3, 6, 5, 5, 4, 41, .5) + r(53, 72, 14, 14, C.ink, 1) +
      p('M60 34 C52 34 48 28 48 22 A12 12 0 0 1 72 22 C72 28 68 34 60 34 Z', C.brick) + '<circle cx="60" cy="22" r="4" fill="#fff"/>' +
      p('M60 34 L60 40', 'none', ' stroke="' + C.brick + '" stroke-width="2"'),
    // 신문사 — 최신 동향
    news: r(18, 24, 84, 62, C.ink) + r(18, 32, 84, 12, '#0F1A38') + '<text x="60" y="41" text-anchor="middle" font-size="8" font-weight="800" fill="' + C.lit + '" font-family="Pretendard Variable,sans-serif">오늘의 부동산 뉴스</text>' +
      wins(24, 50, 8, 3, 6, 6, 4, 4, 51, .7) + r(52, 74, 16, 12, C.lit, 1)
  };

  var SKY = {
    library: ['#FFF4E0', '#FDE7CF'], school: ['#FFE9E2', '#FCEFE3'], lab: ['#DDF4F1', '#EAF7F5'], clock: ['#EEE8FF', '#F6F1FF'],
    exchange: ['#E1EAFF', '#EEF3FF'], house: ['#FFF0DC', '#FBF5E9'], model: ['#FFF3D6', '#FFF8E8'], taxoffice: ['#E5E9F5', '#F1F3FA'],
    cityhall: ['#E3ECFF', '#F2F6FF'], airport: ['#DDF3F1', '#EDF8F7'], exam: ['#EEE8FF', '#F7F3FF'], tower: ['#E1EAFF', '#F0F4FF'],
    observatory: ['#E6F5E6', '#F2FAF0'], district: ['#DDF3F1', '#EEF8F6'], news: ['#E5E9F5', '#F1F3FA']
  };
  var uid = 0;
  function building(key) {
    var s = SKY[key] || ['#EEF2FA', '#F6F8FC'], id = 'cs' + (++uid);
    return '<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMax meet" role="img" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s[0] + '"/><stop offset="1" stop-color="' + s[1] + '"/></linearGradient></defs>' +
      r(0, 0, 120, 90, 'url(#' + id + ')') + GROUND + (B[key] || '') + '</svg>';
  }

  // ── 밤 도시: 창문 수가 lit보다 많게 건물을 세우고, 앞에서부터 lit개만 불을 켬
  function skyline(el, lit) {
    var W = 1200, H = 260, s = 20261204, rnd = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    var o = '<defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1D36" stop-opacity="0"/><stop offset="1" stop-color="#16305A"/></linearGradient></defs>';
    o += r(0, 0, W, H, 'url(#nsky)');
    o += '<circle cx="1080" cy="46" r="20" fill="#FFF3C4" opacity=".9"/><circle cx="1090" cy="40" r="18" fill="#0F2340"/>';
    for (var k = 0; k < 40; k++) o += '<circle cx="' + (rnd() * W).toFixed(0) + '" cy="' + (rnd() * 110).toFixed(0) + '" r="' + (rnd() < .2 ? 1.6 : 1) + '" fill="#FFF3C4" opacity="' + (.3 + rnd() * .6).toFixed(2) + '"/>';
    var slots = [], x = -10, bodies = '';
    var tones = ['#1B2F5C', '#22396B', '#1A2A52', '#283F75', '#203566'];
    while (x < W) {
      var w = 40 + Math.floor(rnd() * 60), h = 60 + Math.floor(rnd() * 150), y = H - h, t = tones[Math.floor(rnd() * tones.length)];
      bodies += r(x, y, w, h, t);
      if (rnd() < .3) bodies += r(x + w / 2 - 1, y - 14, 2, 14, t);
      var cols = Math.max(2, Math.floor((w - 8) / 9)), rows = Math.floor((h - 12) / 12);
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) slots.push([x + 6 + i * 9, y + 8 + j * 12]);
      x += w + 2 + Math.floor(rnd() * 6);
    }
    // 켤 창을 골고루 흩어 고름
    for (var a = slots.length - 1; a > 0; a--) { var b = Math.floor(rnd() * (a + 1)); var tmp = slots[a]; slots[a] = slots[b]; slots[b] = tmp; }
    var winsOut = '';
    slots.forEach(function (sl, n) {
      var on = n < lit;
      winsOut += '<rect x="' + sl[0] + '" y="' + sl[1] + '" width="5" height="6" rx="1" fill="' + (on ? '#F5B83D' : '#2C4580') + '"' + (on ? ' class="cw' + (n % 7 === 0 ? ' tw' : '') + '" style="--d:' + (n % 50) * 40 + 'ms"' : '') + '/>';
    });
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + o + bodies + winsOut + '</svg>';
  }

  window.CityArt = { building: building, skyline: skyline };
})();
