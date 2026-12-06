-- ==========================================================================
--  Back-office des cartes cadeaux : synthèse comptable, renvois tracés,
--  garde-fou sur l'équipe.
-- ==========================================================================

-- Synthèse d'une période, pour la caisse et le comptable.
--  - vendus      : bons émis sur la période (hors annulés)
--  - utilises    : bons encaissés sur la période (c'est là que la TVA tombe)
--  - encours     : bons actifs non expirés à la fin de la période
--  - expires     : bons arrivés à échéance sur la période sans être utilisés
create or replace function synthese_bons(p_du date, p_au date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;
  if p_du is null or p_au is null or p_au < p_du then
    raise exception 'Période invalide.' using errcode = 'check_violation';
  end if;

  select jsonb_build_object(
    'vendus_nb',        count(*) filter (where v_achat and statut <> 'annule'),
    'vendus_centimes',  coalesce(sum(montant_centimes) filter (where v_achat and statut <> 'annule'), 0),
    'en_ligne_centimes', coalesce(sum(montant_centimes) filter (where v_achat and statut <> 'annule' and canal = 'en_ligne'), 0),
    'utilises_nb',      count(*) filter (where v_util),
    'utilises_centimes', coalesce(sum(montant_centimes) filter (where v_util), 0),
    'encours_nb',       count(*) filter (where v_encours),
    'encours_centimes', coalesce(sum(montant_centimes) filter (where v_encours), 0),
    'expires_nb',       count(*) filter (where v_expire),
    'expires_centimes', coalesce(sum(montant_centimes) filter (where v_expire), 0)
  ) into v
  from (
    select c.*,
      (c.achete_le at time zone 'Europe/Paris')::date between p_du and p_au                as v_achat,
      c.statut = 'utilise'
        and (c.utilise_le at time zone 'Europe/Paris')::date between p_du and p_au        as v_util,
      (c.achete_le at time zone 'Europe/Paris')::date <= p_au
        and c.expire_le > p_au
        and (c.statut = 'actif'
             or (c.statut = 'utilise' and (c.utilise_le at time zone 'Europe/Paris')::date > p_au)
             or (c.statut = 'annule'  and (c.annule_le  at time zone 'Europe/Paris')::date > p_au)) as v_encours,
      c.statut = 'actif' and c.expire_le between p_du and p_au and c.expire_le < aujourdhui_paris() as v_expire
    from cartes_cadeaux c
  ) t;

  return v;
end;
$$;

-- Le serveur renvoie l'e-mail (clé service) ; la base garde la trace de qui
-- l'a demandé et vers quelle adresse.
create or replace function noter_renvoi(p_bon uuid, p_email text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not est_equipe() then
    raise exception 'Accès réservé à l''équipe du restaurant.' using errcode = 'insufficient_privilege';
  end if;
  if not exists (select 1 from cartes_cadeaux where id = p_bon and statut = 'actif') then
    raise exception 'Seul un bon actif peut être renvoyé.' using errcode = 'P0001';
  end if;
  perform journaliser('renvoi_email', p_bon, jsonb_build_object('email', lower(btrim(p_email))));
end;
$$;

-- Nom de chaque membre pour le journal (les gérants seulement le lisent).
create or replace function journal_du_bon(p_bon uuid)
returns table (le timestamptz, action text, qui text, details jsonb)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select j.created_at, j.action, e.nom, j.details
    from journal_actions j
    left join equipe e on e.user_id = j.user_id
   where j.bon_id = p_bon and est_gerant()
   order by j.created_at;
$$;

-- Il reste toujours au moins un gérant actif : sinon plus personne ne peut
-- gérer l'équipe ni annuler un bon.
create or replace function garder_un_gerant()
returns trigger
language plpgsql
security definer -- doit voir toute l'équipe, quels que soient les droits de l'auteur
set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from equipe where role = 'gerant' and actif
  ) then
    raise exception 'Il doit rester au moins un gérant actif.' using errcode = 'check_violation';
  end if;
  return null;
end;
$$;

create constraint trigger equipe_garde_un_gerant
  after update or delete on equipe
  deferrable initially immediate
  for each row execute function garder_un_gerant();

revoke all on function synthese_bons(date, date), noter_renvoi(uuid, text), journal_du_bon(uuid), garder_un_gerant()
  from public, anon, authenticated;
grant execute on function synthese_bons(date, date), noter_renvoi(uuid, text), journal_du_bon(uuid) to authenticated;
