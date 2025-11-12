-- Drop existing RLS policies
drop policy if exists "Users can view their own todos" on public.todos;
drop policy if exists "Users can insert their own todos" on public.todos;
drop policy if exists "Users can update their own todos" on public.todos;
drop policy if exists "Users can delete their own todos" on public.todos;

-- Make user_id nullable since it's now public
alter table public.todos alter column user_id drop not null;

-- Create public RLS policies
create policy "Anyone can view todos"
  on public.todos
  for select
  to anon, authenticated
  using (true);

create policy "Anyone can insert todos"
  on public.todos
  for insert
  to anon, authenticated
  with check (true);

create policy "Anyone can update todos"
  on public.todos
  for update
  to anon, authenticated
  using (true);

create policy "Anyone can delete todos"
  on public.todos
  for delete
  to anon, authenticated
  using (true);