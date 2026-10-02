import "server-only";
import bcrypt from "bcryptjs";
import { db } from "./firebase-admin";
import type { User, UserDoc } from "./types";

export async function getParentNames(): Promise<string[]> {
  const snap = await db.collection("users").where("role", "==", "parent").get();
  return snap.docs.map((d) => (d.data() as UserDoc).name).sort();
}

export async function getParents(): Promise<{ id: string; name: string }[]> {
  const snap = await db.collection("users").where("role", "==", "parent").get();
  return snap.docs
    .map((d) => ({ id: d.id, name: (d.data() as UserDoc).name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function authenticateParent(
  name: string,
  password: string,
): Promise<User | null> {
  const snap = await db
    .collection("users")
    .where("role", "==", "parent")
    .where("name", "==", name)
    .limit(1)
    .get();
  if (snap.empty) return null;

  const doc = snap.docs[0];
  const data = doc.data() as UserDoc;
  if (!data.passwordHash) return null;

  const valid = await bcrypt.compare(password, data.passwordHash);
  if (!valid) return null;

  return { id: doc.id, name: data.name, role: "parent" };
}

export async function authenticateKid(pin: string): Promise<User | null> {
  const snap = await db.collection("users").where("role", "==", "kid").limit(1).get();
  if (snap.empty) return null;

  const doc = snap.docs[0];
  const data = doc.data() as UserDoc;
  if (!data.pinHash) return null;

  const valid = await bcrypt.compare(pin, data.pinHash);
  if (!valid) return null;

  return { id: doc.id, name: data.name, role: "kid" };
}
