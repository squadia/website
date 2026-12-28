// Jeton Google de l'admin, gardé en mémoire (jamais dans le stockage du navigateur).
// Il survit au passage d'une page admin à l'autre, pas à un rechargement complet.
let adminToken = '';

export const getAdminToken = () => adminToken;
export const setAdminToken = (token) => { adminToken = token; };
