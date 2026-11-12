'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  AlertOctagon,
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  FileText,
  HeartPulse,
  Info,
  Plus,
  Shield,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  X
} from 'lucide-react';
import { FinalOutcomeType } from '@/types';
import { formatDateTime } from '@/lib/dateUtils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine
} from 'recharts';

export function TreatmentOutcomesScreen() {
  const {
    metrics,
    patientOutcomes,
    patients,
    recordPatientOutcome,
    facilitySettings,
    currentUser,
    currentRole
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [outcomeType, setOutcomeType] = useState<FinalOutcomeType>('DIED');
  const [outcomeNotes, setOutcomeNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activePatients = patients.filter((p) => p.status === 'ACTIVE');

  // Chart data comparing observed vs benchmark
  const benchmarkComparisonData = [
    {
      metric: 'Mortality Rate',
      observed: metrics.mortalityRate || 0,
      benchmark: facilitySettings.mortalityBenchmark,
      benchmarkLabel: '15.0% Max Benchmark',
      isViolation: metrics.isMortalityExceeded,
      unit: '%'
    },
    {
      metric: 'Treatment Success',
      observed: metrics.treatmentSuccessRate || 0,
      benchmark: facilitySettings.successBenchmark,
      benchmarkLabel: '85.0% Min Target',
      isViolation: metrics.isSuccessBelowBenchmark,
      unit: '%'
    }
  ];

  const handleRecordOutcome = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedPatientId) {
      setError('Please select an active patient to close outcome.');
      return;
    }

    const res = recordPatientOutcome(selectedPatientId, outcomeType, outcomeNotes);
    if (!res.success) {
      setError(res.error || 'Failed to record outcome.');
    } else {
      setShowAddModal(false);
      setSelectedPatientId('');
      setOutcomeNotes('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-purple-100 text-purple-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Epidemiological Surveillance
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">Treatment Outcomes & Benchmark Analytics</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Statistically evaluating closed quarantine cases against the 15% mortality ceiling and 85% treatment success floor.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>Record Closed Case Outcome</span>
        </button>
      </div>

      {/* Prominent Benchmark Alerts */}
      {metrics.isMortalityExceeded && (
        <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-300 text-red-950 shadow-sm flex items-start gap-3.5">
          <AlertOctagon className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-red-950 uppercase tracking-wide">
                Critical Alert: Mortality Rate Exceeds 15% Facility Ceiling
              </h3>
              <span className="px-2 py-0.5 rounded font-black text-xs bg-red-200 text-red-900">
                {metrics.mortalityRate}% vs 15.0%
              </span>
            </div>
            <p className="text-xs text-red-800 mt-1 leading-relaxed">
              Observed mortality has reached <strong>{metrics.mortalityRate}%</strong> ({metrics.deathsCount} deaths out of {metrics.totalClosedCases} closed cases). Facility protocol dictates immediate review of supportive therapy, antipyretic delivery schedules, and oxygen triage protocols.
            </p>
          </div>
        </div>
      )}

      {metrics.isSuccessBelowBenchmark && (
        <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 shadow-sm flex items-start gap-3.5">
          <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-amber-950 uppercase tracking-wide">
                Warning: Treatment Success Rate Falls Below 85% Target
              </h3>
              <span className="px-2 py-0.5 rounded font-black text-xs bg-amber-200 text-amber-900">
                {metrics.treatmentSuccessRate}% vs 85.0%
              </span>
            </div>
            <p className="text-xs text-amber-800 mt-1 leading-relaxed">
              Observed cure and discharge rate is <strong>{metrics.treatmentSuccessRate}%</strong> ({metrics.recoveriesCount} recoveries out of {metrics.totalClosedCases} closed cases). Target standard is 85.0%.
            </p>
          </div>
        </div>
      )}

      {/* Mathematical Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Closed Cases Denominator Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Closed Cases (Denominator)
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{metrics.totalClosedCases}</span>
            <span className="text-slate-400 font-semibold text-xs">Patients</span>
          </div>
          <div className="mt-2.5 text-xs text-slate-600 space-y-1">
            <div className="flex justify-between">
              <span>Recoveries:</span>
              <strong className="text-emerald-700">{metrics.recoveriesCount}</strong>
            </div>
            <div className="flex justify-between">
              <span>Deaths:</span>
              <strong className="text-red-700">{metrics.deathsCount}</strong>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
            Active patients ({metrics.totalActivePatients}) are strictly excluded from closed denominator.
          </div>
        </div>

        {/* Mortality Rate Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Observed Mortality Rate
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-black ${
                metrics.isMortalityExceeded ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {metrics.mortalityRate !== null ? `${metrics.mortalityRate}%` : 'N/A'}
            </span>
            <span className="text-xs text-slate-400">vs 15.0% Limit</span>
          </div>
          <div className="mt-2.5 text-xs text-slate-600">
            Formula: <span className="font-mono font-bold">({metrics.deathsCount} / {metrics.totalClosedCases}) × 100</span>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span>Benchmark: <strong>15.0%</strong></span>
            {metrics.isMortalityExceeded ? (
              <span className="text-red-600 font-bold">EXCEEDED</span>
            ) : (
              <span className="text-emerald-600 font-bold">PASSED</span>
            )}
          </div>
        </div>

        {/* Treatment Success Rate Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Treatment Success Rate
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-black ${
                metrics.isSuccessBelowBenchmark ? 'text-amber-600' : 'text-emerald-600'
              }`}
            >
              {metrics.treatmentSuccessRate !== null ? `${metrics.treatmentSuccessRate}%` : 'N/A'}
            </span>
            <span className="text-xs text-slate-400">vs 85.0% Target</span>
          </div>
          <div className="mt-2.5 text-xs text-slate-600">
            Formula: <span className="font-mono font-bold">({metrics.recoveriesCount} / {metrics.totalClosedCases}) × 100</span>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span>Benchmark: <strong>85.0%</strong></span>
            {metrics.isSuccessBelowBenchmark ? (
              <span className="text-amber-600 font-bold">BELOW TARGET</span>
            ) : (
              <span className="text-emerald-600 font-bold">PASSED</span>
            )}
          </div>
        </div>

        {/* Reporting Period & Scope Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Reporting Period & Scope
          </span>
          <div className="mt-2 text-xs text-slate-700 space-y-1.5">
            <div>
              <span className="text-slate-400 block text-[10px]">FACILITY</span>
              <strong className="text-slate-900">Quarantine & Treatment Center</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">ACTIVE MONITORING</span>
              <strong>74-Patient Cohort</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">EPIDEMIOLOGICAL WINDOW</span>
              <span>All recorded facility admissions to date</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Bar Chart: Observed vs Benchmark */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-purple-600" />
              <span>Statistical Performance vs Benchmarks</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Comparison of closed patient outcomes against facility quality benchmarks.
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={benchmarkComparisonData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="metric" stroke="#64748b" fontSize={12} fontStyle="bold" />
              <YAxis domain={[0, 100]} unit="%" stroke="#64748b" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  color: '#fff',
                  borderRadius: '0.75rem',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="observed" name="Observed Rate (%)" radius={[8, 8, 0, 0]}>
                {benchmarkComparisonData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.metric === 'Mortality Rate'
                        ? entry.isViolation
                          ? '#ef4444'
                          : '#2563eb'
                        : entry.isViolation
                        ? '#f59e0b'
                        : '#10b981'
                    }
                  />
                ))}
              </Bar>
              <Bar
                dataKey="benchmark"
                name="Facility Benchmark Target (%)"
                fill="#94a3b8"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Clinical Disclaimer from Section 12 */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2.5">
          <Info className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Clinical & Epidemiological Disclaimer:</strong> Observed outcome metrics reflect facility surveillance data and must not be interpreted as causal proof of treatment effectiveness. Rates are sensitive to cohort comorbidities, admission delay, and viral load variance.
          </span>
        </div>
      </div>

      {/* Closed Outcomes Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">
            Closed Patient Outcomes Registry ({patientOutcomes.length})
          </h3>
          <span className="text-xs text-slate-500">
            Historical outcomes used in denominator
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Patient Name & ID</th>
                <th className="py-3 px-4">Outcome</th>
                <th className="py-3 px-4">Certified By</th>
                <th className="py-3 px-4">Clinical Case Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patientOutcomes.map((item) => {
                const pat = patients.find((p) => p.id === item.patientId);
                const isRecovered = item.outcome === 'RECOVERED';

                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                      {item.outcomeDate}
                    </td>

                    <td className="py-3 px-4">
                      <strong className="text-slate-900">{pat?.name || 'Historical Record'}</strong>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        {pat?.patientNumber || item.patientId}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      {isRecovered ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Recovered / Cured Alive
                        </span>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200">
                          Died / Fatal Outcome
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {item.recordedBy}
                    </td>

                    <td className="py-3 px-4 text-slate-600 max-w-sm truncate">
                      {item.notes || <span className="text-slate-400 italic">None logged</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Outcome Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Record Final Patient Outcome</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRecordOutcome} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Patient <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
                >
                  <option value="">-- Choose active patient --</option>
                  {activePatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.patientNumber} — {p.name} (Room {p.roomNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Outcome Result <span className="text-red-500">*</span>
                </label>
                <select
                  value={outcomeType}
                  onChange={(e) => setOutcomeType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
                >
                  <option value="DIED">Died (Fatal Complication)</option>
                  <option value="RECOVERED">Recovered (Discharged Alive)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Clinical Case Details & Notes
                </label>
                <textarea
                  rows={3}
                  value={outcomeNotes}
                  onChange={(e) => setOutcomeNotes(e.target.value)}
                  placeholder="e.g. Cardiorespiratory failure or post-quarantine recovery release."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">{error}</div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-sm"
                >
                  Save Outcome
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
