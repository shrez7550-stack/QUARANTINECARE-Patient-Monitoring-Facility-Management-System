import { FacilitySettings, User } from '@/types';

export const FACILITY_MAX_CAPACITY = 74;
export const MORTALITY_BENCHMARK = 15.0; // 15%
export const SUCCESS_BENCHMARK = 85.0; // 85%
export const DEFAULT_FEVER_THRESHOLD = 37.8; // Celsius
export const VALIDATION_MIN_TEMP = 30.0; // Celsius physiological bounds
export const VALIDATION_MAX_TEMP = 45.0; // Celsius physiological bounds

export const DEMO_USERS: Record<string, User> = {
  NURSE: {
    id: 'usr-nurse-01',
    name: 'Nurse Sarah Jenkins, RN',
    email: 's.jenkins@quarantinecare.internal',
    role: 'NURSE',
    title: 'Senior Triage & Ward Nurse',
    avatarInitials: 'SJ'
  },
  DOCTOR: {
    id: 'usr-doc-01',
    name: 'Dr. Robert Chen, MD',
    email: 'r.chen.md@quarantinecare.internal',
    role: 'DOCTOR',
    title: 'Attending Infectious Disease Physician',
    avatarInitials: 'RC'
  },
  ADMINISTRATOR: {
    id: 'usr-admin-01',
    name: 'Maria Santos, MHA',
    email: 'm.santos@quarantinecare.internal',
    role: 'ADMINISTRATOR',
    title: 'Facility Operations Director',
    avatarInitials: 'MS'
  }
};

export const INITIAL_FACILITY_SETTINGS: FacilitySettings = {
  facilityName: 'QuarantineCare Viral Containment & Treatment Center',
  maximumCapacity: FACILITY_MAX_CAPACITY,
  feverThreshold: DEFAULT_FEVER_THRESHOLD,
  isFeverThresholdConfigured: true,
  temperatureUnit: 'CELSIUS',
  validationMinTemp: VALIDATION_MIN_TEMP,
  validationMaxTemp: VALIDATION_MAX_TEMP,
  facilityTimezone: 'Asia/Kolkata (IST)',
  mortalityBenchmark: MORTALITY_BENCHMARK,
  successBenchmark: SUCCESS_BENCHMARK,
  lastUpdatedBy: 'Medical Director Dr. Harrison Vance',
  lastUpdatedAt: '2026-11-10T08:00:00Z'
};

export const SCENARIO_DESCRIPTIONS = {
  'QC-001': 'Pending daily temperature measurement. Visible in nursing queue. Doctor round blocked until measured.',
  'QC-002': 'Temperature recorded today. Ready for Doctor Round. Doctor visit pending.',
  'QC-003': 'Fully qualifies for discharge! 3 consecutive completed historical days below fever threshold.',
  'QC-004': 'Fever event recorded 2 days ago (38.6°C). Demonstrates streak reset (1/3 days, not eligible).',
  'QC-005': 'Missing measurement 2 days ago. Demonstrates that missing day breaks streak (1/3 days, not eligible).'
};
