-- Prompteur (/admin/prompteur) : les scripts vidéo réutilisent content_items (channel 'video'),
-- leurs prises réutilisent content_assets et le bucket content-assets.
-- À appliquer AVANT de déployer content-admin. Projet Supabase du SITE uniquement.
begin;

alter table public.content_items drop constraint if exists content_items_channel_check;
alter table public.content_items add constraint content_items_channel_check
  check (channel in ('linkedin', 'blog', 'video'));

alter table public.content_items drop constraint if exists content_items_status_check;
alter table public.content_items add constraint content_items_status_check
  check (status in ('brouillon', 'a_valider', 'valide', 'programme', 'publication', 'publie', 'echec', 'archive', 'tourne'));

commit;
