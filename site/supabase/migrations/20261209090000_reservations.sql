-- ==========================================================================
--  Réservations en ligne
--  Le site (clé service) propose les créneaux et enregistre ; l'équipe gère
--  depuis le back-office. Le public n'a aucun accès direct aux tables.
-- ==========================================================================

create type service_repas as enum ('midi', 'soir');
create type statut_resa as enum ('confirmee', 'annulee', 'venue', 'absente');
create type source_resa as enum ('en_ligne', 'telephone', 'sur_place');

-- Réglages généraux (une ligne), modifiables par les gérants.
create table reglages_resa (
  id                     boolean primary key default true check (id),
  ouvert_en_ligne        boolean not null default true,
  capacite_service       int not null default 40 check (capacite_service between 1 and 300),
  capacite_quart         int not null default 16 check (capacite_quart between 1 and 300),
  max_couverts_en_ligne  int not null default 8  check (max_couverts_en_ligne between 1 and 30),
  delai_min_minutes      int not null default 120 check (delai_min_minutes between 0 and 2880),
  horizon_jours          int not null default 60 check (horizon_jours between 7 and 365),
  lien_avis_google       text check (lien_avis_google is null or lien_avis_google ~ '^https://'),
  updated_at             timestamptz not null default now()
);
insert into reglages_resa default values;
create trigger reglages_resa_touch before update on reglages_resa for each row execute function touch_updated_at();

-- Créneaux d'arrivée par jour de semaine (1 = lundi … 7 = dimanche, ISO).
create table horaires_resa (
  jour_semaine     int not null check (jour_semaine between 1 and 7),
  service          service_repas not null,
  ouvert           boolean not null default true,
  premiere_arrivee time not null,
  derniere_arrivee time not null,
  primary key (jour_semaine, service),
  constraint horaires_ordre check (premiere_arrivee <= derniere_arrivee)
);

-- Horaires relevés sur le site : fermé le mercredi, le mardi soir et le dimanche soir.
insert into horaires_resa (jour_semaine, service, ouvert, premiere_arrivee, derniere_arrivee)
select j, s::service_repas,
       case
         when j = 3 then false
         when s = 'soir' and j in (2, 7) then false
         else true
       end,
       case when s = 'midi' then '12:00'::time else '19:15'::time end,
       case when s = 'midi' then '13:15'::time else '20:30'::time end
from generate_series(1, 7) j, unnest(array['midi', 'soir']) s;

-- Fermetures exceptionnelles (congés, privatisation…). Service vide = journée entière.
create table fermetures (
  id         uuid primary key default gen_random_uuid(),
  du         date not null,
  au         date not null,
  service    service_repas,
  motif      text check (char_length(motif) <= 120),
  created_at timestamptz not null default now(),
  constraint fermeture_ordre check (du <= au)
);

create table reservations (
  id               uuid primary key default gen_random_uuid(),
  jeton            text not null unique default replace(replace(encode(extensions.gen_random_bytes(18), 'base64'), '+', '-'), '/', '_'),
  jour             date not null,
  heure            time not null,
  service          service_repas not null,
  couverts         int not null check (couverts between 1 and 60),
  nom              text not null check (char_length(btrim(nom)) between 2 and 80),
  telephone        text not null check (char_length(telephone) between 6 and 30),
  email            text check (char_length(email) <= 200),
  message          text check (char_length(message) <= 400),
  statut           statut_resa not null default 'confirmee',
  annulee_par      text check (annulee_par in ('client', 'restaurant')),
  source           source_resa not null default 'en_ligne',
  cree_par         uuid references auth.users(id) on delete set null,
  confirmation_le  timestamptz,
  rappel_le        timestamptz,
  avis_le          timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint resa_annulee_coherente check ((statut = 'annulee') = (annulee_par is not null))
);
create index reservations_jour_idx on reservations (jour, service) where statut <> 'annulee';
create trigger reservations_touch before update on reservations for each row execute function touch_updated_at();

comment on column reservations.jeton is 'Secret du lien « gérer ma réservation » envoyé au client.';

