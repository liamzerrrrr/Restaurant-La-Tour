-- Tests de la base des cartes cadeaux.
-- Lancement : psql -v ON_ERROR_STOP=1 -f cartes_cadeaux.test.sql (sur une base où
-- shim_supabase_local.sql puis la migration ont été appliqués).
-- Chaque vérification lève une erreur si le résultat n'est pas celui attendu.

\set QUIET on
\pset tuples_only on

-- Trois comptes : un gérant, une serveuse, un compte connecté hors équipe.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'gerant@test'),
  ('00000000-0000-0000-0000-00000000000b', 'salle@test'),
  ('00000000-0000-0000-0000-00000000000c', 'intrus@test');
insert into equipe (user_id, nom, role) values
  ('00000000-0000-0000-0000-00000000000a', 'Tony', 'gerant'),
  ('00000000-0000-0000-0000-00000000000b', 'Marie', 'salle');

create or replace function pg_temp.verifier(p_ok boolean, p_quoi text) returns void language plpgsql as $$
begin
  if not coalesce(p_ok, false) then raise exception 'ÉCHEC : %', p_quoi; end if;
  raise notice 'ok  %', p_quoi;
end $$;

-- Lance une instruction et rend le message d'erreur (ou null si elle passe).
create or replace function pg_temp.erreur_de(p_sql text) returns text language plpgsql as $$
begin
  execute p_sql;
  return null;
exception when others then
  return sqlerrm;
end $$;

grant execute on function pg_temp.verifier(boolean, text) to anon, authenticated, service_role;
grant execute on function pg_temp.erreur_de(text) to anon, authenticated, service_role;

\set QUIET off
\echo '--- 1. Émission par le serveur, idempotente'
set role service_role;
select (emettre_bon_en_ligne('cs_test_1', 'pi_1', 8180, 'Paul Martin', 'Paul@Exemple.fr',
        'Julie', null, 'Joyeux Noël !', 'acheteur', null)).id as bon1 \gset
select (emettre_bon_en_ligne('cs_test_1', 'pi_1', 8180, 'Paul Martin', 'paul@exemple.fr',
        'Julie', null, 'Joyeux Noël !', 'acheteur', null)).id as bon1_bis \gset
select pg_temp.verifier(:'bon1' = :'bon1_bis', 'une même session Stripe rend le même bon');
select pg_temp.verifier((select count(*) from cartes_cadeaux where stripe_session_id = 'cs_test_1') = 1, 'un seul bon créé');
select pg_temp.verifier((select code ~ '^LT-[A-Z2-9]{4}-[A-Z2-9]{4}$' from cartes_cadeaux where id = :'bon1'), 'le code a le bon format');
select pg_temp.verifier((select acheteur_email = 'paul@exemple.fr' from cartes_cadeaux where id = :'bon1'), 'l''e-mail est mis en minuscules');
select pg_temp.verifier((select expire_le = (aujourdhui_paris() + interval '12 months')::date from cartes_cadeaux where id = :'bon1'), 'validité de 12 mois');
select code as code1 from cartes_cadeaux where id = :'bon1' \gset
reset role;

\echo '--- 2. Le public et les comptes hors équipe ne voient rien'
set role anon;
select pg_temp.verifier((select count(*) from cartes_cadeaux) = 0, 'le public ne lit aucun bon');
select pg_temp.verifier(pg_temp.erreur_de($$select consulter_bon('x')$$) like '%permission denied%', 'le public ne peut pas consulter un code');
select pg_temp.verifier((select montant_min_euros = 30 from reglages), 'le public lit les réglages de montant');
reset role;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select pg_temp.verifier((select count(*) from cartes_cadeaux) = 0, 'un compte hors équipe ne lit aucun bon');
select pg_temp.verifier(pg_temp.erreur_de($$select consulter_bon('x')$$) like 'Accès réservé%', 'un compte hors équipe ne peut pas consulter');
select pg_temp.verifier(pg_temp.erreur_de($$select emettre_bon_en_ligne('cs_x','pi',5000,'a','a@a','b',null,null,'acheteur',null)$$) like '%permission denied%', 'un compte connecté ne peut pas émettre un bon payé');
reset role;

