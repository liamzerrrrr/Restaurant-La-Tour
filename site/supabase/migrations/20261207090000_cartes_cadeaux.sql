-- ==========================================================================
--  RESTAURANT LA TOUR — LOT 1 : CARTES CADEAUX
--
--  Ce que garantit ce fichier :
--    * un paiement Stripe produit un seul bon, même si la confirmation arrive
--      deux fois ;
--    * un bon ne peut être utilisé qu'une fois, même si deux appareils le
--      valident à la même seconde ;
--    * personne ne modifie un bon directement : tout passe par des fonctions
--      qui vérifient les droits et laissent une trace dans le journal ;
--    * le public ne lit aucun bon.
--
--  Deux rôles dans l'équipe : « gerant » (tout) et « salle » (valider, créer
--  un bon vendu sur place, consulter). Le serveur du site agit avec la clé
--  service_role, qui seule peut émettre un bon payé en ligne.
-- ==========================================================================

create extension if not exists pgcrypto with schema extensions;

-- --------------------------------------------------------------------------
--  Outils
-- --------------------------------------------------------------------------

create or replace function aujourdhui_paris()
returns date
language sql
stable
set search_path = public, pg_temp
as $$
  select (now() at time zone 'Europe/Paris')::date;
$$;

create or replace function touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- --------------------------------------------------------------------------
--  L'équipe
-- --------------------------------------------------------------------------

create type role_equipe as enum ('gerant', 'salle');

create table equipe (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  nom        text not null check (char_length(btrim(nom)) between 2 and 60),
  role       role_equipe not null default 'salle',
  actif      boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table equipe is 'Comptes autorisés au back-office. Être connecté ne suffit pas : il faut une ligne active ici.';

create or replace function role_courant()
returns role_equipe
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select e.role from equipe e where e.user_id = auth.uid() and e.actif;
$$;

create or replace function est_equipe()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role_courant() is not null;
$$;

create or replace function est_gerant()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(role_courant() = 'gerant', false);
$$;

-- --------------------------------------------------------------------------
--  Réglages modifiables par les gérants (une seule ligne)
-- --------------------------------------------------------------------------

create table reglages (
  id                    boolean primary key default true check (id),
  montant_min_euros     int  not null default 30  check (montant_min_euros >= 5),
  montant_max_euros     int  not null default 500 check (montant_max_euros <= 2000),
  duree_validite_mois   int  not null default 12  check (duree_validite_mois between 1 and 60),
  raccourcis            jsonb not null default '[
    {"libelle": "Menu Découverte pour deux", "euros": 71.80},
    {"libelle": "Menu L’Oppidum pour deux",  "euros": 81.80},
    {"libelle": "Menu Dégustation pour deux", "euros": 138.00}
  ]'::jsonb,
  ventes_ouvertes       boolean not null default true,
  updated_at            timestamptz not null default now(),
  constraint reglages_bornes check (montant_min_euros < montant_max_euros)
);

insert into reglages default values;

create trigger reglages_touch before update on reglages
  for each row execute function touch_updated_at();

-- --------------------------------------------------------------------------
--  Les bons
-- --------------------------------------------------------------------------

create type statut_bon as enum ('actif', 'utilise', 'annule');
create type canal_vente as enum ('en_ligne', 'sur_place', 'reprise_papier');
create type destinataire_envoi as enum ('acheteur', 'beneficiaire');

create table cartes_cadeaux (
  id                   uuid primary key default gen_random_uuid(),
  code                 text not null unique check (code ~ '^LT-[A-Z2-9]{4}-[A-Z2-9]{4}$'),
  reference_papier     text unique,
  montant_centimes     int  not null check (montant_centimes between 100 and 200000),
  statut               statut_bon not null default 'actif',
  canal                canal_vente not null,

  acheteur_nom         text check (char_length(acheteur_nom) <= 80),
  acheteur_email       text check (char_length(acheteur_email) <= 200),
  beneficiaire_nom     text check (char_length(beneficiaire_nom) <= 80),
  beneficiaire_email   text check (char_length(beneficiaire_email) <= 200),
  message              text check (char_length(message) <= 200),

  envoyer_a            destinataire_envoi not null default 'acheteur',
  date_envoi           date,
  envoye_le            timestamptz,          -- bon remis à son détenteur (acheteur ou bénéficiaire)
  confirmation_le      timestamptz,          -- confirmation d'achat envoyée à l'acheteur
  notif_gerants_le     timestamptz,          -- vente signalée aux gérants

  achete_le            timestamptz not null default now(),
  expire_le            date not null,

  utilise_le           timestamptz,
  utilise_par          uuid references auth.users(id) on delete set null,
  annule_le            timestamptz,
  annule_par           uuid references auth.users(id) on delete set null,
  motif_annulation     text,

  stripe_session_id    text unique,
  stripe_payment_intent text,
  cree_par             uuid references auth.users(id) on delete set null,

  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint bon_utilise_coherent check ((statut = 'utilise') = (utilise_le is not null)),
  constraint bon_annule_coherent  check ((statut = 'annule')  = (annule_le  is not null)),
  constraint bon_en_ligne_paye    check (canal <> 'en_ligne' or stripe_session_id is not null),
  constraint bon_envoi_beneficiaire check (
    envoyer_a = 'acheteur' or (beneficiaire_email is not null and date_envoi is not null)
  )
);

