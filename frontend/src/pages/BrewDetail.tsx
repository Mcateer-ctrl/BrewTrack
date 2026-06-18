import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Pencil, Trash2, CheckCircle, Plus, ChevronLeft, ChevronRight, PoundSterling } from 'lucide-react'
import { fetchBrew, fetchReadings, deleteBrew, markBrewChecked, createReading, deleteReading, fetchExpenses, createExpense, deleteExpense, Brew, Reading, ExpenseItem } from '../api'

const PAGE_SIZE = 5

export default function BrewDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [brew, setBrew] = useState<Brew | null>(null)
  const [readings, setReadings] = useState<Reading[]>([])
  const [expenses, setExpenses] = useState<ExpenseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddReading, setShowAddReading] = useState(false)
  const [newGravity, setNewGravity] = useState('')
  const [newTemp, setNewTemp] = useState('')
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [newExpenseName, setNewExpenseName] = useState('')
  const [newExpensePrice, setNewExpensePrice] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    try {
      const [b, r, e] = await Promise.all([fetchBrew(Number(id)), fetchReadings(Number(id)), fetchExpenses(Number(id))])
      setBrew(b)
      setReadings(r)
      setExpenses(e)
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

  const handleAddExpense = async () => {
    if (!newExpenseName.trim() || !newExpensePrice) return
    await createExpense(Number(id), { name: newExpenseName.trim(), price: parseFloat(newExpensePrice) })
    setNewExpenseName('')
    setNewExpensePrice('')
    setShowAddExpense(false)
    loadData()
  }

  const handleDeleteExpense = async (expenseId: number) => {
    if (!confirm('Delete this expense?')) return
    await deleteExpense(expenseId)
    loadData()
  }

  if (loading || !brew) return <div className="text-center py-12 text-ash dark:text-ash-dark">Loading...</div>

  const chartData = [...readings].reverse().map((r) => ({
    time: new Date(r.timestamp).toLocaleDateString(),
    gravity: r.gravity,
    temperature: r.temperature,
  }))

  const totalPages = Math.max(1, Math.ceil(readings.length / PAGE_SIZE))
  const paginatedReadings = readings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const infoRow = (label: string, value: any) =>
    value != null && value !== '' ? (
      <div className="flex justify-between py-2 border-b border-mist dark:border-mist-dark">
        <span className="text-ash dark:text-ash-dark">{label}</span>
        <span className="font-medium text-charcoal dark:text-charcoal-dark">{value}</span>
      </div>
    ) : null

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-serif text-charcoal dark:text-charcoal-dark">{brew.name}</h1>
          <p className="text-ash dark:text-ash-dark">{brew.type} · {brew.status}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/brews/${brew.id}/edit`}
            className="flex items-center gap-1.5 px-3 py-2 bg-mist dark:bg-mist-dark text-ink dark:text-ink-dark rounded-lg hover:bg-mist dark:hover:bg-mist-dark text-sm"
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
      <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
        <h2 className="text-lg font-serif text-charcoal dark:text-charcoal-dark mb-4">Brew Details</h2>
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
          {infoRow('Total Expenses', brew.total_expenses != null ? `£${brew.total_expenses.toFixed(2)}` : null)}
          {infoRow('Per Litre Price', brew.per_liter_price != null ? `£${brew.per_liter_price.toFixed(2)}/L` : null)}
        </div>
        {brew.tasting_notes && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-ash dark:text-ash-dark mb-1">Tasting Notes</h3>
            <p className="text-ink dark:text-ink-dark">{brew.tasting_notes}</p>
          </div>
        )}
        {brew.general_notes && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-ash dark:text-ash-dark mb-1">General Notes</h3>
            <p className="text-ink dark:text-ink-dark">{brew.general_notes}</p>
          </div>
        )}
      </div>

      {/* Expenses */}
      <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-serif text-charcoal dark:text-charcoal-dark">
            <PoundSterling className="inline h-5 w-5 mr-1.5" />
            Expenses ({expenses.length})
          </h2>
          <button
            onClick={() => setShowAddExpense(!showAddExpense)}
            className="flex items-center gap-1.5 px-3 py-2 bg-brew-600 hover:bg-brew-700 text-white text-sm rounded-lg"
          >
            <Plus className="h-4 w-4" /> Add Expense
          </button>
        </div>

        {showAddExpense && (
          <div className="mb-4 p-4 bg-surf dark:bg-surf-dark rounded-lg flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Ingredient name"
              value={newExpenseName}
              onChange={(e) => setNewExpenseName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-mist dark:border-mist-dark bg-surf dark:bg-surf-dark text-ink dark:text-ink-dark"
            />
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Price (£)"
              value={newExpensePrice}
              onChange={(e) => setNewExpensePrice(e.target.value)}
              className="w-32 px-3 py-2 rounded-lg border border-mist dark:border-mist-dark bg-surf dark:bg-surf-dark text-ink dark:text-ink-dark"
            />
            <button
              onClick={handleAddExpense}
              disabled={!newExpenseName.trim() || !newExpensePrice}
              className="px-4 py-2 bg-brew-600 hover:bg-brew-700 text-white rounded-lg text-sm disabled:opacity-50"
            >
              Save
            </button>
          </div>
        )}

        {expenses.length === 0 ? (
          <p className="text-ash dark:text-ash-dark text-sm">No expenses yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-ash dark:text-ash-dark border-b border-mist dark:border-mist-dark">
                    <th className="pb-2 font-medium">Ingredient</th>
                    <th className="pb-2 font-medium text-right">Price</th>
                    <th className="pb-2 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((e) => (
                    <tr key={e.id} className="border-b border-mist dark:border-mist-dark">
                      <td className="py-2 text-ink dark:text-ink-dark">{e.name}</td>
                      <td className="py-2 text-right text-ink dark:text-ink-dark">£{e.price.toFixed(2)}</td>
                      <td className="py-2 text-right">
                        <button
                          onClick={() => handleDeleteExpense(e.id)}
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

            {/* Totals */}
            <div className="mt-4 pt-3 border-t border-mist dark:border-mist-dark flex flex-col sm:flex-row justify-between gap-2">
              {brew.total_expenses != null && (
                <p className="text-sm text-ash dark:text-ash-dark">
                  Total: <span className="font-semibold text-charcoal dark:text-charcoal-dark">£{brew.total_expenses.toFixed(2)}</span>
                </p>
              )}
              {brew.per_liter_price != null && (
                <p className="text-sm text-ash dark:text-ash-dark">
                  Per litre: <span className="font-semibold text-charcoal dark:text-charcoal-dark">£{brew.per_liter_price.toFixed(2)}/L</span>
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Charts */}
      {chartData.length > 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
            <h3 className="text-sm font-medium text-charcoal dark:text-charcoal-dark mb-4">Gravity Trend</h3>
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
          <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
            <h3 className="text-sm font-medium text-charcoal dark:text-charcoal-dark mb-4">Temperature Trend</h3>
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
      <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-serif text-charcoal dark:text-charcoal-dark">Readings ({readings.length})</h2>
          <button
            onClick={() => setShowAddReading(!showAddReading)}
            className="flex items-center gap-1.5 px-3 py-2 bg-brew-600 hover:bg-brew-700 text-white text-sm rounded-lg"
          >
            <Plus className="h-4 w-4" /> Add Reading
          </button>
        </div>

        {showAddReading && (
          <div className="mb-4 p-4 bg-surf dark:bg-surf-dark rounded-lg flex flex-col sm:flex-row gap-3">
            <input
              type="number"
              step="0.001"
              placeholder="Gravity (e.g. 1.045)"
              value={newGravity}
              onChange={(e) => setNewGravity(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-mist dark:border-mist-dark bg-surf dark:bg-surf-dark text-ink dark:text-ink-dark"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Temp (°C)"
              value={newTemp}
              onChange={(e) => setNewTemp(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-mist dark:border-mist-dark bg-surf dark:bg-surf-dark text-ink dark:text-ink-dark"
            />
            <button
              onClick={handleAddReading}
              className="px-4 py-2 bg-brew-600 hover:bg-brew-700 text-white rounded-lg text-sm"
            >
              Save
            </button>
          </div>
        )}

        {readings.length === 0 ? (
          <p className="text-ash dark:text-ash-dark text-sm">No readings yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-ash dark:text-ash-dark border-b border-mist dark:border-mist-dark">
                    <th className="pb-2 font-medium">Time</th>
                    <th className="pb-2 font-medium">Source</th>
                    <th className="pb-2 font-medium">Gravity</th>
                    <th className="pb-2 font-medium">Temp</th>
                    <th className="pb-2 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedReadings.map((r) => (
                    <tr key={r.id} className="border-b border-mist dark:border-mist-dark">
                      <td className="py-2 text-ink dark:text-ink-dark">
                        {new Date(r.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded text-xs ${r.source === 'ispindel' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' : 'bg-mist text-ink dark:bg-mist-dark dark:text-ink-dark'}`}>
                          {r.source}
                        </span>
                      </td>
                      <td className="py-2 text-ink dark:text-ink-dark">{r.gravity?.toFixed(3) || '—'}</td>
                      <td className="py-2 text-ink dark:text-ink-dark">{r.temperature ? `${r.temperature.toFixed(1)}°C` : '—'}</td>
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
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-mist dark:border-mist-dark">
              <p className="text-xs text-ash dark:text-ash-dark">
                Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, readings.length)} of {readings.length}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="p-1.5 rounded-md text-ash hover:bg-mist dark:text-ash-dark dark:hover:bg-mist-dark disabled:opacity-30 disabled:cursor-not-allowed"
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
                      <span key={`dots-${idx}`} className="w-8 h-8 flex items-center justify-center text-xs text-ash opacity-70">...</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setPage(p as number)}
                        className={`w-8 h-8 rounded-md text-xs font-medium ${
                          p === page
                            ? 'bg-brew-600 text-white'
                            : 'text-ash dark:text-ash-dark hover:bg-mist dark:hover:bg-mist-dark'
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
                  className="p-1.5 rounded-md text-ash hover:bg-mist dark:text-ash-dark dark:hover:bg-mist-dark disabled:opacity-30 disabled:cursor-not-allowed"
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

