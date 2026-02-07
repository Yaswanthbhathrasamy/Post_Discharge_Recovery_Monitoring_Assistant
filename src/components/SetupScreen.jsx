
import React, { useState } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

export default function SetupScreen() {
    const setSurgeryTime = useRecoveryStore(state => state.setSurgeryTime);
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');

    const handleStart = () => {
        if (!date || !time) return;
        const dateObj = new Date(`${date}T${time}`);
        setSurgeryTime(dateObj.toISOString());
    };

    return (
        <div className="container" style={{ display: 'flex', flexDirection: 'column', height: '100vh', justifyContent: 'center' }}>
            <div className="card" style={{ textAlign: 'center' }}>
                <div style={{ marginBottom: '1.5rem', color: 'var(--color-brand)' }}>
                    <Calendar size={48} />
                </div>
                <h1>Welcome to Recovery</h1>
                <p>Let's personalize your recovery plan. When was your surgery or discharge?</p>

                <div style={{ textAlign: 'left', marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Date</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            style={{ paddingLeft: '2.5rem' }}
                        />
                        <Calendar size={18} style={{ position: 'absolute', top: '12px', left: '12px', color: '#94a3b8' }} />
                    </div>
                </div>

                <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Time</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="time"
                            value={time}
                            onChange={e => setTime(e.target.value)}
                            style={{ paddingLeft: '2.5rem' }}
                        />
                        <Clock size={18} style={{ position: 'absolute', top: '12px', left: '12px', color: '#94a3b8' }} />
                    </div>
                </div>

                <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Surgery Type</label>
                    <select
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #cbd5e1' }}
                        value={useRecoveryStore(state => state.surgeryType)}
                        onChange={e => useRecoveryStore.getState().setSurgeryType(e.target.value)}
                    >
                        <option value="General">General Surgery</option>
                        <option value="Orthopedic">Orthopedic (Joint/Bone)</option>
                        <option value="Cardiac">Cardiac</option>
                        <option value="Abdominal">Abdominal</option>
                    </select>
                </div>

                <button className="btn btn-primary" onClick={handleStart}>
                    Start Monitoring <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                </button>
            </div>
        </div>
    );
}
