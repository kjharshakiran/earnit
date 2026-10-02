import { getParentNames } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { KID_NAME, APP_NAME } from "@/lib/family";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const parentNames = await getParentNames();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-gradient-to-b from-amber-50 to-white px-4 py-16">
      <div className="text-center">
        <div className="mb-1 text-4xl">🌟</div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{APP_NAME}</h1>
        <p className="mt-1 text-sm text-slate-500">Tasks, points, and rewards</p>
      </div>
      <LoginForm parentNames={parentNames} />
    </div>
  );
}
