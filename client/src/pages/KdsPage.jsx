import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, updateOrderStatus, upsertOrder } from '../store/slices/ordersSlice';
import { getSocket } from '../socket';

export default function KdsPage() {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.orders.orders);

  useEffect(() => {
    dispatch(fetchOrders({ status: 'received' }));
    const socket = getSocket();
    socket.emit('join:role', 'kitchen');
    socket.on('order:new', ({ order }) => dispatch(upsertOrder(order)));
    socket.on('order:update', ({ order }) => dispatch(upsertOrder(order)));
    return () => { socket.off('order:new'); socket.off('order:update'); };
  }, [dispatch]);

  return (
    <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
      {orders.map((o) => (
        <div key={o._id} className="border rounded p-3">
          <div className="flex justify-between">
            <div className="font-medium">Table: {o.table?.number || 'N/A'}</div>
            <div className="text-sm">{o.status}</div>
          </div>
          <ul className="text-sm list-disc ml-5">
            {o.items.map((it, i) => (
              <li key={i}>{it.quantity}x {it.name} - {it.status}</li>
            ))}
          </ul>
          <div className="flex gap-2 mt-2">
            <button className="px-2 py-1 border rounded" onClick={() => dispatch(updateOrderStatus({ id: o._id, status: 'cooking' }))}>Cooking</button>
            <button className="px-2 py-1 border rounded" onClick={() => dispatch(updateOrderStatus({ id: o._id, status: 'ready' }))}>Ready</button>
          </div>
        </div>
      ))}
    </div>
  );
}
