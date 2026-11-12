'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  HeartPulse,
  Search,
  Stethoscope,
  Thermometer,
  User,
  Users
} from 'lucide-react';
import {
  getPatientDailyDoctorRoundStatus,
  getPatientDailyMeasurementStatus
} from '@/lib/feverLogic';
import { getTodayDateString } from '@/lib/dateUtils';
import { PatientStatus } from '@/types';

export function PatientDirectoryScreen() {
  const { patients, temperatureReadings, doctorVisits, facilitySettings, navigateTo } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PatientStatus>('ALL');
  const [measurementFilter, setMeasurementFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [roundFilter, setRoundFilter] = useState<'ALL' | 'READY' | 'COMPLETED' | 'AWAITING_TEMP'>('ALL');

  const today = getTodayDateString();

  const patientList = useMemo(() => {
    return patients.map((patient) => {
      const { status: tempStatus, todayReading } = getPatientDailyMeasurementStatus(
        patient.id,
        temperatureReadings,
        today
      );

      const roundStatus = getPatientDailyDoctorRoundStatus(
        patient.id,
        temperatureReadings,
        doctorVisits,
        today
      );

      return {
        patient,
        tempStatus,
        todayReading,
        roundStatus: roundStatus.status
      };
    });
  }, [patients, temperatureReadings, doctorVisits, today]);

  const filteredPatients = useMemo(() => {
    return patientList.filter(({ patient, tempStatus, roundStatus }) => {
      if (statusFilter !== 'ALL' && patient.status !== statusFilter) return false;

      if (measurementFilter === 'PENDING' && tempStatus !== 'PENDING') return false;
      if (measurementFilter === 'COMPLETED' && tempStatus !== 'COMPLETED') return false;

      if (roundFilter === 'READY' && roundStatus !== 'READY_FOR_DOCTOR_VISIT') return false;
      if (roundFilter === 'COMPLETED' && roundStatus !== 'DOCTOR_VISIT_COMPLETED') return false;
      if (roundFilter === 'AWAITING_TEMP' && roundStatus !== 'AWAITING_TEMPERATURE') return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        patient.name.toLowerCase().includes(q) ||
        patient.patientNumber.toLowerCase().includes(q) ||
        patient.roomNumber.toLowerCase().includes(q) ||
        patient.primaryCondition.toLowerCase().includes(q)
      );
    });
  }, [patientList, statusFilter, measurementFilter, roundFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-blue-100 text-blue-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              Facility Census
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900">Master Patient Directory & Census</h1>
          <p className="text-xs text-slate-500 mt-1">
            Comprehensive patient cohort registry with real-time nursing measurement and doctor round status.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
          <Users className="h-4 w-4 text-blue-600" />
          <span>{patients.length} Total Registered Patients</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient name, ID (e.g. QC-001), or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Quarantine</option>
            <option value="DISCHARGED">Discharged Alive</option>
            <option value="DECEASED">Deceased / Fatal</option>
          </select>

          {/* Measurement Filter */}
          <select
            value={measurementFilter}
            onChange={(e) => setMeasurementFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="ALL">All Temp Statuses</option>
            <option value="PENDING">Temp Awaiting (Today)</option>
            <option value="COMPLETED">Temp Completed (Today)</option>
          </select>

          {/* Round Filter */}
          <select
            value={roundFilter}
            onChange={(e) => setRoundFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="ALL">All Doctor Round Statuses</option>
            <option value="READY">Ready for Doctor Round</option>
            <option value="COMPLETED">Doctor Round Completed</option>
            <option value="AWAITING_TEMP">Awaiting Nurse Temp</option>
          </select>
        </div>
      </div>

      {/* Patient Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100/70 text-slate-700 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Patient ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Room</th>
                <th className="py-3 px-4">Demographics</th>
                <th className="py-3 px-4">Admission Date</th>
                <th className="py-3 px-4">Patient Status</th>
                <th className="py-3 px-4">Daily Temp Status</th>
                <th className="py-3 px-4">Doctor Round Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No patients match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredPatients.map(({ patient, tempStatus, todayReading, roundStatus }) => {
                  return (
                    <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {patient.patientNumber}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                          className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer block"
                        >
                          {patient.name}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate max-w-xs block">
                          {patient.primaryCondition}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        Room {patient.roomNumber}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {patient.age}y • {patient.gender}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">{patient.admissionDate}</td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            patient.status === 'ACTIVE'
                              ? 'bg-blue-100 text-blue-800'
                              : patient.status === 'DISCHARGED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {patient.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {patient.status === 'ACTIVE' ? (
                          tempStatus === 'COMPLETED' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              <CheckCircle2 className="h-3 w-3" />
                              {todayReading?.temperature.toFixed(1)}°C (Done)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              <Clock className="h-3 w-3" />
                              Pending
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {patient.status === 'ACTIVE' ? (
                          roundStatus === 'DOCTOR_VISIT_COMPLETED' ? (
                            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                              Completed
                            </span>
                          ) : roundStatus === 'READY_FOR_DOCTOR_VISIT' ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                              Ready for Visit
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-400">
                              Awaiting Temp
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => navigateTo('PATIENT_DETAILS', patient.id)}
                          className="px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded"
                        >
                          View Profile &rarr;
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
