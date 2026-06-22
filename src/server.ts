import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { logger } from "./config/logger";

const start = async () => {
  try {
    await connectDB();
    app.listen(env.PORT, () => {
      logger.info(`ManageInventory backend running on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

void start();
