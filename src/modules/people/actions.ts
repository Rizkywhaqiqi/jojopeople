"use server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2/promise";
import { withTransaction, executeSql } from "@/core/db";
import { COOKIE, requirePeople, requirePeopleEnabled } from "./session";
import { token,digest,validPassword,validToken } from "./policy";
import { z } from "zod";
export async function loginPeople(form: FormData) {
 requirePeopleEnabled();
 const code=String(form.get("code")??"").trim(), password=form.get("password");
 if (!code || code.length>40 || !validPassword(password)) redirect("/people/login?error=1");
 const raw=token();
 const started=performance.now();
 let passwordMs=0;
 const ok=await withTransaction(async conn=>{
  const [rows]=await conn.execute<RowDataPacket[]>(`SELECT a.employee_id,a.password_hash,a.failed_attempts,a.locked_until,(a.locked_until>UTC_TIMESTAMP()) locked FROM people_accounts a JOIN employees e ON e.id=a.employee_id WHERE e.employee_code=? AND e.is_active=1 FOR UPDATE OF a`,[code]);
  const a=rows[0];
  if (!a?.password_hash || a.locked) return false;
  const passwordStarted=performance.now();
  const matches=await bcrypt.compare(password,a.password_hash);
  passwordMs=performance.now()-passwordStarted;
  if (!matches) {
   await conn.execute("UPDATE people_accounts SET failed_attempts=?,locked_until=IF(? >= 5,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 15 MINUTE),NULL) WHERE employee_id=?",[(Number(a.failed_attempts)%5)+1,(Number(a.failed_attempts)%5)+1,a.employee_id]);
   return false;
  }
  if (Number(a.failed_attempts)>0 || a.locked_until) await conn.execute("UPDATE people_accounts SET failed_attempts=0,locked_until=NULL WHERE employee_id=?",[a.employee_id]);
  await conn.execute("DELETE FROM people_sessions WHERE employee_id=?",[a.employee_id]);
  await conn.execute("INSERT INTO people_sessions(token_hash,employee_id,expires_at) VALUES(?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 8 HOUR))",[digest(raw),a.employee_id]);
  return true;
 });
 console.info("people.login.timing",JSON.stringify({totalMs:Math.round(performance.now()-started),passwordMs:Math.round(passwordMs)}));
 if(!ok) redirect("/people/login?error=1");
 (await cookies()).set(COOKIE,raw,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/people",maxAge:28800});
 redirect("/people");
}
export async function activatePeople(form: FormData) {
 requirePeopleEnabled();
 const activation=form.get("token"),password=form.get("password");
 if(!validToken(activation)||!validPassword(password)) redirect("/people/activate?error=1");
 const hash=await bcrypt.hash(password,12);
 const result=await executeSql(`UPDATE people_accounts a JOIN employees e ON e.id=a.employee_id SET a.password_hash=?,a.activation_hash=NULL,a.activation_expires=NULL,a.failed_attempts=0,a.locked_until=NULL WHERE a.activation_hash=? AND a.activation_expires>UTC_TIMESTAMP() AND a.password_hash IS NULL AND e.is_active=1`,[hash,digest(activation)]);
 if(result.affectedRows!==1) redirect("/people/activate?error=1");
 redirect("/people/login?activated=1");
}
export async function logoutPeople() {
 requirePeopleEnabled();
 const store=await cookies();const raw=store.get(COOKIE)?.value;
 if(validToken(raw)) await executeSql("DELETE FROM people_sessions WHERE token_hash=?",[digest(raw)]);
 store.set(COOKIE,"",{path:"/people",maxAge:0,httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax"});
 redirect("/people/login");
}
export async function submitPeopleRequest(form:FormData) {
 const actor=await requirePeople();
 const parsed=z.object({kind:z.enum(["PROFILE","LETTER"]),description:z.string().trim().min(10).max(1000)}).safeParse({kind:form.get("kind"),description:form.get("description")});
 if(!parsed.success) redirect("/people/requests?error=1");
 const d=parsed.data;
 const result=await executeSql("INSERT INTO people_requests(employee_id,kind,description) SELECT id,?,? FROM employees WHERE id=? AND is_active=1",[d.kind,d.description,actor.employee_id]);
 redirect(result.affectedRows===1?"/people/requests?ok=1":"/people/requests?error=1");
}
