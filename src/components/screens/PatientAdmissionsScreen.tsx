'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Plus,
  Shield,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';
import { getTodayDateString } from '@/lib/dateUtils';
import { Patient } from '@/types';

export function PatientAdmissionsScreen() {
  const {
    registerPatient,
    metrics,
    facilitySettings,
    patients,
    navigateTo,
    currentUser,
    currentRole
  } = useApp();

  const [name, setName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [age, setAge] = useState('38');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');
  const [primaryCondition, setPrimaryCondition] = useState('Suspected Viral Syndrome - Prolonged Fever');
  const [error, setError] = useState<string | null>(null);
  const [successPatient, setSuccessPatient] = useState<Patient | null>(null);

  // Suggest next room number based on free rooms (101-174)
  const occupiedRooms = new Set(
    patients.filter((p) => p.status === 'ACTIVE').map((p) => p.roomNumber)
  );
  let suggestedRoom = '';
  for (let i = 101; i <= 174; i++) {
    if (!occupiedRooms.has(String(i))) {
      suggestedRoom = String(i);
      break;
    }
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessPatient(null);

    const room = roomNumber.trim() || suggestedRoom;
    const res = registerPatient(name, room, parseInt(age, 10), gender, primaryCondition);

    if (!res.success) {
      setError(res.error || 'Failed to register patient.');
    } else {
      setSuccessPatient(res.patient || null);
      setName('');
      setRoomNumber('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-purple-100 text-purple-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Facility Triage & Capacity Guard
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">Patient Admissions & Bed Allocation</h1>
          <p className="text-xs text-slate-500 mt-1">
            Maximum facility capacity: <strong>{facilitySettings.maximumCapacity} beds</strong>. Strict safety limit enforced.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              metrics.isCapacityFull
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>
              {metrics.occupiedBeds} / {facilitySettings.maximumCapacity} Beds Occupied
              {metrics.isCapacityFull ? ' (FULL)' : ` (${metrics.availableBeds} Available)`}
            </span>
          </div>
        </div>
      </div>

      {/* FULL CAPACITY OBVIOUS WARNING */}
      {metrics.isCapacityFull && (
        <div className="p-5 rounded-2xl bg-red-50 border-2 border-red-300 text-red-950 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold flex-shrink-0">
            <Lock className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-black uppercase tracking-wide text-red-950">
              Facility is at full capacity. No beds are currently available.
            </h3>
            <p className="text-xs text-red-800 mt-1 leading-relaxed">
              All 74 quarantine beds are currently assigned to active patients. In accordance with facility safety regulations and epidemiological protocol, new patient registrations are strictly blocked until an active patient completes the 3-day fever-free requirement and is confirmed discharged by administration.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <button
                onClick={() => navigateTo('DISCHARGE_MANAGEMENT')}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Review Pending Discharges ({metrics.pendingDischargeRecommendationsCount})</span>
              </button>
              <span className="text-[11px] text-red-700">
                Discharging an eligible patient will immediately free 1 bed for admission.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* AVAILABLE CAPACITY CALLOUT */}
      {!metrics.isCapacityFull && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="font-bold text-emerald-950">
                Bed Capacity Available: {metrics.availableBeds} Bed(s) Free
              </p>
              <p className="text-emerald-800 text-[11px]">
                Suggested available room for next intake: <strong>Room {suggestedRoom}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Admission Form */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm max-w-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <UserPlus className="h-5 w-5 text-purple-600" />
            <h3 className="text-base font-bold text-slate-900">New Patient Admission Intake</h3>
          </div>
          <span className="text-xs text-slate-400">Date: {getTodayDateString()}</span>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Patient Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                disabled={metrics.isCapacityFull}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jonathan Mercer"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Assigned Quarantine Room <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                disabled={metrics.isCapacityFull}
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder={suggestedRoom ? `e.g. ${suggestedRoom} (Available)` : 'Room number'}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Age (Years) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={120}
                required
                disabled={metrics.isCapacityFull}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-900 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Gender</label>
              <select
                disabled={metrics.isCapacityFull}
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-900 disabled:bg-slate-100 bg-white"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other / Non-binary</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Primary Admitting Diagnosis & Symptoms
            </label>
            <input
              type="text"
              disabled={metrics.isCapacityFull}
              value={primaryCondition}
              onChange={(e) => setPrimaryCondition(e.target.value)}
              placeholder="e.g. Acute Viral Syndrome - Prolonged Fever"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-900 disabled:bg-slate-100"
            />
          </div>

          <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
            Admitting Officer: <strong>{currentUser.name}</strong> ({currentRole}) • Unique sequential Patient ID (e.g. QC-{String(patients.length + 1).padStart(3, '0')}) will be auto-generated.
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {successPatient && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Patient Admitted Successfully: {successPatient.name} ({successPatient.patientNumber})
                </p>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  Assigned to Room {successPatient.roomNumber}. Patient is now active in the nursing temperature queue.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('DAILY_TEMPERATURE_QUEUE')}
                  className="mt-2 text-xs font-bold text-emerald-800 underline"
                >
                  View in Nursing Queue &rarr;
                </button>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={metrics.isCapacityFull}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <UserPlus className="h-4 w-4" />
              <span>Register Patient Admission</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
