-- =====================================================================
-- DIAUTOS · Esquema de base de datos para Supabase
-- Pegar completo en: Supabase > SQL Editor > New query > Run
-- =====================================================================

-- ---------- 1. TABLAS DE PLATAFORMA Y TALLERES ----------

create table if not exists public.workshops (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 80),
  status      text not null default 'active' check (status in ('active','suspended')),
  created_at  timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  full_name     text,
  status        text not null default 'active' check (status in ('active','suspended')),
  last_seen_at  timestamptz,
  created_at    timestamptz not null default now()
);

-- MVP: cada usuario pertenece a UN solo taller (user_id es la clave primaria)
create table if not exists public.workshop_members (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  workshop_id  uuid not null references public.workshops(id) on delete cascade,
  role         text not null default 'mechanic' check (role in ('owner','mechanic')),
  created_at   timestamptz not null default now()
);
create index if not exists idx_members_workshop on public.workshop_members(workshop_id);

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- ---------- 2. DATOS PRIVADOS DE CADA TALLER ----------

create table if not exists public.customers (
  id           uuid primary key default gen_random_uuid(),
  workshop_id  uuid not null references public.workshops(id) on delete cascade,
  name         text not null,
  phone        text,
  created_at   timestamptz not null default now()
);
create index if not exists idx_customers_workshop on public.customers(workshop_id);

create table if not exists public.vehicles (
  id           uuid primary key default gen_random_uuid(),
  workshop_id  uuid not null references public.workshops(id) on delete cascade,
  customer_id  uuid references public.customers(id) on delete set null,
  plate        text not null,
  make         text not null,
  model        text not null,
  year         int check (year between 1980 and 2100),
  engine       text,
  created_at   timestamptz not null default now(),
  unique (workshop_id, plate)
);
create index if not exists idx_vehicles_workshop on public.vehicles(workshop_id);

-- ---------- 3. BASE DE CONOCIMIENTO GLOBAL (sin datos de talleres) ----------

create table if not exists public.kb_faults (
  id           serial primary key,
  name         text not null unique,
  system       text,
  description  text
);

create table if not exists public.kb_symptoms (
  id    serial primary key,
  name  text not null unique
);

create table if not exists public.kb_dtc (
  code         text primary key check (code ~ '^[PCBU][0-9A-F]{4}$'),
  description  text not null
);

-- weight = "pseudo-conteos": cuanto mas alto, mas probable esa falla para ese codigo
create table if not exists public.kb_dtc_fault (
  dtc       text not null references public.kb_dtc(code) on delete cascade,
  fault_id  int  not null references public.kb_faults(id) on delete cascade,
  weight    numeric not null default 1 check (weight > 0),
  primary key (dtc, fault_id)
);

create table if not exists public.kb_symptom_fault (
  symptom_id  int not null references public.kb_symptoms(id) on delete cascade,
  fault_id    int not null references public.kb_faults(id) on delete cascade,
  weight      numeric not null default 1 check (weight > 0),
  primary key (symptom_id, fault_id)
);

create table if not exists public.kb_tests (
  id           serial primary key,
  fault_id     int not null references public.kb_faults(id) on delete cascade,
  description  text not null,
  difficulty   int not null default 1 check (difficulty between 1 and 3)  -- 1 facil, 3 dificil
);
create index if not exists idx_kb_tests_fault on public.kb_tests(fault_id);

-- Aprendizaje anonimo: SIN workshop_id, SIN patente, SIN cliente.
-- workshop_hashes solo sirve para contar talleres distintos.
create table if not exists public.kb_learning (
  dtc              text not null,
  make             text not null,
  fault_id         int  not null references public.kb_faults(id) on delete cascade,
  confirmations    int  not null default 0,
  workshop_hashes  text[] not null default '{}',
  primary key (dtc, make, fault_id)
);

-- ---------- 4. DIAGNOSTICOS (privados por taller) ----------