-- --------------------------------------------------------------------------
--  Disponibilités
-- --------------------------------------------------------------------------

create or replace function maintenant_paris()
returns timestamp
language sql stable
set search_path = public, pg_temp
as $$ select (now() at time zone 'Europe/Paris'); $$;

-- Créneaux d'un jour pour un nombre de couverts. p_exclure : réservation à ne
-- pas compter (quand un client modifie la sienne).
create or replace function creneaux_du_jour(p_jour date, p_couverts int, p_exclure uuid default null)
returns table (heure time, service service_repas, restant int, disponible boolean)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  r reglages_resa;
  h horaires_resa;
  t time;
  v_pris_service int;
  v_pris_quart int;
  v_limite timestamp;
begin
  select * into r from reglages_resa;
  if p_jour is null or p_couverts is null or p_couverts < 1 then return; end if;
  if p_jour < aujourdhui_paris() or p_jour > aujourdhui_paris() + r.horizon_jours then return; end if;
  v_limite := maintenant_paris() + make_interval(mins => r.delai_min_minutes);

  for h in
    select * from horaires_resa
     where jour_semaine = extract(isodow from p_jour)::int and ouvert
     order by premiere_arrivee
  loop
    if exists (select 1 from fermetures f where p_jour between f.du and f.au and (f.service is null or f.service = h.service)) then
      continue;
    end if;

    select coalesce(sum(x.couverts), 0) into v_pris_service
      from reservations x
     where x.jour = p_jour and x.service = h.service and x.statut <> 'annulee'
       and (p_exclure is null or x.id <> p_exclure);

    t := h.premiere_arrivee;
    while t <= h.derniere_arrivee loop
      if (p_jour + t) >= v_limite then
        select coalesce(sum(x.couverts), 0) into v_pris_quart
          from reservations x
         where x.jour = p_jour and x.heure = t and x.statut <> 'annulee'
           and (p_exclure is null or x.id <> p_exclure);
        heure := t;
        service := h.service;
        restant := greatest(0, least(r.capacite_service - v_pris_service, r.capacite_quart - v_pris_quart));
        disponible := restant >= p_couverts;
        return next;
      end if;
      t := t + interval '15 minutes';
    end loop;
  end loop;
end;
$$;

-- Pour le calendrier : les jours où au moins un créneau convient.
create or replace function jours_disponibles(p_du date, p_au date, p_couverts int)
returns table (jour date, disponible boolean)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d::date, exists (select 1 from creneaux_du_jour(d::date, p_couverts) c where c.disponible)
    from generate_series(greatest(p_du, aujourdhui_paris()), least(p_au, aujourdhui_paris() + 400), interval '1 day') d;
$$;

-- --------------------------------------------------------------------------
--  Côté client (appelé par le serveur du site, clé service)
-- --------------------------------------------------------------------------

create or replace function reserver_en_ligne(
  p_jour date, p_heure time, p_couverts int,
  p_nom text, p_telephone text, p_email text, p_message text default null
)
returns reservations
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r reglages_resa;
  v_service service_repas;
  v_resa reservations;
begin
  select * into r from reglages_resa;
  if not r.ouvert_en_ligne then
    raise exception 'La réservation en ligne est momentanément fermée. Appelez-nous.' using errcode = 'P0001';
  end if;
  if p_couverts < 1 or p_couverts > r.max_couverts_en_ligne then
    raise exception 'Au-delà de % personnes, réservez par téléphone.', r.max_couverts_en_ligne using errcode = 'P0001';
  end if;

  -- Une réservation à la fois par journée : deux clients ne peuvent pas
  -- prendre la dernière table en même temps.
  perform pg_advisory_xact_lock(hashtext('resa:' || p_jour::text));

  -- Double clic ou formulaire renvoyé : on rend la réservation déjà faite.
  select * into v_resa from reservations
   where jour = p_jour and heure = p_heure and lower(email) = lower(btrim(p_email))
     and statut = 'confirmee' and created_at > now() - interval '30 minutes'
   limit 1;
  if found then return v_resa; end if;

  select c.service into v_service from creneaux_du_jour(p_jour, p_couverts) c
   where c.heure = p_heure and c.disponible;
  if not found then
    raise exception 'Ce créneau n’est plus disponible. Choisissez une autre heure.' using errcode = 'P0001';
  end if;

  insert into reservations (jour, heure, service, couverts, nom, telephone, email, message, source)
  values (p_jour, p_heure, v_service, p_couverts, btrim(p_nom), btrim(p_telephone),
          lower(nullif(btrim(p_email), '')), nullif(btrim(p_message), ''), 'en_ligne')
  returning * into v_resa;
  return v_resa;
