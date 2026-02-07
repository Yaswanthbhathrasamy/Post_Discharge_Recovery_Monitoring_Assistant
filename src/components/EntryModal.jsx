
import React, { useState } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';

export default function EntryModal({ onClose }) {
    const addEntry = useRecoveryStore(state => state.addEntry);

    const [pain, setPain] = useState(5);
    const [activity, setActivity] = useState('');
    const [temp, setTemp] = useState('');
    const [hr, setHr] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!activity || !temp || !hr) return; // Basic validation

        addEntry({
            pain: Number(pain),
            activity: Number(activity),
            temp: Number(temp),
            hr: Number(hr)
        });

        onClose();
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
            <div className="card" style={{ width: '90%', maxWidth: '400px', margin: 0 }}>
                <h2>Log Recovery Data</h2>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Pain Level (0-10)</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <input
                                type="range" min="0" max="10"
                                value={pain} onChange={e => setPain(e.target.value)}
                                style={{ flex: 1 }}
                            />
                            <span style={{ fontWeight: 'bold', fontSize: '1.25rem', width: '2rem', textAlign: 'center' }}>{pain}</span>
                        </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Activity (Steps)</label>
                        <input type="number" placeholder="e.g. 500" value={activity} onChange={e => setActivity(e.target.value)} required />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Temperature (°C)</label>
                        <input type="number" step="0.1" placeholder="e.g. 36.5" value={temp} onChange={e => setTemp(e.target.value)} required />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Heart Rate (BPM)</label>
                        <input type="number" placeholder="e.g. 72" value={hr} onChange={e => setHr(e.target.value)} required />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save Entry</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
