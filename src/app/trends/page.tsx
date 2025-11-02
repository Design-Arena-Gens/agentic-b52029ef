"use client"

import { useEffect, useMemo, useState } from 'react'
import { loadSettings } from '@/lib/storage'

type Trend = { id: string; title: string; source: string; url?: string; score?: number; fetchedAt: number }

export default function TrendsPage() {
  const settings = useMemo(loadSettings, [])
  const [loading, setLoading] = useState(false)
  const [trends, setTrends] = useState<Trend[]>([])
  const [region, setRegion] = useState(settings.region || 'US')
  const [lang, setLang] = useState(settings.language || 'en')

  async function fetchAll() {
    setLoading(true)
    try {
      const [reddit, youtube, google] = await Promise.all([
        fetch(`/api/trends/reddit?lang=${lang}`).then(r=>r.json()).catch(()=>({ items: [] })),
        fetch(`/api/trends/youtube?region=${region}&key=${settings.youtubeApiKey || ''}`).then(r=>r.json()).catch(()=>({ items: [] })),
        fetch(`/api/trends/google?region=${region}&lang=${lang}`).then(r=>r.json()).catch(()=>({ items: [] })),
      ])
      const items: Trend[] = []
      reddit.items?.slice(0,20).forEach((it:any)=>items.push({ id: it.id, title: it.title, source: 'Reddit', url: it.url, score: it.score, fetchedAt: Date.now() }))
      youtube.items?.slice(0,20).forEach((it:any)=>items.push({ id: it.id, title: it.title, source: 'YouTube', url: it.url, score: it.viewCount, fetchedAt: Date.now() }))
      google.items?.slice(0,20).forEach((it:any)=>items.push({ id: it.id, title: it.title, source: 'GoogleTrends', url: it.url, score: it.score, fetchedAt: Date.now() }))
      setTrends(items)
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ fetchAll() }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-semibold">Trending Discovery</h1>
        <div className="ml-auto flex gap-2">
          <select className="border rounded px-2 py-1 text-sm" value={lang} onChange={(e)=>setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="ur">Urdu</option>
          </select>
          <select className="border rounded px-2 py-1 text-sm" value={region} onChange={(e)=>setRegion(e.target.value)}>
            <option>US</option>
            <option>PK</option>
            <option>GB</option>
            <option>IN</option>
          </select>
          <button className="px-3 py-1 border rounded" onClick={fetchAll} disabled={loading}>{loading? 'Loading...' : 'Refresh'}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trends.map(t=> (
          <div key={t.id} className="p-4 border rounded-lg">
            <div className="text-sm text-gray-500">{t.source}</div>
            <div className="font-medium">{t.title}</div>
            <div className="text-xs text-gray-500">Score: {t.score ?? '-'} ? {new Date(t.fetchedAt).toLocaleTimeString()}</div>
            <div className="mt-2 flex gap-2">
              {t.url && <a className="text-sm text-blue-600" href={t.url} target="_blank">View</a>}
              <a className="text-sm" href={`/composer?seed=${encodeURIComponent(t.title)}&source=${encodeURIComponent(t.source)}`}>Send to Composer</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
