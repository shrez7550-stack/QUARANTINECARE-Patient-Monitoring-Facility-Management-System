'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { NavigationScreen } from '@/types';
import {
  Activity,
  AlertCircle,
  Award,
  BarChart3,
  CalendarCheck,
  CheckCircle,
  Clock,
  FileText,
  HeartPulse,
  History,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldAlert,
  Stethoscope,
  Thermometer,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';

interface NavItem {
  id: NavigationScreen;
  label: string;
  icon: any;
  badge?: string | number;
  badgeVariant?: 'default' | 'warning' | 'danger' | 'success';
  section: 'GENERAL' | 'NURSE' | 'DOCTOR' | 'ADMIN' | 'ASSESSMENT';
}

export function Sidebar() {
  const { currentScreen, navigateTo, currentRole, metrics, facilitySettings } = useApp();

  const navItems: NavItem[] = [
    // General
    {
      id: 'GENERAL_DASHBOARD',
      label: 'Facility Overview',
      icon: LayoutDashboard,
      section: 'GENERAL'
    },
    {
      id: 'PATIENT_DIRECTORY',
      label: 'Patient Directory',
      icon: Users,
      badge: `${metrics.occupiedBeds} Active`,
      section: 'GENERAL'
    },
    {
      id: 'ACTIVITY_LOG',
      label: 'Activity & Audit Log',
      icon: History,
      section: 'GENERAL'
    },

    // Nurse
    {
      id: 'NURSE_DASHBOARD',
      label: 'Nursing Dashboard',
      icon: Activity,
      section: 'NURSE'
    },
    {
      id: 'DAILY_TEMPERATURE_QUEUE',
      label: 'Daily Temp Queue',
      icon: Thermometer,
      badge: metrics.pendingTemperaturesToday,
      badgeVariant: metrics.pendingTemperaturesToday > 0 ? 'warning' : 'success',
      section: 'NURSE'
    },
    {
      id: 'TEMPERATURE_HISTORY',
      label: 'Temp History & Trends',
      icon: HeartPulse,
      section: 'NURSE'
    },

    // Doctor
    {
      id: 'DOCTOR_DASHBOARD',
      label: 'Doctor Dashboard',
      icon: Stethoscope,
      section: 'DOCTOR'
    },
    {
      id: 'DAILY_DOCTOR_ROUNDS',
      label: 'Daily Doctor Rounds',
      icon: CalendarCheck,
      badge: metrics.readyForDoctorVisitToday,
      badgeVariant: metrics.readyForDoctorVisitToday > 0 ? 'warning' : 'success',
      section: 'DOCTOR'
    },
    {
      id: 'DISCHARGE_ELIGIBILITY',
      label: 'Discharge Eligibility',
      icon: CheckCircle,
      badge: metrics.dischargeEligibleCount > 0 ? `${metrics.dischargeEligibleCount} Ready` : undefined,
      badgeVariant: 'success',
      section: 'DOCTOR'
    },

    // Admin
    {
      id: 'ADMIN_DASHBOARD',
      label: 'Admin Operations',
      icon: BarChart3,
      section: 'ADMIN'
    },
    {
      id: 'PATIENT_ADMISSIONS',
      label: 'Admissions & Capacity',
      icon: UserPlus,
      badge: metrics.isCapacityFull ? 'FULL' : `${metrics.availableBeds} Free`,
      badgeVariant: metrics.isCapacityFull ? 'danger' : 'success',
      section: 'ADMIN'
    },
    {
      id: 'DISCHARGE_MANAGEMENT',
      label: 'Discharge Queue',
      icon: UserCheck,
      badge: metrics.pendingDischargeRecommendationsCount > 0 ? metrics.pendingDischargeRecommendationsCount : undefined,
      badgeVariant: 'warning',
      section: 'ADMIN'
    },
    {
      id: 'TREATMENT_OUTCOMES',
      label: 'Outcomes & Analytics',
      icon: ShieldAlert,
      badge: metrics.isMortalityExceeded ? 'Alert' : undefined,
      badgeVariant: 'danger',
      section: 'ADMIN'
    },
    {
      id: 'FACILITY_SETTINGS',
      label: 'Facility Settings',
      icon: Settings,
      section: 'ADMIN'
    },

    // Assessment Hub
    {
      id: 'TPM_ASSESSMENT_HUB',
      label: 'FactWise TPM Hub',
      icon: Award,
      badge: 'Q1-Q4',
      badgeVariant: 'default',
      section: 'ASSESSMENT'
    }
  ];

  // Helper for badge styling
  const getBadgeClass = (variant?: 'default' | 'warning' | 'danger' | 'success') => {
    switch (variant) {
      case 'danger':
        return 'bg-red-500/20 text-red-300 border border-red-500/30';
      case 'warning':
        return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
      case 'success':
        return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
      default:
        return 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
    }
  };

  const renderSection = (title: string, items: NavItem[], highlightBadge?: string) => {
    return (
      <div className="mb-4">
        <div className="px-3 mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {title}
          </span>
          {highlightBadge && (
            <span className="text-[10px] font-semibold text-slate-400">{highlightBadge}</span>
          )}
        </div>
        <div className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                      isActive ? 'bg-white/20 text-white' : getBadgeClass(item.badgeVariant)
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none flex-shrink-0 text-slate-200">
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2 custom-scrollbar">
        {/* Active Role Quick Context Card */}
        <div className="mb-4 p-3 rounded-xl bg-slate-800/90 border border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Current Active View
            </span>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                currentRole === 'NURSE'
                  ? 'bg-blue-900/60 text-blue-300 border border-blue-500/30'
                  : currentRole === 'DOCTOR'
                  ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/30'
                  : 'bg-purple-900/60 text-purple-300 border border-purple-500/30'
              }`}
            >
              {currentRole}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-200 mt-1 truncate">
            {currentRole === 'NURSE'
              ? 'Nursing & Measurement Workflow'
              : currentRole === 'DOCTOR'
              ? 'Physician Rounds & Discharge'
              : 'Facility Administration & Ops'}
          </p>
        </div>

        {/* Sections */}
        {renderSection('Facility General', navItems.filter((i) => i.section === 'GENERAL'))}
        
        {renderSection(
          'Nursing Workflow',
          navItems.filter((i) => i.section === 'NURSE'),
          currentRole === 'NURSE' ? 'Active Role' : undefined
        )}

        {renderSection(
          'Doctor Workflow',
          navItems.filter((i) => i.section === 'DOCTOR'),
          currentRole === 'DOCTOR' ? 'Active Role' : undefined
        )}

        {renderSection(
          'Administration',
          navItems.filter((i) => i.section === 'ADMIN'),
          currentRole === 'ADMINISTRATOR' ? 'Active Role' : undefined
        )}

        {renderSection(
          'Evaluation & Assessment',
          navItems.filter((i) => i.section === 'ASSESSMENT')
        )}
      </div>

      {/* Sidebar Footer: Clinical Notice & Capacity Gauge */}
      <div className="p-3 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-400 space-y-2">
        <div className="flex items-center justify-between font-medium">
          <span>Bed Capacity</span>
          <span className={metrics.isCapacityFull ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
            {metrics.occupiedBeds} / 74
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
        <div className="pt-1 text-[10px] text-slate-500 leading-tight">
          Clinical fever threshold: <span className="font-semibold text-slate-300">{facilitySettings.feverThreshold}°C</span>
        </div>
      </div>
    </aside>
  );
}
