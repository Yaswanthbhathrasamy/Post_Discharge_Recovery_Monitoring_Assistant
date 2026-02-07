
import React, { useState, useEffect } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';
import { generateInsight } from '../services/groqService';
import { ArrowLeft, Brain, Phone } from 'lucide-react';

export default function PatientDetailView({ patient, onBack }) {
    // Normally we fetch real data here by ID, but we'll use local session data as a "demo patient"
    // If the ID matches a specific mock ID, we show mock data, else use current session data for testing
    const { entries, surgeryType, alerts } = useRecoveryStore();

    const [insight, setInsight] = useState(null);
    const [loadingAI, setLoadingAI] = useState(false);

    // In a real app, this would fetch from backend for `patient.id`. 
    // Here we just use the current user's data to simulate the "Detail View" content if it's the demo session.
    const displayData = {
        entries: entries.slice(-5), // Last 5
        surgeryType: patient.surgeryType || surgeryType,
        phase: patient.phase,
        alerts: alerts || []
    };

    useEffect(() => {
        if (patient) {
            setLoadingAI(true);
            // Simulate AI delay or call API
            generateInsight(displayData).then(res => {
                setInsight(res);
                setLoadingAI(false);
            });
        }
    }, [patient]);

    return (
        <div className="container" style={{ maxWidth: '800px', marginTop: '2rem' }}>
            <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '1rem', color: '#64748b' }}>
                <ArrowLeft size={18} style={{ marginRight: '8px' }} /> Back to Dashboard
            </button>

            <div className="card" style={{ borderLeft: `4px solid ${patient.risk === 'RED' ? 'var(--color-danger)' : 'var(--color-success)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                        <h1>{patient.name}</h1>
                        <p style={{ marginBottom: '0.25rem' }}>{patient.surgeryType} Surgery • {patient.phase === 1 ? 'Acute Phase' : 'Recovery Phase'}</p>
                    </div>
                    <div className={`status-badge ${patient.risk === 'RED' ? 'status-red' : 'status-green'}`}>
                        Risk: {patient.risk}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Vitals Overview */}
                <div className="card">
                    <h3>Recent Vitals</h3>
                    {displayData.entries.length === 0 ? <p>No recent data.</p> : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {displayData.entries.map((e, i) => (
                                <li key={i} style={{ borderBottom: '1px solid #f1f5f9', padding: '0.5rem 0', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                    <span style={{ color: '#94a3b8' }}>{new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    <span><b>P:</b> {e.pain}/10</span>
                                    <span><b>T:</b> {e.temp}°C</span>
                                    <span><b>HR:</b> {e.hr}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* AI Insight */}
                <div className="card" style={{ background: 'linear-gradient(to bottom right, #f0fdfa, #fff)' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-brand)' }}>
                        <Brain size={20} /> AI Analysis
                    </h3>
                    {loadingAI ? <p>Analyzing recovery trends...</p> : (
                        <div>
                            <p style={{ fontSize: '0.95rem', fontStyle: 'italic', marginBottom: '1rem' }}>
                                "{insight?.insight || 'Patient stable. No major deviations detected.'}"
                            </p>

                            {insight?.action && (
                                <div style={{ background: '#e0f2fe', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.85rem', color: '#0369a1' }}>
                                    <strong>Suggestion:</strong> {insight.action}
                                </div>
                            )}
                        </div>
                    )}
                    <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#94a3b8', textAlign: 'right' }}>
                        Powered by Groq LLM
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button className="btn btn-secondary">Add Clinical Note</button>
                <button className="btn btn-primary" style={{ background: '#0ea5e9' }}>
                    <Phone size={18} style={{ marginRight: '8px' }} /> Tele-Consult
                </button>
            </div>
        </div>
    );
}
