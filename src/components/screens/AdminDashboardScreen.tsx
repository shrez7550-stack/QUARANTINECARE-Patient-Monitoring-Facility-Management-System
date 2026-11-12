'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Award,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartPulse,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  ShieldAlert,
  Stethoscope,
  Thermometer,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';
import { getTodayDateString } from '@/lib/dateUtils';

export function AdminDashboardScreen() {
  const { metrics, facilitySettings, navigateTo, currentUser } = useApp();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-purple-500/30 text-purple-200 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-purple-400/30">
              Facility Executive Administration
            </span>
            <span className="text-purple-200 text-xs">Director: {currentUser.name}</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Facility Capacity & Clinical Operations Command</h1>
          <p className="text-xs text-purple-200 mt-1 max-w-2xl leading-relaxed">
            Managing 74-bed viral quarantine occupancy, discharge confirmations, admissions throttling, and surveillance against the 15% mortality and 85% treatment success benchmarks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateTo('PATIENT_ADMISSIONS')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
              metrics.isCapacityFull
                ? 'bg-red-600/80 hover:bg-red-600 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>{metrics.isCapacityFull ? 'Capacity Full (74/74)' : 'Admit Patient (Bed Free)'}</span>
          </button>
          <button
            onClick={() => navigateTo('DISCHARGE_MANAGEMENT')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <UserCheck className="h-4 w-4" />
            <span>Discharges ({metrics.pendingDischargeRecommendationsCount})</span>
          </button>
        </div>
      </div>

      {/* Critical Benchmark Violations Alerts */}
      {metrics.isMortalityExceeded && (
        <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 text-red-900 shadow-sm flex items-start gap-3">
          <AlertOctagon className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-red-950 uppercase tracking-wide">
                Critical Benchmark Alert: Observed Mortality Rate ({metrics.mortalityRate}%) Exceeds 15% Benchmark
              </h3>
              <button
                onClick={() => navigateTo('TREATMENT_OUTCOMES')}
                className="text-xs font-bold text-red-700 underline"
              >
                Inspect Outcomes Analytics &rarr;
              </button>
            </div>
            <p className="text-xs text-red-800 mt-1 leading-relaxed">
              Formula: (Total Deaths {metrics.deathsCount} / Total Closed Cases {metrics.totalClosedCases}) × 100 = {metrics.mortalityRate}%. The facility target is strictly ≤15.0%. Clinical review and root-cause analysis is active.
            </p>
          </div>
        </div>
      )}

      {/* Key Metric Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Bed Capacity Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Occupancy & Bed Status</span>
            <Users className="h-4 w-4 text-purple-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{metrics.occupiedBeds}</span>
            <span className="text-slate-400 font-semibold text-sm">/ 74 Beds</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span
              className={`font-bold px-2 py-0.5 rounded-full ${
                metrics.isCapacityFull ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {metrics.isCapacityFull ? 'FULL CAPACITY (0 BEDS FREE)' : `${metrics.availableBeds} Free Beds`}
            </span>
            <span className="text-slate-500 font-medium">Max: 74</span>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full ${metrics.isCapacityFull ? 'bg-red-500' : 'bg-emerald-500'}`}
              style={{ width: `${(metrics.occupiedBeds / 74) * 100}%` }}
            />
          </div>
        </div>

        {/* Discharge Queue Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Pending Discharges</span>
            <UserCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-indigo-600">
              {metrics.pendingDischargeRecommendationsCount}
            </span>
            <span className="text-slate-400 font-semibold text-sm">Awaiting Confirm</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Eligible Candidates: {metrics.dischargeEligibleCount}</span>
            <button
              onClick={() => navigateTo('DISCHARGE_MANAGEMENT')}
              className="text-indigo-600 hover:text-indigo-700 font-bold"
            >
              Confirm Now &rarr;
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Confirming a discharge releases a bed for new patient admissions.
          </p>
        </div>

        {/* Mortality Benchmark Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Mortality Benchmark</span>
            <ShieldAlert className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-black ${
                metrics.isMortalityExceeded ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {metrics.mortalityRate !== null ? `${metrics.mortalityRate}%` : 'N/A'}
            </span>
            <span className="text-slate-400 font-semibold text-xs">
              (Benchmark: &le;15%)
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {metrics.deathsCount} Deaths / {metrics.totalClosedCases} Closed
            </span>
            {metrics.isMortalityExceeded ? (
              <span className="font-bold text-red-600">Exceeded</span>
            ) : (
              <span className="font-bold text-emerald-600">Within Target</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Denominator strictly uses closed cases. Active patients excluded.
          </p>
        </div>

        {/* Treatment Success Benchmark Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            <span>Treatment Success</span>
            <HeartPulse className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-black ${
                metrics.isSuccessBelowBenchmark ? 'text-amber-600' : 'text-emerald-600'
              }`}
            >
              {metrics.treatmentSuccessRate !== null ? `${metrics.treatmentSuccessRate}%` : 'N/A'}
            </span>
            <span className="text-slate-400 font-semibold text-xs">
              (Benchmark: &ge;85%)
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {metrics.recoveriesCount} Cured / {metrics.totalClosedCases} Closed
            </span>
            {metrics.isSuccessBelowBenchmark ? (
              <span className="font-bold text-amber-600">Below Target</span>
            ) : (
              <span className="font-bold text-emerald-600">On Target</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Patients cured under 3-day fever free protocol.
          </p>
        </div>
      </div>

      {/* Daily Coordination Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Nursing Progress */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-blue-600" />
              <span>Nursing Daily Temperature Progress</span>
            </h3>
            <button
              onClick={() => navigateTo('DAILY_TEMPERATURE_QUEUE')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              View Queue &rarr;
            </button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Temperatures Recorded Today:</span>
              <strong className="text-slate-900">
                {metrics.temperaturesRecordedToday} / {metrics.totalActivePatients} Patients
              </strong>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600"
                style={{ width: `${(metrics.temperaturesRecordedToday / (metrics.totalActivePatients || 1)) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>Pending Measurements: <strong>{metrics.pendingTemperaturesToday}</strong></span>
              <span>Active Fevers: <strong className="text-red-600">{metrics.activePatientsWithFeverToday}</strong></span>
            </div>
          </div>
        </div>

        {/* Doctor Bedside Rounds Progress */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-emerald-600" />
              <span>Doctor Daily Bedside Rounds Progress</span>
            </h3>
            <button
              onClick={() => navigateTo('DAILY_DOCTOR_ROUNDS')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              View Rounds &rarr;
            </button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Completed Doctor Rounds Today:</span>
              <strong className="text-slate-900">
                {metrics.doctorVisitsCompletedToday} / {metrics.totalActivePatients} Patients
              </strong>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600"
                style={{ width: `${(metrics.doctorVisitsCompletedToday / (metrics.totalActivePatients || 1)) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>Ready for Visit: <strong className="text-emerald-700">{metrics.readyForDoctorVisitToday}</strong></span>
              <span>Awaiting Nursing Temp: <strong className="text-amber-700">{metrics.pendingTemperaturesToday}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Fast Operational Shortcuts */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900">Facility Administration Tools</h4>
          <p className="text-xs text-slate-500">
            Configure clinical fever threshold ({facilitySettings.feverThreshold}°C), review audit logs, or manage discharge confirmations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateTo('DISCHARGE_MANAGEMENT')}
            className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold border border-indigo-200"
          >
            Discharge Queue ({metrics.pendingDischargeRecommendationsCount})
          </button>
          <button
            onClick={() => navigateTo('TREATMENT_OUTCOMES')}
            className="px-3 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg text-xs font-bold border border-purple-200"
          >
            Analytics & Benchmarks
          </button>
          <button
            onClick={() => navigateTo('FACILITY_SETTINGS')}
            className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-bold border border-slate-200 flex items-center gap-1"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
}
