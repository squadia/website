'use client';
import React, { useRef, useState } from 'react';
import { CloudUpload, Download, Play, RotateCcw, Share, X } from 'lucide-react';
import { MAX_UPLOAD_BYTES, formatDuration, formatMegabytes } from '@/src/lib/prompteur';
import styles from '../prompteur.module.css';

const canShare = (file) => {
  try { return !!navigator.canShare?.({ files: [file] }); } catch { return false; }
};

// Pourquoi l'envoi au serveur est impossible, ou '' s'il est possible
const uploadProblem = (file) => {
  if (file.type !== 'video/mp4') return 'Enregistrement sur le site impossible : il n’accepte que le MP4. Télécharge la vidéo.';
  if (file.size > MAX_UPLOAD_BYTES) return `Enregistrement sur le site impossible : ${formatMegabytes(file.size)}, la limite est de 50 Mo. Télécharge la vidéo.`;
  return '';
};

// Fin de prise : prévisualiser, télécharger, envoyer, ou recommencer
const TakeReview = ({ take, onRetake, onClose, onUpload }) => {
  const { file, url, seconds } = take;
  const videoRef = useRef(null);
  const [progress, setProgress] = useState(null); // null | 0 à 1
  const [sent, setSent] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(null); // action en attente de confirmation
  const [error, setError] = useState('');
  const [playError, setPlayError] = useState(false);
  const problem = uploadProblem(file);
  const uploading = progress !== null;

  const share = async () => {
    try {
      await navigator.share({ files: [file] });
      setSaved(true);
    } catch (err) {
      if (err.name !== 'AbortError') setError('Le partage a échoué. Utilise « Télécharger ».');
    }
  };

  const upload = async () => {
    setError('');
    setProgress(0);
    try {
      await onUpload(file, setProgress);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setProgress(null);
    }
  };

  // Une prise ni enregistrée ni envoyée ne se jette pas en un seul toucher
  const leave = (action) => () => {
    if (saved || sent) action();
    else setConfirming(() => action);
  };

  return (
    <div className={styles.review} role="dialog" aria-label="Fin de prise">
      <video ref={videoRef} src={url} controls playsInline preload="auto" onError={() => setPlayError(true)} />
      <p className={styles.hint}>{formatDuration(seconds)} · {formatMegabytes(file.size)} · {file.type === 'video/mp4' ? 'MP4' : 'WebM'}</p>
      {playError && <p className={styles.error}>Aperçu impossible ici. Télécharge la vidéo pour la vérifier.</p>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {problem && <p className={styles.hint}>{problem}</p>}
      {sent && <p role="status" className={styles.success}>Vidéo enregistrée sur le site. Tu la retrouves dans l’onglet Prompteur, sous ce script.</p>}

      {confirming ? (
        <>
          <p>Cette prise n’est ni téléchargée ni enregistrée sur le site. La supprimer ?</p>
          <div className={styles.actions}>
            <button type="button" className={`${styles.button} ${styles.record}`} onClick={() => confirming()}>Supprimer la prise</button>
            <button type="button" className={styles.button} onClick={() => setConfirming(null)}>Garder</button>
          </div>
        </>
      ) : (
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={() => videoRef.current?.play().catch(() => setPlayError(true))}><Play size={18} /> Prévisualiser</button>
          <a className={styles.button} href={url} download={file.name} onClick={() => setSaved(true)}><Download size={18} /> Télécharger</a>
          {canShare(file) && <button type="button" className={styles.button} onClick={share}><Share size={18} /> Partager / Photos</button>}
          {!problem && (
            <button type="button" className={styles.button} disabled={uploading || sent} onClick={upload}>
              <CloudUpload size={18} /> {uploading ? `Envoi ${Math.round(progress * 100)} %` : sent ? 'Enregistrée' : 'Enregistrer sur le site'}
            </button>
          )}
          <button type="button" className={styles.button} disabled={uploading} onClick={leave(onRetake)}><RotateCcw size={18} /> Refaire</button>
          <button type="button" className={styles.button} disabled={uploading} onClick={leave(onClose)}><X size={18} /> Fermer</button>
        </div>
      )}
    </div>
  );
};

export default TakeReview;
