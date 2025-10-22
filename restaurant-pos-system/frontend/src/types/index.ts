export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'waiter' | 'kitchen' | 'cashier';
  lastLogin?: string;
}

export interface Table {
  _id: string;
  tableNumber: number;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  currentOrder?: Order;
  qrCode: string;
  location?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: 'starters' | 'main-course' | 'drinks' | 'desserts' | 'specials' | 'beverages';
  image?: string;
  isAvailable: boolean;
  preparationTime: number;
  modifiers?: MenuModifier[];
  allergens?: string[];
  calories?: number;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isSpicy: boolean;
  tags?: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuModifier {
  name: string;
  options: {
    name: string;
    price: number;
  }[];
}

export interface OrderItem {
  _id?: string;
  menuItem: MenuItem | string;
  quantity: number;
  price: number;
  modifiers: {
    name: string;
    option: string;
    price: number;
  }[];
  specialInstructions?: string;
  status: 'pending' | 'preparing' | 'ready' | 'served';
}

export interface Order {
  _id: string;
  orderNumber: string;
  table: Table | string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  paymentMethod?: 'cash' | 'card' | 'digital-wallet';
  customerNotes?: string;
  waiterNotes?: string;
  kitchenNotes?: string;
  estimatedTime: number;
  actualTime?: number;
  servedBy?: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  _id: string;
  name: string;
  category: 'ingredients' | 'beverages' | 'supplies' | 'equipment';
  currentStock: number;
  minimumStock: number;
  unit: 'kg' | 'g' | 'l' | 'ml' | 'pieces' | 'boxes' | 'bottles';
  costPerUnit: number;
  supplier?: {
    name: string;
    contact: string;
    email: string;
  };
  lastRestocked?: string;
  expiryDate?: string;
  isLowStock: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  modifiers: {
    name: string;
    option: string;
    price: number;
  }[];
  specialInstructions?: string;
  price: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  count?: number;
  errors?: any[];
}

export interface SalesReport {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
  };
  topSellingItems: {
    name: string;
    category: string;
    quantity: number;
    revenue: number;
  }[];
  categorySales: {
    [category: string]: {
      quantity: number;
      revenue: number;
    };
  };
  hourlySales: {
    hour: number;
    orders: number;
    revenue: number;
  }[];
}

export interface TablePerformance {
  tableNumber: number;
  capacity: number;
  orders: number;
  revenue: number;
  averageOrderValue: number;
  averageTime: number;
}

export interface InventoryReport {
  summary: {
    totalItems: number;
    lowStockItems: number;
    totalValue: number;
  };
  lowStockItems: InventoryItem[];
  categoryBreakdown: {
    [category: string]: {
      count: number;
      totalValue: number;
      lowStockCount: number;
    };
  };
}

export interface DashboardData {
  todayRevenue: number;
  todayOrders: number;
  activeOrders: number;
  tableStatus: {
    available: number;
    occupied: number;
    reserved: number;
    cleaning: number;
  };
  lowStockCount: number;
  activeOrdersList: Order[];
}