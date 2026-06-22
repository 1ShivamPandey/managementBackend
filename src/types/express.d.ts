import type { Role } from "../utils/constants";

declare global {
  namespace Express {
    interface User {
      _id: string;
      role: Role;
      email: string;
    }

    interface Request {
      user?: User;
    }
  }
}
