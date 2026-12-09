import mongoose from "mongoose";

export async function connectDatabase(uri: string) {
  await mongoose.connect(uri, {
    autoCreate: false,
    autoIndex: false,
    sanitizeFilter: true,
    bufferCommands: false,
    minPoolSize: 0,
    maxPoolSize: 20,
    maxIdleTimeMS: 60_000,
    waitQueueTimeoutMS: 5000,
    serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function getDatabase() {
  const { db } = mongoose.connection;

  if (!db) {
    throw new Error("Database connection is unavailable");
  }

  return db;
}

export function getDatabaseClient() {
  return mongoose.connection.getClient();
}
