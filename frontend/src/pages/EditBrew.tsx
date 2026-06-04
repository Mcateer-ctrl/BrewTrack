import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchBrew, updateBrew, Brew } from '../api'
import BrewForm from '../components/BrewForm'

export default function EditBrew() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [brew, setBrew] = useState<Brew | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBrew(Number(id)).then((b) => {
      setBrew(b)
      setLoading(false)
    }).catch(() => navigate('/'))
  }, [id])

  const handleSubmit = async (data: any) => {
    await updateBrew(Number(id), data)
    navigate(`/brews/${id}`)
  }

  if (loading || !brew) return <div className="text-center py-12 text-gray-500">Loading...</div>

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Edit Brew</h1>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <BrewForm initialData={brew} onSubmit={handleSubmit} submitLabel="Save Changes" />
      </div>
    </div>
  )
}
