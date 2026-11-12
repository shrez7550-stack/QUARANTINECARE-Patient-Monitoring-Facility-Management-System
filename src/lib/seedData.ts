import {
  AuditLog,
  DoctorVisit,
  Patient,
  PatientOutcome,
  TemperatureReading
} from '@/types';
import { getDaysAgoDateString, getTodayDateString } from './dateUtils';

export interface SeedDataPayload {
  patients: Patient[];
  temperatureReadings: TemperatureReading[];
  doctorVisits: DoctorVisit[];
  patientOutcomes: PatientOutcome[];
  auditLogs: AuditLog[];
}

const FIRST_NAMES = [
  'Eleanor', 'Marcus', 'David', 'Sophia', 'James', 'Aria', 'Lucas', 'Fatima', 'Liam', 'Zoe',
  'Ethan', 'Mia', 'Noah', 'Ava', 'Oliver', 'Isabella', 'William', 'Amelia', 'Benjamin', 'Harper',
  'Alexander', 'Evelyn', 'Henry', 'Abigail', 'Sebastian', 'Emily', 'Jack', 'Elizabeth', 'Owen', 'Mila',
  'Samuel', 'Ella', 'Matthew', 'Avery', 'Joseph', 'Sofia', 'Levi', 'Camila', 'Mateo', 'Aria',
  'David', 'Scarlett', 'John', 'Victoria', 'Wyatt', 'Madison', 'Carter', 'Luna', 'Julian', 'Grace',
  'Luke', 'Chloe', 'Grayson', 'Penelope', 'Isaac', 'Layla', 'Jayden', 'Riley', 'Theodore', 'Zoey',
  'Gabriel', 'Nora', 'Anthony', 'Lily', 'Dylan', 'Eleanor', 'Leo', 'Hannah', 'Thomas', 'Lillian',
  'Charles', 'Addison', 'Christopher', 'Aubrey'
];

const LAST_NAMES = [
  'Vance', 'Holloway', 'Kim', 'Martinez', 'Wilson', 'Chen', 'Patel', 'Al-Mansoor', 'Smith', 'Taylor',
  'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez',
  'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee',
  'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
  'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green',
  'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts', 'Gomez',
  'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker', 'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart',
  'Morris', 'Morales', 'Murphy', 'Cook'
];

