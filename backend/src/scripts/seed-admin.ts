import { MongoServerError } from "mongodb";

import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { readDatabaseEnv } from "../config/env.js";
import { adminEnvironment } from "../features/auth/auth.validation.js";
import { hashPassword } from "../features/auth/password.js";
import { User } from "../features/users/user.model.js";

const credentials = adminEnvironment.safeParse(process.env);

if (!credentials.success) {
  const fields = credentials.error.issues.map((issue) => issue.path.join(".")).join(", ");
  console.error(`Missing or invalid administrator settings: ${fields}`);
  process.exitCode = 1;
} else {
  try {
    const { MONGODB_URI } = readDatabaseEnv();
    await connectDatabase(MONGODB_URI);
    await User.createIndexes();

    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = credentials.data;
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash: await hashPassword(ADMIN_PASSWORD),
      role: "admin",
    });
    console.info("Administrator created");
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000 && error.keyPattern?.email === 1) {
      console.info("An account already uses that email. Its credentials were preserved.");
    } else {
      const type = error instanceof Error ? error.name : "Unknown error";
      console.error(`Administrator initialization failed (${type}). Check database configuration and permissions.`);
      process.exitCode = 1;
    }
  } finally {
    await disconnectDatabase();
  }
}
