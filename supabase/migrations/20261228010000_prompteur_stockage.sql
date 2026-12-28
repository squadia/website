-- Prompteur : place totale occupée dans le stockage du projet (tous les buckets), pour la jauge.
-- Le schéma storage n'est pas exposé par l'API : on passe par cette fonction, réservée au serveur.
create or replace function public.content_storage_used()
returns bigint language sql stable security definer set search_path = '' as $$
  select coalesce(sum((metadata->>'size')::bigint), 0)::bigint from storage.objects;
$$;
revoke execute on function public.content_storage_used() from public, anon, authenticated;
grant execute on function public.content_storage_used() to service_role;
