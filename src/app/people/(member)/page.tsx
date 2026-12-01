import Link from "next/link";
import { requirePeople } from "@/modules/people/session";
import { services } from "@/modules/people/navigation";

export default async function Page() {
  const actor = await requirePeople();
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-red-700 p-6 text-white sm:p-8">
        <p className="text-sm text-red-100">Selamat datang</p>
        <h1 className="mt-2 break-words text-2xl font-bold sm:text-3xl">{actor.full_name}</h1>
        <p className="mt-2 text-sm text-red-100">{actor.employee_code}</p>
      </section>
      <section aria-labelledby="services-heading" className="space-y-3">
        <h2 id="services-heading" className="text-lg font-semibold">Layanan mandiri</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {services.map(({ href, label, description }) => (
            <Link prefetch={false} key={href} href={href} className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-red-300">
              <h3 className="font-semibold">{label}</h3>
              <p className="mt-1 text-sm text-slate-600">{description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
