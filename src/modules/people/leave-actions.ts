"use server";
import { requirePeople } from "./session";
import { withTransaction } from "@/core/db";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";

export async function requestLeave(form: FormData) {
  const actor = await requirePeople();
  const parsed = z.object({
    type: z.coerce.number().int().positive(),
    start: z.string().date(),
    end: z.string().date(),
    reason: z.string().trim().min(5).max(500),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success || parsed.data.end < parsed.data.start ||
      parsed.data.start.slice(0,4) !== parsed.data.end.slice(0,4)) {
    redirect("/people/leave?error=1");
  }
  const d = parsed.data;
  const ok = await withTransaction(async (conn) => {
    // Serialize concurrent ESS submissions on the account, not the employee master.
    const [accounts] = await conn.execute<RowDataPacket[]>(
      "SELECT employee_id FROM people_accounts WHERE employee_id=? AND password_hash IS NOT NULL FOR UPDATE",
      [actor.employee_id],
    );
    if (!accounts.length) return false;
    const [overlap] = await conn.execute<RowDataPacket[]>(
      "SELECT id FROM leave_requests WHERE employee_id=? AND status IN ('PENDING','APPROVED') AND start_date<=? AND end_date>=? LIMIT 1",
      [actor.employee_id,d.end,d.start],
    );
    if (overlap.length) return false;
    const [result] = await conn.execute<ResultSetHeader>(
      "INSERT INTO leave_requests(employee_id,leave_type_id,start_date,end_date,reason) SELECT e.id,t.id,?,?,? FROM employees e JOIN leave_types t ON t.id=? AND t.is_active=1 WHERE e.id=? AND e.is_active=1",
      [d.start,d.end,d.reason,d.type,actor.employee_id],
    );
    return result.affectedRows === 1;
  });
  redirect(ok ? "/people/leave?ok=1" : "/people/leave?error=1");
}
