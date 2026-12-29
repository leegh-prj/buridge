// 배포 전 검증: node .claude/scripts/verify.mjs <YYYY-MM-DD>
// 하나라도 실패하면 exit 1 → 커밋·push 하지 말 것
import fs from 'node:fs';

const day = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) { console.error('사용법: node .claude/scripts/verify.mjs YYYY-MM-DD'); process.exit(1); }
const [yyyy, mm, dd] = day.split('-');
// 2026년은 sec-{월}{일2자리}(예: 2026-11-02 → sec-1102), 2027년부터는 해가 겹치지 않게 sec-{연도2자리}{월2자리}{일2자리}(예: 2027-01-05 → sec-270105)
const secId = yyyy === '2026' ? `sec-${Number(mm)}${dd}` : `sec-${yyyy.slice(2)}${mm}${dd}`;
const dotted = `${day.replace(/-/g, '.')}`;      // 2026.11.02
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };
const read = f => fs.readFileSync(f, 'utf8');

// 1) 일일학습: 페이지 스크립트 문법, 강의 데이터(lessons.js)
const daily = read('부동산_일일학습_2026.html');
for (const m of daily.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  try { new Function(m[1]); } catch (e) { fails.push('일일학습 스크립트 문법 오류: ' + e.message); }
}
ok(daily.includes('<script src="lessons-lite.js"></script>'), '일일학습 페이지가 lessons-lite.js를 불러오지 않음');
let L = [];
try { L = new Function(read('lessons.js') + '\nreturn LESSONS;')(); }
catch (e) { fails.push('lessons.js 문법 오류: ' + e.message); }
const today = L.filter(l => l.date === day);
ok(today.length === 2, `오늘(${day}) 강의가 2개가 아님: ${today.length}개`);
for (const l of today) {
  for (const k of ['num', 'cat', 'catLabel', 'title', 'sub', 'concept', 'text', 'formula', 'example', 'tip', 'checklist'])
    ok(l[k] !== undefined && l[k] !== '', `${l.num}강 ${k} 비어 있음`);
  ok(l.quiz && l.quiz.opts && l.quiz.opts.length === 4 && l.quiz.ans >= 0 && l.quiz.ans < 4 && l.quiz.explain, `${l.num}강 퀴즈 형식 오류`);
}
const nums = L.filter(l => l.num).map(l => l.num);
ok(new Set(nums).size === nums.length, '강의 번호 중복');
const maxNum = Math.max(...nums);
ok(L.length && L[L.length - 1].num === maxNum && L[L.length - 1].date === day, '오늘 강의가 lessons.js 맨 끝에 있지 않음 (새 강의는 끝에만 추가)');

// 1-2) 페이지가 받는 강의 파일(lessons-lite.js·lessons-body/)이 lessons.js와 같은지
{
  const { build } = await import('./build_lessons.mjs');
  const stale = Object.entries(build()).filter(([f, t]) => { try { return read(f).replace(/\r\n/g, '\n') !== t; } catch (e) { return true; } }).map(([f]) => f);
  ok(!stale.length, `강의 파일이 lessons.js와 다름(${stale.slice(0, 3).join(', ')}) — node .claude/scripts/build_lessons.mjs 실행`);
}

