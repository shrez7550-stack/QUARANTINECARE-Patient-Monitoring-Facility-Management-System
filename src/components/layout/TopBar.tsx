'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  RefreshCw,
  Shield,
  ShieldCheck,
  Stethoscope,
  Thermometer,
  Users
} from 'lucide-react';
import { AcceptanceTestRunnerModal } from '@/components/common/AcceptanceTestRunnerModal';

export function TopBar() {
  const {
    currentRole,
    currentUser,
    switchRole,
    metrics,
    resetDemoData,
    navigateTo,
    currentScreen
  } = useApp();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);

  const handlePortalSwitch = (role: UserRole) => {
    switchRole(role);
    if (role === 'NURSE') {
      navigateTo('NURSE_DASHBOARD');
    } else if (role === 'DOCTOR') {
      navigateTo('DOCTOR_DASHBOARD');
    } else {
      navigateTo('ADMIN_DASHBOARD');
    }
  };

  const roles: { role: UserRole; label: string; icon: any; desc: string; badge: string }[] = [
    {
      role: 'NURSE',
      label: 'Nurse Sarah Jenkins, RN',
      icon: Thermometer,
      desc: 'Triage & Temperature Tracking',
      badge: `${metrics.pendingTemperaturesToday} Pending Temps`
    },
    {
      role: 'DOCTOR',
      label: 'Dr. Robert Chen, MD',
      icon: Stethoscope,
      desc: 'Rounds & Discharge Eligibility',
      badge: `${metrics.readyForDoctorVisitToday} Ready for Round`
    },
    {
      role: 'ADMINISTRATOR',
      label: 'Maria Santos, MHA',
      icon: Shield,
      desc: 'Facility Operations & Outcomes',
      badge: `${metrics.occupiedBeds}/74 Capacity`
    }
  ];

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 shadow-sm">
        {/* Left: Branding & Capacity */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => navigateTo('GENERAL_DASHBOARD')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 tracking-tight text-lg">
                  QUARANTINE<span className="text-blue-600">CARE</span>
                </span>
                <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200 tracking-wide uppercase">
                  Hospital System
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Patient Monitoring & Facility Management
              </p>
            </div>
          </div>

          <div className="hidden xl:block h-7 w-px bg-slate-200 mx-2" />

          {/* Bed Capacity Pill */}
          <div className="hidden lg:flex items-center gap-2 text-xs">
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold border ${
                metrics.isCapacityFull
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>
                {metrics.occupiedBeds}/74 Beds Occupied
                {metrics.isCapacityFull ? ' (FULL)' : ` (${metrics.availableBeds} Available)`}
              </span>
            </div>

            {metrics.isMortalityExceeded && (
              <div className="flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full font-medium">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                <span>Mortality: {metrics.mortalityRate}% (&gt;15% Benchmark)</span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Role Section Portal Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
          <button
            onClick={() => handlePortalSwitch('NURSE')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentRole === 'NURSE'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Thermometer className="h-3.5 w-3.5" />
            <span>Nurse Section</span>
            {metrics.pendingTemperaturesToday > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  currentRole === 'NURSE'
                    ? 'bg-blue-800 text-blue-100'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                {metrics.pendingTemperaturesToday}
              </span>
            )}
          </button>

          <button
            onClick={() => handlePortalSwitch('DOCTOR')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentRole === 'DOCTOR'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Doctor Section</span>
            {metrics.readyForDoctorVisitToday > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  currentRole === 'DOCTOR'
                    ? 'bg-emerald-800 text-emerald-100'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                {metrics.readyForDoctorVisitToday}
              </span>
            )}
          </button>

          <button
            onClick={() => handlePortalSwitch('ADMINISTRATOR')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentRole === 'ADMINISTRATOR'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Admin Section</span>
            {metrics.pendingDischargeRecommendationsCount > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  currentRole === 'ADMINISTRATOR'
                    ? 'bg-purple-800 text-purple-100'
                    : 'bg-purple-100 text-purple-800 border border-purple-200'
                }`}
              >
                {metrics.pendingDischargeRecommendationsCount}
              </span>
            )}
          </button>
        </div>

        {/* Right: Operational Actions & User Profile */}
        <div className="flex items-center gap-2.5">
          {/* Acceptance Test Runner */}
          <button
            onClick={() => setShowTestModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all"
            title="Execute automated verification test suite"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span className="hidden md:inline">Run System Tests</span>
          </button>

          {/* Reset Demo Data Button */}
          <button
            onClick={() => setShowResetConfirm(true)}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-all"
            title="Reset demo data to 74 patients full capacity"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          {/* User Profile Pill */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 transition-all text-left"
            >
              <div
                className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs text-white ${
                  currentRole === 'NURSE'
                    ? 'bg-blue-600'
                    : currentRole === 'DOCTOR'
                    ? 'bg-emerald-600'
                    : 'bg-purple-600'
                }`}
              >
                {currentUser.avatarInitials}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-bold text-slate-900 block leading-tight truncate max-w-[120px]">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-slate-500 block leading-none font-semibold">
                  {currentUser.title}
                </span>
              </div>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {showRoleMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowRoleMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Active User Profile
                    </p>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                  </div>

                  <div className="p-1.5 space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-2 py-1">
                      Switch Role Portal
                    </p>
                    {roles.map((r) => {
                      const Icon = r.icon;
                      const isSelected = currentRole === r.role;
                      return (
                        <button
                          key={r.role}
                          onClick={() => {
                            handlePortalSwitch(r.role);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs font-semibold transition-all ${
                            isSelected
                              ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-slate-500" />
                            <span>{r.label}</span>
                          </div>
                          {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <RefreshCw className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Reset Demo Data to Initial State?</h3>
            <p className="text-sm text-slate-600 mt-2">
              This will restore the factory demonstration state:
            </p>
            <ul className="text-xs text-slate-600 mt-3 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <li>• Exactly 74 active patients (100% capacity, 0 available beds)</li>
              <li>• QC-001 awaiting temperature today</li>
              <li>• QC-002 temperature recorded today (ready for doctor round)</li>
              <li>• QC-003 with 3 consecutive fever-free days (eligible for discharge)</li>
              <li>• QC-004 fever spike demonstration (streak reset)</li>
              <li>• QC-005 missing record demonstration (streak broken)</li>
            </ul>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetDemoData();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Acceptance Test Runner Modal */}
      {showTestModal && (
        <AcceptanceTestRunnerModal onClose={() => setShowTestModal(false)} />
      )}
    </>
  );
}
