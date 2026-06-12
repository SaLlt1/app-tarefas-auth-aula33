// ============================================================
// Middlewares de autenticação e autorização (guards)
// ============================================================
import { Request, Response, NextFunction } from "express";
import { Role } from "../models/userModel";

// Verifica se o usuário está autenticado (possui sessão ativa)
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.userId) {
    req.session.flash = "Você precisa fazer login para acessar essa página.";
    res.redirect("/login");
    return;
  }
  next();
}

// Verifica se o usuário autenticado possui o papel (role) exigido
export function requireRole(role: Role) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session.userId) {
      req.session.flash = "Você precisa fazer login para acessar essa página.";
      res.redirect("/login");
      return;
    }

    if (req.session.userRole !== role) {
      req.session.flash = "Acesso negado: permissão insuficiente.";
      res.redirect("/tarefas");
      return;
    }

    next();
  };
}
