"use client"

import { useEffect, useMemo, useState } from 'react'
import { loadQueue, saveQueue, loadSettings, type QueueItem } from '@/lib/storage'

async function postMastodon(instanceUrl: string, token: string, text: string, imageDataUrl?: string) {
  if (!imageDataUrl) {
    const res = await fetch('/api/post/mastodon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instanceUrl, token, text })})
    if (!res.ok) throw new Error('mastodon error')
    return await res.json()
  }
  // upload media then post
  const resMedia = await fetch('/api/post/mastodon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instanceUrl, token, upload: true, imageDataUrl }) })
  if (!resMedia.ok) throw new Error('mastodon media error')
  const media = await resMedia.json()
  const res = await fetch('/api/post/mastodon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instanceUrl, token, text, mediaIds: [media.id] }) })
  if (!res.ok) throw new Error('mastodon post error')
  return await res.json()
}

async function postTelegram(botToken: string, chatId: string, text: string, imageDataUrl?: string) {
  const res = await fetch('/api/post/telegram', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ botToken, chatId, text, imageDataUrl }) })
  if (!res.ok) throw new Error('telegram error')
  return await res.json()
}

export default function SchedulerPage() {
  const settings = useMemo(loadSettings, [])
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [running, setRunning] = useState(false)

  useEffect(()=> setQueue(loadQueue()), [])

  useEffect(()=>{
    const id = setInterval(async ()=>{
      if (running) {
        const q = [...(loadQueue())]
        const next = q.find(x=> x.status==='pending' && x.scheduledAt && x.scheduledAt <= Date.now())
        if (next) {
          try {
            if (next.platformTargets.includes('mastodon') && settings.mastodon?.instanceUrl && settings.mastodon.accessToken) {
              const res = await postMastodon(settings.mastodon.instanceUrl, settings.mastodon.accessToken, next.text, next.imageDataUrl)
              next.status = 'posted'; next.result = res
            } else if (next.platformTargets.includes('telegram') && settings.telegram?.botToken && settings.telegram.chatId) {
              const res = await postTelegram(settings.telegram.botToken, settings.telegram.chatId, next.text, next.imageDataUrl)
              next.status = 'posted'; next.result = res
            } else {
              next.status = 'failed'; next.result = { error: 'No connector configured' }
            }
          } catch (e:any) {
            next.status = 'failed'; next.result = { error: e.message }
          }
          saveQueue(q)
          setQueue(q)
        }
      }
    }, 3000)
    return ()=> clearInterval(id)
  }, [running, settings])

  function scheduleNow(id: string, delayMinutes: number) {
    const q = [...queue]
    const item = q.find(x=>x.id===id)
    if (!item) return
    item.scheduledAt = Date.now() + delayMinutes*60*1000
    saveQueue(q); setQueue(q)
  }

  function remove(id: string) {
    const q = queue.filter(x=>x.id!==id)
    saveQueue(q); setQueue(q)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-semibold">Scheduler</h1>
        <div className="ml-auto flex items-center gap-2">
          <label className="text-sm flex items-center gap-2"><input type="checkbox" checked={running} onChange={(e)=>setRunning(e.target.checked)} /> Auto-Post</label>
        </div>
      </div>

      <div className="space-y-3">
        {queue.length===0 && <div className="text-sm text-gray-500">Queue is empty. Add items from Composer.</div>}
        {queue.map(item=> (
          <div key={item.id} className="p-4 border rounded-lg">
            <div className="text-sm text-gray-500">{item.trendSource || 'Custom'} ? {new Date(item.createdAt).toLocaleString()}</div>
            <div className="font-medium">{item.title}</div>
            <div className="text-sm whitespace-pre-wrap">{item.text}</div>
            {item.imageDataUrl && <img src={item.imageDataUrl} className="mt-2 max-h-64 rounded border" />}
            <div className="mt-2 flex flex-wrap gap-2 items-center">
              <span className="text-xs px-2 py-1 bg-gray-100 rounded">{item.platformTargets.join(', ')}</span>
              <span className="text-xs px-2 py-1 rounded border {item.status==='posted'?'border-green-300 text-green-700':'border-gray-300 text-gray-700'}">{item.status}</span>
              <button className="px-2 py-1 border rounded text-sm" onClick={()=>scheduleNow(item.id, 0)}>Post Now</button>
              <button className="px-2 py-1 border rounded text-sm" onClick={()=>scheduleNow(item.id, 5)}>Schedule +5m</button>
              <button className="px-2 py-1 border rounded text-sm" onClick={()=>remove(item.id)}>Remove</button>
            </div>
            {item.result && <pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-x-auto">{JSON.stringify(item.result, null, 2)}</pre>}
          </div>
        ))}
      </div>
    </div>
  )
}
