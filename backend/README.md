# Restaurant POS Backend API

RESTful API backend for the Restaurant POS System built with Node.js, Express, MongoDB, and Socket.io.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Run development server
npm run dev

# Run production server
npm start
```

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── menuController.js    # Menu CRUD operations
│   ├── orderController.js   # Order management
│   └── tableController.js   # Table management
├── middleware/
│   ├── auth.js              # JWT authentication
│   └── errorHandler.js      # Error handling
├── models/
│   ├── User.js              # User schema
│   ├── MenuItem.js          # Menu item schema
│   ├── Order.js             # Order schema
│   ├── Table.js             # Table schema
│   └── Inventory.js         # Inventory schema
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── menuRoutes.js        # Menu endpoints
│   ├── orderRoutes.js       # Order endpoints
│   └── tableRoutes.js       # Table endpoints
├── server.js                # Main server file
├── package.json
└── .env
```

## 🔐 Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/restaurant-pos
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
```

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "waiter",
  "phone": "1234567890",
  "branch": "Main Branch"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "waiter",
    "branch": "Main Branch"
  }
}
```

### Menu Endpoints

#### Get All Menu Items
```http
GET /api/menu?category=Main Course&isAvailable=true
```

#### Create Menu Item (Admin only)
```http
POST /api/menu
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Margherita Pizza",
  "description": "Classic pizza with tomato and mozzarella",
  "category": "Main Course",
  "price": 12.99,
  "preparationTime": 20,
  "isVegetarian": true,
  "spicyLevel": 0,
  "inventoryCount": 50
}
```

### Order Endpoints

#### Create Order
```http
POST /api/orders
Content-Type: application/json

{
  "tableId": "table_id_here",
  "items": [
    {
      "menuItem": "menu_item_id",
      "quantity": 2,
      "specialInstructions": "No onions"
    }
  ],
  "customerNotes": "Birthday celebration"
}
```

#### Update Order Status
```http
PUT /api/orders/{orderId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "cooking"
}
```

## 🔌 WebSocket Events

### Client → Server Events

```javascript
// Join a room
socket.emit('join-room', 'kitchen');

// New order placed
socket.emit('new-order', orderData);

// Update order status
socket.emit('update-order-status', {
  orderId: 'order_id',
  status: 'cooking',
  orderNumber: 'ORD-20231201-0001',
  tableNumber: '5'
});

// Request assistance
socket.emit('request-assistance', {
  tableNumber: '5',
  orderId: 'order_id'
});
```

### Server → Client Events

```javascript
// Order created notification
socket.on('order-created', (order) => {
  console.log('New order:', order);
});

// Order status updated
socket.on('order-status-updated', (data) => {
  console.log('Status updated:', data);
});

// Assistance requested
socket.on('assistance-requested', (data) => {
  console.log('Table needs help:', data.tableNumber);
});
```

## 🗃️ Database Schemas

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['admin', 'waiter', 'kitchen', 'cashier'],
  phone: String,
  isActive: Boolean,
  branch: String,
  createdAt: Date
}
```

### MenuItem Schema
```javascript
{
  name: String,
  description: String,
  category: String,
  price: Number,
  image: String,
  isAvailable: Boolean,
  preparationTime: Number,
  ingredients: [String],
  allergens: [String],
  isVegetarian: Boolean,
  isVegan: Boolean,
  spicyLevel: Number (0-5),
  calories: Number,
  discount: Number,
  inventoryCount: Number,
  lowStockThreshold: Number
}
```

### Order Schema
```javascript
{
  orderNumber: String (auto-generated),
  table: ObjectId,
  tableNumber: String,
  items: [{
    menuItem: ObjectId,
    name: String,
    quantity: Number,
    price: Number,
    specialInstructions: String,
    modifiers: [{ name: String, price: Number }],
    status: ['pending', 'cooking', 'ready', 'served']
  }],
  status: ['received', 'cooking', 'ready', 'served', 'cancelled', 'completed'],
  subtotal: Number,
  tax: Number,
  discount: Number,
  total: Number,
  paymentMethod: String,
  paymentStatus: String,
  assistanceRequested: Boolean,
  billRequested: Boolean
}
```

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt (10 rounds)
- Role-based access control
- Protected routes with middleware
- CORS enabled with origin whitelist
- Input validation
- Error handling middleware

## 🧪 Testing

```bash
# Test with curl
curl http://localhost:5000/api/health

# Test authentication
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@restaurant.com","password":"admin123"}'
```

## 📊 Performance

- Connection pooling for MongoDB
- Indexed fields for faster queries
- Efficient Socket.io room management
- Optimized middleware chain

## 🐛 Error Handling

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message here"
}
```

## 📝 Logging

The server logs the following:
- MongoDB connection status
- Socket.io connections/disconnections
- API requests (via Morgan)
- Order events
- Errors and warnings

## 🚀 Deployment

### Production Environment

```bash
# Set NODE_ENV to production
NODE_ENV=production

# Use process manager
npm install -g pm2
pm2 start server.js --name restaurant-pos-api

# Monitor
pm2 logs restaurant-pos-api
pm2 monit
```

### Environment Setup
- Use strong JWT secret
- Enable MongoDB authentication
- Configure CORS for production domain
- Use HTTPS
- Set up reverse proxy (Nginx)

## 📞 Support

For issues or questions, please create an issue in the repository.