end;
$$;

create or replace function reservation_par_jeton(p_jeton text)
returns reservations
language sql
stable
security definer
set search_path = public, pg_temp
as $$ select * from reservations where jeton = p_jeton; $$;

-- Le client peut modifier ou annuler tant que l'heure n'est pas passée.
create or replace function modifier_par_jeton(p_jeton text, p_jour date, p_heure time, p_couverts int)
returns reservations
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r reglages_resa;
  v_resa reservations;
  v_service service_repas;
begin
  select * into r from reglages_resa;
  select * into v_resa from reservations where jeton = p_jeton;
  if not found then raise exception 'Réservation introuvable.' using errcode = 'P0001'; end if;
  if v_resa.statut <> 'confirmee' or (v_resa.jour + v_resa.heure) < maintenant_paris() then
    raise exception 'Cette réservation ne peut plus être modifiée en ligne. Appelez-nous.' using errcode = 'P0001';
  end if;
  if p_couverts < 1 or p_couverts > r.max_couverts_en_ligne then
    raise exception 'Au-delà de % personnes, réservez par téléphone.', r.max_couverts_en_ligne using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtext('resa:' || p_jour::text));
  select c.service into v_service from creneaux_du_jour(p_jour, p_couverts, v_resa.id) c
   where c.heure = p_heure and c.disponible;
  if not found then
    raise exception 'Ce créneau n’est plus disponible. Choisissez une autre heure.' using errcode = 'P0001';
  end if;

  update reservations
     set jour = p_jour, heure = p_heure, service = v_service, couverts = p_couverts,
         rappel_le = case when jour = p_jour then rappel_le end, confirmation_le = null
   where id = v_resa.id
  returning * into v_resa;
  return v_resa;
end;
$$;

create or replace function annuler_par_jeton(p_jeton text)
returns reservations
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_resa reservations;
begin
  update reservations set statut = 'annulee', annulee_par = 'client'
   where jeton = p_jeton and statut = 'confirmee' and (jour + heure) >= maintenant_paris()
  returning * into v_resa;
  if not found then
    raise exception 'Cette réservation ne peut plus être annulée en ligne. Appelez-nous.' using errcode = 'P0001';
  end if;
  return v_resa;
end;
$$;

-- E-mails automatiques : confirmation, rappel la veille, avis le lendemain.
create or replace function resas_a_rappeler()
returns setof reservations
language sql stable security definer set search_path = public, pg_temp
as $$
  select * from reservations
   where jour = aujourdhui_paris() + 1 and statut = 'confirmee'
     and rappel_le is null and email is not null;
$$;

create or replace function resas_pour_avis()
returns setof reservations
language sql stable security definer set search_path = public, pg_temp
as $$
  select * from reservations
   where jour = aujourdhui_paris() - 1 and statut in ('confirmee', 'venue')
     and avis_le is null and email is not null
     and (select lien_avis_google from reglages_resa) is not null;
$$;

create or replace function marquer_resa(p_resa uuid, p_type text)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if p_type = 'confirmation' then update reservations set confirmation_le = now() where id = p_resa;
  elsif p_type = 'rappel' then update reservations set rappel_le = now() where id = p_resa;
  elsif p_type = 'avis' then update reservations set avis_le = now() where id = p_resa;
  else raise exception 'Type inconnu : %', p_type;
  end if;
end;
$$;

-- --------------------------------------------------------------------------
--  Côté équipe
-- --------------------------------------------------------------------------

