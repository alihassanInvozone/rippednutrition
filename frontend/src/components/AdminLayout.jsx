import { Link, useNavigate, Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminLayout() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />
  }

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-8">
              <Link to="/admin-dashboard" className="flex items-center gap-2">
                <img src="/ripped-nutrition-logo.png" alt="Ripped Nutrition" className="h-8 w-auto object-contain" />
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-600 text-white uppercase">Admin</span>
              </Link>
              <nav className="hidden sm:flex items-center gap-1">
                <Link
                  to="/admin-dashboard"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin-products"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
                >
                  Products
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <span className="text-xs text-slate-500 hidden sm:inline">{user.username}</span>
              )}
              {/* <Link
                to="/"
                className="text-sm text-slate-400 hover:text-white transition"
              >
                Back to store
              </Link> */}
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-slate-400 hover:text-red-400 transition"
                >
                  Log out
                </button>
              ) : (
                <Link
                  to="/admin/login"
                  className="text-sm font-medium text-red-500 hover:text-red-400 transition"
                >
                  Log in
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
