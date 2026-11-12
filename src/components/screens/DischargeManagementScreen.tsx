'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  FileCheck,
  FileText,
  Shield,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { formatDateTime, getTodayDateString } from '@/lib/dateUtils';
import { DischargeRecommendation, Patient } from '@/types';
import confetti from 'canvas-confetti';

export function DischargeManagementScreen() {
  const {
    dischargeRecommendations,
    patients,
    confirmDischarge,
    facilitySettings,
    metrics,
    navigateTo,
    currentUser,
    currentRole
  } = useApp();

  const [selectedRec, setSelectedRec] = useState<{
    patient: Patient;
    rec: DischargeRecommendation;
  } | null>(null);

  const [summaryNotes, setSummaryNotes] = useState(
    'Discharge administratively confirmed. Quarantine protocol completed. Vital signs stable. Bed released for intake.'
  );
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const pendingRecommendations = dischargeRecommendations.filter(
    (r) => r.status === 'PENDING_ADMIN_CONFIRMATION'
  );

  const handleConfirmDischarge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRec) return;
    setError(null);

    const res = confirmDischarge(selectedRec.patient.id, selectedRec.rec.id, summaryNotes);
    if (!res.success) {
      setError(res.error || 'Failed to confirm discharge.');
    } else {
      setSuccessMsg(
        `Discharge confirmed for ${selectedRec.patient.name}. Room ${selectedRec.patient.roomNumber} has been released!`
      );
      try {
        confetti({
          particleCount: 75,
          spread: 80,
          origin: { y: 0.5 }
        });
      } catch {
        // fallback
      }
      setTimeout(() => {
        setSelectedRec(null);
        setSuccessMsg(null);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Administrative Gatekeeper
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">Patient Discharge Management & Bed Release</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Administrative confirmation of physician-recommended discharges. Releases bed occupancy back into available capacity while preserving clinical records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
            Occupancy: <strong>{metrics.occupiedBeds} / 74</strong> ({metrics.availableBeds} Free)
          </div>
        </div>
      </div>

      {/* Queue of Doctor Recommendations */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Pending Physician Recommendations ({pendingRecommendations.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Rule: Administrator confirmation requires an approved doctor recommendation.
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {pendingRecommendations.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              <FileCheck className="h-8 w-8 mx-auto text-slate-300 mb-2" />
              <p className="font-bold text-slate-600">No Pending Discharge Recommendations</p>
              <p className="mt-1">
                When a doctor verifies 3 full consecutive fever-free days and submits a recommendation, the case will appear here for administrative release.
              </p>
              <button
                onClick={() => navigateTo('DISCHARGE_ELIGIBILITY')}
                className="mt-3 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold border border-indigo-200"
              >
                Review Discharge Candidates ({metrics.dischargeEligibleCount}) &rarr;
              </button>
            </div>
          ) : (
            pendingRecommendations.map((rec) => {
              const patient = patients.find((p) => p.id === rec.patientId);
              if (!patient) return null;

              return (
                <div
                  key={rec.id}
                  className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-800">
                        {patient.patientNumber}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm">{patient.name}</h4>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        Room {patient.roomNumber}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span>Admission: <strong>{patient.admissionDate}</strong></span>
                      <span>Recommending Doctor: <strong>{rec.doctorName}</strong></span>
                      <span>Time: <strong>{formatDateTime(rec.recommendationTimestamp)}</strong></span>
                    </div>

                    <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <strong>Physician Clinical Rationale:</strong> "{rec.notes}"
                    </div>

                    {/* Evidence summary */}
                    <div className="flex items-center gap-2 text-[11px] text-slate-600 pt-1">
                      <span className="font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> 3 Full Completed Fever-Free Days Verified:
                      </span>
                      {rec.eligibilityEvidence.completedDaysChecked.map((d, i) => (
                        <span
                          key={i}
                          className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold"
                        >
                          {d.temperature.toFixed(1)}°C
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <button
                      onClick={() => setSelectedRec({ patient, rec })}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <UserCheck className="h-4 w-4" />
                      <span>Review & Confirm Discharge</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Historical Discharged Patients Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">
            Discharged Patients Archive (Historical Registry)
          </h3>
          <span className="text-xs text-slate-500">
            Records permanently preserved; beds released
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Patient ID & Name</th>
                <th className="py-3 px-4">Former Room</th>
                <th className="py-3 px-4">Admission Date</th>
                <th className="py-3 px-4">Discharge Date</th>
                <th className="py-3 px-4">Final Outcome</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients
                .filter((p) => p.status === 'DISCHARGED')
                .map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900">{patient.name}</span>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        {patient.patientNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-bold">
                      Room {patient.roomNumber} (Released)
                    </td>
                    <td className="py-3 px-4 text-slate-600">{patient.admissionDate}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-800">
                      {patient.dischargeDate || 'Recent'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Cured / Discharged Alive
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                        className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Clinical Record &rarr;
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {selectedRec && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Confirm Administrative Discharge
                  </h3>
                  <p className="text-xs text-slate-500">
                    Patient {selectedRec.patient.patientNumber} • Room {selectedRec.patient.roomNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRec(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Patient:</span>
                <strong className="text-slate-900">{selectedRec.patient.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Recommending Physician:</span>
                <strong className="text-slate-900">{selectedRec.rec.doctorName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Released Bed:</span>
                <strong className="text-emerald-700">Room {selectedRec.patient.roomNumber} (Will be freed)</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">New Occupancy:</span>
                <strong className="text-slate-900">{metrics.occupiedBeds - 1} / 74 Beds</strong>
              </div>
            </div>

            <form onSubmit={handleConfirmDischarge} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Administrative Discharge Summary
                </label>
                <textarea
                  rows={3}
                  value={summaryNotes}
                  onChange={(e) => setSummaryNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs text-slate-900"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-bold">{successMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedRec(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm"
                >
                  Confirm Discharge & Release Bed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
