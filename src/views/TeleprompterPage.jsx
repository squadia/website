'use client';
import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AdminLogin from '@/src/components/admin/AdminLogin';
import Teleprompter from '@/src/components/prompteur/Teleprompter';
import styles from '@/src/components/prompteur/prompteur.module.css';
import { getAdminToken, setAdminToken } from '@/src/lib/adminSession';
import { getScript, uploadTake } from '@/src/lib/prompteur';

// Page plein écran du prompteur : connexion, chargement du script, puis lecture.
// Si la session Google expire pendant le tournage, la connexion s'affiche PAR-DESSUS :
// le prompteur reste monté et la prise en mémoire n'est pas perdue.

const TeleprompterPage = () => {
  const router = useRouter();
  const id = useSearchParams().get('id');
  const [token, setToken] = useState(getAdminToken);
  const [script, setScript] = useState(null);
  const [error, setError] = useState(id ? '' : 'Aucun script choisi.');

  const expire = () => { setAdminToken(''); setToken(''); };

  useEffect(() => {
    if (!token || !id || script) return undefined;
    let active = true;
    getScript(token, id).then((s) => { if (active) setScript(s); }).catch((err) => {
      if (!active) return;
      if (err.status === 401) expire();
      else setError(err.message);
    });
    return () => { active = false; };
  }, [token, id, script]);

  // La page derrière ne doit pas défiler
  useEffect(() => {
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = previous; };
  }, []);

  const exit = () => router.push('/admin/prompteur/');

  const upload = async (file, onProgress) => {
    try {
      await uploadTake(token, script.id, file, onProgress);
    } catch (err) {
      if (err.status !== 401) throw err;
      expire();
      throw new Error('Session expirée. Reconnecte-toi puis renvoie la vidéo, elle est toujours là.');
    }
  };

  return (
    <div className={styles.screen} data-no-enhance>
      {script && <Teleprompter script={script} onExit={exit} onUpload={upload} />}
      {!script && token && (
        <div className={styles.message}>
          <p role={error ? 'alert' : undefined}>{error || 'Chargement du script…'}</p>
          {error && <button type="button" className={styles.button} onClick={exit}>Retour aux scripts</button>}
        </div>
      )}
      {!token && <div className={styles.login}><AdminLogin onLogin={setToken} /></div>}
    </div>
  );
};

export default TeleprompterPage;
