'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Patient, TemperatureReading } from '@/types';
import { AlertCircle, CheckCircle2, Edit3, X } from 'lucide-react';

interface TemperatureCorrectionModalProps {
  patient: Patient;
  reading: TemperatureReading;
  onClose: () => void;
  onSuccess?: () => void;
}

export function TemperatureCorrectionModal({
  patient,
  reading,
  onClose,
  onSuccess
}: TemperatureCorrectionModalProps) {
  const { correctTemperature, facilitySettings, currentUser, currentRole } = useApp();
  const [correctedValue, setCorrectedValue] = useState<string>(reading.temperature.toString());
  const [reason, setReason] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const handleCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const val = parseFloat(correctedValue);
    if (isNaN(val)) {
      setError('Please provide a valid numerical temperature.');
      return;
    }

    if (!reason || reason.trim().length < 5) {
      setError('Please provide an audited reason for this clinical correction (minimum 5 characters).');
      return;
    }

    const res = correctTemperature(reading.id, val, reason);
    if (!res.success) {
      setError(res.error || 'Failed to apply audited correction.');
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
            <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
              <Edit3 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Audited Temperature Correction</h3>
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

        {/* Audit Notice */}
        <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs leading-relaxed">
          <strong>Clinical Audit Warning:</strong> Direct overwrites are prohibited by protocol. This change will be permanently logged in the facility audit trail with previous value, corrected value, user identity, and mandatory reason.
        </div>

        {/* Existing Reading Information */}
        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-slate-400">Recorded Date:</span>
            <p className="font-semibold text-slate-800">{reading.measurementDate}</p>
          </div>
          <div>
            <span className="text-slate-400">Original Value:</span>
            <p className="font-bold text-slate-900 text-sm">{reading.temperature.toFixed(1)}°C</p>
          </div>
          <div>
            <span className="text-slate-400">Originally Logged By:</span>
            <p className="font-semibold text-slate-800">{reading.nurseName}</p>
          </div>
          <div>
            <span className="text-slate-400">Correcting Clinician:</span>
            <p className="font-bold text-blue-700">{currentUser.name} ({currentRole})</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleCorrection} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Corrected Temperature (°C) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                min={facilitySettings.validationMinTemp}
                max={facilitySettings.validationMaxTemp}
                required
                value={correctedValue}
                onChange={(e) => setCorrectedValue(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold text-slate-900 pr-12 text-base"
              />
              <span className="absolute right-4 top-2.5 text-sm font-bold text-slate-400">°C</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mandatory Reason for Correction <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Clinical thermometer recalibration required; re-measurement verified with axillary check."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs text-slate-900"
            />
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
              <span className="font-bold">Correction recorded in audit trail successfully!</span>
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
              disabled={success}
              className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm transition-colors disabled:opacity-50"
            >
              {success ? 'Saved!' : 'Submit Audited Correction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
