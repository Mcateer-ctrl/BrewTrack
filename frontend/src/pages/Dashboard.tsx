import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { fetchBrews, Brew } from '../api'
import BrewCard from '../components/BrewCard'

export default function Dashboard() {
  const [brews, setBrews] = useState<Brew[]>([])
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBrews()
  }, [filterType, filterStatus, search])

  const loadBrews = async () => {
    setLoading(true)
    try {
      const data = await fetchBrews({
        type: filterType || undefined,
        status: filterStatus || undefined,
        search: search || undefined,
      })
      setBrews(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const activeBrews = brews.filter((b) => ['Fermenting', 'Conditioning'].includes(b.status))
  const dueBrews = brews.filter((b) => b.reminder_status === 'Due today' || b.reminder_status === 'Overdue')
  const completedBrews = brews.filter((b) => b.status === 'Completed')
  const otherBrews = brews.filter(
    (b) => !['Fermenting', 'Conditioning', 'Completed'].includes(b.status)
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <Link
          to="/brews/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Brew
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search brews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          <option value="">All Types</option>
          <option>Beer</option>
          <option>Cider</option>
          <option>Wine</option>
          <option>Other</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          <option value="">All Statuses</option>
          <option>Planned</option>
          <option>Fermenting</option>
          <option>Conditioning</option>
          <option>Bottled</option>
          <option>Completed</option>
          <option>Failed / Discarded</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : brews.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 mb-4">No brews yet. Start your first batch!</p>
          <Link
            to="/brews/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg"
          >
            <Plus className="h-4 w-4" /> Add Brew
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Due Reminders */}
          {dueBrews.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-orange-600 dark:text-orange-400 mb-3">
                ⏰ Due to Check ({dueBrews.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dueBrews.map((brew) => (
                  <BrewCard key={brew.id} brew={brew} />
                ))}
              </div>
            </section>
          )}

          {/* Active Brews */}
          {activeBrews.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                🔥 Active ({activeBrews.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeBrews.map((brew) => (
                  <BrewCard key={brew.id} brew={brew} />
                ))}
              </div>
            </section>
          )}

          {/* Other */}
          {otherBrews.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                📋 Other ({otherBrews.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {otherBrews.map((brew) => (
                  <BrewCard key={brew.id} brew={brew} />
                ))}
              </div>
            </section>
          )}

          {/* Completed */}
          {completedBrews.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                ✅ Completed ({completedBrews.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedBrews.map((brew) => (
                  <BrewCard key={brew.id} brew={brew} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
