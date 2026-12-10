-- Messages d'erreur : « foie gras » plutôt que « ballotine », mot qui déroutait les clients.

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
    raise exception 'Choisissez au moins un foie gras.' using errcode = 'P0001';
  end if;
  if p_nb_tradition > 10 or p_nb_truffe > 10 then
    raise exception 'Au-delà de 10 foies gras de chaque sorte, appelez-nous.' using errcode = 'P0001';
  end if;
  if p_retrait is null or p_retrait not in (select jours_retrait()) then
    raise exception 'Ce jour de retrait n’est pas disponible. Choisissez-en un autre.' using errcode = 'P0001';
  end if;

  -- Une commande à la fois : deux clients ne peuvent pas prendre la dernière pièce.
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
    raise exception 'Il ne reste que % foie(s) gras traditionnel(s).', s.tradition using errcode = 'P0001';
  end if;
  if s.truffe is not null and p_nb_truffe > s.truffe then
    raise exception 'Il ne reste que % foie(s) gras à la truffe.', s.truffe using errcode = 'P0001';
  end if;

  insert into commandes (retrait, nb_tradition, nb_truffe, total_euros, nom, telephone, email, message)
  values (p_retrait, p_nb_tradition, p_nb_truffe,
          p_nb_tradition * r.prix_tradition + p_nb_truffe * r.prix_truffe,
          btrim(p_nom), btrim(p_telephone), lower(nullif(btrim(p_email), '')), nullif(btrim(p_message), ''))
  returning * into v_cmd;
  return v_cmd;
end;
$$;
