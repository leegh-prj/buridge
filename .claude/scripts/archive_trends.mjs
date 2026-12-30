// 최신동향 페이지를 가볍게 — 최근 KEEP_DAYS일 날짜 섹션만 남기고, 그보다 오래된 섹션(날짜 없는 옛 블록 포함)은 지난 동향 페이지로 옮긴다.
//   node .claude/scripts/archive_trends.mjs YYYY-MM-DD   (데일리 워크플로가 커밋 전에 실행 — 여러 번 실행해도 결과 같음)
// - 지난 동향 페이지는 섹션을 날짜 최신순으로 쌓고(날짜 없는 옛 블록은 맨 아래), 바로가기를 다시 만든다.
// - 최신동향 바로가기에서 옮긴 섹션 링크를 지우고, 옛 주소(#sec-…)로 들어오면 페이지 스크립트가 지난 동향으로 넘겨 준다.
import fs from 'node:fs';

const MAIN = '부동산_최신동향_2026.html', ARCH = '부동산_지난동향.html', KEEP_DAYS = 30;
const day = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) { console.error('사용법: node .claude/scripts/archive_trends.mjs YYYY-MM-DD'); process.exit(1); }
const cutoff = new Date(new Date(day + 'T00:00:00Z').getTime() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);

const raw = fs.readFileSync(MAIN, 'utf8'), NL = raw.includes('\r\n') ? '\r\n' : '\n';
let main = raw.replace(/\r\n/g, '\n');

