'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
import {
  AuditLog,
  DischargeEligibilityStatus,
  DischargeRecommendation,
  DischargeRecord,
  DoctorVisit,
  FacilitySettings,
  FinalOutcomeType,
  NavigationScreen,
  Patient,
  PatientOutcome,
  TemperatureReading,
  User,
  UserRole
} from '@/types';
import {
  DEMO_USERS,
  FACILITY_MAX_CAPACITY,
  INITIAL_FACILITY_SETTINGS
} from '@/lib/constants';
import { generateSeedData } from '@/lib/seedData';
import { getTodayDateString } from '@/lib/dateUtils';
import {
  evaluateDischargeEligibility,
  getPatientDailyDoctorRoundStatus,
  getPatientDailyMeasurementStatus
} from '@/lib/feverLogic';

interface AppContextType {
  currentUser: User;
  currentRole: UserRole;
  currentScreen: NavigationScreen;
  selectedPatientId: string | null;
  switchRole: (role: UserRole) => void;
  navigateTo: (screen: NavigationScreen, patientId?: string | null) => void;

  // Data Entities
  patients: Patient[];
  temperatureReadings: TemperatureReading[];
  doctorVisits: DoctorVisit[];
  dischargeRecommendations: DischargeRecommendation[];
  dischargeRecords: DischargeRecord[];
  patientOutcomes: PatientOutcome[];
  facilitySettings: FacilitySettings;
  auditLogs: AuditLog[];

  // Operational Actions
  recordTemperature: (
    patientId: string,
    temperature: number,
    notes?: string
  ) => { success: boolean; error?: string };

  correctTemperature: (
    readingId: string,
    correctedValue: number,
    reason: string
  ) => { success: boolean; error?: string };

  completeDoctorVisit: (
    patientId: string,
    consultationNotes: string
  ) => { success: boolean; error?: string };

  recommendDischarge: (
    patientId: string,
    notes: string
  ) => { success: boolean; error?: string };

  confirmDischarge: (
    patientId: string,
    recommendationId: string,
    summaryNotes: string
  ) => { success: boolean; error?: string };

  registerPatient: (
    name: string,
    roomNumber: string,
    age: number,
    gender: 'MALE' | 'FEMALE' | 'OTHER',
    primaryCondition: string
  ) => { success: boolean; error?: string; patient?: Patient };

  recordPatientOutcome: (
    patientId: string,
    outcome: FinalOutcomeType,
    notes?: string
  ) => { success: boolean; error?: string };

  updateFacilitySettings: (
    newSettings: Partial<FacilitySettings>
  ) => { success: boolean; error?: string };

  resetDemoData: () => void;

  // Computed Operational Metrics
  metrics: {
    totalActivePatients: number;
    occupiedBeds: number;
    availableBeds: number;
    isCapacityFull: boolean;
    temperaturesRecordedToday: number;
    pendingTemperaturesToday: number;
    doctorVisitsCompletedToday: number;
    pendingDoctorVisitsToday: number;
    readyForDoctorVisitToday: number;
    activePatientsWithFeverToday: number;
    dischargeEligibleCount: number;
    pendingDischargeRecommendationsCount: number;
    totalClosedCases: number;
    recoveriesCount: number;
    deathsCount: number;
    mortalityRate: number | null;
    treatmentSuccessRate: number | null;
    isMortalityExceeded: boolean;
    isSuccessBelowBenchmark: boolean;
  };
}