export function generateSeedData(): SeedDataPayload {
  const today = getTodayDateString();
  const day1Ago = getDaysAgoDateString(1);
  const day2Ago = getDaysAgoDateString(2);
  const day3Ago = getDaysAgoDateString(3);
  const day4Ago = getDaysAgoDateString(4);
  const day5Ago = getDaysAgoDateString(5);

  const patients: Patient[] = [];
  const temperatureReadings: TemperatureReading[] = [];
  const doctorVisits: DoctorVisit[] = [];
  const patientOutcomes: PatientOutcome[] = [];
  const auditLogs: AuditLog[] = [];

  // ==========================================
  // PATIENT QC-001 (Room 101) - SCENARIO 1
  // Pending temperature measurement today. Doctor round blocked.
  // ==========================================
  const p1: Patient = {
    id: 'pat-qc-001',
    patientNumber: 'QC-001',
    name: 'Eleanor Vance',
    roomNumber: '101',
    age: 42,
    gender: 'FEMALE',
    admissionDate: day5Ago,
    status: 'ACTIVE',
    primaryCondition: 'Acute Viral Syndrome - Prolonged Fever',
    scenarioTag: 'QC-001: Pending measurement today (Doctor round blocked until taken)'
  };
  patients.push(p1);

  // QC-001 readings: Has readings for yesterday and older, but NONE for today!
  temperatureReadings.push(
    {
      id: 'temp-001-3',
      patientId: p1.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 38.4,
      unit: 'CELSIUS',
      measurementDate: day3Ago,
      measurementTimestamp: `${day3Ago}T08:15:00Z`,
      notes: 'High fever, administered antipyretic'
    },
    {
      id: 'temp-001-2',
      patientId: p1.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 38.1,
      unit: 'CELSIUS',
      measurementDate: day2Ago,
      measurementTimestamp: `${day2Ago}T08:30:00Z`,
      notes: 'Persistent fever, hydration maintained'
    },
    {
      id: 'temp-001-1',
      patientId: p1.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 37.9,
      unit: 'CELSIUS',
      measurementDate: day1Ago,
      measurementTimestamp: `${day1Ago}T08:45:00Z`,
      notes: 'Mild reduction in temperature'
    }
  );

  // Doctor visits for QC-001 in past days
  doctorVisits.push({
    id: 'doc-001-1',
    patientId: p1.id,
    doctorId: 'usr-doc-01',
    doctorName: 'Dr. Robert Chen, MD',
    visitDate: day1Ago,
    visitTimestamp: `${day1Ago}T11:20:00Z`,
    consultationNotes: 'Lungs clear bilaterally. Continue observation.',
    status: 'COMPLETED'
  });

  // ==========================================
  // PATIENT QC-002 (Room 102) - SCENARIO 2
  // Temperature taken TODAY, ready for doctor round.
  // ==========================================
  const p2: Patient = {
    id: 'pat-qc-002',
    patientNumber: 'QC-002',
    name: 'Marcus Holloway',
    roomNumber: '102',
    age: 35,
    gender: 'MALE',
    admissionDate: day4Ago,
    status: 'ACTIVE',
    primaryCondition: 'Viral Pharyngitis & Febrile Episode',
    scenarioTag: 'QC-002: Temperature recorded today (Ready for Doctor Visit)'
  };
  patients.push(p2);

  temperatureReadings.push(
    {
      id: 'temp-002-2',
      patientId: p2.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 37.6,
      unit: 'CELSIUS',
      measurementDate: day1Ago,
      measurementTimestamp: `${day1Ago}T09:00:00Z`,
      notes: 'Resting comfortably'
    },
    {
      id: 'temp-002-today',
      patientId: p2.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 37.1,
      unit: 'CELSIUS',
      measurementDate: today,
      measurementTimestamp: `${today}T08:10:00Z`,
      notes: 'Morning measurement complete. Awaiting doctor round.'
    }
  );

  // ==========================================
  // PATIENT QC-003 (Room 103) - SCENARIO 3
  // 3 Consecutive Completed Days Fever-Free (<37.8°C).
  // Demonstrates full discharge eligibility!
  // ==========================================
  const p3: Patient = {
    id: 'pat-qc-003',
    patientNumber: 'QC-003',
    name: 'David Kim',
    roomNumber: '103',
    age: 58,
    gender: 'MALE',
    admissionDate: day5Ago,
    status: 'ACTIVE',
    primaryCondition: 'Resolving Viral Pneumonitis',
    scenarioTag: 'QC-003: 3 full fever-free days completed (Eligible for Discharge)'
  };
  patients.push(p3);

  temperatureReadings.push(
    {
      id: 'temp-003-3',
      patientId: p3.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.6,
      unit: 'CELSIUS',
      measurementDate: day3Ago,
      measurementTimestamp: `${day3Ago}T08:00:00Z`,
      notes: 'Afebrile, vital signs normal'
    },
    {
      id: 'temp-003-2',
      patientId: p3.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.5,
      unit: 'CELSIUS',
      measurementDate: day2Ago,
      measurementTimestamp: `${day2Ago}T08:15:00Z`,
      notes: 'Afebrile, excellent appetite'
    },
    {
      id: 'temp-003-1',
      patientId: p3.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.7,
      unit: 'CELSIUS',
      measurementDate: day1Ago,
      measurementTimestamp: `${day1Ago}T08:30:00Z`,
      notes: 'Afebrile, fully ambulatory'
    },
    {
      id: 'temp-003-today',
      patientId: p3.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.6,
      unit: 'CELSIUS',
      measurementDate: today,
      measurementTimestamp: `${today}T08:05:00Z`,
      notes: 'Fourth consecutive normal reading'
    }
  );

  doctorVisits.push({
    id: 'doc-003-1',
    patientId: p3.id,
    doctorId: 'usr-doc-01',
    doctorName: 'Dr. Robert Chen, MD',
    visitDate: day1Ago,
    visitTimestamp: `${day1Ago}T10:00:00Z`,
    consultationNotes: 'Patient doing well. Anticipating discharge eligibility tomorrow.',
    status: 'COMPLETED'
  });

  // ==========================================
  // PATIENT QC-004 (Room 104) - SCENARIO 4
  // Historical fever recorded 2 days ago (38.6°C).
  // Demonstrates streak reset (1/3 days, NOT eligible).
  // ==========================================
  const p4: Patient = {
    id: 'pat-qc-004',
    patientNumber: 'QC-004',
    name: 'Sophia Martinez',
    roomNumber: '104',
    age: 29,
    gender: 'FEMALE',
    admissionDate: day5Ago,
    status: 'ACTIVE',
    primaryCondition: 'Viral Enteritis & Febrile Flare',
    scenarioTag: 'QC-004: Fever spike on Day -2 (Streak reset to 1/3 days)'
  };
  patients.push(p4);

  temperatureReadings.push(
    {
      id: 'temp-004-3',
      patientId: p4.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.9,
      unit: 'CELSIUS',
      measurementDate: day3Ago,
      measurementTimestamp: `${day3Ago}T08:40:00Z`,
      notes: 'Temperature within normal limits'
    },
    {
      id: 'temp-004-2',
      patientId: p4.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 38.6, // FEVER SPIKE!
      unit: 'CELSIUS',
      measurementDate: day2Ago,
      measurementTimestamp: `${day2Ago}T09:10:00Z`,
      notes: 'Sudden febrile spike, chills noted. Resets fever-free streak.'
    },
    {
      id: 'temp-004-1',
      patientId: p4.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 37.1,
      unit: 'CELSIUS',
      measurementDate: day1Ago,
      measurementTimestamp: `${day1Ago}T08:50:00Z`,
      notes: 'Fever subsided. New streak day 1.'
    },
    {
      id: 'temp-004-today',
      patientId: p4.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.9,
      unit: 'CELSIUS',
      measurementDate: today,
      measurementTimestamp: `${today}T08:20:00Z`,
      notes: 'Patient stable.'
    }
  );

  // ==========================================
  // PATIENT QC-005 (Room 105) - SCENARIO 5
  // Missing temperature reading on Day -2.
  // Demonstrates missing reading breaks streak (1/3 days, NOT eligible).
  // ==========================================
  const p5: Patient = {
    id: 'pat-qc-005',
    patientNumber: 'QC-005',
    name: 'James Wilson',
    roomNumber: '105',
    age: 63,
    gender: 'MALE',
    admissionDate: day5Ago,
    status: 'ACTIVE',
    primaryCondition: 'Viral Fatigue Syndrome',
    scenarioTag: 'QC-005: Missing reading on Day -2 (Streak broken)'
  };
  patients.push(p5);

  temperatureReadings.push(
    {
      id: 'temp-005-3',
      patientId: p5.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.8,
      unit: 'CELSIUS',
      measurementDate: day3Ago,
      measurementTimestamp: `${day3Ago}T08:20:00Z`,
      notes: 'Normal temperature'
    },
    // DAY -2 IS INTENTIONALLY OMITTED TO DEMONSTRATE MISSING RECORD LOGIC!
    {
      id: 'temp-005-1',
      patientId: p5.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.7,
      unit: 'CELSIUS',
      measurementDate: day1Ago,
      measurementTimestamp: `${day1Ago}T08:25:00Z`,
      notes: 'Afebrile'
    },
    {
      id: 'temp-005-today',
      patientId: p5.id,
      nurseId: 'usr-nurse-01',
      nurseName: 'Nurse Sarah Jenkins, RN',
      temperature: 36.8,
      unit: 'CELSIUS',
      measurementDate: today,
      measurementTimestamp: `${today}T08:15:00Z`,
      notes: 'Routine morning check'
    }
  );

  // ==========================================
  // PATIENTS QC-006 to QC-074
  // Exactly 69 more active patients to reach 74 TOTAL OCCUPANCY!
  // Rooms 106 to 174.
  // ==========================================
  for (let i = 6; i <= 74; i++) {
    const numStr = String(i).padStart(3, '0');
    const pId = `pat-qc-${numStr}`;
    const pNumber = `QC-${numStr}`;
    const roomNumber = `${100 + i}`;
    const firstName = FIRST_NAMES[(i - 1) % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i - 1) % LAST_NAMES.length];
    const gender = i % 2 === 0 ? 'MALE' : 'FEMALE';
    const age = 22 + ((i * 7) % 55);

    const pat: Patient = {
      id: pId,
      patientNumber: pNumber,
      name: `${firstName} ${lastName}`,
      roomNumber,
      age,
      gender,
      admissionDate: getDaysAgoDateString(3 + (i % 5)),
      status: 'ACTIVE',
      primaryCondition: i % 3 === 0 ? 'Viral Respiratory Infection' : i % 3 === 1 ? 'Prolonged Febrile State' : 'Viral Encephalopathy (Mild)'
    };
    patients.push(pat);

    // Provide past temperature readings for Day -3, Day -2, Day -1
    const baseTemp = 36.6 + ((i % 18) * 0.1);
    const day3Temp = Number((baseTemp + (i % 4 === 0 ? 0.8 : -0.2)).toFixed(1));
    const day2Temp = Number((baseTemp + (i % 3 === 0 ? 0.7 : -0.1)).toFixed(1));
    const day1Temp = Number((baseTemp + (i % 5 === 0 ? 0.9 : -0.2)).toFixed(1));

    temperatureReadings.push(
      {
        id: `temp-${numStr}-3`,
        patientId: pId,
        nurseId: 'usr-nurse-01',
        nurseName: 'Nurse Sarah Jenkins, RN',
        temperature: day3Temp,
        unit: 'CELSIUS',
        measurementDate: day3Ago,
        measurementTimestamp: `${day3Ago}T09:00:00Z`
      },
      {
        id: `temp-${numStr}-2`,
        patientId: pId,
        nurseId: 'usr-nurse-01',
        nurseName: 'Nurse Sarah Jenkins, RN',
        temperature: day2Temp,
        unit: 'CELSIUS',
        measurementDate: day2Ago,
        measurementTimestamp: `${day2Ago}T09:15:00Z`
      },
      {
        id: `temp-${numStr}-1`,
        patientId: pId,
        nurseId: 'usr-nurse-01',
        nurseName: 'Nurse Sarah Jenkins, RN',
        temperature: day1Temp,
        unit: 'CELSIUS',
        measurementDate: day1Ago,
        measurementTimestamp: `${day1Ago}T09:30:00Z`
      }
    );

    // For today:
    // Some have had their temperature measured today (approx 45 patients)
    // Some are pending measurement (approx 24 patients)
    if (i % 3 !== 0) {
      const todayTemp = Number((36.5 + ((i % 12) * 0.1)).toFixed(1));
      temperatureReadings.push({
        id: `temp-${numStr}-today`,
        patientId: pId,
        nurseId: 'usr-nurse-01',
        nurseName: 'Nurse Sarah Jenkins, RN',
        temperature: todayTemp,
        unit: 'CELSIUS',
        measurementDate: today,
        measurementTimestamp: `${today}T08:${String(10 + (i % 45)).padStart(2, '0')}:00Z`,
        notes: todayTemp >= 37.8 ? 'Elevated temperature noted' : 'Routine daily reading'
      });

      // Among those who have temperature taken today:
      // Half have completed doctor visits, half are pending doctor visits
      if (i % 2 === 0) {
        doctorVisits.push({
          id: `doc-${numStr}-today`,
          patientId: pId,
          doctorId: 'usr-doc-01',
          doctorName: 'Dr. Robert Chen, MD',
          visitDate: today,
          visitTimestamp: `${today}T10:${String(10 + (i % 45)).padStart(2, '0')}:00Z`,
          consultationNotes: 'Patient evaluated. Vital signs reviewed. Treatment plan maintained.',
          status: 'COMPLETED'
        });
      }
    }
  }

  // ==========================================
  // HISTORICAL CLOSED CASES (Outcomes for Benchmarks)
  // Seed 12 closed cases (10 Recovered, 2 Deceased)
  // Total closed = 12.
  // Mortality = 2 / 12 = 16.67% (> 15% benchmark -> triggers administrator alert!)
  // Treatment Success = 10 / 12 = 83.33% (< 85% benchmark -> triggers performance warning!)
  // ==========================================
  const closedHistoricalData = [
    { num: 'QC-H01', name: 'Arthur Pendelton', age: 71, gender: 'MALE', outcome: 'DIED' as const, note: 'Cardiorespiratory arrest secondary to acute viral syndrome' },
    { num: 'QC-H02', name: 'Clara Oswald', age: 34, gender: 'FEMALE', outcome: 'RECOVERED' as const, note: 'Completed 3-day fever free protocol, full recovery' },
    { num: 'QC-H03', name: 'George Kaplan', age: 62, gender: 'MALE', outcome: 'RECOVERED' as const, note: 'Discharged afebrile, lungs clear' },
    { num: 'QC-H04', name: 'Hannah Abbott', age: 28, gender: 'FEMALE', outcome: 'RECOVERED' as const, note: 'Uneventful recovery and discharge' },
    { num: 'QC-H05', name: 'Donald Pierce', age: 79, gender: 'MALE', outcome: 'DIED' as const, note: 'Severe multi-organ involvement' },
    { num: 'QC-H06', name: 'Rose Tyler', age: 26, gender: 'FEMALE', outcome: 'RECOVERED' as const, note: 'Rapid viral clearance, discharged home' },
    { num: 'QC-H07', name: 'Donna Noble', age: 44, gender: 'FEMALE', outcome: 'RECOVERED' as const, note: 'Discharged after 3 consecutive days at 36.6 C' },
    { num: 'QC-H08', name: 'Martha Jones', age: 31, gender: 'FEMALE', outcome: 'RECOVERED' as const, note: 'Full recovery, negative viral antigen' },
    { num: 'QC-H09', name: 'Rory Williams', age: 38, gender: 'MALE', outcome: 'RECOVERED' as const, note: 'Discharged ambulatory and afebrile' },
    { num: 'QC-H10', name: 'Jack Harkness', age: 52, gender: 'MALE', outcome: 'RECOVERED' as const, note: 'Robust immune response, discharged' },
    { num: 'QC-H11', name: 'Sarah Jane Smith', age: 60, gender: 'FEMALE', outcome: 'RECOVERED' as const, note: 'Complete resolution of prolonged fever' },
    { num: 'QC-H12', name: 'Amy Pond', age: 29, gender: 'FEMALE', outcome: 'RECOVERED' as const, note: 'Discharged alive, vital signs stable' }
  ];

  closedHistoricalData.forEach((item, idx) => {
    const pId = `pat-hist-${idx + 1}`;
    const p: Patient = {
      id: pId,
      patientNumber: item.num,
      name: item.name,
      roomNumber: `ARCH-${idx + 1}`,
      age: item.age,
      gender: item.gender as 'MALE' | 'FEMALE',
      admissionDate: getDaysAgoDateString(14 + idx),
      status: item.outcome === 'RECOVERED' ? 'DISCHARGED' : 'DECEASED',
      primaryCondition: 'Viral Syndrome (Historical Closed)',
      dischargeDate: getDaysAgoDateString(4 + (idx % 3)),
      finalOutcome: item.outcome
    };
    patients.push(p);

    patientOutcomes.push({
      id: `out-${idx + 1}`,
      patientId: pId,
      outcome: item.outcome,
      recordedBy: 'Maria Santos, MHA',
      recordedById: 'usr-admin-01',
      outcomeDate: p.dischargeDate || getDaysAgoDateString(4),
      outcomeTimestamp: `${p.dischargeDate || getDaysAgoDateString(4)}T14:00:00Z`,
      notes: item.note
    });
  });

  // ==========================================
  // AUDIT LOGS INITIAL SEEDING
  // ==========================================
  auditLogs.push(
    {
      id: 'log-001',
      userId: 'usr-admin-01',
      userName: 'Maria Santos, MHA',
      userRole: 'ADMINISTRATOR',
      eventType: 'FEVER_THRESHOLD_CHANGED',
      eventTimestamp: `${day1Ago}T07:30:00Z`,
      eventDetails: 'Clinician-approved fever threshold confirmed at 37.8°C by Medical Director.',
      previousValue: 'None',
      updatedValue: '37.8°C'
    },
    {
      id: 'log-002',
      userId: 'usr-nurse-01',
      userName: 'Nurse Sarah Jenkins, RN',
      userRole: 'NURSE',
      eventType: 'TEMPERATURE_RECORDED',
      patientId: p2.id,
      patientNumber: p2.patientNumber,
      eventTimestamp: `${today}T08:10:00Z`,
      eventDetails: 'Morning oral temperature 37.1°C recorded.'
    },
    {
      id: 'log-003',
      userId: 'usr-nurse-01',
      userName: 'Nurse Sarah Jenkins, RN',
      userRole: 'NURSE',
      eventType: 'TEMPERATURE_RECORDED',
      patientId: p3.id,
      patientNumber: p3.patientNumber,
      eventTimestamp: `${today}T08:05:00Z`,
      eventDetails: 'Morning oral temperature 36.6°C recorded. Fourth consecutive afebrile reading.'
    }
  );

  return {
    patients,
    temperatureReadings,
    doctorVisits,
    patientOutcomes,
    auditLogs
  };
}