comment on column cartes_cadeaux.statut is 'Statut enregistré. « Expiré » n''est pas stocké : c''est un bon actif dont expire_le est passé.';
comment on column cartes_cadeaux.reference_papier is 'Numéro d''un bon papier émis avant le système, saisi une fois pour être validé comme les autres.';

create index cartes_cadeaux_statut_idx  on cartes_cadeaux (statut);
create index cartes_cadeaux_achat_idx   on cartes_cadeaux (achete_le);
create index cartes_cadeaux_envoi_idx   on cartes_cadeaux (date_envoi) where envoye_le is null;

create trigger cartes_cadeaux_touch before update on cartes_cadeaux
  for each row execute function touch_updated_at();

-- Statut tel que la salle doit le lire.
create or replace function statut_affiche(c cartes_cadeaux)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when c.statut = 'actif' and c.expire_le < aujourdhui_paris() then 'expire'
    else c.statut::text
  end;
$$;

-- --------------------------------------------------------------------------
--  Journal : qui a fait quoi, et quand
-- --------------------------------------------------------------------------

create table journal_actions (
  id         bigint generated always as identity primary key,
  user_id    uuid references auth.users(id) on delete set null,
  action     text not null,
  bon_id     uuid references cartes_cadeaux(id) on delete set null,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index journal_actions_bon_idx on journal_actions (bon_id);

create or replace function journaliser(p_action text, p_bon uuid, p_details jsonb default '{}'::jsonb)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into journal_actions (user_id, action, bon_id, details)
  values (auth.uid(), p_action, p_bon, coalesce(p_details, '{}'::jsonb));
$$;

-- Codes faux saisis en salle : sert à bloquer l'essai de codes au hasard.
create table tentatives_code (
  id         bigint generated always as identity primary key,
  user_id    uuid,
  saisie     text not null,
  created_at timestamptz not null default now()
);

create index tentatives_code_user_idx on tentatives_code (user_id, created_at);

-- --------------------------------------------------------------------------
--  Codes
-- --------------------------------------------------------------------------

-- 31 caractères sans ambiguïté à l'œil : ni 0/O, ni 1/I/L.
-- 8 caractères tirés au hasard : 31^8, soit environ 850 milliards de codes.
create or replace function generer_code()
returns text
language plpgsql
volatile
set search_path = public, extensions, pg_temp
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  octets   bytea;
  brut     text;
  candidat text;
  i        int;
  b        int;
begin
  loop
    brut := '';
    while char_length(brut) < 8 loop
      octets := gen_random_bytes(16);
      for i in 0..15 loop
        b := get_byte(octets, i);
        -- rejet au-delà de 31 x 8 = 248 : chaque caractère reste équiprobable
        if b < 248 and char_length(brut) < 8 then
          brut := brut || substr(alphabet, (b % 31) + 1, 1);
        end if;
      end loop;
    end loop;

    candidat := 'LT-' || substr(brut, 1, 4) || '-' || substr(brut, 5, 4);
    exit when not exists (select 1 from cartes_cadeaux where code = candidat);
  end loop;

  return candidat;
end;
$$;

-- Accepte « lt 2k7m-xq9p », « LT2K7MXQ9P », « 2K7M XQ9P »… et rend « LT-2K7M-XQ9P ».
create or replace function normaliser_code(p_saisie text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v text;
begin
  v := upper(regexp_replace(coalesce(p_saisie, ''), '[^A-Za-z0-9]', '', 'g'));
  if v like 'LT%' and char_length(v) = 10 then
    v := substr(v, 3);
  end if;
  if char_length(v) <> 8 then
    return null;
  end if;
  return 'LT-' || substr(v, 1, 4) || '-' || substr(v, 5, 4);
end;
$$;

-- --------------------------------------------------------------------------
--  Émission d'un bon payé en ligne — réservée au serveur (clé service_role)
--  Idempotente : la même session Stripe rend toujours le même bon.
-- --------------------------------------------------------------------------

create or replace function emettre_bon_en_ligne(
  p_stripe_session_id     text,
  p_stripe_payment_intent text,
  p_montant_centimes      int,
  p_acheteur_nom          text,
  p_acheteur_email        text,
  p_beneficiaire_nom      text,
  p_beneficiaire_email    text,
  p_message               text,
  p_envoyer_a             destinataire_envoi,
  p_date_envoi            date
)
returns cartes_cadeaux
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r     reglages;
  v_bon cartes_cadeaux;
begin
  select * into v_bon from cartes_cadeaux where stripe_session_id = p_stripe_session_id;
  if found then
    return v_bon;
  end if;

  select * into r from reglages;

  begin
    insert into cartes_cadeaux (
      code, montant_centimes, canal,
      acheteur_nom, acheteur_email, beneficiaire_nom, beneficiaire_email, message,
      envoyer_a, date_envoi, expire_le,
      stripe_session_id, stripe_payment_intent
    ) values (
      generer_code(), p_montant_centimes, 'en_ligne',
      nullif(btrim(p_acheteur_nom), ''), lower(nullif(btrim(p_acheteur_email), '')),
      nullif(btrim(p_beneficiaire_nom), ''), lower(nullif(btrim(p_beneficiaire_email), '')),
      nullif(btrim(p_message), ''),
      coalesce(p_envoyer_a, 'acheteur'),
      case when p_envoyer_a = 'beneficiaire' then greatest(coalesce(p_date_envoi, aujourdhui_paris()), aujourdhui_paris()) end,
      (aujourdhui_paris() + make_interval(months => r.duree_validite_mois))::date,
      p_stripe_session_id, p_stripe_payment_intent
    )
    returning * into v_bon;
  exception when unique_violation then
    -- Deux confirmations Stripe simultanées : l'autre a gagné, on rend son bon.
    select * into v_bon from cartes_cadeaux where stripe_session_id = p_stripe_session_id;
    if not found then
      raise;
    end if;
    return v_bon;
  end;

  perform journaliser('emission_en_ligne', v_bon.id,
    jsonb_build_object('montant_centimes', p_montant_centimes, 'stripe_session_id', p_stripe_session_id));

  return v_bon;
end;
$$;

-- Bons à envoyer au bénéficiaire aujourd'hui (appelé chaque matin par le serveur).
create or replace function bons_a_envoyer()
returns setof cartes_cadeaux
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select * from cartes_cadeaux
   where envoyer_a = 'beneficiaire'
     and envoye_le is null
     and statut = 'actif'
     and date_envoi <= aujourdhui_paris()
   order by achete_le;
$$;

-- Chaque e-mail n'est noté envoyé qu'après réussite : une confirmation Stripe
-- rejouée ne renvoie que ce qui n'est pas encore parti.
create or replace function marquer_email(p_bon uuid, p_type text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_type = 'remise' then
    update cartes_cadeaux set envoye_le = now() where id = p_bon and envoye_le is null;
  elsif p_type = 'confirmation' then
    update cartes_cadeaux set confirmation_le = now() where id = p_bon and confirmation_le is null;
  elsif p_type = 'gerants' then
    update cartes_cadeaux set notif_gerants_le = now() where id = p_bon and notif_gerants_le is null;
  else
    raise exception 'Type d''e-mail inconnu : %', p_type;
  end if;
end;
$$;

-- --------------------------------------------------------------------------
--  Back-office — équipe
-- --------------------------------------------------------------------------

-- Bon vendu au comptoir, ou bon papier déjà en circulation.
create or replace function creer_bon_sur_place(
  p_montant_centimes  int,
  p_beneficiaire_nom  text default null,
  p_acheteur_nom      text default null,
  p_acheteur_email    text default null,
  p_message           text default null,
  p_reference_papier  text default null,
  p_expire_le         date default null
)
returns cartes_cadeaux
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r     reglages;
  v_bon cartes_cadeaux;
  v_canal canal_vente;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;

  if p_montant_centimes is null or p_montant_centimes < 100 or p_montant_centimes > 200000 then
    raise exception 'Montant invalide.' using errcode = 'check_violation';
  end if;

  select * into r from reglages;
  v_canal := case when nullif(btrim(p_reference_papier), '') is null then 'sur_place' else 'reprise_papier' end;

  if v_canal = 'reprise_papier' and exists (
    select 1 from cartes_cadeaux where reference_papier = btrim(p_reference_papier)
  ) then
    raise exception 'Ce bon papier est déjà enregistré.' using errcode = 'unique_violation';
  end if;

  insert into cartes_cadeaux (
    code, reference_papier, montant_centimes, canal,
    acheteur_nom, acheteur_email, beneficiaire_nom, message,
    expire_le, cree_par
  ) values (
    generer_code(), nullif(btrim(p_reference_papier), ''), p_montant_centimes, v_canal,
    nullif(btrim(p_acheteur_nom), ''), lower(nullif(btrim(p_acheteur_email), '')),
    nullif(btrim(p_beneficiaire_nom), ''), nullif(btrim(p_message), ''),
    coalesce(p_expire_le, (aujourdhui_paris() + make_interval(months => r.duree_validite_mois))::date),
    auth.uid()
  )
  returning * into v_bon;

  perform journaliser('creation_' || v_canal::text, v_bon.id,
    jsonb_build_object('montant_centimes', p_montant_centimes));

  return v_bon;
end;
$$;

-- Ce que la salle voit après avoir saisi un code.
create or replace function fiche_bon(c cartes_cadeaux)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'id', c.id,
    'code', c.code,
    'reference_papier', c.reference_papier,
    'montant_centimes', c.montant_centimes,
    'statut', statut_affiche(c),
    'canal', c.canal,
    'beneficiaire_nom', c.beneficiaire_nom,
    'acheteur_nom', c.acheteur_nom,
    'message', c.message,
    'achete_le', c.achete_le,
    'expire_le', c.expire_le,
    'utilise_le', c.utilise_le,
    'utilise_par', (select e.nom from equipe e where e.user_id = c.utilise_par),
    'annule_le', c.annule_le,
    'motif_annulation', c.motif_annulation
  );
$$;

-- Recherche par code (ou numéro de bon papier). Dix codes faux en dix minutes
-- bloquent le compte quelques minutes : essayer des codes au hasard ne paie pas.
create or replace function consulter_bon(p_saisie text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_code text;
  v_bon  cartes_cadeaux;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;

  if (select count(*) from tentatives_code
       where user_id = auth.uid() and created_at > now() - interval '10 minutes') >= 10 then
    raise exception 'Trop de codes erronés. Réessayez dans quelques minutes.' using errcode = 'P0001';
  end if;

  v_code := normaliser_code(p_saisie);

  select * into v_bon from cartes_cadeaux
   where (v_code is not null and code = v_code)
      or reference_papier = btrim(p_saisie)
   limit 1;

  if not found then
    insert into tentatives_code (user_id, saisie) values (auth.uid(), left(coalesce(p_saisie, ''), 40));
    return null;
  end if;

  return fiche_bon(v_bon);
end;
$$;

-- Le geste clé en salle. Une seule instruction UPDATE, conditionnée au statut
-- « actif » : si deux appareils valident en même temps, la base fait attendre
-- le second, qui trouve ensuite le bon déjà utilisé et échoue.
create or replace function utiliser_bon(p_bon uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_bon cartes_cadeaux;
  v_qui text;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;

  update cartes_cadeaux
     set statut = 'utilise', utilise_le = now(), utilise_par = auth.uid()
   where id = p_bon
     and statut = 'actif'
     and expire_le >= aujourdhui_paris()
  returning * into v_bon;

  if found then
    perform journaliser('utilisation', v_bon.id, jsonb_build_object('montant_centimes', v_bon.montant_centimes));
    return fiche_bon(v_bon);
  end if;

  -- Rien n'a bougé : on dit pourquoi, en clair.
  select * into v_bon from cartes_cadeaux where id = p_bon;

  if not found then
    raise exception 'Bon introuvable.' using errcode = 'no_data_found';
  elsif v_bon.statut = 'utilise' then
    select e.nom into v_qui from equipe e where e.user_id = v_bon.utilise_par;
    raise exception '%', format('Bon déjà utilisé le %s à %s%s.',
      to_char(v_bon.utilise_le at time zone 'Europe/Paris', 'DD/MM/YYYY'),
      to_char(v_bon.utilise_le at time zone 'Europe/Paris', 'HH24"h"MI'),
      coalesce(' par ' || v_qui, ''))
      using errcode = 'P0001';
  elsif v_bon.statut = 'annule' then
    raise exception 'Bon annulé le %.', to_char(v_bon.annule_le at time zone 'Europe/Paris', 'DD/MM/YYYY')
      using errcode = 'P0001';
  else
    raise exception 'Bon expiré depuis le %.', to_char(v_bon.expire_le, 'DD/MM/YYYY')
      using errcode = 'P0001';
  end if;
end;
$$;

-- --------------------------------------------------------------------------
--  Back-office — gérants seulement
-- --------------------------------------------------------------------------

create or replace function annuler_bon(p_bon uuid, p_motif text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_bon cartes_cadeaux;
begin
  if not est_gerant() then
    raise exception 'Seul un gérant peut annuler un bon.' using errcode = 'insufficient_privilege';
  end if;
  if nullif(btrim(p_motif), '') is null then
    raise exception 'Indiquez le motif de l''annulation.' using errcode = 'check_violation';
  end if;

  update cartes_cadeaux
     set statut = 'annule', annule_le = now(), annule_par = auth.uid(), motif_annulation = btrim(p_motif)
   where id = p_bon and statut = 'actif'
  returning * into v_bon;

  if not found then
    raise exception 'Seul un bon actif ou expiré, jamais utilisé, peut être annulé.' using errcode = 'P0001';
  end if;

  perform journaliser('annulation', v_bon.id, jsonb_build_object('motif', p_motif));
  return fiche_bon(v_bon);
end;
$$;

create or replace function prolonger_bon(p_bon uuid, p_nouvelle_date date)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_bon    cartes_cadeaux;
  v_avant  date;
begin
  if not est_gerant() then
    raise exception 'Seul un gérant peut prolonger un bon.' using errcode = 'insufficient_privilege';
  end if;
  if p_nouvelle_date is null or p_nouvelle_date < aujourdhui_paris() then
    raise exception 'La nouvelle date doit être aujourd''hui ou plus tard.' using errcode = 'check_violation';
  end if;

  select expire_le into v_avant from cartes_cadeaux where id = p_bon;

  update cartes_cadeaux set expire_le = p_nouvelle_date
   where id = p_bon and statut = 'actif'
  returning * into v_bon;

  if not found then
    raise exception 'Seul un bon actif ou expiré peut être prolongé.' using errcode = 'P0001';
  end if;

  perform journaliser('prolongation', v_bon.id, jsonb_build_object('avant', v_avant, 'apres', p_nouvelle_date));
  return fiche_bon(v_bon);
end;
$$;

-- --------------------------------------------------------------------------
--  Sécurité : tables fermées, accès par fonctions
-- --------------------------------------------------------------------------

alter table equipe          enable row level security;
alter table reglages        enable row level security;
alter table cartes_cadeaux  enable row level security;
alter table journal_actions enable row level security;
alter table tentatives_code enable row level security;

-- Réglages : lisibles par tous (la page Offrir affiche montants et raccourcis),
-- modifiables par les gérants.
create policy "reglages lisibles" on reglages for select to anon, authenticated using (true);
create policy "reglages modifiables par les gerants" on reglages for update to authenticated
  using (est_gerant()) with check (est_gerant());

-- Bons : lecture pour l'équipe ; aucune écriture directe, pour personne.
create policy "bons lisibles par l'equipe" on cartes_cadeaux for select to authenticated using (est_equipe());

-- Équipe : chacun se voit ; les gérants voient et gèrent tout le monde.
create policy "chacun se voit" on equipe for select to authenticated using (user_id = auth.uid() or est_gerant());
create policy "les gerants gerent l'equipe" on equipe for all to authenticated
  using (est_gerant()) with check (est_gerant());

-- Journal : lecture pour les gérants.
create policy "journal lisible par les gerants" on journal_actions for select to authenticated using (est_gerant());

-- tentatives_code : aucune politique, donc aucun accès hors fonctions.

-- --------------------------------------------------------------------------
--  Droits d'exécution
-- --------------------------------------------------------------------------

revoke all on all functions in schema public from public, anon, authenticated;

grant execute on function est_equipe(), est_gerant(), role_courant() to authenticated;
grant execute on function consulter_bon(text), utiliser_bon(uuid) to authenticated;
grant execute on function creer_bon_sur_place(int, text, text, text, text, text, date) to authenticated;
grant execute on function annuler_bon(uuid, text), prolonger_bon(uuid, date) to authenticated;
grant execute on function statut_affiche(cartes_cadeaux), aujourdhui_paris() to authenticated;

-- Réservées au serveur du site.
grant execute on function emettre_bon_en_ligne(text, text, int, text, text, text, text, text, destinataire_envoi, date) to service_role;
grant execute on function bons_a_envoyer(), marquer_email(uuid, text) to service_role;
