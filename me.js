/* 내 상황 — 홈 "어디서 시작할까요?"와 정책 모음 "나에게 해당"이 같이 쓰는 설정(이 기기에만 저장).
   own: 'none'(무주택) | 'one'(1주택) | 'multi'(다주택), rent: true(전월세로 사는 중), goal: 'basics'|'buy'|'sub'|'news'
   정책 카드의 me 배열(none·one·multi·tenant)과 맞춰 "나에게 해당"을 판단한다. */
(function () {
  var KEY = 'buridge-me';
  function get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function tags(me) { me = me || get(); var t = []; if (me.own) t.push(me.own); if (me.rent) t.push('tenant'); return t; }
  function matches(list, me) { var t = tags(me); return !!(list && t.length && list.some(function (x) { return t.indexOf(x) >= 0; })); }
  var OWN = [['none', '무주택'], ['one', '1주택'], ['multi', '다주택']];
  window.BuridgeMe = { get: get, set: set, tags: tags, matches: matches, OWN: OWN,
    label: function (me) { me = me || get(); var o = OWN.filter(function (x) { return x[0] === me.own; })[0]; return (o ? o[1] : '') + (me.rent ? (o ? ' · ' : '') + '전월세 거주' : ''); } };
})();
