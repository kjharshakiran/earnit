"use server";

import { redirect } from "next/navigation";
import { authenticateKid, authenticateParent } from "@/lib/auth";
import { getSession } from "@/lib/session";

export interface LoginState {
  error?: string;
}

export async function loginParentAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const name = String(formData.get("name") ?? "");
  const password = String(formData.get("password") ?? "");

  const user = await authenticateParent(name, password);
  if (!user) return { error: "Incorrect name or password." };

  const session = await getSession();
  session.userId = user.id;
  session.name = user.name;
  session.role = "parent";
  await session.save();

  redirect("/admin");
}

export async function loginKidAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const pin = String(formData.get("pin") ?? "");

  const user = await authenticateKid(pin);
  if (!user) return { error: "Incorrect PIN." };

  const session = await getSession();
  session.userId = user.id;
  session.name = user.name;
  session.role = "kid";
  await session.save();

  redirect("/kid");
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}
