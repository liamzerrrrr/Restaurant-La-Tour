-- Tests des réservations. Lancé après cartes_cadeaux.test.sql (comptes déjà créés).
\set QUIET on
\pset tuples_only on

create or replace function pg_temp.verifier(p_ok boolean, p_quoi text) returns void language plpgsql as $$
begin
  if not coalesce(p_ok, false) then raise exception 'ÉCHEC : %', p_quoi; end if;
  raise notice 'ok  %', p_quoi;
end $$;
create or replace function pg_temp.erreur_de(p_sql text) returns text language plpgsql as $$
begin execute p_sql; return null; exception when others then return sqlerrm; end $$;
grant execute on function pg_temp.verifier(boolean, text), pg_temp.erreur_de(text) to anon, authenticated, service_role;

-- Jeudi dans au moins une semaine, mercredi suivant, mardi suivant.
select (aujourdhui_paris() + 7 + ((4 - extract(isodow from aujourdhui_paris())::int + 7) % 7))::date as jeudi \gset
select (:'jeudi'::date + 6)::text as mercredi, (:'jeudi'::date + 5)::text as mardi \gset
-- Ces tests portent sur la capacité seule : plan de salle désactivé (testé dans plan_salle.test.sql).
update salles set active = false;
\set QUIET off

\echo '--- 8. Créneaux proposés'
set role service_role;
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'jeudi', 2) where service = 'midi') = 6, 'jeudi midi : 12 h à 13 h 15, tous les quarts d''heure');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'jeudi', 2) where service = 'soir') = 6, 'jeudi soir : 19 h 15 à 20 h 30');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'mercredi', 2)) = 0, 'mercredi : fermé');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'mardi', 2) where service = 'soir') = 0, 'mardi soir : fermé');
select pg_temp.verifier((select count(*) from creneaux_du_jour(aujourdhui_paris() - 1, 2)) = 0, 'pas de créneau dans le passé');
select pg_temp.verifier((select count(*) from creneaux_du_jour(aujourdhui_paris() + 90, 2)) = 0, 'pas au-delà de 60 jours');
select pg_temp.verifier((select not disponible from jours_disponibles(:'mercredi', :'mercredi', 2)), 'le calendrier grise le mercredi');

\echo '--- 9. Réserver'
select (reserver_en_ligne(:'jeudi', '12:30', 4, 'Julie Martin', '06 12 34 56 78', 'Julie@Exemple.fr', 'Anniversaire')).* \gset r1_
select pg_temp.verifier(:'r1_service' = 'midi' and :'r1_email' = 'julie@exemple.fr', 'réservation créée au bon service, e-mail normalisé');
select pg_temp.verifier(length(:'r1_jeton') >= 24, 'un jeton secret est attribué');
select pg_temp.verifier((reserver_en_ligne(:'jeudi', '12:30', 4, 'Julie Martin', '0612345678', 'julie@exemple.fr')).id = :'r1_id', 'un double envoi rend la même réservation');
select pg_temp.verifier(pg_temp.erreur_de(format('select reserver_en_ligne(%L, %L, 9, %L, %L, %L)', :'jeudi', '12:30', 'Groupe', '0600000000', 'g@x.fr')) like 'Au-delà de 8 personnes%', 'plus de 8 : par téléphone');
select pg_temp.verifier(pg_temp.erreur_de(format('select reserver_en_ligne(%L, %L, 2, %L, %L, %L)', :'jeudi', '12:10', 'X', '0600000000', 'x@x.fr')) like 'Ce créneau n’est plus disponible%', 'heure hors grille refusée');
-- Remplit le quart d'heure de 12 h 30 (capacité 16)
select reserver_en_ligne(:'jeudi', '12:30', 8, 'Groupe A', '0600000001', 'a@x.fr');
select pg_temp.verifier((select restant from creneaux_du_jour(:'jeudi', 1) where heure = '12:30') = 4, 'il reste 4 couverts à 12 h 30');
select pg_temp.verifier(pg_temp.erreur_de(format('select reserver_en_ligne(%L, %L, 6, %L, %L, %L)', :'jeudi', '12:30', 'Groupe B', '0600000002', 'b@x.fr')) like 'Ce créneau n’est plus disponible%', 'quart d''heure plein : refus');
select pg_temp.verifier((select disponible from creneaux_du_jour(:'jeudi', 6) where heure = '12:45'), 'le quart d''heure suivant reste ouvert');
-- Capacité du service (40)
select reserver_en_ligne(:'jeudi', '12:00', 8, 'Groupe C', '0600000003', 'c@x.fr');
select reserver_en_ligne(:'jeudi', '12:15', 8, 'Groupe D', '0600000004', 'd@x.fr');
select reserver_en_ligne(:'jeudi', '12:45', 8, 'Groupe E', '0600000005', 'e@x.fr');
select pg_temp.verifier((select max(restant) from creneaux_du_jour(:'jeudi', 1) where service = 'midi') = 4, 'service presque complet : 36 couverts sur 40');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'jeudi', 5) where service = 'midi' and disponible) = 0, 'plus de place pour 5 au midi');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'jeudi', 5) where service = 'soir' and disponible) = 6, 'le soir reste libre');

