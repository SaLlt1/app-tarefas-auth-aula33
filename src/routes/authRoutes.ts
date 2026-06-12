// ============================================================
// Rotas de autenticação
// ============================================================
import { Router, Request, Response } from "express";
import * as UserModel from "../models/userModel";

export const authRoutes = Router();

// Regex simples para validação de formato de e-mail
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /login — renderizar tela de login com flash
authRoutes.get("/login", (req: Request, res: Response) => {
  const flash = req.session.flash ?? null;
  req.session.flash = null;
  res.render("login", { flash });
});

// GET /registro — renderizar tela de registro com flash
authRoutes.get("/registro", (req: Request, res: Response) => {
  const flash = req.session.flash ?? null;
  req.session.flash = null;
  res.render("registro", { flash });
});

// POST /registro
authRoutes.post("/registro", async (req: Request, res: Response) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    req.session.flash = "Preencha todos os campos.";
    return res.redirect("/registro");
  }

  if (!EMAIL_REGEX.test(email)) {
    req.session.flash = "Formato de e-mail inválido.";
    return res.redirect("/registro");
  }

  if (senha.length < 6) {
    req.session.flash = "A senha deve ter no mínimo 6 caracteres.";
    return res.redirect("/registro");
  }

  try {
    await UserModel.registrar(nome, email, senha);
    req.session.flash = "Conta criada com sucesso! Faça login.";
    return res.redirect("/login");
  } catch (err) {
    req.session.flash = "Este e-mail já está cadastrado.";
    return res.redirect("/registro");
  }
});

// POST /login
authRoutes.post("/login", async (req: Request, res: Response) => {
  const { email, senha } = req.body;

  const user = await UserModel.login(email, senha);

  if (!user) {
    req.session.flash = "Email ou senha incorretos.";
    return res.redirect("/login");
  }

  req.session.userId = user.id;
  req.session.userName = user.nome;
  req.session.userRole = user.role;
  req.session.flash = `Bem-vindo, ${user.nome}!`;

  return res.redirect("/tarefas");
});

// GET /logout — destruir session
authRoutes.get("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});