create table if not exists public.diagnoses (
  id                uuid primary key default gen_random_uuid(),
  workshop_id       uuid not null references public.workshops(id) on delete cascade,
  vehicle_id        uuid not null references public.vehicles(id) on delete cascade,
  created_by        uuid not null references auth.users(id),
  dtc_codes         text[] not null default '{}',
  symptom_ids       int[]  not null default '{}',
  odometer          int check (odometer is null or odometer >= 0),
  ranking           jsonb  not null default '[]'::jsonb,
  explanation       text,
  confirmed_fault_id int references public.kb_faults(id),
  confirmed_at      timestamptz,
  notes             text,
  created_at        timestamptz not null default now()
);
create index if not exists idx_diag_workshop on public.diagnoses(workshop_id, created_at desc);
create index if not exists idx_diag_vehicle  on public.diagnoses(vehicle_id, created_at desc);

-- ---------- 5. FUNCIONES AUXILIARES ----------

-- ¿El usuario logueado es miembro activo de este taller (y ni el taller ni el usuario estan suspendidos)?
create or replace function public.is_workshop_member(w uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from workshop_members m
    join workshops s on s.id = m.workshop_id
    join profiles  p on p.user_id = m.user_id
    where m.workshop_id = w
      and m.user_id = auth.uid()
      and s.status = 'active'
      and p.status = 'active'
  );
$$;

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from platform_admins where user_id = auth.uid());
$$;

-- Crea el perfil automaticamente al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (user_id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Perfiles para usuarios que ya existian antes de correr este script
insert into public.profiles (user_id, full_name)
select id, split_part(email, '@', 1) from auth.users
on conflict do nothing;

-- ---------- 6. FUNCIONES (RPC) QUE USA LA APP ----------

-- Contexto del usuario actual (no depende del estado de suspension, para poder mostrar el aviso)
create or replace function public.my_context()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'user_id', p.user_id,
    'full_name', p.full_name,
    'user_status', p.status,
    'is_admin', exists (select 1 from platform_admins a where a.user_id = p.user_id),
    'workshop_id', s.id,
    'workshop_name', s.name,
    'workshop_status', s.status,
    'role', m.role
  )
  from profiles p
  left join workshop_members m on m.user_id = p.user_id
  left join workshops s on s.id = m.workshop_id
  where p.user_id = auth.uid();
$$;

create or replace function public.touch_activity()
returns void language sql security definer set search_path = public as $$
  update profiles set last_seen_at = now() where user_id = auth.uid();
$$;

