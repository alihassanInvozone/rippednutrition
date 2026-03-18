import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
      navigate('/admin-dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/ripped-nutrition-logo.png" alt="Ripped Nutrition" className="h-16 mx-auto w-auto object-contain" />
          <p className="mt-3 text-red-500 font-semibold text-sm uppercase tracking-wider">
            Admin access
          </p>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl">
          <h2 className="text-lg font-bold text-white mb-6">Log in as admin</h2>
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-900/50 border border-red-800 text-red-200 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="input w-full"
                autoComplete="username"
                placeholder="Admin username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input w-full"
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-black transition disabled:opacity-50"
            >
              {loading ? 'Signing in…' : 'Log in'}
            </button>
          </form>
          <p className="mt-6 text-center text-slate-500 text-sm">
            Staff and superuser accounts only.
          </p>
        </div>
        {/* <p className="mt-6 text-center">
          <Link to="/" className="text-slate-500 hover:text-white text-sm transition">
            ← Back to store
          </Link>
        </p> */}
      </div>
    </div>
  )
}
