import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { botToken, chatId, text, imageDataUrl } = body as any
  if (!botToken || !chatId || !text) return NextResponse.json({ error: 'missing' }, { status: 400 })
  try {
    if (imageDataUrl) {
      const b64 = imageDataUrl.split(',')[1]
      const bin = Buffer.from(b64, 'base64')
      const form = new FormData()
      form.append('chat_id', chatId)
      form.append('caption', text)
      form.append('photo', new Blob([bin], { type: 'image/png' }), 'image.png')
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, { method: 'POST', body: form as any })
      const out = await res.json()
      return NextResponse.json(out)
    }
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text })
    })
    const out = await res.json()
    return NextResponse.json(out)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
