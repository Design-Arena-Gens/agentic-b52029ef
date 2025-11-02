import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { openAiKey, prompt } = body as { openAiKey?: string; prompt?: string }
  if (!openAiKey || !prompt) return NextResponse.json({ error: 'missing' }, { status: 400 })
  try {
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openAiKey}` },
      body: JSON.stringify({ model: 'gpt-image-1', prompt, size: '1024x1024' })
    })
    if (!res.ok) {
      const t = await res.text();
      return NextResponse.json({ error: 'upstream', detail: t }, { status: 500 })
    }
    const data = await res.json()
    const b64 = data.data?.[0]?.b64_json
    const imageDataUrl = `data:image/png;base64,${b64}`
    return NextResponse.json({ imageDataUrl })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
