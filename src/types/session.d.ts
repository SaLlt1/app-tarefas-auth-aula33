// ============================================================
// Tipagem da session
// ============================================================
import "express-session";
import { Role } from "../models/userModel";

declare module "express-session" {
  interface SessionData {
    userId: number;
    userName: string;
    userRole: Role;
    flash: string | null;
  }
}
