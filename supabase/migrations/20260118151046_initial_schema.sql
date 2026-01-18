-- User settings table
create table user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  birth_year integer default 1990,
  expected_lifespan integer default 80,
  theme text default 'system' check (theme in ('light', 'dark', 'system')),
  haptics_enabled boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Custom perspectives table
create table perspectives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  type text not null check (type in ('time', 'goal', 'scale')),
  title text not null,
  subtitle text,
  description text,
  total integer not null,
  filled integer default 0,
  computation jsonb,
  color_filled text default '#FFFFFF',
  color_empty text default '#2A2A2A',
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table user_settings enable row level security;
alter table perspectives enable row level security;

-- RLS Policies for user_settings
create policy "Users can view own settings"
  on user_settings for select
  using (auth.uid() = user_id);

create policy "Users can insert own settings"
  on user_settings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own settings"
  on user_settings for update
  using (auth.uid() = user_id);

-- RLS Policies for perspectives
create policy "Users can view own perspectives"
  on perspectives for select
  using (auth.uid() = user_id);

create policy "Users can insert own perspectives"
  on perspectives for insert
  with check (auth.uid() = user_id);

create policy "Users can update own perspectives"
  on perspectives for update
  using (auth.uid() = user_id);

create policy "Users can delete own perspectives"
  on perspectives for delete
  using (auth.uid() = user_id);

-- Function to auto-create user settings on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.user_settings (user_id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create settings for new users
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at trigger function
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply updated_at triggers
create trigger update_user_settings_updated_at
  before update on user_settings
  for each row execute procedure public.update_updated_at();

create trigger update_perspectives_updated_at
  before update on perspectives
  for each row execute procedure public.update_updated_at();
