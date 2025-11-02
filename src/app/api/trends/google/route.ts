import { NextRequest, NextResponse } from 'next/server'

// Lightweight Google Daily Trends proxy using public endpoint
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const region = searchParams.get('region') || 'US'
  const lang = searchParams.get('lang') || 'en'
  try {
    const url = `https://trends.google.com/trends/api/dailytrends?hl=${lang}-${region}&tz=-120&geo=${region}`
    const res = await fetch(url, { headers: { 'accept': '*/*' } })
    const text = await res.text()
    const jsonText = text.replace(/^\)]}'\n/, '')
    const data = JSON.parse(jsonText)
    const days = data.default?.trendingSearchesDays || []
    const items = days.flatMap((d: any) => (d.trendingSearches || []).map((t: any) => ({
      id: t.title?.query,
      title: t.title?.query,
      url: t.shareUrl,
      score: t.formattedTraffic,
    })))
    return NextResponse.json({ items })
  } catch (e: any) {
    return NextResponse.json({ error: e.message, items: [] }, { status: 200 })
  }
}
