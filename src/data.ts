import { createClient } from "@supabase/supabase-js";
import {sessionStorage} from './sessionStorage';
import {
  tables,
  type Table,
  type RecordItem,
  type Data,
  emptyData,
} from "./model";
const projectUrl = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured = !!projectUrl && !!publishableKey;
export const supabase = configured
  ? createClient(
      projectUrl,
      publishableKey,
      {
        auth: {
          persistSession: true,
          storage: sessionStorage,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      },
    )
  : null;
export async function readData(): Promise<Data> {
  const data = emptyData();
  await Promise.all(
    tables.map(async (t) => {
      const { data: rows, error } = await supabase!.from(t).select("*");
      if (error) throw error;
      data[t] = rows || [];
    }),
  );
  return data;
}
export async function saveRecord(
  table: Table,
  item: RecordItem,
  userId: string,
) {
  const row: Record<string, unknown> = { ...item, user_id: userId };
  if (table === "transactions") {
    if (item.type !== "transfer") row.destination_id = null;
    if (!item.recurring) row.next_date = null;
  }
  if (table === "budgets") {
    row.start_date = item.start_date || null;
    row.end_date = item.end_date || null;
  }
  if (table === "bills") row.reminder_date = item.reminder_date || null;
  const { error } = await supabase!.from(table).upsert(row);
  if (error) throw error;
}
export async function deleteRecords(table: Table, ids: string[]) {
  const { error } = await supabase!.from(table).delete().in("id", ids);
  if (error) throw error;
}
export async function rpc(name: string, args: Record<string, unknown> = {}) {
  const { data, error } = await supabase!.rpc(name, args);
  if (error) throw error;
  return data;
}
