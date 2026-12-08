import { AuthForm } from "@/components/AuthForm";
import { KanbanBoard } from "@/components/KanbanBoard";
import { getInitialColumns } from "@/lib/initial-data";
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { io } from "next/cache";

export default function Home() {
  return <Suspense fallback={<main className="p-10 text-center text-sm text-slate-500">Loading your workspace…</main>}><Workspace /></Suspense>;
}

async function Workspace() {
  await io();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <AuthForm />;

  let { data: board, error } = await supabase
    .from("boards")
    .select("id, columns")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!error && !board) {
    const { data: created, error: createError } = await supabase
      .from("boards")
      .insert({ owner_id: user.id, columns: getInitialColumns() })
      .select("id, columns")
      .single();
    board = created;
    error = createError;
  }

  if (error || !board) {
    return <main className="mx-auto max-w-xl p-10 text-center"><h1 className="text-xl font-bold">Could not load your board</h1><p className="mt-2 text-sm text-slate-500">{error?.message ?? "Please refresh and try again."}</p></main>;
  }

  return <KanbanBoard initialColumns={board.columns} userEmail={user.email ?? ""} boardId={board.id} />;
}
