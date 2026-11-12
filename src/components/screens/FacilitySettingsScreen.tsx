'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Globe,
  RefreshCw,
  Save,
  Settings,
  Shield,
  Thermometer,
  Users
} from 'lucide-react';

export function FacilitySettingsScreen() {
  const { facilitySettings, updateFacilitySettings, resetDemoData, currentUser, currentRole } = useApp();

  const [feverThreshold, setFeverThreshold] = useState<string>(facilitySettings.feverThreshold.toString());
  const [isConfigured, setIsConfigured] = useState<boolean>(facilitySettings.isFeverThresholdConfigured);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const val = parseFloat(feverThreshold);
    if (isNaN(val) || val < 35.0 || val > 41.0) {
      setError('Please provide a plausible clinical fever threshold between 35.0°C and 41.0°C.');
      return;
    }

    const res = updateFacilitySettings({
      feverThreshold: Number(val.toFixed(1)),
      isFeverThresholdConfigured: isConfigured
    });

    if (!res.success) {
      setError(res.error || 'Failed to update facility settings.');
    } else {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-slate-100 text-slate-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Facility Configuration
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">Facility Operating Parameters & Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure clinical fever threshold, capacity safeguards, and demo state parameters.
          </p>
        </div>

        <button
          onClick={() => resetDemoData()}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset All Demo Data</span>
        </button>
      </div>

      {/* Settings Form */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm max-w-3xl">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Section: Clinical Fever Threshold */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Thermometer className="h-4 w-4 text-red-500" />
              <h3 className="text-sm font-bold text-slate-900">
                Clinician-Approved Fever Threshold (°C)
              </h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              <strong>Crucial Clinical Rule:</strong> The virus assessment does not define a hardcoded numerical fever threshold. The head doctor requires an administrator configuration in Celsius. Recorded temperatures at or above (≥) this value count as fever; readings below (&lt;) count as fever-free.
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Threshold Value in Celsius (°C) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="35.0"
                    max="41.0"
                    required
                    value={feverThreshold}
                    onChange={(e) => setFeverThreshold(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                  />
                  <span className="absolute right-4 top-3 text-sm font-bold text-slate-400">°C</span>
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Recommended medical standard: 37.8°C or 38.0°C.
                </span>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer mt-5">
                  <input
                    type="checkbox"
                    checked={isConfigured}
                    onChange={(e) => setIsConfigured(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    Threshold Active & Clinically Approved
                  </span>
                </label>
                <p className="text-[11px] text-slate-400 mt-1">
                  If unchecked, 3-day fever-free discharge eligibility calculations are halted with status "Clinical Threshold Not Configured".
                </p>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section: Facility Capacity Guard */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">Facility Bed Capacity Standard</h3>
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Maximum Bed Occupancy
                </label>
                <input
                  type="text"
                  disabled
                  value="74 Beds (Hard Constraint)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs text-slate-600 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Physiological Input Bounds
                </label>
                <input
                  type="text"
                  disabled
                  value="30.0°C - 45.0°C (Validation Only)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs text-slate-600 font-bold"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section: Benchmarks */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Globe className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Epidemiological Benchmarks</h3>
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mortality Benchmark Ceiling
                </label>
                <input
                  type="text"
                  disabled
                  value="15.0% (Warning triggered if exceeded)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs text-slate-600 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Treatment Success Floor
                </label>
                <input
                  type="text"
                  disabled
                  value="85.0% (Warning triggered if below)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs text-slate-600 font-bold"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
              <span className="font-bold">Facility settings and clinical threshold updated successfully!</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Last updated by: <strong>{facilitySettings.lastUpdatedBy || currentUser.name}</strong>
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm flex items-center gap-2 transition-all"
            >
              <Save className="h-4 w-4" />
              <span>Save Facility Configurations</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
