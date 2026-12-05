'use client'

import { useCart } from './CartProvider'
import { useRouter } from 'next/navigation'

export function CartDrawer() {
  const { cart, removeFromCart, clearCart, isCartOpen, setIsCartOpen, subtotal } = useCart()
  const router = useRouter()

  if (!isCartOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setIsCartOpen(false)} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-nahdi-950 border-l border-nahdi-500/30 text-white p-6 flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-nahdi-500/20">
              <h3 className="font-display text-xl font-bold flex items-center gap-2">
                <i className="fa-solid fa-bag-shopping text-nahdi-400"></i> Shopping Cart ({cart.length})
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="text-nahdi-400 hover:text-white p-2">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <div className="mt-6 space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-nahdi-400">
                  <i className="fa-solid fa-cart-shopping text-4xl mb-3 opacity-40"></i>
                  <p>Your cart is empty</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="glass-card p-4 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <h4 className="font-display font-bold text-sm">{item.title}</h4>
                      <p className="text-xs text-nahdi-300">{item.categoryName} • {item.framework}</p>
                      <p className="text-sm font-extrabold text-nahdi-400 mt-1">${item.priceUsd}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-rose-400 hover:text-rose-300 p-2">
                      <i className="fa-regular fa-trash-can"></i>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {cart.length > 0 && (
            <div className="border-t border-nahdi-500/20 pt-4 space-y-4">
              <div className="flex items-center justify-between text-base font-bold">
                <span>Subtotal:</span>
                <span className="text-nahdi-300">${subtotal} USD</span>
              </div>
              <button
                onClick={() => {
                  setIsCartOpen(false)
                  router.push('/checkout')
                }}
                className="w-full py-3.5 rounded-xl nahdi-gradient text-white font-bold shadow-lg hover:opacity-95 transition-all text-center block"
              >
                Proceed to Checkout
              </button>
              <button
                onClick={clearCart}
                className="w-full py-2 text-xs text-nahdi-400 hover:text-rose-400 transition-colors text-center block"
              >
                Clear Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
