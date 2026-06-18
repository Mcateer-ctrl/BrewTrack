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

  if (loading || !brew) return <div className="text-center py-12 text-ash dark:text-ash-dark">Loading...</div>

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-serif text-charcoal dark:text-charcoal-dark mb-6">Edit Brew</h1>
      <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
        <BrewForm initialData={brew} onSubmit={handleSubmit} submitLabel="Save Changes" />
      </div>
    </div>
  )
}
