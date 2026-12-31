// 부릿지 사이트 검색 색인 만들기 — search-index.js를 새로 씁니다 (search.js가 읽음)
// 사용: node .claude/scripts/build_search_index.mjs
// 데일리 워크플로가 강의·최신동향을 바꾼 뒤 자동으로 실행합니다. 정책 모음·용어사전을 손으로 고친 뒤에도 실행하세요.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const uniq = a => [...new Set(a.filter(Boolean))];

// 소스 안의 배열 리터럴 `head ... ];`를 잘라 실행
function grabArray(src, head) {
  const i = src.indexOf(head);
  if (i < 0) throw new Error('찾을 수 없음: ' + head);
  const start = src.indexOf('[', i);
  let depth = 0, q = null, k = start;
  for (; k < src.length; k++) {
    const c = src[k];
    if (q) { if (c === '\\') k++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') q = c;
    else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) break;
  }
  return src.slice(start, k + 1);
}

const items = []; // [종류, 제목, 설명, 링크, 검색어]
const add = (type, title, sub, href, kw = '') => items.push([type, strip(title), cut(strip(sub), 110), href, strip(kw)]);

// 1) 페이지 — 이름·설명은 직접 적고, 소제목(h2·h3)은 자동으로 검색어에 넣음
const PAGES = [
  ['index.html', '홈', '오늘의 핵심 숫자와 모든 메뉴', '메인 첫화면'],
  ['부동산_일일학습_2026.html', '일일학습', '매일 2개씩 늘어나는 부동산 강의', '오늘의 강의 퀴즈'],
  ['부동산_학습로드맵_2026.html', '학습 로드맵', '15층 빌딩을 한 층씩 올라가며 배우는 순서', '커리큘럼 진도 층'],
  ['부동산_레벨테스트_2026.html', '레벨테스트', '15문제로 알아보는 나의 부동산 레벨', 'Lv 실력 진단 공유 카드'],
  ['부동산_시험_2026.html', '시험센터', '실력 점검 모의고사와 오답 복습', '문제 퀴즈 모의고사 오답'],
  ['부동산_개념학습_2026.html', '개념학습', '핵심개념·계산연습·비교분석·용어사전', 'LTV 계산기 DSR 계산기 Cap Rate 전월세 전환 비례율 용어'],
  ['부동산_심화학습_2026.html', '심화학습', '한 단계 깊이 들어가는 주제별 학습', '심화'],
  ['부동산_세금가이드_2026.html', '세금 가이드', '취득세·양도세·종부세·재산세 계산과 절세', '취득세 양도소득세 종합부동산세 재산세 장기보유특별공제 비과세 중과 계산기'],
  ['부동산_실전가이드_2026.html', '실전 가이드', '단지 분석·서류 읽기·계약·잔금·사례 판단·매도·갈아타기·새 아파트 입주·세입자 지키기·집주인', '내 상황 진단 무엇부터 공부 순서 전세 안전도 계산기 계약 날짜 계산기 잔금 일정표 가계약금 특약 확인설명서 잔금 소유권이전 전입신고 확정일자 대항력 우선변제권 계약갱신요구권 묵시적 갱신 임차권등기명령 지급명령 보증보험 전월세신고 실거래가 공시가격 임대소득세 간주임대료 입지 대지지분 등기부등본 갑구 을구 근저당 건축물대장 근린생활시설 위반건축물 토지이용계획 사전점검 하자 일시적 2주택 갈아타기 주택연금 상속 증여 오피스텔 생활숙박시설 지식산업센터 첫걸음'],
  ['부동산_기사읽기_2026.html', '기사 읽기 연습', '그날 기사 한 문장으로 푸는 하루 한 문제', '기사 읽는 법 뉴스 기준 시점 비교 잠정치 확정치 평균 중위 퍼센트 포인트 신고가'],
  ['부동산_오답노트_2026.html', '오답노트', '틀린 문제를 모아 간격을 두고 다시 풀기', '오답 복습 틀린 문제 다시 풀기 간격 복습 익힘 기록 옮기기 백업 내보내기 불러오기 기기 변경 휴대폰'],
  ['부동산_청약가이드_2026.html', '청약 완전 정복', '청약 가점·특별공급·분양가로 총액 읽기', '청약가점 특공 신혼부부 생애최초 일반공급 평당 분양가 자금 계획'],
  ['부동산_내집마련플래너_2026.html', '내집마련 플래너', '내 소득·자금으로 살 수 있는 집값 계산', '대출 한도 자금 계획 디딤돌 보금자리론 LTV DSR'],
  ['부동산_정책모음_2026.html', '정책 모음', '지금 시행 중이거나 논의 중인 부동산 정책 정리', '대책 규제 토지거래허가 주간 변동률 그래프 타임라인'],
  ['부동산_최신동향_2026.html', '최신 동향', '날짜별 부동산 뉴스와 읽는 법', '뉴스 이슈 오늘'],
  ['부동산_연말특집_2026.html', '[BuRIDGE] 2026 결산 및 2027 미리보기', '2026년 시장 원인 분석·거래량·자치구 지도·청약·역대 비교·일곱 가지 교훈, 작년 전망 성적표·공급의 시차, 2027년 기관 전망·시나리오·대출 계산 예시·지표 대시보드(PDF)', '연말 결산 2027 전망 새해 붉은 양 PDF 정리'],
  ['부동산_지난동향.html', '지난 동향 기록', '한 달보다 오래된 날짜별 이슈(쓴 날 기준)', '지난 뉴스 기록 과거 이슈'],
  ['부동산_백서_2026.html', '서울·경기 백서', '서울·경기 부동산 한눈에 보기', '백서 서울 경기 시장'],
  ['부동산_경제분석_2026.html', '거시경제 분석', '금리·가계부채·물가와 집값', '기준금리 가계부채 경제'],
  ['부동산_해외분석_2026.html', '해외 부동산 분석', '미국·일본·중국 등 해외 금리와 집값 비교', '미국 연준 금리 한미 금리차 해외'],
  ['부동산_글로벌지표.html', '글로벌 지표', '환율·유가·미국 국채 등 부동산에 닿는 지표', '환율 유가 국채 지표'],
  ['부동산_규제지도_2026.html', '규제지역 지도', '전국 규제지역·토지거래허가구역 지도', '투기과열지구 조정대상지역 토허구역 지도'],
  ['부동산_지도분석_2026.html', '지역별 지도 분석', '서울 구별 집값 방향과 지역 분석', '구별 지도 지역'],
];
for (const [f, name, desc, kw] of PAGES) {
  const src = read(f);
  const heads = uniq([...src.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].map(m => strip(m[1])).filter(t => t.length > 1 && t.length < 40 && !/\$\{/.test(t)));
  add('page', name, desc, f, kw + ' ' + heads.join(' '));
}

// 2) 강의 — lessons.js (번호가 없는 옛 강의는 i인덱스로 연결)
{
  const ctx = { window: {} };
  vm.runInNewContext(read('lessons.js') + ';this.__L = LESSONS;', ctx);
  ctx.__L.forEach((l, i) => {
    const ref = l.num ? String(l.num) : 'i' + i;
    const strong = uniq([...String(l.concept || '').matchAll(/<(?:strong|b)>([^<]{2,24})<\/(?:strong|b)>/g)].map(m => m[1])).slice(0, 14);
    const label = (l.num ? l.num + '강' : '기본 강의 ' + (i + 1)) + (l.catLabel ? ' · ' + l.catLabel : '');
    add('lesson', l.title, label + ' — ' + (l.sub || ''), '부동산_일일학습_2026.html?lesson=' + encodeURIComponent(ref), (l.catLabel || '') + ' ' + strong.join(' '));
  });
}

// 3) 용어사전 — 개념학습 GLOSS
{
  const G = vm.runInNewContext(grabArray(read('부동산_개념학습_2026.html'), 'var GLOSS='));
  for (const g of G) add('term', g.t, g.c + ' — ' + g.d, '부동산_개념학습_2026.html?term=' + encodeURIComponent(g.t), g.c + ' ' + (g.e || ''));
}

// 4) 정책 — 정책 모음 P
{
  const src = read('부동산_정책모음_2026.html');
  const ctx = { L: (label, ref) => ({ label, ref }) };
  const CATS = vm.runInNewContext(grabArray(src, 'const CATS ='), ctx);
  const ST = { on: '시행 중', soon: '시행 예정', bill: '국회 심의 중', talk: '논의 중', fake: '사실 아님' };
  const P = vm.runInNewContext(grabArray(src, 'const P ='), ctx);
  P.forEach((p, i) => {
    const cat = (CATS.find(c => c.id === p.cat) || {}).name || '';
    add('policy', p.title, cat + ' · ' + (ST[p.st] || '') + ' — ' + p.one, '부동산_정책모음_2026.html?p=' + i, cat + ' ' + p.who + ' ' + (p.pts || []).join(' '));
  });
}

// 5) 뉴스 — 최신동향 날짜별 카드 제목
{
  for (const [file, src] of [['부동산_최신동향_2026.html', read('부동산_최신동향_2026.html')], ['부동산_지난동향.html', fs.existsSync('부동산_지난동향.html') ? read('부동산_지난동향.html') : '']]) {
  const re = /<div class="sh" id="(sec-[^"]+)"[\s\S]*?<span class="sh-date">([^<]*)<\/span>|<div class="nc-cat[^"]*">([\s\S]*?)<\/div>\s*<div class="nc-ttl">([\s\S]*?)<\/div>\s*<div class="nc-body">([\s\S]*?)<\/div>/g;
  let sec = null, date = '', m;
  while ((m = re.exec(src))) {
    if (m[1]) { sec = /^sec-\d+$/.test(m[1]) ? m[1] : null; date = m[2].trim(); continue; } // sec-index(지수 요약표)는 건너뜀
    if (!sec) continue;
    const body = strip(m[5]).replace(/^[^:]{0,40}:\s*/, '');
    add('news', m[4], date + ' · ' + strip(m[3]) + ' — ' + body, file + '#' + sec, strip(m[3]));
  }
  }
}

const count = items.reduce((o, it) => ((o[it[0]] = (o[it[0]] || 0) + 1), o), {});
const out = '// 자동 생성 파일 — 직접 고치지 마세요. node .claude/scripts/build_search_index.mjs 로 다시 만듭니다.\n'
  + 'window.BURIDGE_SEARCH = ' + JSON.stringify({ n: count, items }) + ';\n';
fs.writeFileSync(path.join(ROOT, 'search-index.js'), out);
console.log('search-index.js', (out.length / 1024).toFixed(0) + 'KB', JSON.stringify(count));
