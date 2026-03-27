import { GoogleGenAI } from '@google/genai/node'
import { NextResponse } from 'next/server'

const MODEL = 'gemini-2.5-flash-lite'
const MAX_INPUT_CHARS = 200_000

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'GEMINI_API_KEY가 설정되지 않았습니다. .env.local에 키를 추가한 뒤 서버를 다시 시작하세요.',
      },
      { status: 503 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: '잘못된 요청 형식입니다.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: '요청 본문이 올바르지 않습니다.' }, { status: 400 })
  }

  const { title, content } = body as { title?: unknown; content?: unknown }
  const titleStr = typeof title === 'string' ? title.trim() : ''
  const contentStr = typeof content === 'string' ? content.trim() : ''

  if (!titleStr && !contentStr) {
    return NextResponse.json(
      { error: '요약할 제목 또는 본문이 없습니다.' },
      { status: 400 }
    )
  }

  const combined = titleStr ? `${titleStr}\n\n${contentStr}` : contentStr
  if (combined.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      { error: '메모 내용이 너무 길어 요약할 수 없습니다.' },
      { status: 400 }
    )
  }

  const ai = new GoogleGenAI({ apiKey })

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `다음은 사용자가 작성한 메모입니다. 아래 내용을 바탕으로 요약해 주세요.\n\n---\n${combined}`,
      config: {
        systemInstruction:
          '당신은 메모를 한국어로 간결하게 요약하는 비서입니다. 3~5문장으로 핵심만 전달하고, 마크다운 기호 없이 일반 문장으로 작성합니다.',
        temperature: 0.3,
        maxOutputTokens: 512,
      },
    })

    const summary = response.text?.trim()
    if (!summary) {
      return NextResponse.json(
        { error: '모델이 요약 텍스트를 반환하지 않았습니다.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ summary })
  } catch (err) {
    console.error(
      '[memo/summarize]',
      err instanceof Error ? err.message : 'unknown error'
    )
    return NextResponse.json(
      { error: '요약을 생성하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' },
      { status: 502 }
    )
  }
}
