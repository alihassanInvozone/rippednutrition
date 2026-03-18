import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orders } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function Account() {
  const { user } = useAuth()
  const [orderList, setOrderList] = useState([])

  useEffect(() => {
    orders.list().then(({ data }) => setOrderList(Array.isArray(data) ? data : data.results || [])).catch(() => setOrderList([]))
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">My Account</h1>
      <div className="card p-6 mb-8">
        <h2 className="font-semibold text-slate-900 mb-2">Profile</h2>
        <p className="text-slate-600">{user?.first_name} {user?.last_name}</p>
        <p className="text-slate-600">{user?.email}</p>
        {user?.is_staff && (
          <Link to="/admin-dashboard" className="inline-block mt-4 btn-primary text-sm">Admin Dashboard</Link>
        )}
      </div>
      <h2 className="font-semibold text-slate-900 mb-4">Order History</h2>
      {orderList.length === 0 ? (
        <p className="text-slate-500">No orders yet.</p>
      ) : (
        <ul className="space-y-4">
          {orderList.map((o) => (
            <li key={o.id} className="card p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <Link to={`/order-confirmation/${o.order_number}`} className="font-medium text-brand-600 hover:underline">{o.order_number}</Link>
                <p className="text-sm text-slate-500">{new Date(o.created_at).toLocaleDateString()} · Rs {Number(o.total).toLocaleString('en-PK')}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm ${o.status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}`}>{o.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
