import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { cart, updateQuantity, removeItem, cartTotal } = useCart()

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-xl text-slate-400 mb-6">Your cart is empty.</p>
        <Link to="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Shopping Cart</h1>
      <div className="card divide-y divide-slate-700">
        {cart.map((item) => (
          <div key={item.variantId || item.productId} className="p-4 flex flex-col sm:flex-row gap-4 sm:items-center">
            <div className="w-20 h-20 shrink-0 rounded-lg bg-slate-800 overflow-hidden">
              {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">💪</div>}
            </div>
            <div className="flex-1 min-w-0">
              <Link to={`/product/${item.slug}`} className="font-medium text-white hover:text-red-500">{item.name}</Link>
              {item.variantName && <p className="text-sm text-slate-400">{item.variantName}</p>}
            </div>
            <div className="flex items-center gap-4">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateQuantity({ variantId: item.variantId, productId: item.productId, quantity: parseInt(e.target.value, 10) || 1 })}
                className="input w-20 text-center py-1"
              />
              <span className="font-semibold text-white w-24 text-right">Rs {(item.price * item.quantity).toLocaleString('en-PK')}</span>
              <button onClick={() => removeItem({ variantId: item.variantId, productId: item.productId })} className="text-red-600 hover:text-red-700 p-1" aria-label="Remove">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <Link to="/shop" className="text-red-500 font-medium hover:underline">Continue Shopping</Link>
        <div className="flex items-center gap-6">
          <span className="text-lg font-bold text-white">Total: Rs {cartTotal.toLocaleString('en-PK')}</span>
          <Link to="/checkout" className="btn-primary">Proceed to Checkout</Link>
        </div>
      </div>
    </div>
  )
}
