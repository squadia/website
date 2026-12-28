'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Circle, Square } from 'lucide-react';
import { formatDuration } from '@/src/lib/prompteur';
import TakeReview from './TakeReview';
import { useRecorder } from './useRecorder';
import styles from '../prompteur.module.css';

// Module d'enregistrement : caméra en fond, boutons Démarrer / Arrêter, écran de fin de prise.
// Le prompteur ne connaît que ses props : prepareTake() (compte à rebours, promesse → booléen),
// cancelTake(), onCameraChange(allumée), onTakeStarted(), onTakeStopped(), onUpload(fichier, progression).

const RecorderLayer = ({ title, expectedSeconds, prepareTake, cancelTake, onCameraChange, onTakeStarted, onTakeStopped, onUpload }) => {
  const recorder = useRecorder({ title, expectedSeconds, onStopped: onTakeStopped });
  const { status, error, stream, take } = recorder;
  const videoRef = useRef(null);
  const [preparing, setPreparing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [size, setSize] = useState(null);

  useEffect(() => {
    if (!stream || !videoRef.current) return;
    videoRef.current.srcObject = stream;
    videoRef.current.play().catch(() => {});
  }, [stream]);

  useEffect(() => { onCameraChange(!!stream); }, [stream, onCameraChange]);

  useEffect(() => {
    if (status !== 'recording') return undefined;
    const startedAt = performance.now();
    const timer = setInterval(() => setSeconds((performance.now() - startedAt) / 1000), 500);
    return () => clearInterval(timer);
  }, [status]);

  const startTake = async () => {
    setPreparing(true);
    setSeconds(0);
    const ready = await prepareTake();
    setPreparing(false);
    if (ready && recorder.start()) onTakeStarted();
  };

  const readSize = (e) => setSize({ width: e.currentTarget.videoWidth, height: e.currentTarget.videoHeight });

  return (
    <>
      {stream && (
        <video ref={videoRef} className={styles.camera} autoPlay muted playsInline onLoadedMetadata={readSize} onResize={readSize} />
      )}

      {error && <p role="alert" className={styles.error}>{error}</p>}

      <div className={styles.row}>
        {(status === 'off' || status === 'asking') && (
          <button type="button" className={styles.button} disabled={status === 'asking'} onClick={recorder.enable}>
            <Camera size={18} /> {status === 'asking' ? 'Autorise la caméra…' : 'Activer la caméra'}
          </button>
        )}
        {status === 'ready' && preparing && (
          <button type="button" className={`${styles.button} ${styles.wide}`} onClick={cancelTake}>Annuler le départ</button>
        )}
        {status === 'ready' && !preparing && (
          <>
            <button type="button" className={`${styles.button} ${styles.record}`} onClick={startTake}><Circle size={16} fill="currentColor" /> Enregistrer</button>
            <button type="button" className={styles.icon} aria-label="Couper la caméra" onClick={recorder.disable}><CameraOff size={20} /></button>
            {size && <span className={styles.hint}>{size.width} × {size.height}</span>}
          </>
        )}
        {status === 'recording' && (
          <button type="button" className={`${styles.button} ${styles.record} ${styles.wide}`} onClick={recorder.stop}>
            <Square size={20} fill="currentColor" /> Arrêter l’enregistrement · {formatDuration(seconds)}
          </button>
        )}
      </div>

      {status === 'review' && take && <TakeReview key={take.url} take={take} onRetake={recorder.enable} onClose={recorder.disable} onUpload={onUpload} />}
    </>
  );
};

export default RecorderLayer;
