'use client';
import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { RECORDING_ENABLED, countWords, formatDuration } from '@/src/lib/prompteur';
import { useCountdown } from './useCountdown';
import { usePrompterScroll } from './usePrompterScroll';
import { usePrompterSettings } from './usePrompterSettings';
import { useWakeLock } from './useWakeLock';
import styles from './prompteur.module.css';

// Seul lien avec la caméra. RECORDING_ENABLED à false (src/lib/prompteur.js) et tout disparaît.
const RecorderLayer = RECORDING_ENABLED ? dynamic(() => import('./recorder/RecorderLayer'), { ssr: false }) : null;

const Teleprompter = ({ script, onExit, onUpload }) => {
  const [settings, updateSettings] = usePrompterSettings();
  const [showSettings, setShowSettings] = useState(false);
  const [recording, setRecording] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const words = countWords(script.body);
  const { bandRef, textRef, playing, play, pause, reset: rewind, atStart, dragHandlers } = usePrompterScroll({ words, wpm: settings.wpm });
  const countdown = useCountdown();
  const counting = countdown.value > 0;
  // Caméra allumée : un seul bouton de départ, « Enregistrer ». Sinon on croit filmer en lançant le texte seul.
  const showNavigation = !recording && !(cameraOn && counting);
  const showPlay = !cameraOn || recording;
  const mounted = useRef(true);
  useWakeLock();

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const playPause = async () => {
    if (counting) { countdown.cancel(); return; }
    if (playing) { pause(); return; }
    // Reprise en cours de texte : pas de compte à rebours
    if (settings.countdown && atStart() && !(await countdown.run())) return;
    if (mounted.current) play();
  };

  const reset = () => { countdown.cancel(); rewind(); };

  // Appelés par le module d'enregistrement : même départ pour la vidéo et le texte
  const prepareTake = () => {
    setShowSettings(false);
    rewind();
    return settings.countdown ? countdown.run() : Promise.resolve(true);
  };
  const onTakeStarted = () => { setRecording(true); play(); };
  const onTakeStopped = () => { setRecording(false); pause(); };

  return (
    <>
      <div className={styles.band} ref={bandRef} {...dragHandlers}>
        <div className={styles.mirror} style={settings.mirror ? { transform: 'scaleX(-1)' } : undefined}>
          <div className={styles.text} ref={textRef} style={{ fontSize: `${settings.fontSize}px` }}>{script.body}</div>
        </div>
      </div>

      {counting && <div className={styles.countdown} aria-live="assertive">{countdown.value}</div>}
      <div className={styles.rotate}>Tourne le téléphone à la verticale.</div>

      <div className={styles.bottom}>
        {showSettings && !recording && (
          <div className={styles.panel}>
            <label className={styles.setting}>
              <span>Taille <b>{settings.fontSize} px</b></span>
              <input type="range" min="18" max="60" value={settings.fontSize} onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })} />
            </label>
            <label className={styles.setting}>
              <span>Vitesse <b>{settings.wpm} mots/min ({formatDuration((words / settings.wpm) * 60)})</b></span>
              <input type="range" min="60" max="240" step="5" value={settings.wpm} onChange={(e) => updateSettings({ wpm: Number(e.target.value) })} />
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={settings.mirror} onChange={(e) => updateSettings({ mirror: e.target.checked })} /> Texte en miroir
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={settings.countdown} onChange={(e) => updateSettings({ countdown: e.target.checked })} /> Compte à rebours 3-2-1
            </label>
          </div>
        )}

        <div className={styles.row}>
          {showNavigation && <button type="button" className={styles.icon} aria-label="Retour aux scripts" onClick={onExit}><ArrowLeft size={20} /></button>}
          {showNavigation && <button type="button" className={styles.icon} aria-label="Revenir au début" onClick={reset}><RotateCcw size={20} /></button>}
          {showPlay && (
            <button
              type="button"
              className={recording ? styles.button : `${styles.icon} ${styles.play}`}
              aria-label={counting ? 'Annuler' : playing ? 'Pause' : 'Lecture'}
              onClick={playPause}
            >
              {playing || counting ? <Pause size={recording ? 18 : 24} /> : <Play size={recording ? 18 : 24} />}
              {recording && (playing ? 'Figer le texte' : 'Reprendre le texte')}
            </button>
          )}
          {showNavigation && <button type="button" className={styles.icon} aria-label="Réglages" aria-expanded={showSettings} onClick={() => setShowSettings((v) => !v)}><SlidersHorizontal size={20} /></button>}
        </div>

        {RecorderLayer && (
          <RecorderLayer
            title={script.title}
            expectedSeconds={(words / settings.wpm) * 60}
            prepareTake={prepareTake}
            cancelTake={countdown.cancel}
            onCameraChange={setCameraOn}
            onTakeStarted={onTakeStarted}
            onTakeStopped={onTakeStopped}
            onUpload={onUpload}
          />
        )}
      </div>
    </>
  );
};

export default Teleprompter;
