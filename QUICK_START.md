# ⚡ Quick Start Guide

Get the Restaurant POS System running in 5 minutes!

## 🎯 Prerequisites

- Node.js v16+ installed
- MongoDB running
- Two terminal windows

## 🚀 3-Step Setup

### Step 1: Install & Seed (Terminal 1)

```bash
# Backend setup
cd backend
npm install
cp .env.example .env
node seedData.js
npm run dev
```

Keep this terminal running! ✅

### Step 2: Install Frontend (Terminal 2)

```bash
# Frontend setup
cd frontend
npm install
npm run dev
```

Keep this terminal running! ✅

### Step 3: Access the System

Open browser: **http://localhost:3000**

## 🔑 Login Credentials

```
Admin:   admin@restaurant.com / admin123
Waiter:  waiter@restaurant.com / waiter123
Kitchen: kitchen@restaurant.com / kitchen123
```

## 📱 Test the Flow

1. **Login as Admin** → `http://localhost:3000/login`
   - View menu items, tables, analytics

2. **Open Waiter Dashboard** → Login as waiter
   - Monitor orders, manage tables

3. **Open Kitchen Display** → Login as kitchen staff
   - View order queue, update status

4. **Customer Tablet** → Get table QR from admin dashboard
   - `http://localhost:3000/table/TABLE-1-xxx`
   - Browse menu, place order
   - Watch it appear on waiter & kitchen screens in real-time! 🎉

## 🎨 Features to Try

### As Customer (Tablet)
- [x] Browse menu by category
- [x] Add items to cart
- [x] Place order
- [x] Request assistance
- [x] Request bill
- [x] Toggle dark/light mode

### As Waiter
- [x] View new orders (real-time)
- [x] Filter orders by status
- [x] Update order status
- [x] Monitor tables
- [x] View sales stats

### As Kitchen
- [x] See new orders instantly
- [x] Update item status
- [x] Priority indicators
- [x] Batch operations

### As Admin
- [x] Add/edit/delete menu items
- [x] Create tables
- [x] View analytics
- [x] Track revenue
- [x] Manage orders

## 🔧 Common Issues

### MongoDB not running?
```bash
# macOS
brew services start mongodb-community@6.0

# Linux
sudo systemctl start mongodb

# Windows
services.msc → Start MongoDB
```

### Port already in use?
```bash
# Kill process on port
sudo lsof -ti:5000 | xargs kill -9
sudo lsof -ti:3000 | xargs kill -9
```

### Can't connect to backend?
1. Check backend is running on port 5000
2. Verify `.env` file exists in backend folder
3. Check MongoDB is running

## 📚 Learn More

- **Full Guide**: See [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **API Docs**: See [backend/README.md](backend/README.md)
- **Frontend Docs**: See [frontend/README.md](frontend/README.md)

## 🎉 You're Ready!

The system is now running. Try placing an order from the customer tablet and watch it sync in real-time across all interfaces!

**Happy ordering! 🍽️**
