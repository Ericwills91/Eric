// User types
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'waiter' | 'kitchen' | 'cashier';
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

// Menu types
export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountedPrice?: number;
  category: 'starters' | 'main-course' | 'drinks' | 'desserts' | 'specials' | 'sides' | 'salads' | 'soups';
  subcategory?: string;
  image?: string;
  ingredients: string[];
  allergens: string[];
  dietary: string[];
  spicyLevel: number;
  preparationTime: number;
  calories?: number;
  isAvailable: boolean;
  isSpecial: boolean;
  discountPercentage: number;
  modifiers: MenuModifier[];
  nutritionInfo?: NutritionInfo;
  popularity: number;
  ratings: {
    average: number;
    count: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MenuModifier {
  name: string;
  options: ModifierOption[];
  required: boolean;
  multiSelect: boolean;
}

export interface ModifierOption {
  name: string;
  price: number;
}

export interface NutritionInfo {
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

// Table types
export interface Table {
  _id: string;
  tableNumber: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
  qrCode?: string;
  location: 'indoor' | 'outdoor' | 'private' | 'bar';
  currentSession: {
    sessionId?: string;
    startTime?: string;
    customerCount: number;
  };
  assignedWaiter?: User;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Order types
export interface Order {
  _id: string;
  orderNumber: string;
  table: Table;
  sessionId: string;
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
  estimatedTime?: number;
  actualTime?: number;
  customerRating?: number;
  customerFeedback?: string;
  isRushOrder: boolean;
  timestamps: {
    ordered: string;
    confirmed?: string;
    preparing?: string;
    ready?: string;
    served?: string;
    paid?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  _id: string;
  menuItem: MenuItem;
  quantity: number;
  price: number;
  modifiers: SelectedModifier[];
  specialInstructions?: string;
  status: 'pending' | 'preparing' | 'ready' | 'served';
}

export interface SelectedModifier {
  name: string;
  selectedOptions: {
    name: string;
    price: number;
  }[];
}

// Cart types
export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  modifiers: SelectedModifier[];
  specialInstructions?: string;
  totalPrice: number;
}

// Inventory types
export interface InventoryItem {
  _id: string;
  name: string;
  description?: string;
  category: 'ingredients' | 'beverages' | 'supplies' | 'equipment' | 'cleaning';
  unit: 'kg' | 'g' | 'l' | 'ml' | 'pieces' | 'boxes' | 'bottles' | 'cans';
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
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
  lastRestocked?: string;
  stockMovements: StockMovement[];
  alerts: {
    lowStock: boolean;
    expiringSoon: boolean;
    expired: boolean;
  };
  stockStatus: 'in-stock' | 'low-stock' | 'out-of-stock' | 'overstocked';
  daysUntilExpiry?: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  _id: string;
  type: 'in' | 'out' | 'adjustment' | 'waste';
  quantity: number;
  reason?: string;
  date: string;
  user?: User;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items?: T[];
  orders?: T[];
  menuItems?: T[];
  tables?: T[];
  users?: T[];
  totalPages: number;
  currentPage: number;
  total: number;
}

// Socket types
export interface SocketEvents {
  'new-order': (data: { order: Order }) => void;
  'order-status-updated': (data: { orderId: string; status: string; tableNumber: string }) => void;
  'table-status-updated': (data: { tableNumber: string; status: string; table: Table }) => void;
  'menu-item-availability-updated': (data: { menuItemId: string; isAvailable: boolean }) => void;
  'assistance-request': (data: AssistanceRequest) => void;
  'kitchen-order-updated': (data: { orderId: string; status: string }) => void;
  'inventory-alert': (data: InventoryAlert) => void;
}

export interface AssistanceRequest {
  tableNumber: string;
  requestType: 'waiter' | 'bill' | 'complaint' | 'other';
  message?: string;
  timestamp: string;
  table: Table;
}

export interface InventoryAlert {
  itemId: string;
  name: string;
  currentStock: number;
  minimumStock: number;
  alertType: 'low-stock' | 'out-of-stock' | 'expiring-soon' | 'expired';
}

// Analytics types
export interface DashboardStats {
  todayStats: {
    orders: number;
    revenue: number;
    averageOrderValue: number;
    activeOrders: number;
  };
  tableStats: {
    totalTables: number;
    occupiedTables: number;
    occupancyRate: number;
  };
  recentOrders: Order[];
}

export interface SalesAnalytics {
  period: string;
  salesByDay: Array<{
    _id: { year: number; month: number; day: number };
    totalSales: number;
    orderCount: number;
    averageOrder: number;
  }>;
  salesByHour: Array<{
    _id: number;
    totalSales: number;
    orderCount: number;
  }>;
  paymentMethods: Array<{
    _id: string;
    count: number;
    total: number;
  }>;
  summary: {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    totalTax: number;
  };
}

// Theme types
export type Theme = 'light' | 'dark' | 'system';

// Language types
export type Language = 'en' | 'es' | 'fr' | 'de' | 'it';

// App State types
export interface AppState {
  theme: Theme;
  language: Language;
  isOnline: boolean;
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: {
    label: string;
    handler: () => void;
  };
}