'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Pencil, Save, ScrollText, Search, Check, RotateCcw } from 'lucide-react';
import {
  SCRIPT_MAX, SCRIPT_STATUSES, countWords, createScript, deleteTake, formatDuration, listScripts, teleprompterPath, updateScript,
} from '@/src/lib/prompteur';
import StorageGauge from '@/src/components/prompteur/StorageGauge';
import Takes from '@/src/components/prompteur/Takes';
import { badge, card, ghost, input, label, primary } from '@/src/components/prompteur/adminStyles';
import { DEFAULT_SETTINGS } from '@/src/components/prompteur/usePrompterSettings';

// Onglet « Prompteur » de l'espace admin : les scripts vidéo, à écrire puis à lire face caméra.

const FILTERS = [
  { value: 'tous', label: 'Tous' },
  { value: 'brouillon', label: 'Brouillons' },
  { value: 'tourne', label: 'Tournés' },
];

const readingInfo = (body) => {
  const words = countWords(body);
  return `${words} mot${words > 1 ? 's' : ''}, environ ${formatDuration((words / DEFAULT_SETTINGS.wpm) * 60)}`;
};
// Recherche sans tenir compte des accents ni des majuscules
const normalize = (text) => (text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const ScriptForm = ({ script, busy, onSave, onCancel }) => {
  const [title, setTitle] = useState(script?.title || '');
  const [body, setBody] = useState(script?.body || '');
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSave({ title, body }); }}
      style={{ ...card, display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
    >
      <label>
        <span style={label}>Titre</span>
        <input style={input} value={title} maxLength={300} required onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        <span style={label}>Texte à lire</span>
        <textarea style={{ ...input, minHeight: '240px', resize: 'vertical' }} value={body} maxLength={SCRIPT_MAX} onChange={(e) => setBody(e.target.value)} />
      </label>
      <p style={{ fontSize: '0.8rem', color: '#6B716C' }}>{readingInfo(body)}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button type="submit" style={{ ...primary, opacity: busy ? 0.6 : 1 }} disabled={busy}><Save size={16} /> Enregistrer</button>
        <button type="button" style={ghost} onClick={onCancel}>Annuler</button>
      </div>
    </form>
  );
};

const PrompteurAdmin = ({ idToken, onUnauthorized }) => {
  const router = useRouter();
  const [scripts, setScripts] = useState(null);
  const [storageUsed, setStorageUsed] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('tous');
  const [editing, setEditing] = useState(null); // null | 'nouveau' | id
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const fail = useCallback((err) => {
    if (err.status === 401) onUnauthorized();
    else setError(err.message);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = useCallback((data) => { setScripts(data.scripts); setStorageUsed(data.storage_used); }, []);

  const load = useCallback(() => {
    setError('');
    listScripts(idToken).then(apply).catch(fail);
  }, [idToken, apply, fail]);

  useEffect(load, [load]);

  const save = async (id, patch) => {
    setBusy(true); setError('');
    try {
      const saved = id ? await updateScript(idToken, id, patch) : await createScript(idToken, patch);
      setScripts((current) => {
        const previous = current.find((s) => s.id === saved.id);
        return [{ ...previous, ...saved }, ...current.filter((s) => s.id !== saved.id)];
      });
      setEditing(null);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const removeTake = async (takeId) => {
    setError('');
    try {
      apply(await deleteTake(idToken, takeId));
    } catch (err) {
      fail(err);
    }
  };

  const visible = useMemo(() => {
    const q = normalize(search.trim());
    return (scripts || []).filter((s) => (filter === 'tous' || s.status === filter)
      && (!q || normalize(`${s.title} ${s.body}`).includes(q)));
  }, [scripts, search, filter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
        <label style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search size={16} color="#6B716C" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input type="search" aria-label="Rechercher un script" placeholder="Rechercher un script" style={{ ...input, paddingLeft: '2.3rem' }} value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <button type="button" style={primary} disabled={!scripts} onClick={() => setEditing('nouveau')}><Plus size={16} /> Nouveau script</button>
      </div>

      {storageUsed !== null && <StorageGauge used={storageUsed} />}

      <div style={{ display: 'flex', gap: '0.4rem' }}>
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            style={{ ...ghost, padding: '0.4rem 0.8rem', ...(filter === f.value ? { background: '#1C2B27', color: '#F6F3EC' } : null) }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" style={{ ...card, color: '#A63D2F', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', justifyContent: 'space-between' }}>
          {error}
          {!scripts && <button type="button" style={ghost} onClick={load}>Réessayer</button>}
        </div>
      )}
      {editing === 'nouveau' && <ScriptForm busy={busy} onSave={(patch) => save(null, patch)} onCancel={() => setEditing(null)} />}
      {!scripts && !error && <p style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Chargement…</p>}
      {scripts && !visible.length && editing !== 'nouveau' && (
        <p style={{ color: '#6B716C' }}>{scripts.length ? 'Aucun script ne correspond.' : 'Aucun script pour l’instant. Crée le premier.'}</p>
      )}

      {visible.map((s) => (editing === s.id ? (
        <ScriptForm key={s.id} script={s} busy={busy} onSave={(patch) => save(s.id, patch)} onCancel={() => setEditing(null)} />
      ) : (
        <article key={s.id} style={{ ...card, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{s.title}</div>
              <div style={{ fontSize: '0.8rem', color: '#6B716C' }}>{readingInfo(s.body)}</div>
            </div>
            <span style={badge(SCRIPT_STATUSES[s.status]?.color || '#6B716C')}>{SCRIPT_STATUSES[s.status]?.label || s.status}</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" style={{ ...primary, opacity: s.body?.trim() ? 1 : 0.5 }} disabled={!s.body?.trim()} onClick={() => router.push(teleprompterPath(s.id))}>
              <ScrollText size={16} /> Ouvrir en mode prompteur
            </button>
            <button type="button" style={ghost} onClick={() => setEditing(s.id)}><Pencil size={16} /> Modifier</button>
            <button type="button" style={ghost} disabled={busy} onClick={() => save(s.id, { status: s.status === 'tourne' ? 'brouillon' : 'tourne' })}>
              {s.status === 'tourne' ? <><RotateCcw size={16} /> Remettre en brouillon</> : <><Check size={16} /> Marquer tourné</>}
            </button>
          </div>
          <Takes takes={s.takes || []} onDelete={removeTake} />
        </article>
      )))}
    </div>
  );
};

export default PrompteurAdmin;