\echo '--- 3. La salle consulte et utilise un bon'
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.verifier((consulter_bon(lower(replace(:'code1', '-', ' '))))->>'statut' = 'actif', 'code saisi en minuscules et avec espaces : retrouvé, actif');
select pg_temp.verifier((utiliser_bon(:'bon1'))->>'statut' = 'utilise', 'le bon passe à « utilisé »');
select pg_temp.verifier(pg_temp.erreur_de(format('select utiliser_bon(%L)', :'bon1')) like 'Bon déjà utilisé le % par Marie.', 'une seconde validation est refusée et dit qui l''a validé');
select pg_temp.verifier((consulter_bon(:'code1'))->>'utilise_par' = 'Marie', 'la fiche indique qui a validé');
select pg_temp.verifier(pg_temp.erreur_de(format('select annuler_bon(%L, %L)', :'bon1', 'test')) like 'Seul un gérant%', 'la salle ne peut pas annuler un bon');
update cartes_cadeaux set statut = 'actif', utilise_le = null where id = :'bon1';
reset role;
select pg_temp.verifier((select statut = 'utilise' from cartes_cadeaux where id = :'bon1'), 'une modification directe de la table est sans effet');

\echo '--- 4. Bon vendu sur place, bon papier, expiration, prolongation'
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select (creer_bon_sur_place(5000, 'Léa', 'Client comptoir')).id as bon2 \gset
select pg_temp.verifier((select canal = 'sur_place' and cree_par = '00000000-0000-0000-0000-00000000000b' from cartes_cadeaux where id = :'bon2'), 'bon vendu sur place, créateur enregistré');
select (creer_bon_sur_place(4000, null, null, null, null, 'PAPIER-0042', '2026-01-31')).id as bon3 \gset
select pg_temp.verifier((consulter_bon('PAPIER-0042'))->>'statut' = 'expire', 'bon papier retrouvé par son numéro ; date passée : expiré');
select pg_temp.verifier(pg_temp.erreur_de($$select creer_bon_sur_place(4000, null, null, null, null, 'PAPIER-0042')$$) like 'Ce bon papier est déjà enregistré.', 'un bon papier ne s''enregistre qu''une fois');
select pg_temp.verifier(pg_temp.erreur_de(format('select utiliser_bon(%L)', :'bon3')) like 'Bon expiré depuis le 31/01/2026.', 'un bon expiré est refusé');
reset role;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.verifier((prolonger_bon(:'bon3', (aujourdhui_paris() + 30)))->>'statut' = 'actif', 'le gérant prolonge un bon expiré');
select pg_temp.verifier((annuler_bon(:'bon2', 'Erreur de saisie'))->>'statut' = 'annule', 'le gérant annule un bon');
select pg_temp.verifier(pg_temp.erreur_de(format('select utiliser_bon(%L)', :'bon2')) like 'Bon annulé le %', 'un bon annulé est refusé');
select pg_temp.verifier((select count(*) from journal_actions) >= 5, 'chaque action est journalisée');
reset role;

\echo '--- 5. Codes faux : blocage après 10 essais'
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.verifier(consulter_bon('LT-AAAA-AAA' || n::text) is null, 'code inconnu ' || n) from generate_series(2, 9) as n;
select pg_temp.verifier(consulter_bon('PAS-UN-CODE') is null, 'saisie quelconque');
select pg_temp.verifier(consulter_bon('LT-ZZZZ-ZZZZ') is null, 'dixième code faux');
select pg_temp.verifier(pg_temp.erreur_de($$select consulter_bon('LT-ZZZZ-ZZZY')$$) like 'Trop de codes erronés%', 'onzième essai bloqué');
reset role;

