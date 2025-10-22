import { apiService } from './api';
import { InventoryItem, PaginatedResponse } from '../types';

interface InventoryResponse extends PaginatedResponse<InventoryItem> {
  items: InventoryItem[];
}

interface InventoryAlertsResponse {
  lowStock: InventoryItem[];
  expiringSoon: InventoryItem[];
  expired: InventoryItem[];
  totalAlerts: number;
}

interface InventoryStatsResponse {
  totalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  expiredItems: number;
  totalValue: number;
  categoryBreakdown: Array<{
    _id: string;
    count: number;
    totalValue: number;
  }>;
}

class InventoryService {
  async getInventoryItems(params: {
    category?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  } = {}): Promise<InventoryResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return apiService.get(`/inventory?${queryParams.toString()}`);
  }

  async getInventoryItem(id: string): Promise<{ item: InventoryItem }> {
    return apiService.get(`/inventory/${id}`);
  }

  async createInventoryItem(itemData: Partial<InventoryItem>): Promise<{ message: string; item: InventoryItem }> {
    return apiService.post('/inventory', itemData);
  }

  async updateInventoryItem(id: string, itemData: Partial<InventoryItem>): Promise<{ message: string; item: InventoryItem }> {
    return apiService.put(`/inventory/${id}`, itemData);
  }

  async updateStock(id: string, data: {
    type: 'in' | 'out' | 'adjustment' | 'waste';
    quantity: number;
    reason?: string;
  }): Promise<{ message: string; item: InventoryItem; movement: any }> {
    return apiService.post(`/inventory/${id}/stock`, data);
  }

  async getInventoryAlerts(): Promise<InventoryAlertsResponse> {
    return apiService.get('/inventory/alerts/all');
  }

  async getInventoryStats(): Promise<InventoryStatsResponse> {
    return apiService.get('/inventory/stats/overview');
  }

  async getMovementHistory(params: {
    itemId?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    movements: Array<{
      itemName: string;
      category: string;
      unit: string;
      movement: {
        _id: string;
        type: string;
        quantity: number;
        reason?: string;
        date: string;
        user?: {
          firstName: string;
          lastName: string;
        };
      };
    }>;
    currentPage: number;
    limit: number;
  }> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return apiService.get(`/inventory/movements/history?${queryParams.toString()}`);
  }

  async deleteInventoryItem(id: string): Promise<{ message: string }> {
    return apiService.delete(`/inventory/${id}`);
  }

  // Helper methods
  getStockStatusColor(status: string): string {
    switch (status) {
      case 'in-stock':
        return 'bg-green-100 text-green-800';
      case 'low-stock':
        return 'bg-yellow-100 text-yellow-800';
      case 'out-of-stock':
        return 'bg-red-100 text-red-800';
      case 'overstocked':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStockStatusIcon(status: string): string {
    switch (status) {
      case 'in-stock':
        return '✅';
      case 'low-stock':
        return '⚠️';
      case 'out-of-stock':
        return '❌';
      case 'overstocked':
        return '📦';
      default:
        return '❓';
    }
  }

  formatInventoryItemForDisplay(item: InventoryItem): {
    name: string;
    category: string;
    currentStock: string;
    stockStatus: string;
    value: string;
    expiryStatus?: string;
  } {
    const value = (item.currentStock * item.costPerUnit).toFixed(2);
    
    let expiryStatus: string | undefined;
    if (item.daysUntilExpiry !== null && item.daysUntilExpiry !== undefined) {
      if (item.daysUntilExpiry <= 0) {
        expiryStatus = 'Expired';
      } else if (item.daysUntilExpiry <= 7) {
        expiryStatus = `Expires in ${item.daysUntilExpiry} days`;
      }
    }

    return {
      name: item.name,
      category: item.category,
      currentStock: `${item.currentStock} ${item.unit}`,
      stockStatus: item.stockStatus,
      value: `$${value}`,
      expiryStatus,
    };
  }

  // Calculate reorder quantity
  calculateReorderQuantity(item: InventoryItem): number {
    const safetyStock = Math.ceil(item.minimumStock * 0.2); // 20% safety buffer
    const reorderPoint = item.minimumStock + safetyStock;
    
    if (item.currentStock <= reorderPoint) {
      return item.maximumStock - item.currentStock;
    }
    
    return 0;
  }

  // Get items that need reordering
  async getItemsNeedingReorder(): Promise<InventoryItem[]> {
    const response = await this.getInventoryItems({ status: 'low-stock' });
    return response.items.filter(item => this.calculateReorderQuantity(item) > 0);
  }

  // Format stock movement for display
  formatStockMovement(movement: any): {
    type: string;
    quantity: string;
    reason?: string;
    date: string;
    user?: string;
    typeColor: string;
  } {
    let typeColor = 'bg-gray-100 text-gray-800';
    
    switch (movement.type) {
      case 'in':
        typeColor = 'bg-green-100 text-green-800';
        break;
      case 'out':
        typeColor = 'bg-red-100 text-red-800';
        break;
      case 'adjustment':
        typeColor = 'bg-blue-100 text-blue-800';
        break;
      case 'waste':
        typeColor = 'bg-orange-100 text-orange-800';
        break;
    }

    return {
      type: movement.type.toUpperCase(),
      quantity: `${movement.quantity}`,
      reason: movement.reason,
      date: new Date(movement.date).toLocaleDateString(),
      user: movement.user ? `${movement.user.firstName} ${movement.user.lastName}` : undefined,
      typeColor,
    };
  }
}

export const inventoryService = new InventoryService();
export default inventoryService;