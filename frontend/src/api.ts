const API_BASE = '/api'

export interface Brew {
  id: number
  name: string
  type: string
  status: string
  start_date: string | null
  expected_fermentation_days_min: number | null
  expected_fermentation_days_max: number | null
  expected_check_date: string | null
  last_checked_at: string | null
  starting_gravity: number | null
  final_gravity: number | null
  target_abv: number | null
  calculated_abv: number | null
  current_abv: number | null
  yeast_used: string | null
  yeast_nutrients_used: string | null
  base_liquid_used: string | null
  amount_of_liquid: number | null
  amount_unit: string | null
  fermentation_temperature: number | null
  batch_number: string | null
  bottling_date: string | null
  rating: number | null
  tasting_notes: string | null
  general_notes: string | null
  latest_gravity: number | null
  latest_temperature: number | null
  ispindel_linked: boolean
  reminder_status: string | null
  days_fermenting: number | null
  total_expenses: number | null
  per_liter_price: number | null
  created_at: string
  updated_at: string
}

export interface ExpenseItem {
  id: number
  brew_id: number
  name: string
  price: number
  created_at: string
}

export interface Reading {
  id: number
  brew_id: number | null
  device_id: number | null
  source: string
  timestamp: string
  gravity: number | null
  temperature: number | null
  temperature_unit: string | null
  battery_voltage: number | null
  angle: number | null
  created_at: string
}

export interface ISpindelDevice {
  id: number
  device_name: string
  device_identifier: string | null
  linked_brew_id: number | null
  last_seen: string | null
  latest_gravity: number | null
  latest_temperature: number | null
  latest_battery_voltage: number | null
  created_at: string
  updated_at: string
}

// Brews
export async function fetchBrews(params?: { status?: string; type?: string; search?: string }): Promise<Brew[]> {
  const searchParams = new URLSearchParams()
  if (params?.status) searchParams.set('status', params.status)
  if (params?.type) searchParams.set('type', params.type)
  if (params?.search) searchParams.set('search', params.search)
  const res = await fetch(`${API_BASE}/brews?${searchParams}`)
  return res.json()
}

export async function fetchBrew(id: number): Promise<Brew> {
  const res = await fetch(`${API_BASE}/brews/${id}`)
  if (!res.ok) throw new Error('Brew not found')
  return res.json()
}

export async function createBrew(data: Partial<Brew>): Promise<Brew> {
  const res = await fetch(`${API_BASE}/brews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function updateBrew(id: number, data: Partial<Brew>): Promise<Brew> {
  const res = await fetch(`${API_BASE}/brews/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function deleteBrew(id: number): Promise<void> {
  await fetch(`${API_BASE}/brews/${id}`, { method: 'DELETE' })
}

export async function markBrewChecked(id: number): Promise<Brew> {
  const res = await fetch(`${API_BASE}/brews/${id}/mark-checked`, { method: 'POST' })
  return res.json()
}

// Readings
export async function fetchReadings(brewId: number): Promise<Reading[]> {
  const res = await fetch(`${API_BASE}/brews/${brewId}/readings`)
  return res.json()
}

export async function createReading(brewId: number, data: Partial<Reading>): Promise<Reading> {
  const res = await fetch(`${API_BASE}/brews/${brewId}/readings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function deleteReading(id: number): Promise<void> {
  await fetch(`${API_BASE}/readings/${id}`, { method: 'DELETE' })
}

// Expenses
export async function fetchExpenses(brewId: number): Promise<ExpenseItem[]> {
  const res = await fetch(`${API_BASE}/brews/${brewId}/expenses`)
  return res.json()
}

export async function createExpense(brewId: number, data: { name: string; price: number }): Promise<ExpenseItem> {
  const res = await fetch(`${API_BASE}/brews/${brewId}/expenses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function deleteExpense(id: number): Promise<void> {
  await fetch(`${API_BASE}/expenses/${id}`, { method: 'DELETE' })
}

// Devices
export async function fetchDevices(): Promise<ISpindelDevice[]> {
  const res = await fetch(`${API_BASE}/ispindel/devices`)
  return res.json()
}

export async function linkDevice(deviceId: number, brewId: number): Promise<ISpindelDevice> {
  const res = await fetch(`${API_BASE}/ispindel/devices/${deviceId}/link/${brewId}`, { method: 'POST' })
  return res.json()
}

export async function unlinkDevice(deviceId: number): Promise<ISpindelDevice> {
  const res = await fetch(`${API_BASE}/ispindel/devices/${deviceId}/unlink`, { method: 'POST' })
  return res.json()
}

// Notifications
export async function testNotification(): Promise<any> {
  const res = await fetch(`${API_BASE}/notifications/test`, { method: 'POST' })
  return res.json()
}

// Export
export async function exportJson(): Promise<any> {
  const res = await fetch(`${API_BASE}/export/json`)
  return res.json()
}
