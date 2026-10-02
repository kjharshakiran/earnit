import { requireRole } from "@/lib/session";
import { NavBar } from "@/components/NavBar";

const LINKS = [
  { href: "/admin", label: "Today" },
  { href: "/admin/tasks", label: "Tasks" },
  { href: "/admin/rewards", label: "Rewards" },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/redemptions", label: "Redemptions" },
  { href: "/admin/custody", label: "Schedule" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("parent");

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <NavBar name={session.name} links={LINKS} tone="parent" />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
