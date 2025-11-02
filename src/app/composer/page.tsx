"use client"

import { Suspense, useMemo, useState } from 'react'
import { loadSettings, saveQueue, loadQueue, type QueueItem } from '@/lib/storage'
import { useSearchParams } from 'next/navigation'

async function generateText(openAiKey: string, model: string, prompt: string) {
  const res = await fetch('/api/ai/text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ openAiKey, model, prompt })
  })
  if (!res.ok) throw new Error('AI text error')
  const data = await res.json()
  return data.text as string
}

async function generateImage(openAiKey: string, prompt: string) {
  const res = await fetch('/api/ai/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ openAiKey, prompt })
  })
  if (!res.ok) throw new Error('AI image error')
  const data = await res.json()
  return data.imageDataUrl as string
}

function ComposerInner() {
  const params = useSearchParams()
  const seed = params.get('seed') || ''
  const source = params.get('source') || ''
  const settings = useMemo(loadSettings, [])

  const [tone, setTone] = useState<'funny'|'professional'|'informative'>('informative')
  const [platform, setPlatform] = useState<'facebook'|'instagram'|'x'|'youtube'|'pinterest'|'threads'|'mastodon'|'telegram'>('mastodon')
  const [topic, setTopic] = useState(seed)
  const [text, setText] = useState('')
  const [imagePrompt, setImagePrompt] = useState('')
  const [image, setImage] = useState<string>('')
  const [busy, setBusy] = useState(false)

  async function makeText() {
    if (!settings.openAiKey) return alert('Add OpenAI API key in Settings')
    setBusy(true)
    try {
      const prompt = `Write a ${tone} ${platform} post in ${settings.language || 'English'} about: ${topic}. Keep it concise and engaging. Add 5 relevant hashtags.`
      const out = await generateText(settings.openAiKey!, settings.openAiModel || 'gpt-4o-mini', prompt)
      setText(out)
    } finally { setBusy(false) }
  }

  async function makeImage() {
    if (!settings.openAiKey) return alert('Add OpenAI API key in Settings')
    setBusy(true)
    try {
      const p = imagePrompt || `An eye-catching social-media-friendly illustration about: ${topic}`
      const url = await generateImage(settings.openAiKey!, p)
      setImage(url)
    } finally { setBusy(false) }
  }

  function addToQueue() {
    if (!text) return alert('Generate text first')
    const q = loadQueue()
    const item: QueueItem = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      platformTargets: [platform],
      title: topic.slice(0, 60),
      trendSource: source,
      text,
      imageDataUrl: image,
      status: 'pending',
    }
    q.unshift(item)
    saveQueue(q)
    alert('Added to scheduler queue')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">AI Composer</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <label className="block">
            <div className="text-sm text-gray-600">Topic</div>
            <input className="mt-1 w-full border rounded px-3 py-2" value={topic} onChange={(e)=>setTopic(e.target.value)} />
          </label>
          <div className="flex gap-2">
            <select className="border rounded px-2 py-1" value={tone} onChange={(e)=>setTone(e.target.value as any)}>
              <option value="funny">Funny</option>
              <option value="professional">Professional</option>
              <option value="informative">Informative</option>
            </select>
            <select className="border rounded px-2 py-1" value={platform} onChange={(e)=>setPlatform(e.target.value as any)}>
              <option value="mastodon">Mastodon</option>
              <option value="telegram">Telegram</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="x">X (Twitter)</option>
              <option value="youtube">YouTube</option>
              <option value="pinterest">Pinterest</option>
              <option value="threads">Threads</option>
            </select>
            <button className="px-3 py-2 border rounded" onClick={makeText} disabled={busy}>Generate Text</button>
          </div>
          <textarea className="w-full border rounded px-3 py-2 h-48" value={text} onChange={(e)=>setText(e.target.value)} placeholder="Generated caption..." />
        </div>

        <div className="space-y-2">
          <label className="block">
            <div className="text-sm text-gray-600">Image Prompt</div>
            <input className="mt-1 w-full border rounded px-3 py-2" value={imagePrompt} onChange={(e)=>setImagePrompt(e.target.value)} placeholder="Prompt for image generation" />
          </label>
          <button className="px-3 py-2 border rounded w-full" onClick={makeImage} disabled={busy}>Generate Image</button>
          {image && <img src={image} className="rounded border" alt="generated" />}
          <button className="px-3 py-2 border rounded w-full" onClick={addToQueue}>Add to Scheduler</button>
        </div>
      </div>
    </div>
  )
}

export default function ComposerPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ComposerInner />
    </Suspense>
  )
}
