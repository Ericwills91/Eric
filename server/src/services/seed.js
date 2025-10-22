import dotenv from 'dotenv';
import { connectDb } from '../config/db.js';
import { User } from '../models/User.js';
import { MenuItem } from '../models/MenuItem.js';
import { Table } from '../models/Table.js';

dotenv.config();

async function seed() {
  await connectDb();

  const adminEmail = 'admin@example.com';
  const waiterEmail = 'waiter@example.com';

  await User.deleteMany({});
  await MenuItem.deleteMany({});
  await Table.deleteMany({});

  await User.create([
    { name: 'Admin', email: adminEmail, passwordHash: '$2b$10$C15V5KSFzTNUQmmTel8r..YI4IqkWdeX1L0Kl5W29CHPJvR1I2Oie', role: 'admin' }, // password: password
    { name: 'Waiter', email: waiterEmail, passwordHash: '$2b$10$C15V5KSFzTNUQmmTel8r..YI4IqkWdeX1L0Kl5W29CHPJvR1I2Oie', role: 'waiter' },
  ]);

  await MenuItem.create([
    { name: 'Margherita Pizza', category: 'Main Course', price: 8.99, description: 'Classic delight with cheese and tomato', modifiers: [{ name: 'Extra Cheese', priceDelta: 1.5 }] },
    { name: 'Caesar Salad', category: 'Starters', price: 5.49 },
    { name: 'Iced Tea', category: 'Drinks', price: 2.5 },
    { name: 'Chocolate Lava Cake', category: 'Desserts', price: 4.99 },
  ]);

  await Table.create([
    { number: 'T1', seats: 2 },
    { number: 'T2', seats: 4 },
    { number: 'T3', seats: 4 },
  ]);

  console.log('Seeded demo data');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
