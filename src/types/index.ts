export type UserRole = 'NURSE' | 'DOCTOR' | 'ADMINISTRATOR';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarInitials: string;
}

export type PatientStatus = 'ACTIVE' | 'DISCHARGED' | 'DECEASED';

export type DailyMeasurementStatus = 'PENDING' | 'COMPLETED';

export type DailyDoctorRoundStatus = 
  | 'AWAITING_TEMPERATURE' 
  | 'READY_FOR_DOCTOR_VISIT' 
  | 'DOCTOR_VISIT_COMPLETED';

export type DischargeEligibilityStatus = 
  | 'THRESHOLD_NOT_CONFIGURED' 
  | 'NOT_ELIGIBLE' 
  | '1_OF_3_DAYS' 
  | '2_OF_3_DAYS' 
  | 'ELIGIBLE_FOR_DISCHARGE';

export interface TemperatureReading {
  id: string;
  patientId: string;
  nurseId: string;
  nurseName: string;
  temperature: number; // in Celsius
  unit: 'CELSIUS';
  measurementDate: string; // YYYY-MM-DD
  measurementTimestamp: string; // ISO string
  notes?: string;
  isCorrected?: boolean;
  correctionHistory?: TemperatureCorrection[];
}

export interface TemperatureCorrection {
  correctionId: string;
  previousValue: number;
  correctedValue: number;
  reason: string;
  correctedBy: string; // User Name
  userId: string;
  timestamp: string;
}

export interface DoctorVisit {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  visitDate: string; // YYYY-MM-DD
  visitTimestamp: string; // ISO string
  consultationNotes: string;
  status: 'COMPLETED';
  clinicalObservations?: string;
}

export interface DischargeRecommendation {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  recommendationDate: string; // YYYY-MM-DD
  recommendationTimestamp: string; // ISO string
  eligibilityEvidence: {
    feverThreshold: number;
    completedDaysChecked: {
      date: string;
      temperature: number;
      isFeverFree: boolean;
    }[];
    consecutiveFeverFreeDays: number;
  };
  notes: string;
  status: 'PENDING_ADMIN_CONFIRMATION' | 'CONFIRMED' | 'REJECTED';
}

export interface DischargeRecord {
  id: string;
  patientId: string;
  administratorId: string;
  administratorName: string;
  recommendationId: string;
  dischargeDate: string; // YYYY-MM-DD
  dischargeTimestamp: string; // ISO string
  summaryNotes: string;
  releasedRoomNumber: string;
}

export type FinalOutcomeType = 'RECOVERED' | 'DIED';

export interface PatientOutcome {
  id: string;
  patientId: string;
  outcome: FinalOutcomeType;
  recordedBy: string;
  recordedById: string;
  outcomeDate: string;
  outcomeTimestamp: string;
  notes?: string;
}

export interface Patient {
  id: string; // Internal UUID
  patientNumber: string; // e.g., QC-001
  name: string;
  roomNumber: string;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  admissionDate: string; // YYYY-MM-DD
  status: PatientStatus;
  primaryCondition: string;
  dischargeDate?: string;
  finalOutcome?: FinalOutcomeType;
  dischargeRecommendationId?: string;
  dischargeRecordId?: string;
  scenarioTag?: string; // For demo identification (e.g. 'SCENARIO_1_PENDING_TEMP', 'SCENARIO_3_ELIGIBLE')
}

export interface FacilitySettings {
  facilityName: string;
  maximumCapacity: number; // Always 74
  feverThreshold: number; // In Celsius, e.g. 37.8
  isFeverThresholdConfigured: boolean;
  temperatureUnit: 'CELSIUS';
  validationMinTemp: number; // e.g. 32.0 C
  validationMaxTemp: number; // e.g. 43.0 C
  facilityTimezone: string;
  mortalityBenchmark: number; // 15%
  successBenchmark: number; // 85%
  lastUpdatedBy?: string;
  lastUpdatedAt?: string;
}

export type AuditEventType = 
  | 'PATIENT_REGISTERED'
  | 'TEMPERATURE_RECORDED'
  | 'TEMPERATURE_CORRECTED'
  | 'DOCTOR_VISIT_COMPLETED'
  | 'DISCHARGE_RECOMMENDED'
  | 'DISCHARGE_CONFIRMED'
  | 'OUTCOME_RECORDED'
  | 'FEVER_THRESHOLD_CHANGED'
  | 'DEMO_DATA_RESET'
  | 'SECURITY_VIOLATION_BLOCKED';

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  eventType: AuditEventType;
  patientId?: string;
  patientNumber?: string;
  eventTimestamp: string;
  eventDetails: string;
  previousValue?: string;
  updatedValue?: string;
}

export type NavigationScreen = 
  | 'GENERAL_DASHBOARD'
  | 'PATIENT_DIRECTORY'
  | 'PATIENT_DETAILS'
  | 'ACTIVITY_LOG'
  | 'NURSE_DASHBOARD'
  | 'DAILY_TEMPERATURE_QUEUE'
  | 'TEMPERATURE_HISTORY'
  | 'DOCTOR_DASHBOARD'
  | 'DAILY_DOCTOR_ROUNDS'
  | 'DISCHARGE_ELIGIBILITY'
  | 'ADMIN_DASHBOARD'
  | 'PATIENT_ADMISSIONS'
  | 'DISCHARGE_MANAGEMENT'
  | 'TREATMENT_OUTCOMES'
  | 'FACILITY_SETTINGS'
  | 'TPM_ASSESSMENT_HUB';
