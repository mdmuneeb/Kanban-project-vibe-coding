create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  columns jsonb not null,
  updated_at timestamptz not null default now(),
  constraint boards_columns_is_array check (jsonb_typeof(columns) = 'array')
);

alter table public.boards enable row level security;

create policy "Users can read their own board"
  on public.boards for select to authenticated using (auth.uid() = owner_id);
create policy "Users can create their own board"
  on public.boards for insert to authenticated with check (auth.uid() = owner_id);
create policy "Users can update their own board"
  on public.boards for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Users can delete their own board"
  on public.boards for delete to authenticated using (auth.uid() = owner_id);

grant select, insert, update, delete on public.boards to authenticated;
