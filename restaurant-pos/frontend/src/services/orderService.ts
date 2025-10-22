import { apiService } from './api';
import { Order, PaginatedResponse } from '../types';

interface OrdersResponse extends PaginatedResponse<Order> {
  orders: Order[];
}

interface CreateOrderData {
  tableNumber: string;
  sessionId: string;
  items: Array<{
    menuItemId: string;
    quantity: number;
    modifiers?: Array<{
      name: string;
      selectedOptions: string[];
    }>;
    specialInstructions?: string;
  }>;
  customerCount: number;
  specialInstructions?: string;
}

class OrderService {
  async createOrder(orderData: CreateOrderData): Promise<{ message: string; order: Order; estimatedTime: number }> {
    return apiService.post('/orders', orderData);
  }

  async getOrders(params: {
    status?: string | string[];
    tableNumber?: string;
    date?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  } = {}): Promise<OrdersResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach(v => queryParams.append(key, v));
        } else {
          queryParams.append(key, value.toString());
        }
      }
    });

    return apiService.get(`/orders?${queryParams.toString()}`);
  }

  async getOrder(id: string): Promise<{ order: Order }> {
    return apiService.get(`/orders/${id}`);
  }

  async updateOrderStatus(id: string, data: {
    status?: string;
    itemStatuses?: Array<{ itemId: string; status: string }>;
  }): Promise<{ message: string; order: Order }> {
    return apiService.put(`/orders/${id}/status`, data);
  }

  async getTableOrders(tableNumber: string, sessionId: string): Promise<{ orders: Order[] }> {
    return apiService.get(`/orders/table/${tableNumber}?sessionId=${sessionId}`);
  }

  async getKitchenQueue(status: string[] = ['confirmed', 'preparing']): Promise<{ orders: Order[] }> {
    const queryParams = new URLSearchParams();
    status.forEach(s => queryParams.append('status', s));
    
    return apiService.get(`/orders/kitchen/queue?${queryParams.toString()}`);
  }

  async updatePaymentStatus(id: string, data: {
    paymentMethod: string;
    paymentStatus: string;
  }): Promise<{ message: string; order: Order }> {
    return apiService.put(`/orders/${id}/payment`, data);
  }

  async addFeedback(id: string, data: {
    rating: number;
    feedback?: string;
  }): Promise<{ message: string; order: Order }> {
    return apiService.post(`/orders/${id}/feedback`, data);
  }

  async toggleRushOrder(id: string, isRushOrder: boolean): Promise<{ message: string; order: Order }> {
    return apiService.put(`/orders/${id}/rush`, { isRushOrder });
  }

  // Helper methods for order calculations
  calculateOrderTotal(items: Array<{
    price: number;
    quantity: number;
    modifiers?: Array<{
      selectedOptions: Array<{ price: number }>;
    }>;
  }>): { subtotal: number; tax: number; total: number } {
    const subtotal = items.reduce((sum, item) => {
      let itemPrice = item.price;
      
      // Add modifier prices
      if (item.modifiers) {
        item.modifiers.forEach(modifier => {
          modifier.selectedOptions.forEach(option => {
            itemPrice += option.price;
          });
        });
      }
      
      return sum + (itemPrice * item.quantity);
    }, 0);

    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: Math.round(total * 100) / 100,
    };
  }

  // Format order for display
  formatOrderForDisplay(order: Order): {
    orderNumber: string;
    tableNumber: string;
    status: string;
    total: string;
    itemCount: number;
    estimatedTime?: string;
  } {
    return {
      orderNumber: order.orderNumber,
      tableNumber: order.table.tableNumber,
      status: order.status,
      total: `$${order.total.toFixed(2)}`,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      estimatedTime: order.estimatedTime ? `${order.estimatedTime} min` : undefined,
    };
  }

  // Get order status color
  getOrderStatusColor(status: string): string {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'preparing':
        return 'bg-orange-100 text-orange-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'served':
        return 'bg-gray-100 text-gray-800';
      case 'paid':
        return 'bg-emerald-100 text-emerald-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}

export const orderService = new OrderService();
export default orderService;