-- Réservation prise au téléphone : l'équipe peut dépasser la capacité en
-- connaissance de cause (p_forcer), jamais par accident.
create or replace function creer_resa_equipe(
  p_jour date, p_heure time, p_couverts int, p_nom text, p_telephone text,
  p_email text default null, p_message text default null, p_forcer boolean default false
)
returns reservations
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_resa reservations;
  v_service service_repas;
  r reglages_resa;
  v_pris int;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;
  select * into r from reglages_resa;
  v_service := case when p_heure < '16:00' then 'midi' else 'soir' end;

  perform pg_advisory_xact_lock(hashtext('resa:' || p_jour::text));
  select coalesce(sum(couverts), 0) into v_pris from reservations
   where jour = p_jour and service = v_service and statut <> 'annulee';
  if not p_forcer and v_pris + p_couverts > r.capacite_service then
    raise exception 'COMPLET:%', v_pris using errcode = 'P0001';
  end if;

  insert into reservations (jour, heure, service, couverts, nom, telephone, email, message, source, cree_par)
  values (p_jour, p_heure, v_service, p_couverts, btrim(p_nom), btrim(p_telephone),
          lower(nullif(btrim(p_email), '')), nullif(btrim(p_message), ''), 'telephone', auth.uid())
  returning * into v_resa;
  perform journaliser('resa_creation', null, jsonb_build_object('reservation', v_resa.id, 'couverts', p_couverts));
  return v_resa;
end;
$$;

create or replace function changer_statut_resa(p_resa uuid, p_statut statut_resa)
returns reservations
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_resa reservations;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;
  update reservations
     set statut = p_statut,
         annulee_par = case when p_statut = 'annulee' then coalesce(annulee_par, 'restaurant') end
   where id = p_resa
  returning * into v_resa;
  if not found then raise exception 'Réservation introuvable.' using errcode = 'P0001'; end if;
  perform journaliser('resa_statut', null, jsonb_build_object('reservation', p_resa, 'statut', p_statut));
  return v_resa;
end;
$$;

-- --------------------------------------------------------------------------
--  Sécurité
-- --------------------------------------------------------------------------

alter table reglages_resa enable row level security;
alter table horaires_resa enable row level security;
alter table fermetures    enable row level security;
alter table reservations  enable row level security;

create policy "reglages resa lisibles par l'equipe" on reglages_resa for select to authenticated using (est_equipe());
create policy "reglages resa modifiables par les gerants" on reglages_resa for update to authenticated using (est_gerant()) with check (est_gerant());
create policy "horaires lisibles par l'equipe" on horaires_resa for select to authenticated using (est_equipe());
create policy "horaires modifiables par les gerants" on horaires_resa for update to authenticated using (est_gerant()) with check (est_gerant());
create policy "fermetures lisibles par l'equipe" on fermetures for select to authenticated using (est_equipe());
create policy "fermetures gerees par les gerants" on fermetures for all to authenticated using (est_gerant()) with check (est_gerant());
create policy "reservations lisibles par l'equipe" on reservations for select to authenticated using (est_equipe());

revoke all on function maintenant_paris(), creneaux_du_jour(date, int, uuid), jours_disponibles(date, date, int),
  reserver_en_ligne(date, time, int, text, text, text, text), reservation_par_jeton(text),
  modifier_par_jeton(text, date, time, int), annuler_par_jeton(text), resas_a_rappeler(), resas_pour_avis(),
  marquer_resa(uuid, text), creer_resa_equipe(date, time, int, text, text, text, text, boolean),
  changer_statut_resa(uuid, statut_resa)
  from public, anon, authenticated;

grant execute on function maintenant_paris(), creneaux_du_jour(date, int, uuid), jours_disponibles(date, date, int),
  reserver_en_ligne(date, time, int, text, text, text, text), reservation_par_jeton(text),
  modifier_par_jeton(text, date, time, int), annuler_par_jeton(text), resas_a_rappeler(), resas_pour_avis(),
  marquer_resa(uuid, text)
  to service_role;

grant execute on function creneaux_du_jour(date, int, uuid), creer_resa_equipe(date, time, int, text, text, text, text, boolean),
  changer_statut_resa(uuid, statut_resa)
  to authenticated;
