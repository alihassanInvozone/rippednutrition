import { createContext, useContext, useReducer, useCallback } from 'react'

const CART_KEY = 'supplements_cart'

const initialState = JSON.parse(localStorage.getItem(CART_KEY) || '[]')

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const { productId, variantId, name, variantName, price, image, slug } = action.payload
      const existing = state.find((i) => i.variantId === variantId || (i.productId === productId && !variantId && !i.variantId))
      let next
      if (existing) {
        next = state.map((i) =>
          i === existing ? { ...i, quantity: i.quantity + (action.payload.quantity || 1) } : i
        )
      } else {
        next = [...state, { productId, variantId, name, variantName, price, image, slug, quantity: action.payload.quantity || 1 }]
      }
      localStorage.setItem(CART_KEY, JSON.stringify(next))
      return next
    }
    case 'UPDATE': {
      const { variantId, productId, quantity } = action.payload
      const next = state
        .map((i) => {
          const match = variantId ? i.variantId === variantId : (i.productId === productId && !i.variantId)
          return match ? { ...i, quantity: Math.max(0, quantity) } : i
        })
        .filter((i) => i.quantity > 0)
      localStorage.setItem(CART_KEY, JSON.stringify(next))
      return next
    }
    case 'REMOVE': {
      const { variantId, productId } = action.payload
      const next = state.filter(
        (i) => (variantId && i.variantId !== variantId) || (!variantId && (i.productId !== productId || i.variantId))
      )
      localStorage.setItem(CART_KEY, JSON.stringify(next))
      return next
    }
    case 'CLEAR':
      localStorage.removeItem(CART_KEY)
      return []
    default:
      return state
  }
}

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, initialState)

  const addItem = useCallback((item) => dispatch({ type: 'ADD', payload: item }), [])
  const updateQuantity = useCallback((payload) => dispatch({ type: 'UPDATE', payload }), [])
  const removeItem = useCallback((payload) => dispatch({ type: 'REMOVE', payload }), [])
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR' }), [])

  const cartCount = cart.reduce((n, i) => n + i.quantity, 0)
  const cartTotal = cart.reduce((n, i) => n + i.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{ cart, addItem, updateQuantity, removeItem, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
