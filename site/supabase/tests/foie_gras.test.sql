-- Tests des commandes de foie gras. Lancé après cartes_cadeaux.test.sql (comptes déjà créés).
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

-- Période de test : de demain à dans 20 jours, délai 2 jours, stock limité.
update reglages_commandes set retrait_du = aujourdhui_paris() + 1, retrait_au = aujourdhui_paris() + 20,
  delai_jours = 2, stock_tradition = 5, stock_truffe = null;
select (aujourdhui_paris() + 2 + ((4 - extract(isodow from aujourdhui_paris() + 2)::int + 7) % 7))::date::text as jeudi \gset
select (:'jeudi'::date + 6)::text as mercredi \gset
\set QUIET off

\echo '--- 13. Jours de retrait'
set role service_role;
select pg_temp.verifier(not exists (select 1 from jours_retrait() d where d < aujourdhui_paris() + 2), 'pas avant le délai de préparation');
select pg_temp.verifier(not exists (select 1 from jours_retrait() d where extract(isodow from d) = 3), 'jamais le mercredi (fermé)');
select pg_temp.verifier(:'jeudi'::date in (select jours_retrait()), 'le jeudi est proposé');
select pg_temp.verifier(not exists (select 1 from jours_retrait() d where d > aujourdhui_paris() + 20), 'pas après la fin de la période');
reset role;
insert into fermetures (du, au, service, motif) values (:'jeudi', :'jeudi', null, 'Test');
set role service_role;
select pg_temp.verifier(:'jeudi'::date not in (select jours_retrait()), 'jour fermé exceptionnellement : retiré');
reset role;
delete from fermetures where motif = 'Test';

\echo '--- 14. Commander'
set role service_role;
select (commander_foie_gras(:'jeudi', 2, 1, 'Paul Durand', '06 11 22 33 44', 'Paul@Exemple.fr', 'Pour le réveillon')).* \gset c1_
select pg_temp.verifier(:c1_total_euros = 2 * 38 + 42, 'total calculé par la base : 118 €');
select pg_temp.verifier(:'c1_email' = 'paul@exemple.fr', 'e-mail en minuscules');
select pg_temp.verifier((commander_foie_gras(:'jeudi', 2, 1, 'Paul Durand', '06 11 22 33 44', 'paul@exemple.fr')).id = :'c1_id', 'double envoi : même commande');
select pg_temp.verifier((select tradition from stock_foie_gras()) = 3, 'stock traditionnel : 5 - 2 = 3');
select pg_temp.verifier((select truffe from stock_foie_gras()) is null, 'stock truffe : sans limite');
select pg_temp.verifier(pg_temp.erreur_de(format('select commander_foie_gras(%L, 4, 0, %L, %L, %L)', :'jeudi', 'Anne', '0611223344', 'a@b.fr')) like 'Il ne reste que 3%', 'stock dépassé : refusé');
select pg_temp.verifier(pg_temp.erreur_de(format('select commander_foie_gras(%L, 0, 0, %L, %L, %L)', :'jeudi', 'Anne', '0611223344', 'a@b.fr')) like 'Choisissez au moins%', 'commande vide : refusée');
select pg_temp.verifier(pg_temp.erreur_de(format('select commander_foie_gras(%L, 1, 0, %L, %L, %L)', :'mercredi', 'Anne', '0611223344', 'a@b.fr')) like 'Ce jour de retrait%', 'mercredi : refusé');
select pg_temp.verifier(pg_temp.erreur_de(format('select commander_foie_gras(%L, 1, 0, %L, %L, %L)', aujourdhui_paris(), 'Anne', '0611223344', 'a@b.fr')) like 'Ce jour de retrait%', 'aujourd''hui (délai) : refusé');
select pg_temp.verifier(pg_temp.erreur_de(format('select commander_foie_gras(%L, 0, 11, %L, %L, %L)', :'jeudi', 'Anne', '0611223344', 'a@b.fr')) like 'Au-delà de 10%', 'plus de 10 : refusé');
select pg_temp.verifier((commande_par_jeton(:'c1_jeton')).numero = :c1_numero, 'récapitulatif par le lien');
reset role;

update reglages_commandes set commandes_ouvertes = false;
set role service_role;
select pg_temp.verifier(pg_temp.erreur_de(format('select commander_foie_gras(%L, 1, 0, %L, %L, %L)', :'jeudi', 'Anne', '0611223344', 'a@b.fr')) like 'Les commandes en ligne sont fermées%', 'commandes fermées : refusé');
reset role;
update reglages_commandes set commandes_ouvertes = true;

\echo '--- 15. Accès'
set role anon;
select pg_temp.verifier(pg_temp.erreur_de(format('select commander_foie_gras(%L, 1, 0, %L, %L, %L)', :'jeudi', 'Anne', '0611223344', 'a@b.fr')) like '%permission denied%', 'public : pas de commande directe');
select pg_temp.verifier(pg_temp.erreur_de('select count(*) from commandes') like '%permission denied%' or (select count(*) from commandes) = 0, 'public : ne voit aucune commande');
reset role;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.verifier((select count(*) from commandes) = 1, 'salle : voit les commandes');
select pg_temp.verifier((changer_statut_commande(:'c1_id', 'retiree')).statut = 'retiree', 'salle : marque retirée');
select pg_temp.verifier(pg_temp.erreur_de('update reglages_commandes set stock_truffe = 1') is null and (select stock_truffe from reglages_commandes) is null, 'salle : ne change pas les réglages');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
update reglages_commandes set stock_truffe = 20;
select pg_temp.verifier((select stock_truffe from reglages_commandes) = 20, 'gérant : règle le stock');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select pg_temp.verifier(pg_temp.erreur_de(format('select changer_statut_commande(%L, %L)', :'c1_id', 'annulee')) like 'Accès réservé%', 'hors équipe : refusé');
reset role;

\echo '--- tous les tests de foie gras sont passés'
