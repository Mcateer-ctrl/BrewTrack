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
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Add New Brew</h1>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <BrewForm onSubmit={handleSubmit} submitLabel="Create Brew" />
      </div>
    </div>
  )
}
