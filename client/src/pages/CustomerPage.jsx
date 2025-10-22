import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMenu } from '../store/slices/menuSlice';
import { addToCart, updateQuantity, removeFromCart, clearCart } from '../store/slices/cartSlice';
import { placeOrder } from '../store/slices/ordersSlice';

export default function CustomerPage() {
  const dispatch = useDispatch();
  const { items: menu } = useSelector((s) => s.menu);
  const cart = useSelector((s) => s.cart.items);

  useEffect(() => { dispatch(fetchMenu()); }, [dispatch]);

  const subtotal = useMemo(() => cart.reduce((sum, it) => sum + (it.price + (it.modifiers?.reduce((m, x) => m + (x.priceDelta || 0), 0) || 0)) * it.quantity, 0), [cart]);

  return (
    <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-3">
        <h2 className="text-xl font-semibold">Menu</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {menu.map((m) => (
            <button key={m._id} className="border rounded p-3 text-left hover:shadow" onClick={() => dispatch(addToCart({ menuItem: m._id, name: m.name, price: m.price }))}>
              <div className="font-medium">{m.name}</div>
              <div className="text-sm text-gray-500">${m.price.toFixed(2)}</div>
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Cart</h2>
        <div className="space-y-2">
          {cart.map((it, idx) => (
            <div key={idx} className="flex items-center gap-2 border rounded p-2">
              <div className="flex-1">
                <div className="font-medium">{it.name}</div>
                <div className="text-sm text-gray-500">${it.price.toFixed(2)}</div>
              </div>
              <input type="number" min={1} className="w-16 border rounded px-2 py-1" value={it.quantity} onChange={(e) => dispatch(updateQuantity({ index: idx, quantity: Number(e.target.value) }))} />
              <button className="text-red-500" onClick={() => dispatch(removeFromCart(idx))}>Remove</button>
            </div>
          ))}
        </div>
        <div className="flex justify-between font-semibold">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex gap-2">
          <button className="flex-1 bg-gray-200 dark:bg-gray-800 rounded px-3 py-2" onClick={() => dispatch(clearCart())}>Clear</button>
          <button className="flex-1 bg-blue-600 text-white rounded px-3 py-2" onClick={() => dispatch(placeOrder({ tableId: 'T1', items: cart }))}>Place Order</button>
        </div>
      </div>
    </div>
  );
}
