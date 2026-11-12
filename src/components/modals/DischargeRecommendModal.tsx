'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Patient } from '@/types';
import { AlertCircle, Award, CheckCircle2, ChevronRight, FileCheck, X } from 'lucide-react';
import { evaluateDischargeEligibility } from '@/lib/feverLogic';
import confetti from 'canvas-confetti';

interface DischargeRecommendModalProps {
  patient: Patient;
  onClose: () => void;
  onSuccess?: () => void;
}

export function DischargeRecommendModal({
  patient,
  onClose,
  onSuccess
}: DischargeRecommendModalProps) {
  const {
    recommendDischarge,
    temperatureReadings,
    facilitySettings,
    currentUser,
    currentRole
  } = useApp();

  const evaluation = evaluateDischargeEligibility(patient, temperatureReadings, facilitySettings);
  const [notes, setNotes] = useState<string>(
    'Patient meets all discharge criteria. Three consecutive completed calendar days verified strictly below clinician-approved fever threshold. No persistent respiratory symptoms. Ready for community release.'
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const handleRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!evaluation.isEligible) {
      setError(evaluation.summaryMessage);
      return;
    }

    if (!notes || notes.trim().length < 10) {
      setError('Please provide detailed clinical discharge recommendation notes (minimum 10 characters).');
      return;
    }

    const res = recommendDischarge(patient.id, notes);
    if (!res.success) {
      setError(res.error || 'Failed to submit recommendation.');
    } else {
      setSuccess(true);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch {
        // confetti fallback
      }
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              <FileCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Recommend Patient for Discharge</h3>
              <p className="text-xs text-slate-500">
                Patient {patient.patientNumber} • Room {patient.roomNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3-Day Evidence Audit Table */}
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              3-Day Fever-Free Evidence Protocol
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Threshold: <strong className="text-slate-800">{facilitySettings.feverThreshold}°C</strong>
            </span>
          </div>

          <div className="space-y-2">
            {evaluation.evidence.map((item, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                  item.isFeverFree
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-red-50/70 border-red-200 text-red-900'
                }`}
              >
                <div>
                  <span className="font-bold">{item.dayLabel}</span>
                  <span className="text-slate-500 ml-2">({item.date})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold">
                    {item.hasReading ? `${item.temperature?.toFixed(1)}°C` : 'NO RECORD'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.isFeverFree
                        ? 'bg-emerald-200 text-emerald-800'
                        : 'bg-red-200 text-red-800'
                    }`}
                  >
                    {item.isFeverFree ? 'Afebrile' : item.hasReading ? 'Fever Spike' : 'Missing'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-600">Consecutive Completed Fever-Free Days:</span>
            <span
              className={`font-black text-sm ${
                evaluation.isEligible ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {evaluation.consecutiveFeverFreeDays} / 3 Days
            </span>
          </div>
        </div>

        {/* Eligibility Banner */}
        {evaluation.isEligible ? (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-950">
                Patient has completed three full fever-free days. Discharge recommendation is available.
              </p>
              <p className="mt-0.5 text-emerald-800">
                Submitting this clinical recommendation will forward the case to Administrator Maria Santos for final administrative discharge confirmation and bed capacity release.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-950">Discharge Recommendation Locked</p>
              <p className="mt-0.5 text-amber-800">{evaluation.summaryMessage}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleRecommend} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Doctor Recommendation Notes <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              disabled={!evaluation.isEligible}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs text-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            Recommending Physician: <strong>{currentUser.name}</strong> ({currentRole})
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
              <span className="font-bold">
                Discharge recommendation forwarded to Administrator queue successfully!
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={success}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!evaluation.isEligible || success}
              className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {success ? 'Recommended!' : 'Submit Discharge Recommendation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
