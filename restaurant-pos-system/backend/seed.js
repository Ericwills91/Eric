const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Table = require('./models/Table');
const MenuItem = require('./models/MenuItem');
const InventoryItem = require('./models/Inventory');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_pos');
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedUsers = async () => {
  const users = [
    {
      name: 'Admin User',
      email: 'admin@restaurant.com',
      password: 'admin123',
      role: 'admin'
    },
    {
      name: 'Waiter User',
      email: 'waiter@restaurant.com',
      password: 'waiter123',
      role: 'waiter'
    },
    {
      name: 'Kitchen Staff',
      email: 'kitchen@restaurant.com',
      password: 'kitchen123',
      role: 'kitchen'
    },
    {
      name: 'Cashier User',
      email: 'cashier@restaurant.com',
      password: 'cashier123',
      role: 'cashier'
    }
  ];

  for (const userData of users) {
    const existingUser = await User.findOne({ email: userData.email });
    if (!existingUser) {
      const user = new User(userData);
      await user.save();
      console.log(`Created user: ${userData.email}`);
    }
  }
};

const seedTables = async () => {
  const tables = [];
  for (let i = 1; i <= 20; i++) {
    tables.push({
      tableNumber: i,
      capacity: Math.floor(Math.random() * 6) + 2, // 2-8 capacity
      status: 'available',
      location: i <= 10 ? 'Main Dining' : 'Patio'
    });
  }

  for (const tableData of tables) {
    const existingTable = await Table.findOne({ tableNumber: tableData.tableNumber });
    if (!existingTable) {
      const table = new Table(tableData);
      await table.save();
      console.log(`Created table: ${tableData.tableNumber}`);
    }
  }
};

const seedMenuItems = async () => {
  const menuItems = [
    // Starters
    {
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce, parmesan cheese, croutons, and caesar dressing',
      price: 10.99,
      category: 'starters',
      isAvailable: true,
      preparationTime: 10,
      isVegetarian: true,
      calories: 320
    },
    {
      name: 'Buffalo Wings',
      description: 'Spicy chicken wings served with ranch dressing',
      price: 12.99,
      category: 'starters',
      isAvailable: true,
      preparationTime: 15,
      isSpicy: true,
      calories: 450
    },
    {
      name: 'Mozzarella Sticks',
      description: 'Crispy breaded mozzarella served with marinara sauce',
      price: 8.99,
      category: 'starters',
      isAvailable: true,
      preparationTime: 12,
      isVegetarian: true,
      calories: 380
    },

    // Main Course
    {
      name: 'Margherita Pizza',
      description: 'Fresh mozzarella, tomato sauce, and basil',
      price: 15.99,
      category: 'main-course',
      isAvailable: true,
      preparationTime: 20,
      isVegetarian: true,
      calories: 650
    },
    {
      name: 'Chicken Burger',
      description: 'Grilled chicken breast with lettuce, tomato, and mayo',
      price: 13.99,
      category: 'main-course',
      isAvailable: true,
      preparationTime: 18,
      calories: 520
    },
    {
      name: 'Beef Steak',
      description: '8oz ribeye steak cooked to perfection',
      price: 24.99,
      category: 'main-course',
      isAvailable: true,
      preparationTime: 25,
      calories: 780
    },
    {
      name: 'Fish and Chips',
      description: 'Beer-battered cod with crispy fries',
      price: 16.99,
      category: 'main-course',
      isAvailable: true,
      preparationTime: 22,
      calories: 680
    },

    // Drinks
    {
      name: 'Coca Cola',
      description: 'Classic cola drink',
      price: 2.99,
      category: 'drinks',
      isAvailable: true,
      preparationTime: 2,
      calories: 140
    },
    {
      name: 'Fresh Orange Juice',
      description: 'Freshly squeezed orange juice',
      price: 4.99,
      category: 'drinks',
      isAvailable: true,
      preparationTime: 5,
      isVegetarian: true,
      calories: 110
    },
    {
      name: 'Coffee',
      description: 'Freshly brewed coffee',
      price: 3.99,
      category: 'drinks',
      isAvailable: true,
      preparationTime: 3,
      calories: 5
    },

    // Desserts
    {
      name: 'Chocolate Cake',
      description: 'Rich chocolate cake with chocolate frosting',
      price: 6.99,
      category: 'desserts',
      isAvailable: true,
      preparationTime: 5,
      isVegetarian: true,
      calories: 420
    },
    {
      name: 'Ice Cream Sundae',
      description: 'Vanilla ice cream with chocolate sauce and nuts',
      price: 5.99,
      category: 'desserts',
      isAvailable: true,
      preparationTime: 3,
      isVegetarian: true,
      calories: 350
    }
  ];

  for (const itemData of menuItems) {
    const existingItem = await MenuItem.findOne({ name: itemData.name });
    if (!existingItem) {
      const item = new MenuItem(itemData);
      await item.save();
      console.log(`Created menu item: ${itemData.name}`);
    }
  }
};

const seedInventory = async () => {
  const inventoryItems = [
    {
      name: 'Tomatoes',
      category: 'ingredients',
      currentStock: 50,
      minimumStock: 20,
      unit: 'kg',
      costPerUnit: 2.50,
      supplier: {
        name: 'Fresh Produce Co.',
        contact: '555-0123',
        email: 'orders@freshproduce.com'
      }
    },
    {
      name: 'Cheese',
      category: 'ingredients',
      currentStock: 30,
      minimumStock: 15,
      unit: 'kg',
      costPerUnit: 8.00,
      supplier: {
        name: 'Dairy Direct',
        contact: '555-0124',
        email: 'orders@dairydirect.com'
      }
    },
    {
      name: 'Chicken Breast',
      category: 'ingredients',
      currentStock: 25,
      minimumStock: 10,
      unit: 'kg',
      costPerUnit: 12.00,
      supplier: {
        name: 'Meat Market',
        contact: '555-0125',
        email: 'orders@meatmarket.com'
      }
    },
    {
      name: 'Coca Cola',
      category: 'beverages',
      currentStock: 100,
      minimumStock: 30,
      unit: 'bottles',
      costPerUnit: 1.50,
      supplier: {
        name: 'Beverage Supply',
        contact: '555-0126',
        email: 'orders@beveragesupply.com'
      }
    },
    {
      name: 'Coffee Beans',
      category: 'ingredients',
      currentStock: 15,
      minimumStock: 5,
      unit: 'kg',
      costPerUnit: 15.00,
      supplier: {
        name: 'Coffee Roasters',
        contact: '555-0127',
        email: 'orders@coffeeroasters.com'
      }
    }
  ];

  for (const itemData of inventoryItems) {
    const existingItem = await InventoryItem.findOne({ name: itemData.name });
    if (!existingItem) {
      const item = new InventoryItem(itemData);
      await item.save();
      console.log(`Created inventory item: ${itemData.name}`);
    }
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();
    
    console.log('Starting database seeding...');
    
    await seedUsers();
    await seedTables();
    await seedMenuItems();
    await seedInventory();
    
    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();