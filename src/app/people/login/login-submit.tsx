"use client";
import { useFormStatus } from "react-dom";

export default function LoginSubmit() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} aria-busy={pending} className="rounded-xl bg-red-700 p-3 font-semibold text-white disabled:cursor-wait disabled:opacity-70">{pending ? "Sedang masuk..." : "Masuk"}</button>;
}
