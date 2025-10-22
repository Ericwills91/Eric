import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let memoryServer = null;

export async function connectDb() {
  const uri = process.env.MONGO_URI;
  mongoose.set('strictQuery', true);
  if (!uri) {
    await startInMemory();
    return;
  }
  try {
    await mongoose.connect(uri, { autoIndex: true });
    console.log('MongoDB connected');
  } catch (err) {
    console.warn('MongoDB connection failed, falling back to in-memory server:', err?.message);
    await startInMemory();
  }
}

async function startInMemory() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri, { autoIndex: true });
  console.log('MongoDB (memory) connected');
}
