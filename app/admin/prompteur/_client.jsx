'use client';
import dynamic from 'next/dynamic';
// Adresse directe de l'onglet Prompteur de l'espace admin
const AdminHub = dynamic(() => import('@/src/views/AdminHub'), { ssr: false });
export default function PageClient() {
  return <AdminHub initialTab="prompteur" />;
}
