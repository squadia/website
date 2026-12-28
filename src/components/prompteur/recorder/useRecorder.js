import { useCallback, useEffect, useRef, useState } from 'react';
import { CAMERA_CONSTRAINTS, RECORDER_BITRATES, cameraErrorMessage, pickMimeType, supportProblem, takeFileName } from './recorderSupport';

// Caméra + MediaRecorder. status : off → asking → ready → recording → review.
// La prise reste en mémoire (rien n'est écrit sur l'appareil avant « Télécharger »).
export function useRecorder({ title, onStopped }) {
  const [status, setStatus] = useState('off');
  const [error, setError] = useState('');
  const [stream, setStream] = useState(null);
  const [take, setTake] = useState(null); // { file, url, seconds }
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const request = useRef(0); // invalide une demande de caméra dépassée
  const callbacks = useRef({});
  useEffect(() => { callbacks.current = { title, onStopped }; });

  const release = useCallback(() => {
    request.current += 1;
    streamRef.current?.getTracks().forEach((track) => { track.onended = null; track.stop(); });
    streamRef.current = null;
    setStream(null);
  }, []);

  const stop = useCallback(() => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  }, []);

  const enable = useCallback(async () => {
    const problem = supportProblem();
    if (problem) { setError(problem); return; }
    release();
    const ticket = request.current;
    setError('');
    setTake(null);
    setStatus('asking');
    try {
      const media = await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
      if (ticket !== request.current) { media.getTracks().forEach((t) => t.stop()); return; }
      media.getTracks().forEach((track) => {
        // Appel entrant, autorisation retirée… : on sauve ce qui est déjà filmé
        track.onended = () => {
          if (recorderRef.current?.state === 'recording') { stop(); return; }
          release();
          setStatus('off');
          setError('La caméra ou le micro s’est coupé. Réactive la caméra.');
        };
      });
      streamRef.current = media;
      setStream(media);
      setStatus('ready');
    } catch (err) {
      if (ticket !== request.current) return;
      setStatus('off');
      setError(cameraErrorMessage(err));
    }
  }, [release, stop]);

  const disable = useCallback(() => { release(); setStatus('off'); }, [release]);

  // Rend true si l'enregistrement est bien parti
  const start = useCallback(() => {
    if (!streamRef.current) return false;
    setError('');
    const chunks = [];
    let startedAt = 0;
    try {
      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(streamRef.current, { ...(mimeType && { mimeType }), ...RECORDER_BITRATES });
      recorder.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
      recorder.onerror = () => { setError('L’enregistrement s’est interrompu.'); stop(); };
      recorder.onstop = () => {
        recorderRef.current = null;
        // Micro relâché : sinon l'iPhone relit la vidéo avec un son faible
        release();
        const type = (recorder.mimeType || mimeType || 'video/mp4').split(';')[0];
        const file = new File(chunks, takeFileName(callbacks.current.title, type), { type });
        if (file.size) {
          setTake({ file, url: URL.createObjectURL(file), seconds: (performance.now() - startedAt) / 1000 });
          setStatus('review');
        } else {
          setStatus('off');
          setError('La vidéo est vide. Réactive la caméra et recommence.');
        }
        callbacks.current.onStopped();
      };
      // Sans découpage (timeslice) : un seul fichier, finalisé par le navigateur à l'arrêt
      recorder.start();
      startedAt = performance.now();
      recorderRef.current = recorder;
      setStatus('recording');
      return true;
    } catch {
      setError('Ce navigateur a refusé de démarrer l’enregistrement.');
      return false;
    }
  }, [release, stop]);

  // iOS coupe la caméra en arrière-plan : on arrête proprement pour garder la prise
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') stop(); };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [stop]);

  useEffect(() => () => { if (take) URL.revokeObjectURL(take.url); }, [take]);

  useEffect(() => () => {
    if (recorderRef.current) {
      recorderRef.current.onstop = null;
      if (recorderRef.current.state !== 'inactive') recorderRef.current.stop();
    }
    release();
  }, [release]);

  return { status, error, stream, take, enable, disable, start, stop };
}
