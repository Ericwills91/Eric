import { apiService } from './api';
import { Table, PaginatedResponse } from '../types';

interface TablesResponse extends PaginatedResponse<Table> {
  tables: Table[];
}

interface TableStatsResponse {
  totalTables: number;
  availableTables: number;
  occupiedTables: number;
  reservedTables: number;
  cleaningTables: number;
  occupancyRate: number;
}

class TableService {
  async getTables(params: {
    status?: string;
    location?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<TablesResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return apiService.get(`/tables?${queryParams.toString()}`);
  }

  async getTable(tableNumber: string): Promise<{ table: Table }> {
    return apiService.get(`/tables/${tableNumber}`);
  }

  async createTable(tableData: {
    tableNumber: string;
    capacity: number;
    location: string;
  }): Promise<{ message: string; table: Table }> {
    return apiService.post('/tables', tableData);
  }

  async updateTable(id: string, data: {
    capacity?: number;
    location?: string;
    status?: string;
    assignedWaiter?: string;
  }): Promise<{ message: string; table: Table }> {
    return apiService.put(`/tables/${id}`, data);
  }

  async startSession(tableNumber: string, customerCount: number): Promise<{
    message: string;
    sessionId: string;
    table: {
      tableNumber: string;
      capacity: number;
      sessionId: string;
    };
  }> {
    return apiService.post(`/tables/${tableNumber}/session`, { customerCount });
  }

  async endSession(tableNumber: string): Promise<{ message: string; table: Table }> {
    return apiService.put(`/tables/${tableNumber}/session/end`);
  }

  async updateTableStatus(tableNumber: string, status: string): Promise<{ message: string; table: Table }> {
    return apiService.put(`/tables/${tableNumber}/status`, { status });
  }

  async getTableQRCode(tableNumber: string): Promise<{
    qrCode: string;
    tableNumber: string;
    url: string;
  }> {
    return apiService.get(`/tables/${tableNumber}/qr`);
  }

  async getTableStats(): Promise<TableStatsResponse> {
    return apiService.get('/tables/stats/overview');
  }

  async deleteTable(id: string): Promise<{ message: string }> {
    return apiService.delete(`/tables/${id}`);
  }

  // Helper methods
  getTableStatusColor(status: string): string {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'occupied':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'reserved':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cleaning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'maintenance':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  getTableStatusIcon(status: string): string {
    switch (status) {
      case 'available':
        return '✅';
      case 'occupied':
        return '🔴';
      case 'reserved':
        return '🔵';
      case 'cleaning':
        return '🧹';
      case 'maintenance':
        return '🔧';
      default:
        return '❓';
    }
  }

  formatTableForDisplay(table: Table): {
    tableNumber: string;
    capacity: string;
    status: string;
    location: string;
    occupiedTime?: string;
    customerCount?: number;
  } {
    let occupiedTime: string | undefined;
    
    if (table.currentSession.startTime) {
      const startTime = new Date(table.currentSession.startTime);
      const now = new Date();
      const diffMs = now.getTime() - startTime.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      
      occupiedTime = `${diffHours}h ${diffMinutes}m`;
    }

    return {
      tableNumber: table.tableNumber,
      capacity: `${table.capacity} seats`,
      status: table.status,
      location: table.location,
      occupiedTime,
      customerCount: table.currentSession.customerCount,
    };
  }

  // Validate table session
  isValidSession(table: Table, sessionId: string): boolean {
    return table.currentSession.sessionId === sessionId && table.status === 'occupied';
  }

  // Get available tables
  async getAvailableTables(): Promise<{ tables: Table[] }> {
    return this.getTables({ status: 'available' });
  }

  // Get occupied tables
  async getOccupiedTables(): Promise<{ tables: Table[] }> {
    return this.getTables({ status: 'occupied' });
  }
}

export const tableService = new TableService();
export default tableService;