import { io, Socket } from 'socket.io-client';
import { SocketEvents } from '../types';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(userRole?: string): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
    });

    this.setupEventListeners(userRole);
    return this.socket;
  }

  private setupEventListeners(userRole?: string) {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.reconnectAttempts = 0;

      // Join appropriate room based on user role
      if (userRole) {
        this.joinRoom(this.getRoomName(userRole));
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from server:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Reconnected after', attemptNumber, 'attempts');
      this.reconnectAttempts = 0;
    });
  }

  private getRoomName(userRole: string): string {
    switch (userRole) {
      case 'waiter':
      case 'admin':
      case 'cashier':
        return 'waiters';
      case 'kitchen':
        return 'kitchen';
      default:
        return 'general';
    }
  }

  joinRoom(room: string) {
    if (this.socket?.connected) {
      this.socket.emit('join-room', room);
    }
  }

  joinTableRoom(tableNumber: string) {
    if (this.socket?.connected) {
      this.socket.emit('join-room', `table-${tableNumber}`);
    }
  }

  // Order events
  onNewOrder(callback: SocketEvents['new-order']) {
    this.socket?.on('new-order', callback);
  }

  onOrderUpdate(callback: SocketEvents['order-update']) {
    this.socket?.on('order-update', callback);
  }

  onOrderItemUpdate(callback: SocketEvents['order-item-update']) {
    this.socket?.on('order-item-update', callback);
  }

  onOrderCancelled(callback: SocketEvents['order-cancelled']) {
    this.socket?.on('order-cancelled', callback);
  }

  emitOrderUpdate(data: any) {
    this.socket?.emit('order-update', data);
  }

  emitNewOrder(orderData: any) {
    this.socket?.emit('new-order', orderData);
  }

  // Table events
  onTableUpdate(callback: SocketEvents['table-update']) {
    this.socket?.on('table-update', callback);
  }

  onTableStatusUpdate(callback: SocketEvents['table-status-update']) {
    this.socket?.on('table-status-update', callback);
  }

  onTableWaiterAssigned(callback: SocketEvents['table-waiter-assigned']) {
    this.socket?.on('table-waiter-assigned', callback);
  }

  // Assistance and bill requests
  onAssistanceRequest(callback: SocketEvents['assistance-request']) {
    this.socket?.on('assistance-request', callback);
  }

  onBillRequest(callback: SocketEvents['bill-request']) {
    this.socket?.on('bill-request', callback);
  }

  emitAssistanceRequest(data: any) {
    this.socket?.emit('assistance-request', data);
  }

  emitBillRequest(data: any) {
    this.socket?.emit('bill-request', data);
  }

  // Menu events
  onMenuUpdate(callback: SocketEvents['menu-update']) {
    this.socket?.on('menu-update', callback);
  }

  // Inventory events
  onInventoryAlert(callback: SocketEvents['inventory-alert']) {
    this.socket?.on('inventory-alert', callback);
  }

  // Remove event listeners
  off(event: string, callback?: Function) {
    if (callback) {
      this.socket?.off(event, callback);
    } else {
      this.socket?.off(event);
    }
  }

  // Disconnect
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Get connection status
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Get socket instance
  getSocket(): Socket | null {
    return this.socket;
  }
}

export const socketService = new SocketService();
export default socketService;