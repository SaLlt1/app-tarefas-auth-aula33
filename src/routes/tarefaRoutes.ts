// ============================================================
// Rotas de tarefas (PROTEGIDAS por requireAuth)
// ============================================================
import { Router, Request, Response } from "express";
import * as TarefaModel from "../models/tarefaModel";
import { requireAuth } from "../middlewares/auth";

export const tarefaRoutes = Router();

// Todas as rotas abaixo exigem usuário autenticado
tarefaRoutes.use(requireAuth);

// GET /tarefas — Listar tarefas do usuário logado
tarefaRoutes.get("/tarefas", async (req: Request, res: Response) => {
  const flash = req.session.flash ?? null;
  req.session.flash = null;

  const tarefas = await TarefaModel.listarPorUsuario(req.session.userId!);

  res.render("tarefas", {
    nome: req.session.userName,
    role: req.session.userRole,
    tarefas,
    flash,
  });
});

// POST /tarefas — Adicionar tarefa
tarefaRoutes.post("/tarefas", async (req: Request, res: Response) => {
  const { texto } = req.body;

  if (!texto || !texto.trim()) {
    req.session.flash = "O texto da tarefa não pode estar vazio.";
    return res.redirect("/tarefas");
  }

  await TarefaModel.adicionar(req.session.userId!, texto);
  req.session.flash = "Tarefa adicionada!";
  return res.redirect("/tarefas");
});

// POST /tarefas/:id/concluir — Toggle concluída
tarefaRoutes.post("/tarefas/:id/concluir", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await TarefaModel.concluir(id, req.session.userId!);
  return res.redirect("/tarefas");
});

// POST /tarefas/:id/remover — Remover tarefa
tarefaRoutes.post("/tarefas/:id/remover", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await TarefaModel.remover(id, req.session.userId!);
  return res.redirect("/tarefas");
});