create or replace function public.create_workshop(p_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  if exists (select 1 from workshop_members where user_id = auth.uid()) then
    raise exception 'Ya perteneces a un taller';
  end if;
  insert into workshops (name) values (trim(p_name)) returning id into new_id;
  insert into workshop_members (user_id, workshop_id, role) values (auth.uid(), new_id, 'owner');
  return new_id;
end $$;

-- Equipo del taller del usuario (nombres y emails de sus propios companeros)
create or replace function public.workshop_team()
returns table (user_id uuid, full_name text, email text, role text, status text)
language sql stable security definer set search_path = public as $$
  select m.user_id, p.full_name, u.email::text, m.role, p.status
  from workshop_members m
  join profiles p on p.user_id = m.user_id
  join auth.users u on u.id = m.user_id
  where m.workshop_id = (select workshop_id from workshop_members where user_id = auth.uid())
    and is_workshop_member(m.workshop_id)
  order by m.role, p.full_name;
$$;

-- El dueño suma a un mecanico que YA se registro en la app
create or replace function public.add_mechanic(p_email text)
returns void language plpgsql security definer set search_path = public as $$
declare my_ws uuid; target uuid;
begin
  select workshop_id into my_ws from workshop_members where user_id = auth.uid() and role = 'owner';
  if my_ws is null or not is_workshop_member(my_ws) then raise exception 'Solo el dueño del taller puede agregar mecánicos'; end if;
  select id into target from auth.users where lower(email) = lower(trim(p_email));
  if target is null then raise exception 'Ese email todavía no se registró en la app'; end if;
  if exists (select 1 from workshop_members where user_id = target) then raise exception 'Ese usuario ya pertenece a un taller'; end if;
  insert into workshop_members (user_id, workshop_id, role) values (target, my_ws, 'mechanic');
end $$;

create or replace function public.remove_mechanic(p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare my_ws uuid;
begin
  select workshop_id into my_ws from workshop_members where user_id = auth.uid() and role = 'owner';
  if my_ws is null or not is_workshop_member(my_ws) then raise exception 'Solo el dueño puede quitar mecánicos'; end if;
  delete from workshop_members where user_id = p_user and workshop_id = my_ws and role = 'mechanic';
end $$;

-- Aprendizaje GLOBAL ANONIMO (lo usa el motor de reglas). Solo devuelve señales con
-- suficientes talleres distintos. min_workshops = 2 por defecto; ponelo en 1 para probar con un solo taller.
create or replace function public.get_learning(p_dtcs text[], p_make text, min_workshops int default 2)
returns table (dtc text, fault_id int, confirmations int)
language sql stable security definer set search_path = public as $$
  select l.dtc, l.fault_id, l.confirmations
  from kb_learning l
  where auth.uid() is not null
    and l.dtc = any(p_dtcs)
    and l.make = upper(trim(p_make))
    and cardinality(l.workshop_hashes) >= min_workshops;
$$;

-- Confirmar la falla real: guarda en el historial Y alimenta la base global de forma anonima
create or replace function public.confirm_diagnosis(p_diagnosis uuid, p_fault int, p_notes text default null)
returns void language plpgsql security definer set search_path = public as $$
declare d diagnoses%rowtype; v vehicles%rowtype; code text; h text;
begin
  select * into d from diagnoses where id = p_diagnosis;
  if not found or not is_workshop_member(d.workshop_id) then raise exception 'No autorizado'; end if;
  if d.confirmed_fault_id is not null then raise exception 'Este diagnóstico ya fue confirmado'; end if;
  if not exists (select 1 from kb_faults where id = p_fault) then raise exception 'Falla inexistente'; end if;

  update diagnoses
     set confirmed_fault_id = p_fault, confirmed_at = now(), notes = nullif(trim(p_notes), '')
   where id = p_diagnosis;

  select * into v from vehicles where id = d.vehicle_id;
  h := md5(d.workshop_id::text);

  foreach code in array d.dtc_codes loop
    insert into kb_learning (dtc, make, fault_id, confirmations, workshop_hashes)
    values (code, upper(trim(v.make)), p_fault, 1, array[h])
    on conflict (dtc, make, fault_id) do update
      set confirmations   = kb_learning.confirmations + 1,
          workshop_hashes = (select coalesce(array_agg(distinct x), '{}') from unnest(kb_learning.workshop_hashes || h) x);
  end loop;
end $$;

-- ---------- 7. PANEL ADMIN GLOBAL (solo conteos, nunca contenido privado) ----------

create or replace function public.admin_metrics()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not is_platform_admin() then raise exception 'No autorizado'; end if;
  return jsonb_build_object(
    'workshops_total',   (select count(*) from workshops),
    'workshops_active',  (select count(*) from workshops where status = 'active'),
    'users_total',       (select count(*) from profiles),
    'users_active_7d',   (select count(*) from profiles where last_seen_at > now() - interval '7 days'),
    'diagnoses_total',   (select count(*) from diagnoses),
    'diagnoses_7d',      (select count(*) from diagnoses where created_at > now() - interval '7 days'),
    'confirmed_total',   (select count(*) from diagnoses where confirmed_fault_id is not null)
  );
end $$;

create or replace function public.admin_list_workshops()
returns table (id uuid, name text, status text, created_at timestamptz, members bigint, diagnoses bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_platform_admin() then raise exception 'No autorizado'; end if;
  return query
    select w.id, w.name, w.status, w.created_at,
           (select count(*) from workshop_members m where m.workshop_id = w.id),
           (select count(*) from diagnoses d where d.workshop_id = w.id)
    from workshops w order by w.created_at desc;
end $$;

create or replace function public.admin_list_users()
returns table (user_id uuid, email text, full_name text, status text, last_seen_at timestamptz, workshop_name text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_platform_admin() then raise exception 'No autorizado'; end if;
  return query
    select p.user_id, u.email::text, p.full_name, p.status, p.last_seen_at, w.name
    from profiles p
    join auth.users u on u.id = p.user_id
    left join workshop_members m on m.user_id = p.user_id
    left join workshops w on w.id = m.workshop_id
    order by p.created_at desc;
end $$;

create or replace function public.admin_set_workshop_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_platform_admin() then raise exception 'No autorizado'; end if;
  if p_status not in ('active','suspended') then raise exception 'Estado inválido'; end if;
  update workshops set status = p_status where id = p_id;
end $$;

create or replace function public.admin_set_user_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_platform_admin() then raise exception 'No autorizado'; end if;
  if p_status not in ('active','suspended') then raise exception 'Estado inválido'; end if;
  if p_id = auth.uid() then raise exception 'No podés suspenderte a vos mismo'; end if;
  update profiles set status = p_status where user_id = p_id;
end $$;

-- ---------- 8. SEGURIDAD: ROW LEVEL SECURITY ----------

alter table public.workshops        enable row level security;
alter table public.profiles         enable row level security;
alter table public.workshop_members enable row level security;
alter table public.platform_admins  enable row level security;
alter table public.customers        enable row level security;
alter table public.vehicles         enable row level security;
alter table public.diagnoses        enable row level security;
alter table public.kb_faults        enable row level security;
alter table public.kb_symptoms      enable row level security;
alter table public.kb_dtc           enable row level security;
alter table public.kb_dtc_fault     enable row level security;
alter table public.kb_symptom_fault enable row level security;
alter table public.kb_tests         enable row level security;
alter table public.kb_learning      enable row level security;  -- sin politicas: solo accesible via funciones

-- Taller y membresias: solo lectura para miembros; las escrituras van por funciones RPC
drop policy if exists "ver mi taller" on public.workshops;
create policy "ver mi taller" on public.workshops for select to authenticated
  using (public.is_workshop_member(id));

drop policy if exists "ver mi membresia" on public.workshop_members;
create policy "ver mi membresia" on public.workshop_members for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "ver mi perfil" on public.profiles;
create policy "ver mi perfil" on public.profiles for select to authenticated
  using (user_id = auth.uid());
-- (platform_admins y kb_learning: sin politicas = nadie las lee directamente)

-- Datos privados: SOLO miembros activos del mismo taller
drop policy if exists "clientes del taller" on public.customers;
create policy "clientes del taller" on public.customers for all to authenticated
  using (public.is_workshop_member(workshop_id))
  with check (public.is_workshop_member(workshop_id));

drop policy if exists "vehiculos del taller" on public.vehicles;
create policy "vehiculos del taller" on public.vehicles for all to authenticated
  using (public.is_workshop_member(workshop_id))
  with check (public.is_workshop_member(workshop_id));

drop policy if exists "diagnosticos del taller (lectura)" on public.diagnoses;
create policy "diagnosticos del taller (lectura)" on public.diagnoses for select to authenticated
  using (public.is_workshop_member(workshop_id));

drop policy if exists "diagnosticos del taller (alta)" on public.diagnoses;
create policy "diagnosticos del taller (alta)" on public.diagnoses for insert to authenticated
  with check (public.is_workshop_member(workshop_id) and created_by = auth.uid());
-- Los diagnosticos no se editan directo: se confirman con confirm_diagnosis()

-- Base de conocimiento: lectura para usuarios logueados; escritura solo desde el SQL Editor
do $$
declare t text;
begin
  foreach t in array array['kb_faults','kb_symptoms','kb_dtc','kb_dtc_fault','kb_symptom_fault','kb_tests'] loop
    execute format('drop policy if exists "kb lectura" on public.%I', t);
    execute format('create policy "kb lectura" on public.%I for select to authenticated using (true)', t);
  end loop;
end $$;

-- ---------- 9. PERMISOS DE FUNCIONES ----------
revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.is_workshop_member(uuid), public.is_platform_admin(), public.my_context(), public.touch_activity(),
  public.create_workshop(text), public.workshop_team(), public.add_mechanic(text), public.remove_mechanic(uuid),
  public.get_learning(text[], text, int), public.confirm_diagnosis(uuid, int, text),
  public.admin_metrics(), public.admin_list_workshops(), public.admin_list_users(),
  public.admin_set_workshop_status(uuid, text), public.admin_set_user_status(uuid, text)
to authenticated;

-- ---------- 10. TE CONVIERTE EN ADMIN GLOBAL ----------
-- 1) Registrate en la app. 2) Descomenta, pone TU email y ejecuta SOLO esta linea:
-- insert into public.platform_admins (user_id) select id from auth.users where email = 'TU_EMAIL@ejemplo.com';
