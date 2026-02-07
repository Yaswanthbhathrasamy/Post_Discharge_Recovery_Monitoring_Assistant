import { useEffect, useRef } from 'react';
import { useRecoveryStore } from '../store/recoveryStore';
import { generateInsight } from './groqService';

const INTERVAL_MS = 15000; // Check every 15 seconds

export default function BackgroundPipeline() {
    const { mockPatients, addMockEntry, updateMockRisk } = useRecoveryStore();
    const intervalRef = useRef(null);

    useEffect(() => {
        // Start the "Server" simulation
        console.log("Background Pipeline: Started");

        intervalRef.current = setInterval(async () => {
            // 1. Select a random patient to "update"
            const patientIndex = Math.floor(Math.random() * mockPatients.length);
            const patient = mockPatients[patientIndex];

            console.log(`Background Pipeline: Simulating/Analyzing data for ${patient.name}...`);

            // 2. Simulate new vitals based on their baseline/phase
            // Random small fluctuation
            const variance = () => (Math.random() - 0.5) * 2; // -1 to 1

            const lastEntry = patient.entries[patient.entries.length - 1] || patient.baseline;

            const newEntry = {
                pain: Math.min(10, Math.max(0, Math.round(lastEntry.pain + variance()))),
                activity: Math.max(0, Math.round(lastEntry.activity + (variance() * 5))),
                temp: Number((lastEntry.temp + (variance() * 0.1)).toFixed(1)),
                hr: Math.round(lastEntry.hr + variance() * 2)
            };

            // 3. Commit new data to store (DB)
            addMockEntry(patient.id, newEntry);

            // 4. Trigger AI Analysis
            // We only analyze if there's a significant change or periodically.
            // For demo, we analyze every time we generate data.
            const displayData = {
                entries: [...patient.entries.slice(-4), newEntry],
                surgeryType: patient.surgeryType,
                phase: patient.phase,
                baseline: patient.baseline,
                alerts: []
            };

            try {
                // Call Groq
                const analysis = await generateInsight(displayData);

                // Update Risk in Store
                updateMockRisk(patient.id, analysis.riskLevel, analysis.insight);
                console.log(`Background Pipeline: Updated ${patient.name} -> Risk: ${analysis.riskLevel}`);

            } catch (err) {
                console.error("Background Pipeline: AI Failed", err);
            }

        }, INTERVAL_MS);

        return () => clearInterval(intervalRef.current);
    }, [mockPatients, addMockEntry, updateMockRisk]);

    return null; // Headless component
}
