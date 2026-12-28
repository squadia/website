// Styles partagés de l'onglet Prompteur
export const card = { background: '#FFFFFF', border: '1px solid #D8D1C2', borderRadius: '14px', padding: '1rem' };
export const label = { display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4A534F', marginBottom: '0.4rem' };
// 16px minimum : en dessous, Safari iOS zoome tout seul à la saisie
export const input = { width: '100%', padding: '0.7rem 0.8rem', borderRadius: '8px', border: '1px solid #D8D1C2', background: '#F6F3EC', color: '#1C2B27', fontSize: '16px', fontFamily: 'inherit', lineHeight: 1.5 };
export const button = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', minHeight: '44px', padding: '0.55rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 };
export const primary = { ...button, border: 'none', background: '#1C2B27', color: '#F6F3EC' };
export const ghost = { ...button, border: '1px solid #D8D1C2', background: 'transparent', color: '#4A534F', textDecoration: 'none' };
export const badge = (color) => ({ padding: '0.15rem 0.55rem', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700, color, border: `1px solid ${color}`, whiteSpace: 'nowrap' });
