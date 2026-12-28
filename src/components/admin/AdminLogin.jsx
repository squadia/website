'use client';
import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ELISA_ADMIN_FUNCTION_URL, GOOGLE_CLIENT_ID, ADMIN_EMAIL } from '@/src/lib/testimonialsConfig';
import { setAdminToken } from '@/src/lib/adminSession';

// Écran de connexion Google commun à toutes les pages admin.
// onLogin(jeton) est appelé une fois le compte vérifié par le serveur.

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

const AdminLogin = ({ onLogin }) => {
  const buttonRef = useRef(null);
  const [loginError, setLoginError] = useState('');
  const [gsiReady, setGsiReady] = useState(false);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => setGsiReady(true);
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (!gsiReady || !window.google || !buttonRef.current) return;
    const handleCredential = async (response) => {
      setLoginError('');
      try {
        const res = await fetch(ELISA_ADMIN_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: response.credential, action: 'dashboard' }),
        });
        if (res.status === 401) throw new Error(`Accès réservé à ${ADMIN_EMAIL}.`);
        if (!res.ok) throw new Error('Connexion impossible, réessaie dans un instant.');
        setAdminToken(response.credential);
        onLogin(response.credential);
      } catch (err) {
        setLoginError(err.message);
      }
    };
    window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleCredential });
    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: 'filled_blue',
      size: 'large',
      text: 'signin_with',
      shape: 'pill',
    });
  }, [gsiReady]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ minHeight: '100vh', background: '#F6F3EC', color: '#1C2B27', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: '#F6F3EC', border: '1px solid #D8D1C2', borderRadius: '16px', padding: '3rem 1.5rem', width: '100%', maxWidth: '380px', textAlign: 'center' }}>
        <ShieldCheck size={28} color="#8A6D3B" style={{ marginBottom: '1rem' }} />
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem' }}>Espace admin</h1>
        <p style={{ color: '#4A534F', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Réservé à {ADMIN_EMAIL}</p>
        <div ref={buttonRef} style={{ display: 'flex', justifyContent: 'center', minHeight: '44px' }} />
        {!gsiReady && <p style={{ color: '#6B716C', fontSize: '0.8rem', marginTop: '1rem' }}>Chargement...</p>}
        {loginError && <p style={{ color: '#A63D2F', fontSize: '0.85rem', marginTop: '1rem' }}>{loginError}</p>}
      </div>
    </div>
  );
};

export default AdminLogin;
