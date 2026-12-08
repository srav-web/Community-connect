import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import { CATEGORIES } from '../constants'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (category !== 'All') params.category = category
      if (location) params.location = location
      const { data } = await api.get('/projects', { params })
      setProjects(data)
      setError('')
    } catch {
      setError('Could not load projects')
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line
  }, [category])

  const onSearch = (e) => {
    e.preventDefault()
    load()
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Volunteer Projects</h1>

      <form onSubmit={onSearch} className="flex flex-wrap gap-2 mb-6">
        <input className="border p-2 rounded flex-1 min-w-48" placeholder="Search by title or keyword"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <input className="border p-2 rounded w-44" placeholder="Location"
          value={location} onChange={(e) => setLocation(e.target.value)} />
        <select className="border p-2 rounded" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="bg-emerald-700 text-white px-4 rounded">Search</button>
      </form>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && projects.length === 0 && <p className="text-gray-600">No projects found.</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <Link key={p._id} to={`/projects/${p._id}`}
            className="bg-white p-4 rounded shadow hover:shadow-md transition block">
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded">{p.category}</span>
            <h2 className="text-lg font-semibold mt-2">{p.title}</h2>
            <p className="text-sm text-gray-600 line-clamp-2">{p.description}</p>
            <p className="text-sm mt-2">{p.location}{p.date ? ` | ${new Date(p.date).toLocaleDateString()}` : ''}</p>
            <p className="text-sm text-gray-500">{p.volunteers?.length || 0} volunteers joined</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
