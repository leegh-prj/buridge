// 주간 점검 검증: node .claude/scripts/verify-weekly.mjs <YYYY-MM-DD>
// 손으로 고치는 페이지들의 스크립트 문법, 내용 확인일(page-checked.js), 이후 바뀜 알림 형식을 확인한다. 실패하면 exit 1.
import fs from 'node:fs';

const day = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) { console.error('사용법: node .claude/scripts/verify-weekly.mjs YYYY-MM-DD'); process.exit(1); }
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const read = f => fs.readFileSync(f, 'utf8');

let PC = {};
try { const w = {}; new Function('window', 'location', 'document', read('page-checked.js'))(w, { pathname: '/' }, { readyState: 'complete', querySelector: () => null }); PC = w.PAGE_CHECKED || {}; }
catch (e) { fails.push('page-checked.js 문법 오류: ' + e.message); }

const pages = [...new Set([...Object.keys(PC), '부동산_개념학습_2026.html', '부동산_시험_2026.html'])];
for (const f of pages) {
  if (!fs.existsSync(f)) { fails.push(`${f} 없음`); continue; }
  const t = read(f);
  for (const m of t.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    try { new Function(m[1]); } catch (e) { fails.push(`${f} 스크립트 문법 오류: ${e.message}`); }
  }
  if (PC[f]) {
    ok(t.includes('<script src="page-checked.js"></script>'), `${f}가 page-checked.js를 불러오지 않음`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(PC[f]) && PC[f] <= day, `${f} 내용 확인일 형식 오류 또는 미래 날짜: ${PC[f]}`);
  }
}

try { const w = {}; new Function('window', read('lesson-notes.js'))(w);
  for (const n of w.LESSON_NOTES || []) ok(Array.isArray(n.lessons) && /^\d{4}-\d{2}-\d{2}$/.test(n.date || '') && n.text, 'lesson-notes.js 형식 오류: ' + JSON.stringify(n).slice(0, 80));
} catch (e) { fails.push('lesson-notes.js 문법 오류: ' + e.message); }

ok(read('.claude/weekly-log.md').includes('## ' + day), `.claude/weekly-log.md에 ${day} 기록이 없음`);
ok(!/파월 의장/.test(pages.map(read).join('')), '연준 의장은 케빈 워시 — "파월 의장" 표기 금지');

if (fails.length) { console.error('주간 점검 검증 실패:\n - ' + fails.join('\n - ')); process.exit(1); }
const fresh = Object.values(PC).filter(d => d === day).length;
console.log(`주간 점검 검증 통과: ${day} · 오늘 확인한 페이지 ${fresh}/${Object.keys(PC).length}`);
