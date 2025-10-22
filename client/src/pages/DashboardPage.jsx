import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, updateOrderStatus } from '../store/slices/ordersSlice';
import { getSocket } from '../socket';
import { upsertOrder } from '../store/slices/ordersSlice';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.orders.orders);

  useEffect(() => {
    dispatch(fetchOrders());
    const socket = getSocket();
    socket.emit('join:role', 'waiter');
    socket.on('order:new', ({ order }) => dispatch(upsertOrder(order)));
    socket.on('order:update', ({ order }) => dispatch(upsertOrder(order)));
    return () => { socket.off('order:new'); socket.off('order:update'); };
  }, [dispatch]);

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <h2 className="text-xl font-semibold">Waiter Dashboard</h2>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o._id} className="border rounded p-3">
            <div className="flex justify-between">
              <div className="font-medium">Order {o._id.slice(-6)}</div>
              <div className="text-sm">Status: {o.status}</div>
            </div>
            <ul className="text-sm list-disc ml-5">
              {o.items.map((it, i) => (
                <li key={i}>{it.quantity}x {it.name} - {it.status}</li>
              ))}
            </ul>
            <div className="flex gap-2 mt-2">
              <button className="px-2 py-1 border rounded" onClick={() => dispatch(updateOrderStatus({ id: o._id, status: 'cooking' }))}>Start</button>
              <button className="px-2 py-1 border rounded" onClick={() => dispatch(updateOrderStatus({ id: o._id, status: 'ready' }))}>Ready</button>
              <button className="px-2 py-1 border rounded" onClick={() => dispatch(updateOrderStatus({ id: o._id, status: 'served' }))}>Served</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
