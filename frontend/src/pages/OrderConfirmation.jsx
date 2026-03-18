import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { orders } from '../api/client'

export default function OrderConfirmation() {
  const { orderNumber } = useParams()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    orders.byNumber(orderNumber).then(({ data }) => setOrder(data)).catch(() => setOrder(null))
  }, [orderNumber])

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-400">Order not found or loading...</p>
        <Link to="/" className="btn-primary mt-4 inline-block">Home</Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="card p-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-red-600 flex items-center justify-center text-3xl text-white mb-4">✓</div>
        <h1 className="text-2xl font-bold text-white">Thank you for your order!</h1>
        <p className="mt-2 text-slate-300">Order number: <strong>{order.order_number}</strong></p>
        <div className="mt-4 p-4 bg-slate-800 rounded-lg border border-slate-700">
          <p className="text-white font-medium">Cash on Delivery</p>
          <p className="text-slate-300 text-sm mt-1">Pay Rs {Number(order.total).toLocaleString('en-PK')} when your order is delivered.</p>
        </div>
        <p className="mt-4 text-slate-300">We&apos;ll send a confirmation to <strong>{order.email}</strong>.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/shop" className="btn-primary">Continue Shopping</Link>
          <Link to="/" className="btn-outline">Home</Link>
        </div>
      </div>
    </div>
  )
}
