import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'volunteer' })
  const [error, setError] = useState('')

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Sign up failed')
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto bg-white p-6 rounded shadow space-y-4">
      <h1 className="text-2xl font-bold">Sign up</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <input className="w-full border p-2 rounded" name="name" placeholder="Full name"
        value={form.name} onChange={change} required />
      <input className="w-full border p-2 rounded" type="email" name="email" placeholder="Email"
        value={form.email} onChange={change} required />
      <input className="w-full border p-2 rounded" type="password" name="password" placeholder="Password (min 6)"
        value={form.password} onChange={change} minLength={6} required />
      <select className="w-full border p-2 rounded" name="role" value={form.role} onChange={change}>
        <option value="volunteer">Volunteer</option>
        <option value="organizer">Organizer</option>
      </select>
      <button className="w-full bg-emerald-700 text-white p-2 rounded">Create account</button>
      <p className="text-sm">Have an account? <Link to="/login" className="text-emerald-700">Login</Link></p>
    </form>
  )
}
