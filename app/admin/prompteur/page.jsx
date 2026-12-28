import PageClient from './_client';
import { buildMetadata } from '@/src/lib/metadata';

export const metadata = buildMetadata({
  title: 'Prompteur : espace admin Squadia',
  description: 'Page privée : scripts vidéo et prompteur.',
  path: '/admin/prompteur',
  noindex: true,
});

export default function Page() {
  return <PageClient />;
}
