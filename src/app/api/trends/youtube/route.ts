import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const region = searchParams.get('region') || 'US'
  const key = searchParams.get('key') || ''
  if (!key) return NextResponse.json({ items: [] })
  try {
    const url = `https://youtube.googleapis.com/youtube/v3/videos?chart=mostPopular&maxResults=25&regionCode=${region}&key=${key}`
    const res = await fetch(url)
    const data = await res.json()
    const items = (data.items || []).map((v: any) => ({
      id: v.id,
      title: v.snippet?.title,
      url: `https://www.youtube.com/watch?v=${v.id}`,
      viewCount: Number(v.statistics?.viewCount || 0),
    }))
    return NextResponse.json({ items })
  } catch (e: any) {
    return NextResponse.json({ error: e.message, items: [] }, { status: 200 })
  }
}
