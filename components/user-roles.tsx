"use client";
import { setUserRole } from "@/lib/actions/admin";
export function UserRoles({ id, role }: { id: string; role: "user" | "admin" | "volunteer" }) { return <select className="select" aria-label="User role" value={role} onChange={(event) => void setUserRole(id, event.target.value as typeof role)}><option value="user">user</option><option value="admin">admin</option><option value="volunteer">volunteer</option></select>; }
