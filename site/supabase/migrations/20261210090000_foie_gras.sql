-- ==========================================================================
--  Foie gras de Noël à emporter
--  Le client commande sur le site (clé service), paie au retrait. L'équipe
--  suit les commandes dans le back-office ; les gérants règlent la période,
--  les prix et le stock. Le public n'a aucun accès direct aux tables.
-- ==========================================================================

create type statut_commande as enum ('confirmee', 'retiree', 'annulee');

-- Réglages (une ligne). Stock vide = sans limite.
create table reglages_commandes (
  id                  boolean primary key default true check (id),
  commandes_ouvertes  boolean not null default true,
  retrait_du          date not null default '2026-12-12',
  retrait_au          date not null default '2026-12-31',
  delai_jours         int not null default 2 check (delai_jours between 0 and 14),
  prix_tradition      int not null default 38 check (prix_tradition between 1 and 500),
  prix_truffe         int not null default 42 check (prix_truffe between 1 and 500),
  stock_tradition     int check (stock_tradition between 0 and 2000),
  stock_truffe        int check (stock_truffe between 0 and 2000),
  updated_at          timestamptz not null default now(),
  constraint retrait_ordre check (retrait_du <= retrait_au)
);
insert into reglages_commandes default values;
create trigger reglages_commandes_touch before update on reglages_commandes for each row execute function touch_updated_at();

create table commandes (
  id               uuid primary key default gen_random_uuid(),
  numero           int generated always as identity unique,
  jeton            text not null unique default replace(replace(encode(extensions.gen_random_bytes(18), 'base64'), '+', '-'), '/', '_'),
  retrait          date not null,
  nb_tradition     int not null default 0 check (nb_tradition between 0 and 50),
  nb_truffe        int not null default 0 check (nb_truffe between 0 and 50),
  total_euros      int not null check (total_euros > 0),
  nom              text not null check (char_length(btrim(nom)) between 2 and 80),
  telephone        text not null check (char_length(telephone) between 6 and 30),
  email            text check (char_length(email) <= 200),
  message          text check (char_length(message) <= 400),
  statut           statut_commande not null default 'confirmee',
  confirmation_le  timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint commande_non_vide check (nb_tradition + nb_truffe > 0)
);
create index commandes_retrait_idx on commandes (retrait) where statut <> 'annulee';
create trigger commandes_touch before update on commandes for each row execute function touch_updated_at();

comment on column commandes.jeton is 'Secret du lien de récapitulatif envoyé au client.';

-- --------------------------------------------------------------------------
--  Disponibilités
-- --------------------------------------------------------------------------

-- Ballotines encore disponibles (null = sans limite).
create or replace function stock_foie_gras()
returns table (tradition int, truffe int)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    case when r.stock_tradition is null then null
         else greatest(0, r.stock_tradition - coalesce((select sum(nb_tradition) from commandes where statut <> 'annulee'), 0))::int end,
    case when r.stock_truffe is null then null
         else greatest(0, r.stock_truffe - coalesce((select sum(nb_truffe) from commandes where statut <> 'annulee'), 0))::int end
  from reglages_commandes r;
$$;

-- Jours de retrait : dans la période, après le délai de préparation, les jours
-- où le restaurant est ouvert (horaires et fermetures des réservations).
create or replace function jours_retrait()
returns setof date
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d::date
    from reglages_commandes r,
         generate_series(greatest(r.retrait_du, aujourdhui_paris() + r.delai_jours), r.retrait_au, interval '1 day') d
   where exists (select 1 from horaires_resa h where h.jour_semaine = extract(isodow from d)::int and h.ouvert)
     and not exists (select 1 from fermetures f where d::date between f.du and f.au and f.service is null)
   order by 1;
$$;

-- --------------------------------------------------------------------------
--  Côté client (appelé par le serveur du site, clé service)
-- --------------------------------------------------------------------------

create or replace function commander_foie_gras(
  p_retrait date, p_nb_tradition int, p_nb_truffe int,
  p_nom text, p_telephone text, p_email text, p_message text default null
)
returns commandes
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r reglages_commandes;
  s record;
  v_cmd commandes;
