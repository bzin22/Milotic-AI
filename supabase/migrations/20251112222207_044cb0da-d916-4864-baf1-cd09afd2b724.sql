-- Create todos table
create table public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  completed boolean default false not null,
  created_at timestamp with time zone default now() not null
);

-- Enable Row Level Security
alter table public.todos enable row level security;

-- Create RLS policies
create policy "Users can view their own todos"
  on public.todos
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own todos"
  on public.todos
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own todos"
  on public.todos
  for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can delete their own todos"
  on public.todos
  for delete
  to authenticated
  using (auth.uid() = user_id);