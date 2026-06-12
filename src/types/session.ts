// ============================================================
// Tipagem da session
// ============================================================
import "express-session";

declare module "express-session" {
  interface SessionData {
    userId: number;
    userName: string;
    userRole: "admin" | "user";
    flash: string | null;
  }
}
