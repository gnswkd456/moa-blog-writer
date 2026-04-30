export async function POST(request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: 'API 키가 서버에 설정되지 않았습니다. .env.local 파일을 확인하세요.' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { keyword, title, category, style, customTone, length, includeCase, includeCTA, includeStats } = body;

    if (!keyword) {
      return Response.json({ error: '키워드를 입력해주세요.' }, { status: 400 });
    }

    const systemPrompt = buildSystemPrompt({ category, style, customTone, length, includeCase, includeCTA, includeStats });
    
    const userMessage = title
      ? `메인 키워드: "${keyword}"\n제목: "${title}"\n\n위 키워드와 제목으로 네이버 블로그 글을 작성해주세요.`
      : `메인 키워드: "${keyword}"\n\n위 키워드로 네이버 블로그 글을 작성해주세요. 제목도 추천해주세요.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 16000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    const data = await response.json();

    if (data.error) {
      return Response.json({ error: data.error.message }, { status: 500 });
    }

    const text = data.content
      .filter(item => item.type === 'text')
      .map(item => item.text)
      .join('\n');

    return Response.json({ text, usage: data.usage });

  } catch (err) {
    return Response.json({ error: '서버 오류: ' + err.message }, { status: 500 });
  }
}

function buildSystemPrompt({ category, style, customTone, length, includeCase, includeCTA, includeStats }) {
  const lengthMap = { short: 5000, medium: 15000, long: 25000, ultra: 35000 };
  const charCount = lengthMap[length] || 25000;

  let tone = '';
  if (style === 'moa') {
    tone = '전문적이고 데이터 기반의 톤으로 작성하세요. 브랜드명 "모아파트너"를 자연스럽게 녹여주세요. 신뢰감 있고 권위 있는 어조를 사용합니다.';
  } else if (style === 'story') {
    tone = '따뜻하고 공감하는 톤으로 작성하세요. 브랜드명 "상생하는 금융이야기"에 맞게 독자의 고민에 공감하며 해결책을 제시합니다. 감성적 스토리텔링을 활용합니다.';
  } else {
    tone = customTone || '자연스럽고 전문적인 톤으로 작성하세요.';
  }

  return `당신은 네이버 블로그 SEO 전문 작가입니다. 한국의 의원/병원 원장님들을 대상으로 금융 상품(대출) 관련 블로그 글을 작성합니다.

## 작성 규칙

1. **분량**: 최소 ${charCount.toLocaleString()}자 이상 작성하세요. 충분히 길고 상세하게 작성합니다.
2. **톤**: ${tone}
3. **카테고리**: ${category}
4. **SEO 최적화**: 
   - 메인 키워드를 제목, 소제목, 본문에 자연스럽게 반복 배치
   - 연관 키워드(LSI)를 본문 곳곳에 삽입
   - 소제목(##)을 활용해 구조화
   - 첫 문단에 핵심 키워드 포함
5. **구조**:
   - 감성적 도입부 (독자의 고민/상황 공감)
   - 핵심 정보 전달 (상품 설명, 조건, 혜택)
   ${includeCase ? '- 실제 사례/시나리오 (가상의 원장님 사례)' : ''}
   ${includeStats ? '- 데이터/통계 인용 (신뢰도 강화)' : ''}
   - 자주 묻는 질문 (Q&A 형식)
   ${includeCTA ? '- CTA (전화: 0506-335-1643, 카카오톡: moa_partner)' : ''}
   - 마무리 (따뜻한 마무리 멘트)
6. **금지사항**:
   - 허위/과장 광고 표현 금지
   - "확정", "보장" 같은 단정적 표현 금지
   - 금리는 "~부터" 형태로 표기
7. **네이버 블로그 특화**:
   - 문단 사이 충분한 줄바꿈
   - 이모지 적절히 활용
   - 구어체와 문어체 적절히 혼합
   - 독자에게 말을 거는 듯한 어투

글 시작 전에 먼저 [추천 제목 3개]와 [추천 키워드 태그 10개]를 제시하고, 그 다음 본문을 작성하세요.`;
}
