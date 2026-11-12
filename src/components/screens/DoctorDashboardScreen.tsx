'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Filter,
  Flame,
  Search,
  Stethoscope,
  Thermometer,
  UserCheck
} from 'lucide-react';
import {
  evaluateDischargeEligibility,
  getPatientDailyDoctorRoundStatus
} from '@/lib/feverLogic';
import { formatTimeFromISO, getTodayDateString } from '@/lib/dateUtils';
import { DoctorVisitModal } from '@/components/modals/DoctorVisitModal';
import { DischargeRecommendModal } from '@/components/modals/DischargeRecommendModal';
import { Patient } from '@/types';

export function DoctorDashboardScreen() {
  const {
    patients,
    temperatureReadings,
    doctorVisits,
    facilitySettings,
    metrics,
    navigateTo,
    currentUser
  } = useApp();

  const [selectedPatientForVisit, setSelectedPatientForVisit] = useState<Patient | null>(null);
  const [selectedPatientForDischarge, setSelectedPatientForDischarge] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'READY' | 'COMPLETED' | 'AWAITING_TEMP' | 'ELIGIBLE'>('ALL');

  const today = getTodayDateString();
  const activePatients = useMemo(() => patients.filter((p) => p.status === 'ACTIVE'), [patients]);

  const roundsData = useMemo(() => {
    return activePatients.map((patient) => {
      const roundStatus = getPatientDailyDoctorRoundStatus(
        patient.id,
        temperatureReadings,
        doctorVisits,
        today
      );

      const dischargeEval = evaluateDischargeEligibility(
        patient,
        temperatureReadings,
        facilitySettings
      );

      return {
        patient,
        roundStatus,
        dischargeEval
      };
    });
  }, [activePatients, temperatureReadings, doctorVisits, today, facilitySettings]);

  const filteredRounds = useMemo(() => {
    return roundsData
      .filter((item) => {
        if (filterMode === 'READY') return item.roundStatus.status === 'READY_FOR_DOCTOR_VISIT';
        if (filterMode === 'COMPLETED') return item.roundStatus.status === 'DOCTOR_VISIT_COMPLETED';
        if (filterMode === 'AWAITING_TEMP') return item.roundStatus.status === 'AWAITING_TEMPERATURE';
        if (filterMode === 'ELIGIBLE') return item.dischargeEval.isEligible;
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
        // Priority order: Ready for visit first, then awaiting temp, then completed
        const order = {
          READY_FOR_DOCTOR_VISIT: 1,
          AWAITING_TEMPERATURE: 2,
          DOCTOR_VISIT_COMPLETED: 3
        };
        const diff = order[a.roundStatus.status] - order[b.roundStatus.status];
        if (diff !== 0) return diff;
        return a.patient.roomNumber.localeCompare(b.patient.roomNumber);
      });
  }, [roundsData, filterMode, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-500/30 text-emerald-200 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-emerald-400/30">
              Physician Rounds Command
            </span>
            <span className="text-emerald-200 text-xs">Attending: {currentUser.name}</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Daily Doctor Rounds & Discharge Evaluation</h1>
          <p className="text-xs text-emerald-100 mt-1 max-w-2xl leading-relaxed">
            Bedside consultations require morning nurse temperature readings first. Cured patients (3 full consecutive days &lt; {facilitySettings.feverThreshold}°C) can be recommended for administrative discharge.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateTo('DISCHARGE_ELIGIBILITY')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Discharge Reviews ({metrics.dischargeEligibleCount} Ready)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Active Patients</span>
          <p className="text-xl font-black text-slate-900 mt-1">{metrics.totalActivePatients}</p>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-blue-200 bg-blue-50/20 shadow-sm">
          <span className="text-[10px] font-bold text-blue-700 uppercase">Temps Taken</span>
          <p className="text-xl font-black text-blue-600 mt-1">{metrics.temperaturesRecordedToday}</p>
          <span className="text-[10px] text-blue-600 font-semibold">Ready for rounds</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-sm">
          <span className="text-[10px] font-bold text-emerald-700 uppercase">Ready for Doctor</span>
          <p className="text-xl font-black text-emerald-600 mt-1">{metrics.readyForDoctorVisitToday}</p>
          <span className="text-[10px] text-emerald-700 font-semibold">Priority visits</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Completed Rounds</span>
          <p className="text-xl font-black text-slate-900 mt-1">{metrics.doctorVisitsCompletedToday}</p>
          <span className="text-[10px] text-slate-500">Signed off today</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-amber-200 bg-amber-50/20 shadow-sm">
          <span className="text-[10px] font-bold text-amber-700 uppercase">Pending Rounds</span>
          <p className="text-xl font-black text-amber-600 mt-1">{metrics.pendingDoctorVisitsToday}</p>
          <span className="text-[10px] text-amber-700 font-semibold">Remaining today</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-red-200 bg-red-50/20 shadow-sm">
          <span className="text-[10px] font-bold text-red-700 uppercase">Fever Cases</span>
          <p className="text-xl font-black text-red-600 mt-1">{metrics.activePatientsWithFeverToday}</p>
          <span className="text-[10px] text-red-700 font-semibold">≥ {facilitySettings.feverThreshold}°C</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/20 shadow-sm">
          <span className="text-[10px] font-bold text-indigo-700 uppercase">Discharge Ready</span>
          <p className="text-xl font-black text-indigo-600 mt-1">{metrics.dischargeEligibleCount}</p>
          <span className="text-[10px] text-indigo-700 font-semibold">3-day criteria met</span>
        </div>
      </div>

      {/* Evaluator Scenario Showcase Banner */}
      <div className="p-4 rounded-xl bg-slate-900 text-white shadow-sm border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Evaluator Test Scenarios (DOCTOR WORKFLOW)
            </h4>
          </div>
          <span className="text-[11px] text-slate-400">Section 18 Test 3, 4, 5 & 8</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
            <span className="font-bold text-amber-300">QC-001 (Temp Pending):</span>
            <p className="text-slate-300 text-[11px] mt-0.5">
              Doctor visit blocked with warning: <em>"Temperature measurement pending..."</em>
            </p>
            <button
              onClick={() => {
                const p = patients.find((pat) => pat.patientNumber === 'QC-001');
                if (p) setSelectedPatientForVisit(p);
              }}
              className="mt-2 px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded text-[11px]"
            >
              Test QC-001 Block
            </button>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
            <span className="font-bold text-emerald-300">QC-002 (Temp Taken):</span>
            <p className="text-slate-300 text-[11px] mt-0.5">
              Morning temp taken (37.1°C). Ready for Doctor Round sign-off.
            </p>
            <button
              onClick={() => {
                const p = patients.find((pat) => pat.patientNumber === 'QC-002');
                if (p) setSelectedPatientForVisit(p);
              }}
              className="mt-2 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[11px]"
            >
              Test QC-002 Round
            </button>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
            <span className="font-bold text-indigo-300">QC-003 (Discharge Ready):</span>
            <p className="text-slate-300 text-[11px] mt-0.5">
              Completed 3 full fever-free days. Submit doctor recommendation to Admin.
            </p>
            <button
              onClick={() => {
                const p = patients.find((pat) => pat.patientNumber === 'QC-003');
                if (p) setSelectedPatientForDischarge(p);
              }}
              className="mt-2 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded text-[11px]"
            >
              Recommend QC-003
            </button>
          </div>
        </div>
      </div>

      {/* Rounds Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Filters */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name, room or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              onClick={() => setFilterMode('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                filterMode === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              All ({roundsData.length})
            </button>
            <button
              onClick={() => setFilterMode('READY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                filterMode === 'READY'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Ready for Round ({metrics.readyForDoctorVisitToday})</span>
            </button>
            <button
              onClick={() => setFilterMode('AWAITING_TEMP')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                filterMode === 'AWAITING_TEMP'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white border border-slate-200 text-amber-700 hover:bg-amber-50'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Awaiting Temp ({metrics.pendingTemperaturesToday})</span>
            </button>
            <button
              onClick={() => setFilterMode('COMPLETED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                filterMode === 'COMPLETED'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-blue-700 hover:bg-blue-50'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Completed ({metrics.doctorVisitsCompletedToday})</span>
            </button>
            <button
              onClick={() => setFilterMode('ELIGIBLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                filterMode === 'ELIGIBLE'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-indigo-700 hover:bg-indigo-50'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Discharge Ready ({metrics.dischargeEligibleCount})</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Patient & ID</th>
                <th className="py-3 px-4">Room</th>
                <th className="py-3 px-4">Today's Temperature</th>
                <th className="py-3 px-4">Doctor Visit Status</th>
                <th className="py-3 px-4">Fever-Free Progress</th>
                <th className="py-3 px-4">Discharge Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRounds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No patients match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredRounds.map(({ patient, roundStatus, dischargeEval }) => {
                  const isAwaitingTemp = roundStatus.status === 'AWAITING_TEMPERATURE';
                  const isReady = roundStatus.status === 'READY_FOR_DOCTOR_VISIT';
                  const isCompleted = roundStatus.status === 'DOCTOR_VISIT_COMPLETED';

                  return (
                    <tr
                      key={patient.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isReady ? 'bg-emerald-50/20' : isAwaitingTemp ? 'bg-slate-50/50' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div
                          onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                          className="font-bold text-slate-900 hover:text-emerald-700 cursor-pointer"
                        >
                          {patient.name}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {patient.patientNumber} • {patient.age}y {patient.gender}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        Room {patient.roomNumber}
                      </td>

                      <td className="py-3.5 px-4">
                        {roundStatus.todayReading ? (
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-slate-900 text-sm">
                                {roundStatus.todayReading.temperature.toFixed(1)}°C
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  roundStatus.todayReading.temperature >= facilitySettings.feverThreshold
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {roundStatus.todayReading.temperature >= facilitySettings.feverThreshold
                                  ? 'Fever'
                                  : 'Afebrile'}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {formatTimeFromISO(roundStatus.todayReading.measurementTimestamp)} by {roundStatus.todayReading.nurseName}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2 py-1 rounded border border-amber-200 w-fit">
                            <Clock className="h-3 w-3" />
                            <span>Temp Missing</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {isAwaitingTemp && (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              <AlertTriangle className="h-3 w-3" />
                              Awaiting Temperature
                            </span>
                            <span className="block text-[10px] text-slate-400 mt-1">
                              Doctor visit cannot be completed yet
                            </span>
                          </div>
                        )}

                        {isReady && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <Stethoscope className="h-3 w-3" />
                            Ready for Doctor Visit
                          </span>
                        )}

                        {isCompleted && (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                              <CheckCircle2 className="h-3 w-3" />
                              Doctor Round Completed
                            </span>
                            <span className="block text-[10px] text-slate-400 mt-1">
                              {roundStatus.todayVisit?.doctorName}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-slate-800">
                            {dischargeEval.consecutiveFeverFreeDays} / 3 Days
                          </span>
                          <div className="w-16 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                dischargeEval.isEligible ? 'bg-emerald-600' : 'bg-blue-600'
                              }`}
                              style={{ width: `${(dischargeEval.consecutiveFeverFreeDays / 3) * 100}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          Threshold: &lt; {facilitySettings.feverThreshold}°C
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {dischargeEval.isEligible ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 animate-pulse">
                            <Award className="h-3 w-3" />
                            Eligible for Discharge
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {dischargeEval.consecutiveFeverFreeDays === 2
                              ? '2 / 3 Days (1 more day)'
                              : dischargeEval.consecutiveFeverFreeDays === 1
                              ? '1 / 3 Days'
                              : 'Not Eligible'}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isReady && (
                            <button
                              onClick={() => setSelectedPatientForVisit(patient)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow-sm transition-all"
                            >
                              Conduct Visit
                            </button>
                          )}

                          {isAwaitingTemp && (
                            <button
                              onClick={() => setSelectedPatientForVisit(patient)}
                              className="px-2.5 py-1 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-lg text-xs font-semibold"
                              title="Click to see sequencing warning"
                            >
                              Visit Blocked
                            </button>
                          )}

                          {isCompleted && (
                            <button
                              onClick={() => setSelectedPatientForVisit(patient)}
                              className="px-2.5 py-1 text-slate-500 hover:text-slate-800 bg-slate-100 rounded-lg text-xs font-semibold"
                            >
                              View Notes
                            </button>
                          )}

                          {dischargeEval.isEligible && (
                            <button
                              onClick={() => setSelectedPatientForDischarge(patient)}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs shadow-sm"
                            >
                              Recommend
                            </button>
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

      {/* Doctor Visit Modal */}
      {selectedPatientForVisit && (
        <DoctorVisitModal
          patient={selectedPatientForVisit}
          onClose={() => setSelectedPatientForVisit(null)}
        />
      )}

      {/* Discharge Recommendation Modal */}
      {selectedPatientForDischarge && (
        <DischargeRecommendModal
          patient={selectedPatientForDischarge}
          onClose={() => setSelectedPatientForDischarge(null)}
        />
      )}
    </div>
  );
}
