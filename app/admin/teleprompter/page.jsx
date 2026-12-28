import PageClient from './_client';
import { buildMetadata } from '@/src/lib/metadata';

// Le site est un export statique : pas de route [id] possible pour des scripts créés après la
// construction. L'identifiant est donc dans ?id=. vercel.json redirige /admin/teleprompter/<id> ici.
export const metadata = buildMetadata({
  title: 'Mode prompteur : espace admin Squadia',
  description: 'Page privée : lecture du script face caméra.',
  path: '/admin/teleprompter',
  noindex: true,
});

export default function Page() {
  return <PageClient />;
}
