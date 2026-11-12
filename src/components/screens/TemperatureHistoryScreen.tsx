'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Flame,
  HeartPulse,
  Search,
  Thermometer,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { formatDateTime } from '@/lib/dateUtils';
import { TemperatureCorrectionModal } from '@/components/modals/TemperatureCorrectionModal';
import { Patient, TemperatureReading } from '@/types';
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

export function TemperatureHistoryScreen() {
  const { temperatureReadings, patients, facilitySettings, navigateTo } = useApp();
  const [selectedPatientId, setSelectedPatientId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [correctionTarget, setCorrectionTarget] = useState<{ patient: Patient; reading: TemperatureReading } | null>(null);

  // Filtered readings
  const filteredReadings = useMemo(() => {
    return temperatureReadings
      .filter((r) => {
        if (selectedPatientId !== 'ALL' && r.patientId !== selectedPatientId) {
          return false;
        }
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const patient = patients.find((p) => p.id === r.patientId);
        return (
          patient?.name.toLowerCase().includes(q) ||
          patient?.patientNumber.toLowerCase().includes(q) ||
          r.notes?.toLowerCase().includes(q) ||
          r.nurseName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.measurementTimestamp).getTime() - new Date(a.measurementTimestamp).getTime());
  }, [temperatureReadings, selectedPatientId, searchQuery, patients]);

  // Chart data: if single patient selected, plot chronological curve. If all, plot daily averages.
  const chartData = useMemo(() => {
    if (selectedPatientId !== 'ALL') {
      const patientReadings = temperatureReadings
        .filter((r) => r.patientId === selectedPatientId)
        .sort((a, b) => new Date(a.measurementTimestamp).getTime() - new Date(b.measurementTimestamp).getTime());

      return patientReadings.map((r) => ({
        label: r.measurementDate.slice(5),
        temperature: r.temperature,
        isFever: r.temperature >= facilitySettings.feverThreshold,
        notes: r.notes || '',
        count: 1,
        fevers: r.temperature >= facilitySettings.feverThreshold ? 1 : 0
      }));
    } else {
      // Group by date for average
      const dateMap: Record<string, { total: number; count: number; fevers: number }> = {};
      temperatureReadings.forEach((r) => {
        if (!dateMap[r.measurementDate]) {
          dateMap[r.measurementDate] = { total: 0, count: 0, fevers: 0 };
        }
        dateMap[r.measurementDate].total += r.temperature;
        dateMap[r.measurementDate].count += 1;
        if (r.temperature >= facilitySettings.feverThreshold) {
          dateMap[r.measurementDate].fevers += 1;
        }
      });

      return Object.keys(dateMap)
        .sort()
        .map((date) => {
          const avg = Number((dateMap[date].total / dateMap[date].count).toFixed(2));
          return {
            label: date.slice(5),
            temperature: avg,
            isFever: avg >= facilitySettings.feverThreshold,
            notes: `${dateMap[date].count} measurements recorded`,
            count: dateMap[date].count,
            fevers: dateMap[date].fevers
          };
        });
    }
  }, [temperatureReadings, selectedPatientId, facilitySettings.feverThreshold]);

  const selectedPatientObj = patients.find((p) => p.id === selectedPatientId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-blue-100 text-blue-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Clinical Thermal Surveillance
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">Patient Temperature History & Trends</h1>
          <p className="text-xs text-slate-500 mt-1">
            Audited clinical temperature logs. Benchmark threshold: <strong>{facilitySettings.feverThreshold}°C</strong>
          </p>
        </div>

        {/* Patient Selector Filter */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-600">Filter Patient:</label>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Facility Patients ({patients.length})</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.patientNumber} — {p.name} (Room {p.roomNumber})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <span>
                {selectedPatientId === 'ALL'
                  ? 'Facility Mean Temperature Trend (°C)'
                  : `Temperature Curve: ${selectedPatientObj?.name} (${selectedPatientObj?.patientNumber})`}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Red reference line indicates clinician-approved fever threshold ({facilitySettings.feverThreshold}°C)
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="h-3 w-3 rounded-full bg-blue-600" /> Recorded Temp
            </span>
            <span className="flex items-center gap-1.5 text-red-600 font-semibold">
              <span className="h-0.5 w-4 bg-red-500" /> Fever Line ({facilitySettings.feverThreshold}°C)
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
              <YAxis domain={[35.5, 41.0]} stroke="#94a3b8" fontSize={11} unit="°C" />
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
                  value: `Fever Threshold ${facilitySettings.feverThreshold}°C`,
                  fill: '#ef4444',
                  fontSize: 10,
                  position: 'insideTopRight'
                }}
              />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{ r: 4, fill: '#2563eb' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* History Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">
            Recorded Measurement Records ({filteredReadings.length})
          </h3>
          <div className="relative w-72">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by notes or nurse..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Room</th>
                <th className="py-3 px-4">Temperature</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Nurse / Clinician</th>
                <th className="py-3 px-4">Clinical Observations</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReadings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No temperature records found for this filter.
                  </td>
                </tr>
              ) : (
                filteredReadings.map((reading) => {
                  const pat = patients.find((p) => p.id === reading.patientId);
                  const isFever = reading.temperature >= facilitySettings.feverThreshold;

                  return (
                    <tr key={reading.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                        {formatDateTime(reading.measurementTimestamp)}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          onClick={() => pat && navigateTo('PATIENT_DETAILS', pat.id)}
                          className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer"
                        >
                          {pat?.name || 'Unknown Patient'}
                        </span>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {pat?.patientNumber}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-bold text-slate-800">
                        Room {pat?.roomNumber || '—'}
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-black text-sm text-slate-900">
                          {reading.temperature.toFixed(1)}°C
                        </span>
                        {reading.isCorrected && (
                          <span className="ml-1 text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                            Audited
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {isFever ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                            Fever (≥ {facilitySettings.feverThreshold}°C)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                            Afebrile (&lt; {facilitySettings.feverThreshold}°C)
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {reading.nurseName}
                      </td>

                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                        {reading.notes || <span className="text-slate-400 italic">None</span>}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {pat && (
                          <button
                            onClick={() => setCorrectionTarget({ patient: pat, reading })}
                            className="px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 rounded border border-amber-200"
                            title="Audit-corrected update"
                          >
                            Correct
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audited Correction Modal */}
      {correctionTarget && (
        <TemperatureCorrectionModal
          patient={correctionTarget.patient}
          reading={correctionTarget.reading}
          onClose={() => setCorrectionTarget(null)}
        />
      )}
    </div>
  );
}