const STORAGE_KEY = 'QUARANTINECARE_V1_STATE';

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>('NURSE');
  const [currentUser, setCurrentUser] = useState<User>(DEMO_USERS.NURSE);
  const [currentScreen, setCurrentScreen] = useState<NavigationScreen>('GENERAL_DASHBOARD');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Entities state
  const [patients, setPatients] = useState<Patient[]>([]);
  const [temperatureReadings, setTemperatureReadings] = useState<TemperatureReading[]>([]);
  const [doctorVisits, setDoctorVisits] = useState<DoctorVisit[]>([]);
  const [dischargeRecommendations, setDischargeRecommendations] = useState<DischargeRecommendation[]>([]);
  const [dischargeRecords, setDischargeRecords] = useState<DischargeRecord[]>([]);
  const [patientOutcomes, setPatientOutcomes] = useState<PatientOutcome[]>([]);
  const [facilitySettings, setFacilitySettings] = useState<FacilitySettings>(INITIAL_FACILITY_SETTINGS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Synchronous refs to prevent race conditions during rapid / synchronous test calls
  const readingsRef = useRef<TemperatureReading[]>([]);
  const visitsRef = useRef<DoctorVisit[]>([]);

  // Load from localStorage or initialize seed data
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const pReadings = parsed.temperatureReadings || [];
        const pVisits = parsed.doctorVisits || [];
        readingsRef.current = pReadings;
        visitsRef.current = pVisits;
        setPatients(parsed.patients || []);
        setTemperatureReadings(pReadings);
        setDoctorVisits(pVisits);
        setDischargeRecommendations(parsed.dischargeRecommendations || []);
        setDischargeRecords(parsed.dischargeRecords || []);
        setPatientOutcomes(parsed.patientOutcomes || []);
        setFacilitySettings(parsed.facilitySettings || INITIAL_FACILITY_SETTINGS);
        setAuditLogs(parsed.auditLogs || []);
      } else {
        const seed = generateSeedData();
        readingsRef.current = seed.temperatureReadings;
        visitsRef.current = seed.doctorVisits;
        setPatients(seed.patients);
        setTemperatureReadings(seed.temperatureReadings);
        setDoctorVisits(seed.doctorVisits);
        setPatientOutcomes(seed.patientOutcomes);
        setAuditLogs(seed.auditLogs);
      }
    } catch {
      const seed = generateSeedData();
      readingsRef.current = seed.temperatureReadings;
      visitsRef.current = seed.doctorVisits;
      setPatients(seed.patients);
      setTemperatureReadings(seed.temperatureReadings);
      setDoctorVisits(seed.doctorVisits);
      setPatientOutcomes(seed.patientOutcomes);
      setAuditLogs(seed.auditLogs);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const stateToSave = {
        patients,
        temperatureReadings,
        doctorVisits,
        dischargeRecommendations,
        dischargeRecords,
        patientOutcomes,
        facilitySettings,
        auditLogs
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error('Failed to persist QuarantineCare state:', e);
    }
  }, [
    isLoaded,
    patients,
    temperatureReadings,
    doctorVisits,
    dischargeRecommendations,
    dischargeRecords,
    patientOutcomes,
    facilitySettings,
    auditLogs
  ]);

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    setCurrentUser(DEMO_USERS[role]);
  };

  const navigateTo = (screen: NavigationScreen, patientId: string | null = null) => {
    setCurrentScreen(screen);
    if (patientId !== undefined) {
      setSelectedPatientId(patientId);
    }
  };

  // Helper to add audit log
  const logAudit = (
    eventType: AuditLog['eventType'],
    details: string,
    patientId?: string,
    patientNumber?: string,
    prev?: string,
    next?: string
  ) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentRole,
      eventType,
      patientId,
      patientNumber,
      eventTimestamp: new Date().toISOString(),
      eventDetails: details,
      previousValue: prev,
      updatedValue: next
    };
    setAuditLogs((prevLogs) => [newLog, ...prevLogs]);
  };

  // 1. Temperature Recording
  const recordTemperature = (
    patientId: string,
    temperature: number,
    notes?: string
  ): { success: boolean; error?: string } => {
    if (currentRole !== 'NURSE') {
      logAudit('SECURITY_VIOLATION_BLOCKED', `Unauthorized temperature recording attempt by ${currentUser.name} (${currentRole})`);
      return { success: false, error: 'Unauthorized: Only registered nursing staff may record patient temperatures.' };
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      return { success: false, error: 'Patient not found in facility records.' };
    }

    if (patient.status !== 'ACTIVE') {
      return { success: false, error: 'Cannot record temperature for a discharged or inactive patient.' };
    }

    // Numerical validation
    if (isNaN(temperature) || temperature < facilitySettings.validationMinTemp || temperature > facilitySettings.validationMaxTemp) {
      return {
        success: false,
        error: `Invalid temperature: Value must be a valid number between ${facilitySettings.validationMinTemp}°C and ${facilitySettings.validationMaxTemp}°C.`
      };
    }

    const today = getTodayDateString();
    const existing = readingsRef.current.find(
      (r) => r.patientId === patientId && r.measurementDate === today
    );

    if (existing) {
      return {
        success: false,
        error: 'Temperature already recorded for this patient today. To update, please use the audited correction workflow.'
      };
    }

    const newReading: TemperatureReading = {
      id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      patientId,
      nurseId: currentUser.id,
      nurseName: currentUser.name,
      temperature: Number(temperature.toFixed(1)),
      unit: 'CELSIUS',
      measurementDate: today,
      measurementTimestamp: new Date().toISOString(),
      notes
    };

    readingsRef.current = [newReading, ...readingsRef.current];
    setTemperatureReadings(readingsRef.current);

    logAudit(
      'TEMPERATURE_RECORDED',
      `Temperature ${newReading.temperature.toFixed(1)}°C recorded for ${patient.name} (${patient.patientNumber}) in Room ${patient.roomNumber}. Notes: ${notes || 'None'}`,
      patient.id,
      patient.patientNumber
    );

    return { success: true };
  };

  // 2. Temperature Correction
  const correctTemperature = (
    readingId: string,
    correctedValue: number,
    reason: string
  ): { success: boolean; error?: string } => {
    if (currentRole !== 'NURSE' && currentRole !== 'ADMINISTRATOR') {
      return { success: false, error: 'Unauthorized: Only Nursing Staff or Facility Administrators may correct temperature entries.' };
    }

    if (!reason || reason.trim().length < 5) {
      return { success: false, error: 'Correction reason is mandatory (minimum 5 characters required for clinical audit compliance).' };
    }

    if (isNaN(correctedValue) || correctedValue < facilitySettings.validationMinTemp || correctedValue > facilitySettings.validationMaxTemp) {
      return {
        success: false,
        error: `Invalid corrected value: Must be between ${facilitySettings.validationMinTemp}°C and ${facilitySettings.validationMaxTemp}°C.`
      };
    }

    const reading = temperatureReadings.find((r) => r.id === readingId);
    if (!reading) {
      return { success: false, error: 'Temperature reading not found.' };
    }

    const patient = patients.find((p) => p.id === reading.patientId);
    const prevValue = reading.temperature;

    const correctionRecord = {
      correctionId: `corr-${Date.now()}`,
      previousValue: prevValue,
      correctedValue: Number(correctedValue.toFixed(1)),
      reason: reason.trim(),
      correctedBy: currentUser.name,
      userId: currentUser.id,
      timestamp: new Date().toISOString()
    };

    readingsRef.current = readingsRef.current.map((r) =>
      r.id === readingId
        ? {
            ...r,
            temperature: Number(correctedValue.toFixed(1)),
            isCorrected: true,
            correctionHistory: [...(r.correctionHistory || []), correctionRecord]
          }
        : r
    );
    setTemperatureReadings(readingsRef.current);

    logAudit(
      'TEMPERATURE_CORRECTED',
      `Temperature corrected for ${patient?.name || reading.patientId} from ${prevValue.toFixed(1)}°C to ${correctedValue.toFixed(1)}°C. Reason: ${reason}`,
      patient?.id,
      patient?.patientNumber,
      `${prevValue.toFixed(1)}°C`,
      `${correctedValue.toFixed(1)}°C`
    );

    return { success: true };
  };

  // 3. Complete Doctor Visit
  const completeDoctorVisit = (
    patientId: string,
    consultationNotes: string
  ): { success: boolean; error?: string } => {
    if (currentRole !== 'DOCTOR') {
      return { success: false, error: 'Unauthorized: Only attending physicians and doctors may sign off daily patient rounds.' };
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient || patient.status !== 'ACTIVE') {
      return { success: false, error: 'Patient is not currently active in the facility.' };
    }

    const today = getTodayDateString();
    const { status: roundStatus } = getPatientDailyDoctorRoundStatus(
      patientId,
      readingsRef.current,
      visitsRef.current,
      today
    );

    if (roundStatus === 'AWAITING_TEMPERATURE') {
      return {
        success: false,
        error:
          'Patient temperature has not been recorded today. Please ensure nursing measurement is completed before the doctor visit.'
      };
    }

    const existingVisit = visitsRef.current.find(
      (v) => v.patientId === patientId && v.visitDate === today
    );

    if (existingVisit || roundStatus === 'DOCTOR_VISIT_COMPLETED') {
      return {
        success: false,
        error: 'Doctor visit already completed for this patient today. Duplicate visits on the same calendar day are not permitted.'
      };
    }

    if (!consultationNotes || consultationNotes.trim().length < 5) {
      return { success: false, error: 'Clinical consultation notes are required before completing the daily round.' };
    }

    const newVisit: DoctorVisit = {
      id: `doc-visit-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      patientId,
      doctorId: currentUser.id,
      doctorName: currentUser.name,
      visitDate: today,
      visitTimestamp: new Date().toISOString(),
      consultationNotes: consultationNotes.trim(),
      status: 'COMPLETED'
    };

    visitsRef.current = [newVisit, ...visitsRef.current];
    setDoctorVisits(visitsRef.current);

    logAudit(
      'DOCTOR_VISIT_COMPLETED',
      `Daily doctor round completed for ${patient.name} (${patient.patientNumber}) by ${currentUser.name}. Notes: ${consultationNotes.trim()}`,
      patient.id,
      patient.patientNumber
    );

    return { success: true };
  };

  // 4. Recommend Discharge (Doctor only)
  const recommendDischarge = (
    patientId: string,
    notes: string
  ): { success: boolean; error?: string } => {
    if (currentRole !== 'DOCTOR') {
      return { success: false, error: 'Unauthorized: Only attending physicians may submit discharge recommendations.' };
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient || patient.status !== 'ACTIVE') {
      return { success: false, error: 'Patient is not active.' };
    }

    const evaluation = evaluateDischargeEligibility(patient, temperatureReadings, facilitySettings);
    if (!evaluation.isEligible) {
      return {
        success: false,
        error: `Ineligible: Patient does not meet the 3 full consecutive fever-free days criterion. (Current status: ${evaluation.summaryMessage})`
      };
    }

    // Check if already recommended
    const existing = dischargeRecommendations.find(
      (r) => r.patientId === patientId && r.status === 'PENDING_ADMIN_CONFIRMATION'
    );
    if (existing) {
      return { success: false, error: 'A discharge recommendation for this patient is already pending administrator confirmation.' };
    }

    const newRec: DischargeRecommendation = {
      id: `rec-${Date.now()}`,
      patientId,
      doctorId: currentUser.id,
      doctorName: currentUser.name,
      recommendationDate: getTodayDateString(),
      recommendationTimestamp: new Date().toISOString(),
      eligibilityEvidence: {
        feverThreshold: facilitySettings.feverThreshold,
        completedDaysChecked: evaluation.evidence.map((e) => ({
          date: e.date,
          temperature: e.temperature || 0,
          isFeverFree: e.isFeverFree
        })),
        consecutiveFeverFreeDays: evaluation.consecutiveFeverFreeDays
      },
      notes: notes.trim(),
      status: 'PENDING_ADMIN_CONFIRMATION'
    };

    setDischargeRecommendations((prev) => [newRec, ...prev]);
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, dischargeRecommendationId: newRec.id } : p))
    );

    logAudit(
      'DISCHARGE_RECOMMENDED',
      `Dr. ${currentUser.name} submitted discharge recommendation for ${patient.name} (${patient.patientNumber}) after completing 3 full fever-free days. Clinical notes: ${notes}`,
      patient.id,
      patient.patientNumber
    );

    return { success: true };
  };

  // 5. Confirm Discharge (Administrator only)
  const confirmDischarge = (
    patientId: string,
    recommendationId: string,
    summaryNotes: string
  ): { success: boolean; error?: string } => {
    if (currentRole !== 'ADMINISTRATOR') {
      return { success: false, error: 'Unauthorized: Only Facility Administrators may confirm patient discharges and release bed capacity.' };
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient || patient.status !== 'ACTIVE') {
      return { success: false, error: 'Patient is not active.' };
    }

    const recommendation = dischargeRecommendations.find((r) => r.id === recommendationId);
    if (!recommendation || recommendation.status !== 'PENDING_ADMIN_CONFIRMATION') {
      return {
        success: false,
        error: 'Discharge confirmation requires an active, approved doctor recommendation.'
      };
    }

    const today = getTodayDateString();
    const dischargeRecord: DischargeRecord = {
      id: `disch-${Date.now()}`,
      patientId,
      administratorId: currentUser.id,
      administratorName: currentUser.name,
      recommendationId,
      dischargeDate: today,
      dischargeTimestamp: new Date().toISOString(),
      summaryNotes: summaryNotes.trim(),
      releasedRoomNumber: patient.roomNumber
    };

    // Update patient status to DISCHARGED and final outcome to RECOVERED
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              status: 'DISCHARGED',
              dischargeDate: today,
              finalOutcome: 'RECOVERED',
              dischargeRecordId: dischargeRecord.id
            }
          : p
      )
    );

    // Update recommendation status
    setDischargeRecommendations((prev) =>
      prev.map((r) => (r.id === recommendationId ? { ...r, status: 'CONFIRMED' } : r))
    );

    setDischargeRecords((prev) => [dischargeRecord, ...prev]);

    // Record outcome
    const outcomeRecord: PatientOutcome = {
      id: `out-${Date.now()}`,
      patientId,
      outcome: 'RECOVERED',
      recordedBy: currentUser.name,
      recordedById: currentUser.id,
      outcomeDate: today,
      outcomeTimestamp: new Date().toISOString(),
      notes: `Discharged cured following 3-day fever free protocol. Room ${patient.roomNumber} released.`
    };
    setPatientOutcomes((prev) => [outcomeRecord, ...prev]);

    logAudit(
      'DISCHARGE_CONFIRMED',
      `Administrator ${currentUser.name} confirmed discharge for ${patient.name} (${patient.patientNumber}). Room ${patient.roomNumber} released for new admissions.`,
      patient.id,
      patient.patientNumber
    );

    logAudit(
      'OUTCOME_RECORDED',
      `Final outcome RECOVERED recorded for ${patient.name} (${patient.patientNumber}). Added to facility closed-case treatment success analytics.`,
      patient.id,
      patient.patientNumber
    );

    return { success: true };
  };

  // 6. Register Patient (Administrator only, capacity guarded)
  const registerPatient = (
    name: string,
    roomNumber: string,
    age: number,
    gender: 'MALE' | 'FEMALE' | 'OTHER',
    primaryCondition: string
  ): { success: boolean; error?: string; patient?: Patient } => {
    if (currentRole !== 'ADMINISTRATOR') {
      return { success: false, error: 'Unauthorized: Only Facility Administrators are permitted to admit and register new patients.' };
    }

    const activeCount = patients.filter((p) => p.status === 'ACTIVE').length;
    if (activeCount >= facilitySettings.maximumCapacity) {
      return {
        success: false,
        error: `Facility is at full capacity (${activeCount}/${facilitySettings.maximumCapacity} beds occupied). No beds are currently available for new admissions.`
      };
    }

    if (!name || name.trim().length < 2) {
      return { success: false, error: 'Patient full name is required.' };
    }

    if (!roomNumber || roomNumber.trim().length < 1) {
      return { success: false, error: 'Assigned room number is required.' };
    }

    // Check if room is already occupied by an active patient
    const roomTaken = patients.some((p) => p.status === 'ACTIVE' && p.roomNumber.toLowerCase() === roomNumber.trim().toLowerCase());
    if (roomTaken) {
      return { success: false, error: `Room ${roomNumber} is currently occupied by another active patient. Please assign an available room.` };
    }

    // Generate next unique patient number
    const nextSeq = patients.length + 1;
    const patientNumber = `QC-${String(nextSeq).padStart(3, '0')}`;
    const today = getTodayDateString();

    const newPatient: Patient = {
      id: `pat-${Date.now()}`,
      patientNumber,
      name: name.trim(),
      roomNumber: roomNumber.trim(),
      age: Number(age) || 30,
      gender,
      admissionDate: today,
      status: 'ACTIVE',
      primaryCondition: primaryCondition.trim() || 'Suspected Viral Infection - Admitted for Quarantine & Treatment'
    };

    setPatients((prev) => [newPatient, ...prev]);

    logAudit(
      'PATIENT_REGISTERED',
      `New patient ${newPatient.name} admitted with ID ${newPatient.patientNumber} to Room ${newPatient.roomNumber}. Facility active occupancy is now ${activeCount + 1}/${facilitySettings.maximumCapacity}.`,
      newPatient.id,
      newPatient.patientNumber
    );

    return { success: true, patient: newPatient };
  };

  // 7. Record Final Outcome (Administrator only)
  const recordPatientOutcome = (
    patientId: string,
    outcome: FinalOutcomeType,
    notes?: string
  ): { success: boolean; error?: string } => {
    if (currentRole !== 'ADMINISTRATOR') {
      return { success: false, error: 'Unauthorized: Only Facility Administrators may record closed-case treatment outcomes.' };
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      return { success: false, error: 'Patient record not found.' };
    }

    const today = getTodayDateString();

    // If patient was ACTIVE and outcome is DIED, update status to DECEASED and release bed
    if (patient.status === 'ACTIVE' && outcome === 'DIED') {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? { ...p, status: 'DECEASED', dischargeDate: today, finalOutcome: 'DIED' }
            : p
        )
      );
    }

    const newOutcome: PatientOutcome = {
      id: `out-${Date.now()}`,
      patientId,
      outcome,
      recordedBy: currentUser.name,
      recordedById: currentUser.id,
      outcomeDate: today,
      outcomeTimestamp: new Date().toISOString(),
      notes: notes || `Outcome recorded by ${currentUser.name}`
    };

    setPatientOutcomes((prev) => [newOutcome, ...prev]);

    logAudit(
      'OUTCOME_RECORDED',
      `Outcome '${outcome}' recorded for ${patient.name} (${patient.patientNumber}). Notes: ${notes || 'None'}`,
      patient.id,
      patient.patientNumber
    );

    return { success: true };
  };

  // 8. Update Facility Settings
  const updateFacilitySettings = (
    newSettings: Partial<FacilitySettings>
  ): { success: boolean; error?: string } => {
    if (currentRole !== 'ADMINISTRATOR') {
      return { success: false, error: 'Unauthorized: Only Facility Administrators may configure facility operating parameters.' };
    }

    const prevThreshold = facilitySettings.feverThreshold;
    const updated = {
      ...facilitySettings,
      ...newSettings,
      lastUpdatedBy: currentUser.name,
      lastUpdatedAt: new Date().toISOString()
    };

    setFacilitySettings(updated);

    if (newSettings.feverThreshold !== undefined && newSettings.feverThreshold !== prevThreshold) {
      logAudit(
        'FEVER_THRESHOLD_CHANGED',
        `Clinician-approved fever threshold updated by Administrator ${currentUser.name} from ${prevThreshold}°C to ${newSettings.feverThreshold}°C.`,
        undefined,
        undefined,
        `${prevThreshold}°C`,
        `${newSettings.feverThreshold}°C`
      );
    }

    return { success: true };
  };

  // 9. Reset Demo Data
  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    const seed = generateSeedData();
    readingsRef.current = seed.temperatureReadings;
    visitsRef.current = seed.doctorVisits;
    setPatients(seed.patients);
    setTemperatureReadings(seed.temperatureReadings);
    setDoctorVisits(seed.doctorVisits);
    setDischargeRecommendations([]);
    setDischargeRecords([]);
    setPatientOutcomes(seed.patientOutcomes);
    setFacilitySettings(INITIAL_FACILITY_SETTINGS);
    setAuditLogs([
      {
        id: `log-reset-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentRole,
        eventType: 'DEMO_DATA_RESET',
        eventTimestamp: new Date().toISOString(),
        eventDetails: 'Demo data was reset to baseline factory state: 74 active patients, 100% capacity.'
      },
      ...seed.auditLogs
    ]);
  };

  // Computed Operational Metrics
  const metrics = useMemo(() => {
    const today = getTodayDateString();
    const activeList = patients.filter((p) => p.status === 'ACTIVE');
    const totalActive = activeList.length;
    const occupiedBeds = totalActive;
    const availableBeds = Math.max(0, facilitySettings.maximumCapacity - occupiedBeds);
    const isCapacityFull = occupiedBeds >= facilitySettings.maximumCapacity;

    let tempsTakenCount = 0;
    let visitsDoneCount = 0;
    let feverCount = 0;
    let readyForVisitCount = 0;
    let eligibleCount = 0;

    activeList.forEach((patient) => {
      const { status: tempStatus, todayReading } = getPatientDailyMeasurementStatus(
        patient.id,
        temperatureReadings,
        today
      );

      if (tempStatus === 'COMPLETED' && todayReading) {
        tempsTakenCount++;
        if (
          facilitySettings.isFeverThresholdConfigured &&
          todayReading.temperature >= facilitySettings.feverThreshold
        ) {
          feverCount++;
        }
      }

      const { status: roundStatus } = getPatientDailyDoctorRoundStatus(
        patient.id,
        temperatureReadings,
        doctorVisits,
        today
      );

      if (roundStatus === 'DOCTOR_VISIT_COMPLETED') {
        visitsDoneCount++;
      } else if (roundStatus === 'READY_FOR_DOCTOR_VISIT') {
        readyForVisitCount++;
      }

      const evaluation = evaluateDischargeEligibility(patient, temperatureReadings, facilitySettings);
      if (evaluation.isEligible) {
        eligibleCount++;
      }
    });

    const pendingTemps = totalActive - tempsTakenCount;
    const pendingVisits = totalActive - visitsDoneCount;

    const pendingRecsCount = dischargeRecommendations.filter(
      (r) => r.status === 'PENDING_ADMIN_CONFIRMATION'
    ).length;

    // Closed Cases Analytics
    const totalClosed = patientOutcomes.length;
    const recoveries = patientOutcomes.filter((o) => o.outcome === 'RECOVERED').length;
    const deaths = patientOutcomes.filter((o) => o.outcome === 'DIED').length;

    const mortalityRate = totalClosed > 0 ? Number(((deaths / totalClosed) * 100).toFixed(1)) : null;
    const treatmentSuccessRate = totalClosed > 0 ? Number(((recoveries / totalClosed) * 100).toFixed(1)) : null;

    const isMortalityExceeded =
      mortalityRate !== null && mortalityRate > facilitySettings.mortalityBenchmark;
    const isSuccessBelowBenchmark =
      treatmentSuccessRate !== null && treatmentSuccessRate < facilitySettings.successBenchmark;

    return {
      totalActivePatients: totalActive,
      occupiedBeds,
      availableBeds,
      isCapacityFull,
      temperaturesRecordedToday: tempsTakenCount,
      pendingTemperaturesToday: pendingTemps,
      doctorVisitsCompletedToday: visitsDoneCount,
      pendingDoctorVisitsToday: pendingVisits,
      readyForDoctorVisitToday: readyForVisitCount,
      activePatientsWithFeverToday: feverCount,
      dischargeEligibleCount: eligibleCount,
      pendingDischargeRecommendationsCount: pendingRecsCount,
      totalClosedCases: totalClosed,
      recoveriesCount: recoveries,
      deathsCount: deaths,
      mortalityRate,
      treatmentSuccessRate,
      isMortalityExceeded,
      isSuccessBelowBenchmark
    };
  }, [
    patients,
    temperatureReadings,
    doctorVisits,
    dischargeRecommendations,
    patientOutcomes,
    facilitySettings
  ]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        currentScreen,
        selectedPatientId,
        switchRole,
        navigateTo,
        patients,
        temperatureReadings,
        doctorVisits,
        dischargeRecommendations,
        dischargeRecords,
        patientOutcomes,
        facilitySettings,
        auditLogs,
        recordTemperature,
        correctTemperature,
        completeDoctorVisit,
        recommendDischarge,
        confirmDischarge,
        registerPatient,
        recordPatientOutcome,
        updateFacilitySettings,
        resetDemoData,
        metrics
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
