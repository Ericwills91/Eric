# 🍽️ Restaurant POS System

A modern, self-ordering restaurant POS system built with React, Node.js, and MongoDB. This system enables customers to browse menus and place orders directly from tablets at their tables, while providing real-time order management for staff.

## ✨ Features

### 🧑‍💼 For Customers
- **Self-Ordering Interface**: Browse menu and place orders from table tablets
- **Real-time Order Tracking**: Live updates on order status
- **QR Code Access**: Scan table QR codes to start ordering
- **Multiple Languages**: Support for multiple languages
- **Dark/Light Mode**: Toggle between themes
- **Order Customization**: Add modifiers and special instructions

### 👨‍🍳 For Kitchen Staff
- **Kitchen Display System**: Real-time order queue management
- **Order Status Updates**: Mark items as preparing/ready
- **Priority Orders**: Handle rush orders efficiently
- **Item-level Tracking**: Track individual menu items

### 🧑‍💼 For Waiters/Staff
- **Order Management**: View and manage all orders
- **Table Management**: Monitor table status and assignments
- **Menu Control**: Update item availability in real-time
- **Customer Assistance**: Handle customer requests instantly

### 👨‍💼 For Administrators
- **Analytics Dashboard**: Sales reports and performance metrics
- **Inventory Management**: Track stock levels and alerts
- **User Management**: Manage staff accounts and roles
- **Menu Management**: Add/edit menu items with images

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Redux Toolkit** for state management
- **React Router** for navigation
- **Socket.io Client** for real-time updates
- **React Hook Form** for form handling
- **Framer Motion** for animations

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Socket.io** for real-time communication
- **JWT** for authentication
- **Multer** for file uploads
- **bcryptjs** for password hashing

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd restaurant-pos
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up environment variables**
   
   Create `.env` file in the backend directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/restaurant-pos
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

   Create `.env` file in the frontend directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```

5. **Start MongoDB**
   ```bash
   # If using MongoDB locally
   mongod
   
   # Or if using MongoDB service
   sudo systemctl start mongod
   ```

6. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

7. **Start the frontend development server**
   ```bash
   cd frontend
   npm start
   ```

8. **Access the application**
   - Customer Interface: http://localhost:3000
   - Staff Login: http://localhost:3000/login

## 👥 Default User Accounts

The system comes with default accounts for testing:

| Role | Username | Password | Description |
|------|----------|----------|-------------|
| Admin | admin | admin123 | Full system access |
| Waiter | waiter | waiter123 | Order and table management |
| Kitchen | kitchen | kitchen123 | Kitchen display access |

## 📱 Usage Guide

### For Customers

1. **Start Ordering**
   - Visit the restaurant website or scan the QR code at your table
   - Select your table and party size
   - Browse the menu by categories

2. **Place Orders**
   - Add items to your cart with customizations
   - Review your order and submit
   - Track order status in real-time

3. **Request Assistance**
   - Use the assistance button for waiter help
   - Request the bill when ready to pay

### For Staff

1. **Login**
   - Use your staff credentials to access the dashboard
   - Different roles have different access levels

2. **Manage Orders**
   - View incoming orders in real-time
   - Update order status as items are prepared
   - Handle special requests and modifications

3. **Manage Tables**
   - Monitor table status and occupancy
   - Assign waiters to tables
   - Generate QR codes for tables

## 🏗️ Project Structure

```
restaurant-pos/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── middleware/      # Authentication & validation
│   ├── utils/           # Helper functions
│   └── server.js        # Main server file
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── store/       # Redux store & slices
│   │   ├── services/    # API services
│   │   ├── types/       # TypeScript types
│   │   └── utils/       # Helper functions
│   └── public/          # Static assets
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register new user (admin only)
- `GET /api/auth/me` - Get current user

### Menu Management
- `GET /api/menu` - Get menu items
- `POST /api/menu` - Create menu item
- `PUT /api/menu/:id` - Update menu item
- `PUT /api/menu/:id/availability` - Toggle availability

### Order Management
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get orders with filters
- `PUT /api/orders/:id/status` - Update order status
- `GET /api/orders/kitchen/queue` - Get kitchen queue

### Table Management
- `GET /api/tables` - Get all tables
- `POST /api/tables/:tableNumber/session` - Start table session
- `PUT /api/tables/:tableNumber/status` - Update table status

## 🔄 Real-time Events

The system uses Socket.io for real-time communication:

- **Order Events**: New orders, status updates
- **Table Events**: Status changes, session management
- **Kitchen Events**: Item ready notifications
- **Assistance Events**: Customer requests for help

## 🎨 Customization

### Themes
- Light and dark mode support
- Customizable color schemes in Tailwind config
- Responsive design for tablets and mobile

### Languages
- Multi-language support structure in place
- Easy to add new language files
- Automatic language detection

### Menu Categories
- Configurable menu categories
- Custom modifiers and options
- Dietary restrictions and allergen info

## 🧪 Testing

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment
1. Set production environment variables
2. Build the application: `npm run build`
3. Start with PM2: `pm2 start server.js`

### Frontend Deployment
1. Build the React app: `npm run build`
2. Serve static files with nginx or similar
3. Configure proxy for API calls

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation in the `/docs` folder
- Review the API documentation at `/api/docs` when running

## 🔮 Future Enhancements

- [ ] Mobile app for customers
- [ ] Integration with payment gateways
- [ ] Loyalty program system
- [ ] Advanced analytics and reporting
- [ ] Multi-restaurant support
- [ ] Voice ordering capabilities
- [ ] AI-powered recommendations

---

Built with ❤️ for modern restaurant operations