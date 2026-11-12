'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Patient } from '@/types';
import { AlertCircle, CheckCircle2, Thermometer, X } from 'lucide-react';
import { getTodayDateString } from '@/lib/dateUtils';

interface TemperatureRecordModalProps {
  patient: Patient;
  onClose: () => void;
  onSuccess?: () => void;
}

export function TemperatureRecordModal({ patient, onClose, onSuccess }: TemperatureRecordModalProps) {
  const { recordTemperature, facilitySettings, currentRole, currentUser } = useApp();
  const [temperature, setTemperature] = useState<string>('36.8');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const val = parseFloat(temperature);
    if (isNaN(val)) {
      setError('Please enter a valid numerical temperature.');
      return;
    }

    const res = recordTemperature(patient.id, val, notes);
    if (!res.success) {
      setError(res.error || 'Failed to record temperature.');
    } else {
      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 900);
    }
  };

  const isFeverProjected = !isNaN(parseFloat(temperature)) && parseFloat(temperature) >= facilitySettings.feverThreshold;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Thermometer className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Record Daily Temperature</h3>
              <p className="text-xs text-slate-500">Date: {getTodayDateString()} (Facility Today)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Patient Context Card */}
        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-slate-400 font-medium">Patient:</span>
            <p className="font-bold text-slate-900">{patient.name}</p>
          </div>
          <div>
            <span className="text-slate-400 font-medium">Patient ID / Room:</span>
            <p className="font-bold text-slate-900">{patient.patientNumber} • Room {patient.roomNumber}</p>
          </div>
          <div className="col-span-2">
            <span className="text-slate-400 font-medium">Condition:</span>
            <p className="text-slate-700 font-medium">{patient.primaryCondition}</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">
                Temperature (°C) <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">
                Validation bounds: {facilitySettings.validationMinTemp}°C - {facilitySettings.validationMaxTemp}°C
              </span>
            </div>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                min={facilitySettings.validationMinTemp}
                max={facilitySettings.validationMaxTemp}
                required
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder="e.g. 36.8"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg font-bold text-slate-900 pr-12"
              />
              <span className="absolute right-4 top-3 text-sm font-bold text-slate-400">°C</span>
            </div>

            {/* Fever indicator badge */}
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Clinical Fever Threshold: <strong className="text-slate-700">{facilitySettings.feverThreshold}°C</strong>
              </span>
              {isFeverProjected ? (
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold border border-red-200">
                  Fever Detected (≥ {facilitySettings.feverThreshold}°C)
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold border border-emerald-200">
                  Fever-Free (&lt; {facilitySettings.feverThreshold}°C)
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Clinical Observation Notes (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Patient reports mild headache, alert and oriented, oral thermometer used."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs text-slate-900"
            />
          </div>

          <div className="text-[11px] text-slate-400 bg-blue-50/60 p-2.5 rounded-lg border border-blue-100">
            Recorded by: <strong>{currentUser.name}</strong> ({currentRole}) • Today's date will be permanently associated with this reading. Duplicate readings for today will be rejected.
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
              <span className="font-bold">Temperature recorded successfully! Updating clinical queues...</span>
            </div>
          )}

          {/* Actions */}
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
              className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors disabled:opacity-50"
            >
              {success ? 'Saved!' : 'Save Temperature Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