// 2) 팝업 뉴스
const pop = read('news-popup.js');
ok(pop.includes(`date: '${day}'`), 'news-popup.js 날짜가 오늘이 아님');
const items = (pop.match(/^\s*tag: '/gm) || []).length;
ok(items === 7, `팝업 뉴스가 7개가 아님: ${items}개`);
try { new Function(pop); } catch (e) { fails.push('news-popup.js 문법 오류: ' + e.message); }

// 3) 최신동향
const trends = read('부동산_최신동향_2026.html');
ok(trends.includes(`<span class="date-badge">${dotted} 기준</span>`), '최신동향 date-badge가 오늘이 아님');
ok(trends.includes(`id="${secId}"`), `최신동향 오늘 섹션(${secId}) 없음`);
ok(trends.includes(`href="#${secId}"`), `최신동향 바로가기에 ${secId} 없음`);
ok(trends.includes(`<span class="alert-chip">${dotted} 업데이트</span>`), '최신동향 alert-chip이 오늘이 아님');
ok((trends.match(new RegExp(`id="${secId}"`, 'g')) || []).length <= 1, `${secId} 섹션 중복`);
for (const m of trends.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  try { new Function(m[1]); } catch (e) { fails.push('최신동향 스크립트 문법 오류: ' + e.message); }
}

// 4) 홈·OG 이미지
const home = read('index.html');
ok(home.includes(`<span class="hd-date">${dotted} 기준</span>`), '홈 hd-date가 오늘이 아님');
ok(home.includes(`일일학습 ${maxNum}강</span>`), `홈 cert-tag가 ${maxNum}강이 아님`);
ok(read('og-image.svg').includes(`일일학습 ${maxNum}강`), `og-image가 ${maxNum}강이 아님`);

// 5) 기사 읽기 연습: 오늘 문제 1개가 맨 끝에
let AQ = [];
try { const w = {}; new Function('window', read('article-quiz.js'))(w); AQ = w.ARTICLE_QUIZ || []; }
catch (e) { fails.push('article-quiz.js 문법 오류: ' + e.message); }
const aq = AQ[AQ.length - 1] || {};
ok(aq.date === day, `기사 읽기 연습 맨 끝 문제가 오늘(${day})이 아님`);
ok(AQ.filter(x => x.date === day).length <= 1, '기사 읽기 연습 오늘 문제 중복');
ok(aq.quote && aq.src && aq.q && aq.e && Array.isArray(aq.o) && aq.o.length === 3 && aq.a >= 0 && aq.a < 3, '기사 읽기 연습 오늘 문제 형식 오류 (quote·src·q·o[3]·a·e)');
ok(!aq.lesson || nums.includes(Number(aq.lesson)), `기사 읽기 연습 lesson ${aq.lesson}강이 없음`);

// 6) 학습 로드맵: 212강부터 모든 강의가 층에 한 번씩 배치, "N개 강의" 숫자 일치
let CUR = [];
try { CUR = new Function(read('curriculum.js') + '\nreturn CURRICULUM;')(); }
catch (e) { fails.push('curriculum.js 문법 오류: ' + e.message); }
const refs = CUR.flatMap(f => f.refs || []);
for (const n of nums.filter(n => n >= 212)) {
  const c = refs.filter(r => r === String(n)).length;
  ok(c === 1, c ? `${n}강이 로드맵에 ${c}번 배치됨` : `${n}강이 로드맵(curriculum.js)에 배치되지 않음`);
}
for (const r of refs) ok(/^i\d+$/.test(r) ? L[+r.slice(1)] : nums.includes(Number(r)), `로드맵 refs '${r}'에 해당하는 강의가 없음`);
for (const f of ['index.html', '부동산_학습로드맵_2026.html'])
  ok(read(f).match(/\d+개 강의/g)?.every(s => s === refs.length + '개 강의'), `${f}의 "N개 강의"가 ${refs.length}이 아님 — node .claude/scripts/sync_roadmap_count.mjs 실행`);

// 7) 지난 강의 "이후 바뀜" 알림 형식
let LN = [];
try { const w = {}; new Function('window', read('lesson-notes.js'))(w); LN = w.LESSON_NOTES || []; }
catch (e) { fails.push('lesson-notes.js 문법 오류: ' + e.message); }
for (const n of LN) {
  ok(Array.isArray(n.lessons) && n.lessons.length && /^\d{4}-\d{2}-\d{2}$/.test(n.date || '') && n.text, `lesson-notes.js 형식 오류: ${JSON.stringify(n).slice(0, 80)}`);
  for (const r of n.lessons || []) ok(/^i\d+$/.test(r) ? L[+r.slice(1)] : nums.includes(Number(r)), `lesson-notes.js '${r}'에 해당하는 강의가 없음`);
  ok(!n.lesson || nums.includes(Number(n.lesson)), `lesson-notes.js lesson ${n.lesson}강이 없음`);
}

// 8) 흔한 사실 오류 방지
ok(!/파월 의장/.test(pop + trends.slice(0, 20000)), '연준 의장은 케빈 워시 — "파월 의장" 표기 금지');
{ // 오늘 새로 쓴 글(강의 2개·팝업·오늘 섹션·홈 앞부분)에서 실제로 바로잡았던 실수 다시 막기
  const si = trends.indexOf(`id="${secId}"`), se = trends.indexOf('<div class="sh"', si + 10);
  const fresh = [JSON.stringify(today), pop, si < 0 ? '' : trends.slice(si, se < 0 ? undefined : se), home.slice(0, 60000)].join('\n');
  for (const m of fresh.matchAll(/[^.。\n]{0,80}보증비율[^.。\n]{0,80}/g))
    ok(!/80%\s*→\s*70%/.test(m[0]) || /1주택/.test(m[0]), `전세대출 보증비율 80%→70%는 "1주택자"만 해당 — 1주택자 표기 필요: "${m[0].trim().slice(0, 60)}"`);
  const prev = String(Number(yyyy) - 1);
  for (const m of JSON.stringify(today).matchAll(/1년 전\(?\s*(\d{4})년/g))
    ok(m[1] === prev || !/^20\d\d$/.test(m[1]) || Number(m[1]) < Number(prev), `"1년 전" 연도 확인: ${m[0]} (올해 ${yyyy} → 1년 전은 ${prev})`);
  ok(!/토지거래허가[^.\n]{0,40}(12\.31|12월 31일)[^.\n]{0,10}만료/.test(fresh), '토허구역은 2027.6.30까지 연장 — "12.31 만료" 표기 금지');
}

if (fails.length) { console.error('검증 실패:\n - ' + fails.join('\n - ')); process.exit(1); }
console.log(`검증 통과: ${day} · 최신 ${maxNum}강 · 팝업 ${items}개 · ${secId}`);
