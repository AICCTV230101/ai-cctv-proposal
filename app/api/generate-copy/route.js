// 제안 문구 생성 API
// - OPENAI_API_KEY 가 있으면 실제 생성형 AI로 문구를 만들고,
// - 없으면 입력값 기반 템플릿 문구로 안전하게 대체합니다.
export const runtime = 'nodejs';

const SYSTEM_PROMPT = `당신은 LG유플러스 AI CCTV 영업 제안서의 문구를 쓰는 전문 카피라이터입니다.
입력으로 받은 고객/현장 정보를 바탕으로 한국어 제안 문구를 만들고, 반드시 아래 키를 가진 JSON만 출력하세요.
- sub: 표지에 들어갈 한 줄 서브카피
- asis: 제안 배경·도입 필요성 (사회/산업 트렌드 → 현재 한계, 2~3문장)
- tobe: 제안 목표 (사전예방 + 사고 시 즉시대응, 2~3문장)
- effect: 기대효과 3~4개. 각 항목 앞에 "· "를 붙이고 줄바꿈(\\n)으로 구분한 하나의 문자열.
과장 없이 전문적이고 신뢰감 있는 톤으로. JSON 외 다른 텍스트는 절대 출력하지 마세요.`;

// 키가 없거나 호출 실패 시 사용할 안전한 템플릿 문구
function fallbackCopy(b) {
  const site = (b && b.siteType) || '고객';
  const ai = (b && Array.isArray(b.ai) ? b.ai : []).join(', ');
  return {
    sub: `${site} 현장의 위험을 사고 전에 미리 감지하고, 발생 시 즉시 대응하는 지능형 안전관제를 제안합니다.`,
    asis: `${site} 현장의 안전·보안 사고가 지속 발생하며 사전 대응의 필요성이 커지고 있습니다. 그러나 현재는 관제 인력에 의존한 사후 수동 모니터링에 머물러, 사고를 사전에 차단하거나 즉시 대응하기 어렵습니다.`,
    tobe: `${ai ? ai + ' 등 ' : ''}AI 영상분석으로 위험 징후를 사고 전에 조기 감지해 사전 예방하고, 사고 발생 시 즉시 알림으로 초동 대응하여 사후 대응 중심에서 사전 예방 중심의 지능형 안전관제 체계로 전환합니다.`,
    effect: [
      '· 사고 사전 예방으로 중대재해 리스크 저감',
      '· 24시간 무인 상시 감시로 관제 운영 효율 향상',
      '· 초동 대응 시간 단축으로 인명·자산 피해 최소화',
    ].join('\n'),
  };
}

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch (_) {}

  const key = process.env.OPENAI_API_KEY;
  const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.OPENAI_TEXT_MODEL || 'gpt-4o-mini';

  // 키 없음 → 템플릿으로 즉시 응답 (배포 직후에도 동작)
  if (!key) {
    return Response.json({ copy: fallbackCopy(body), source: 'template' });
  }

  try {
    const r = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: JSON.stringify(body) },
        ],
      }),
    });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const j = await r.json();
    const txt = j.choices?.[0]?.message?.content || '{}';
    let copy;
    try { copy = JSON.parse(txt); } catch (_) { copy = fallbackCopy(body); }
    return Response.json({ copy, source: 'ai' });
  } catch (err) {
    // 실패해도 화면이 멈추지 않도록 템플릿으로 폴백
    return Response.json({ copy: fallbackCopy(body), source: 'template', error: String(err) });
  }
}
