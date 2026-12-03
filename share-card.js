/* 부릿지 레벨테스트 공유 카드 — Lv.0(빈 땅) → Lv.10(도시)으로 자라나는 그림 카드.
   BuridgeCard.render(container, d)   d = { lv 0-10, correct, total, chips:[[label,value]] }
   BuridgeCard.friend(container, onStart)  공유 링크로 들어온 친구 결과를 보여 줌
   BuridgeCard.art(lv, size)  레벨 그림(SVG 문자열) */
(function () {
  var TIERS = [
    { emoji: '🌱', name: '빈 땅의 부린이', line: '아직은 빈 땅이지만 오늘 첫 삽을 뜨면 됩니다. 1층 기본 용어부터 시작해요.', sky: ['#E8F7E4', '#FFF6D8'], ink: '#2F4A1E', ac: '#5BA83A' },
    { emoji: '⛺', name: '텐트 친 첫 탐험가', line: '용어가 귀에 들어오기 시작했어요. 집 사는 순서만 익히면 바로 집 한 채!', sky: ['#E3F2FF', '#FFF1DC'], ink: '#1E3A55', ac: '#E98A3A' },
    { emoji: '🏠', name: '원룸 입주 새내기', line: '기본기는 갖췄어요. 대출과 금리를 알면 더 넓은 집으로 이사 갈 수 있어요.', sky: ['#DDF0FF', '#FFE9E1'], ink: '#24364F', ac: '#E86A5B' },
    { emoji: '🏡', name: '마당 있는 임장러', line: '발로 뛰며 보는 눈이 생겼어요. LTV·DSR 계산이 다음 관문입니다.', sky: ['#D6EEFF', '#E7F7E1'], ink: '#1F3A2E', ac: '#3E9B6B' },
    { emoji: '🏘️', name: '대출 계산하는 빌라 건축가', line: '대출 한도를 스스로 계산하는 단계. 세금까지 챙기면 아파트로 점프!', sky: ['#D3E9FF', '#FFF0C9'], ink: '#26324F', ac: '#D99100' },
    { emoji: '🏢', name: '세금까지 챙기는 아파트 주민', line: '살 때·가질 때·팔 때 세금이 보여요. 이제 전세와 청약 전략을 쌓을 차례.', sky: ['#CFE3FF', '#E6DEFF'], ink: '#202C55', ac: '#4F6BEA' },
    { emoji: '🏬', name: '청약 전략 짜는 단지 설계자', line: '전월세·청약까지 꿰고 있어요. 지표로 시장 온도를 재면 한 단계 위!', sky: ['#FFE6C7', '#FFC9B8'], ink: '#4A2A18', ac: '#E86A3A' },
    { emoji: '🏗️', name: '시장 읽는 타워 크레인', line: '매물·거래량·심리지수로 흐름을 읽어요. 정책의 이유까지 알면 고수 입성.', sky: ['#FFD3A8', '#B9A7E8'], ink: '#3A2350', ac: '#C2410C' },
    { emoji: '🌆', name: '정책 꿰뚫는 스카이라인 플래너', line: '규제와 공급의 큰 그림이 보여요. 정비사업·가치평가가 마지막 퍼즐.', sky: ['#5B5EA6', '#F2A07B'], ink: '#FFFFFF', ac: '#F5B83D' },
    { emoji: '🏙️', name: '정비사업 아는 신도시 개발자', line: '재건축 분담금부터 거시경제까지. 이제 주변 사람에게 설명해 줄 수 있어요.', sky: ['#1E2A5A', '#4B3B7A'], ink: '#FFFFFF', ac: '#F5B83D' },
    { emoji: '👑', name: '도시를 설계하는 부동산 마스터', line: '기초부터 펜트하우스까지 완공! 불 꺼진 창이 거의 없는 도시를 세웠어요.', sky: ['#0C1838', '#2A1E55'], ink: '#FFFFFF', ac: '#F5B83D' }
  ];
  var SITE = 'buridge.vercel.app';
  var FONT = "'Jua', 'Pretendard Variable', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

  // ── 레벨 그림: 같은 레벨이면 항상 같은 그림 (창문 불은 레벨이 오를수록 많이 켜짐)
  var uid = 0;
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function bld(x, w, h, body, rows, cols, litP, R, roof) {
    var y = 170 - h, out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + body + '"/>';
    if (roof) out += roof(x, y, w);
    var gx = w / cols, gy = (h - 8) / rows;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var on = R() < litP;
      out += '<rect x="' + (x + gx * c + gx * 0.22).toFixed(1) + '" y="' + (y + 5 + gy * r + gy * 0.2).toFixed(1) + '" width="' + (gx * 0.56).toFixed(1) + '" height="' + (gy * 0.5).toFixed(1) + '" rx="1" fill="' + (on ? '#F5B83D' : 'rgba(255,255,255,.55)') + '"' + (on ? ' filter="url(#g)"' : '') + '/>';
    }
    return out;
  }
  function tree(x, s) { s = s || 1; return '<rect x="' + (x - 2 * s) + '" y="' + (170 - 16 * s) + '" width="' + 4 * s + '" height="' + 16 * s + '" fill="#8A5A2B"/><circle cx="' + x + '" cy="' + (170 - 20 * s) + '" r="' + 11 * s + '" fill="#5DBB63"/><circle cx="' + (x - 6 * s) + '" cy="' + (170 - 15 * s) + '" r="' + 7 * s + '" fill="#4CA857"/>'; }
  function star(x, y, s, c) { return '<path d="M' + x + ' ' + (y - s) + ' Q' + x + ' ' + y + ' ' + (x + s) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + s) + ' Q' + x + ' ' + y + ' ' + (x - s) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - s) + 'Z" fill="' + c + '"/>'; }
  var tri = function (col) { return function (x, y, w) { return '<path d="M' + (x - 4) + ' ' + y + ' L' + (x + w / 2) + ' ' + (y - w * 0.45) + ' L' + (x + w + 4) + ' ' + y + ' Z" fill="' + col + '"/>'; }; };
  function art(lv, size) {
    var R = rnd(lv * 97 + 13), night = lv >= 8, g = '';
    var ground = lv >= 8 ? '#2B3A5C' : lv >= 6 ? '#8FBF7A' : '#9BD27F';
    g += '<defs><filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    if (night) g += '<circle cx="160" cy="38" r="13" fill="#FFF3C4"/><circle cx="166" cy="34" r="12" fill="' + (lv === 8 ? '#8E7BB8' : '#22305E') + '" opacity="' + (lv === 8 ? 0 : 1) + '"/>' + star(30, 30, 4, '#FFF3C4') + star(64, 18, 3, '#FFF3C4') + star(120, 26, 3, '#FFF3C4');
    else g += '<circle cx="164" cy="36" r="14" fill="#FFD45C"/>' + '<ellipse cx="44" cy="40" rx="18" ry="7" fill="#fff" opacity=".85"/><ellipse cx="56" cy="35" rx="11" ry="7" fill="#fff" opacity=".85"/>';
    g += '<rect x="0" y="168" width="200" height="32" rx="0" fill="' + ground + '"/>';
    var lit = [0, 0, .3, .4, .5, .55, .6, .65, .75, .85, .97][lv];
    switch (lv) {
      case 0:
        g += '<path d="M100 168 q-2 -18 0 -30" stroke="#3E9B3A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M100 146 q-18 -6 -20 -20 q16 0 20 14" fill="#5DBB63"/><path d="M100 140 q16 -10 22 -24 q-18 2 -22 18" fill="#7FD06A"/>' +
          '<rect x="140" y="128" width="3" height="40" fill="#8A5A2B"/><rect x="128" y="128" width="30" height="16" rx="2" fill="#fff" stroke="#C9B48A" stroke-width="2"/><text x="143" y="140" font-size="9" text-anchor="middle" fill="#8A5A2B" font-family="sans-serif" font-weight="700">LV.0</text>';
        break;
      case 1:
        g += '<path d="M60 168 L100 112 L140 168 Z" fill="#E98A3A"/><path d="M100 112 L112 168 L88 168 Z" fill="#B85E1E"/><path d="M100 112 L100 100" stroke="#6B3B1F" stroke-width="3"/><path d="M100 100 l14 5 l-14 5 Z" fill="#E86A5B"/>' + tree(34, .9) + tree(168, .8);
        break;
      case 2:
        g += bld(72, 56, 46, '#F6E3C8', 1, 2, lit, R, tri('#E86A5B')) + '<rect x="94" y="148" width="12" height="22" rx="2" fill="#8A5A2B"/>' + tree(40) + tree(160, .8);
        break;
      case 3:
        g += bld(64, 70, 54, '#FFFFFF', 1, 3, lit, R, tri('#3E9B6B')) + '<rect x="92" y="146" width="14" height="24" rx="2" fill="#8A5A2B"/>' +
          '<path d="M10 160 h50 M150 160 h44" stroke="#C9A877" stroke-width="3"/><path d="M14 154 v14 M24 154 v14 M34 154 v14 M44 154 v14 M54 154 v14 M156 154 v14 M166 154 v14 M176 154 v14 M186 154 v14" stroke="#C9A877" stroke-width="3"/>' + tree(32, 1.1) + tree(172);
        break;
      case 4:
        g += bld(36, 52, 52, '#F3D9B8', 1, 2, lit, R, tri('#C2410C')) + bld(100, 66, 86, '#E9EEF5', 4, 3, lit, R) + tree(22, .8) + tree(184, .8);
        break;
      case 5:
        g += bld(64, 72, 128, '#E3EAF6', 8, 4, lit, R) + '<rect x="60" y="40" width="80" height="6" rx="2" fill="#4F6BEA"/>' + bld(20, 34, 46, '#F3D9B8', 2, 2, lit, R, tri('#E86A5B')) + tree(160) + tree(184, .8);
        break;
      case 6:
        g += bld(14, 52, 110, '#F1E4D6', 7, 3, lit, R) + bld(74, 56, 132, '#E8EEF8', 8, 3, lit, R) + bld(138, 48, 96, '#F6E0D2', 6, 3, lit, R) + tree(66, .7) + tree(132, .7);
        break;
      case 7:
        g += '<path d="M150 170 V30 M150 30 H60 M150 30 L176 52 M150 40 L176 52" stroke="#F5B83D" stroke-width="3" fill="none"/><path d="M90 30 V58" stroke="#888" stroke-width="1.5"/><rect x="84" y="58" width="12" height="7" fill="#C2410C"/>' +
          bld(18, 44, 96, '#E7DCEF', 6, 3, lit, R) + bld(68, 54, 140, '#DCE3F2', 9, 3, lit, R) + '<rect x="128" y="62" width="40" height="108" fill="none" stroke="#F5B83D" stroke-width="2" stroke-dasharray="4 3"/>' + bld(128, 40, 70, '#EFE6DA', 4, 2, lit, R);
        break;
      case 8:
        g += bld(8, 36, 84, '#3B4778', 6, 2, lit, R) + bld(48, 40, 128, '#46528A', 9, 3, lit, R) + bld(92, 34, 100, '#3B4778', 7, 2, lit, R) + bld(130, 44, 146, '#4F5C96', 10, 3, lit, R) + '<path d="M152 24 V12" stroke="#F5B83D" stroke-width="2"/>' + bld(178, 20, 60, '#3B4778', 4, 1, lit, R);
        break;
      case 9:
        g += '<path d="M0 162 Q50 140 100 162 Q150 140 200 162" stroke="#F5B83D" stroke-width="2" fill="none" opacity=".7"/>' +
          bld(4, 26, 70, '#2E3A6E', 5, 2, lit, R) + bld(32, 32, 118, '#36437C', 8, 2, lit, R) + bld(68, 38, 150, '#3E4C8A', 11, 3, lit, R) + bld(110, 30, 104, '#36437C', 7, 2, lit, R) + bld(144, 36, 132, '#3E4C8A', 9, 3, lit, R) + bld(184, 16, 64, '#2E3A6E', 4, 1, lit, R);
        break;
      default:
        g += bld(2, 24, 80, '#26305E', 5, 2, lit, R) + bld(28, 30, 120, '#2E3A70', 8, 2, lit, R) + bld(62, 34, 104, '#26305E', 7, 2, lit, R) + bld(98, 34, 158, '#3A478A', 11, 3, lit, R) + bld(136, 30, 128, '#2E3A70', 9, 2, lit, R) + bld(170, 28, 92, '#26305E', 6, 2, lit, R) +
          '<path d="M103 12 L107 2 L113 9 L115 0 L117 9 L123 2 L127 12 Z" fill="#F5B83D" stroke="#C98A10" stroke-width="1.5" stroke-linejoin="round"/>' + star(40, 26, 6, '#F5B83D') + star(170, 22, 7, '#FF8FB0') + star(18, 50, 4, '#9FD3FF') + star(186, 60, 4, '#F5B83D');
    }
    var u = 'L' + lv + '_' + (++uid);   // 한 페이지에 그림이 여러 개여도 id가 겹치지 않게
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="' + size + '" height="' + size + '" role="img" aria-label="Lv.' + lv + ' ' + TIERS[lv].name + '"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + TIERS[lv].sky[0] + '"/><stop offset="1" stop-color="' + TIERS[lv].sky[1] + '"/></linearGradient><clipPath id="cp"><rect width="200" height="200" rx="26"/></clipPath></defs><g clip-path="url(#cp)"><rect width="200" height="200" fill="url(#sk)"/>' + g + '</g></svg>').replace(/id="(g|sk|cp)"/g, 'id="$1' + u + '"').replace(/url\(#(g|sk|cp)\)/g, 'url(#$1' + u + ')');
  }

  var CSS = [
    '.bc-wrap{margin:0 0 1.2rem;}',
    '.bc{position:relative;overflow:hidden;max-width:400px;margin:0 auto;border-radius:28px;padding:22px 22px 18px;text-align:center;color:var(--bc-ink);background:linear-gradient(165deg,var(--bc-g1),var(--bc-g2));box-shadow:0 14px 34px rgba(12,32,64,.18);font-family:' + FONT + ';}',
    '.bc>*{position:relative;z-index:1;}',
    '.bc-top{font-size:.75rem;letter-spacing:.16em;opacity:.7;}',
    '.bc-q{font-size:1.05rem;margin-top:.3rem;}',
    '.bc-art{margin:.6rem auto 0;width:210px;height:210px;border-radius:26px;box-shadow:0 8px 22px rgba(0,0,0,.15);animation:bc-up .7s ease-out both;}',
    '@keyframes bc-up{from{transform:translateY(14px) scale(.96);opacity:0}to{transform:none;opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.bc-art{animation:none;}}',
    '.bc-lv{display:inline-block;margin-top:.8rem;padding:.2rem .9rem;border-radius:999px;background:var(--bc-ac);color:#fff;font-size:1.25rem;}',
    '.bc-name{font-size:1.7rem;line-height:1.25;margin-top:.35rem;word-break:keep-all;}',
    '.bc-line{margin:.55rem auto .8rem;max-width:310px;font-size:1rem;line-height:1.5;word-break:keep-all;opacity:.92;}',
    '.bc-chips{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;}',
    '.bc-chips span{background:rgba(255,255,255,.78);color:#1A2E44;border-radius:999px;padding:.3rem .75rem;font-size:.9rem;}',
    '.bc-chips b{font-weight:400;opacity:.6;margin-right:.3rem;}',
    '.bc-foot{margin-top:.8rem;font-size:.75rem;opacity:.65;}',
    '.bc-btns{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin-top:1rem;}',
    '.bc-btns button{font:inherit;font-weight:700;font-size:.92rem;border-radius:999px;padding:.65rem 1.15rem;cursor:pointer;border:1px solid var(--rule,#D8E0EC);background:var(--sf,#fff);color:var(--ink,#1A2E44);}',
    '.bc-btns button.main{background:#FEE500;border-color:#FEE500;color:#191919;}',
    '.bc-msg{text-align:center;min-height:1.2em;margin:.5rem 0 0;font-size:.88rem;color:var(--ink2,#374F6B);}',
    '.bc-vs{max-width:400px;margin:.9rem auto 0;padding:.75rem 1rem;border-radius:16px;background:var(--sf,#fff);border:1px dashed var(--rule,#D8E0EC);text-align:center;font-size:.95rem;line-height:1.5;}',
    '.bc-friend{display:flex;gap:.9rem;align-items:center;border-radius:22px;padding:.9rem 1.1rem;margin:0 0 1rem;color:var(--bc-ink);background:linear-gradient(160deg,var(--bc-g1),var(--bc-g2));font-family:' + FONT + ';}',
    '.bc-friend .mini{flex:none;width:84px;height:84px;}',
    '.bc-friend p{margin:0;}',
    '.bc-friend .k{font-size:.85rem;opacity:.8;}',
    '.bc-friend .n{font-size:1.25rem;line-height:1.3;}',
    '.bc-friend button{margin-top:.45rem;font:inherit;font-size:.95rem;border:0;border-radius:999px;padding:.45rem 1rem;background:var(--bc-ac);color:#fff;cursor:pointer;}'
  ].join('\n');
  function setup() {
    if (document.getElementById('bc-css')) return;
    var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Jua&display=swap'; document.head.appendChild(f);
    var s = document.createElement('style'); s.id = 'bc-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function vars(n, T) { n.style.setProperty('--bc-g1', T.sky[0]); n.style.setProperty('--bc-g2', T.sky[1]); n.style.setProperty('--bc-ink', T.ink); n.style.setProperty('--bc-ac', T.ac); }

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
    x.fillStyle = 'rgba(255,255,255,0.22)';
    [[90, 120, 150], [1010, 300, 90], [960, 1250, 220], [60, 1130, 80]].forEach(function (b) { x.beginPath(); x.arc(b[0], b[1], b[2], 0, Math.PI * 2); x.fill(); });
    var img = new Image();
    img.onload = function () {
      var F = FONT; x.textAlign = 'center'; x.fillStyle = T.ink;
      x.globalAlpha = .7; x.font = '32px ' + F; x.fillText('BuRIDGE  부동산  레벨테스트', W / 2, 100); x.globalAlpha = 1;
      x.font = '52px ' + F; x.fillText('나의 부동산 레벨은…', W / 2, 176);
      x.save(); x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.drawImage(img, W / 2 - 250, 214, 500, 500); x.restore();
      x.font = '64px ' + F; var lt = 'Lv.' + d.lv, lw = x.measureText(lt).width + 80;
      x.fillStyle = T.ac; rr(x, W / 2 - lw / 2, 752, lw, 96, 48); x.fill(); x.fillStyle = '#fff'; x.fillText(lt, W / 2, 822);
      x.fillStyle = T.ink; var size = 92; x.font = size + 'px ' + F; while (x.measureText(T.name).width > 980 && size > 56) { size -= 4; x.font = size + 'px ' + F; }
      x.fillText(T.name, W / 2, 944);
      x.font = '40px ' + F; x.globalAlpha = .92;
      wrapText(x, T.line, 880).forEach(function (l, i) { x.fillText(l, W / 2, 1018 + i * 54); }); x.globalAlpha = 1;
      x.font = '36px ' + F;
      var chips = d.chips.map(function (cp) { return cp[0] + '  ' + cp[1]; });
      var cw = chips.map(function (t) { return x.measureText(t).width + 60; }), gap = 18;
      var tot = cw.reduce(function (a, b) { return a + b; }, 0) + (chips.length - 1) * gap;
      if (tot > 1010) { x.font = '30px ' + F; cw = chips.map(function (t) { return x.measureText(t).width + 50; }); gap = 14; tot = cw.reduce(function (a, b) { return a + b; }, 0) + (chips.length - 1) * gap; }
      var cx = W / 2 - tot / 2;
      chips.forEach(function (t, i) { x.fillStyle = 'rgba(255,255,255,0.82)'; rr(x, cx, 1142, cw[i], 68, 34); x.fill(); x.fillStyle = '#1A2E44'; x.fillText(t, cx + cw[i] / 2, 1188); cx += cw[i] + gap; });
      x.fillStyle = T.ink; x.globalAlpha = .75; x.font = '34px ' + F; x.fillText('#부릿지  #부동산레벨테스트  #Lv' + d.lv, W / 2, 1268);
      x.globalAlpha = .6; x.font = '30px ' + F; x.fillText(SITE, W / 2, 1318); x.globalAlpha = 1;
      done(c);
    };
    img.onerror = function () { done(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art(d.lv, 500));
  }
  function withFont(fn) { if (document.fonts && document.fonts.load) document.fonts.load('40px Jua').then(fn, fn); else fn(); }
  function copy(text, ok, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, legacy); } else legacy();
    function legacy() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) {} t.remove(); (r ? ok : fail)(); }
  }

  function render(container, d) {
    setup();
    var T = TIERS[d.lv], url = shareUrl(d);
    var text = '나의 부동산 레벨은 Lv.' + d.lv + ' ' + T.emoji + ' ' + T.name + '! (' + d.total + '문제 중 ' + d.correct + '개 정답) 너는 몇 레벨이야?';
    var wrapEl = h('div', 'bc-wrap'), card = h('div', 'bc'); vars(card, T);
    card.appendChild(h('div', 'bc-top', 'BuRIDGE 부동산 레벨테스트'));
    card.appendChild(h('div', 'bc-q', '나의 부동산 레벨은…'));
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
      });
    };
    bShare.onclick = function () {
      if (navigator.share) { navigator.share({ title: '부릿지 부동산 레벨테스트', text: text, url: url }).catch(function () {}); return; }
      copy(text + ' ' + url, function () { msg.textContent = '결과 문구와 링크를 복사했어요. 카톡·DM에 붙여 넣으세요.'; }, function () { msg.textContent = url; });
    };
    bCopy.onclick = function () { copy(url, function () { msg.textContent = '링크를 복사했어요. 친구가 열면 내 결과와 비교할 수 있어요.'; }, function () { msg.textContent = url; }); };
    wrapEl.appendChild(btns); wrapEl.appendChild(msg);
    var f = ss('buridge.friend');
    if (f && TIERS[f.l]) {
      var vs = h('div', 'bc-vs');
      vs.textContent = '친구는 Lv.' + f.l + ' ' + TIERS[f.l].emoji + ' ' + TIERS[f.l].name + ', 나는 Lv.' + d.lv + ' ' + T.emoji + ' ' + T.name + '! ' + (d.lv > f.l ? '이번엔 내가 한 수 위 😎' : d.lv < f.l ? '조금만 더 하면 따라잡아요 💪' : '우리 레벨 똑같아요 🤝');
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
    tx.appendChild(h('p', 'k', '💌 친구의 결과가 도착했어요'));
    tx.appendChild(h('p', 'n', 'Lv.' + f.l + ' ' + T.name));
    if (f.t) tx.appendChild(h('p', 'k', f.t + '문제 중 ' + f.c + '개 정답'));
    var b = h('button', null, '나도 해보고 비교하기'); b.type = 'button'; b.onclick = onStart; tx.appendChild(b);
    box.appendChild(tx);
    container.insertBefore(box, container.firstChild);
    return f;
  }

  window.BuridgeCard = { render: render, friend: friend, art: art, png: draw, TIERS: TIERS };
})();
