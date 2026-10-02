import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function Home() {
  const session = await getSession();
  if (session.role === "parent") redirect("/admin");
  if (session.role === "kid") redirect("/kid");
  redirect("/login");
}
