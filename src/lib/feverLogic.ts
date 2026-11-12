import {
  DailyDoctorRoundStatus,
  DailyMeasurementStatus,
  DischargeEligibilityStatus,
  DoctorVisit,
  FacilitySettings,
  Patient,
  TemperatureReading
} from '@/types';
import { getDaysAgoDateString, getTodayDateString } from './dateUtils';

export interface CompletedDayEvidence {
  dayLabel: string; // e.g. "Yesterday (Day -1)", "2 Days Ago (Day -2)", "3 Days Ago (Day -3)"
  date: string;
  hasReading: boolean;
  temperature?: number;
  isFeverFree: boolean;
  statusText: string;
}

export interface DischargeEvaluationResult {
  eligibilityStatus: DischargeEligibilityStatus;
  consecutiveFeverFreeDays: number;
  isEligible: boolean;
  thresholdUsed: number | null;
  evidence: CompletedDayEvidence[];
  summaryMessage: string;
}

/**
 * Checks whether a patient has a temperature reading recorded today.
 */
export function getPatientDailyMeasurementStatus(
  patientId: string,
  readings: TemperatureReading[],
  targetDate: string = getTodayDateString()
): { status: DailyMeasurementStatus; todayReading?: TemperatureReading } {
  const todayReading = readings.find(
    (r) => r.patientId === patientId && r.measurementDate === targetDate
  );

  return {
    status: todayReading ? 'COMPLETED' : 'PENDING',
    todayReading
  };
}

/**
 * Evaluates the daily doctor round status for a patient:
 * 1. AWAITING_TEMPERATURE - No temperature has been recorded today.
 * 2. READY_FOR_DOCTOR_VISIT - Temperature has been taken today, visit not yet completed.
 * 3. DOCTOR_VISIT_COMPLETED - Doctor has completed the visit today.
 */
export function getPatientDailyDoctorRoundStatus(
  patientId: string,
  readings: TemperatureReading[],
  doctorVisits: DoctorVisit[],
  targetDate: string = getTodayDateString()
): { status: DailyDoctorRoundStatus; todayVisit?: DoctorVisit; todayReading?: TemperatureReading } {
  const { todayReading } = getPatientDailyMeasurementStatus(patientId, readings, targetDate);

  if (!todayReading) {
    return {
      status: 'AWAITING_TEMPERATURE',
      todayReading: undefined,
      todayVisit: undefined
    };
  }

  const todayVisit = doctorVisits.find(
    (v) => v.patientId === patientId && v.visitDate === targetDate
  );

  if (todayVisit) {
    return {
      status: 'DOCTOR_VISIT_COMPLETED',
      todayReading,
      todayVisit
    };
  }

  return {
    status: 'READY_FOR_DOCTOR_VISIT',
    todayReading,
    todayVisit: undefined
  };
}

/**
 * Evaluates 3-full-day fever-free discharge eligibility.
 * 
 * Rules:
 * - Only COMPLETED calendar days count (Day -1, Day -2, Day -3 relative to today).
 * - Current incomplete day is strictly EXCLUDED.
 * - Every consecutive day must have an accepted reading strictly BELOW the configured threshold.
 * - Missing reading or temperature >= threshold resets the qualifying streak.
 */
export function evaluateDischargeEligibility(
  patient: Patient,
  readings: TemperatureReading[],
  settings: FacilitySettings
): DischargeEvaluationResult {
  // Rule: If threshold is not configured, eligibility cannot be evaluated
  if (!settings.isFeverThresholdConfigured || settings.feverThreshold == null) {
    return {
      eligibilityStatus: 'THRESHOLD_NOT_CONFIGURED',
      consecutiveFeverFreeDays: 0,
      isEligible: false,
      thresholdUsed: null,
      evidence: [],
      summaryMessage: 'Clinical fever threshold is not configured in Facility Settings.'
    };
  }

  const threshold = settings.feverThreshold;
  const patientReadings = readings.filter((r) => r.patientId === patient.id);

  // We inspect completed days counting backwards: Day -1, Day -2, Day -3
  const completedDaysToCheck = [
    { offset: 1, label: 'Yesterday (Day -1)' },
    { offset: 2, label: '2 Days Ago (Day -2)' },
    { offset: 3, label: '3 Days Ago (Day -3)' }
  ];

  const evidence: CompletedDayEvidence[] = [];
  let streak = 0;
  let streakBroken = false;

  for (const day of completedDaysToCheck) {
    const dateStr = getDaysAgoDateString(day.offset);
    const reading = patientReadings.find((r) => r.measurementDate === dateStr);

    if (!reading) {
      evidence.push({
        dayLabel: day.label,
        date: dateStr,
        hasReading: false,
        isFeverFree: false,
        statusText: 'Missing Measurement (Streak Broken)'
      });
      streakBroken = true;
    } else {
      const isFever = reading.temperature >= threshold;
      const isFeverFree = !isFever;

      evidence.push({
        dayLabel: day.label,
        date: dateStr,
        hasReading: true,
        temperature: reading.temperature,
        isFeverFree,
        statusText: isFeverFree
          ? `${reading.temperature.toFixed(1)}°C (Fever-Free < ${threshold}°C)`
          : `${reading.temperature.toFixed(1)}°C (Fever Detected ≥ ${threshold}°C)`
      });

      if (!streakBroken) {
        if (isFeverFree) {
          streak++;
        } else {
          streakBroken = true;
        }
      }
    }
  }

  let eligibilityStatus: DischargeEligibilityStatus = 'NOT_ELIGIBLE';
  let isEligible = false;
  let summaryMessage = '';

  if (streak === 3) {
    eligibilityStatus = 'ELIGIBLE_FOR_DISCHARGE';
    isEligible = true;
    summaryMessage =
      'Patient has completed three full fever-free days. Discharge recommendation is available.';
  } else if (streak === 2) {
    eligibilityStatus = '2_OF_3_DAYS';
    summaryMessage = 'Patient has completed 2 consecutive fever-free full days. 1 more day required.';
  } else if (streak === 1) {
    eligibilityStatus = '1_OF_3_DAYS';
    summaryMessage = 'Patient has completed 1 fever-free full day. 2 more days required.';
  } else {
    eligibilityStatus = 'NOT_ELIGIBLE';
    summaryMessage = 'Patient is not yet eligible. Requires 3 consecutive full days below fever threshold.';
  }

  return {
    eligibilityStatus,
    consecutiveFeverFreeDays: streak,
    isEligible,
    thresholdUsed: threshold,
    evidence,
    summaryMessage
  };
}
