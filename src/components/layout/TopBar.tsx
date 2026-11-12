'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  Clock,
  Flame,
  HelpCircle,
  RefreshCw,
  Shield,
  Stethoscope,
  UserCheck,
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

  const roles: { role: UserRole; label: string; icon: any; desc: string; badge: string }[] = [
    {
      role: 'NURSE',
      label: 'Nurse Sarah Jenkins',
      icon: Activity,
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
      <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-6 shadow-sm">
        {/* Left: Branding & Page title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 tracking-tight text-lg">QUARANTINE<span className="text-blue-600">CARE</span></span>
                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200 tracking-wide uppercase">
                  v1.0 • Demo
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Patient Monitoring & Facility Management</p>
            </div>
          </div>

          <div className="hidden lg:block h-8 w-px bg-slate-200 mx-2" />

          {/* Quick Capacity Pill */}
          <div className="hidden md:flex items-center gap-2 text-xs">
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
              <div className="flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full font-medium animate-pulse">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                <span>Mortality: {metrics.mortalityRate}% (&gt;15% Benchmark)</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions, Role Switcher, Assessment & Reset */}
        <div className="flex items-center gap-3">
          {/* TPM Assessment Solution Button */}
          <button
            onClick={() => navigateTo('TPM_ASSESSMENT_HUB')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              currentScreen === 'TPM_ASSESSMENT_HUB'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 ring-2 ring-indigo-300'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
            }`}
            title="View FactWise Technical Product Manager Assessment answers (Q1-Q4)"
          >
            <Award className="h-4 w-4" />
            <span className="hidden sm:inline">FactWise TPM Q1-Q4</span>
          </button>

          {/* Acceptance Test Runner Modal Button */}
          <button
            onClick={() => setShowTestModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-all"
            title="Execute interactive acceptance test suite"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span className="hidden sm:inline">Verify Tests (1-12)</span>
          </button>

          {/* Reset Demo Data Button */}
          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition-all"
            title="Reset demo data to 74 patients full capacity"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reset Demo</span>
          </button>

          {/* Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 transition-all text-left"
            >
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs text-white ${
                  currentRole === 'NURSE'
                    ? 'bg-blue-600'
                    : currentRole === 'DOCTOR'
                    ? 'bg-emerald-600'
                    : 'bg-purple-600'
                }`}
              >
                {currentUser.avatarInitials}
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-900">{currentUser.name}</span>
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      currentRole === 'NURSE'
                        ? 'bg-blue-500'
                        : currentRole === 'DOCTOR'
                        ? 'bg-emerald-500'
                        : 'bg-purple-500'
                    }`}
                  />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                    Role: {currentRole}
                  </span>
                </div>
              </div>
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
                      Switch Role (Demo Mode)
                    </p>
                    <p className="text-xs text-slate-500">
                      Evaluator can freely switch roles to test specific permissions & workflows.
                    </p>
                  </div>

                  <div className="space-y-1">
                    {roles.map((r) => {
                      const Icon = r.icon;
                      const isSelected = currentRole === r.role;
                      return (
                        <button
                          key={r.role}
                          onClick={() => {
                            switchRole(r.role);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full flex items-start gap-3 p-2.5 rounded-lg text-left transition-all ${
                            isSelected
                              ? 'bg-blue-50 text-blue-900 border border-blue-200'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div
                            className={`p-1.5 rounded-md mt-0.5 ${
                              r.role === 'NURSE'
                                ? 'bg-blue-100 text-blue-700'
                                : r.role === 'DOCTOR'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-purple-100 text-purple-700'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold truncate">{r.label}</span>
                              {isSelected && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500">{r.desc}</p>
                            <span className="inline-block mt-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {r.badge}
                            </span>
                          </div>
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
              <li>• QC-001 awaiting temperature today (ready for Test 1 & 2)</li>
              <li>• QC-002 temperature recorded today (ready for Test 3 & 4)</li>
              <li>• QC-003 with 3 consecutive fever-free days (ready for Test 5 & 8)</li>
              <li>• QC-004 fever spike demonstration (ready for Test 6)</li>
              <li>• QC-005 missing record demonstration (ready for Test 7)</li>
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
