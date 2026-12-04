-- Run once in the Supabase SQL Editor. Then set SUPABASE_URL and SUPABASE_SECRET_KEY (sb_secret_...)
-- in the Vercel "backend" project. Never commit the key: this repository is public.

create table public.contacts (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 100),
  phone text not null check (char_length(phone) <= 20),
  email text check (char_length(email) <= 150),
  message text not null check (char_length(message) <= 2000),
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index on public.contacts (ip_hash, created_at);

-- RLS on with no policy: the public keys can neither read nor write.
alter table public.contacts enable row level security;
revoke all on public.contacts from anon, authenticated;
grant select, insert on public.contacts to service_role;

-- Saves a message unless this address already sent 5 in the last 10 minutes.
create function public.submit_contact(p_name text, p_phone text, p_email text, p_message text, p_ip_hash text)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- One request at a time per address, so parallel sends cannot slip past the count.
  perform pg_advisory_xact_lock(hashtext(p_ip_hash));
  if (select count(*) from public.contacts
      where ip_hash = p_ip_hash and created_at > now() - interval '10 minutes') >= 5 then
    return false;
  end if;
  insert into public.contacts (name, phone, email, message, ip_hash)
  values (p_name, p_phone, p_email, p_message, p_ip_hash);
  return true;
end $$;

revoke execute on function public.submit_contact from public, anon, authenticated;
grant execute on function public.submit_contact to service_role;
