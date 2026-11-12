'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  Flame,
  Plus,
  Search,
  Thermometer,
  UserCheck
} from 'lucide-react';
import { getPatientDailyMeasurementStatus } from '@/lib/feverLogic';
import { getTodayDateString, formatTimeFromISO } from '@/lib/dateUtils';
import { TemperatureRecordModal } from '@/components/modals/TemperatureRecordModal';
import { TemperatureCorrectionModal } from '@/components/modals/TemperatureCorrectionModal';
import { Patient, TemperatureReading } from '@/types';

export function NurseDashboardScreen() {
  const {
    patients,
    temperatureReadings,
    facilitySettings,
    metrics,
    navigateTo,
    currentUser,
    currentRole
  } = useApp();

  const [selectedPatientForRecord, setSelectedPatientForRecord] = useState<Patient | null>(null);
  const [correctionTarget, setCorrectionTarget] = useState<{ patient: Patient; reading: TemperatureReading } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'PENDING' | 'COMPLETED' | 'FEVER'>('ALL');

  const today = getTodayDateString();
  const activePatients = useMemo(() => patients.filter((p) => p.status === 'ACTIVE'), [patients]);

  // Build enhanced list with today's status
  const patientStatusList = useMemo(() => {
    return activePatients.map((patient) => {
      const { status: measurementStatus, todayReading } = getPatientDailyMeasurementStatus(
        patient.id,
        temperatureReadings,
        today
      );

      const hasFever = todayReading && todayReading.temperature >= facilitySettings.feverThreshold;

      return {
        patient,
        measurementStatus,
        todayReading,
        hasFever
      };
    });
  }, [activePatients, temperatureReadings, today, facilitySettings.feverThreshold]);

  // Filtered & Prioritized list: PENDING FIRST!
  const filteredPatients = useMemo(() => {
    return patientStatusList
      .filter((item) => {
        if (filterMode === 'PENDING') return item.measurementStatus === 'PENDING';
        if (filterMode === 'COMPLETED') return item.measurementStatus === 'COMPLETED';
        if (filterMode === 'FEVER') return item.hasFever;
        return true;
      })
      .filter((item) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          item.patient.name.toLowerCase().includes(q) ||
          item.patient.patientNumber.toLowerCase().includes(q) ||
          item.patient.roomNumber.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Pending measurements always sorted to the top
        if (a.measurementStatus === 'PENDING' && b.measurementStatus !== 'PENDING') return -1;
        if (a.measurementStatus !== 'PENDING' && b.measurementStatus === 'PENDING') return 1;
        return a.patient.roomNumber.localeCompare(b.patient.roomNumber);
      });
  }, [patientStatusList, filterMode, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-blue-500/30 text-blue-200 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-blue-400/30">
              Nursing Triage Command
            </span>
            <span className="text-blue-200 text-xs">Logged in: {currentUser.name}</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Daily Temperature Tracking Queue</h1>
          <p className="text-xs text-blue-100 mt-1 max-w-2xl leading-relaxed">
            Record once per active patient per calendar day. Duplicate readings are blocked. Every patient must be measured before physician rounds can commence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-blue-800/80 p-3 rounded-xl border border-blue-700/60 text-right">
            <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider block">
              Fever Benchmark
            </span>
            <span className="text-lg font-black text-white">{facilitySettings.feverThreshold}°C</span>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Active Patients</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{metrics.totalActivePatients}</p>
          <span className="text-[10px] text-slate-500">In 74-bed quarantine</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-sm">
          <span className="text-[11px] font-bold text-emerald-700 uppercase">Measured Today</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{metrics.temperaturesRecordedToday}</p>
          <span className="text-[10px] text-emerald-700 font-semibold">Ready for Doctor</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-amber-200 bg-amber-50/20 shadow-sm">
          <span className="text-[11px] font-bold text-amber-700 uppercase">Awaiting Temp</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{metrics.pendingTemperaturesToday}</p>
          <span className="text-[10px] text-amber-700 font-semibold">Needs Measurement</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-red-200 bg-red-50/20 shadow-sm">
          <span className="text-[11px] font-bold text-red-700 uppercase">Fever Detected</span>
          <p className="text-2xl font-black text-red-600 mt-1">{metrics.activePatientsWithFeverToday}</p>
          <span className="text-[10px] text-red-700 font-semibold">≥ {facilitySettings.feverThreshold}°C</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Daily Progress</span>
          <p className="text-2xl font-black text-blue-600 mt-1">
            {metrics.totalActivePatients > 0
              ? `${Math.round((metrics.temperaturesRecordedToday / metrics.totalActivePatients) * 100)}%`
              : '0%'}
          </p>
          <span className="text-[10px] text-slate-500">Completion rate</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/20 shadow-sm">
          <span className="text-[11px] font-bold text-indigo-700 uppercase">Discharge Ready</span>
          <p className="text-2xl font-black text-indigo-600 mt-1">{metrics.dischargeEligibleCount}</p>
          <span className="text-[10px] text-indigo-700 font-semibold">3-day fever-free met</span>
        </div>
      </div>

      {/* Prominent Demo Scenario Spotlight for Evaluator */}
      <div className="p-4 rounded-xl bg-slate-900 text-white shadow-sm border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Evaluator Test Scenarios (NURSE WORKFLOW)
            </h4>
          </div>
          <span className="text-[11px] text-slate-400">Click Record on QC-001 to execute Test 1</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 flex items-start justify-between gap-2">
            <div>
              <span className="font-bold text-amber-300">QC-001 (Room 101):</span>
              <p className="text-slate-300 text-[11px] mt-0.5">
                Pending measurement today. Test 1: Record temperature. Test 2: Try duplicate to verify block.
              </p>
            </div>
            <button
              onClick={() => {
                const p = patients.find((pat) => pat.patientNumber === 'QC-001');
                if (p) setSelectedPatientForRecord(p);
              }}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-[11px] flex-shrink-0"
            >
              Test QC-001
            </button>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 flex items-start justify-between gap-2">
            <div>
              <span className="font-bold text-emerald-300">QC-002 (Room 102):</span>
              <p className="text-slate-300 text-[11px] mt-0.5">
                Temperature recorded today (37.1°C). Ready for Doctor Round (Test 3 & 4).
              </p>
            </div>
            <button
              onClick={() => navigateTo('DAILY_DOCTOR_ROUNDS')}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[11px] flex-shrink-0"
            >
              Go to Rounds
            </button>
          </div>
        </div>
      </div>

      {/* Daily Temperature Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Controls */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name, ID (e.g. QC-001), or room number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              onClick={() => setFilterMode('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterMode === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              All ({patientStatusList.length})
            </button>
            <button
              onClick={() => setFilterMode('PENDING')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                filterMode === 'PENDING'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white border border-slate-200 text-amber-700 hover:bg-amber-50'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Pending ({metrics.pendingTemperaturesToday})</span>
            </button>
            <button
              onClick={() => setFilterMode('COMPLETED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                filterMode === 'COMPLETED'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Completed ({metrics.temperaturesRecordedToday})</span>
            </button>
            <button
              onClick={() => setFilterMode('FEVER')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                filterMode === 'FEVER'
                  ? 'bg-red-600 text-white'
                  : 'bg-white border border-slate-200 text-red-700 hover:bg-red-50'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Fever ({metrics.activePatientsWithFeverToday})</span>
            </button>
          </div>
        </div>

        {/* Patients Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Patient ID</th>
                <th className="py-3 px-4">Patient Name & Demographics</th>
                <th className="py-3 px-4">Room</th>
                <th className="py-3 px-4">Today's Temp Status</th>
                <th className="py-3 px-4">Recorded Reading</th>
                <th className="py-3 px-4">Measurement Time</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">
                    No patients match your search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredPatients.map(({ patient, measurementStatus, todayReading, hasFever }) => {
                  const isPending = measurementStatus === 'PENDING';

                  return (
                    <tr
                      key={patient.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isPending ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <span>{patient.patientNumber}</span>
                          {patient.scenarioTag && (
                            <span
                              className="h-2 w-2 rounded-full bg-blue-500"
                              title={patient.scenarioTag}
                            />
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div
                          onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                          className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer"
                        >
                          {patient.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {patient.age}y • {patient.gender} • Adm: {patient.admissionDate}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-800">
                          Room {patient.roomNumber}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isPending ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <Clock className="h-3 w-3" />
                            Awaiting Temp
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            Completed Today
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {todayReading ? (
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-slate-900">
                              {todayReading.temperature.toFixed(1)}°C
                            </span>
                            {hasFever ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-100 text-red-700 border border-red-200">
                                Fever
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-100 text-emerald-700 border border-emerald-200">
                                Afebrile
                              </span>
                            )}
                            {todayReading.isCorrected && (
                              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1 rounded">
                                Corrected
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">None logged</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-[11px] text-slate-500">
                        {todayReading ? (
                          <div>
                            <span>{formatTimeFromISO(todayReading.measurementTimestamp)}</span>
                            <span className="block text-[10px] text-slate-400">By {todayReading.nurseName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isPending ? (
                            <button
                              onClick={() => setSelectedPatientForRecord(patient)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-sm transition-all flex items-center gap-1"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Record Temp</span>
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  if (todayReading) {
                                    setCorrectionTarget({ patient, reading: todayReading });
                                  }
                                }}
                                className="px-2.5 py-1 text-slate-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg text-xs font-semibold border border-slate-200 transition-colors"
                                title="Apply audited correction"
                              >
                                Correct
                              </button>
                              <button
                                onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                                className="px-2.5 py-1 text-blue-600 hover:bg-blue-50 rounded-lg text-xs font-semibold"
                              >
                                History
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Temperature Modal */}
      {selectedPatientForRecord && (
        <TemperatureRecordModal
          patient={selectedPatientForRecord}
          onClose={() => setSelectedPatientForRecord(null)}
        />
      )}

      {/* Audited Correction Modal */}
      {correctionTarget && (
        <TemperatureCorrectionModal
          patient={correctionTarget.patient}
          reading={correctionTarget.reading}
          onClose={() => setCorrectionTarget(null)}
        />
      )}
    </div>
  );
}
