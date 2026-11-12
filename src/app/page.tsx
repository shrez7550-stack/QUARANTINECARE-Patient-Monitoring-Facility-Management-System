'use client';

import React from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { TopBar } from '@/components/layout/TopBar';
import { Sidebar } from '@/components/layout/Sidebar';

// Screens
import { GeneralDashboardScreen } from '@/components/screens/GeneralDashboardScreen';
import { NurseDashboardScreen } from '@/components/screens/NurseDashboardScreen';
import { DailyTemperatureQueueScreen } from '@/components/screens/DailyTemperatureQueueScreen';
import { TemperatureHistoryScreen } from '@/components/screens/TemperatureHistoryScreen';
import { DoctorDashboardScreen } from '@/components/screens/DoctorDashboardScreen';
import { DailyDoctorRoundsScreen } from '@/components/screens/DailyDoctorRoundsScreen';
import { DischargeEligibilityScreen } from '@/components/screens/DischargeEligibilityScreen';
import { AdminDashboardScreen } from '@/components/screens/AdminDashboardScreen';
import { PatientAdmissionsScreen } from '@/components/screens/PatientAdmissionsScreen';
import { DischargeManagementScreen } from '@/components/screens/DischargeManagementScreen';
import { TreatmentOutcomesScreen } from '@/components/screens/TreatmentOutcomesScreen';
import { FacilitySettingsScreen } from '@/components/screens/FacilitySettingsScreen';
import { AuditLogScreen } from '@/components/screens/AuditLogScreen';
import { PatientDirectoryScreen } from '@/components/screens/PatientDirectoryScreen';
import { PatientDetailScreen } from '@/components/screens/PatientDetailScreen';
import { TpmAssessmentScreen } from '@/components/screens/TpmAssessmentScreen';

function MainAppShell() {
  const { currentScreen } = useApp();

  const renderScreen = () => {
    switch (currentScreen) {
      case 'GENERAL_DASHBOARD':
        return <GeneralDashboardScreen />;
      case 'NURSE_DASHBOARD':
        return <NurseDashboardScreen />;
      case 'DAILY_TEMPERATURE_QUEUE':
        return <DailyTemperatureQueueScreen />;
      case 'TEMPERATURE_HISTORY':
        return <TemperatureHistoryScreen />;
      case 'DOCTOR_DASHBOARD':
        return <DoctorDashboardScreen />;
      case 'DAILY_DOCTOR_ROUNDS':
        return <DailyDoctorRoundsScreen />;
      case 'DISCHARGE_ELIGIBILITY':
        return <DischargeEligibilityScreen />;
      case 'ADMIN_DASHBOARD':
        return <AdminDashboardScreen />;
      case 'PATIENT_ADMISSIONS':
        return <PatientAdmissionsScreen />;
      case 'DISCHARGE_MANAGEMENT':
        return <DischargeManagementScreen />;
      case 'TREATMENT_OUTCOMES':
        return <TreatmentOutcomesScreen />;
      case 'FACILITY_SETTINGS':
        return <FacilitySettingsScreen />;
      case 'ACTIVITY_LOG':
        return <AuditLogScreen />;
      case 'PATIENT_DIRECTORY':
        return <PatientDirectoryScreen />;
      case 'PATIENT_DETAILS':
        return <PatientDetailScreen />;
      case 'TPM_ASSESSMENT_HUB':
        return <TpmAssessmentScreen />;
      default:
        return <GeneralDashboardScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-blue-600 selection:text-white">
      <TopBar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {renderScreen()}
        </main>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <MainAppShell />
    </AppProvider>
  );
}