\echo '--- 6. Envoi programmé au bénéficiaire'
set role service_role;
select (emettre_bon_en_ligne('cs_test_2', 'pi_2', 13800, 'Paul', 'paul@exemple.fr',
        'Julie', 'julie@exemple.fr', null, 'beneficiaire', aujourdhui_paris())).id as bon4 \gset
select (emettre_bon_en_ligne('cs_test_3', 'pi_3', 10000, 'Paul', 'paul@exemple.fr',
        'Hugo', 'hugo@exemple.fr', null, 'beneficiaire', aujourdhui_paris() + 10)).id as bon5 \gset
select pg_temp.verifier((select count(*) from bons_a_envoyer() where id = :'bon4') = 1, 'bon du jour à envoyer');
select pg_temp.verifier((select count(*) from bons_a_envoyer() where id = :'bon5') = 0, 'bon daté de dans 10 jours : pas encore');
select marquer_email(:'bon4', 'remise');
select pg_temp.verifier((select count(*) from bons_a_envoyer() where id = :'bon4') = 0, 'un bon envoyé ne repart pas');
reset role;


\echo '--- 7. Back-office : synthèse, renvoi, journal, équipe'
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select synthese_bons(aujourdhui_paris(), aujourdhui_paris()) as syn \gset
select pg_temp.verifier((:'syn'::jsonb->>'vendus_nb')::int = (select count(*) from cartes_cadeaux where statut <> 'annule'), 'synthèse : bons vendus du jour, hors annulés');
select pg_temp.verifier((:'syn'::jsonb->>'utilises_centimes')::int = (select sum(montant_centimes) from cartes_cadeaux where statut = 'utilise'), 'synthèse : montant encaissé du jour');
select pg_temp.verifier((:'syn'::jsonb->>'encours_centimes')::int = (select sum(montant_centimes) from cartes_cadeaux where statut = 'actif' and expire_le > aujourdhui_paris()), 'synthèse : encours en fin de journée');
select pg_temp.verifier(pg_temp.erreur_de($$select synthese_bons('2027-01-02', '2027-01-01')$$) = 'Période invalide.', 'synthèse : période à l''envers refusée');
select noter_renvoi(:'bon4', ' Julie@Exemple.fr ');
select pg_temp.verifier(pg_temp.erreur_de(format('select noter_renvoi(%L, %L)', :'bon2', 'x@y.fr')) = 'Seul un bon actif peut être renvoyé.', 'pas de renvoi d''un bon annulé');
select pg_temp.verifier((select count(*) from journal_du_bon(:'bon4')) = 0, 'la salle ne lit pas le journal');
select pg_temp.verifier(pg_temp.erreur_de($$update equipe set role = 'gerant'$$) is null and (select role from equipe where nom = 'Marie') = 'salle', 'la salle ne peut pas se promouvoir');
reset role;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select pg_temp.verifier(pg_temp.erreur_de($$select synthese_bons(current_date, current_date)$$) like 'Accès réservé%', 'synthèse refusée hors équipe');
reset role;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.verifier((select qui = 'Marie' and details->>'email' = 'julie@exemple.fr' from journal_du_bon(:'bon4') where action = 'renvoi_email'), 'le gérant voit qui a renvoyé et vers où');
select pg_temp.verifier(pg_temp.erreur_de($$update equipe set actif = false where nom = 'Tony'$$) = 'Il doit rester au moins un gérant actif.', 'le dernier gérant ne peut pas se désactiver');
select pg_temp.verifier(pg_temp.erreur_de($$update equipe set role = 'gerant' where nom = 'Marie'$$) is null, 'le gérant nomme une seconde gérante');
select pg_temp.verifier(pg_temp.erreur_de($$update equipe set actif = false where nom = 'Tony'$$) is null, 'avec deux gérants, l''un peut partir');
reset role;
update equipe set actif = true, role = 'gerant' where nom = 'Tony';
update equipe set role = 'salle' where nom = 'Marie';

\echo '--- tous les tests séquentiels sont passés'
