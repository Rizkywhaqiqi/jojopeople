import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { enabled } from "@/modules/people/policy";
export const instant = false;
export const metadata:Metadata={title:"JOJO People",manifest:"/people-manifest.webmanifest",robots:{index:false,follow:false}};
export default async function Layout({children}:{children:ReactNode}){await connection();if(!enabled()) return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><section className="w-full max-w-md space-y-5 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"><p className="text-xs font-bold uppercase tracking-widest text-red-700">JOJO People</p><h1 className="text-3xl font-semibold tracking-tight">Portal sedang disiapkan</h1><p className="leading-relaxed text-slate-600">Layanan mandiri karyawan belum diaktifkan. Silakan hubungi HR untuk informasi aktivasi akun.</p><Link href="/" className="inline-block rounded-xl border px-4 py-3 text-sm font-medium">Kembali ke beranda</Link></section></main>;return <main className="min-h-screen bg-slate-50 text-slate-900"><div className="mx-auto max-w-4xl px-4 py-6 sm:px-8">{children}</div></main>}
