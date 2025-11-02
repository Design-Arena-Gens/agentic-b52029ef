import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { openAiKey, model, prompt } = body as { openAiKey?: string; model?: string; prompt?: string }
  if (!openAiKey || !prompt) return NextResponse.json({ error: 'missing' }, { status: 400 })
  const usedModel = model || 'gpt-4o-mini'
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: usedModel,
        messages: [
          { role: 'system', content: 'You are an assistant that writes concise, high-quality social media posts with relevant hashtags.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 240,
      }),
    })
    if (!res.ok) {
      const t = await res.text()
      return NextResponse.json({ error: 'upstream', detail: t }, { status: 500 })
    }
    const data = await res.json()
    const text = data.choices?.[0]?.message?.content || ''
    return NextResponse.json({ text })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
