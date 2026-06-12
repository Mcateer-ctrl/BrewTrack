import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Pencil, Trash2, CheckCircle, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { fetchBrew, fetchReadings, deleteBrew, markBrewChecked, createReading, deleteReading, Brew, Reading } from '../api'

const PAGE_SIZE = 5

export default function BrewDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [brew, setBrew] = useState<Brew | null>(null)
  const [readings, setReadings] = useState<Reading[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddReading, setShowAddReading] = useState(false)
  const [newGravity, setNewGravity] = useState('')
  const [newTemp, setNewTemp] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    try {
      const [b, r] = await Promise.all([fetchBrew(Number(id)), fetchReadings(Number(id))])
      setBrew(b)
      setReadings(r)
      setPage(1)
    } catch {
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this brew?')) return
    await deleteBrew(Number(id))
    navigate('/')
  }

  const handleMarkChecked = async () => {
    const updated = await markBrewChecked(Number(id))
    setBrew(updated)
  }

  const handleAddReading = async () => {
    const data: any = { source: 'manual' }
    if (newGravity) data.gravity = parseFloat(newGravity)
    if (newTemp) data.temperature = parseFloat(newTemp)
    await createReading(Number(id), data)
    setNewGravity('')
    setNewTemp('')
    setShowAddReading(false)
    loadData()
  }

  const handleDeleteReading = async (readingId: number) => {
    if (!confirm('Delete this reading?')) return
    await deleteReading(readingId)
    loadData()
  }

  if (loading || !brew) return <div className="text-center py-12 text-gray-500">Loading...</div>

  const chartData = [...readings].reverse().map((r) => ({
    time: new Date(r.timestamp).toLocaleDateString(),
    gravity: r.gravity,
    temperature: r.temperature,
  }))

  const totalPages = Math.max(1, Math.ceil(readings.length / PAGE_SIZE))
  const paginatedReadings = readings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const infoRow = (label: string, value: any) =>
    value != null && value !== '' ? (
      <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
        <span className="text-gray-500 dark:text-gray-400">{label}</span>
        <span className="font-medium text-gray-900 dark:text-white">{value}</span>
      </div>
    ) : null

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{brew.name}</h1>
          <p className="text-gray-500 dark:text-gray-400">{brew.type} · {brew.status}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/brews/${brew.id}/edit`}
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 text-sm"
          >
            <Pencil className="h-4 w-4" /> Edit
          </Link>
          <button
            onClick={handleMarkChecked}
            className="flex items-center gap-1.5 px-3 py-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 text-sm"
          >
            <CheckCircle className="h-4 w-4" /> Mark Checked
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-3 py-2 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 text-sm"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </div>

      {/* Brew Details */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Brew Details</h2>
        <div className="space-y-0">
          {infoRow('Status', brew.status)}
          {infoRow('Start Date', brew.start_date ? new Date(brew.start_date).toLocaleDateString() : null)}
          {infoRow('Days Fermenting', brew.days_fermenting)}
          {infoRow('Expected Check', brew.expected_check_date ? new Date(brew.expected_check_date).toLocaleDateString() : null)}
          {infoRow('Reminder', brew.reminder_status)}
          {infoRow('Starting Gravity', brew.starting_gravity?.toFixed(3))}
          {infoRow('Final Gravity', brew.final_gravity?.toFixed(3))}
          {infoRow('Calculated ABV', brew.calculated_abv ? `${brew.calculated_abv.toFixed(1)}%` : null)}
          {infoRow('Current ABV', brew.current_abv ? `~${brew.current_abv.toFixed(1)}%` : null)}
          {infoRow('Latest Gravity', brew.latest_gravity?.toFixed(3))}
          {infoRow('Latest Temperature', brew.latest_temperature ? `${brew.latest_temperature.toFixed(1)}°C` : null)}
          {infoRow('Yeast', brew.yeast_used)}
          {infoRow('Yeast Nutrients', brew.yeast_nutrients_used)}
          {infoRow('Base Liquid', brew.base_liquid_used)}
          {infoRow('Amount', brew.amount_of_liquid ? `${brew.amount_of_liquid} ${brew.amount_unit}` : null)}
          {infoRow('Fermentation Temp', brew.fermentation_temperature ? `${brew.fermentation_temperature}°C` : null)}
          {infoRow('Batch Number', brew.batch_number)}
          {infoRow('Bottling Date', brew.bottling_date ? new Date(brew.bottling_date).toLocaleDateString() : null)}
          {infoRow('Rating', brew.rating ? '⭐'.repeat(brew.rating) : null)}
          {infoRow('iSpindel Linked', brew.ispindel_linked ? 'Yes' : null)}
        </div>
        {brew.tasting_notes && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Tasting Notes</h3>
            <p className="text-gray-900 dark:text-white">{brew.tasting_notes}</p>
          </div>
        )}
        {brew.general_notes && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">General Notes</h3>
            <p className="text-gray-900 dark:text-white">{brew.general_notes}</p>
          </div>
        )}
      </div>

      {/* Charts */}
      {chartData.length > 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Gravity Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" fontSize={12} />
                <YAxis domain={['auto', 'auto']} fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="gravity" stroke="#d97706" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Temperature Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" fontSize={12} />
                <YAxis domain={['auto', 'auto']} fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="temperature" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Readings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Readings ({readings.length})</h2>
          <button
            onClick={() => setShowAddReading(!showAddReading)}
            className="flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm rounded-lg"
          >
            <Plus className="h-4 w-4" /> Add Reading
          </button>
        </div>

        {showAddReading && (
          <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg flex flex-col sm:flex-row gap-3">
            <input
              type="number"
              step="0.001"
              placeholder="Gravity (e.g. 1.045)"
              value={newGravity}
              onChange={(e) => setNewGravity(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Temp (°C)"
              value={newTemp}
              onChange={(e) => setNewTemp(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <button
              onClick={handleAddReading}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm"
            >
              Save
            </button>
          </div>
        )}

        {readings.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm">No readings yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                    <th className="pb-2 font-medium">Time</th>
                    <th className="pb-2 font-medium">Source</th>
                    <th className="pb-2 font-medium">Gravity</th>
                    <th className="pb-2 font-medium">Temp</th>
                    <th className="pb-2 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedReadings.map((r) => (
                    <tr key={r.id} className="border-b border-gray-100 dark:border-gray-700">
                      <td className="py-2 text-gray-900 dark:text-white">
                        {new Date(r.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded text-xs ${r.source === 'ispindel' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}>
                          {r.source}
                        </span>
                      </td>
                      <td className="py-2 text-gray-900 dark:text-white">{r.gravity?.toFixed(3) || '—'}</td>
                      <td className="py-2 text-gray-900 dark:text-white">{r.temperature ? `${r.temperature.toFixed(1)}°C` : '—'}</td>
                      <td className="py-2">
                        <button
                          onClick={() => handleDeleteReading(r.id)}
                          className="text-red-500 hover:text-red-700 text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, readings.length)} of {readings.length}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {(() => {
                  const pages: (number | string)[] = []
                  const delta = 1
                  pages.push(1)
                  if (page - delta > 2) pages.push('...')
                  for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) pages.push(i)
                  if (page + delta < totalPages - 1) pages.push('...')
                  if (totalPages > 1) pages.push(totalPages)
                  return pages.map((p, idx) =>
                    p === '...' ? (
                      <span key={`dots-${idx}`} className="w-8 h-8 flex items-center justify-center text-xs text-gray-400">...</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setPage(p as number)}
                        className={`w-8 h-8 rounded-md text-xs font-medium ${
                          p === page
                            ? 'bg-amber-600 text-white'
                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )
                })()}
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

