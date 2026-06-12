// ============================================================
// Model de Usuários com bcrypt + Roles
// ============================================================
import { readFile, writeFile } from "fs/promises";
import bcrypt from "bcrypt";

export enum Role {
  ADMIN = "admin",
  USER = "user",
}

export interface User {
  id: number;
  nome: string;
  email: string;
  senha: string;
  role: Role;
}

const ARQUIVO = "dados/usuarios.json";
const SALT_ROUNDS = 10;

async function carregar(): Promise<User[]> {
  try {
    return JSON.parse(await readFile(ARQUIVO, "utf-8"));
  } catch {
    await writeFile(ARQUIVO, "[]");
    return [];
  }
}

async function salvar(users: User[]): Promise<void> {
  await writeFile(ARQUIVO, JSON.stringify(users, null, 2));
}

export async function buscarPorEmail(email: string): Promise<User | undefined> {
  const users = await carregar();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function buscarPorId(id: number): Promise<User | undefined> {
  const users = await carregar();
  return users.find((u) => u.id === id);
}

export async function listarTodos(): Promise<User[]> {
  return carregar();
}

export async function registrar(
  nome: string,
  email: string,
  senhaTexto: string
): Promise<User> {
  const users = await carregar();

  const existente = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (existente) {
    throw new Error("Email já cadastrado");
  }

  const senhaHash = await bcrypt.hash(senhaTexto, SALT_ROUNDS);

  // Primeiro usuário registrado se torna admin automaticamente
  const role: Role = users.length === 0 ? Role.ADMIN : Role.USER;

  const novoUsuario: User = {
    id: (users.at(-1)?.id ?? 0) + 1,
    nome,
    email,
    senha: senhaHash,
    role,
  };

  users.push(novoUsuario);
  await salvar(users);
  return novoUsuario;
}

export async function login(
  email: string,
  senhaTexto: string
): Promise<User | null> {
  const user = await buscarPorEmail(email);
  if (!user) return null;

  const senhaCorreta = await bcrypt.compare(senhaTexto, user.senha);
  if (!senhaCorreta) return null;

  return user;
}
