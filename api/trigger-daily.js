// Vercel serverless function — 데일리 자동 업데이트 예비 시작 장치
// GitHub 예약(cron)은 몇 시간씩 늦어지거나 건너뛰는 날이 있어, Vercel 예약이 정해진 시각에 워크플로를 직접 실행한다.
// - Vercel cron이 vercel.json 일정대로 호출 (Authorization: Bearer CRON_SECRET)
// - 이미 그날 업데이트가 끝났으면 워크플로 안의 verify 단계가 알아서 건너뜀 — 여러 번 불려도 안전
// - 필요한 환경변수: CRON_SECRET, GH_DISPATCH_TOKEN (워크플로 실행 권한이 있는 GitHub 토큰)
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== 'Bearer ' + secret) {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) return res.status(500).json({ ok: false, error: 'GH_DISPATCH_TOKEN missing' });

  const r = await fetch('https://api.github.com/repos/leegh-prj/buridge/actions/workflows/daily-update.yml/dispatches', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'buridge-cron',
    },
    body: JSON.stringify({ ref: 'master' }),
    signal: AbortSignal.timeout(10000),
  });
  if (r.status === 204) return res.status(200).json({ ok: true, slot: req.query.slot || '' });
  return res.status(502).json({ ok: false, status: r.status, body: (await r.text()).slice(0, 300) });
};
