-- Tests du plan de salle (attribution et fusion des tables). Lancé après reservations.test.sql.
\set QUIET on
\pset tuples_only on

create or replace function pg_temp.verifier(p_ok boolean, p_quoi text) returns void language plpgsql as $$
begin
  if not coalesce(p_ok, false) then raise exception 'ÉCHEC : %', p_quoi; end if;
  raise notice 'ok  %', p_quoi;
end $$;
create or replace function pg_temp.erreur_de(p_sql text) returns text language plpgsql as $$
begin execute p_sql; return null; exception when others then return sqlerrm; end $$;
-- Tables d'une réservation, ex. « S3+S4 », et leur total de places.
create or replace function pg_temp.tables_de(p_resa uuid) returns text language sql as $$
  select string_agg(t.nom, '+' order by t.nom) from resa_tables rt join tables_salle t on t.id = rt.table_id where rt.reservation_id = p_resa $$;
create or replace function pg_temp.places_de(p_resa uuid) returns int language sql as $$
  select sum(t.places)::int from resa_tables rt join tables_salle t on t.id = rt.table_id where rt.reservation_id = p_resa $$;
create or replace function pg_temp.salle_de(p_resa uuid) returns text language sql as $$
  select min(t.salle_id) from resa_tables rt join tables_salle t on t.id = rt.table_id where rt.reservation_id = p_resa $$;
grant execute on function pg_temp.verifier(boolean, text), pg_temp.erreur_de(text), pg_temp.tables_de(uuid),
  pg_temp.places_de(uuid), pg_temp.salle_de(uuid) to anon, authenticated, service_role;

-- Un vendredi dans au moins une semaine. Capacité large : seules les tables limitent.
select (aujourdhui_paris() + 7 + ((5 - extract(isodow from aujourdhui_paris())::int + 7) % 7))::date as vendredi \gset
update salles set active = (id <> 'terrasse');
update reglages_resa set capacite_service = 300, capacite_quart = 300;
\set QUIET off

\echo '--- 13. Plan de salle relevé'
select pg_temp.verifier((select sum(places) from tables_salle) = 88, '88 places au total');
select pg_temp.verifier((select string_agg(s.id || ':' || (select sum(places) from tables_salle t where t.salle_id = s.id), ' ' order by s.ordre) from salles s where s.id <> 'terrasse') = 'salle:48 veranda:20 bar:20', 'salle 48, véranda 20, bar 20');
select pg_temp.verifier(pg_temp.erreur_de($$insert into liaisons_tables select least(a.id, b.id), greatest(a.id, b.id) from tables_salle a, tables_salle b where a.nom = 'S1' and b.nom = 'V1'$$) like 'On ne fusionne que%', 'pas de fusion entre deux salles');

set role service_role;
select pg_temp.verifier(plan_actif(), 'plan actif');
select pg_temp.verifier((select string_agg(id, ',') from salles_disponibles(:'vendredi', 'midi', 2)) = 'salle,veranda,bar', 'le client choisit salle, véranda ou bar (terrasse pas encore ouverte)');

\echo '--- 14. Attribution automatique'
select (reserver_en_ligne(:'vendredi', '12:00', 2, 'Deux', '0600000010', 'deux@x.fr')).id as a1 \gset
select pg_temp.verifier(pg_temp.places_de(:'a1') = 2 and pg_temp.salle_de(:'a1') = 'salle', '2 personnes : une table de 2, en salle');
select (reserver_en_ligne(:'vendredi', '12:00', 3, 'Trois', '0600000011', 'trois@x.fr')).id as a2 \gset
select pg_temp.verifier(pg_temp.places_de(:'a2') = 4 and pg_temp.tables_de(:'a2') !~ '\+', '3 personnes : une table de 4');
select (reserver_en_ligne(:'vendredi', '12:15', 8, 'Huit', '0600000012', 'huit@x.fr', null, 'salle')).id as a3 \gset
select pg_temp.verifier(pg_temp.tables_de(:'a3') = 'S5', '8 personnes en salle : la ronde de 8');
select (reserver_en_ligne(:'vendredi', '12:15', 8, 'Huit bis', '0600000013', 'huit2@x.fr', null, 'salle')).id as a4 \gset
select pg_temp.verifier(pg_temp.tables_de(:'a4') ~ '\+' and pg_temp.places_de(:'a4') = 8, '8 autres personnes : deux tables de 4 fusionnées (' || coalesce(pg_temp.tables_de(:'a4'), '?') || ')');
select (reserver_en_ligne(:'vendredi', '12:30', 6, 'Six', '0600000014', 'six@x.fr', null, 'bar')).id as a5 \gset
select pg_temp.verifier(pg_temp.tables_de(:'a5') in ('B1+B2', 'B3+B4'), '6 personnes au bar : une de 4 + une de 2 collées (' || coalesce(pg_temp.tables_de(:'a5'), '?') || ')');
select pg_temp.verifier((select count(*) from resa_tables rt join tables_salle t on t.id = rt.table_id where rt.jour = :'vendredi' and rt.service = 'midi') = (select count(distinct table_id) from resa_tables where jour = :'vendredi' and service = 'midi'), 'jamais deux réservations sur la même table');
select pg_temp.verifier((select count(*) from resa_tables where jour = :'vendredi' and service = 'soir') = 0, 'le soir, toutes les tables sont libres');

