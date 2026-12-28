// Ce que le navigateur sait enregistrer, et traduction des erreurs caméra en français.

// MP4 / H.264 d'abord : seul format accepté par le stockage du studio et lu partout (iPhone,
// LinkedIn). Safari récent sait aussi faire du WebM, d'où l'importance de l'ordre.
const MIME_TYPES = [
  'video/mp4;codecs=avc1.640028,mp4a.40.2',
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

// 4 Mbit/s : environ 31 Mo par minute, soit 1 min 35 sous la limite d'envoi de 50 Mo.
// Le navigateur traite ces valeurs comme un souhait.
export const RECORDER_BITRATES = { videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 128_000 };

export const CAMERA_CONSTRAINTS = {
  audio: true,
  // Dimensions données « capteur » (paysage) : l'iPhone tourne l'image quand il est tenu droit
  video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
};

// '' = laisser le navigateur choisir
export const pickMimeType = () => MIME_TYPES.find((type) => MediaRecorder.isTypeSupported?.(type)) || '';

export function supportProblem() {
  if (!window.isSecureContext) return 'La caméra demande une adresse en https.';
  if (!navigator.mediaDevices?.getUserMedia) return 'Ce navigateur ne donne pas accès à la caméra. Ouvre la page dans Safari.';
  if (typeof MediaRecorder === 'undefined') return 'Ce navigateur ne sait pas enregistrer de vidéo. Mets iOS à jour.';
  return '';
}

export function cameraErrorMessage(err) {
  switch (err?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Accès refusé à la caméra ou au micro. Dans Safari : menu de la page à côté de l’adresse, Réglages du site, puis Autoriser. Dans Chrome : Réglages de l’iPhone, Apps, Chrome.';
    case 'NotFoundError':
      return 'Aucune caméra ou aucun micro trouvé sur cet appareil.';
    case 'NotReadableError':
    case 'AbortError':
      return 'Caméra ou micro déjà utilisé (appel en cours, autre application ?). Ferme l’autre application puis réessaie.';
    default:
      return `La caméra n’a pas démarré (${err?.name || 'erreur inconnue'}).`;
  }
}

export function takeFileName(title, type) {
  const slug = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'video';
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  return `${slug}-${stamp}.${type.includes('mp4') ? 'mp4' : 'webm'}`;
}
