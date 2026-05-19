-- Create a table for Public Profiles
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  brand_name text,
  brand_logo text,
  timezone text default 'Asia/Kolkata',
  has_completed_wizard boolean default false,
  subscription_tier text default 'free',
  default_font text default 'Noto Sans Tamil, sans-serif',
  is_admin boolean default false,
  account_status text default 'active',
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create a table for News Cards
create table if not exists cards (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  content jsonb not null,
  template_id int not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table profiles enable row level security;
alter table cards enable row level security;

-- PROFILES POLICIES
drop policy if exists "Public profiles are viewable by everyone." on profiles;
create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

drop policy if exists "Users can update own profile." on profiles;
create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

drop policy if exists "Users can insert own profile." on profiles;
create policy "Users can insert own profile." on profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Admins can update all profiles." on profiles;
create policy "Admins can update all profiles." on profiles
  for update using (
    (select is_admin from profiles where id = auth.uid()) = true
  );

-- CARDS POLICIES
drop policy if exists "Cards are viewable by everyone." on cards;
create policy "Cards are viewable by everyone." on cards
  for select using (true);

drop policy if exists "Users can view own cards." on cards;
create policy "Users can view own cards." on cards
  for select using (auth.uid() = user_id OR (select is_admin from profiles where id = auth.uid()) = true);

drop policy if exists "Users can insert own cards." on cards;
create policy "Users can insert own cards." on cards
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own cards." on cards;
create policy "Users can update own cards." on cards
  for update using (auth.uid() = user_id);

drop policy if exists "Users can delete own cards." on cards;
create policy "Users can delete own cards." on cards
  for delete using (auth.uid() = user_id OR (select is_admin from profiles where id = auth.uid()) = true);

-- Create a trigger to create a profile on signup
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;
-- DYNAMIC TEMPLATES TABLE
create table if not exists dynamic_templates (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  config jsonb not null default '{"layers": []}',
  preview_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_public boolean default true
);

-- DYNAMIC TEMPLATES POLICIES
alter table dynamic_templates enable row level security;

drop policy if exists "Templates are viewable by everyone." on dynamic_templates;
create policy "Templates are viewable by everyone." on dynamic_templates
  for select using (true);

drop policy if exists "Admins can manage templates." on dynamic_templates;
create policy "Admins can manage templates." on dynamic_templates
  for all using (
    (select is_admin from profiles where id = auth.uid()) = true
  );
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update profiles table to store social connection status
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'::jsonb;

-- 🛡️ SECURE PROFILE COLUMNS AGAINST PRIVILEGE ESCALATION
-- Prevents standard users from manually modifying is_admin, subscription_tier, or account_status.
create or replace function public.secure_profile_updates()
returns trigger as $$
begin
  -- Check if is_admin is being altered by a non-admin
  if (NEW.is_admin IS DISTINCT FROM OLD.is_admin) then
    if not (select coalesce(is_admin, false) from public.profiles where id = auth.uid()) then
      raise exception 'Unauthorized: Cannot modify is_admin field.';
    end if;
  end if;

  -- Check if subscription_tier is being altered by a non-admin
  if (NEW.subscription_tier IS DISTINCT FROM OLD.subscription_tier) then
    if not (select coalesce(is_admin, false) from public.profiles where id = auth.uid()) then
      raise exception 'Unauthorized: Subscription changes must go through payment gateway.';
    end if;
  end if;

  -- Check if account_status is being altered by a non-admin
  if (NEW.account_status IS DISTINCT FROM OLD.account_status) then
    if not (select coalesce(is_admin, false) from public.profiles where id = auth.uid()) then
      raise exception 'Unauthorized: Only administrators can alter account status.';
    end if;
  end if;

  return NEW;
end;
$$ language plpgsql security definer;

drop trigger if exists before_profile_updated on public.profiles;
create trigger before_profile_updated
  before update on public.profiles
  for each row execute procedure public.secure_profile_updates();
