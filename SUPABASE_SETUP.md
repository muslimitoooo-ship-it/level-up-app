# Optional Supabase Cloud Sync Setup (PC ↔ iPhone)

**SYSTEM // LEVEL UP** works 100% offline-first using `localStorage` out of the box.
Follow these steps only if you want automatic real-time sync between your PC and iPhone.

---

## 1. Create the `user_progress` Table & RLS Policies

In your Supabase project dashboard, open **SQL Editor** and run the following snippet:

```sql
-- 1. Create single-table JSONB sync storage
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Enable Row Level Security (RLS)
alter table public.user_progress enable row level security;

-- 3. Strict per-user policies (users can only read/write their own row)
create policy "Users can view their own progress"
  on public.user_progress
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own progress"
  on public.user_progress
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own progress"
  on public.user_progress
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own progress"
  on public.user_progress
  for delete
  using (auth.uid() = user_id);
```

---

## 2. Add the 2 Required Environment Variables

Copy your **Project URL** and **Anon (Public) Key** from **Supabase Dashboard → Project Settings → API**, then add them to:

- **Local development:** `.env.local` in the project root
- **Production deployment:** Vercel → Project Settings → Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://gojdmlnubbrzxpmderrz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_FsFU7pzk-Oer4uLj0NfZCg_8NMpBhhP
```

Restart `npm run dev` (or redeploy on Vercel). The **Cloud Sync (PC ↔ iPhone)** card in the **Stats** tab will automatically unlock Email + Password sign-in and debounced automatic syncing.
