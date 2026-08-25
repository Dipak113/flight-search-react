import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export async function connectDB(): Promise<typeof mongoose> {
  const customUri = process.env.MONGODB_URI;

  if (customUri && !customUri.includes('localhost:27017')) {
    try {
      console.log(`Connecting to MongoDB at: ${customUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);
      const conn = await mongoose.connect(customUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`✅ MongoDB Connected successfully to remote cluster: ${conn.connection.host}`);
      return conn;
    } catch (err: any) {
      console.warn(`⚠️ Failed to connect to MONGODB_URI (${err.message}). Falling back to in-memory MongoDB...`);
    }
  }

  // If localhost is specified or remote failed/unset, test direct connection or launch MongoMemoryServer
  if (customUri && customUri.includes('localhost:27017')) {
    try {
      const conn = await mongoose.connect(customUri, {
        serverSelectionTimeoutMS: 2000,
      });
      console.log(`✅ MongoDB Connected to local instance: ${conn.connection.host}`);
      return conn;
    } catch {
      console.log('ℹ️ Local MongoDB instance not reachable, spinning up embedded MongoDB in-memory engine...');
    }
  }

  try {
    if (!mongoMemoryServer) {
      mongoMemoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'flight_app',
        },
      });
    }
    const memUri = mongoMemoryServer.getUri();
    const conn = await mongoose.connect(memUri);
    console.log(`✅ Embedded MongoDB instance running and connected: ${conn.connection.name}`);
    return conn;
  } catch (err: any) {
    console.error('❌ MongoDB Connection Error:', err);
    throw err;
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
}
