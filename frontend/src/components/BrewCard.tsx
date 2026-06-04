import { Link } from 'react-router-dom'
import { Brew } from '../api'
import { Droplets, Thermometer, Clock, Wifi } from 'lucide-react'

interface BrewCardProps {
  brew: Brew
}

const statusColors: Record<string, string> = {
  Planned: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  Fermenting: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  Conditioning: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  Bottled: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  'Failed / Discarded': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
}

const reminderColors: Record<string, string> = {
  'Not due': 'text-gray-500',
  'Due today': 'text-orange-600 dark:text-orange-400',
  Overdue: 'text-red-600 dark:text-red-400',
  Checked: 'text-green-600 dark:text-green-400',
}

const typeEmoji: Record<string, string> = {
  Beer: '🍺',
  Cider: '🍎',
  Wine: '🍷',
  Other: '🧪',
}

export default function BrewCard({ brew }: BrewCardProps) {
  return (
    <Link
      to={`/brews/${brew.id}`}
      className="block bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
            {typeEmoji[brew.type] || '🧪'} {brew.name}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{brew.type}</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[brew.status] || statusColors.Planned}`}>
          {brew.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        {brew.start_date && (
          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
            <Clock className="h-3.5 w-3.5" />
            <span>{brew.days_fermenting != null ? `${brew.days_fermenting}d` : '—'}</span>
          </div>
        )}

        {brew.latest_gravity != null && (
          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
            <Droplets className="h-3.5 w-3.5" />
            <span>{brew.latest_gravity.toFixed(3)}</span>
          </div>
        )}

        {brew.latest_temperature != null && (
          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
            <Thermometer className="h-3.5 w-3.5" />
            <span>{brew.latest_temperature.toFixed(1)}°C</span>
          </div>
        )}

        {brew.calculated_abv != null && (
          <div className="text-gray-600 dark:text-gray-400">
            <span className="font-medium">{brew.calculated_abv.toFixed(1)}%</span> ABV
          </div>
        )}

        {brew.current_abv != null && !brew.calculated_abv && (
          <div className="text-gray-600 dark:text-gray-400">
            <span className="font-medium">~{brew.current_abv.toFixed(1)}%</span> ABV
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-3">
        {brew.ispindel_linked && (
          <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
            <Wifi className="h-3 w-3" /> iSpindel
          </span>
        )}
        {brew.reminder_status && (
          <span className={`text-xs font-medium ${reminderColors[brew.reminder_status] || ''}`}>
            {brew.reminder_status}
          </span>
        )}
      </div>
    </Link>
  )
}
