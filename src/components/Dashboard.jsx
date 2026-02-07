
import React, { useState, useEffect } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';
import { differenceInHours } from 'date-fns';
import { Activity, Thermometer, User, PlusCircle, AlertTriangle, CheckCircle, Mic, FileText } from 'lucide-react';
import EntryModal from './EntryModal';
import ProviderSummaryModal from './ProviderSummaryModal'; // To implement

const PHASE_CONFIG = {
    1: { label: 'Acute Phase (0-24h)', color: 'bg-blue-500', focus: 'Pain Management' },
    2: { label: 'Stabilization (24-48h)', color: 'bg-green-500', focus: 'Increasing Activity' },
    3: { label: 'Normalization (48-72h)', color: 'bg-purple-500', focus: 'Return to Normal' }
};

export default function Dashboard() {
    const { surgeryTime, entries, alerts, analyzeTrends } = useRecoveryStore();
    const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
    const [isProviderModalOpen, setIsProviderModalOpen] = useState(false);
    const [phase, setPhase] = useState(1);
    const [voiceActive, setVoiceActive] = useState(false);

    // Recalculate phase periodically
    useEffect(() => {
        const updatePhase = () => {
            const hours = differenceInHours(new Date(), new Date(surgeryTime));
            if (hours < 24) setPhase(1);
            else if (hours < 48) setPhase(2);
            else setPhase(3);
        };
        updatePhase();
        const interval = setInterval(updatePhase, 60000);
        return () => clearInterval(interval);
    }, [surgeryTime]);

    // Voice Summary
    const speakStatus = () => {
        const msg = alerts.length > 0
            ? `You have ${alerts.length} alerts. ${alerts[0].message}`
            : "Your recovery is on track. Keep up the good work.";

        const utterance = new SpeechSynthesisUtterance(msg);
        window.speechSynthesis.speak(utterance);
    };

    const getLatest = (metric) => {
        if (entries.length === 0) return '--';
        return entries[entries.length - 1][metric];
    };

    const getTrendIcon = (metric) => {
        if (entries.length < 2) return <span style={{ color: '#94a3b8' }}>●</span>; // Stable/Unknown
        const cur = entries[entries.length - 1][metric];
        const prev = entries[entries.length - 2][metric];

        if (metric === 'pain') {
            if (cur > prev) return <span style={{ color: 'var(--color-danger)' }}>▲</span>;
            if (cur < prev) return <span style={{ color: 'var(--color-success)' }}>▼</span>;
        } else {
            // High activity/temp is complex context, simplified here
            if (cur > prev) return <span style={{ color: '#64748b' }}>▲</span>;
            if (cur < prev) return <span style={{ color: '#64748b' }}>▼</span>;
        }
        return <span style={{ color: '#94a3b8' }}>●</span>;
    };

    return (
        <div className="container" style={{ paddingBottom: '80px' }}>
            {/* Header */}
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', marginTop: '1rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.25rem' }}>Recovery Monitor</h2>
                    <span className={`status-badge ${alerts.length > 0 ? 'status-yellow' : 'status-green'}`}>
                        {alerts.length > 0 ? 'Attention Needed' : 'On Track'}
                    </span>
                </div>
                <button className="btn btn-secondary" onClick={speakStatus} style={{ width: 'auto', padding: '0.5rem' }} aria-label="Listen to status">
                    <Mic size={20} />
                </button>
            </header>

            {/* Phase Indicator */}
            <div className="card" style={{ background: 'linear-gradient(135deg, var(--color-brand), #0d9488)', color: 'white' }}>
                <h3 style={{ color: 'white', opacity: 0.9 }}>Current Phase: {phase}</h3>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {PHASE_CONFIG[phase].label}
                </div>
                <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 0 }}>Focus: {PHASE_CONFIG[phase].focus}</p>
            </div>

            {/* Alerts */}
            {alerts.length > 0 && (
                <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertTriangle size={20} color="var(--color-warning)" /> Recent Alerts
                    </h3>
                    {alerts.slice(-3).map(alert => (
                        <div key={alert.id} className="card" style={{ borderLeft: `4px solid ${alert.severity === 'RED' ? 'var(--color-danger)' : 'var(--color-warning)'}`, padding: '1rem' }}>
                            <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{alert.type}</div>
                            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>{alert.message}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Pain Level</span>
                        {getTrendIcon('pain')}
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{getLatest('pain')}<span style={{ fontSize: '1rem', color: '#94a3b8' }}>/10</span></div>
                </div>

                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Activity</span>
                        {getTrendIcon('activity')}
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{getLatest('activity')} <span style={{ fontSize: '0.875rem', fontWeight: 400 }}>steps</span></div>
                </div>

                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Temp</span>
                        <Thermometer size={16} color="#ef4444" />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{getLatest('temp')}°C</div>
                </div>

                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Heart Rate</span>
                        <Activity size={16} color="#ef4444" />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{getLatest('hr')} <span style={{ fontSize: '0.875rem', fontWeight: 400 }}>bpm</span></div>
                </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-primary" onClick={() => setIsEntryModalOpen(true)}>
                    <PlusCircle size={20} style={{ marginRight: '8px' }} /> Update Stats
                </button>
                <button className="btn btn-secondary" onClick={() => setIsProviderModalOpen(true)}>
                    <FileText size={20} style={{ marginRight: '8px' }} /> Provider Report
                </button>
            </div>

            {/* Modals */}
            {isEntryModalOpen && <EntryModal onClose={() => setIsEntryModalOpen(false)} />}
            {isProviderModalOpen && <ProviderSummaryModal onClose={() => setIsProviderModalOpen(false)} />}
        </div>
    );
}
