import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { orders } from '../api/client'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

function Section({ title, children }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-6 mb-6">
      <h2 className="text-lg font-bold text-white mb-4">{title}</h2>
      {children}
    </div>
  )
}

function Row({ label, value }) {
  if (value == null || value === '') return null
  return (
    <div className="py-2 border-b border-slate-700/50 last:border-0">
      <span className="text-slate-500 text-sm block">{label}</span>
      <span className="text-slate-200">{value}</span>
    </div>
  )
}

export default function AdminOrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    orders
      .get(id)
      .then(({ data }) => {
        setOrder(data)
        setStatus(data.status)
      })
      .catch(() => setError('Order not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusChange = (newStatus) => {
    if (newStatus === order?.status) return
    setUpdating(true)
    setStatus(newStatus)
    orders
      .updateStatus(order.id, { status: newStatus })
      .then(({ data }) => setOrder(data))
      .catch(() => setError('Failed to update status'))
      .finally(() => setUpdating(false))
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-400">
        <p>{error || 'Order not found.'}</p>
        <Link to="/admin-dashboard" className="inline-block mt-4 text-red-500 hover:text-red-400">Back to Dashboard</Link>
      </div>
    )
  }

  const dateOpts = { dateStyle: 'medium', timeStyle: 'short' }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/admin-dashboard" className="text-slate-400 hover:text-white text-sm mb-2 inline-block">← Back to Dashboard</Link>
          <h1 className="text-2xl font-bold text-white">
            Order {order.order_number}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Placed {new Date(order.created_at).toLocaleString(undefined, dateOpts)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={status}
            disabled={updating}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 text-slate-200 py-2 px-3 text-sm font-medium focus:ring-2 focus:ring-red-500"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          {updating && <span className="text-slate-500 text-sm">Updating…</span>}
        </div>
      </div>

      <Section title="Customer & contact">
        <Row label="Email" value={order.email} />
      </Section>

      <Section title="Billing address">
        <Row label="First name" value={order.billing_first_name} />
        <Row label="Last name" value={order.billing_last_name} />
        <Row label="Address" value={order.billing_address} />
        <Row label="City" value={order.billing_city} />
        <Row label="State / Province" value={order.billing_state} />
        <Row label="Postal code" value={order.billing_postal_code} />
        <Row label="Country" value={order.billing_country} />
        <Row label="Phone" value={order.billing_phone} />
      </Section>

      <Section title="Shipping address">
        <Row label="First name" value={order.shipping_first_name} />
        <Row label="Last name" value={order.shipping_last_name} />
        <Row label="Address" value={order.shipping_address} />
        <Row label="City" value={order.shipping_city} />
        <Row label="State / Province" value={order.shipping_state} />
        <Row label="Postal code" value={order.shipping_postal_code} />
        <Row label="Country" value={order.shipping_country} />
        <Row label="Phone" value={order.shipping_phone} />
      </Section>

      <Section title="Order items">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-700">
              <th className="pb-2 pr-2">Product</th>
              <th className="pb-2 pr-2">Variant</th>
              <th className="pb-2 pr-2 text-right">Qty</th>
              <th className="pb-2 pr-2 text-right">Unit price</th>
              <th className="pb-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {(order.items || []).map((item) => (
              <tr key={item.id} className="border-b border-slate-700/50">
                <td className="py-3 pr-2 text-slate-200">{item.product_name}</td>
                <td className="py-3 pr-2 text-slate-400">{item.variant_name || '—'}</td>
                <td className="py-3 pr-2 text-right text-slate-200">{item.quantity}</td>
                <td className="py-3 pr-2 text-right text-slate-200">
                  {order.currency} {Number(item.unit_price).toLocaleString('en-PK')}
                </td>
                <td className="py-3 text-right font-medium text-white">
                  {order.currency} {Number(item.total_price).toLocaleString('en-PK')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Totals & payment">
        <Row label="Subtotal" value={order.currency + ' ' + Number(order.subtotal).toLocaleString('en-PK')} />
        <Row label="Shipping" value={order.currency + ' ' + Number(order.shipping_cost).toLocaleString('en-PK')} />
        <Row label="Tax" value={order.currency + ' ' + Number(order.tax).toLocaleString('en-PK')} />
        {Number(order.discount || 0) > 0 && (
          <Row label="Discount" value={order.currency + ' ' + Number(order.discount).toLocaleString('en-PK')} />
        )}
        <div className="py-2 border-b border-slate-700/50">
          <span className="text-slate-500 text-sm block">Total</span>
          <span className="text-xl font-bold text-white">
            {order.currency} {Number(order.total).toLocaleString('en-PK')}
          </span>
        </div>
        <Row label="Payment method" value={order.payment_method} />
        <Row label="Payment ID / reference" value={order.payment_id} />
        {order.paid_at && (
          <Row label="Paid at" value={new Date(order.paid_at).toLocaleString(undefined, dateOpts)} />
        )}
      </Section>

      {order.notes && (
        <Section title="Notes">
          <p className="text-slate-200 whitespace-pre-wrap">{order.notes}</p>
        </Section>
      )}

      <p className="text-slate-500 text-sm">
        Last updated: {new Date(order.updated_at).toLocaleString(undefined, dateOpts)}
      </p>
    </div>
  )
}
