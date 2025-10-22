import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Theme, Language, Notification } from '../../types';

interface AppState {
  theme: Theme;
  language: Language;
  isOnline: boolean;
  notifications: Notification[];
  sidebarOpen: boolean;
  loading: {
    global: boolean;
    message?: string;
  };
}

const initialState: AppState = {
  theme: (localStorage.getItem('theme') as Theme) || 'system',
  language: (localStorage.getItem('language') as Language) || 'en',
  isOnline: navigator.onLine,
  notifications: [],
  sidebarOpen: false,
  loading: {
    global: false,
  },
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
      
      // Apply theme to document
      const root = document.documentElement;
      if (action.payload === 'dark') {
        root.classList.add('dark');
      } else if (action.payload === 'light') {
        root.classList.remove('dark');
      } else {
        // System theme
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    },
    
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
      localStorage.setItem('language', action.payload);
    },
    
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
    
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp' | 'read'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        read: false,
      };
      state.notifications.unshift(notification);
      
      // Keep only last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50);
      }
    },
    
    markNotificationAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        notification.read = true;
      }
    },
    
    markAllNotificationsAsRead: (state) => {
      state.notifications.forEach(notification => {
        notification.read = true;
      });
    },
    
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    
    clearNotifications: (state) => {
      state.notifications = [];
    },
    
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    
    setGlobalLoading: (state, action: PayloadAction<{ loading: boolean; message?: string }>) => {
      state.loading.global = action.payload.loading;
      state.loading.message = action.payload.message;
    },
    
    // Socket event handlers
    handleSocketConnect: (state) => {
      state.isOnline = true;
    },
    
    handleSocketDisconnect: (state) => {
      state.isOnline = false;
    },
    
    handleNewOrder: (state, action: PayloadAction<any>) => {
      state.notifications.unshift({
        id: Date.now().toString(),
        type: 'info',
        title: 'New Order',
        message: `New order from Table ${action.payload.order.table.tableNumber}`,
        timestamp: new Date().toISOString(),
        read: false,
      });
    },
    
    handleOrderStatusUpdate: (state, action: PayloadAction<any>) => {
      const { status, tableNumber } = action.payload;
      let message = '';
      let type: 'info' | 'success' | 'warning' | 'error' = 'info';
      
      switch (status) {
        case 'ready':
          message = `Order for Table ${tableNumber} is ready`;
          type = 'success';
          break;
        case 'served':
          message = `Order for Table ${tableNumber} has been served`;
          type = 'success';
          break;
        case 'cancelled':
          message = `Order for Table ${tableNumber} has been cancelled`;
          type = 'warning';
          break;
        default:
          message = `Order status updated for Table ${tableNumber}`;
      }
      
      state.notifications.unshift({
        id: Date.now().toString(),
        type,
        title: 'Order Update',
        message,
        timestamp: new Date().toISOString(),
        read: false,
      });
    },
    
    handleAssistanceRequest: (state, action: PayloadAction<any>) => {
      const { tableNumber, requestType } = action.payload;
      state.notifications.unshift({
        id: Date.now().toString(),
        type: 'warning',
        title: 'Assistance Request',
        message: `Table ${tableNumber} needs ${requestType}`,
        timestamp: new Date().toISOString(),
        read: false,
      });
    },
    
    handleInventoryAlert: (state, action: PayloadAction<any>) => {
      const { name, alertType } = action.payload;
      let message = '';
      
      switch (alertType) {
        case 'low-stock':
          message = `${name} is running low on stock`;
          break;
        case 'out-of-stock':
          message = `${name} is out of stock`;
          break;
        case 'expiring-soon':
          message = `${name} is expiring soon`;
          break;
        case 'expired':
          message = `${name} has expired`;
          break;
        default:
          message = `Inventory alert for ${name}`;
      }
      
      state.notifications.unshift({
        id: Date.now().toString(),
        type: 'warning',
        title: 'Inventory Alert',
        message,
        timestamp: new Date().toISOString(),
        read: false,
      });
    },
  },
});

export const {
  setTheme,
  setLanguage,
  setOnlineStatus,
  addNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
  clearNotifications,
  toggleSidebar,
  setSidebarOpen,
  setGlobalLoading,
  handleSocketConnect,
  handleSocketDisconnect,
  handleNewOrder,
  handleOrderStatusUpdate,
  handleAssistanceRequest,
  handleInventoryAlert,
} = appSlice.actions;

export default appSlice.reducer;