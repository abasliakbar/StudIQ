# Supabase study data contract

The browser uses the existing publishable/anon key and the signed-in user's Supabase session. It never uses a service-role key. The client expects these tables and columns (Postgres `snake_case`):

- `subjects`: `id` (uuid primary key), `user_id` (uuid references `auth.users`), `name`, `color`, `created_at` (timestamptz)
- `tasks`: `id`, `user_id`, `title`, nullable `notes`, nullable `subject_id`, nullable `due_date` (date), `completed` (boolean), nullable `completed_date` (date), `created_at`
- `habits`: `id`, `user_id`, `name`, nullable `description`, `category`, `icon`, `schedule` (jsonb), `archived` (boolean), nullable `paused_at` (date), `created_at`
- `habit_completions`: `user_id`, `habit_id`, `date` (date), with a unique constraint on `(user_id, habit_id, date)`

IDs on the first three tables must accept client-generated UUIDs. Upserts use `id` as the conflict key; completion upserts use `(user_id, habit_id, date)`. Habit completion rows should reference both the owning user and habit. Subjects deleted from the app have their tasks detached first.

The small profile preferences shown in Settings are saved in the authenticated user's Supabase `user_metadata` under `studiq_profile`; they do not require another table. The account email used for sign-in remains managed by Supabase Auth.

If the existing schema differs, either update `src/services/dataClient.ts` row mappings to match it or apply a migration to the table contract above. Do not add a service-role key to frontend configuration.

## RLS requirements

Enable RLS on all four tables. Policies for each table must scope reads, inserts, updates, and deletes to `auth.uid() = user_id`; upsert requires both insert and update policies. For completions, also ensure the referenced habit belongs to the same `user_id`. Example policy shape:

```sql
alter table public.subjects enable row level security;
create policy "owners manage subjects" on public.subjects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

Repeat that owner policy for `tasks`, `habits`, and `habit_completions`, then add the unique completion constraint if missing:

```sql
create unique index if not exists habit_completions_user_habit_date_key
  on public.habit_completions (user_id, habit_id, date);
```

Inspect existing policies and constraints before applying these statements to avoid duplicate policy names or indexes. No SQL change is needed when the current schema already matches this contract.

## Legacy browser data cleanup

At app startup, StudIQ removes only its old `studiq.v1.*` study keys and migration markers. It does not clear unrelated browser storage or Supabase Auth's session key. No study data is read from or written to browser storage.
