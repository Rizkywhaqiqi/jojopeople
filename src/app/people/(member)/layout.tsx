import type { ReactNode } from "react";
import Link from "next/link";
import { requirePeople } from "@/modules/people/session";
import { logoutPeople } from "@/modules/people/actions";
import MemberNavigation from "./navigation";

export default async function Layout({ children }: { children: ReactNode }) {
  await requirePeople();
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/people" className="text-xl font-bold text-red-700">JOJO People</Link>
        <form action={logoutPeople}>
          <button className="rounded-xl border bg-white px-4 py-2.5 text-sm font-medium">Keluar</button>
        </form>
      </header>
      <MemberNavigation />
      {children}
    </div>
  );
}
