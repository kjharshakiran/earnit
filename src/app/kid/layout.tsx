import { requireRole } from "@/lib/session";
import { getPointsBalance } from "@/lib/points";
import { NavBar } from "@/components/NavBar";

const LINKS = [
  { href: "/kid", label: "Today" },
  { href: "/kid/rewards", label: "Rewards" },
  { href: "/kid/calendar", label: "Calendar" },
  { href: "/kid/history", label: "My Progress" },
];

export default async function KidLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("kid");
  const balance = await getPointsBalance();

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <NavBar name={session.name} links={LINKS} tone="kid" />
      <div className="bg-gradient-to-r from-amber-400 to-orange-500 py-2 text-center text-sm font-semibold text-white">
        🪙 {balance} points
      </div>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
