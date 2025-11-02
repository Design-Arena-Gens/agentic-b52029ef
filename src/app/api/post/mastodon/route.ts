import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { instanceUrl, token, text, upload, imageDataUrl, mediaIds } = body as any
  if (!instanceUrl || !token) return NextResponse.json({ error: 'missing' }, { status: 400 })
  try {
    if (upload && imageDataUrl) {
      const b64 = imageDataUrl.split(',')[1]
      const bin = Buffer.from(b64, 'base64')
      const form = new FormData()
      form.append('file', new Blob([bin], { type: 'image/png' }), 'image.png')
      const res = await fetch(`${instanceUrl.replace(/\/$/, '')}/api/v2/media`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: form as any,
      })
      if (!res.ok) return NextResponse.json({ error: 'media upload failed', detail: await res.text() }, { status: 500 })
      const data = await res.json()
      return NextResponse.json({ id: data.id })
    }

    const res = await fetch(`${instanceUrl.replace(/\/$/, '')}/api/v1/statuses`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: text, media_ids: mediaIds || [] })
    })
    const out = await res.json()
    return NextResponse.json(out)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
