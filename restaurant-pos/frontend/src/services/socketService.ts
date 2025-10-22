import { io, Socket } from 'socket.io-client';
import { store } from '../store';
import {
  handleSocketConnect,
  handleSocketDisconnect,
  handleNewOrder,
  handleOrderStatusUpdate,
  handleAssistanceRequest,
  handleInventoryAlert,
} from '../store/slices/appSlice';
import { updateOrderInList, addNewOrder } from '../store/slices/orderSlice';
import { updateTableStatusInList } from '../store/slices/tableSlice';
import { updateMenuItemInList } from '../store/slices/menuSlice';
import { addInventoryAlert } from '../store/slices/inventorySlice';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(url: string = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000'): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(url, {
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: this.maxReconnectAttempts,
      timeout: 20000,
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.reconnectAttempts = 0;
      store.dispatch(handleSocketConnect());
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from server:', reason);
      store.dispatch(handleSocketDisconnect());
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
      }
    });

    // Order events
    this.socket.on('new-order', (data) => {
      console.log('New order received:', data);
      store.dispatch(handleNewOrder(data));
      store.dispatch(addNewOrder(data.order));
    });

    this.socket.on('order-status-updated', (data) => {
      console.log('Order status updated:', data);
      store.dispatch(handleOrderStatusUpdate(data));
    });

    this.socket.on('order-update', (data) => {
      store.dispatch(updateOrderInList(data.order));
    });

    this.socket.on('kitchen-order-updated', (data) => {
      store.dispatch(updateOrderInList(data.order));
    });

    this.socket.on('waiter-order-updated', (data) => {
      store.dispatch(updateOrderInList(data.order));
    });

    this.socket.on('admin-order-updated', (data) => {
      store.dispatch(updateOrderInList(data.order));
    });

    this.socket.on('order-ready', (data) => {
      store.dispatch(updateOrderInList(data.order));
    });

    // Table events
    this.socket.on('table-status-updated', (data) => {
      console.log('Table status updated:', data);
      store.dispatch(updateTableStatusInList({
        tableNumber: data.tableNumber,
        status: data.status,
      }));
    });

    this.socket.on('table-session-started', (data) => {
      console.log('Table session started:', data);
    });

    this.socket.on('table-session-ended', (data) => {
      console.log('Table session ended:', data);
    });

    // Menu events
    this.socket.on('menu-item-updated', (data) => {
      store.dispatch(updateMenuItemInList(data.menuItem));
    });

    this.socket.on('menu-item-availability-updated', (data) => {
      store.dispatch(updateMenuItemInList(data.menuItem));
    });

    // Assistance requests
    this.socket.on('assistance-request', (data) => {
      console.log('Assistance request:', data);
      store.dispatch(handleAssistanceRequest(data));
    });

    this.socket.on('priority-assistance-request', (data) => {
      console.log('Priority assistance request:', data);
      store.dispatch(handleAssistanceRequest(data));
    });

    // Inventory events
    this.socket.on('inventory-alert', (data) => {
      console.log('Inventory alert:', data);
      store.dispatch(handleInventoryAlert(data));
      store.dispatch(addInventoryAlert(data));
    });

    // Kitchen events
    this.socket.on('kitchen-item-ready', (data) => {
      console.log('Kitchen item ready:', data);
    });

    this.socket.on('rush-order-updated', (data) => {
      console.log('Rush order updated:', data);
    });

    // Payment events
    this.socket.on('payment-updated', (data) => {
      console.log('Payment updated:', data);
    });

    // Generic error handling
    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  // Room management
  joinTable(tableNumber: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join-table', tableNumber);
    }
  }

  joinKitchen(): void {
    if (this.socket?.connected) {
      this.socket.emit('join-kitchen');
    }
  }

  joinWaiter(waiterId?: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join-waiter', waiterId);
    }
  }

  joinAdmin(): void {
    if (this.socket?.connected) {
      this.socket.emit('join-admin');
    }
  }

  // Order management
  updateOrderStatus(data: {
    orderId: string;
    status?: string;
    itemStatuses?: Array<{ itemId: string; status: string }>;
  }): void {
    if (this.socket?.connected) {
      this.socket.emit('update-order-status', data);
    }
  }

  // Table management
  updateTableStatus(data: { tableNumber: string; status: string }): void {
    if (this.socket?.connected) {
      this.socket.emit('update-table-status', data);
    }
  }

  // Menu management
  updateMenuAvailability(data: { menuItemId: string; isAvailable: boolean }): void {
    if (this.socket?.connected) {
      this.socket.emit('update-menu-availability', data);
    }
  }

  // Customer assistance
  requestAssistance(data: {
    tableNumber: string;
    requestType: 'waiter' | 'bill' | 'complaint' | 'other';
    message?: string;
  }): void {
    if (this.socket?.connected) {
      this.socket.emit('request-assistance', data);
    }
  }

  // Kitchen operations
  markItemReady(data: { orderId: string; itemId: string }): void {
    if (this.socket?.connected) {
      this.socket.emit('kitchen-item-ready', data);
    }
  }

  // Notifications
  sendNotification(data: {
    type: string;
    target: 'all' | 'kitchen' | 'waiter' | 'admin' | string;
    message: string;
    data?: any;
  }): void {
    if (this.socket?.connected) {
      this.socket.emit('send-notification', data);
    }
  }

  // Connection management
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Event listeners for components
  on(event: string, callback: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // One-time event listeners
  once(event: string, callback: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.once(event, callback);
    }
  }
}

export const socketService = new SocketService();
export default socketService;