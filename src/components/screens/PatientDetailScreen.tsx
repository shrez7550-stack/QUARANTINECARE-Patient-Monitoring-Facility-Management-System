'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Flame,
  HeartPulse,
  Plus,
  Shield,
  Stethoscope,
  Thermometer,
  User,
  UserCheck
} from 'lucide-react';
import {
  evaluateDischargeEligibility,
  getPatientDailyDoctorRoundStatus,
  getPatientDailyMeasurementStatus
} from '@/lib/feverLogic';
import { formatDateTime, getTodayDateString } from '@/lib/dateUtils';
import { TemperatureRecordModal } from '@/components/modals/TemperatureRecordModal';
import { TemperatureCorrectionModal } from '@/components/modals/TemperatureCorrectionModal';
import { DoctorVisitModal } from '@/components/modals/DoctorVisitModal';
import { DischargeRecommendModal } from '@/components/modals/DischargeRecommendModal';
import { TemperatureReading } from '@/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

export function PatientDetailScreen() {
  const {
    selectedPatientId,
    patients,
    temperatureReadings,
    doctorVisits,
    dischargeRecommendations,
    facilitySettings,
    navigateTo,
    currentRole,
    currentUser
  } = useApp();

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [correctionTarget, setCorrectionTarget] = useState<TemperatureReading | null>(null);

  const patient = patients.find((p) => p.id === selectedPatientId) || patients[0];
  if (!patient) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>No patient selected.</p>
        <button
          onClick={() => navigateTo('PATIENT_DIRECTORY')}
          className="mt-3 text-blue-600 underline font-bold text-xs"
        >
          Return to Patient Directory
        </button>
      </div>
    );
  }

  const today = getTodayDateString();
  const measurementStatus = getPatientDailyMeasurementStatus(patient.id, temperatureReadings, today);
  const roundStatus = getPatientDailyDoctorRoundStatus(patient.id, temperatureReadings, doctorVisits, today);
  const dischargeEval = evaluateDischargeEligibility(patient, temperatureReadings, facilitySettings);

  const patientReadings = temperatureReadings
    .filter((r) => r.patientId === patient.id)
    .sort((a, b) => new Date(b.measurementTimestamp).getTime() - new Date(a.measurementTimestamp).getTime());

  const patientVisits = doctorVisits
    .filter((v) => v.patientId === patient.id)
    .sort((a, b) => new Date(b.visitTimestamp).getTime() - new Date(a.visitTimestamp).getTime());

  // Chart data chronological
  const chartData = [...patientReadings]
    .sort((a, b) => new Date(a.measurementTimestamp).getTime() - new Date(b.measurementTimestamp).getTime())
    .map((r) => ({
      date: r.measurementDate.slice(5),
      temperature: r.temperature,
      isFever: r.temperature >= facilitySettings.feverThreshold
    }));

  return (
    <div className="space-y-6">
      {/* Top Navigation & Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigateTo('PATIENT_DIRECTORY')}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Directory</span>
        </button>

        <div className="flex items-center gap-2">
          {currentRole === 'NURSE' && patient.status === 'ACTIVE' && (
            <button
              onClick={() => setShowRecordModal(true)}
              disabled={measurementStatus.status === 'COMPLETED'}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              <Thermometer className="h-4 w-4" />
              <span>
                {measurementStatus.status === 'COMPLETED' ? 'Temp Recorded Today' : 'Record Today\'s Temp'}
              </span>
            </button>
          )}

          {currentRole === 'DOCTOR' && patient.status === 'ACTIVE' && (
            <>
              <button
                onClick={() => setShowDoctorModal(true)}
                disabled={roundStatus.status === 'DOCTOR_VISIT_COMPLETED'}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                <Stethoscope className="h-4 w-4" />
                <span>
                  {roundStatus.status === 'DOCTOR_VISIT_COMPLETED' ? 'Round Signed Off' : 'Conduct Round'}
                </span>
              </button>

              {dischargeEval.isEligible && (
                <button
                  onClick={() => setShowDischargeModal(true)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <Award className="h-4 w-4" />
                  <span>Recommend Discharge</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Patient Hero Profile Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-black text-xl shadow-md">
            {patient.patientNumber.slice(-3)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">{patient.name}</h1>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {patient.patientNumber}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  patient.status === 'ACTIVE'
                    ? 'bg-blue-100 text-blue-800'
                    : patient.status === 'DISCHARGED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {patient.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Quarantine Room: <strong className="text-slate-800">Room {patient.roomNumber}</strong> • Admitted: {patient.admissionDate} • Age: {patient.age}y ({patient.gender})
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-0.5">
              Primary Condition: {patient.primaryCondition}
            </p>
          </div>
        </div>

        {/* Discharge Status Callout */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 min-w-[240px]">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            3-Day Fever-Free Progress
          </span>
          <div className="mt-1 flex items-center gap-2">
            <span
              className={`text-2xl font-black ${
                dischargeEval.isEligible ? 'text-emerald-600' : 'text-slate-900'
              }`}
            >
              {dischargeEval.consecutiveFeverFreeDays} / 3
            </span>
            <span className="text-xs text-slate-500 font-semibold">Completed Days</span>
          </div>
          <div className="mt-2 w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full ${dischargeEval.isEligible ? 'bg-emerald-500' : 'bg-blue-500'}`}
              style={{ width: `${(dischargeEval.consecutiveFeverFreeDays / 3) * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {dischargeEval.isEligible ? 'Ready for Discharge Recommendation' : dischargeEval.summaryMessage}
          </span>
        </div>
      </div>

      {/* 3-Day Fever-Free Evidence Audit Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Discharge Qualification Audit Evidence (Head Doctor Criterion)
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Fever Threshold: <strong className="text-slate-800">{facilitySettings.feverThreshold}°C</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          {dischargeEval.evidence.map((ev, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-xl border ${
                ev.isFeverFree
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                  : 'bg-red-50/60 border-red-200 text-red-950'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs">{ev.dayLabel}</span>
                <span className="text-[10px] font-mono text-slate-500">{ev.date}</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-black">
                  {ev.hasReading ? `${ev.temperature?.toFixed(1)}°C` : 'NO RECORD'}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    ev.isFeverFree ? 'bg-emerald-200 text-emerald-800' : 'bg-red-200 text-red-800'
                  }`}
                >
                  {ev.isFeverFree ? 'Afebrile' : ev.hasReading ? 'Fever Spike' : 'Missing'}
                </span>
              </div>
              <p className="text-[11px] mt-1 text-slate-600">{ev.statusText}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Temperature Trend Chart */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-blue-600" />
              <span>Full Stay Temperature Trajectory</span>
            </h3>
            <p className="text-xs text-slate-400">
              Chronological temperature curve since admission
            </p>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
              <YAxis domain={[35.5, 40.5]} stroke="#94a3b8" fontSize={11} unit="°C" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  color: '#fff',
                  borderRadius: '0.75rem',
                  fontSize: '12px'
                }}
              />
              <ReferenceLine
                y={facilitySettings.feverThreshold}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{
                  value: `Fever Line ${facilitySettings.feverThreshold}°C`,
                  fill: '#ef4444',
                  fontSize: 10
                }}
              />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{ r: 4, fill: '#2563eb' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Clinical Logs Split: Temperature Readings & Doctor Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-blue-600" />
              <span>Temperature History ({patientReadings.length})</span>
            </h3>
          </div>

          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {patientReadings.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No readings logged yet.</div>
            ) : (
              patientReadings.map((reading) => (
                <div key={reading.id} className="p-3.5 hover:bg-slate-50 flex items-start justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-slate-900">
                        {reading.temperature.toFixed(1)}°C
                      </span>
                      {reading.temperature >= facilitySettings.feverThreshold ? (
                        <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.2 rounded">
                          Fever
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded">
                          Afebrile
                        </span>
                      )}
                      {reading.isCorrected && (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1 py-0.2 rounded">
                          Audited Correction
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {reading.notes || 'Routine observation'}
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      By {reading.nurseName} • {formatDateTime(reading.measurementTimestamp)}
                    </span>
                  </div>

                  {reading.measurementDate === today && (
                    <button
                      onClick={() => setCorrectionTarget(reading)}
                      className="px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px] font-semibold border border-slate-200"
                    >
                      Correct
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Doctor Visits */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-emerald-600" />
              <span>Doctor Bedside Rounds History ({patientVisits.length})</span>
            </h3>
          </div>

          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {patientVisits.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No doctor visits recorded yet.</div>
            ) : (
              patientVisits.map((visit) => (
                <div key={visit.id} className="p-3.5 hover:bg-slate-50 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{visit.doctorName}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {formatDateTime(visit.visitTimestamp)}
                    </span>
                  </div>
                  <div className="mt-1.5 p-2 bg-slate-50 rounded-lg border border-slate-100 text-slate-700 italic">
                    "{visit.consultationNotes}"
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showRecordModal && (
        <TemperatureRecordModal
          patient={patient}
          onClose={() => setShowRecordModal(false)}
        />
      )}

      {showDoctorModal && (
        <DoctorVisitModal
          patient={patient}
          onClose={() => setShowDoctorModal(false)}
        />
      )}

      {showDischargeModal && (
        <DischargeRecommendModal
          patient={patient}
          onClose={() => setShowDischargeModal(false)}
        />
      )}

      {correctionTarget && (
        <TemperatureCorrectionModal
          patient={patient}
          reading={correctionTarget}
          onClose={() => setCorrectionTarget(null)}
        />
      )}
    </div>
  );
}
