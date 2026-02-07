
import React, { useState } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';
import { User, Activity, AlertTriangle, ArrowRight, Video } from 'lucide-react';
import PatientDetailView from './PatientDetailView'; // To create next

export default function DoctorDashboard() {
    const mockPatients = useRecoveryStore(state => state.mockPatients);
    console.log("DoctorDashboard Rendered. Patient 0:", JSON.stringify(mockPatients[0]));
    const [selectedPatient, setSelectedPatient] = useState(null);

    if (selectedPatient) {
        return <PatientDetailView patient={selectedPatient} onBack={() => setSelectedPatient(null)} />;
    }

    return (
        <div className="container" style={{ maxWidth: '800px', marginTop: '2rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Doctor Portal</h2>
                    <p>Active Post-Surgical Recovery Monitoring</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="status-badge status-green">Online</div>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {mockPatients.map(patient => (
                    <div key={patient.id} className="card" onClick={() => setSelectedPatient(patient)} style={{ cursor: 'pointer', borderLeft: `4px solid ${patient.risk === 'RED' ? 'var(--color-danger)' : patient.risk === 'YELLOW' ? 'var(--color-warning)' : 'var(--color-success)'}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{patient.name}</h3>
                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{patient.surgeryType} • Phase {patient.phase}</span>
                            </div>
                            <User size={20} color="#94a3b8" />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{ flex: 1, background: '#f8fafc', padding: '0.5rem', borderRadius: '0.5rem' }}>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Risk Level</div>
                                <div style={{ fontWeight: 600, color: patient.risk === 'RED' ? 'var(--color-danger)' : 'inherit' }}>{patient.risk}</div>
                            </div>
                            <div style={{ flex: 1, background: '#f8fafc', padding: '0.5rem', borderRadius: '0.5rem' }}>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Last Update</div>
                                <div style={{ fontWeight: 600 }}>{patient.lastUpdate}</div>
                            </div>
                        </div>

                        <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'space-between' }}>
                            View Details <ArrowRight size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