begin
  select * into r from reglages_commandes;
  if not r.commandes_ouvertes then
    raise exception 'Les commandes en ligne sont fermées. Appelez-nous.' using errcode = 'P0001';
  end if;
  p_nb_tradition := coalesce(p_nb_tradition, 0);
  p_nb_truffe := coalesce(p_nb_truffe, 0);
  if p_nb_tradition < 0 or p_nb_truffe < 0 or p_nb_tradition + p_nb_truffe = 0 then
    raise exception 'Choisissez au moins une ballotine.' using errcode = 'P0001';
  end if;
  if p_nb_tradition > 10 or p_nb_truffe > 10 then
    raise exception 'Au-delà de 10 ballotines, appelez-nous.' using errcode = 'P0001';
  end if;
  if p_retrait is null or p_retrait not in (select jours_retrait()) then
    raise exception 'Ce jour de retrait n’est pas disponible. Choisissez-en un autre.' using errcode = 'P0001';
  end if;

  -- Une commande à la fois : deux clients ne peuvent pas prendre la dernière ballotine.
  perform pg_advisory_xact_lock(hashtext('commandes-foie-gras'));

  -- Double clic ou formulaire renvoyé : on rend la commande déjà faite.
  select * into v_cmd from commandes
   where retrait = p_retrait and lower(email) = lower(btrim(p_email))
     and nb_tradition = p_nb_tradition and nb_truffe = p_nb_truffe
     and statut = 'confirmee' and created_at > now() - interval '30 minutes'
   limit 1;
  if found then return v_cmd; end if;

  select * into s from stock_foie_gras();
  if s.tradition is not null and p_nb_tradition > s.tradition then
    raise exception 'Il ne reste que % ballotine(s) traditionnelle(s).', s.tradition using errcode = 'P0001';
  end if;
  if s.truffe is not null and p_nb_truffe > s.truffe then
    raise exception 'Il ne reste que % ballotine(s) à la truffe.', s.truffe using errcode = 'P0001';
  end if;

  insert into commandes (retrait, nb_tradition, nb_truffe, total_euros, nom, telephone, email, message)
  values (p_retrait, p_nb_tradition, p_nb_truffe,
          p_nb_tradition * r.prix_tradition + p_nb_truffe * r.prix_truffe,
          btrim(p_nom), btrim(p_telephone), lower(nullif(btrim(p_email), '')), nullif(btrim(p_message), ''))
  returning * into v_cmd;
  return v_cmd;
end;
$$;

create or replace function commande_par_jeton(p_jeton text)
returns commandes
language sql
stable
security definer
set search_path = public, pg_temp
as $$ select * from commandes where jeton = p_jeton; $$;

create or replace function marquer_commande_confirmee(p_commande uuid)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$ update commandes set confirmation_le = now() where id = p_commande; $$;

-- --------------------------------------------------------------------------
--  Côté équipe
-- --------------------------------------------------------------------------

create or replace function changer_statut_commande(p_commande uuid, p_statut statut_commande)
returns commandes
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_cmd commandes;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;
  update commandes set statut = p_statut where id = p_commande returning * into v_cmd;
  if not found then raise exception 'Commande introuvable.' using errcode = 'P0001'; end if;
  perform journaliser('commande_statut', null, jsonb_build_object('commande', p_commande, 'statut', p_statut));
  return v_cmd;
end;
$$;

-- --------------------------------------------------------------------------
--  Sécurité
-- --------------------------------------------------------------------------

alter table reglages_commandes enable row level security;
alter table commandes          enable row level security;

create policy "reglages commandes lisibles par l'equipe" on reglages_commandes for select to authenticated using (est_equipe());
create policy "reglages commandes modifiables par les gerants" on reglages_commandes for update to authenticated using (est_gerant()) with check (est_gerant());
create policy "commandes lisibles par l'equipe" on commandes for select to authenticated using (est_equipe());

revoke all on function stock_foie_gras(), jours_retrait(),
  commander_foie_gras(date, int, int, text, text, text, text), commande_par_jeton(text),
  marquer_commande_confirmee(uuid), changer_statut_commande(uuid, statut_commande)
  from public, anon, authenticated;

grant execute on function stock_foie_gras(), jours_retrait(),
  commander_foie_gras(date, int, int, text, text, text, text), commande_par_jeton(text),
  marquer_commande_confirmee(uuid)
  to service_role;

grant execute on function stock_foie_gras(), changer_statut_commande(uuid, statut_commande) to authenticated;
