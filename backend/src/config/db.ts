import mongoose from 'mongoose';
import path from 'path';
import { ENV } from './env';

// Configure download path within the project workspace so sandboxed and local runs have write permissions
process.env.MONGOMS_DOWNLOAD_DIR = path.resolve(__dirname, '../../.mongodb-bin');

let memoryServer: any = null;

export async function connectDB(): Promise<void> {
  try {
    if (ENV.USE_MEMORY_DB) {
      console.log('🔄 Initializing in-memory MongoDB instance as configured in USE_MEMORY_DB...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      await mongoose.connect(uri);
      console.log(`✅ Connected to in-memory MongoDB at ${uri}`);
      return;
    }

    // Try standard MongoDB connection with short timeout so it fails quickly if service is not running
    console.log(`📡 Connecting to MongoDB at ${ENV.MONGODB_URI}...`);
    try {
      await mongoose.connect(ENV.MONGODB_URI, {
        serverSelectionTimeoutMS: 3000,
      });
      console.log('✅ Connected to MongoDB server successfully.');
    } catch (err: any) {
      console.warn(`⚠️ Could not connect to local MongoDB (${err.message}). Falling back to MongoMemoryServer for standalone zero-dependency run...`);
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      await mongoose.connect(uri);
      console.log(`✅ Connected to fallback MongoMemoryServer at ${uri}`);
    }
  } catch (error) {
    console.error('❌ Failed to connect to any MongoDB instance:', error);
    process.exit(1);
  }
}

export async function disconnectDB(): Promise<void> {
  try {
    await mongoose.disconnect();
    if (memoryServer) {
      await memoryServer.stop();
    }
    console.log('🔌 Disconnected from MongoDB.');
  } catch (error) {
    console.error('Error disconnecting MongoDB:', error);
  }
}
