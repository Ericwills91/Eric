import { useEffect } from 'react';
import { useAppDispatch } from './redux';
import socketService from '../services/socket';
import { addOrder, updateOrder, removeOrder } from '../store/slices/orderSlice';
import { updateMenuItemInList, removeMenuItemFromList } from '../store/slices/menuSlice';
import { updateTableInList } from '../store/slices/tableSlice';
import { addLowStockItem } from '../store/slices/inventorySlice';
import toast from 'react-hot-toast';

export const useSocket = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const socket = socketService.connect();

    // Order events
    socket.on('new-order', (order) => {
      dispatch(addOrder(order));
      toast.success('New order received!');
    });

    socket.on('order-updated', (order) => {
      dispatch(updateOrder(order));
    });

    socket.on('order-cancelled', (order) => {
      dispatch(removeOrder(order._id));
      toast.error('Order cancelled');
    });

    socket.on('order-status-updated', (order) => {
      dispatch(updateOrder(order));
    });

    socket.on('order-confirmed', (order) => {
      dispatch(addOrder(order));
      toast.success('Order confirmed!');
    });

    // Menu events
    socket.on('menu-updated', (data) => {
      if (data.action === 'created' || data.action === 'updated') {
        dispatch(updateMenuItemInList(data.item));
      } else if (data.action === 'deleted') {
        dispatch(removeMenuItemFromList(data.item._id));
      }
    });

    // Table events
    socket.on('table-status-updated', (data) => {
      dispatch(updateTableInList(data));
    });

    // Inventory events
    socket.on('low-stock-alert', (item) => {
      dispatch(addLowStockItem(item));
      toast.error(`Low stock alert: ${item.name}`);
    });

    return () => {
      socket.removeAllListeners();
    };
  }, [dispatch]);
};

export const useTableSocket = (tableId: string) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const socket = socketService.connect();
    socketService.joinTable(tableId);

    socket.on('order-status-updated', (order) => {
      dispatch(updateOrder(order));
    });

    socket.on('order-confirmed', (order) => {
      dispatch(addOrder(order));
      toast.success('Order confirmed!');
    });

    socket.on('order-cancelled', (order) => {
      dispatch(removeOrder(order._id));
      toast.error('Order cancelled');
    });

    return () => {
      socket.removeAllListeners();
    };
  }, [dispatch, tableId]);
};

export const useWaiterSocket = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const socket = socketService.connect();
    socketService.joinWaiter();

    socket.on('new-order', (order) => {
      dispatch(addOrder(order));
      toast.success('New order received!');
    });

    socket.on('order-updated', (order) => {
      dispatch(updateOrder(order));
    });

    socket.on('order-cancelled', (order) => {
      dispatch(removeOrder(order._id));
      toast.error('Order cancelled');
    });

    socket.on('low-stock-alert', (item) => {
      dispatch(addLowStockItem(item));
      toast.error(`Low stock alert: ${item.name}`);
    });

    return () => {
      socket.removeAllListeners();
    };
  }, [dispatch]);
};

export const useKitchenSocket = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const socket = socketService.connect();
    socketService.joinKitchen();

    socket.on('new-order', (order) => {
      dispatch(addOrder(order));
      toast.success('New order for kitchen!');
    });

    socket.on('order-updated', (order) => {
      dispatch(updateOrder(order));
    });

    socket.on('order-cancelled', (order) => {
      dispatch(removeOrder(order._id));
      toast.error('Order cancelled');
    });

    return () => {
      socket.removeAllListeners();
    };
  }, [dispatch]);
};