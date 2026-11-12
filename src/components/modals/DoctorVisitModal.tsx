'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Patient } from '@/types';
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Stethoscope, Thermometer, X } from 'lucide-react';
import { getPatientDailyDoctorRoundStatus } from '@/lib/feverLogic';
import { formatTimeFromISO, getTodayDateString } from '@/lib/dateUtils';

interface DoctorVisitModalProps {
  patient: Patient;
  onClose: () => void;
  onSuccess?: () => void;
}

export function DoctorVisitModal({ patient, onClose, onSuccess }: DoctorVisitModalProps) {
  const {
    completeDoctorVisit,
    temperatureReadings,
    doctorVisits,
    facilitySettings,
    currentUser,
    currentRole
  } = useApp();

  const today = getTodayDateString();
  const roundStatus = getPatientDailyDoctorRoundStatus(
    patient.id,
    temperatureReadings,
    doctorVisits,
    today
  );

  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const isTempPending = roundStatus.status === 'AWAITING_TEMPERATURE';
  const isAlreadyVisited = roundStatus.status === 'DOCTOR_VISIT_COMPLETED';

  const handleCompleteVisit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isTempPending) {
      setError('Patient temperature has not been recorded today. Please ensure nursing measurement is completed before the doctor visit.');
      return;
    }

    if (isAlreadyVisited) {
      setError('Doctor round already completed for this patient today.');
      return;
    }

    if (!notes || notes.trim().length < 5) {
      setError('Clinical consultation notes are required before signing off on daily doctor round (minimum 5 characters).');
      return;
    }

    const res = completeDoctorVisit(patient.id, notes);
    if (!res.success) {
      setError(res.error || 'Failed to complete doctor visit.');
    } else {
      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 900);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Daily Doctor Round Sign-off</h3>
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

        {/* Patient & Today's Temperature Status */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">Patient Name:</span>
            <span className="font-bold text-slate-900">{patient.name} ({patient.age}y, {patient.gender})</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-200">
            <span className="text-slate-500 font-medium">Today's Temperature Reading:</span>
            {roundStatus.todayReading ? (
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-slate-900">
                  {roundStatus.todayReading.temperature.toFixed(1)}°C
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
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
            ) : (
              <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                PENDING (NOT TAKEN YET)
              </span>
            )}
          </div>

          {roundStatus.todayReading && (
            <div className="text-[11px] text-slate-500 flex items-center justify-between">
              <span>Taken by {roundStatus.todayReading.nurseName}</span>
              <span>{formatTimeFromISO(roundStatus.todayReading.measurementTimestamp)}</span>
            </div>
          )}
        </div>

        {/* RULE 2 WARNING BANNER IF TEMPERATURE IS MISSING */}
        {isTempPending && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-3 shadow-sm">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-950">
                Temperature measurement pending. Doctor visit cannot be completed yet.
              </p>
              <p className="mt-1 text-amber-800 leading-relaxed">
                Patient temperature has not been recorded today. Please ensure nursing measurement is completed before the doctor visit. In accordance with facility safety protocol, physicians do not conduct bedside rounds prior to nursing vital signs capture.
              </p>
            </div>
          </div>
        )}

        {/* RULE 3 & 4 WARNING IF ALREADY VISITED */}
        {isAlreadyVisited && (
          <div className="mt-4 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Doctor Visit Already Completed Today</p>
              <p className="mt-1 text-blue-700">
                Doctor round has already been conducted and recorded for today by {roundStatus.todayVisit?.doctorName} at{' '}
                {formatTimeFromISO(roundStatus.todayVisit?.visitTimestamp || '')}. Duplicate visits on the same calendar day are blocked.
              </p>
              {roundStatus.todayVisit?.consultationNotes && (
                <div className="mt-2 p-2 bg-white rounded border border-blue-100 text-slate-700 italic">
                  "{roundStatus.todayVisit.consultationNotes}"
                </div>
              )}
            </div>
          </div>
        )}

        {/* Consultation Form (Only allowed if temperature taken and not already visited) */}
        {!isAlreadyVisited && (
          <form onSubmit={handleCompleteVisit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Physician Consultation Notes <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                disabled={isTempPending}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isTempPending
                    ? 'Round blocked until temperature recorded by nurse...'
                    : 'e.g., Lungs clear to auscultation, hydration adequate, patient afebrile and tolerating oral nutrition well.'
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs text-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>

            <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
              Attending Physician: <strong>{currentUser.name}</strong> ({currentRole}) • Visit date: {today}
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
                <span className="font-bold">Doctor round completed and signed off successfully!</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={success}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={isTempPending || isAlreadyVisited || success}
                className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {success ? 'Round Completed!' : 'Complete Doctor Round'}
              </button>
            </div>
          </form>
        )}

        {isAlreadyVisited && (
          <div className="flex justify-end pt-4 border-t border-slate-100 mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
