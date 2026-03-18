import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { cartCount } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const hideAuthLinks = location.pathname === '/' || location.pathname.startsWith('/shop') ||
    location.pathname === '/about' || location.pathname === '/contact' || location.pathname === '/faq' ||
    location.pathname.startsWith('/order-confirmation')

  const handleLogout = () => {
    logout()
    setMobileMenuOpen(false)
    navigate('/')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/shop?search=${encodeURIComponent(search.trim())}`)
    setMobileMenuOpen(false)
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' },
    { to: '/faq', label: 'FAQ' },
  ]

  return (
    <header className="sticky top-0 z-50 bg-black/95 backdrop-blur border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-18">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src="/ripped-nutrition-logo.png" alt="Ripped Nutrition" className="h-10 sm:h-12 w-auto object-contain" />
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-6">
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input py-2 text-sm"
            />
            <button type="submit" className="ml-2 btn-primary py-2 px-4 text-sm">
              Search
            </button>
          </form>

          <div className="flex items-center gap-2 sm:gap-4">
            {!hideAuthLinks && (
              user ? (
                <>
                  {user.is_staff && (
                    <Link to="/admin-dashboard" className="p-2 text-slate-400 hover:text-red-500 text-sm font-medium hidden sm:inline">
                      Admin
                    </Link>
                  )}
                  <Link to="/account" className="p-2 text-slate-400 hover:text-red-500 text-sm font-medium hidden sm:inline">
                    Account
                  </Link>
                  <button type="button" onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 text-sm font-medium">
                    Log out
                  </button>
                </>
              ) : (
                <Link to="/login" className="p-2 text-slate-400 hover:text-red-500 text-sm font-medium hidden sm:inline">
                  Log in
                </Link>
              )
            )}
            <Link to="/cart" className="relative p-2 text-slate-400 hover:text-red-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              className="md:hidden p-2 text-slate-400"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-800">
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <input
                type="search"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input py-2 text-sm bg-slate-900 border-slate-700 text-white"
              />
              <button type="submit" className="btn-primary py-2 px-4 text-sm">Search</button>
            </form>
            <nav className="flex flex-col gap-2">
              {navLinks.map(({ to, label }) => (
                <Link key={to} to={to} onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-300 font-medium hover:text-red-500">
                  {label}
                </Link>
              ))}
              {!hideAuthLinks && (
                user ? (
                  <>
                    {user.is_staff && (
                      <Link to="/admin-dashboard" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-300 font-medium hover:text-red-500">
                        Admin
                      </Link>
                    )}
                    <Link to="/account" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-300 font-medium hover:text-red-500">
                      Account
                    </Link>
                    <button type="button" onClick={handleLogout} className="py-2 text-left text-slate-300 font-medium hover:text-red-500">
                      Log out
                    </button>
                  </>
                ) : (
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="py-2 text-slate-300 font-medium hover:text-red-500">
                    Log in
                  </Link>
                )
              )}
            </nav>
          </div>
        )}
      </div>

      <nav className="hidden md:block border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-6 py-3">
            {navLinks.map(({ to, label }) => (
              <Link key={to} to={to} className="text-slate-400 hover:text-red-500 font-medium text-sm">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}
