// Vercel serverless function — "틀린 곳 알려주기" 신고 받기
// - 페이지의 report.js가 POST {page, where, quote, msg, hp}로 보냄 → GitHub 이슈(라벨 '신고')로 저장
// - 데일리 업데이트의 사실 확인 단계와 주간 점검이 열린 신고를 읽고 확인되면 고친 뒤 이슈를 닫음
// - 저장소가 공개라 신고 내용도 공개됨 → 화면에서 개인정보를 쓰지 말라고 안내
// - 필요한 환경변수: GH_DISPATCH_TOKEN (이슈 쓰기 권한이 있는 GitHub 토큰)
const recent = new Map(); // 같은 서버 인스턴스 안에서 IP별 간단한 횟수 제한
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (b.hp) return res.status(200).json({ ok: true }); // 자동 입력(스팸)은 조용히 무시
  const clip = (s, n) => String(s || '').replace(/[\u0000-\u0008\u000B-\u001F]/g, '').trim().slice(0, n);
  const page = clip(b.page, 120), where = clip(b.where, 120), quote = clip(b.quote, 400), msg = clip(b.msg, 1000);
  if (msg.length < 4) return res.status(400).json({ ok: false, error: '내용을 조금 더 적어 주세요' });
  if (!/^[\w가-힣._\-\/ ]*$/.test(page)) return res.status(400).json({ ok: false });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
  const now = Date.now(), hits = (recent.get(ip) || []).filter(t => now - t < 3600e3);
  if (hits.length >= 5) return res.status(429).json({ ok: false, error: '잠시 뒤에 다시 보내 주세요' });
  recent.set(ip, hits.concat(now));
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) return res.status(500).json({ ok: false, error: 'server' });
  const esc = s => s.replace(/@/g, '@​').replace(/</g, '&lt;'); // 멘션·HTML 막기
  const body = [
    `**페이지:** ${esc(page) || '-'}`,
    `**위치:** ${esc(where) || '-'}`,
    quote ? `**해당 문장:**\n> ${esc(quote).replace(/\n/g, '\n> ')}` : '',
    `**신고 내용:**\n${esc(msg)}`,
    '', '_사이트의 "틀린 곳 알려주기"로 들어온 신고입니다. 데일리 사실 확인·주간 점검이 확인 후 처리합니다._',
  ].filter(Boolean).join('\n\n');
  const r = await fetch('https://api.github.com/repos/leegh-prj/buridge/issues', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'buridge-report' },
    body: JSON.stringify({ title: '[신고] ' + (where || page || '사이트') .slice(0, 60), body, labels: ['신고'] }),
    signal: AbortSignal.timeout(10000),
  });
  if (r.status === 201) return res.status(200).json({ ok: true });
  return res.status(502).json({ ok: false, error: 'save', status: r.status });
};