// 섹션 영역: 주간 지수(sec-index) 블록 다음 첫 섹션부터 맨 아래 데이터 출처(src-note) 앞까지
const idx = main.indexOf('<div class="sh" id="sec-index"');
const shRe = /\n  <div class="sh"[^>]*>/g;
const heads = [];
for (let m; (m = shRe.exec(main));) if (m.index > idx) heads.push(m.index + 1);
const firstOther = heads.find(p => !main.startsWith('  <div class="sh" id="sec-index"', p));
const end = main.lastIndexOf('\n  <div class="src-note">');
if (idx < 0 || firstOther === undefined || end < firstOther) { console.error('최신동향 구조를 찾지 못함'); process.exit(1); }
// 섹션 바로 위의 주석·빈 줄까지 블록에 포함 (s는 항상 줄의 첫 글자, floor 아래로는 안 감)
const backTo = (text, p, floor) => {
  let s = p;
  while (s > floor) {
    const prevStart = text.lastIndexOf('\n', s - 2) + 1;
    if (prevStart <= floor || prevStart >= s) return s;
    if (!/^\s*(<!--.*-->)?\s*$/.test(text.slice(prevStart, s - 1))) return s;
    s = prevStart;
  }
  return s;
};
const backToComments = p => backTo(main, p, idx);
const starts = heads.filter(p => p >= firstOther && p < end).map(backToComments);
const regionStart = starts[0];
const blocks = starts.map((s, i) => main.slice(s, i + 1 < starts.length ? starts[i + 1] : end).replace(/\s+$/, '') + '\n');
const info = b => {
  const sh = b.match(/<div class="sh"[^>]*>[\s\S]*?<\/div>/)[0];
  const id = (sh.match(/id="(sec-\d+)"/) || [])[1] || '';
  const d = (sh.match(/sh-date">\s*(\d{4})\.(\d{2})\.(\d{2})/) || []).slice(1).join('-');
  const label = ((sh.match(/sh-label">([\s\S]*?)<\/span>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
  return { id, d, label, b };
};
const all = blocks.map(info);
const keep = all.filter(x => x.d && x.d >= cutoff), move = all.filter(x => !(x.d && x.d >= cutoff));

// 지난 동향 페이지: 기존 블록 + 새로 옮길 블록, 같은 id·같은 내용은 한 번만
const A0 = '<!-- ARCHIVE:START -->', A1 = '<!-- ARCHIVE:END -->';
let arch = fs.existsSync(ARCH) ? fs.readFileSync(ARCH, 'utf8').replace(/\r\n/g, '\n') : null;
const old = arch ? arch.slice(arch.indexOf(A0) + A0.length, arch.indexOf(A1)) : '';
const oldBlocks = [];
{ const r = /\n  <div class="sh"[^>]*>/g, ps = []; for (let m; (m = r.exec(old));) ps.push(m.index + 1);
  const st = ps.map(p => backTo(old, p, 0));
  st.forEach((s, i) => oldBlocks.push(info(old.slice(s, i + 1 < st.length ? st[i + 1] : old.length).replace(/\s+$/, '') + '\n')));
}
const seen = new Set(), merged = [];
for (const x of [...move, ...oldBlocks]) { const k = x.id || x.b; if (seen.has(k)) continue; seen.add(k); merged.push(x); }
merged.sort((a, b) => (b.d || '0') < (a.d || '0') ? -1 : (b.d || '0') > (a.d || '0') ? 1 : 0);

if (!move.length && arch) { console.log(`옮길 섹션 없음 · 최신동향 ${keep.length}개 유지 (기준 ${cutoff} 이후)`); process.exit(0); }

// 최신동향 다시 쓰기: 남길 블록만, 바로가기에서 옮긴 링크 삭제
main = main.slice(0, regionStart) + keep.map(x => x.b).join('\n') + main.slice(end);
const moved = new Set(merged.filter(x => x.id).map(x => x.id));
main = main.replace(/\n\s*<a href="#(sec-\d+)">[^<]*<\/a>/g, (s, id) => moved.has(id) && !keep.some(k => k.id === id) ? '' : s);
if (!main.includes('data-archive-redirect')) {
  main = main.replace('<script src="font-size.js"></script>', '<script data-archive-redirect>/* 옛 날짜 주소(#sec-…)가 이 페이지에 없으면 지난 동향으로 */(function(){var h=location.hash;if(/^#sec-\\d+$/.test(h))document.addEventListener("DOMContentLoaded",function(){if(!document.getElementById(h.slice(1)))location.replace("' + ARCH + '"+h);});})();</script>\n<script src="font-size.js"></script>');
}
const hint = '<p class="arch-hint" style="font-size:.8rem;color:var(--ink3);margin:-4px 0 24px;">한 달보다 오래된 이슈는 <a href="' + ARCH + '" style="color:var(--blue,#1A4A9A);">지난 동향</a>에서 볼 수 있습니다.</p>';
if (!main.includes('class="arch-hint"')) main = main.replace('\n  <div class="src-note">', '\n  ' + hint + '\n\n  <div class="src-note">');
fs.writeFileSync(MAIN, main.replace(/\n/g, NL));

// 지난 동향 페이지 쓰기 (없으면 최신동향의 머리말·스타일로 새로 만듦)
if (!arch) {
  const head = main.slice(0, main.indexOf('</head>'))
    .replace(/<script data-archive-redirect>[\s\S]*?<\/script>\n/, '')
    .replace(/<title>[\s\S]*?<\/title>/, '<title>지난 동향 기록 — 부릿지</title>')
    .replace(/(<meta name="description" content=")[^"]*/, '$1부릿지 최신동향의 한 달보다 오래된 날짜별 이슈 기록(작성 당시 기준).')
    .replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://buridge.vercel.app/' + ARCH + '">');
  arch = head + '</head>\n<body>\n<div class="main" id="mainTop" style="padding-top:20px;">\n' +
    '  <p style="margin:0 0 6px;font-size:.85rem;"><a href="' + MAIN + '" style="color:var(--blue,#1A4A9A);text-decoration:none;">← 최신 동향으로</a></p>\n' +
    '  <h1 style="font-size:1.4rem;margin:0 0 6px;color:var(--ink);">지난 동향 기록</h1>\n' +
    '  <p style="font-size:.85rem;color:var(--ink3);margin:0 0 16px;line-height:1.6;">한 달보다 오래된 날짜별 이슈입니다. <b>쓴 날 기준의 숫자와 규칙</b>이라 지금과 다를 수 있습니다. 지금 기준은 <a href="부동산_정책모음_2026.html" style="color:var(--blue,#1A4A9A);">정책 모음</a>과 <a href="' + MAIN + '" style="color:var(--blue,#1A4A9A);">최신 동향</a>을 보세요.</p>\n' +
    '  <nav class="sec-nav" id="secNav"></nav>\n' + A0 + '\n' + A1 + '\n</div>\n' +
    '<script>\n(function(){var t=localStorage.getItem("buridge-theme");if(t)document.documentElement.setAttribute("data-theme",t);})();\n' +
    '/* 모든 이슈를 접어 두고, 바로가기·주소(#sec-…)로 고른 것만 펼침 */\n(function(){\n  var shs=[].slice.call(document.querySelectorAll(".main .sh"));\n  shs.forEach(function(sh){var body=document.createElement("div");body.className="sh-body";var n=sh.nextElementSibling;while(n&&!n.classList.contains("sh")&&n.tagName!=="SCRIPT"){var x=n.nextElementSibling;body.appendChild(n);n=x;}sh.after(body);var b=document.createElement("button");b.type="button";b.className="sh-toggle";sh.appendChild(b);var set=function(o){body.hidden=!o;sh.classList.toggle("is-collapsed",!o);b.textContent=o?"접기 ▴":"펼치기 ▾";b.setAttribute("aria-expanded",o);};set(false);b.addEventListener("click",function(){set(body.hidden);});sh._open=function(){set(true);};});\n' +
    '  function go(h){var el=document.querySelector(h);if(!el)return;if(el._open)el._open();el.scrollIntoView({block:"start"});}\n  var sel=document.getElementById("archSel");if(sel)sel.addEventListener("change",function(){if(sel.value){go(sel.value);history.replaceState(null,"",sel.value);sel.value="";}});\n  if(location.hash)setTimeout(function(){go(location.hash);},0);\n})();\n</script>\n' +
    '<script src="report.js" defer></script>\n<script src="pwa.js" defer></script>\n</body>\n</html>\n';
}
const nav = '<nav class="sec-nav" id="secNav"><span class="sec-nav-label">날짜로 가기</span><select id="archSel" aria-label="날짜로 가기"><option value="">이슈 ' + merged.filter(x => x.id).length + '개 ▾</option>' +
  merged.filter(x => x.id).map(x => '<option value="#' + x.id + '">' + x.d.slice(5).replace('-', '.').replace(/^0/, '').replace('.0', '.') + ' · ' + x.label.replace(/^\d+월 \d+일(\([^)]*\))?\s*[—-]?\s*/, '').slice(0, 40).replace(/"/g, '&quot;') + '</option>').join('') + '</select></nav>';
arch = arch.replace(/<nav class="sec-nav" id="secNav">[\s\S]*?<\/nav>/, nav);
arch = arch.slice(0, arch.indexOf(A0) + A0.length) + '\n' + merged.map(x => x.b).join('\n') + arch.slice(arch.indexOf(A1));
fs.writeFileSync(ARCH, arch.replace(/\n/g, NL));
console.log(`최신동향 ${keep.length}개 섹션 유지(${cutoff} 이후) · 지난 동향으로 ${move.length}개 옮김 · 지난 동향 전체 ${merged.length}개`);
