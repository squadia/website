import React from 'react';
import { STORAGE_LIMIT_BYTES, formatMegabytes } from '@/src/lib/prompteur';

// Place occupée dans le stockage du site (vidéos et visuels LinkedIn confondus)
const StorageGauge = ({ used }) => {
  const ratio = Math.min(1, used / STORAGE_LIMIT_BYTES);
  const full = ratio >= 0.85;
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.3rem', fontSize: '0.8rem', color: full ? '#A63D2F' : '#4A534F', marginBottom: '0.3rem' }}>
        <span>{formatMegabytes(used)} utilisés sur 1 Go</span>
        {full && <strong>Presque plein : supprime des vidéos.</strong>}
      </div>
      <div role="progressbar" aria-label="Stockage utilisé" aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100} style={{ height: '6px', borderRadius: '6px', background: '#D8D1C2', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.max(1, ratio * 100)}%`, background: full ? '#A63D2F' : '#3F7A5E' }} />
      </div>
    </div>
  );
};

export default StorageGauge;
