'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck,
  Flame,
  Info,
  Search,
  Settings,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import { evaluateDischargeEligibility } from '@/lib/feverLogic';
import { DischargeRecommendModal } from '@/components/modals/DischargeRecommendModal';
import { Patient } from '@/types';

export function DischargeEligibilityScreen() {
  const {
    patients,
    temperatureReadings,
    facilitySettings,
    dischargeRecommendations,
    navigateTo,
    currentRole
  } = useApp();

  const [selectedPatientForDischarge, setSelectedPatientForDischarge] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'ELIGIBLE' | 'NEAR_ELIGIBLE' | 'NOT_ELIGIBLE'>('ALL');

  const activePatients = useMemo(() => patients.filter((p) => p.status === 'ACTIVE'), [patients]);

  const evaluatedPatients = useMemo(() => {
    return activePatients.map((patient) => {
      const evaluation = evaluateDischargeEligibility(
        patient,
        temperatureReadings,
        facilitySettings
      );

      const hasPendingRec = dischargeRecommendations.some(
        (r) => r.patientId === patient.id && r.status === 'PENDING_ADMIN_CONFIRMATION'
      );

      return {
        patient,
        evaluation,
        hasPendingRec
      };
    });
  }, [activePatients, temperatureReadings, facilitySettings, dischargeRecommendations]);

  const filteredList = useMemo(() => {
    return evaluatedPatients
      .filter((item) => {
        if (filterMode === 'ELIGIBLE') return item.evaluation.isEligible;
        if (filterMode === 'NEAR_ELIGIBLE') return item.evaluation.consecutiveFeverFreeDays === 2;
        if (filterMode === 'NOT_ELIGIBLE') return item.evaluation.consecutiveFeverFreeDays < 2;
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
        // Sort highest fever-free streak first
        if (b.evaluation.consecutiveFeverFreeDays !== a.evaluation.consecutiveFeverFreeDays) {
          return b.evaluation.consecutiveFeverFreeDays - a.evaluation.consecutiveFeverFreeDays;
        }
        return a.patient.roomNumber.localeCompare(b.patient.roomNumber);
      });
  }, [evaluatedPatients, filterMode, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Clinical Cure & Release Surveillance
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">3-Day Consecutive Fever-Free Discharge Audit</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            By head doctor mandate, a patient is considered cured after THREE FULL CONSECUTIVE COMPLETED DAYS without fever (&lt; {facilitySettings.feverThreshold}°C).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Clinical Threshold</span>
            <span className="font-black text-slate-900 text-sm">{facilitySettings.feverThreshold}°C</span>
          </div>
          <button
            onClick={() => navigateTo('FACILITY_SETTINGS')}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600"
            title="Configure clinical fever threshold"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Protocol Explanation Callout */}
      <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 text-indigo-950 text-xs leading-relaxed flex items-start gap-3">
        <Info className="h-5 w-5 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-indigo-950">Three-Full-Day Mathematical Evaluation Rules:</p>
          <ul className="list-disc pl-4 space-y-0.5 text-indigo-900 text-[11px]">
            <li><strong>Completed Calendar Days Only:</strong> Evaluates Day -1 (yesterday), Day -2 (2 days ago), and Day -3 (3 days ago). Today is incomplete and excluded from full-day count.</li>
            <li><strong>Strict Temperature Bound:</strong> Daily reading must be strictly below {facilitySettings.feverThreshold}°C. Values ≥ {facilitySettings.feverThreshold}°C count as fever.</li>
            <li><strong>Continuous Streak:</strong> Any fever event or missing measurement breaks the streak, resetting qualification to 0.</li>
          </ul>
        </div>
      </div>

      {/* Table & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name, room or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs bg-white"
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
              All Active ({evaluatedPatients.length})
            </button>
            <button
              onClick={() => setFilterMode('ELIGIBLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                filterMode === 'ELIGIBLE'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Eligible 3/3 Days</span>
            </button>
            <button
              onClick={() => setFilterMode('NEAR_ELIGIBLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                filterMode === 'NEAR_ELIGIBLE'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-blue-700 hover:bg-blue-50'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>2/3 Days (1 day remaining)</span>
            </button>
            <button
              onClick={() => setFilterMode('NOT_ELIGIBLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                filterMode === 'NOT_ELIGIBLE'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white border border-slate-200 text-amber-700 hover:bg-amber-50'
              }`}
            >
              &lt; 2 Days
            </button>
          </div>
        </div>

        {/* Table of Evidence */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Patient ID & Name</th>
                <th className="py-3 px-4">Room</th>
                <th className="py-3 px-4">Day -3 (3 Days Ago)</th>
                <th className="py-3 px-4">Day -2 (2 Days Ago)</th>
                <th className="py-3 px-4">Day -1 (Yesterday)</th>
                <th className="py-3 px-4">Fever-Free Streak</th>
                <th className="py-3 px-4">Discharge Status</th>
                <th className="py-3 px-4 text-right">Doctor Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.map(({ patient, evaluation, hasPendingRec }) => {
                // Find evidence for Day -3, Day -2, Day -1
                const day3Ev = evaluation.evidence.find((e) => e.dayLabel.includes('3 Days'));
                const day2Ev = evaluation.evidence.find((e) => e.dayLabel.includes('2 Days'));
                const day1Ev = evaluation.evidence.find((e) => e.dayLabel.includes('Yesterday'));

                const renderDayCell = (ev?: typeof day1Ev) => {
                  if (!ev) return <span className="text-slate-300">—</span>;
                  if (!ev.hasReading) {
                    return (
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        Missing Record
                      </span>
                    );
                  }
                  return (
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-900">{ev.temperature?.toFixed(1)}°C</span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                          ev.isFeverFree ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {ev.isFeverFree ? 'Afebrile' : 'Fever'}
                      </span>
                    </div>
                  );
                };

                return (
                  <tr
                    key={patient.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      evaluation.isEligible ? 'bg-emerald-50/20' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div
                        onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                        className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer"
                      >
                        {patient.name}
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">
                        {patient.patientNumber} • Adm: {patient.admissionDate}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      Room {patient.roomNumber}
                    </td>

                    <td className="py-3.5 px-4">{renderDayCell(day3Ev)}</td>
                    <td className="py-3.5 px-4">{renderDayCell(day2Ev)}</td>
                    <td className="py-3.5 px-4">{renderDayCell(day1Ev)}</td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-black text-xs ${
                            evaluation.isEligible
                              ? 'text-emerald-700'
                              : evaluation.consecutiveFeverFreeDays === 2
                              ? 'text-blue-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {evaluation.consecutiveFeverFreeDays} / 3 Days
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {evaluation.isEligible ? (
                        hasPendingRec ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                            <Clock className="h-3 w-3" />
                            Rec Pending Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 animate-pulse">
                            <Award className="h-3 w-3" />
                            Eligible for Discharge
                          </span>
                        )
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {evaluation.consecutiveFeverFreeDays === 2
                            ? '2 / 3 Days'
                            : evaluation.consecutiveFeverFreeDays === 1
                            ? '1 / 3 Days'
                            : 'Not Eligible'}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {evaluation.isEligible ? (
                        hasPendingRec ? (
                          <button
                            onClick={() => navigateTo('DISCHARGE_MANAGEMENT')}
                            className="px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded"
                          >
                            In Admin Queue &rarr;
                          </button>
                        ) : (
                          <button
                            onClick={() => setSelectedPatientForDischarge(patient)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs shadow-sm transition-all"
                          >
                            Recommend Discharge
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                          className="px-2.5 py-1 text-slate-400 hover:text-slate-600 rounded text-xs"
                        >
                          View History
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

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
