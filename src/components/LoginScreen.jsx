
import React, { useState } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';
import { Lock, User, ArrowRight } from 'lucide-react';

const CREDENTIALS = {
    'assistant': { pass: 'assist123', name: 'Dr. Assistant', role: 'Assistant Doctor' },
    'chief': { pass: 'chief123', name: 'Dr. Chief', role: 'Chief Physician' }
};

export default function LoginScreen({ onBack }) {
    const setDoctorAuth = useRecoveryStore(state => state.setDoctorAuth);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        const cred = CREDENTIALS[username.toLowerCase()];

        if (cred && cred.pass === password) {
            setDoctorAuth(cred.name, cred.role);
        } else {
            setError('Invalid username or password');
        }
    };

    return (
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
                <div style={{ marginBottom: '1.5rem', color: 'var(--color-brand)' }}>
                    <Lock size={48} />
                </div>
                <h2>Doctor Portal</h2>
                <p>Please log in to access patient records.</p>

                {error && <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.5rem', borderRadius: '0.5rem', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}

                <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Username</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder="e.g. chief"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                style={{ paddingLeft: '2.5rem' }}
                            />
                            <User size={18} style={{ position: 'absolute', top: '12px', left: '12px', color: '#94a3b8' }} />
                        </div>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                style={{ paddingLeft: '2.5rem' }}
                            />
                            <Lock size={18} style={{ position: 'absolute', top: '12px', left: '12px', color: '#94a3b8' }} />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginBottom: '1rem', width: '100%' }}>
                        Secure Login <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                    </button>

                    <button type="button" className="btn btn-secondary" onClick={onBack} style={{ width: '100%' }}>
                        Cancel / Back to Patient View
                    </button>
                </form>
            </div>
        </div>
    );
}
