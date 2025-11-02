import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const lang = searchParams.get('lang') || 'en'
  try {
    const res = await fetch(`https://www.reddit.com/r/all/hot.json?limit=50&raw_json=1`, { headers: { 'Accept-Language': lang } })
    const data = await res.json()
    const items = (data.data.children || []).map((c: any) => ({
      id: c.data.id,
      title: c.data.title,
      url: `https://reddit.com${c.data.permalink}`,
      score: c.data.score,
    }))
    return NextResponse.json({ items })
  } catch (e: any) {
    return NextResponse.json({ error: e.message, items: [] }, { status: 200 })
  }
}
