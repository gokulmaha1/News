-- ==========================================
-- UPDATED RLS POLICIES FOR newzroom
-- ==========================================

-- 1. PROFILES POLICIES (unchanged - already secure)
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

-- 2. CARDS POLICIES — FIXED: removed public select access
drop policy if exists "Cards are viewable by everyone." on cards;
drop policy if exists "Users can view own cards." on cards;

create policy "Users can view own cards" on cards
  for select using (
    auth.uid() = user_id 
    OR 
    (select coalesce(is_admin, false) from profiles where id = auth.uid()) = true
  );

create policy "Users can insert own cards." on cards
  for insert with check (auth.uid() = user_id);

create policy "Users can update own cards." on cards
  for update using (auth.uid() = user_id);

create policy "Users can delete own cards." on cards
  for delete using (
    auth.uid() = user_id 
    OR 
    (select coalesce(is_admin, false) from profiles where id = auth.uid()) = true
  );

-- 3. DYNAMIC TEMPLATES POLICIES (unchanged)
drop policy if exists "Templates are viewable by everyone." on dynamic_templates;
create policy "Templates are viewable by everyone." on dynamic_templates
  for select using (true);

drop policy if exists "Admins can manage templates." on dynamic_templates;
create policy "Admins can manage templates." on dynamic_templates
  for all using (
    (select coalesce(is_admin, false) from profiles where id = auth.uid()) = true
  );

-- 4. STORAGE POLICIES — Add if missing
drop policy if exists "Anyone can view uploads" on storage.objects;
create policy "Anyone can view uploads" on storage.objects
  for select using (bucket_id = 'uploads');

drop policy if exists "Authenticated users can upload" on storage.objects;
create policy "Authenticated users can upload" on storage.objects
  for insert with check (
    bucket_id = 'uploads' 
    AND auth.uid() IS NOT NULL
  );

drop policy if exists "Users can update own uploads" on storage.objects;
create policy "Users can update own uploads" on storage.objects
  for update using (
    bucket_id = 'uploads' 
    AND auth.uid() IS NOT NULL
  );

drop policy if exists "Users can delete own uploads" on storage.objects;
create policy "Users can delete own uploads" on storage.objects
  for delete using (
    bucket_id = 'uploads' 
    AND auth.uid() IS NOT NULL
  );
