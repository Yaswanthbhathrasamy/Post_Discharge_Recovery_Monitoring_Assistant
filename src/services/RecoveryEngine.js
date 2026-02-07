
import { differenceInHours } from 'date-fns';

// --- Constants ---
export const PHASE_DEFINITIONS = {
    1: { start: 0, end: 24, label: 'Acute Phase', focus: 'Pain & Vitals Stability' },
    2: { start: 24, end: 48, label: 'Mobilization', focus: 'Activity Increase' },
    3: { start: 48, end: 72, label: 'Discharge Prep', focus: 'Normalization' },
};

// Surgery Type Config
// modifiers: multiplier for allowable deviation before alerting
// e.g., Orthopedic -> higher pain tolerance (1.2x), lower activity expectation (0.8x)
export const SURGERY_TYPES = {
    'General': { label: 'General Surgery', painMod: 1.0, activityMod: 1.0 },
    'Orthopedic': { label: 'Orthopedic (Joint/Bone)', painMod: 1.3, activityMod: 0.7 }, // Expect more pain, less movement
    'Cardiac': { label: 'Cardiac', painMod: 1.0, activityMod: 0.5 }, // Very careful with HR, low activity
    'Abdominal': { label: 'Abdominal', painMod: 1.1, activityMod: 0.8 },
};

const BASE_WEIGHTS = {
    PAIN: 3.0,
    ACTIVITY: 1.5,
    TEMP: 5.0,
    HR: 2.0
};

const BASELINE_WINDOW = { start: 12, end: 24 };

// --- Helper Functions ---

export const getPhase = (surgeryTime) => {
    if (!surgeryTime) return 1;
    const hours = differenceInHours(new Date(), new Date(surgeryTime));
    if (hours < 24) return 1;
    if (hours < 48) return 2;
    return 3;
};

export const calculateBaseline = (entries, surgeryTime) => {
    if (!surgeryTime || entries.length === 0) return null;

    const baselineEntries = entries.filter(entry => {
        const hours = differenceInHours(new Date(entry.timestamp), new Date(surgeryTime));
        return hours >= BASELINE_WINDOW.start && hours <= BASELINE_WINDOW.end;
    });

    if (baselineEntries.length === 0) return null;

    const sum = baselineEntries.reduce((acc, entry) => ({
        pain: acc.pain + Number(entry.pain),
        activity: acc.activity + Number(entry.activity),
        temp: acc.temp + Number(entry.temp),
        hr: acc.hr + Number(entry.hr)
    }), { pain: 0, activity: 0, temp: 0, hr: 0 });

    return {
        pain: sum.pain / baselineEntries.length,
        activity: sum.activity / baselineEntries.length,
        temp: sum.temp / baselineEntries.length,
        hr: sum.hr / baselineEntries.length
    };
};

export const analyzeRisk = (currentEntry, baseline, phase, surgeryTypeKey = 'General') => {
    if (!baseline) return { score: 0, alerts: [], severity: 'GREEN', breakdown: [] };

    const surgeryConfig = SURGERY_TYPES[surgeryTypeKey] || SURGERY_TYPES['General'];
    let score = 0;
    let breakdown = [];
    let alerts = [];

    // 1. Pain Deviation
    const painDiff = currentEntry.pain - baseline.pain;
    // Apply modifier: If Ortho (1.3), we divide diff by 1.3 to lower impact of high pain
    // Logic: adjustedDiff = actualDiff / modifier. 
    const adjustedPainDiff = painDiff > 0 ? painDiff / surgeryConfig.painMod : painDiff;

    if (adjustedPainDiff > 0) {
        const phaseMultiplier = phase === 3 ? 1.5 : 1.0;
        const impact = adjustedPainDiff * BASE_WEIGHTS.PAIN * phaseMultiplier;
        score += impact;

        if (adjustedPainDiff >= 2) {
            breakdown.push(`Pain elevated (${painDiff.toFixed(1)} pts > baseline)`);
        }
    }

    // 2. Activity Deviation
    // If activity is lower than baseline
    const activityDiff = baseline.activity - currentEntry.activity;
    if (activityDiff > 0 && phase > 1) {
        // If Cardiac/Ortho, low activity is expected, so reduce impact
        const adjustedActivityDiff = activityDiff * surgeryConfig.activityMod;
        const impact = (adjustedActivityDiff / 100) * BASE_WEIGHTS.ACTIVITY;
        score += impact;

        if (activityDiff > 500 * (1 / surgeryConfig.activityMod)) {
            breakdown.push(`Activity significantly low`);
        }
    }

    // 3. Temp (Universal)
    const tempDiff = currentEntry.temp - baseline.temp;
    if (tempDiff > 1.0) {
        const impact = tempDiff * BASE_WEIGHTS.TEMP;
        score += impact;
        breakdown.push(`Fever spike (+${tempDiff.toFixed(1)}°C)`);
        alerts.push({ type: 'FEVER', severity: 'RED', message: 'Significant temperature elevation.' });
    }

    // 4. HR
    const hrDiff = currentEntry.hr - baseline.hr;
    if (hrDiff > 15) {
        score += (hrDiff / 10) * BASE_WEIGHTS.HR;
        breakdown.push(`HR elevated (+${Math.round(hrDiff)} BPM)`);
    }

    // Determine Severity
    let severity = 'GREEN';
    let statusMessage = "Stable recovery trend.";

    if (score > 15) {
        severity = 'RED';
        statusMessage = "Critical deviation detected.";
    } else if (score > 8) {
        severity = 'YELLOW';
        statusMessage = "Warning signs present.";
    }

    return { score, alerts, severity, breakdown, statusMessage, riskLevel: severity };
};
