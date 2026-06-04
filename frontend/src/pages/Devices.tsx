import { useState, useEffect } from 'react'
import { fetchDevices, fetchBrews, linkDevice, unlinkDevice, ISpindelDevice, Brew } from '../api'
import { Wifi, WifiOff, Link as LinkIcon, Unlink } from 'lucide-react'

export default function Devices() {
  const [devices, setDevices] = useState<ISpindelDevice[]>([])
  const [brews, setBrews] = useState<Brew[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [d, b] = await Promise.all([fetchDevices(), fetchBrews()])
      setDevices(d)
      setBrews(b)
    } finally {
      setLoading(false)
    }
  }

  const handleLink = async (deviceId: number, brewId: number) => {
    await linkDevice(deviceId, brewId)
    loadData()
  }

  const handleUnlink = async (deviceId: number) => {
    await unlinkDevice(deviceId)
    loadData()
  }

  if (loading) return <div className="text-center py-12 text-gray-500">Loading...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">iSpindel Devices</h1>

      {devices.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
          <WifiOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No iSpindel devices detected yet.</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Configure your iSpindel to send data to <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">http://YOUR_NAS_IP:5555/api/ispindel</code>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {devices.map((device) => {
            const linkedBrew = brews.find((b) => b.id === device.linked_brew_id)
            return (
              <div
                key={device.id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <Wifi className="h-5 w-5 text-green-500" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">{device.device_name}</h3>
                  </div>
                  {device.last_seen && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Last seen: {new Date(device.last_seen).toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3 text-sm mb-4">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Gravity</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {device.latest_gravity?.toFixed(3) || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Temp</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {device.latest_temperature ? `${device.latest_temperature.toFixed(1)}°C` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Battery</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {device.latest_battery_voltage ? `${device.latest_battery_voltage.toFixed(2)}V` : '—'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {linkedBrew ? (
                    <div className="flex items-center gap-2">
                      <LinkIcon className="h-4 w-4 text-amber-600" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Linked to: <strong>{linkedBrew.name}</strong>
                      </span>
                      <button
                        onClick={() => handleUnlink(device.id)}
                        className="ml-2 flex items-center gap-1 px-2 py-1 text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded hover:bg-red-200"
                      >
                        <Unlink className="h-3 w-3" /> Unlink
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Not linked</span>
                      <select
                        onChange={(e) => {
                          if (e.target.value) handleLink(device.id, Number(e.target.value))
                        }}
                        className="text-sm px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        defaultValue=""
                      >
                        <option value="" disabled>Link to brew...</option>
                        {brews.filter((b) => ['Fermenting', 'Conditioning', 'Planned'].includes(b.status)).map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
