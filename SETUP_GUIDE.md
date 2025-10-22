# 🚀 Complete Setup Guide

This guide will walk you through setting up the Restaurant POS System step by step.

## 📋 Prerequisites

Before you begin, make sure you have:

1. **Node.js** (v16.0.0 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **MongoDB** (v5.0 or higher)
   - Download: https://www.mongodb.com/try/download/community
   - Verify: `mongod --version`

3. **npm** or **yarn**
   - Comes with Node.js
   - Verify: `npm --version`

4. **Git** (optional, for cloning)
   - Download: https://git-scm.com/
   - Verify: `git --version`

## 🎯 Quick Setup (Automated)

### Option 1: Using Setup Script (Linux/Mac)

```bash
# Make the setup script executable
chmod +x setup.sh

# Run the setup script
./setup.sh
```

The script will:
- ✅ Check prerequisites
- ✅ Install backend dependencies
- ✅ Install frontend dependencies
- ✅ Create environment files
- ✅ Seed database with sample data

### Option 2: Using Setup Script (Windows)

```powershell
# Run PowerShell setup script
.\setup.ps1
```

## 🔧 Manual Setup

If you prefer to set up manually or the automated script fails:

### Step 1: Install MongoDB

#### On macOS (using Homebrew):
```bash
brew tap mongodb/brew
brew install mongodb-community@6.0
brew services start mongodb-community@6.0
```

#### On Ubuntu/Debian:
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

#### On Windows:
- Download installer from https://www.mongodb.com/try/download/community
- Run the installer
- MongoDB will start automatically as a service

#### Verify MongoDB is Running:
```bash
mongosh
# or
mongo
```

### Step 2: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file (use nano, vim, or any text editor)
nano .env
```

#### Configure .env File:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/restaurant-pos
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
```

**Important:** Change `JWT_SECRET` to a strong, random string in production!

#### Seed the Database:
```bash
node seedData.js
```

This will create:
- ✅ Default users (admin, waiter, kitchen, cashier)
- ✅ Sample menu items (15+ items across categories)
- ✅ 20 tables with QR codes

### Step 3: Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install
```

### Step 4: Start the Application

#### Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🍽️  Restaurant POS API Server Started
Server: http://localhost:5000
Socket.io: ✅ Enabled
```

#### Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

## 🔑 Default Credentials

After seeding, use these credentials to login:

| Role    | Email                    | Password   | Access                       |
|---------|--------------------------|------------|------------------------------|
| Admin   | admin@restaurant.com     | admin123   | Full system access           |
| Waiter  | waiter@restaurant.com    | waiter123  | Order & table management     |
| Kitchen | kitchen@restaurant.com   | kitchen123 | Kitchen display system       |
| Cashier | cashier@restaurant.com   | cashier123 | Billing & payments           |

## 🧪 Testing the Setup

### 1. Test Backend API

```bash
# Health check
curl http://localhost:5000/api/health

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@restaurant.com",
    "password": "admin123"
  }'
```

### 2. Test Frontend

1. Open browser: `http://localhost:3000`
2. You should see the login page
3. Login with admin credentials
4. You should be redirected to admin dashboard

### 3. Test Customer Tablet

1. Go to admin dashboard
2. Click on "Tables" tab
3. Copy a table's QR code
4. Visit: `http://localhost:3000/table/{QR_CODE}`
5. You should see the customer menu

### 4. Test Real-Time Updates

Open three browser windows:
1. Customer Tablet (`/table/TABLE-1-xxx`)
2. Waiter Dashboard (`/waiter`)
3. Kitchen Display (`/kitchen`)

Place an order from the customer tablet and watch it appear in real-time on waiter and kitchen screens!

## 🔧 Troubleshooting

### MongoDB Connection Error

**Error:** `MongoServerError: connect ECONNREFUSED`

**Solution:**
```bash
# Check if MongoDB is running
sudo systemctl status mongodb  # Linux
brew services list              # macOS
services.msc                    # Windows (check MongoDB service)

# Start MongoDB
sudo systemctl start mongodb    # Linux
brew services start mongodb-community@6.0  # macOS
```

### Port Already in Use

**Error:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Find and kill process on port 5000
sudo lsof -ti:5000 | xargs kill -9

# Or use a different port in .env
PORT=5001
```

### Frontend Build Errors

**Error:** `Error: Cannot find module...`

**Solution:**
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Socket.io Connection Failed

**Error:** `WebSocket connection failed`

**Solution:**
1. Ensure backend is running on port 5000
2. Check CORS settings in `backend/server.js`
3. Verify frontend is configured to connect to correct URL

## 📊 Verify Installation

Run this checklist:

- [ ] MongoDB is running
- [ ] Backend server starts without errors
- [ ] Frontend server starts without errors
- [ ] Can access login page at http://localhost:3000
- [ ] Can login with default credentials
- [ ] Can access admin dashboard
- [ ] Can see menu items
- [ ] Can access customer tablet with table QR code
- [ ] Real-time updates work (test with order creation)

## 🎨 Customization

### Change Port Numbers

**Backend (.env):**
```env
PORT=5001
```

**Frontend (vite.config.js):**
```javascript
server: {
  port: 3001
}
```

### Change Database Name

**Backend (.env):**
```env
MONGODB_URI=mongodb://localhost:27017/my-restaurant
```

### Add Custom Menu Items

1. Login as admin
2. Go to admin dashboard
3. Click "Menu Management"
4. Click "Add Item"
5. Fill in details and save

## 📱 Mobile/Tablet Testing

To test on mobile devices or tablets on the same network:

1. Find your computer's local IP:
```bash
# macOS/Linux
ifconfig | grep "inet "

# Windows
ipconfig
```

2. Update CORS in backend/server.js:
```javascript
cors: {
  origin: '*', // Allow all origins for testing
  // origin: 'http://192.168.1.100:3000', // Or specific IP
}
```

3. Access from mobile:
```
http://YOUR_IP:3000
```

## 🚀 Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed production deployment instructions.

## 📞 Support

If you encounter issues:

1. Check this guide thoroughly
2. Review error messages carefully
3. Check MongoDB logs
4. Review browser console for frontend errors
5. Check terminal output for backend errors
6. Ensure all prerequisites are met
7. Try manual setup if automated setup fails

## 🎉 Success!

If everything is working:
- ✅ You should see the login page
- ✅ Backend API should respond
- ✅ Database should have sample data
- ✅ Real-time updates should work
- ✅ All interfaces should be accessible

**You're ready to start using the Restaurant POS System!** 🎊

For more information, see:
- [README.md](README.md) - General documentation
- [backend/README.md](backend/README.md) - Backend API docs
- [frontend/README.md](frontend/README.md) - Frontend docs
