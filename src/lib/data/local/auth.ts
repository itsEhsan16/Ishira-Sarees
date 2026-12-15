import "server-only";
import { cookies } from "next/headers";
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { AuthDriver } from "../repo";
import type { Customer } from "../types";
import { newId, nowIso, read, token, transact, type StoredCustomer } from "./store";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const SESSION_COOKIE = "ishira_session";
const SESSION_DAYS = 30;
const RESET_MINUTES = 60;

const lc = (s: string) => s.trim().toLowerCase();

/** Admins: emails listed in ADMIN_EMAIL (comma separated). */
const adminEmails = () =>
  (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map(lc)
    .filter(Boolean);

async function hash(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

async function verify(password: string, stored: string) {
  const [, saltHex, keyHex] = stored.split("$");
  if (!saltHex || !keyHex) return false;
  const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
  const want = Buffer.from(keyHex, "hex");
  return want.length === key.length && timingSafeEqual(want, key);
}

const publicCustomer = ({ passwordHash: _, ...c }: StoredCustomer): Customer => ({
  ...c,
  isAdmin: c.isAdmin || adminEmails().includes(c.email),
});

async function startSession(customerId: string) {
  const id = token(32);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  await transact(async (tx) => {
    const now = nowIso();
    tx.set("sessions", [...(await tx.get("sessions")).filter((s) => s.expiresAt > now), { id, customerId, expiresAt }]);
  });
  (await cookies()).set(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

/** Creates the local admin account from LOCAL_ADMIN_EMAIL / LOCAL_ADMIN_PASSWORD once. */
async function ensureLocalAdmin() {
  const email = process.env.LOCAL_ADMIN_EMAIL ? lc(process.env.LOCAL_ADMIN_EMAIL) : "";
  const password = process.env.LOCAL_ADMIN_PASSWORD ?? "";
  if (!email || password.length < 8) return;
  const list = await read("customers");
  if (list.some((c) => c.email === email)) return;
  const passwordHash = await hash(password);
  await transact(async (tx) => {
    const cur = await tx.get("customers");
    if (cur.some((c) => c.email === email)) return;
    tx.set("customers", [
      ...cur,
      { id: newId("cus"), email, firstName: "Store", lastName: "Admin", phone: "", newsletter: false, isAdmin: true, createdAt: nowIso(), passwordHash },
    ]);
  });
}

export const localAuth: AuthDriver = {
  async currentUser() {
    const sid = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!sid) return null;
    const session = (await read("sessions")).find((s) => s.id === sid);
    if (!session || session.expiresAt < nowIso()) return null;
    const c = (await read("customers")).find((x) => x.id === session.customerId);
    return c ? publicCustomer(c) : null;
  },

  async signUp({ email, password, firstName, lastName, newsletter }) {
    const e = lc(email);
    const passwordHash = await hash(password);
    const created = await transact(async (tx) => {
      const list = await tx.get("customers");
      if (list.some((c) => c.email === e)) return null;
      const c: StoredCustomer = {
        id: newId("cus"),
        email: e,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: "",
        newsletter,
        isAdmin: false,
        createdAt: nowIso(),
        passwordHash,
      };
      tx.set("customers", [...list, c]);
      return c;
    });
    if (!created) return { ok: false, error: "There's already an account with this email. Try signing in." };
    await startSession(created.id);
    return { ok: true, customer: publicCustomer(created), needsConfirmation: false };
  },

  async signIn(email, password) {
    await ensureLocalAdmin();
    const c = (await read("customers")).find((x) => x.email === lc(email));
    if (!c || !(await verify(password, c.passwordHash))) return { ok: false, error: "That email and password don't match." };
    await startSession(c.id);
    return { ok: true, customer: publicCustomer(c) };
  },

  async signOut() {
    const jar = await cookies();
    const sid = jar.get(SESSION_COOKIE)?.value;
    jar.delete(SESSION_COOKIE);
    if (sid) await transact(async (tx) => tx.set("sessions", (await tx.get("sessions")).filter((s) => s.id !== sid)));
  },

  async requestReset(email, origin) {
    const c = (await read("customers")).find((x) => x.email === lc(email));
    if (!c) return { link: null };
    const t = token(32);
    const expiresAt = new Date(Date.now() + RESET_MINUTES * 6e4).toISOString();
    await transact(async (tx) => {
      const now = nowIso();
      tx.set("resetTokens", [...(await tx.get("resetTokens")).filter((r) => r.expiresAt > now && r.customerId !== c.id), { token: t, customerId: c.id, expiresAt }]);
    });
    return { link: `${origin}/account/reset-password?token=${t}` };
  },

  async resetPassword(t, password) {
    const passwordHash = await hash(password);
    const customerId = await transact(async (tx) => {
      const tokens = await tx.get("resetTokens");
      const row = tokens.find((r) => r.token === t && r.expiresAt > nowIso());
      if (!row) return null;
      tx.set("resetTokens", tokens.filter((r) => r.token !== t));
      const list = await tx.get("customers");
      const c = list.find((x) => x.id === row.customerId);
      if (!c) return null;
      c.passwordHash = passwordHash;
      tx.touch("customers");
      // sign out everywhere else
      tx.set("sessions", (await tx.get("sessions")).filter((s) => s.customerId !== c.id));
      return c.id;
    });
    if (!customerId) return { ok: false, error: "This reset link has expired. Ask for a new one." };
    await startSession(customerId);
    return { ok: true };
  },

  async changePassword(customerId, current, next) {
    const c = (await read("customers")).find((x) => x.id === customerId);
    if (!c || !(await verify(current, c.passwordHash))) return { ok: false, error: "Your current password isn't right." };
    const passwordHash = await hash(next);
    await transact(async (tx) => {
      const list = await tx.get("customers");
      const row = list.find((x) => x.id === customerId);
      if (row) row.passwordHash = passwordHash;
      tx.touch("customers");
    });
    return { ok: true };
  },
};
