
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { differenceInHours } from 'date-fns';
import { SURGERY_TYPES } from '../services/RecoveryEngine';

// Constants
const PHASE_1_END = 24;
const PHASE_2_END = 48;

// Initial State
const initialState = {
    // Common
    userRole: 'patient', // 'patient' or 'doctor'
    doctorName: null,
    doctorTitle: null,

    // Patient Side
    surgeryType: 'General', // Default
    surgeryTime: null,
    entries: [],
    baseline: null,
    alerts: [],
    lastAlertTime: null,

    // Doctor Side (Mock Data)
    mockPatients: [
        {
            id: 'P-101',
            name: 'John Doe',
            surgeryType: 'Orthopedic',
            surgeryTime: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
            risk: 'GREEN',
            phase: 2,
            lastUpdate: 'Just now',
            baseline: { pain: 2, activity: 50, temp: 36.5, hr: 70 },
            entries: [
                { timestamp: new Date(Date.now() - 15 * 60000).toISOString(), pain: 3, activity: 20, temp: 36.6, hr: 72 },
                { timestamp: new Date(Date.now() - 30 * 60000).toISOString(), pain: 2, activity: 40, temp: 36.5, hr: 70 }
            ]
        },
        {
            id: 'P-102',
            name: 'Jane Smith',
            surgeryType: 'Cardiac',
            surgeryTime: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
            risk: 'RED',
            phase: 1,
            lastUpdate: '10m ago',
            baseline: { pain: 1, activity: 10, temp: 36.8, hr: 80 },
            entries: [
                { timestamp: new Date(Date.now() - 10 * 60000).toISOString(), pain: 8, activity: 5, temp: 38.5, hr: 110 },
                { timestamp: new Date(Date.now() - 40 * 60000).toISOString(), pain: 7, activity: 5, temp: 38.2, hr: 105 }
            ]
        },
        {
            id: 'P-103',
            name: 'Robert Brown',
            surgeryType: 'General',
            surgeryTime: new Date(Date.now() - 60 * 3600 * 1000).toISOString(),
            risk: 'YELLOW',
            phase: 3,
            lastUpdate: '5h ago',
            baseline: { pain: 3, activity: 80, temp: 36.6, hr: 75 },
            entries: []
        },
    ]
};

export const useRecoveryStore = create(
    persist(
        (set, get) => ({
            ...initialState,

            // -- Actions --
            setRole: (role) => set({ userRole: role }),

            setDoctorAuth: (name, title) => set({
                userRole: 'doctor',
                doctorName: name,
                doctorTitle: title
            }),

            logoutDoctor: () => set({
                userRole: 'patient',
                doctorName: null,
                doctorTitle: null
            }),

            setSurgeryType: (type) => set({ surgeryType: type }),
            setSurgeryTime: (time) => set({ surgeryTime: time }),

            addEntry: (entry) => {
                const state = get();
                const newEntries = [...state.entries, { ...entry, timestamp: new Date().toISOString() }];
                // Sort
                newEntries.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

                // Simplified Baseline Logic (same as before but using the updated engine naturally)
                // ... (baseline calc omitted for brevity, keeping existing logic or assuming engine handles it)

                // For MVP, we just update internal state. In real app, we'd send API call.
                set({ entries: newEntries });

                // Trigger Analysis
                get().analyzeTrends();
            },

            analyzeTrends: () => {
                // Re-implementing simplified analysis calling the Engine helper would be ideal, 
                // but for now keeping the store self-contained or relying on component to call Engine
                // We will move Logic to the Engine fully to avoid duplication
            },

            // Doctor Actions
            updatePatientRisk: (id, risk) => set((state) => ({
                mockPatients: state.mockPatients.map(p => p.id === id ? { ...p, risk } : p)
            })),

            // Background Pipeline Actions
            addMockEntry: (id, entry) => set((state) => {
                const updatedPatients = state.mockPatients.map(p => {
                    if (p.id !== id) return p;
                    console.log(`[Store] Updating patient ${id}. Setting lastUpdate to 'Just now'.`);
                    const newEntries = [...(p.entries || []), { ...entry, timestamp: new Date().toISOString() }]
                        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
                        .slice(-20); // Keep last 20
                    return { ...p, entries: newEntries, lastUpdate: 'Just now' };
                });
                return { mockPatients: updatedPatients };
            }),

            updateMockRisk: (id, risk, insight) => set((state) => ({
                mockPatients: state.mockPatients.map(p => p.id === id ? { ...p, risk, aiInsight: insight } : p)
            })),

            reset: () => set(initialState)
        }),
        {
            name: 'recovery-storage',
            getStorage: () => localStorage,
        }
    )
);
