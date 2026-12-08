import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../AuthContext'
import { CATEGORIES } from '../constants'

const empty = { title: '', description: '', category: CATEGORIES[0], location: '', date: '' }

export default function Dashboard() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const { data } = await api.get('/projects/mine')
      setProjects(data)
    } catch {
      setError('Could not load your projects')
    }
  }

  useEffect(() => {
    if (user?.role === 'organizer') load()
    // eslint-disable-next-line
  }, [])

  if (!user || user.role !== 'organizer') return <Navigate to="/login" />

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) await api.put(`/projects/${editingId}`, form)
      else await api.post('/projects', form)
      setForm(empty)
      setEditingId(null)
      setError('')
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save project')
    }
  }

  const edit = (p) => {
    setEditingId(p._id)
    setForm({
      title: p.title,
      description: p.description,
      category: p.category,
      location: p.location,
      date: p.date ? p.date.slice(0, 10) : '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this project?')) return
    try {
      await api.delete(`/projects/${id}`)
      load()
    } catch {
      setError('Could not delete project')
    }
  }

  const cancel = () => {
    setEditingId(null)
    setForm(empty)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Organizer Dashboard</h1>

      <form onSubmit={submit} className="bg-white p-4 rounded shadow space-y-3 mb-8">
        <h2 className="font-semibold">{editingId ? 'Edit project' : 'Create new project'}</h2>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input className="w-full border p-2 rounded" name="title" placeholder="Title"
          value={form.title} onChange={change} required />
        <textarea className="w-full border p-2 rounded" name="description" rows="3" placeholder="Description"
          value={form.description} onChange={change} required />
        <div className="grid gap-3 sm:grid-cols-3">
          <select className="border p-2 rounded" name="category" value={form.category} onChange={change}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input className="border p-2 rounded" name="location" placeholder="Location"
            value={form.location} onChange={change} required />
          <input className="border p-2 rounded" type="date" name="date"
            value={form.date} onChange={change} required />
        </div>
        <div className="flex gap-2">
          <button className="bg-emerald-700 text-white px-4 py-2 rounded">
            {editingId ? 'Update' : 'Create'}
          </button>
          {editingId && (
            <button type="button" onClick={cancel} className="border px-4 py-2 rounded">Cancel</button>
          )}
        </div>
      </form>

      <h2 className="font-semibold mb-3">Your projects</h2>
      {projects.length === 0 && <p className="text-gray-600">You have not created any projects yet.</p>}
      <div className="space-y-3">
        {projects.map((p) => (
          <div key={p._id} className="bg-white p-4 rounded shadow flex justify-between items-center gap-4">
            <div>
              <Link to={`/projects/${p._id}`} className="font-semibold text-emerald-700">{p.title}</Link>
              <p className="text-sm text-gray-600">
                {p.category} | {p.location} | {p.volunteers?.length || 0} volunteers
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => edit(p)} className="border px-3 py-1 rounded text-sm">Edit</button>
              <button onClick={() => remove(p._id)} className="bg-red-600 text-white px-3 py-1 rounded text-sm">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
