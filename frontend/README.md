# Restaurant POS Frontend

Modern, responsive React application for the Restaurant POS System with real-time updates.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Login.jsx              # Authentication page
│   │   ├── CustomerTablet.jsx     # Customer ordering interface
│   │   ├── WaiterDashboard.jsx    # Waiter management interface
│   │   ├── KitchenDisplay.jsx     # Kitchen order queue
│   │   └── AdminDashboard.jsx     # Admin management panel
│   ├── redux/
│   │   ├── store.js               # Redux store configuration
│   │   └── slices/
│   │       ├── authSlice.js       # Authentication state
│   │       ├── menuSlice.js       # Menu items state
│   │       ├── orderSlice.js      # Orders state
│   │       ├── tableSlice.js      # Tables state
│   │       ├── cartSlice.js       # Shopping cart state
│   │       └── themeSlice.js      # Theme & settings
│   ├── utils/
│   │   ├── api.js                 # Axios configuration
│   │   └── socket.js              # Socket.io client
│   ├── App.jsx                    # Main app component
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

## 🎨 Pages & Routes

### Public Routes
- `/login` - Authentication page
- `/table/:qrCode` - Customer tablet interface (no auth required)

### Protected Routes
- `/admin` - Admin dashboard (Admin only)
- `/waiter` - Waiter dashboard (Waiter, Admin)
- `/kitchen` - Kitchen display (Kitchen, Admin)

### Auto-Redirect
- `/` - Redirects based on user role

## 🛠️ Technologies

- **React 18** - UI library
- **Vite** - Build tool
- **Redux Toolkit** - State management
- **React Router v6** - Routing
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Socket.io Client** - Real-time updates
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library

## 🎯 Features

### Customer Tablet
- Browse menu by categories
- Real-time availability updates
- Add to cart with customization
- Place orders
- Track order status
- Request assistance
- Request bill
- Dark/Light mode

### Waiter Dashboard
- Real-time order notifications
- Order management
- Table status monitoring
- Filter orders by status
- Update order status
- Respond to customer requests
- View sales statistics

### Kitchen Display
- Kanban-style order queue
- Three-column workflow (New → Cooking → Ready)
- Priority indicators for urgent orders
- Audio alerts for new orders
- Bulk status updates
- Individual item tracking

### Admin Dashboard
- Menu management (CRUD)
- Table configuration
- Order history
- Analytics & reports
- Top-selling items
- Revenue tracking
- User management

## 🔐 State Management

### Redux Slices

#### Auth Slice
```javascript
const { user, token, isLoading } = useSelector(state => state.auth);

dispatch(login({ email, password }));
dispatch(logout());
```

#### Menu Slice
```javascript
const { menuItems, selectedCategory } = useSelector(state => state.menu);

dispatch(getMenuItems({ category: 'Main Course' }));
dispatch(createMenuItem(itemData));
```

#### Order Slice
```javascript
const { orders, currentOrder } = useSelector(state => state.orders);

dispatch(createOrder(orderData));
dispatch(updateOrderStatus({ id, status }));
```

#### Cart Slice
```javascript
const { items, total } = useSelector(state => state.cart);

dispatch(addToCart(item));
dispatch(removeFromCart(index));
dispatch(clearCart());
```

## 🔌 Real-Time Features

### Socket.io Integration

```javascript
import socketService from './utils/socket';

// Connect
socketService.connect();

// Join room
socketService.joinRoom('kitchen');

// Listen for events
socketService.on('order-created', (order) => {
  console.log('New order:', order);
});

// Emit events
socketService.emit('new-order', orderData);

// Disconnect
socketService.disconnect();
```

### Available Rooms
- `kitchen` - Kitchen staff
- `waiter-dashboard` - Waiter interface
- `table-{number}` - Individual tables

## 🎨 Theming

### Dark Mode
Automatically applied based on user preference:
```javascript
const { mode } = useSelector(state => state.theme);
dispatch(toggleTheme());
```

### Custom Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  primary: {
    500: '#0ea5e9',
    600: '#0284c7',
    // ...
  }
}
```

### Custom Styles
Available utility classes:
```css
.btn - Base button styles
.btn-primary - Primary button
.btn-secondary - Secondary button
.card - Card container
.input - Input field
.badge - Badge component
```

## 📱 Responsive Design

The application is fully responsive:
- **Mobile**: Single column, touch-optimized
- **Tablet**: 2-column grid, optimized for iPad
- **Desktop**: Multi-column, full features

## 🔔 Notifications

Using React Hot Toast:
```javascript
import toast from 'react-hot-toast';

toast.success('Order placed!');
toast.error('Something went wrong');
toast.loading('Processing...');
```

## 🎭 Animations

Using Framer Motion:
```javascript
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0 }}
>
  Content
</motion.div>
```

## 🧪 Testing

```bash
# Run in different environments
npm run dev     # Development
npm run build   # Production build
npm run preview # Preview production build
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

### Environment Variables
Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 🎯 Best Practices

### Component Structure
- Keep components small and focused
- Use custom hooks for reusable logic
- Implement error boundaries
- Optimize re-renders with React.memo

### State Management
- Use Redux for global state
- Use local state for UI-specific data
- Normalize complex state
- Use selectors for derived data

### Performance
- Code splitting with React.lazy
- Optimize images
- Use production build
- Enable compression

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in vite.config.js
server: {
  port: 3001
}
```

### API Connection Issues
- Check VITE_API_URL in .env
- Verify backend is running
- Check CORS settings

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
```

## 📈 Performance Metrics

- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3.0s
- **Lighthouse Score**: > 90

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📝 Code Style

- Use ES6+ features
- Follow React best practices
- Use functional components
- Implement proper error handling
- Add comments for complex logic

## 📞 Support

For issues or questions:
- Create GitHub issue
- Check documentation
- Contact support team