\echo '--- 15. Salle complète'
-- La véranda : 8 tables de 2 + 1 de 4 = 20 places. On la remplit par tablées de 2 et une de 4.
select reserver_en_ligne(:'vendredi', '12:45', 4, 'V' || i, '06000001' || lpad(i::text, 2, '0'), 'v' || i || '@x.fr', null, 'veranda') from generate_series(1, 1) i;
select reserver_en_ligne(:'vendredi', '13:00', 2, 'W' || i, '06000002' || lpad(i::text, 2, '0'), 'w' || i || '@x.fr', null, 'veranda') from generate_series(1, 8) i;
select pg_temp.verifier((select count(*) from resa_tables rt join tables_salle t on t.id = rt.table_id where t.salle_id = 'veranda' and rt.jour = :'vendredi' and rt.service = 'midi') = 9, 'véranda pleine (9 tables)');
select pg_temp.verifier(not (select disponible from salles_disponibles(:'vendredi', 'midi', 2) where id = 'veranda'), 'la véranda s''affiche complète');
select pg_temp.verifier((select disponible from salles_disponibles(:'vendredi', 'midi', 2) where id = 'salle'), 'la salle reste proposée');
select pg_temp.verifier(pg_temp.erreur_de(format('select reserver_en_ligne(%L, %L, 2, %L, %L, %L, null, %L)', :'vendredi', '13:15', 'Trop', '0600000099', 'trop@x.fr', 'veranda')) like 'Ce créneau n’est plus disponible%', 'véranda complète : refus');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'vendredi', 2, null, 'veranda') where service = 'midi' and disponible) = 0, 'aucun créneau véranda au midi');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'vendredi', 2, null, 'veranda') where service = 'soir' and disponible) = 6, 'la véranda reste ouverte le soir');
select pg_temp.verifier(pg_temp.erreur_de(format('select reserver_en_ligne(%L, %L, 2, %L, %L, %L, null, %L)', :'vendredi', '12:00', 'T', '0600000098', 't@x.fr', 'terrasse')) like 'Cet espace n’est pas ouvert%', 'terrasse fermée : refus');

\echo '--- 16. Annuler, modifier'
select jeton as j_a1 from reservations where id = :'a1' \gset
select annuler_par_jeton(:'j_a1');
select pg_temp.verifier(pg_temp.tables_de(:'a1') is null, 'une annulation libère la table');
select jeton as j_a5 from reservations where id = :'a5' \gset
select modifier_par_jeton(:'j_a5', :'vendredi', '19:30', 4);
select pg_temp.verifier(pg_temp.salle_de(:'a5') = 'bar' and pg_temp.places_de(:'a5') = 4 and (select service from reservations where id = :'a5') = 'soir', 'modifiée (soir, 4 pers.) : nouvelle table au bar');
reset role;

\echo '--- 17. Côté équipe'
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.verifier((select count(*) from tables_salle) = 31, 'la salle voit le plan');
select pg_temp.verifier(pg_temp.erreur_de($$update tables_salle set places = 6 where nom = 'S1'$$) is null and (select places from tables_salle where nom = 'S1') = 4, 'seuls les gérants modifient le plan');
select id as s1 from tables_salle where nom = 'S5' \gset
select pg_temp.verifier(pg_temp.erreur_de(format('select placer_resa(%L, array[%L]::uuid[])', :'a2', :'s1')) like 'Déjà occupée sur ce service : S5%', 'placement à la main : table déjà prise refusée');
select id as s16 from tables_salle where nom = 'S16' \gset
select id as s15 from tables_salle where nom = 'S15' \gset
select placer_resa(:'a2', array[:'s15', :'s16']::uuid[]);
select pg_temp.verifier(pg_temp.tables_de(:'a2') = 'S15+S16', 'placement à la main : S15 + S16');
select placer_resa(:'a2', '{}');
select pg_temp.verifier(pg_temp.tables_de(:'a2') is null, 'réservation remise « à placer »');
select placer_resa(:'a2', null);
select pg_temp.verifier(pg_temp.places_de(:'a2') = 4, 'attribution automatique relancée');
select (creer_resa_equipe(:'vendredi', '19:30', 12, 'Grande tablée', '0600000020', null, null, false, 'salle')).id as e1 \gset
select pg_temp.verifier(pg_temp.places_de(:'e1') >= 12 and pg_temp.salle_de(:'e1') = 'salle', 'téléphone, 12 personnes : fusion en salle (' || coalesce(pg_temp.tables_de(:'e1'), '?') || ')');
select pg_temp.verifier(pg_temp.erreur_de(format('select creer_resa_equipe(%L, %L, 20, %L, %L)', :'vendredi', '19:30', 'Énorme', '0600000021')) like 'SANS_TABLE:%', 'téléphone, 20 personnes : aucune fusion possible, signalé');
select (creer_resa_equipe(:'vendredi', '19:30', 20, 'Énorme', '0600000021', null, null, true)).id as e2 \gset
select pg_temp.verifier(pg_temp.tables_de(:'e2') is null, 'forcée : enregistrée « à placer »');
reset role;

-- Rend la base comme les autres tests l'attendent.
delete from reservations where jour = :'vendredi';
update reglages_resa set capacite_service = 40, capacite_quart = 16;

\echo '--- tous les tests du plan de salle sont passés'
