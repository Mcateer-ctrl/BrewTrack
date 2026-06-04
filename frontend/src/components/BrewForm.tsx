import { useState, useEffect, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Brew } from '../api'

interface BrewFormProps {
  initialData?: Partial<Brew>
  onSubmit: (data: Partial<Brew>) => Promise<void>
  submitLabel: string
}

export default function BrewForm({ initialData, onSubmit, submitLabel }: BrewFormProps) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: initialData?.name || '',
    type: initialData?.type || 'Cider',
    status: initialData?.status || 'Planned',
    start_date: initialData?.start_date ? initialData.start_date.slice(0, 10) : '',
    expected_fermentation_days_min: initialData?.expected_fermentation_days_min || '',
    expected_fermentation_days_max: initialData?.expected_fermentation_days_max || '',
    starting_gravity: initialData?.starting_gravity || '',
    final_gravity: initialData?.final_gravity || '',
    target_abv: initialData?.target_abv || '',
    yeast_used: initialData?.yeast_used || '',
    yeast_nutrients_used: initialData?.yeast_nutrients_used || '',
    base_liquid_used: initialData?.base_liquid_used || '',
    amount_of_liquid: initialData?.amount_of_liquid || '',
    amount_unit: initialData?.amount_unit || 'Litres',
    fermentation_temperature: initialData?.fermentation_temperature || '',
    batch_number: initialData?.batch_number || '',
    bottling_date: initialData?.bottling_date ? initialData.bottling_date.slice(0, 10) : '',
    rating: initialData?.rating || '',
    tasting_notes: initialData?.tasting_notes || '',
    general_notes: initialData?.general_notes || '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data: any = { ...form }
      // Convert numeric fields
      if (data.starting_gravity) data.starting_gravity = parseFloat(data.starting_gravity)
      else delete data.starting_gravity
      if (data.final_gravity) data.final_gravity = parseFloat(data.final_gravity)
      else delete data.final_gravity
      if (data.target_abv) data.target_abv = parseFloat(data.target_abv)
      else delete data.target_abv
      if (data.amount_of_liquid) data.amount_of_liquid = parseFloat(data.amount_of_liquid)
      else delete data.amount_of_liquid
      if (data.fermentation_temperature) data.fermentation_temperature = parseFloat(data.fermentation_temperature)
      else delete data.fermentation_temperature
      if (data.expected_fermentation_days_min) data.expected_fermentation_days_min = parseInt(data.expected_fermentation_days_min)
      else delete data.expected_fermentation_days_min
      if (data.expected_fermentation_days_max) data.expected_fermentation_days_max = parseInt(data.expected_fermentation_days_max)
      else delete data.expected_fermentation_days_max
      if (data.rating) data.rating = parseInt(data.rating)
      else delete data.rating

      // Convert date fields
      if (data.start_date) data.start_date = new Date(data.start_date).toISOString()
      else delete data.start_date
      if (data.bottling_date) data.bottling_date = new Date(data.bottling_date).toISOString()
      else delete data.bottling_date

      // Remove empty strings
      Object.keys(data).forEach((key) => {
        if (data[key] === '') delete data[key]
      })

      await onSubmit(data)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent'
  const labelClass = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Brew Name *</label>
          <input name="name" value={form.name} onChange={handleChange} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Type *</label>
          <select name="type" value={form.type} onChange={handleChange} className={inputClass}>
            <option>Beer</option>
            <option>Cider</option>
            <option>Wine</option>
            <option>Other</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
            <option>Planned</option>
            <option>Fermenting</option>
            <option>Conditioning</option>
            <option>Bottled</option>
            <option>Completed</option>
            <option>Failed / Discarded</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Start Date</label>
          <input type="date" name="start_date" value={form.start_date} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Min Fermentation Days</label>
          <input type="number" name="expected_fermentation_days_min" value={form.expected_fermentation_days_min} onChange={handleChange} min="1" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Max Fermentation Days</label>
          <input type="number" name="expected_fermentation_days_max" value={form.expected_fermentation_days_max} onChange={handleChange} min="1" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Starting Gravity (OG)</label>
          <input type="number" step="0.001" name="starting_gravity" value={form.starting_gravity} onChange={handleChange} min="0.990" max="1.200" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Final Gravity (FG)</label>
          <input type="number" step="0.001" name="final_gravity" value={form.final_gravity} onChange={handleChange} min="0.990" max="1.200" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Yeast Used</label>
          <input name="yeast_used" value={form.yeast_used} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Yeast Nutrients</label>
          <input name="yeast_nutrients_used" value={form.yeast_nutrients_used} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Base Liquid</label>
          <input name="base_liquid_used" value={form.base_liquid_used} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Amount</label>
          <div className="flex gap-2">
            <input type="number" step="0.1" name="amount_of_liquid" value={form.amount_of_liquid} onChange={handleChange} min="0" className={inputClass} />
            <select name="amount_unit" value={form.amount_unit} onChange={handleChange} className={inputClass + ' w-28'}>
              <option>Litres</option>
              <option>Gallons</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass}>Fermentation Temperature (°C)</label>
          <input type="number" step="0.1" name="fermentation_temperature" value={form.fermentation_temperature} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Batch Number</label>
          <input name="batch_number" value={form.batch_number} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Bottling Date</label>
          <input type="date" name="bottling_date" value={form.bottling_date} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Rating (1-5)</label>
          <input type="number" name="rating" value={form.rating} onChange={handleChange} min="1" max="5" className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Tasting Notes</label>
        <textarea name="tasting_notes" value={form.tasting_notes} onChange={handleChange} rows={3} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>General Notes</label>
        <textarea name="general_notes" value={form.general_notes} onChange={handleChange} rows={3} className={inputClass} />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg disabled:opacity-50 transition-colors"
        >
          {loading ? 'Saving...' : submitLabel}
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-6 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
