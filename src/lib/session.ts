import "server-only";
import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";
import { redirect } from "next/navigation";
import type { Role } from "./types";

export interface SessionData {
  userId?: string;
  name?: string;
  role?: Role;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: "earnit-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

/** Server Component guard: redirects to /login if the session doesn't match `role`. */
export async function requireRole(role: Role) {
  const session = await getSession();
  if (session.role !== role || !session.userId) {
    redirect("/login");
  }
  return session as SessionData & { userId: string; name: string; role: Role };
}
