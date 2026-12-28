import { CONTENT_ADMIN_FUNCTION_URL } from '@/src/lib/contentConfig';

// Prompteur : réglages et appels serveur (fonction content-admin, projet Supabase du SITE).

// Interrupteur du module caméra / enregistrement. À false : le prompteur reste, la vidéo
// disparaît et son code n'est même plus chargé.
export const RECORDING_ENABLED = true;

// Limite de taille du bucket content-assets
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

// Stockage total du projet Supabase du site (formule gratuite : 1 Go)
export const STORAGE_LIMIT_BYTES = 1024 * 1024 * 1024;

export const SCRIPT_MAX = 20000;
export const SCRIPT_STATUSES = {
  brouillon: { label: 'Brouillon', color: '#6B716C' },
  tourne: { label: 'Tourné', color: '#3F7A5E' },
};

export const teleprompterPath = (id) => `/admin/teleprompter/?id=${id}`;
export const countWords = (text) => (text || '').trim().split(/\s+/).filter(Boolean).length;
export const formatDuration = (seconds) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const formatMegabytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`;

async function call(idToken, action, params = {}) {
  let response;
  try {
    response = await fetch(CONTENT_ADMIN_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, action, ...params }),
    });
  } catch {
    throw new Error('Pas de connexion au serveur. Vérifie le réseau puis réessaie.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Erreur inconnue');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const listScripts = (token) => call(token, 'scripts_list');
export const deleteTake = (token, assetId) => call(token, 'take_delete', { assetId });
export const getScript = (token, id) => call(token, 'script_get', { id }).then((d) => d.script);
export const createScript = (token, script) => call(token, 'script_create', { script }).then((d) => d.script);
export const updateScript = (token, id, patch) => call(token, 'script_update', { id, patch }).then((d) => d.script);

// XMLHttpRequest plutôt que fetch : seul moyen d'avoir la progression de l'envoi sur Safari
function putFile(url, blob, contentType, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', contentType);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300
      ? resolve()
      : reject(new Error(`L’envoi de la vidéo a échoué (code ${xhr.status}).`)));
    xhr.onerror = () => reject(new Error('Envoi coupé. Vérifie le réseau puis réessaie.'));
    xhr.send(blob);
  });
}

// Range la prise dans le studio de contenu (content_assets), puis marque le script « Tourné »
export async function uploadTake(token, scriptId, file, onProgress) {
  // Le bucket compare le type exact : on retire « ;codecs=… »
  const contentType = file.type.split(';')[0];
  const up = await call(token, 'upload_url', { id: scriptId, filename: file.name, contentType });
  await putFile(up.signed_url, file, contentType, onProgress);
  await call(token, 'register_asset', { assetId: up.asset_id });
  return updateScript(token, scriptId, { status: 'tourne' });
}
