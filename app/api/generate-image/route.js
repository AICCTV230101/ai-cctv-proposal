// 표지/제안 이미지 생성 API
// - OPENAI_API_KEY 가 있으면 실제 이미지 생성,
// - 없으면 브랜드 컬러 그라데이션 플레이스홀더(SVG)를 돌려줘 화면이 비지 않게 합니다.
export const runtime = 'nodejs';

function placeholder(prompt) {
  const label = String(prompt || 'AI CCTV')
    .slice(0, 42)
    .replace(/[<>&]/g, '');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1024' height='576'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='#20141f'/><stop offset='1' stop-color='#E6007E'/>
    </linearGradient></defs>
    <rect width='1024' height='576' fill='url(#g)'/>
    <text x='50%' y='46%' fill='#ffffff' font-size='36' font-family='sans-serif' text-anchor='middle' font-weight='bold'>AI CCTV 제안서 표지</text>
    <text x='50%' y='57%' fill='#ffd1ea' font-size='19' font-family='sans-serif' text-anchor='middle'>${label}</text>
    <text x='50%' y='92%' fill='#ffffffaa' font-size='13' font-family='sans-serif' text-anchor='middle'>OPENAI_API_KEY 설정 시 실제 AI 이미지로 대체됩니다</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch (_) {}
  const prompt = body.prompt || 'AI CCTV 보안관제 제안서 표지 이미지, 텍스트 없음';

  const key = process.env.OPENAI_API_KEY;
  const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1';

  if (!key) {
    return Response.json({ image: placeholder(prompt), source: 'placeholder' });
  }

  try {
    const r = await fetch(`${base}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({ model, prompt, size: '1024x1024', n: 1 }),
    });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const j = await r.json();
    const d = j.data?.[0];
    const image = d?.b64_json ? 'data:image/png;base64,' + d.b64_json : d?.url;
    if (!image) throw new Error('no image in response');
    return Response.json({ image, source: 'ai' });
  } catch (err) {
    return Response.json({ image: placeholder(prompt), source: 'placeholder', error: String(err) });
  }
}
