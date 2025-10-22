# 🍽️ Modern Self-Ordering Restaurant POS System

A comprehensive, real-time Restaurant POS System built with React, Node.js, and MongoDB. This system enables customers to browse menus and place orders directly from tablets, while staff manage orders, billing, and kitchen operations in real-time.

## ✨ Features

### 🖥️ Customer Tablet Interface
- **Self-ordering system** with intuitive tablet interface
- **Dynamic menu browsing** with categories and filters
- **Real-time cart management** with quantity and modifiers
- **Order tracking** with live status updates
- **Special instructions** and customizations
- **Responsive design** optimized for tablets and iPads

### 👨‍🍳 Waiter/Admin Dashboard
- **Real-time order management** with live updates
- **Table status monitoring** and assignment
- **Menu management** with dynamic item control
- **Inventory tracking** with low-stock alerts
- **Payment processing** and billing management
- **Order approval** and modification capabilities

### 🍳 Kitchen Display System (KDS)
- **Real-time order queue** for kitchen staff
- **Priority-based order display** with timing
- **Order status updates** synchronized across all interfaces
- **Category filtering** for efficient preparation
- **Special instructions** and notes display

### 💰 Billing & Payments
- **Automatic calculation** of subtotals, tax, and discounts
- **Multiple payment methods** (cash, card, digital wallet)
- **Real-time payment status** updates
- **Instant invoice generation** and printing

### 📊 Reports & Analytics
- **Sales reports** (daily, weekly, monthly)
- **Top-selling items** and performance metrics
- **Table performance** analysis
- **Inventory reports** with low-stock alerts
- **Real-time dashboard** with key metrics

## 🚀 Tech Stack

### Frontend
- **React 19** with TypeScript
- **Tailwind CSS** for styling
- **Redux Toolkit** for state management
- **React Router** for navigation
- **Socket.io Client** for real-time communication
- **Framer Motion** for animations
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Socket.io** for real-time communication
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Rate Limiting** for security
- **Helmet** for security headers

### Database
- **MongoDB** for data storage
- **Mongoose** for object modeling
- **Real-time synchronization** across all interfaces

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd restaurant-pos-system
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   # Backend environment
   cp backend/.env.example backend/.env
   # Edit backend/.env with your MongoDB URI and JWT secret
   ```

4. **Seed the database**
   ```bash
   npm run seed
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Individual Commands

```bash
# Backend only
cd backend
npm install
npm run dev

# Frontend only
cd frontend
npm install
npm start

# Database seeding
cd backend
npm run seed
```

## 🔐 Demo Accounts

The system comes with pre-configured demo accounts:

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Admin | admin@restaurant.com | admin123 | Full system access |
| Waiter | waiter@restaurant.com | waiter123 | Order and table management |
| Kitchen | kitchen@restaurant.com | kitchen123 | Kitchen display system |
| Cashier | cashier@restaurant.com | cashier123 | Payment processing |

## 📱 Usage

### Customer Interface
1. Navigate to `/table/{tableId}` (e.g., `/table/1`)
2. Browse the menu by category
3. Add items to cart with customizations
4. Place order and track status in real-time

### Staff Interfaces
1. Login with appropriate credentials
2. **Waiter Dashboard** (`/waiter`): Manage orders and tables
3. **Kitchen Display** (`/kitchen`): View and update order preparation
4. **Admin Dashboard** (`/admin`): Manage menu, tables, and inventory
5. **Reports** (`/reports`): View analytics and reports

## 🏗️ Project Structure

```
restaurant-pos-system/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── controllers/     # Route controllers
│   ├── utils/           # Utility functions
│   ├── config/          # Configuration files
│   ├── server.js        # Main server file
│   └── seed.js          # Database seeder
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── store/       # Redux store and slices
│   │   ├── services/    # API and socket services
│   │   ├── hooks/       # Custom React hooks
│   │   ├── types/       # TypeScript type definitions
│   │   └── utils/       # Utility functions
│   └── public/          # Static assets
└── package.json         # Root package configuration
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Menu Management
- `GET /api/menu` - Get all menu items
- `POST /api/menu` - Create menu item
- `PUT /api/menu/:id` - Update menu item
- `DELETE /api/menu/:id` - Delete menu item
- `PUT /api/menu/:id/availability` - Toggle availability

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/active` - Get active orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/payment` - Update payment status

### Tables
- `GET /api/tables` - Get all tables
- `POST /api/tables` - Create table
- `PUT /api/tables/:id` - Update table
- `PUT /api/tables/:id/status` - Update table status

### Inventory
- `GET /api/inventory` - Get inventory items
- `POST /api/inventory` - Create inventory item
- `PUT /api/inventory/:id` - Update inventory item
- `PUT /api/inventory/:id/stock` - Update stock levels

### Reports
- `GET /api/reports/sales` - Sales reports
- `GET /api/reports/table-performance` - Table performance
- `GET /api/reports/inventory` - Inventory reports
- `GET /api/reports/dashboard` - Dashboard data

## 🔄 Real-time Features

The system uses Socket.io for real-time communication:

- **New orders** instantly appear on waiter and kitchen displays
- **Order status updates** sync across all interfaces
- **Table status changes** update in real-time
- **Menu updates** reflect immediately on customer tablets
- **Low stock alerts** notify staff instantly
- **Payment updates** sync across all interfaces

## 🎨 Customization

### Styling
- Modify `frontend/tailwind.config.js` for theme customization
- Update colors, fonts, and spacing in the Tailwind configuration
- Customize component styles in individual component files

### Menu Categories
- Add new categories in the MenuItem model
- Update the category enum in both frontend and backend
- Add category-specific styling and filtering

### User Roles
- Extend user roles in the User model
- Update role-based access control in routes
- Add role-specific UI components and permissions

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or local MongoDB instance
2. Configure environment variables
3. Deploy to platforms like Heroku, DigitalOcean, or AWS
4. Set up process management with PM2

### Frontend Deployment
1. Build the production bundle: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or AWS S3
3. Configure environment variables for API endpoints

### Database
1. Use MongoDB Atlas for cloud database
2. Set up database backups and monitoring
3. Configure connection strings and security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints and examples

## 🔮 Future Enhancements

- **QR Code Integration** for table identification
- **Multi-language Support** for international restaurants
- **Loyalty Program** integration
- **Online Ordering** capabilities
- **Mobile App** for staff management
- **Advanced Analytics** with charts and graphs
- **Integration** with payment gateways
- **Inventory Management** with supplier integration

---

Built with ❤️ for modern restaurants seeking digital transformation.