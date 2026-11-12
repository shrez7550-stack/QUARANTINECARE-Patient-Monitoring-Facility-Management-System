'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { NavigationScreen, UserRole } from '@/types';
import {
  Activity,
  BarChart3,
  CalendarCheck,
  CheckCircle,
  FileCheck,
  HeartPulse,
  History,
  LayoutDashboard,
  Settings,
  Shield,
  ShieldAlert,
  Stethoscope,
  Thermometer,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';

export function Sidebar() {
  const { currentScreen, navigateTo, currentRole, switchRole, metrics, facilitySettings } = useApp();

  const handleDepartmentSwitch = (role: UserRole) => {
    switchRole(role);
    if (role === 'NURSE') navigateTo('NURSE_DASHBOARD');
    else if (role === 'DOCTOR') navigateTo('DOCTOR_DASHBOARD');
    else navigateTo('ADMIN_DASHBOARD');
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none flex-shrink-0 text-slate-200">
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar">
        {/* Active Department Banner Card */}
        <div className="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Active Department
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                currentRole === 'NURSE'
                  ? 'bg-blue-900/70 text-blue-300 border border-blue-500/30'
                  : currentRole === 'DOCTOR'
                  ? 'bg-emerald-900/70 text-emerald-300 border border-emerald-500/30'
                  : 'bg-purple-900/70 text-purple-300 border border-purple-500/30'
              }`}
            >
              {currentRole} PORTAL
            </span>
          </div>
          <p className="text-xs font-bold text-white mt-1.5 truncate">
            {currentRole === 'NURSE'
              ? 'Nursing & Vitals Station'
              : currentRole === 'DOCTOR'
              ? 'Physician Rounds Station'
              : 'Facility Administration & Ops'}
          </p>
        </div>

        {/* 1. ACTIVE PORTAL WORKSPACE MENUS */}
        {currentRole === 'NURSE' && (
          <div>
            <div className="px-3 mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                Nursing Workspace
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">Triage & Temps</span>
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => navigateTo('NURSE_DASHBOARD')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'NURSE_DASHBOARD'
                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Activity className="h-4 w-4" />
                  <span>Nursing Overview</span>
                </div>
              </button>

              <button
                onClick={() => navigateTo('DAILY_TEMPERATURE_QUEUE')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'DAILY_TEMPERATURE_QUEUE'
                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Thermometer className="h-4 w-4" />
                  <span>Daily Temp Queue</span>
                </div>
                {metrics.pendingTemperaturesToday > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {metrics.pendingTemperaturesToday} Pending
                  </span>
                )}
              </button>

              <button
                onClick={() => navigateTo('TEMPERATURE_HISTORY')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'TEMPERATURE_HISTORY'
                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <HeartPulse className="h-4 w-4" />
                  <span>Temp Logs & Curves</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {currentRole === 'DOCTOR' && (
          <div>
            <div className="px-3 mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Physician Workspace
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">Rounds & Cure</span>
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => navigateTo('DOCTOR_DASHBOARD')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'DOCTOR_DASHBOARD'
                    ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Activity className="h-4 w-4" />
                  <span>Doctor Dashboard</span>
                </div>
              </button>

              <button
                onClick={() => navigateTo('DAILY_DOCTOR_ROUNDS')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'DAILY_DOCTOR_ROUNDS'
                    ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CalendarCheck className="h-4 w-4" />
                  <span>Bedside Rounds Queue</span>
                </div>
                {metrics.readyForDoctorVisitToday > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {metrics.readyForDoctorVisitToday} Ready
                  </span>
                )}
              </button>

              <button
                onClick={() => navigateTo('DISCHARGE_ELIGIBILITY')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'DISCHARGE_ELIGIBILITY'
                    ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="h-4 w-4" />
                  <span>3-Day Fever-Free Review</span>
                </div>
                {metrics.dischargeEligibleCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {metrics.dischargeEligibleCount} Cured
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        {currentRole === 'ADMINISTRATOR' && (
          <div>
            <div className="px-3 mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                Administration Workspace
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">Capacity & Ops</span>
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => navigateTo('ADMIN_DASHBOARD')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'ADMIN_DASHBOARD'
                    ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <BarChart3 className="h-4 w-4" />
                  <span>Admin Command Overview</span>
                </div>
              </button>

              <button
                onClick={() => navigateTo('PATIENT_ADMISSIONS')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'PATIENT_ADMISSIONS'
                    ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserPlus className="h-4 w-4" />
                  <span>Admissions & Capacity</span>
                </div>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    metrics.isCapacityFull
                      ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {metrics.isCapacityFull ? 'FULL (74)' : `${metrics.availableBeds} Free`}
                </span>
              </button>

              <button
                onClick={() => navigateTo('DISCHARGE_MANAGEMENT')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'DISCHARGE_MANAGEMENT'
                    ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="h-4 w-4" />
                  <span>Discharge Confirmations</span>
                </div>
                {metrics.pendingDischargeRecommendationsCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {metrics.pendingDischargeRecommendationsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => navigateTo('TREATMENT_OUTCOMES')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'TREATMENT_OUTCOMES'
                    ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Outcomes & Benchmarks</span>
                </div>
                {metrics.isMortalityExceeded && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                    Alert
                  </span>
                )}
              </button>

              <button
                onClick={() => navigateTo('FACILITY_SETTINGS')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentScreen === 'FACILITY_SETTINGS'
                    ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="h-4 w-4" />
                  <span>Facility Settings</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* 2. GENERAL FACILITY CLINICAL REGISTRY */}
        <div>
          <div className="px-3 mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Facility Registry
            </span>
            <span className="text-[10px] text-slate-500 font-semibold">Master Records</span>
          </div>
          <div className="space-y-0.5">
            <button
              onClick={() => navigateTo('GENERAL_DASHBOARD')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentScreen === 'GENERAL_DASHBOARD'
                  ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="h-4 w-4" />
                <span>Facility Command Center</span>
              </div>
            </button>

            <button
              onClick={() => navigateTo('PATIENT_DIRECTORY')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentScreen === 'PATIENT_DIRECTORY' || currentScreen === 'PATIENT_DETAILS'
                  ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4" />
                <span>Patient Directory & Census</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                {metrics.occupiedBeds} Active
              </span>
            </button>

            <button
              onClick={() => navigateTo('ACTIVITY_LOG')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentScreen === 'ACTIVITY_LOG'
                  ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <History className="h-4 w-4" />
                <span>Compliance & Audit Trail</span>
              </div>
            </button>
          </div>
        </div>

        {/* 3. SWITCH DEPARTMENT QUICK SHORTCUTS */}
        <div>
          <div className="px-3 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Switch Department
            </span>
          </div>
          <div className="space-y-1">
            {currentRole !== 'NURSE' && (
              <button
                onClick={() => handleDepartmentSwitch('NURSE')}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-800/40 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700/50 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Thermometer className="h-3.5 w-3.5 text-blue-400" />
                  <span>Go to Nurse Section</span>
                </div>
                <span className="text-[10px] text-slate-500">&rarr;</span>
              </button>
            )}

            {currentRole !== 'DOCTOR' && (
              <button
                onClick={() => handleDepartmentSwitch('DOCTOR')}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-800/40 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700/50 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Stethoscope className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Go to Doctor Section</span>
                </div>
                <span className="text-[10px] text-slate-500">&rarr;</span>
              </button>
            )}

            {currentRole !== 'ADMINISTRATOR' && (
              <button
                onClick={() => handleDepartmentSwitch('ADMINISTRATOR')}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-800/40 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700/50 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Shield className="h-3.5 w-3.5 text-purple-400" />
                  <span>Go to Admin Section</span>
                </div>
                <span className="text-[10px] text-slate-500">&rarr;</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar Footer: Bed Capacity Gauge */}
      <div className="p-3.5 bg-slate-950/90 border-t border-slate-800 text-[11px] text-slate-400 space-y-2">
        <div className="flex items-center justify-between font-medium">
          <span>Bed Capacity</span>
          <span className={metrics.isCapacityFull ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
            {metrics.occupiedBeds} / 74 Beds
          </span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              metrics.isCapacityFull ? 'bg-red-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${(metrics.occupiedBeds / 74) * 100}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
          <span>Fever threshold:</span>
          <span className="font-semibold text-slate-300">{facilitySettings.feverThreshold}°C</span>
        </div>
      </div>
    </aside>
  );
}
