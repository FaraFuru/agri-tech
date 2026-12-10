import dns from 'dns';
import mongoose from 'mongoose';

let cachedConnection = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedConnection) {
    return cachedConnection;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not defined');
  }

  // Windows SRV DNS fix for local development; skip inside Vercel serverless
  if (!process.env.VERCEL && uri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // Fallback safely if OS blocks custom resolver override
    }
  }

  cachedConnection = mongoose
    .connect(uri, {
      family: 4,
      serverSelectionTimeoutMS: 20000,
    })
    .then((conn) => conn)
    .catch((err) => {
      cachedConnection = null;
      throw err;
    });

  return cachedConnection;
}

export default connectDB;

