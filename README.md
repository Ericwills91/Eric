# 🍽️ Modern Self-Ordering Restaurant POS System

A comprehensive, real-time Restaurant Point-of-Sale (POS) System built with React, Node.js, Express, MongoDB, and Socket.io. This system enables customers to browse menus and place orders directly from tablets at their table, with instant synchronization to waiter dashboards and kitchen displays.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.2.0-blue)

## ✨ Features

### 🎯 Customer Tablet Interface
- **Self-Service Ordering**: Browse menu and place orders without waiter assistance
- **Dynamic Menu**: Categories, filters, and real-time availability
- **Smart Cart**: Add items with quantities, modifiers, and special instructions
- **Order Tracking**: Live status updates (Received → Cooking → Ready → Served)
- **Quick Actions**: Request assistance or bill directly from tablet
- **Modern UI**: Responsive design with dark/light mode support

### 👨‍💼 Waiter/Cashier Dashboard
- **Real-Time Order Management**: View and manage all incoming orders
- **Order Filtering**: Filter by table, status, or time
- **Table Management**: Monitor table status and assignments
- **Live Notifications**: Audio & visual alerts for new orders and requests
- **Quick Actions**: Update order status, respond to assistance requests
- **Sales Overview**: Today's stats, revenue, and active orders

### 👨‍🍳 Kitchen Display System (KDS)
- **Order Queue**: Real-time display of all pending orders
- **Priority System**: Visual indicators for urgent orders
- **Item Status Tracking**: Update individual item status (Pending → Cooking → Ready)
- **Kanban Board**: Three columns for workflow management
- **Batch Operations**: Mark multiple items as ready simultaneously
- **Audio Alerts**: Sound notifications for new orders

### 🔐 Admin Dashboard
- **Menu Management**: Full CRUD operations for menu items
- **Table Configuration**: Create and manage restaurant tables
- **Analytics & Reports**: Sales data, top-selling items, revenue tracking
- **Order History**: Complete order tracking and management
- **Staff Management**: User roles and permissions
- **Inventory Tracking**: Monitor stock levels and low-stock alerts

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Frontend
- **React 18** - UI library
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Socket.io Client** - Real-time updates
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16.0.0 or higher)
- **MongoDB** (v5.0 or higher)
- **npm** or **yarn**

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd restaurant-pos-system
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Edit .env file with your MongoDB URI and other settings
# nano .env

# Start the backend server
npm run dev
```

The backend server will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:3000`

### 4. Database Setup

The application will automatically create the necessary collections when you first run it. However, you need to:

1. **Create Default Admin User**: Use the registration endpoint or create directly in MongoDB:

```javascript
// POST http://localhost:5000/api/auth/register
{
  "name": "Admin User",
  "email": "admin@restaurant.com",
  "password": "admin123",
  "role": "admin",
  "phone": "1234567890",
  "branch": "Main Branch"
}
```

2. **Create Sample Menu Items**: Use the admin dashboard or API to add menu items

3. **Create Tables**: Use the admin dashboard to create tables with unique numbers

## 🎮 Usage

### Access Different Interfaces

1. **Login Page**: `http://localhost:3000/login`
   - Admin: `admin@restaurant.com` / `admin123`
   - Waiter: `waiter@restaurant.com` / `waiter123`
   - Kitchen: `kitchen@restaurant.com` / `kitchen123`

2. **Customer Tablet**: `http://localhost:3000/table/:qrCode`
   - Replace `:qrCode` with actual table QR code
   - Example: `http://localhost:3000/table/TABLE-1-abc123`

3. **Admin Dashboard**: `http://localhost:3000/admin`
   - Full menu management
   - Analytics and reports
   - Table configuration

4. **Waiter Dashboard**: `http://localhost:3000/waiter`
   - Order management
   - Table monitoring
   - Customer requests

5. **Kitchen Display**: `http://localhost:3000/kitchen`
   - Order queue
   - Item status updates
   - Priority management

## 📱 Features in Detail

### Real-Time Communication
- **WebSocket Events**: Instant updates across all interfaces
- **Order Notifications**: Sound and visual alerts
- **Status Synchronization**: Automatic refresh on all connected devices
- **Multi-Room Architecture**: Separate channels for kitchen, waiters, and tables

### Order Flow
1. Customer browses menu on tablet
2. Adds items to cart with customizations
3. Places order (auto-generates order number)
4. Order appears instantly on waiter dashboard and kitchen display
5. Kitchen updates item status (cooking → ready)
6. Waiter marks order as served
7. Customer requests bill
8. Payment processed and order completed

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (Admin, Waiter, Kitchen, Cashier)
- Protected API routes
- Secure environment variables

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/users` - Get all users (Admin)

### Menu
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:id` - Get single item
- `POST /api/menu` - Create item (Admin)
- `PUT /api/menu/:id` - Update item (Admin/Waiter)
- `DELETE /api/menu/:id` - Delete item (Admin)
- `PATCH /api/menu/:id/availability` - Update availability

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/items/:itemId/status` - Update item status
- `PATCH /api/orders/:id/assistance` - Request assistance
- `PATCH /api/orders/:id/bill` - Request bill
- `PUT /api/orders/:id/complete` - Complete order
- `GET /api/orders/stats/summary` - Get statistics

### Tables
- `GET /api/tables` - Get all tables
- `GET /api/tables/:id` - Get single table
- `GET /api/tables/qr/:qrCode` - Get table by QR code
- `POST /api/tables` - Create table (Admin)
- `PUT /api/tables/:id` - Update table (Admin)
- `DELETE /api/tables/:id` - Delete table (Admin)
- `PATCH /api/tables/:id/status` - Update table status
- `PATCH /api/tables/:id/assign` - Assign waiter

## 🎨 Customization

### Theme Customization
Edit `frontend/tailwind.config.js` to customize colors, fonts, and styles.

### Menu Categories
Modify categories in `frontend/src/redux/slices/menuSlice.js`:
```javascript
categories: ['Starters', 'Main Course', 'Drinks', 'Desserts', 'Specials']
```

### Tax Rate
Update tax calculation in `backend/controllers/orderController.js`:
```javascript
const tax = subtotal * 0.1; // 10% tax
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `sudo systemctl status mongod`
- Check MongoDB URI in `.env` file
- Verify network connectivity

### Port Already in Use
```bash
# Kill process on port 5000
sudo lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
sudo lsof -ti:3000 | xargs kill -9
```

### Socket.io Connection Failed
- Check CORS settings in `backend/server.js`
- Verify Socket.io client URL in frontend
- Ensure both servers are running

## 📈 Future Enhancements

- [ ] QR code generation for tables
- [ ] Multi-language support (i18n)
- [ ] Payment gateway integration
- [ ] Email/SMS notifications
- [ ] Advanced analytics with charts
- [ ] Inventory management system
- [ ] Loyalty program
- [ ] Online ordering
- [ ] Kitchen printer integration
- [ ] Multi-branch support

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For support, email support@restaurant-pos.com or create an issue in the repository.

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by real restaurant POS systems
- Designed for efficiency and user experience

---

**Made with ❤️ for the restaurant industry**
