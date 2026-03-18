import { useState } from 'react'
import { Link } from 'react-router-dom'
import { subscriptions } from '../api/client'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('') // 'success' | 'error'

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    try {
      await subscriptions.subscribe(email.trim())
      setStatus('success')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <footer className="bg-black border-t border-slate-800 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="inline-block">
              <img src="/ripped-nutrition-logo.png" alt="Ripped Nutrition" className="h-10 w-auto object-contain" />
            </Link>
            <p className="mt-2 text-sm">Premium protein and gym supplements to power your fitness journey.</p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-red-500">Shop</Link></li>
              <li><Link to="/about" className="hover:text-red-500">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-red-500">Contact</Link></li>
              <li><Link to="/faq" className="hover:text-red-500">FAQ</Link></li>
              <li><Link to="/blog" className="hover:text-red-500">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Support</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/contact" className="hover:text-red-500">Shipping Info</Link></li>
              <li><a href="#" className="hover:text-red-500">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-red-500">Terms & Conditions</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Newsletter</h3>
            <p className="text-sm mb-3">Get discounts and product updates.</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input bg-slate-800 border-slate-600 text-white placeholder-slate-400 py-2 text-sm"
                required
              />
              <button type="submit" className="btn-primary py-2 px-4 text-sm shrink-0">Subscribe</button>
            </form>
            {status === 'success' && <p className="mt-2 text-sm text-red-500">Subscribed!</p>}
            {status === 'error' && <p className="mt-2 text-sm text-red-400">Something went wrong.</p>}
          </div>
        </div>
        <div className="mt-10 pt-8 border-t border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm">© {new Date().getFullYear()} Ripped Nutrition. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="text-slate-400 hover:text-white" aria-label="Instagram">Instagram</a>
            <a href="#" className="text-slate-400 hover:text-white" aria-label="Facebook">Facebook</a>
            <a href="#" className="text-slate-400 hover:text-white" aria-label="Twitter">Twitter</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
