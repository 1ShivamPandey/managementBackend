import { connectDB } from "./config/db";
import { logger } from "./config/logger";
import { User } from "./modules/user/user.model";

const seed = async () => {
  await connectDB();

  const admin = await User.findOne({ email: "admin@example.com" });

  if (!admin) {
    await User.create({
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
      password: "Admin@123",
      role: "admin",
      status: "active"
    });
    logger.info("Default admin user created");
  } else {
    logger.info("Default admin user already exists");
  }

  process.exit(0);
};

seed().catch((error) => {
  logger.error("Seed failed", error);
  process.exit(1);
});
