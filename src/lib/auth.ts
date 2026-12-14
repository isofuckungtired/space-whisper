export interface LocalAccount {
  username: string;
  passwordHash: string;
  createdAt: number;
}

const ACCOUNTS_KEY = "nutn-island-accounts-v1";
const SESSION_KEY = "nutn-island-session-v1";

function loadAccounts(): Record<string, LocalAccount> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "{}") as Record<string, LocalAccount>;
  } catch {
    return {};
  }
}

function saveAccounts(accounts: Record<string, LocalAccount>) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`nutn-island::${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function getSession(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SESSION_KEY);
}

export function setSession(username: string) {
  localStorage.setItem(SESSION_KEY, username);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export async function registerAccount(username: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const name = username.trim();
  if (name.length < 2) return { ok: false, error: "帳號名稱至少 2 個字" };
  if (name.length > 20) return { ok: false, error: "帳號名稱最多 20 個字" };
  if (password.length < 4) return { ok: false, error: "密碼至少 4 碼" };
  const accounts = loadAccounts();
  const key = name.toLowerCase();
  if (accounts[key]) return { ok: false, error: "這個帳號名稱已被註冊" };
  accounts[key] = { username: name, passwordHash: await hashPassword(password), createdAt: Date.now() };
  saveAccounts(accounts);
  setSession(name);
  return { ok: true };
}

export async function loginAccount(username: string, password: string): Promise<{ ok: true; username: string } | { ok: false; error: string }> {
  const name = username.trim();
  const accounts = loadAccounts();
  const account = accounts[name.toLowerCase()];
  if (!account) return { ok: false, error: "找不到這個帳號，請先註冊" };
  const hash = await hashPassword(password);
  if (hash !== account.passwordHash) return { ok: false, error: "密碼不正確" };
  setSession(account.username);
  return { ok: true, username: account.username };
}
