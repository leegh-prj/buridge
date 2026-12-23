// 강의 데이터 나누기 — lessons.js(원본, 데일리 업데이트가 고치는 파일)에서 페이지가 실제로 받는 파일을 만든다.
// - lessons-lite.js: 제목·분류·날짜·퀴즈 등 가벼운 정보 전체 + 본문을 필요할 때 받는 LessonBody 도우미
// - lessons-body/{k}.json: 강의 본문(개념·설명·공식·예시·팁·체크리스트)을 배열 순서대로 20개씩
// 사용: node .claude/scripts/build_lessons.mjs   (lessons.js를 고친 뒤 실행. verify.mjs가 맞춰졌는지 확인)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const BODY = ['concept', 'text', 'formula', 'example', 'tip', 'checklist'];
export const N = 20;

export function build() {
  const L = new Function(readFileSync(join(ROOT, 'lessons.js'), 'utf8') + '\nreturn LESSONS;')();
  const files = {}, hashes = [];
  for (let k = 0; k * N < L.length; k++) {
    const body = JSON.stringify(L.slice(k * N, k * N + N).map(l => Object.fromEntries(BODY.filter(f => l[f] !== undefined).map(f => [f, l[f]]))));
    files['lessons-body/' + k + '.json'] = body;
    hashes.push(createHash('sha1').update(body).digest('hex').slice(0, 8));
  }
  const lite = L.map(l => Object.assign(Object.fromEntries(Object.entries(l).filter(([f]) => !BODY.includes(f))), { _b: 1 }));
  files['lessons-lite.js'] = `// 자동 생성 파일 — 고치지 마세요. 원본은 lessons.js, 생성: node .claude/scripts/build_lessons.mjs
// 강의 목록(제목·분류·날짜·퀴즈)만 담고, 본문은 LessonBody.load(i)로 lessons-body/에서 20개씩 받아 LESSONS[i]에 채운다.
const LESSONS = ${JSON.stringify(lite)};
window.LessonBody = (function () {
  var N = ${N}, H = ${JSON.stringify(hashes)}, P = {};
  function has(i) { return !!LESSONS[i] && !LESSONS[i]._b; }
  function chunk(k) {
    return P[k] || (P[k] = fetch('lessons-body/' + k + '.json?v=' + H[k]).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (a) { a.forEach(function (b, j) { var l = LESSONS[k * N + j]; if (l) { Object.assign(l, b); delete l._b; } }); })
      .catch(function (e) { delete P[k]; throw e; }));
  }
  return {
    has: has,
    load: function (i) { return has(i) ? Promise.resolve() : chunk(Math.floor(i / N)); },
    loadAll: function () { var a = []; for (var k = 0; k < H.length; k++) a.push(chunk(k)); return Promise.all(a); }
  };
})();
`;
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = build();
  mkdirSync(join(ROOT, 'lessons-body'), { recursive: true });
  for (const f of readdirSync(join(ROOT, 'lessons-body'))) if (!files['lessons-body/' + f]) unlinkSync(join(ROOT, 'lessons-body', f));
  let changed = 0;
  for (const [f, t] of Object.entries(files)) {
    const p = join(ROOT, f);
    if (!existsSync(p) || readFileSync(p, 'utf8') !== t) { writeFileSync(p, t); changed++; }
  }
  console.log(`lessons-lite.js ${Math.round(Buffer.byteLength(files['lessons-lite.js']) / 1024)}KB · 본문 ${Object.keys(files).length - 1}묶음 · 바뀐 파일 ${changed}개`);
}
