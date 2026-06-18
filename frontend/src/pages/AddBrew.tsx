import { useNavigate } from 'react-router-dom'
import { createBrew } from '../api'
import BrewForm from '../components/BrewForm'

export default function AddBrew() {
  const navigate = useNavigate()

  const handleSubmit = async (data: any) => {
    await createBrew(data)
    navigate('/')
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-serif text-charcoal dark:text-charcoal-dark mb-6">Add New Brew</h1>
      <div className="bg-surf dark:bg-surf-dark rounded-xl shadow-sm border border-mist dark:border-mist-dark p-6">
        <BrewForm onSubmit={handleSubmit} submitLabel="Create Brew" />
      </div>
    </div>
  )
}
