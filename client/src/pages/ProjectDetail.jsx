import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../AuthContext'

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`)
      setProject(data)
    } catch {
      setError('Project not found')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line
  }, [id])

  const joined = project?.volunteers?.some((v) => (v._id || v) === user?.id)

  const join = async () => {
    try {
      await api.post(`/projects/${id}/join`)
      setMessage('You joined this project!')
      load()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not join')
    }
  }

  if (error) return <p className="text-red-600">{error}</p>
  if (!project) return <p>Loading...</p>

  return (
    <div className="bg-white p-6 rounded shadow">
      <Link to="/" className="text-emerald-700 text-sm">&larr; Back to projects</Link>
      <span className="block w-fit text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded mt-3">{project.category}</span>
      <h1 className="text-3xl font-bold mt-2">{project.title}</h1>
      <p className="text-gray-600 mt-1">
        {project.location}{project.date ? ` | ${new Date(project.date).toLocaleDateString()}` : ''}
      </p>
      <p className="mt-4 whitespace-pre-line">{project.description}</p>
      <p className="mt-4 text-sm text-gray-500">{project.volunteers?.length || 0} volunteers joined</p>

      <div className="mt-6">
        {!user && (
          <p className="text-sm">Please <Link to="/login" className="text-emerald-700 underline">login</Link> as a volunteer to join.</p>
        )}
        {user?.role === 'volunteer' && (
          joined
            ? <button disabled className="bg-gray-300 px-4 py-2 rounded">Already joined</button>
            : <button onClick={join} className="bg-emerald-700 text-white px-4 py-2 rounded">Join</button>
        )}
        {user?.role === 'organizer' && (
          <p className="text-sm text-gray-500">Organizers cannot join projects.</p>
        )}
        {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
      </div>
    </div>
  )
}
