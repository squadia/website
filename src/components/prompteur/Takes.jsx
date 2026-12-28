'use client';
import React, { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { formatMegabytes } from '@/src/lib/prompteur';
import { ghost, primary } from './adminStyles';

// Les vidéos enregistrées d'un script : la prise actuelle, puis les anciennes repliées

const formatDate = (iso) => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const Take = ({ take, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    await onDelete(take.id); // en cas d'échec, le message s'affiche en haut de la liste
    setBusy(false);
    setConfirming(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {/* #t=0.1 : Safari affiche la première image au lieu d'un cadre vide */}
      <video src={`${take.url}#t=0.1`} controls playsInline preload="metadata" style={{ width: '100%', maxHeight: '420px', borderRadius: '10px', background: '#1C2B27' }} />
      <span style={{ fontSize: '0.8rem', color: '#6B716C' }}>Prise du {formatDate(take.created_at)}, {formatMegabytes(take.bytes)}</span>
      {confirming ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.88rem', flexBasis: '100%' }}>Supprimer cette vidéo du site ? C’est définitif.</span>
          <button type="button" style={{ ...primary, background: '#A63D2F' }} disabled={busy} onClick={remove}>{busy ? 'Suppression…' : 'Supprimer définitivement'}</button>
          <button type="button" style={ghost} disabled={busy} onClick={() => setConfirming(false)}>Garder</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <a style={ghost} href={`${take.url}&download=`}><Download size={16} /> Télécharger</a>
          <button type="button" style={ghost} onClick={() => setConfirming(true)}><Trash2 size={16} /> Supprimer la vidéo</button>
        </div>
      )}
    </div>
  );
};

const Takes = ({ takes, onDelete }) => {
  if (!takes.length) return null;
  const current = takes.find((t) => t.current) || takes[0];
  const older = takes.filter((t) => t !== current);
  return (
    <>
      <Take key={current.id} take={current} onDelete={onDelete} />
      {older.length > 0 && (
        <details>
          <summary style={{ cursor: 'pointer', padding: '0.6rem 0', fontSize: '0.88rem', fontWeight: 600, color: '#4A534F' }}>Anciennes prises ({older.length})</summary>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', paddingTop: '0.4rem' }}>
            {older.map((t) => <Take key={t.id} take={t} onDelete={onDelete} />)}
          </div>
        </details>
      )}
    </>
  );
};

export default Takes;
