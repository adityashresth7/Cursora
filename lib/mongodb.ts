import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://cursora:cursora@ac-bkdbuda-shard-00-00.vtrskgr.mongodb.net:27017,ac-bkdbuda-shard-00-01.vtrskgr.mongodb.net:27017,ac-bkdbuda-shard-00-02.vtrskgr.mongodb.net:27017/test?ssl=true&replicaSet=atlas-13kl13-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0";

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