\echo '--- 10. Gérer sa réservation par le lien'
select pg_temp.verifier((reservation_par_jeton(:'r1_jeton')).nom = 'Julie Martin', 'le jeton retrouve la réservation');
select pg_temp.verifier((reservation_par_jeton('faux')).id is null, 'un faux jeton ne retrouve rien');
select pg_temp.verifier((modifier_par_jeton(:'r1_jeton', :'jeudi', '19:30', 2)).service = 'soir', 'déplacée au soir, 2 couverts');
select pg_temp.verifier((select max(restant) from creneaux_du_jour(:'jeudi', 1) where service = 'midi') = 8, 'le midi récupère les 4 places');
select pg_temp.verifier((annuler_par_jeton(:'r1_jeton')).statut = 'annulee', 'annulation par le client');
select pg_temp.verifier(pg_temp.erreur_de(format('select annuler_par_jeton(%L)', :'r1_jeton')) like 'Cette réservation ne peut plus%', 'pas de double annulation');

\echo '--- 11. Fermeture exceptionnelle'
insert into fermetures (du, au, service, motif) values (:'jeudi', :'jeudi', 'soir', 'Privatisation');
select pg_temp.verifier((select count(*) from creneaux_du_jour(:'jeudi', 2) where service = 'soir') = 0, 'soir privatisé : aucun créneau');
reset role;

\echo '--- 12. Côté équipe'
set role anon;
select pg_temp.verifier(pg_temp.erreur_de(format('select reserver_en_ligne(%L, %L, 2, %L, %L, %L)', :'jeudi', '12:45', 'X', '0600', 'x@x.fr')) like '%permission denied%', 'le public ne peut pas réserver directement en base');
select pg_temp.verifier((select count(*) from reservations) = 0, 'le public ne lit aucune réservation');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.verifier((select count(*) from reservations where jour = :'jeudi') = 5, 'la salle voit les réservations du jour');
select pg_temp.verifier(pg_temp.erreur_de(format('select creer_resa_equipe(%L, %L, 10, %L, %L)', :'jeudi', '12:30', 'Telephone', '0600000008')) like 'COMPLET:%', 'téléphone : complet signalé');
select pg_temp.verifier((creer_resa_equipe(:'jeudi', '12:30', 10, 'Habitués', '0600000009', null, null, true)).source = 'telephone', 'téléphone : on peut forcer en connaissance de cause');
select id as r2 from reservations where nom = 'Groupe A' \gset
select pg_temp.verifier((changer_statut_resa(:'r2', 'venue')).statut = 'venue', 'pointée « venue »');
select pg_temp.verifier(pg_temp.erreur_de($$update reglages_resa set capacite_service = 100$$) is null and (select capacite_service from reglages_resa) = 40, 'la salle ne change pas la capacité');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select pg_temp.verifier(pg_temp.erreur_de(format('select changer_statut_resa(%L, %L)', :'r2', 'absente')) like 'Accès réservé%', 'hors équipe : refusé');
reset role;

\echo '--- tous les tests de réservation sont passés'
