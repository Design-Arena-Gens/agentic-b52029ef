"use client"

import { useEffect, useState } from 'react'
import { loadSettings, saveSettings, type Settings } from '@/lib/storage'

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({ openAiModel: 'gpt-4o-mini' })
  useEffect(() => setSettings({ openAiModel: 'gpt-4o-mini', ...loadSettings() }), [])

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    const next = { ...settings, [key]: value }
    setSettings(next)
    saveSettings(next)
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 border rounded-lg">
          <h2 className="font-medium mb-2">OpenAI</h2>
          <div className="space-y-2 text-sm">
            <label className="block">
              <div className="text-gray-600">API Key</div>
              <input className="mt-1 w-full border rounded px-3 py-2" type="password" placeholder="sk-..."
                value={settings.openAiKey || ''} onChange={(e)=>update('openAiKey', e.target.value)} />
            </label>
            <label className="block">
              <div className="text-gray-600">Model</div>
              <input className="mt-1 w-full border rounded px-3 py-2" placeholder="gpt-4o-mini"
                value={settings.openAiModel || ''} onChange={(e)=>update('openAiModel', e.target.value)} />
            </label>
          </div>
        </div>

        <div className="p-4 border rounded-lg">
          <h2 className="font-medium mb-2">YouTube Data API</h2>
          <div className="space-y-2 text-sm">
            <label className="block">
              <div className="text-gray-600">API Key</div>
              <input className="mt-1 w-full border rounded px-3 py-2" placeholder="AIza..."
                value={settings.youtubeApiKey || ''} onChange={(e)=>update('youtubeApiKey', e.target.value)} />
            </label>
          </div>
        </div>

        <div className="p-4 border rounded-lg">
          <h2 className="font-medium mb-2">Mastodon</h2>
          <div className="space-y-2 text-sm">
            <label className="block">
              <div className="text-gray-600">Instance URL</div>
              <input className="mt-1 w-full border rounded px-3 py-2" placeholder="https://mastodon.social"
                value={settings.mastodon?.instanceUrl || ''} onChange={(e)=>update('mastodon', { ...(settings.mastodon||{ accessToken:'', instanceUrl:'' }), instanceUrl: e.target.value })} />
            </label>
            <label className="block">
              <div className="text-gray-600">Access Token</div>
              <input className="mt-1 w-full border rounded px-3 py-2" type="password" placeholder="token"
                value={settings.mastodon?.accessToken || ''} onChange={(e)=>update('mastodon', { ...(settings.mastodon||{ accessToken:'', instanceUrl:'' }), accessToken: e.target.value })} />
            </label>
          </div>
        </div>

        <div className="p-4 border rounded-lg">
          <h2 className="font-medium mb-2">Telegram</h2>
          <div className="space-y-2 text-sm">
            <label className="block">
              <div className="text-gray-600">Bot Token</div>
              <input className="mt-1 w-full border rounded px-3 py-2" placeholder="12345:ABC..."
                value={settings.telegram?.botToken || ''} onChange={(e)=>update('telegram', { ...(settings.telegram||{ botToken:'', chatId:'' }), botToken: e.target.value })} />
            </label>
            <label className="block">
              <div className="text-gray-600">Chat ID</div>
              <input className="mt-1 w-full border rounded px-3 py-2" placeholder="@channel or numeric id"
                value={settings.telegram?.chatId || ''} onChange={(e)=>update('telegram', { ...(settings.telegram||{ botToken:'', chatId:'' }), chatId: e.target.value })} />
            </label>
          </div>
        </div>

        <div className="p-4 border rounded-lg">
          <h2 className="font-medium mb-2">Defaults</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <label className="block">
              <div className="text-gray-600">Language</div>
              <select className="mt-1 w-full border rounded px-3 py-2" value={settings.language || 'en'} onChange={(e)=>update('language', e.target.value)}>
                <option value="en">English</option>
                <option value="ur">Urdu</option>
              </select>
            </label>
            <label className="block">
              <div className="text-gray-600">Region</div>
              <select className="mt-1 w-full border rounded px-3 py-2" value={settings.region || 'US'} onChange={(e)=>update('region', e.target.value)}>
                <option>US</option>
                <option>PK</option>
                <option>GB</option>
                <option>IN</option>
              </select>
            </label>
          </div>
        </div>
      </section>
    </div>
  )
}
