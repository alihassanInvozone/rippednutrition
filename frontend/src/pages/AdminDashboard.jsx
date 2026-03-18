import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { orders, products } from '../api/client'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [allOrders, setAllOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [filter, setFilter] = useState('to_deliver')
  const [updatingId, setUpdatingId] = useState(null)
  const [errorStatus, setErrorStatus] = useState(null)
  const [inventory, setInventory] = useState([])
  const [inventoryLoading, setInventoryLoading] = useState(true)
  const [updatingVariantId, setUpdatingVariantId] = useState(null)
  const [variantStockInputs, setVariantStockInputs] = useState({}) // variantId -> string value

  useEffect(() => {
    orders.dashboard()
      .then(({ data: d }) => { setData(d); setErrorStatus(null); setLoading(false); })
      .catch((err) => {
        setLoading(false)
        setErrorStatus(err.response?.status ?? 'network')
      })
  }, [])

  useEffect(() => {
    orders.list()
      .then(({ data: list }) => {
        const arr = Array.isArray(list) ? list : (list?.results ?? [])
        setAllOrders(arr)
        setOrdersLoading(false)
      })
      .catch(() => setOrdersLoading(false))
  }, [])

  const fetchInventory = () => {
    setInventoryLoading(true)
    products.inventoryList()
      .then(({ data: list }) => {
        const arr = Array.isArray(list) ? list : (list?.results ?? [])
        setInventory(arr)
        const initial = {}
        arr.forEach((p) => {
          const vars = Array.isArray(p.variants) ? p.variants : (p.variants?.results ?? [])
          vars.forEach((v) => {
            if (v != null && v.id != null) initial[v.id] = String(v.stock ?? '')
          })
        })
        setVariantStockInputs(initial)
        setInventoryLoading(false)
      })
      .catch(() => setInventoryLoading(false))
  }

  useEffect(() => { fetchInventory() }, [])

  const filteredOrders =
    filter === 'to_deliver'
      ? allOrders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled')
      : allOrders

  const handleStatusChange = (orderId, newStatus) => {
    setUpdatingId(orderId)
    orders
      .updateStatus(orderId, { status: newStatus })
      .then(({ data: updated }) => {
        setAllOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
        return orders.dashboard()
      })
      .then(({ data: d }) => { if (d) setData(d); })
      .finally(() => setUpdatingId(null))
  }

  const handleStockInputChange = (variantId, value) => {
    setVariantStockInputs((prev) => ({ ...prev, [variantId]: value }))
  }

  const handleStockUpdate = (variantId) => {
    const raw = variantStockInputs[variantId]
    const num = parseInt(raw, 10)
    if (Number.isNaN(num) || num < 0) return
    setUpdatingVariantId(variantId)
    products
      .updateVariantStock(variantId, { stock: num })
      .then(({ data: updated }) => {
        setInventory((prev) =>
          prev.map((p) => ({
            ...p,
            variants: p.variants.map((v) => (v.id === updated.id ? updated : v)),
          }))
        )
        setVariantStockInputs((prev) => ({ ...prev, [variantId]: String(updated.stock) }))
      })
      .finally(() => setUpdatingVariantId(null))
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-600 border-t-transparent" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center bg-black text-slate-300">
        {errorStatus === 401 && (
          <>
            <p className="font-medium">Please log in to view the admin dashboard.</p>
            <Link to="/admin/login" className="inline-block mt-4 btn-primary">
              Log in as admin
            </Link>
          </>
        )}
        {errorStatus === 403 && (
          <p className="font-medium">Access denied. This page is for staff only.</p>
        )}
        {(errorStatus !== 401 && errorStatus !== 403) && (
          <>
            <p className="font-medium">Could not load dashboard.</p>
            <p className="mt-2 text-sm text-slate-400">Check that the backend is running and try again.</p>
          </>
        )}
        <Link to="/" className="inline-block mt-6 text-red-500 hover:text-red-400 text-sm">Back to store</Link>
      </div>
    )
  }

  const chartData = [
    { period: 'Today', sales: data.orders_today ?? 0, delivered: data.delivered_today ?? 0 },
    { period: 'Last 7 days', sales: data.orders_week ?? 0, delivered: data.delivered_week ?? 0 },
    { period: 'Last 30 days', sales: data.orders_month ?? 0, delivered: data.delivered_month ?? 0 },
  ]

  const STATUS_COLORS = {
    pending: '#f59e0b',
    confirmed: '#3b82f6',
    processing: '#8b5cf6',
    shipped: '#06b6d4',
    delivered: '#22c55e',
    cancelled: '#64748b',
  }
  const pieStatusData = (data.by_status ?? []).map((s) => ({
    name: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    value: s.count,
    status: s.status,
  }))

  const cards = [
    { label: 'Total Orders', value: data.total_orders ?? 0, sub: 'All time', highlight: false },
    { label: 'To Deliver', value: data.to_deliver ?? 0, sub: 'Pending, confirmed, processing, shipped', highlight: true },
    { label: 'Total Revenue', value: `Rs ${Number(data.total_revenue ?? 0).toLocaleString('en-PK')}`, sub: 'All time', highlight: false },
    { label: 'Items Sold', value: data.total_items_sold ?? 0, sub: 'All time', highlight: false },
    { label: 'Revenue Today', value: `Rs ${Number(data.revenue_today ?? 0).toLocaleString('en-PK')}`, sub: `${data.orders_today ?? 0} orders`, highlight: false },
    { label: 'Revenue (7 days)', value: `Rs ${Number(data.revenue_week ?? 0).toLocaleString('en-PK')}`, sub: `${data.orders_week ?? 0} orders`, highlight: false },
  ]

  return (
    <div className="min-h-screen bg-black text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-white tracking-tight">
            Dashboard
          </h1>
          <p className="mt-1 text-slate-400 text-sm">Orders, revenue, and inventory</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {cards.map((c) => (
            <div
              key={c.label}
              className={`rounded-xl border overflow-hidden transition shadow-lg ${
                c.highlight
                  ? 'bg-red-950/50 border-red-700 ring-2 ring-red-500/50'
                  : 'bg-slate-900/80 border-slate-700 hover:border-slate-600'
              }`}
            >
              <div className="p-6">
                <p className={`text-sm font-semibold uppercase tracking-wider ${c.highlight ? 'text-red-400' : 'text-slate-400'}`}>
                  {c.label}
                </p>
                <p className={`mt-2 font-black tabular-nums ${c.highlight ? 'text-4xl text-red-400' : 'text-3xl text-white'}`}>
                  {typeof c.value === 'number' ? c.value.toLocaleString() : c.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900/80 overflow-hidden mb-10 p-6">
          <h2 className="text-lg font-bold text-white mb-6">Sales & Delivered</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="period" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Legend />
                <Bar dataKey="sales" name="Orders (sales)" fill="#ef4444" radius={[4, 4, 0, 0]} stroke="#dc2626" />
                <Bar dataKey="delivered" name="Delivered" fill="#22c55e" radius={[4, 4, 0, 0]} stroke="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {data.by_status?.length > 0 && (
          <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-6 mb-10">
            <h2 className="text-lg font-bold text-white mb-4">Orders by Status</h2>
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <div className="w-full lg:w-80 h-80 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieStatusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={{ stroke: '#94a3b8' }}
                    >
                      {pieStatusData.map((entry, index) => (
                        <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? '#64748b'} stroke="#1e293b" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                      formatter={(value) => [value, 'Orders']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3">
                {data.by_status.map((s) => (
                  <span
                    key={s.status}
                    className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-200 font-medium inline-flex items-center gap-2"
                  >
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[s.status] ?? '#64748b' }} />
                    {s.status}: <span className="text-red-400 font-bold">{s.count}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-700 bg-slate-900/80 overflow-hidden mb-10">
          <div className="p-4 border-b border-slate-700 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">Inventory</h2>
            <button
              type="button"
              onClick={() => fetchInventory()}
              disabled={inventoryLoading}
              className="px-3 py-1.5 rounded-lg bg-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-600 disabled:opacity-50"
            >
              {inventoryLoading ? 'Loading…' : 'Refresh'}
            </button>
          </div>
          <p className="px-4 pt-2 text-sm text-slate-400">Update stock for each product variant. Add products and variants in Manage Products, then refresh to see them here.</p>
          {inventoryLoading ? (
            <div className="p-8 flex justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-red-600 border-t-transparent" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-800/80 text-left">
                    <th className="p-3 font-semibold text-slate-300">Product</th>
                    <th className="p-3 font-semibold text-slate-300">Variant</th>
                    <th className="p-3 font-semibold text-slate-300">Price</th>
                    <th className="p-3 font-semibold text-slate-300">Stock</th>
                    <th className="p-3 font-semibold text-slate-300">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.flatMap((p) => {
                    const variants = Array.isArray(p.variants) ? p.variants : (p.variants && p.variants.results ? p.variants.results : [])
                    const validVariants = variants.filter((v) => v != null && v.id != null)
                    if (validVariants.length === 0) {
                      return [
                        <tr key={`product-${p.id}`} className="border-t border-slate-700/80">
                          <td className="p-3 text-slate-200 font-medium">
                            <Link to={`/admin-products?edit=${p.id}`} className="text-red-500 hover:underline">
                              {p.name}
                            </Link>
                            {!p.is_active && <span className="ml-2 text-xs text-amber-400">(inactive)</span>}
                          </td>
                          <td colSpan={4} className="p-3 text-slate-500 text-sm">
                            No variants yet.{' '}
                            <Link to={`/admin-products?edit=${p.id}`} className="text-red-500 hover:underline font-medium">Edit this product</Link>
                            {' '}to add at least one variant (name + price), then Save. Come back and click Refresh above.
                          </td>
                        </tr>,
                      ]
                    }
                    return validVariants.map((v) => (
                      <tr key={`v-${v.id}`} className="border-t border-slate-700/80">
                        <td className="p-3 text-slate-200 font-medium">
                          {p.name}
                          {!p.is_active && <span className="ml-2 text-xs text-amber-400">(inactive)</span>}
                        </td>
                        <td className="p-3 text-slate-300">{v.name ?? v.sku ?? '—'}</td>
                        <td className="p-3 text-slate-300">Rs {(Number(v.price) || 0).toLocaleString('en-PK')}</td>
                        <td className="p-3">
                          <input
                            type="number"
                            min="0"
                            value={variantStockInputs[v.id] ?? ''}
                            onChange={(e) => handleStockInputChange(v.id, e.target.value)}
                            className="w-24 rounded border border-slate-600 bg-slate-800 text-slate-200 py-1.5 px-2 text-sm focus:ring-2 focus:ring-red-500"
                          />
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            disabled={updatingVariantId === v.id}
                            onClick={() => handleStockUpdate(v.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                          >
                            {updatingVariantId === v.id ? 'Saving…' : 'Update'}
                          </button>
                        </td>
                      </tr>
                    ))
                  })}
                </tbody>
              </table>
              {inventory.length === 0 && (
                <p className="p-6 text-slate-500 text-center">No products yet. Add products and variants in Django Admin.</p>
              )}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900/80 overflow-hidden">
          <div className="p-4 border-b border-slate-700 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-white">Orders</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFilter('to_deliver')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  filter === 'to_deliver'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                To deliver
              </button>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  filter === 'all'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                All orders
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            {ordersLoading ? (
              <div className="p-8 flex justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-red-600 border-t-transparent" />
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-800/80 text-left">
                    <th className="p-3 font-semibold text-slate-300">Order</th>
                    <th className="p-3 font-semibold text-slate-300">Customer</th>
                    <th className="p-3 font-semibold text-slate-300">Shipping</th>
                    <th className="p-3 font-semibold text-slate-300">Status</th>
                    <th className="p-3 font-semibold text-slate-300">Total</th>
                    <th className="p-3 font-semibold text-slate-300">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => (
                    <tr key={o.id} className="border-t border-slate-700/80 hover:bg-slate-800/50">
                      <td className="p-3">
                        <Link
                          to={`/admin-order/${o.id}`}
                          className="text-red-400 hover:text-red-300 font-semibold"
                        >
                          {o.order_number}
                        </Link>
                      </td>
                      <td className="p-3 text-slate-300">{o.email}</td>
                      <td className="p-3 text-slate-400 max-w-[180px]">
                        {o.shipping_first_name} {o.shipping_last_name}, {o.shipping_city}, {o.shipping_postal_code}
                      </td>
                      <td className="p-3">
                        <select
                          value={o.status}
                          disabled={updatingId === o.id}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          className="rounded border border-slate-600 bg-slate-800 text-slate-200 py-1.5 px-2 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {updatingId === o.id && <span className="ml-1 text-xs text-slate-500">Updating…</span>}
                      </td>
                      <td className="p-3 font-bold text-white">Rs {Number(o.total).toLocaleString('en-PK')}</td>
                      <td className="p-3 text-slate-500">{new Date(o.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!ordersLoading && filteredOrders.length === 0 && (
              <p className="p-8 text-slate-500 text-center">
                {filter === 'to_deliver' ? 'No orders to deliver.' : 'No orders yet.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
