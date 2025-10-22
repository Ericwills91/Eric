import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;

  connect(): Socket {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        transports: ['websocket'],
        autoConnect: true,
      });
    }
    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  // Join table room
  joinTable(tableId: string): void {
    if (this.socket) {
      this.socket.emit('join-table', tableId);
    }
  }

  // Join waiter room
  joinWaiter(): void {
    if (this.socket) {
      this.socket.emit('join-waiter');
    }
  }

  // Join kitchen room
  joinKitchen(): void {
    if (this.socket) {
      this.socket.emit('join-kitchen');
    }
  }

  // Listen for new orders
  onNewOrder(callback: (order: any) => void): void {
    if (this.socket) {
      this.socket.on('new-order', callback);
    }
  }

  // Listen for order updates
  onOrderUpdate(callback: (order: any) => void): void {
    if (this.socket) {
      this.socket.on('order-updated', callback);
    }
  }

  // Listen for order status updates
  onOrderStatusUpdate(callback: (order: any) => void): void {
    if (this.socket) {
      this.socket.on('order-status-updated', callback);
    }
  }

  // Listen for menu updates
  onMenuUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('menu-updated', callback);
    }
  }

  // Listen for table status updates
  onTableStatusUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('table-status-updated', callback);
    }
  }

  // Listen for low stock alerts
  onLowStockAlert(callback: (item: any) => void): void {
    if (this.socket) {
      this.socket.on('low-stock-alert', callback);
    }
  }

  // Listen for payment updates
  onPaymentUpdate(callback: (order: any) => void): void {
    if (this.socket) {
      this.socket.on('payment-updated', callback);
    }
  }

  // Listen for order cancellation
  onOrderCancelled(callback: (order: any) => void): void {
    if (this.socket) {
      this.socket.on('order-cancelled', callback);
    }
  }

  // Listen for order confirmation
  onOrderConfirmed(callback: (order: any) => void): void {
    if (this.socket) {
      this.socket.on('order-confirmed', callback);
    }
  }

  // Remove all listeners
  removeAllListeners(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

export default new SocketService();