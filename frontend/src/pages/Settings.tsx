import { useState } from 'react'
import { testNotification, exportJson } from '../api'
import { Bell, Download, Send } from 'lucide-react'

export default function Settings() {
  const [testResult, setTestResult] = useState<string | null>(null)
  const [testing, setTesting] = useState(false)

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const result = await testNotification()
      setTestResult(JSON.stringify(result, null, 2))
    } catch (err: any) {
      setTestResult(`Error: ${err.message}`)
    } finally {
      setTesting(false)
    }
  }

  const handleExport = async () => {
    try {
      const data = await exportJson()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `brewtrack-export-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-serif text-charcoal dark:text-charcoal-dark">Settings</h1>

      {/* Notifications */}
      <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="h-5 w-5 text-brew-600" />
          <h2 className="text-lg font-serif text-charcoal dark:text-charcoal-dark">Notifications</h2>
        </div>
        <p className="text-sm text-ash dark:text-ash-dark mb-4">
          Configure Discord and Telegram webhooks via environment variables in your <code className="bg-surf dark:bg-surf-dark px-1 rounded">.env</code> file.
        </p>
        <div className="text-sm text-ink dark:text-ink-dark space-y-1 mb-4">
          <p><strong>DISCORD_WEBHOOK_URL</strong>: Your Discord webhook URL</p>
          <p><strong>TELEGRAM_BOT_TOKEN</strong>: Your Telegram bot token</p>
          <p><strong>TELEGRAM_CHAT_ID</strong>: Your Telegram chat ID</p>
          <p><strong>NOTIFICATIONS_ENABLED</strong>: true/false</p>
        </div>
        <button
          onClick={handleTest}
          disabled={testing}
          className="flex items-center gap-2 px-4 py-2 bg-brew-600 hover:bg-brew-700 text-white rounded-lg text-sm disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {testing ? 'Sending...' : 'Test Notification'}
        </button>
        {testResult && (
          <pre className="mt-4 p-3 bg-surf dark:bg-surf-dark rounded-lg text-xs text-ink dark:text-ink-dark overflow-x-auto">
            {testResult}
          </pre>
        )}
      </div>

      {/* Export */}
      <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
        <div className="flex items-center gap-2 mb-4">
          <Download className="h-5 w-5 text-brew-600" />
          <h2 className="text-lg font-serif text-charcoal dark:text-charcoal-dark">Export Data</h2>
        </div>
        <p className="text-sm text-ash dark:text-ash-dark mb-4">
          Download all brews, readings, and device data as a JSON file.
        </p>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-brew-600 hover:bg-brew-700 text-white rounded-lg text-sm"
        >
          <Download className="h-4 w-4" />
          Export JSON
        </button>
      </div>
    </div>
  )
}
