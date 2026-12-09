import { connectDatabase, disconnectDatabase, getDatabase } from "../config/database.js";
import { readDatabaseEnv } from "../config/env.js";
import { sessionCollection } from "../features/auth/auth-session.js";
import { Doctor } from "../features/doctors/doctor.model.js";
import { Patient } from "../features/patients/patient.model.js";
import { User } from "../features/users/user.model.js";
import { authRateCollection } from "../middleware/auth-rate-limit.js";

try {
  const { MONGODB_URI } = readDatabaseEnv();
  await connectDatabase(MONGODB_URI);

  const db = getDatabase();
  await User.createIndexes();
  await Doctor.createIndexes();
  await Patient.createIndexes();
  await db.collection(sessionCollection).createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await db.collection(authRateCollection).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  console.info("Doctor Tracker database indexes are ready");
} catch (error) {
  const type = error instanceof Error ? error.name : "Unknown error";
  console.error(`Index initialization failed (${type}). Check MONGODB_URI, database permissions, and existing data.`);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
