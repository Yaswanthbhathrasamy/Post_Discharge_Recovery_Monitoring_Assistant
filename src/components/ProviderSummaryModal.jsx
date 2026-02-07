
import React, { useMemo } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';
import { differenceInHours } from 'date-fns';
import { Check, Copy } from 'lucide-react';

export default function ProviderSummaryModal({ onClose }) {
    const { entries, alerts, surgeryTime } = useRecoveryStore();

    const report = useMemo(() => {
        if (entries.length === 0) return "No data available yet.";

        const hoursPostOp = differenceInHours(new Date(), new Date(surgeryTime));
        const lastEntry = entries[entries.length - 1];

        // Calculate trends (simple last vs avg)
        const avgPain = entries.reduce((acc, e) => acc + Number(e.pain), 0) / entries.length;

        let summary = `POST-OP RECOVERY REPORT\n`;
        summary += `Time: ${hoursPostOp}h post-surgery\n`;
        summary += `Current Status: ${alerts.length > 0 ? 'NEEDS REVIEW' : 'STABLE'}\n\n`;

        summary += `VITALS (Latest):\n`;
        summary += `- Pain: ${lastEntry.pain}/10 (Avg: ${avgPain.toFixed(1)})\n`;
        summary += `- Temp: ${lastEntry.temp}°C\n`;
        summary += `- HR: ${lastEntry.hr} bpm\n`;
        summary += `- Activity: ${lastEntry.activity} steps\n\n`;

        if (alerts.length > 0) {
            summary += `ACTIVE ALERTS:\n`;
            alerts.forEach(a => {
                summary += `[${a.severity}] ${a.message} (${new Date(a.timestamp).toLocaleTimeString()})\n`;
            });
        } else {
            summary += `No active clinical alerts.\n`;
        }

        return summary;
    }, [entries, alerts, surgeryTime]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(report);
        // Visual feedback handled by user logic usually, simplified here
        onClose();
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
            <div className="card" style={{ width: '90%', maxWidth: '500px', margin: 0 }}>
                <h2>Provider Summary</h2>
                <textarea
                    readOnly
                    value={report}
                    style={{ width: '100%', height: '200px', padding: '1rem', fontFamily: 'monospace', marginBottom: '1rem', borderRadius: '0.5rem', border: '1px solid #cbd5e1' }}
                />

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                    <button className="btn btn-primary" onClick={copyToClipboard}>
                        <Copy size={16} style={{ marginRight: '8px' }} /> Copy Report
                    </button>
                </div>
            </div>
        </div>
    );
}
