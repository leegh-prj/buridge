// 로드맵 강의 수 맞추기 — curriculum.js의 refs 개수를 세어 홈·로드맵 페이지의 "N개 강의" 문구를 고친다.
// 사용: node .claude/scripts/sync_roadmap_count.mjs   (데일리 업데이트가 curriculum.js에 새 강의를 배치한 뒤 실행)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = f => readFileSync(join(ROOT, f), 'utf8');
const C = new Function(read('curriculum.js') + '\nreturn CURRICULUM;')();
const n = C.reduce((s, f) => s + (f.refs || []).length, 0);

for (const f of ['index.html', '부동산_학습로드맵_2026.html']) {
  const t = read(f), u = t.replace(/\d+개 강의/g, n + '개 강의');
  if (!/\d+개 강의/.test(t)) throw new Error(f + ': "N개 강의" 문구가 없습니다');
  if (u !== t) writeFileSync(join(ROOT, f), u);
}
console.log('로드맵 강의 수: ' + n + '개');
