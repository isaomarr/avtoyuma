// Declaration merging: Express-in Request interface-inə user sahəsini əlavə edirik.
import type { AuthUser } from "./auth.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
