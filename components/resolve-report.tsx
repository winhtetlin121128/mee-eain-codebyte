"use client";
import { resolveReport } from "@/lib/actions/admin";
export function ResolveReport({ id }: { id: string }) { return <button className="button" onClick={() => void resolveReport(id)}>Mark resolved</button>; }
