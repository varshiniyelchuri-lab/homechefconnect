import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function DebugOverlay() {
  const { user, loading } = useAuth();

  return (
    <div style={{position: 'fixed', right: 12, bottom: 12, zIndex: 9999, maxWidth: '380px', fontSize: 12}}>
      <div style={{background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '0.5rem 0.75rem', borderRadius: 8}}>
        <div style={{fontWeight: 'bold', marginBottom: 6}}>Debug Panel</div>
        <div style={{marginBottom: 6}}>loading: {String(loading)}</div>
        <div style={{marginBottom: 6}}>user: {user ? JSON.stringify({ uid: user.uid, role: user.role, email: user.email, name: user.name }, null, 0) : 'null'}</div>
        <div style={{marginTop: 6}}>auth provider: Custom DB (Local Storage)</div>
      </div>
    </div>
  );
}
