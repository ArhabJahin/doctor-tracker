import { once } from "node:events";

import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { readEnv } from "./config/env.js";

async function start() {
  let config: ReturnType<typeof readEnv>;

  try {
    config = readEnv();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Invalid server environment");
    process.exitCode = 1;
    return;
  }

  try {
    await connectDatabase(config.MONGODB_URI);
    const server = createApp(config).listen(config.PORT, config.HOST);
    await once(server, "listening");
    console.info(`Doctor Tracker API listening on ${config.HOST}:${config.PORT}`);

    async function shutdown() {
      if (!server.listening) {
        return;
      }

      try {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      } finally {
        await disconnectDatabase();
      }
    }

    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      process.once(signal, () => {
        void shutdown().catch(() => {
          console.error("Could not shut down the API cleanly");
          process.exitCode = 1;
        });
      });
    }
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`API startup failed (${errorType}). Check MongoDB and the listen address.`);
    process.exitCode = 1;
    await disconnectDatabase();
  }
}

await start();
