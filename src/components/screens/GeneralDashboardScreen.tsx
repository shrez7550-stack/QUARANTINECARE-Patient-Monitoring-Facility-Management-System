'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartPulse,
  Shield,
  Stethoscope,
  Thermometer,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';
import { getTodayDateString, formatDateTime } from '@/lib/dateUtils';

export function GeneralDashboardScreen() {
  const { metrics, navigateTo, facilitySettings, auditLogs, currentRole, switchRole } = useApp();

  return (
    <div className="space-y-6">
      {/* Welcome & Context Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white shadow-lg border border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-blue-500/20 text-blue-300 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-blue-400/30">
              Operational Command Center
            </span>
            <span className="text-slate-400 text-xs">Today: {getTodayDateString()}</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Quarantine & Treatment Facility Overview</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Coordinating daily nursing temperature triage, physician bedside rounds, 3-day fever-free discharge eligibility, and administrative bed allocation for 74-patient capacity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigateTo('DAILY_TEMPERATURE_QUEUE')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Thermometer className="h-4 w-4" />
            <span>Temp Queue ({metrics.pendingTemperaturesToday})</span>
          </button>
          <button
            onClick={() => navigateTo('DAILY_DOCTOR_ROUNDS')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Stethoscope className="h-4 w-4" />
            <span>Doctor Rounds ({metrics.readyForDoctorVisitToday})</span>
          </button>
        </div>
      </div>

      {/* Critical Benchmark Alerts if active */}
      {metrics.isMortalityExceeded && (
        <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 text-red-900 shadow-sm flex items-start gap-3">
          <AlertOctagon className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-red-950 uppercase tracking-wide">
                Critical Surveillance Alert: Mortality Rate Exceeds 15% Benchmark
              </h3>
              <span className="text-xs font-extrabold bg-red-200 text-red-900 px-2 py-0.5 rounded-md">
                {metrics.mortalityRate}% vs 15.0% Benchmark
              </span>
            </div>
            <p className="text-xs text-red-800 mt-1 leading-relaxed">
              Closed cases demonstrate a mortality rate of {metrics.mortalityRate}% ({metrics.deathsCount} deaths out of {metrics.totalClosedCases} closed cases). Facility administration has been notified to conduct clinical review.
            </p>
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Bed Occupancy Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Bed Occupancy</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{metrics.occupiedBeds}</span>
            <span className="text-slate-400 text-sm font-semibold">/ 74 Beds</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span
              className={`font-bold px-2 py-0.5 rounded-full ${
                metrics.isCapacityFull ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {metrics.isCapacityFull ? 'Full Capacity (0 Beds Free)' : `${metrics.availableBeds} Available Beds`}
            </span>
            <button
              onClick={() => navigateTo('PATIENT_ADMISSIONS')}
              className="text-blue-600 hover:text-blue-700 font-bold"
            >
              Manage &rarr;
            </button>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full ${metrics.isCapacityFull ? 'bg-red-500' : 'bg-emerald-500'}`}
              style={{ width: `${(metrics.occupiedBeds / 74) * 100}%` }}
            />
          </div>
        </div>

        {/* Temperature Triage Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Daily Temperatures</span>
            <Thermometer className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-600">{metrics.temperaturesRecordedToday}</span>
            <span className="text-slate-400 text-sm font-semibold">/ {metrics.totalActivePatients} Today</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-amber-700 bg-amber-50 font-bold px-2 py-0.5 rounded-full border border-amber-200">
              {metrics.pendingTemperaturesToday} Awaiting Temp
            </span>
            <button
              onClick={() => navigateTo('DAILY_TEMPERATURE_QUEUE')}
              className="text-blue-600 hover:text-blue-700 font-bold"
            >
              Take Temps &rarr;
            </button>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500"
              style={{ width: `${(metrics.temperaturesRecordedToday / (metrics.totalActivePatients || 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Doctor Bedside Rounds Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Doctor Rounds</span>
            <Stethoscope className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">{metrics.doctorVisitsCompletedToday}</span>
            <span className="text-slate-400 text-sm font-semibold">/ {metrics.totalActivePatients} Visited</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-emerald-800 bg-emerald-50 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
              {metrics.readyForDoctorVisitToday} Ready for Round
            </span>
            <button
              onClick={() => navigateTo('DAILY_DOCTOR_ROUNDS')}
              className="text-emerald-600 hover:text-emerald-700 font-bold"
            >
              Conduct &rarr;
            </button>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${(metrics.doctorVisitsCompletedToday / (metrics.totalActivePatients || 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Discharge Eligibility Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Discharge Ready</span>
            <CheckCircle2 className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-indigo-600">{metrics.dischargeEligibleCount}</span>
            <span className="text-slate-400 text-sm font-semibold">Patients</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-indigo-800 bg-indigo-50 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
              3-Day Fever-Free Met
            </span>
            <button
              onClick={() => navigateTo('DISCHARGE_ELIGIBILITY')}
              className="text-indigo-600 hover:text-indigo-700 font-bold"
            >
              Review &rarr;
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>Fever threshold:</span>
            <strong className="text-slate-700">{facilitySettings.feverThreshold}°C</strong>
          </div>
        </div>
      </div>

      {/* Role Workflows Quick Selector */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider text-slate-500">
          Core Role Operational Dashboards
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            onClick={() => {
              switchRole('NURSE');
              navigateTo('NURSE_DASHBOARD');
            }}
            className="p-4 rounded-xl border border-blue-200 hover:border-blue-400 bg-blue-50/40 hover:bg-blue-50 cursor-pointer transition-all flex items-start gap-3.5 group"
          >
            <div className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Thermometer className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900">Nurse Sarah Jenkins</h4>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                  RN
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Record daily patient temperatures, monitor pending queue, prevent duplicate checks.
              </p>
              <span className="inline-block mt-2 text-xs font-bold text-blue-700">
                Open Nurse Dashboard &rarr;
              </span>
            </div>
          </div>

          <div
            onClick={() => {
              switchRole('DOCTOR');
              navigateTo('DOCTOR_DASHBOARD');
            }}
            className="p-4 rounded-xl border border-emerald-200 hover:border-emerald-400 bg-emerald-50/40 hover:bg-emerald-50 cursor-pointer transition-all flex items-start gap-3.5 group"
          >
            <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900">Dr. Robert Chen</h4>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                  MD
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Bedside rounds, sequenced after temperature reading, 3-day fever-free discharge recommendations.
              </p>
              <span className="inline-block mt-2 text-xs font-bold text-emerald-700">
                Open Doctor Dashboard &rarr;
              </span>
            </div>
          </div>

          <div
            onClick={() => {
              switchRole('ADMINISTRATOR');
              navigateTo('ADMIN_DASHBOARD');
            }}
            className="p-4 rounded-xl border border-purple-200 hover:border-purple-400 bg-purple-50/40 hover:bg-purple-50 cursor-pointer transition-all flex items-start gap-3.5 group"
          >
            <div className="h-10 w-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold shadow-md shadow-purple-500/20 group-hover:scale-105 transition-transform">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900">Maria Santos</h4>
                <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">
                  MHA
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Admissions (74 cap), confirm discharges, track 15% mortality & 85% success benchmarks.
              </p>
              <span className="inline-block mt-2 text-xs font-bold text-purple-700">
                Open Admin Dashboard &rarr;
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FactWise TPM Assessment Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">FactWise Technical Product Manager Submission</h4>
            <p className="text-xs text-slate-600">
              Complete solutions to Q1 (User Types), Q2 (Functional App), Q3 (Logical Constraints), and Q4 (Sprint Knapsack Optimization).
            </p>
          </div>
        </div>
        <button
          onClick={() => navigateTo('TPM_ASSESSMENT_HUB')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          View TPM Solutions &rarr;
        </button>
      </div>

      {/* Live Operational Audit Feed */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Live Operational Activity & Audit Trail</h3>
          </div>
          <button
            onClick={() => navigateTo('ACTIVITY_LOG')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            View Full Audit Log ({auditLogs.length}) &rarr;
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="py-2.5 flex items-start justify-between gap-4 text-xs">
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    log.eventType.includes('TEMPERATURE')
                      ? 'bg-blue-100 text-blue-800'
                      : log.eventType.includes('DOCTOR')
                      ? 'bg-emerald-100 text-emerald-800'
                      : log.eventType.includes('DISCHARGE')
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {log.eventType.replace(/_/g, ' ')}
                </span>
                <div>
                  <p className="font-semibold text-slate-800">{log.eventDetails}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    By {log.userName} ({log.userRole})
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 flex-shrink-0">
                {formatDateTime(log.eventTimestamp)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
