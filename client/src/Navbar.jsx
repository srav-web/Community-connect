import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="bg-emerald-700 text-white px-6 py-3 flex justify-between items-center">
      <Link to="/" className="font-bold text-xl">Community Connect</Link>
      <div className="flex gap-4 items-center">
        <Link to="/">Projects</Link>
        {user?.role === 'organizer' && <Link to="/dashboard">Dashboard</Link>}
        {user ? (
          <>
            <span className="text-sm">{user.name} ({user.role})</span>
            <button
              onClick={() => { logout(); navigate('/login') }}
              className="bg-white text-emerald-700 px-3 py-1 rounded"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  )
}
