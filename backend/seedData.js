require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Table = require('./models/Table');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

const seedUsers = async () => {
  const users = [
    {
      name: 'Admin User',
      email: 'admin@restaurant.com',
      password: 'admin123',
      role: 'admin',
      phone: '1234567890',
      branch: 'Main Branch',
    },
    {
      name: 'John Waiter',
      email: 'waiter@restaurant.com',
      password: 'waiter123',
      role: 'waiter',
      phone: '1234567891',
      branch: 'Main Branch',
    },
    {
      name: 'Chef Mike',
      email: 'kitchen@restaurant.com',
      password: 'kitchen123',
      role: 'kitchen',
      phone: '1234567892',
      branch: 'Main Branch',
    },
    {
      name: 'Sarah Cashier',
      email: 'cashier@restaurant.com',
      password: 'cashier123',
      role: 'cashier',
      phone: '1234567893',
      branch: 'Main Branch',
    },
  ];

  await User.deleteMany({});
  await User.insertMany(users);
  console.log('✅ Users seeded');
};

const seedMenuItems = async () => {
  const menuItems = [
    // Starters
    {
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce, parmesan cheese, croutons, and Caesar dressing',
      category: 'Starters',
      price: 8.99,
      preparationTime: 10,
      isVegetarian: true,
      spicyLevel: 0,
      inventoryCount: 100,
      isAvailable: true,
    },
    {
      name: 'Buffalo Wings',
      description: 'Crispy chicken wings tossed in spicy buffalo sauce',
      category: 'Starters',
      price: 12.99,
      preparationTime: 15,
      isVegetarian: false,
      spicyLevel: 3,
      inventoryCount: 80,
      isAvailable: true,
    },
    {
      name: 'Mozzarella Sticks',
      description: 'Golden fried mozzarella cheese with marinara sauce',
      category: 'Starters',
      price: 9.99,
      preparationTime: 12,
      isVegetarian: true,
      spicyLevel: 0,
      inventoryCount: 90,
      isAvailable: true,
    },

    // Main Course
    {
      name: 'Margherita Pizza',
      description: 'Classic Italian pizza with tomato, mozzarella, and fresh basil',
      category: 'Main Course',
      price: 14.99,
      preparationTime: 20,
      isVegetarian: true,
      spicyLevel: 0,
      inventoryCount: 120,
      isAvailable: true,
    },
    {
      name: 'Grilled Salmon',
      description: 'Fresh Atlantic salmon with lemon butter sauce and vegetables',
      category: 'Main Course',
      price: 22.99,
      preparationTime: 25,
      isVegetarian: false,
      spicyLevel: 0,
      inventoryCount: 60,
      isAvailable: true,
    },
    {
      name: 'Beef Burger',
      description: 'Angus beef patty with lettuce, tomato, cheese, and fries',
      category: 'Main Course',
      price: 16.99,
      preparationTime: 18,
      isVegetarian: false,
      spicyLevel: 1,
      inventoryCount: 100,
      isAvailable: true,
    },
    {
      name: 'Chicken Tikka Masala',
      description: 'Tender chicken in creamy tomato curry sauce with rice',
      category: 'Main Course',
      price: 18.99,
      preparationTime: 22,
      isVegetarian: false,
      spicyLevel: 4,
      inventoryCount: 70,
      isAvailable: true,
    },
    {
      name: 'Vegetable Pasta',
      description: 'Penne pasta with seasonal vegetables in garlic olive oil',
      category: 'Main Course',
      price: 13.99,
      preparationTime: 15,
      isVegetarian: true,
      isVegan: true,
      spicyLevel: 1,
      inventoryCount: 85,
      isAvailable: true,
    },

    // Drinks
    {
      name: 'Coca Cola',
      description: 'Classic Coca-Cola (330ml)',
      category: 'Drinks',
      price: 2.99,
      preparationTime: 2,
      isVegetarian: true,
      isVegan: true,
      spicyLevel: 0,
      inventoryCount: 200,
      isAvailable: true,
    },
    {
      name: 'Fresh Orange Juice',
      description: 'Freshly squeezed orange juice',
      category: 'Drinks',
      price: 4.99,
      preparationTime: 5,
      isVegetarian: true,
      isVegan: true,
      spicyLevel: 0,
      inventoryCount: 150,
      isAvailable: true,
    },
    {
      name: 'Iced Coffee',
      description: 'Cold brew coffee with ice',
      category: 'Drinks',
      price: 4.49,
      preparationTime: 5,
      isVegetarian: true,
      spicyLevel: 0,
      inventoryCount: 100,
      isAvailable: true,
    },

    // Desserts
    {
      name: 'Chocolate Lava Cake',
      description: 'Warm chocolate cake with molten center and vanilla ice cream',
      category: 'Desserts',
      price: 7.99,
      preparationTime: 15,
      isVegetarian: true,
      spicyLevel: 0,
      inventoryCount: 50,
      isAvailable: true,
    },
    {
      name: 'Tiramisu',
      description: 'Classic Italian dessert with coffee-soaked ladyfingers',
      category: 'Desserts',
      price: 8.99,
      preparationTime: 5,
      isVegetarian: true,
      spicyLevel: 0,
      inventoryCount: 40,
      isAvailable: true,
    },
    {
      name: 'Cheesecake',
      description: 'New York style cheesecake with berry compote',
      category: 'Desserts',
      price: 7.49,
      preparationTime: 5,
      isVegetarian: true,
      spicyLevel: 0,
      inventoryCount: 45,
      isAvailable: true,
    },

    // Specials
    {
      name: 'Chef\'s Special Steak',
      description: 'Premium ribeye steak with truffle mashed potatoes',
      category: 'Specials',
      price: 32.99,
      preparationTime: 30,
      isVegetarian: false,
      spicyLevel: 1,
      inventoryCount: 30,
      discount: 10,
      isAvailable: true,
    },
  ];

  await MenuItem.deleteMany({});
  await MenuItem.insertMany(menuItems);
  console.log('✅ Menu items seeded');
};

const seedTables = async () => {
  const tables = [];
  
  // Create 20 tables
  for (let i = 1; i <= 20; i++) {
    tables.push({
      tableNumber: i.toString(),
      capacity: i <= 10 ? 4 : 6,
      status: 'available',
      location: i <= 15 ? 'indoor' : 'outdoor',
      qrCode: `TABLE-${i}-${Math.random().toString(36).substring(7)}`,
    });
  }

  await Table.deleteMany({});
  await Table.insertMany(tables);
  console.log('✅ Tables seeded');
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('\n🌱 Starting database seed...\n');

    await seedUsers();
    await seedMenuItems();
    await seedTables();

    console.log('\n✅ Database seeded successfully!\n');
    console.log('📝 Default credentials:');
    console.log('   Admin:   admin@restaurant.com / admin123');
    console.log('   Waiter:  waiter@restaurant.com / waiter123');
    console.log('   Kitchen: kitchen@restaurant.com / kitchen123');
    console.log('   Cashier: cashier@restaurant.com / cashier123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
