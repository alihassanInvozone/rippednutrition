import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Log in</h1>
      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block font-medium text-slate-900 mb-1">Username</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className="input" autoComplete="username" />
        </div>
        <div>
          <label className="block font-medium text-slate-900 mb-1">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="input" autoComplete="current-password" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">Log in</button>
      </form>
      <p className="mt-4 text-center text-slate-600 text-sm">
        Don&apos;t have an account? <Link to="/register" className="text-brand-600 hover:underline">Register</Link>
      </p>
    </div>
  )
}
