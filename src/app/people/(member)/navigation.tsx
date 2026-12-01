"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation, isCurrentPage } from "@/modules/people/navigation";

export default function MemberNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Layanan karyawan" className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 sm:flex-wrap">
      {navigation.map(({ href, label }) => {
        const active = isCurrentPage(pathname, href);
        return <Link prefetch={false} key={href} href={href} aria-current={active ? "page" : undefined} className={`shrink-0 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-red-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{label}</Link>;
      })}
    </nav>
  );
}
