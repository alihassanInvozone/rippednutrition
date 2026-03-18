import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      const msg = err.response?.data
      setError(typeof msg === 'object' ? JSON.stringify(msg) : msg?.detail || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Create account</h1>
      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block font-medium text-slate-900 mb-1">Username</label>
          <input type="text" value={form.username} onChange={(e) => update('username', e.target.value)} required className="input" />
        </div>
        <div>
          <label className="block font-medium text-slate-900 mb-1">Email</label>
          <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required className="input" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-slate-900 mb-1">First name</label>
            <input type="text" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} className="input" />
          </div>
          <div>
            <label className="block font-medium text-slate-900 mb-1">Last name</label>
            <input type="text" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} className="input" />
          </div>
        </div>
        <div>
          <label className="block font-medium text-slate-900 mb-1">Password</label>
          <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required minLength={8} className="input" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">Register</button>
      </form>
      <p className="mt-4 text-center text-slate-600 text-sm">
        Already have an account? <Link to="/login" className="text-brand-600 hover:underline">Log in</Link>
      </p>
    </div>
  )
}
