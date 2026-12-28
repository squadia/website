'use client';
import React, { useEffect, useState } from 'react';
import { AudioLines, Video, Newspaper, ScrollText } from 'lucide-react';
import ElisaAdmin from '@/src/views/ElisaAdmin';
import TemoignageAdmin from '@/src/views/TemoignageAdmin';
import ContentAdmin from '@/src/views/ContentAdmin';
import PrompteurAdmin from '@/src/views/PrompteurAdmin';
import AdminLogin from '@/src/components/admin/AdminLogin';
import { getAdminToken, setAdminToken } from '@/src/lib/adminSession';

// Espace admin du site : une seule connexion Google (réservée à ADMIN_EMAIL,
// vérifiée côté serveur par chaque fonction), puis un onglet par sujet.
// L'onglet actif est dans l'ancre (#elisa, #temoignages, #contenus, #prompteur) pour les liens des emails.

const TABS = [
  { value: 'elisa', label: 'Elisa', icon: <AudioLines size={16} /> },
  { value: 'temoignages', label: 'Témoignages', icon: <Video size={16} /> },
  { value: 'contenus', label: 'Contenus', icon: <Newspaper size={16} /> },
  { value: 'prompteur', label: 'Prompteur', icon: <ScrollText size={16} /> },
];

const AdminHub = ({ initialTab = 'elisa' }) => {
  const [idToken, setIdToken] = useState(getAdminToken);
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    if (TABS.some((t) => t.value === fromHash)) setTab(fromHash);
  }, []);

  const selectTab = (value) => {
    setTab(value);
    window.history.replaceState(null, '', `#${value}`);
  };

  // Jeton Google expiré (1 h) : retour à l'écran de connexion
  const onUnauthorized = () => { setAdminToken(''); setIdToken(''); };

  if (!idToken) return <AdminLogin onLogin={setIdToken} />;

  return (
    // data-no-enhance : pas d'animations d'apparition du site sur un outil de travail
    <div data-no-enhance style={{ minHeight: '100vh', background: '#F6F3EC', color: '#1C2B27', padding: '100px 16px 80px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.25rem' }}>Espace admin</h1>
        <div role="tablist" style={{ display: 'flex', gap: '0.25rem', borderBottom: '1px solid #D8D1C2', marginBottom: '2rem', overflowX: 'auto', overflowY: 'hidden' }}>
          {TABS.map(({ value, label, icon }) => (
            <button
              key={value}
              role="tab"
              aria-selected={tab === value}
              onClick={() => selectTab(value)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                padding: '0.7rem 1rem', flexShrink: 0, whiteSpace: 'nowrap', border: 'none', background: 'transparent', cursor: 'pointer',
                borderBottom: tab === value ? '2px solid #8A6D3B' : '2px solid transparent',
                color: tab === value ? '#1C2B27' : '#6B716C', fontWeight: 700, fontSize: '0.95rem',
              }}
            >
              {icon} {label}
            </button>
          ))}
        </div>
        {tab === 'elisa' && <ElisaAdmin idToken={idToken} onUnauthorized={onUnauthorized} />}
        {tab === 'temoignages' && <TemoignageAdmin idToken={idToken} onUnauthorized={onUnauthorized} />}
        {tab === 'contenus' && <ContentAdmin idToken={idToken} onUnauthorized={onUnauthorized} />}
        {tab === 'prompteur' && <PrompteurAdmin idToken={idToken} onUnauthorized={onUnauthorized} />}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default AdminHub;
