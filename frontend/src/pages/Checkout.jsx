import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { orders } from '../api/client'

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    email: '',
    billing_first_name: '',
    billing_last_name: '',
    billing_address: '',
    billing_city: '',
    billing_state: '',
    billing_postal_code: '',
    billing_country: 'Pakistan',
    billing_phone: '',
    shipping_first_name: '',
    shipping_last_name: '',
    shipping_address: '',
    shipping_city: '',
    shipping_state: '',
    shipping_postal_code: '',
    shipping_country: 'Pakistan',
    shipping_phone: '',
    same_as_billing: true,
    payment_method: 'cod',
    notes: '',
  })

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  if (cart.length === 0 && step < 3) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-xl text-slate-400">Your cart is empty.</p>
        <button onClick={() => navigate('/shop')} className="btn-primary mt-4">View Shop</button>
      </div>
    )
  }

  const subtotal = cartTotal
  const shipping = subtotal >= 15000 ? 0 : Math.min(500, subtotal * 0.05)  // PKR: free over Rs 15,000
  const tax = (subtotal + shipping) * 0.05  // 5% GST
  const total = subtotal + shipping + tax

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (step === 1) {
      if (form.same_as_billing) {
        setForm((f) => ({
          ...f,
          shipping_first_name: f.billing_first_name,
          shipping_last_name: f.billing_last_name,
          shipping_address: f.billing_address,
          shipping_city: f.billing_city,
          shipping_state: f.billing_state,
          shipping_postal_code: f.billing_postal_code,
          shipping_country: f.billing_country,
          shipping_phone: f.billing_phone,
        }))
      }
      setStep(2)
      return
    }
    if (step === 2) {
      setStep(3)
      return
    }
    if (step === 3) {
      setLoading(true)
      setError('')
      try {
        const payload = {
          email: form.email,
          billing_first_name: form.billing_first_name,
          billing_last_name: form.billing_last_name,
          billing_address: form.billing_address,
          billing_city: form.billing_city,
          billing_state: form.billing_state,
          billing_postal_code: form.billing_postal_code,
          billing_country: form.billing_country,
          billing_phone: form.billing_phone,
          shipping_first_name: form.shipping_first_name,
          shipping_last_name: form.shipping_last_name,
          shipping_address: form.shipping_address,
          shipping_city: form.shipping_city,
          shipping_state: form.shipping_state,
          shipping_postal_code: form.shipping_postal_code,
          shipping_country: form.shipping_country,
          shipping_phone: form.shipping_phone,
          payment_method: 'cod',
          payment_id: 'cod',
          notes: form.notes,
          items: cart.map((i) => ({ product_id: i.productId, variant_id: i.variantId, quantity: i.quantity })),
        }
        const { data } = await orders.create(payload)
        clearCart()
        navigate(`/order-confirmation/${data.order_number}`)
      } catch (err) {
        setError(err.response?.data?.detail || err.message || 'Checkout failed.')
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Checkout</h1>
      <div className="flex gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <span key={s} className={`px-3 py-1 rounded-full text-sm font-medium ${step >= s ? 'bg-red-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
            {s === 1 ? 'Shipping' : s === 2 ? 'Payment' : 'Review'}
          </span>
        ))}
      </div>

      {error && <div className="mb-4 p-4 bg-red-900/50 text-red-200 border border-red-800 rounded-lg">{error}</div>}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {step === 1 && (
            <>
              <div>
                <label className="block font-medium text-white mb-1">Email</label>
                <input type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} className="input" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-white mb-1">First name</label>
                  <input required value={form.billing_first_name} onChange={(e) => update('billing_first_name', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="block font-medium text-white mb-1">Last name</label>
                  <input required value={form.billing_last_name} onChange={(e) => update('billing_last_name', e.target.value)} className="input" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-white mb-1">Address</label>
                <input required value={form.billing_address} onChange={(e) => update('billing_address', e.target.value)} className="input" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-white mb-1">City</label>
                  <input required value={form.billing_city} onChange={(e) => update('billing_city', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="block font-medium text-white mb-1">State</label>
                  <input value={form.billing_state} onChange={(e) => update('billing_state', e.target.value)} className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-white mb-1">Postal code</label>
                  <input required value={form.billing_postal_code} onChange={(e) => update('billing_postal_code', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="block font-medium text-white mb-1">Phone</label>
                  <input required value={form.billing_phone} onChange={(e) => update('billing_phone', e.target.value)} className="input" />
                </div>
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.same_as_billing} onChange={(e) => update('same_as_billing', e.target.checked)} />
                <span className="text-sm text-slate-300">Shipping same as billing</span>
              </label>
              {!form.same_as_billing && (
                <div className="mt-4 space-y-4 pl-6 border-l-2 border-slate-600">
                  <div className="grid grid-cols-2 gap-4">
                    <input placeholder="First name" value={form.shipping_first_name} onChange={(e) => update('shipping_first_name', e.target.value)} className="input" />
                    <input placeholder="Last name" value={form.shipping_last_name} onChange={(e) => update('shipping_last_name', e.target.value)} className="input" />
                  </div>
                  <input placeholder="Address" value={form.shipping_address} onChange={(e) => update('shipping_address', e.target.value)} className="input" />
                  <div className="grid grid-cols-2 gap-4">
                    <input placeholder="City" value={form.shipping_city} onChange={(e) => update('shipping_city', e.target.value)} className="input" />
                    <input placeholder="Postal code" value={form.shipping_postal_code} onChange={(e) => update('shipping_postal_code', e.target.value)} className="input" />
                  </div>
                </div>
              )}
            </>
          )}
          {step === 2 && (
            <div className="card p-6 space-y-4">
              <h3 className="font-semibold text-white">Cash on Delivery (COD)</h3>
              <p className="text-slate-300 text-sm">Pay with cash when your order is delivered. No online payment required.</p>
              <p className="text-slate-400 text-sm">Total amount <strong className="text-white">Rs {total.toLocaleString('en-PK')}</strong> will be collected at delivery.</p>
            </div>
          )}
          {step === 3 && (
            <div>
              <p className="text-slate-300">Review your order and click Place Order.</p>
            </div>
          )}

          <div className="flex gap-4">
            {step > 1 && <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary">Back</button>}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Processing...' : step === 3 ? 'Place Order' : 'Continue'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h3 className="font-semibold text-white mb-4">Order Summary</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              {cart.map((i) => (
                <li key={i.variantId || i.productId} className="flex justify-between">
                  <span>{i.name} x {i.quantity}</span>
                  <span>Rs {(i.price * i.quantity).toLocaleString('en-PK')}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-slate-700 space-y-1 text-sm text-slate-300">
              <div className="flex justify-between"><span>Subtotal</span><span>Rs {subtotal.toLocaleString('en-PK')}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>Rs {shipping.toLocaleString('en-PK')}</span></div>
              <div className="flex justify-between"><span>Tax (est.)</span><span>Rs {tax.toLocaleString('en-PK')}</span></div>
            </div>
            <p className="mt-4 pt-4 border-t border-slate-700 font-bold text-lg flex justify-between text-white">
              <span>Total</span><span>Rs {total.toLocaleString('en-PK')}</span>
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}
