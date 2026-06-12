// ============================================================
// Rotas do painel administrativo (PROTEGIDAS por requireRole(ADMIN))
// ============================================================
import { Router, Request, Response } from "express";
import * as UserModel from "../models/userModel";
import * as TarefaModel from "../models/tarefaModel";
import { requireAuth, requireRole } from "../middlewares/auth";
import { Role } from "../models/userModel";

export const adminRoutes = Router();

// GET /admin — Listar todos os usuários e suas tarefas (somente ADMIN)
adminRoutes.get(
  "/admin",
  requireAuth,
  requireRole(Role.ADMIN),
  async (req: Request, res: Response) => {
    const flash = req.session.flash ?? null;
    req.session.flash = null;

    const usuarios = await UserModel.listarTodos();
    const tarefas = await TarefaModel.listarTodas();

    // Agrupa as tarefas por usuário para exibição no painel
    const usuariosComTarefas = usuarios.map((u) => ({
      id: u.id,
      nome: u.nome,
      email: u.email,
      role: u.role,
      tarefas: tarefas.filter((t) => t.userId === u.id),
    }));

    res.render("admin", {
      nome: req.session.userName,
      usuarios: usuariosComTarefas,
      flash,
    });
  }
);
