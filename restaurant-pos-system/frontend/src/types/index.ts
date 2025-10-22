// User types
export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'admin' | 'waiter' | 'kitchen' | 'cashier';
  firstName: string;
  lastName: string;
  fullName: string;
  phone?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

// Menu types
export interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: 'starters' | 'main-course' | 'drinks' | 'desserts' | 'specials' | 'sides';
  subcategory?: string;
  image?: string;
  ingredients: string[];
  allergens: string[];
  dietary: string[];
  spiceLevel: 'mild' | 'medium' | 'hot' | 'extra-hot';
  preparationTime?: number;
  isAvailable: boolean;
  isSpecial: boolean;
  modifiers: MenuModifier[];
  nutritionalInfo?: NutritionalInfo;
  tags: string[];
  popularity: number;
  rating: {
    average: number;
    count: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MenuModifier {
  name: string;
  options: ModifierOption[];
}

export interface ModifierOption {
  name: string;
  price: number;
}

export interface NutritionalInfo {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sodium?: number;
}

// Order types
export interface Order {
  _id: string;
  orderNumber: string;
  table: Table;
  tableNumber: string;
  items: OrderItem[];
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled';
  customerCount: number;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'digital-wallet' | 'pending';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  assignedWaiter?: User;
  kitchenNotes?: string;
  customerNotes?: string;
  estimatedTime?: number;
  actualTime?: number;
  timestamps: {
    ordered: string;
    confirmed?: string;
    preparing?: string;
    ready?: string;
    served?: string;
    paid?: string;
  };
  sessionId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  _id: string;
  menuItem: MenuItem;
  quantity: number;
  price: number;
  modifiers: OrderModifier[];
  specialInstructions?: string;
  status: 'pending' | 'preparing' | 'ready' | 'served';
}

export interface OrderModifier {
  name: string;
  option: string;
  price: number;
}

// Table types
export interface Table {
  _id: string;
  tableNumber: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning' | 'out-of-service';
  location?: string;
  qrCode: string;
  currentSession?: {
    sessionId: string;
    startTime: string;
    customerCount: number;
  };
  assignedWaiter?: User;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Cart types
export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  modifiers: OrderModifier[];
  specialInstructions?: string;
}

export interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// Inventory types
export interface InventoryItem {
  _id: string;
  name: string;
  category: 'ingredients' | 'beverages' | 'supplies' | 'equipment';
  unit: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  reorderPoint: number;
  costPerUnit: number;
  supplier?: {
    name: string;
    contact: string;
    email: string;
  };
  expiryDate?: string;
  batchNumber?: string;
  location?: string;
  isActive: boolean;
  alerts: {
    lowStock: boolean;
    expiringSoon: boolean;
    expired: boolean;
  };
  lastRestocked?: string;
  lastUsed?: string;
  usageHistory: InventoryUsage[];
  createdAt: string;
  updatedAt: string;
}

export interface InventoryUsage {
  date: string;
  quantity: number;
  reason: 'order' | 'waste' | 'adjustment' | 'restock';
  orderId?: string;
  notes?: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items?: T[];
  orders?: T[];
  users?: T[];
  menuItems?: T[];
  pagination: {
    page: number;
    pages: number;
    total: number;
    limit: number;
  };
}

// Socket types
export interface SocketEvents {
  'new-order': (order: Order) => void;
  'order-update': (data: { order: Order; oldStatus: string; newStatus: string }) => void;
  'order-item-update': (data: { order: Order; itemId: string; oldStatus: string; newStatus: string }) => void;
  'order-cancelled': (order: Order) => void;
  'assistance-request': (data: { table: Table; message: string; sessionId?: string; timestamp: string }) => void;
  'bill-request': (data: { table: Table; sessionId?: string; timestamp: string }) => void;
  'table-update': (table: Table) => void;
  'table-status-update': (data: { table: Table; oldStatus: string; newStatus: string }) => void;
  'table-waiter-assigned': (table: Table) => void;
  'menu-update': (data: { type: string; menuItem: MenuItem }) => void;
  'inventory-alert': (data: { type: string; item: InventoryItem }) => void;
}

// Theme types
export interface ThemeState {
  isDark: boolean;
  language: 'en' | 'es' | 'fr';
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

// Report types
export interface SalesReport {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    period: string;
  };
  salesByPeriod: Array<{
    _id: any;
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
  }>;
}

export interface PopularItem {
  _id: string;
  name: string;
  category: string;
  price: number;
  totalQuantity: number;
  totalRevenue: number;
  orderCount: number;
}

export interface TablePerformance {
  _id: string;
  tableNumber: string;
  location?: string;
  capacity: number;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  revenuePerSeat: number;
}