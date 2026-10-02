"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/login/actions";
import { KID_NAME, APP_NAME } from "@/lib/family";

const ACTIVE_TONE = {
  parent: "bg-indigo-50 text-indigo-700",
  kid: "bg-amber-50 text-amber-700",
};

export function NavBar({
  name,
  links,
  tone = "parent",
}: {
  name: string;
  links: { href: string; label: string }[];
  tone?: "parent" | "kid";
}) {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-slate-900">{APP_NAME}</span>
          <nav className="flex gap-1 text-sm">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                  pathname === l.href
                    ? ACTIVE_TONE[tone]
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>{name}</span>
          <form action={logoutAction}>
            <button type="submit" className="text-slate-500 hover:text-slate-900">
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
