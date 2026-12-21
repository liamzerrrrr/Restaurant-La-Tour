-- ==========================================================================
--  Plan de salle : salles, tables, fusions et attribution automatique
--
--  Chaque réservation reçoit une table, ou plusieurs tables voisines
--  fusionnées, dans la salle demandée par le client (ou n'importe laquelle).
--  Une table ne sert qu'une fois par service (midi ou soir).
--  Tant qu'aucune table n'est active, la réservation fonctionne comme avant
--  (seule la capacité en couverts compte).
-- ==========================================================================

create table salles (
  id                   text primary key check (id ~ '^[a-z0-9-]{2,30}$'),
  nom                  text not null check (char_length(btrim(nom)) between 2 and 40),
  ordre                int not null default 0,
  active               boolean not null default true,      -- la salle sert (sinon : rien n'y est attribué)
  reservable_en_ligne  boolean not null default true,      -- proposée aux clients sur le site
  largeur              int not null default 20 check (largeur between 6 and 60),
  hauteur              int not null default 14 check (hauteur between 6 and 60),
  updated_at           timestamptz not null default now()
);
create trigger salles_touch before update on salles for each row execute function touch_updated_at();

create table tables_salle (
  id          uuid primary key default gen_random_uuid(),
  salle_id    text not null references salles(id) on delete cascade,
  nom         text not null check (char_length(btrim(nom)) between 1 and 12),
  places      int not null check (places between 1 and 20),
  forme       text not null default 'rect' check (forme in ('rect', 'rond')),
  x           numeric(5,1) not null default 1 check (x >= 0),
  y           numeric(5,1) not null default 1 check (y >= 0),
  largeur     numeric(4,1) not null default 2 check (largeur between 1 and 12),
  hauteur     numeric(4,1) not null default 2 check (hauteur between 1 and 12),
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (salle_id, nom)
);

-- Tables que l'on peut coller ensemble (toujours dans la même salle).
create table liaisons_tables (
  table_a uuid not null references tables_salle(id) on delete cascade,
  table_b uuid not null references tables_salle(id) on delete cascade,
  primary key (table_a, table_b),
  constraint liaison_ordonnee check (table_a < table_b)
);

create or replace function verifier_liaison()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if (select salle_id from tables_salle where id = new.table_a) is distinct from (select salle_id from tables_salle where id = new.table_b) then
    raise exception 'On ne fusionne que des tables de la même salle.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger liaisons_meme_salle before insert or update on liaisons_tables for each row execute function verifier_liaison();

-- Préférence du client (null = peu importe).
alter table reservations add column salle_demandee text references salles(id) on delete set null;

-- Tables occupées par une réservation. Le jour et le service sont recopiés
-- pour qu'un index unique interdise deux réservations sur la même table.
create table resa_tables (
  reservation_id uuid not null references reservations(id) on delete cascade,
  table_id       uuid not null references tables_salle(id) on delete cascade,
  jour           date not null,
  service        service_repas not null,
  primary key (reservation_id, table_id),
  unique (table_id, jour, service)
);
create index resa_tables_jour_idx on resa_tables (jour, service);

-- Une réservation annulée, déplacée à un autre jour ou à un autre service
-- libère ses tables.
create or replace function liberer_tables_resa()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.statut = 'annulee' or new.jour <> old.jour or new.service <> old.service then
    delete from resa_tables where reservation_id = new.id;
  end if;
  return new;
end $$;
create trigger reservations_liberer_tables after update of statut, jour, service on reservations
  for each row execute function liberer_tables_resa();

-- --------------------------------------------------------------------------
--  Plan relevé par Tomy le 19/12/2026 (88 places). Coordonnées en « pas » :
--  une table de 2 fait 2 × 2, une table de 4 fait 4 × 2 (ou 2 × 4 debout).
-- --------------------------------------------------------------------------

insert into salles (id, nom, ordre, active, reservable_en_ligne, largeur, hauteur) values
  ('salle',    'Salle',    1, true,  true, 20, 18),
  ('veranda',  'Véranda',  2, true,  true, 14, 13),
  ('terrasse', 'Terrasse', 3, false, true, 20, 14),
  ('bar',      'Bar',      4, true,  true, 14, 12);

insert into tables_salle (salle_id, nom, places, forme, x, y, largeur, hauteur) values
  -- Véranda : 8 tables de 2, 1 table de 4
  ('veranda', 'V1', 2, 'rect', 1, 1, 2, 2), ('veranda', 'V2', 2, 'rect', 4, 1, 2, 2), ('veranda', 'V3', 2, 'rect', 7, 1, 2, 2),
  ('veranda', 'V4', 2, 'rect', 1, 4, 2, 2), ('veranda', 'V5', 2, 'rect', 4, 4, 2, 2),
  ('veranda', 'V6', 4, 'rect', 1, 7, 4, 2), ('veranda', 'V7', 2, 'rect', 6, 7, 2, 2),
  ('veranda', 'V8', 2, 'rect', 1, 10, 2, 2), ('veranda', 'V9', 2, 'rect', 4, 10, 2, 2),
  -- Salle : 5 tables de 4, la ronde de 8, 10 tables de 2
  ('salle', 'S1', 4, 'rect', 1, 1, 4, 2), ('salle', 'S2', 2, 'rect', 5, 1, 2, 2), ('salle', 'S3', 4, 'rect', 7, 1, 4, 2), ('salle', 'S4', 4, 'rect', 13, 1, 4, 2),
  ('salle', 'S5', 8, 'rond', 1, 4.5, 5, 5),
  ('salle', 'S6', 4, 'rect', 15, 4, 2, 4), ('salle', 'S7', 4, 'rect', 13, 9, 4, 2),
  ('salle', 'S8', 2, 'rect', 1, 12, 2, 2), ('salle', 'S9', 2, 'rect', 4, 12, 2, 2), ('salle', 'S10', 2, 'rect', 12, 12, 2, 2), ('salle', 'S11', 2, 'rect', 15, 12, 2, 2),
  ('salle', 'S12', 2, 'rect', 2, 15, 2, 2), ('salle', 'S13', 2, 'rect', 5, 15, 2, 2), ('salle', 'S14', 2, 'rect', 8, 15, 2, 2), ('salle', 'S15', 2, 'rect', 11, 15, 2, 2), ('salle', 'S16', 2, 'rect', 14, 15, 2, 2),
  -- Bar : 4 tables de 4, 2 tables de 2
  ('bar', 'B1', 4, 'rect', 2, 1, 2, 4), ('bar', 'B2', 2, 'rect', 2, 5, 2, 2),
  ('bar', 'B3', 2, 'rect', 1, 8, 2, 2), ('bar', 'B4', 4, 'rect', 3, 8, 4, 2),
  ('bar', 'B5', 4, 'rect', 9, 1, 2, 4), ('bar', 'B6', 4, 'rect', 9, 6, 2, 4);

-- Tables voisines sur le plan : on peut les coller.
insert into liaisons_tables (table_a, table_b)
select least(a.id, b.id), greatest(a.id, b.id)
  from (values ('V1','V2'), ('V2','V3'), ('V4','V5'), ('V6','V7'), ('V8','V9'),
               ('S1','S2'), ('S2','S3'), ('S3','S4'), ('S6','S7'), ('S8','S9'), ('S10','S11'),
               ('S12','S13'), ('S13','S14'), ('S14','S15'), ('S15','S16'),
               ('B1','B2'), ('B3','B4'), ('B5','B6')) l(na, nb)
  join tables_salle a on a.nom = l.na
  join tables_salle b on b.nom = l.nb;

-- --------------------------------------------------------------------------
--  Attribution
-- --------------------------------------------------------------------------

create or replace function plan_actif()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from tables_salle t join salles s on s.id = t.salle_id where t.active and s.active);
$$;

-- Meilleure table (ou fusion de 2 à 6 tables voisines) libre pour ce service.
-- Ordre de préférence : le moins de places perdues, puis le moins de tables,
-- puis l'ordre des salles. p_salle null = n'importe quelle salle (seulement
-- celles ouvertes en ligne si p_en_ligne). Renvoie null si rien ne convient.
create or replace function choisir_tables(
  p_jour date, p_service service_repas, p_couverts int,
  p_salle text default null, p_exclure uuid default null, p_en_ligne boolean default true
)
returns uuid[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with recursive libres as (
    select t.id, t.salle_id, t.places, s.ordre
      from tables_salle t join salles s on s.id = t.salle_id
     where t.active and s.active
       and (p_salle is null or s.id = p_salle)
       and (not p_en_ligne or s.reservable_en_ligne)
       and not exists (
         select 1 from resa_tables rt
          where rt.table_id = t.id and rt.jour = p_jour and rt.service = p_service
            and (p_exclure is null or rt.reservation_id <> p_exclure))
  ),
  groupes (ids, ordre, places, nb) as (
    select array[l.id], l.ordre, l.places, 1 from libres l
    union
    select (select array_agg(x order by x) from unnest(g.ids || l.id) x), g.ordre, g.places + l.places, g.nb + 1
      from groupes g
      join liaisons_tables lt on lt.table_a = any(g.ids) or lt.table_b = any(g.ids)
      join libres l on l.id in (lt.table_a, lt.table_b) and not l.id = any(g.ids)
     where g.nb < 6 and g.places < p_couverts
  )
  select ids from groupes
   where places >= p_couverts
   order by places - p_couverts, nb, ordre, ids
   limit 1;
$$;

-- Salles proposées au client pour un service, avec leur disponibilité.
create or replace function salles_disponibles(p_jour date, p_service service_repas, p_couverts int, p_exclure uuid default null)
returns table (id text, nom text, disponible boolean)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select s.id, s.nom, choisir_tables(p_jour, p_service, p_couverts, s.id, p_exclure, true) is not null
    from salles s
   where s.active and s.reservable_en_ligne
     and exists (select 1 from tables_salle t where t.salle_id = s.id and t.active)
   order by s.ordre;
$$;

-- Attribue (ou réattribue) automatiquement des tables à une réservation.
-- Renvoie false si rien ne convient : la réservation reste « à placer ».
create or replace function attribuer_tables(p_resa uuid, p_en_ligne boolean default false)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v reservations;
  v_ids uuid[];
begin
  select * into v from reservations where id = p_resa;
  if not found or v.statut = 'annulee' then return false; end if;
  delete from resa_tables where reservation_id = p_resa;
  v_ids := choisir_tables(v.jour, v.service, v.couverts, v.salle_demandee, p_resa, p_en_ligne);
  if v_ids is null and v.salle_demandee is not null and not p_en_ligne then
    v_ids := choisir_tables(v.jour, v.service, v.couverts, null, p_resa, false);
  end if;
  if v_ids is null then return false; end if;
  insert into resa_tables (reservation_id, table_id, jour, service)
  select p_resa, unnest(v_ids), v.jour, v.service;
  return true;
end;
$$;

-- --------------------------------------------------------------------------
--  Créneaux et réservation en ligne, avec les tables
-- --------------------------------------------------------------------------

drop function creneaux_du_jour(date, int, uuid);
create or replace function creneaux_du_jour(p_jour date, p_couverts int, p_exclure uuid default null, p_salle text default null)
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
  v_plan boolean := plan_actif();
  v_table_libre boolean;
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

    -- Une table (ou une fusion) libre sur ce service ? Calculé une fois par service.
    v_table_libre := not v_plan or choisir_tables(p_jour, h.service, p_couverts, p_salle, p_exclure, true) is not null;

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
        disponible := restant >= p_couverts and v_table_libre;
        return next;
      end if;
      t := t + interval '15 minutes';
    end loop;
  end loop;
end;
$$;

drop function reserver_en_ligne(date, time, int, text, text, text, text);
create or replace function reserver_en_ligne(
  p_jour date, p_heure time, p_couverts int,
  p_nom text, p_telephone text, p_email text, p_message text default null, p_salle text default null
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
  v_salle text := nullif(btrim(coalesce(p_salle, '')), '');
begin
  select * into r from reglages_resa;
  if not r.ouvert_en_ligne then
    raise exception 'La réservation en ligne est momentanément fermée. Appelez-nous.' using errcode = 'P0001';
  end if;
  if p_couverts < 1 or p_couverts > r.max_couverts_en_ligne then
    raise exception 'Au-delà de % personnes, réservez par téléphone.', r.max_couverts_en_ligne using errcode = 'P0001';
  end if;
  if v_salle is not null and not exists (select 1 from salles where id = v_salle and active and reservable_en_ligne) then
    raise exception 'Cet espace n’est pas ouvert à la réservation en ligne.' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtext('resa:' || p_jour::text));

  select * into v_resa from reservations
   where jour = p_jour and heure = p_heure and lower(email) = lower(btrim(p_email))
     and statut = 'confirmee' and created_at > now() - interval '30 minutes'
   limit 1;
  if found then return v_resa; end if;

  select c.service into v_service from creneaux_du_jour(p_jour, p_couverts, null, v_salle) c
   where c.heure = p_heure and c.disponible;
  if not found then
    raise exception 'Ce créneau n’est plus disponible. Choisissez une autre heure.' using errcode = 'P0001';
  end if;

  insert into reservations (jour, heure, service, couverts, nom, telephone, email, message, source, salle_demandee)
  values (p_jour, p_heure, v_service, p_couverts, btrim(p_nom), btrim(p_telephone),
          lower(nullif(btrim(p_email), '')), nullif(btrim(p_message), ''), 'en_ligne', v_salle)
  returning * into v_resa;

  if plan_actif() and not attribuer_tables(v_resa.id, true) then
    raise exception 'Ce créneau n’est plus disponible. Choisissez une autre heure.' using errcode = 'P0001';
  end if;
  return v_resa;
end;
$$;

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
  select c.service into v_service from creneaux_du_jour(p_jour, p_couverts, v_resa.id, v_resa.salle_demandee) c
   where c.heure = p_heure and c.disponible;
  if not found then
    raise exception 'Ce créneau n’est plus disponible. Choisissez une autre heure.' using errcode = 'P0001';
  end if;

  update reservations
     set jour = p_jour, heure = p_heure, service = v_service, couverts = p_couverts,
         rappel_le = case when jour = p_jour then rappel_le end, confirmation_le = null
   where id = v_resa.id
  returning * into v_resa;

  if plan_actif() and not attribuer_tables(v_resa.id, true) then
    raise exception 'Ce créneau n’est plus disponible. Choisissez une autre heure.' using errcode = 'P0001';
  end if;
  return v_resa;
end;
$$;

-- --------------------------------------------------------------------------
--  Côté équipe
-- --------------------------------------------------------------------------

-- Téléphone : capacité et tables vérifiées ; p_forcer enregistre quand même
-- (la réservation reste alors « à placer » s'il n'y a plus de table).
drop function creer_resa_equipe(date, time, int, text, text, text, text, boolean);
create or replace function creer_resa_equipe(
  p_jour date, p_heure time, p_couverts int, p_nom text, p_telephone text,
  p_email text default null, p_message text default null, p_forcer boolean default false, p_salle text default null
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
  v_salle text := nullif(btrim(coalesce(p_salle, '')), '');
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
  if not p_forcer and plan_actif() and choisir_tables(p_jour, v_service, p_couverts, v_salle, null, false) is null then
    raise exception 'SANS_TABLE:%', v_pris using errcode = 'P0001';
  end if;

  insert into reservations (jour, heure, service, couverts, nom, telephone, email, message, source, cree_par, salle_demandee)
  values (p_jour, p_heure, v_service, p_couverts, btrim(p_nom), btrim(p_telephone),
          lower(nullif(btrim(p_email), '')), nullif(btrim(p_message), ''), 'telephone', auth.uid(), v_salle)
  returning * into v_resa;
  perform attribuer_tables(v_resa.id, false);
  perform journaliser('resa_creation', null, jsonb_build_object('reservation', v_resa.id, 'couverts', p_couverts));
  return v_resa;
end;
$$;

-- Rétablir une réservation annulée lui redonne des tables si possible.
create or replace function changer_statut_resa(p_resa uuid, p_statut statut_resa)
returns reservations
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_resa reservations; v_avant statut_resa;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;
  select statut into v_avant from reservations where id = p_resa;
  update reservations
     set statut = p_statut,
         annulee_par = case when p_statut = 'annulee' then coalesce(annulee_par, 'restaurant') end
   where id = p_resa
  returning * into v_resa;
  if not found then raise exception 'Réservation introuvable.' using errcode = 'P0001'; end if;
  if v_avant = 'annulee' and p_statut <> 'annulee' and plan_actif() then
    perform attribuer_tables(p_resa, false);
  end if;
  perform journaliser('resa_statut', null, jsonb_build_object('reservation', p_resa, 'statut', p_statut));
  return v_resa;
end;
$$;

-- Placement à la main : p_tables vide = « à placer » ; null = attribution automatique.
create or replace function placer_resa(p_resa uuid, p_tables uuid[])
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v reservations;
  v_occupee text;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;
  select * into v from reservations where id = p_resa;
  if not found then raise exception 'Réservation introuvable.' using errcode = 'P0001'; end if;
  if v.statut = 'annulee' then raise exception 'Cette réservation est annulée.' using errcode = 'P0001'; end if;

  perform pg_advisory_xact_lock(hashtext('resa:' || v.jour::text));
  if p_tables is null then
    if not attribuer_tables(p_resa, false) then
      raise exception 'Aucune table libre ne convient pour % personnes sur ce service.', v.couverts using errcode = 'P0001';
    end if;
  else
    select string_agg(t.nom, ', ' order by t.nom) into v_occupee
      from resa_tables rt join tables_salle t on t.id = rt.table_id
     where rt.table_id = any(p_tables) and rt.jour = v.jour and rt.service = v.service and rt.reservation_id <> p_resa;
    if v_occupee is not null then
      raise exception 'Déjà occupée sur ce service : %.', v_occupee using errcode = 'P0001';
    end if;
    delete from resa_tables where reservation_id = p_resa;
    insert into resa_tables (reservation_id, table_id, jour, service)
    select p_resa, t.id, v.jour, v.service from tables_salle t where t.id = any(p_tables);
  end if;
  perform journaliser('resa_placement', null, jsonb_build_object('reservation', p_resa, 'tables', p_tables));
end;
$$;

-- --------------------------------------------------------------------------
--  Sécurité
-- --------------------------------------------------------------------------

alter table salles          enable row level security;
alter table tables_salle    enable row level security;
alter table liaisons_tables enable row level security;
alter table resa_tables     enable row level security;

create policy "salles lisibles par l'equipe" on salles for select to authenticated using (est_equipe());
create policy "salles gerees par les gerants" on salles for all to authenticated using (est_gerant()) with check (est_gerant());
create policy "tables lisibles par l'equipe" on tables_salle for select to authenticated using (est_equipe());
create policy "tables gerees par les gerants" on tables_salle for all to authenticated using (est_gerant()) with check (est_gerant());
create policy "liaisons lisibles par l'equipe" on liaisons_tables for select to authenticated using (est_equipe());
create policy "liaisons gerees par les gerants" on liaisons_tables for all to authenticated using (est_gerant()) with check (est_gerant());
create policy "placements lisibles par l'equipe" on resa_tables for select to authenticated using (est_equipe());

revoke all on function plan_actif(), choisir_tables(date, service_repas, int, text, uuid, boolean),
  salles_disponibles(date, service_repas, int, uuid), attribuer_tables(uuid, boolean),
  creneaux_du_jour(date, int, uuid, text), reserver_en_ligne(date, time, int, text, text, text, text, text),
  creer_resa_equipe(date, time, int, text, text, text, text, boolean, text), placer_resa(uuid, uuid[]),
  verifier_liaison(), liberer_tables_resa()
  from public, anon, authenticated;

grant execute on function plan_actif(), choisir_tables(date, service_repas, int, text, uuid, boolean),
  salles_disponibles(date, service_repas, int, uuid), creneaux_du_jour(date, int, uuid, text),
  reserver_en_ligne(date, time, int, text, text, text, text, text)
  to service_role;

grant execute on function creneaux_du_jour(date, int, uuid, text), salles_disponibles(date, service_repas, int, uuid),
  creer_resa_equipe(date, time, int, text, text, text, text, boolean, text), placer_resa(uuid, uuid[])
  to authenticated;
